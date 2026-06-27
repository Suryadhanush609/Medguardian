// Leaflet + OpenStreetMap utilities for map display and routing

declare global {
  interface Window {
    L: any;
  }
}

interface LatLng {
  lat: number;
  lng: number;
}

interface MapOptions {
  start: LatLng;
  end: LatLng;
  driver: LatLng;
  startTitle?: string;
  endTitle?: string;
  startType?: 'pharmacy' | 'destination' | 'driver';
  endType?: 'pharmacy' | 'destination' | 'driver';
}

let leafletMap: any = null;
let markers: any[] = [];
let polylineLayer: any = null;
let driverMarker: any = null;

// Load Leaflet library dynamically
export async function loadLeaflet(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.L) {
      console.log('Leaflet already loaded');
      resolve(true);
      return;
    }

    try {
      // Load Leaflet CSS
      const leafletCss = document.createElement('link');
      leafletCss.rel = 'stylesheet';
      leafletCss.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
      document.head.appendChild(leafletCss);

      // Load Leaflet JS
      const leafletScript = document.createElement('script');
      leafletScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      leafletScript.onload = () => {
        console.log('Leaflet loaded successfully');
        resolve(true);
      };
      leafletScript.onerror = () => {
        console.error('Failed to load Leaflet');
        resolve(false);
      };
      document.head.appendChild(leafletScript);
    } catch (e) {
      console.error('Error loading Leaflet:', e);
      resolve(false);
    }
  });
}

// Initialize map with OpenStreetMap tiles
export function initializeLeafletMap(containerId: string, center: LatLng, zoom: number = 15): any {
  if (!window.L) {
    console.error('Leaflet not loaded');
    return null;
  }

  try {
    // Clear existing map if present
    if (leafletMap) {
      leafletMap.remove();
      leafletMap = null;
      markers = [];
    }

    const container = document.getElementById(containerId);
    if (!container) {
      console.error(`Container ${containerId} not found`);
      return null;
    }

    // Create map instance
    leafletMap = window.L.map(containerId).setView([center.lat, center.lng], zoom);

    // Add OpenStreetMap tiles with clean styling
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
      className: 'osm-tiles'
    }).addTo(leafletMap);

    console.log('Leaflet map initialized');
    return leafletMap;
  } catch (e) {
    console.error('Error initializing Leaflet map:', e);
    return null;
  }
}

// Create custom marker with pulsing animation for driver
function createDriverMarker(map: any, position: LatLng): any {
  if (!window.L || !map) return null;

  // Create custom HTML element for driver marker
  const driverHtml = `
    <div class="driver-marker">
      <div class="driver-pulse"></div>
      <div class="driver-dot"></div>
    </div>
  `;

  const icon = window.L.divIcon({
    html: driverHtml,
    className: 'driver-marker-container',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });

  // If driverMarker already exists, update its position instead of creating a new one
  if (driverMarker) {
    try {
      driverMarker.setIcon(icon);
      driverMarker.setLatLng([position.lat, position.lng]);
      return driverMarker;
    } catch (e) {
      // If something goes wrong, remove old and recreate
      try { driverMarker.remove(); } catch (err) { }
      driverMarker = null;
    }
  }

  driverMarker = window.L.marker([position.lat, position.lng], {
    icon: icon,
    title: 'My Location'
  }).addTo(map);

  // Do not push driver marker into the generic markers array so we can manage it independently
  return driverMarker;
}

// Create clean red pin marker for destination
function createDestinationMarker(map: any, position: LatLng, title: string): any {
  if (!window.L || !map) return null;

  // SVG for red pin (Clean standard pin)
  const svgIcon = window.L.divIcon({
    html: `
      <div class="destination-marker">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 24 24" fill="#EF4444" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
          <circle cx="12" cy="10" r="3" fill="#ffffff"></circle>
        </svg>
      </div>
    `,
    className: 'destination-marker-container',
    iconSize: [32, 42],
    iconAnchor: [16, 42], // Tip at bottom center
    popupAnchor: [0, -42]
  });

  const marker = window.L.marker([position.lat, position.lng], {
    icon: svgIcon,
    title: title
  }).addTo(map);

  markers.push(marker);
  return marker;
}

// Create green pharmacy marker
function createPharmacyMarker(map: any, position: LatLng, title: string): any {
  if (!window.L || !map) return null;

  const svgIcon = window.L.divIcon({
    html: `
      <div class="pharmacy-marker">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 24 24" fill="#22C55E" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
          <path d="M8 12h8M12 8v8" stroke="white" stroke-width="3" stroke-linecap="round" />
        </svg>
      </div>
    `,
    className: 'pharmacy-marker-container',
    iconSize: [32, 42],
    iconAnchor: [16, 42], // Tip at bottom center
    popupAnchor: [0, -42]
  });

  const marker = window.L.marker([position.lat, position.lng], {
    icon: svgIcon,
    title: title
  }).addTo(map);

  markers.push(marker);
  return marker;
}

// Add route between two points using OSRM (free routing)
export async function addRouteOSRM(map: any, startPoint: LatLng, endPoint: LatLng): Promise<{ distance: number; duration: number } | null> {
  if (!window.L || !map) return;

  try {
    // Query OSRM for optimal route
    const url = `https://router.project-osrm.org/route/v1/driving/${startPoint.lng},${startPoint.lat};${endPoint.lng},${endPoint.lat}?overview=full&geometries=geojson`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.routes && data.routes[0]) {
      const route = data.routes[0];
      const coords = route.geometry.coordinates.map((coord: any) => [coord[1], coord[0]]);

      // Clear existing polyline
      if (polylineLayer) {
        try { map.removeLayer(polylineLayer); } catch (e) { }
        polylineLayer = null;
      }

      // Add polyline with professional solid blue styling
      polylineLayer = window.L.polyline(coords, {
        color: '#2563eb', // professional blue
        weight: 5,
        opacity: 0.9,
        smoothFactor: 1,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      // Fit map to route bounds AFTER adding the polyline
      try {
        const bounds = polylineLayer.getBounds();
        if (bounds && bounds.isValid()) {
          map.fitBounds(bounds, { padding: [50, 50], animate: true });
        }
      } catch (e) {
        console.warn('Could not fit bounds to route:', e);
      }

      console.log('Route added successfully');

      return {
        distance: route.distance,
        duration: route.duration
      };
    }
    return null;
  } catch (e) {
    console.error('Error fetching route from OSRM:', e);
    return null;
  }
}

// Get route details (distance/duration) without adding to map
export async function getRouteDetails(startPoint: LatLng, endPoint: LatLng): Promise<{ distance: number; duration: number } | null> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${startPoint.lng},${startPoint.lat};${endPoint.lng},${endPoint.lat}?overview=false`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.routes && data.routes[0]) {
      return {
        distance: data.routes[0].distance, // meters
        duration: data.routes[0].duration  // seconds
      };
    }
    return null;
  } catch (e) {
    console.error('Error fetching route details:', e);
    return null;
  }
}

// Fit map to show all points
export function fitMapBounds(map: any, points: LatLng[]): void {
  if (!window.L || !map || points.length === 0) return;

  try {
    const bounds = window.L.latLngBounds(points.map((p: LatLng) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [50, 50], animate: true });
    console.log('Map fitted to bounds');
  } catch (e) {
    console.error('Error fitting bounds:', e);
  }
}

// Add markers to map
export function addMarkersToMap(map: any, options: MapOptions): void {
  if (!map) return;

  try {
    // Clear existing markers
    markers.forEach(m => map.removeLayer(m));
    markers = [];

    // Add Start Marker
    if (options.startType === 'driver') {
      // Driver marker added separately below
    } else if (options.startType === 'destination') {
      createDestinationMarker(map, options.start, options.startTitle || 'Delivery Location');
    } else {
      // Default to Pharmacy (Green)
      createPharmacyMarker(map, options.start, options.startTitle || 'Pharmacy');
    }

    // Add End Marker
    if (options.endType === 'driver') {
      // Driver marker added separately below
    } else if (options.endType === 'pharmacy') {
      createPharmacyMarker(map, options.end, options.endTitle || 'Pharmacy');
    } else {
      // Default to Destination (Red)
      createDestinationMarker(map, options.end, options.endTitle || 'Delivery Location');
    }

    // Add driver marker (blue pulsing)
    createDriverMarker(map, options.driver);

    // Fit bounds to show all markers
    fitMapBounds(map, [options.start, options.end, options.driver]);
  } catch (e) {
    console.error('Error adding markers:', e);
  }
}

// Center map on specific location
export function centerMapOnLocation(map: any, location: LatLng, zoom: number = 15): void {
  if (!map) return;

  try {
    map.setView([location.lat, location.lng], zoom, { animate: true, duration: 0.5 });
  } catch (e) {
    console.error('Error centering map:', e);
  }
}

// Clean up map
export function destroyLeafletMap(): void {
  if (leafletMap) {
    leafletMap.remove();
    leafletMap = null;
    markers = [];
    polylineLayer = null;
    if (driverMarker) {
      try { driverMarker.remove(); } catch (e) { }
      driverMarker = null;
    }
  }
}

// Get map instance
export function getMapInstance(): any {
  return leafletMap;
}

// Update driver marker position (create if missing)
export function updateDriverPosition(position: LatLng): void {
  try {
    if (!window.L) return;
    // If driver marker exists, update it
    if (driverMarker) {
      driverMarker.setLatLng([position.lat, position.lng]);
      return;
    }

    // If no driverMarker but map exists, create one
    if (leafletMap) {
      createDriverMarker(leafletMap, position);
    }
  } catch (e) {
    console.error('Error updating driver position:', e);
  }
}

export function getDriverMarker(): any {
  return driverMarker;
}
// Add CSS styles for markers
export function injectMarkerStyles(): void {
  const style = document.createElement('style');
  style.innerHTML = `
    .driver-marker-container {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    .driver-marker {
      position: relative;
      width: 14px;
      height: 14px;
    }

    .driver-pulse {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 14px;
      height: 14px;
      background: rgba(59, 130, 246, 0.4);
      border-radius: 50%;
      animation: pulse 2s infinite;
    }

    .driver-dot {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 8px;
      height: 8px;
      background: #3B82F6;
      border: 2px solid white;
      border-radius: 50%;
      box-shadow: 0 0 8px rgba(59, 130, 246, 0.6);
      z-index: 10;
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
      }
      50% {
        opacity: 0.5;
        transform: translate(-50%, -50%) scale(1.5);
      }
    }

    .destination-marker-container,
    .pharmacy-marker-container {
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.15));
    }

    .leaflet-container {
      border-radius: 1rem;
      overflow: hidden;
    }

    .osm-tiles {
      filter: saturate(1.2) brightness(0.95);
    }
  `;
  document.head.appendChild(style);
}
