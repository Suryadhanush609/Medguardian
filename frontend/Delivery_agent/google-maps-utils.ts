// Google Maps Utilities for Delivery App
import { loadGoogleMapsAPI, MAPS_CONFIG } from './maps-config';

declare const google: any;

interface MapMarkerOptions {
  position: { lat: number; lng: number };
  title?: string;
}

interface MapBounds {
  start: { lat: number; lng: number };
  end: { lat: number; lng: number };
}

let googleMapInstance: any = null;
let markers: any[] = [];
let polyline: any = null;

// Load Google Maps API and create map
export async function initializeGoogleMap(containerId: string): Promise<any> {
  try {
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Map container with id "${containerId}" not found`);
    }

    // Try to load Google Maps API
    try {
      await loadGoogleMapsAPI();
    } catch (apiError) {
      console.warn('Google Maps API failed to load, using fallback map');
      
      // Fallback: Create a simple styled background
      container.style.backgroundColor = '#E5E7EB';
      container.style.display = 'flex';
      container.style.alignItems = 'center';
      container.style.justifyContent = 'center';
      
      const fallbackDiv = document.createElement('div');
      fallbackDiv.style.textAlign = 'center';
      fallbackDiv.style.padding = '20px';
      fallbackDiv.innerHTML = `
        <div style="font-size: 14px; color: #6B7280; font-weight: 500;">
          <div style="margin-bottom: 8px;">📍 Map Not Available</div>
          <div style="font-size: 12px; color: #9CA3AF;">
            Set Google Maps API key to view map
          </div>
        </div>
      `;
      container.appendChild(fallbackDiv);
      
      // Return a mock map object that won't crash anything
      return {
        _isFallback: true,
        setCenter: () => {},
        setZoom: () => {},
        fitBounds: () => {}
      };
    }

    // Create the map with Google Maps API
    googleMapInstance = new google.maps.Map(container, {
      center: { lat: 17.3850, lng: 78.4867 }, // Hyderabad default
      zoom: MAPS_CONFIG.mapOptions.zoom,
      ...MAPS_CONFIG.mapOptions
    });

    console.log('Google Map initialized successfully');
    return googleMapInstance;
  } catch (error) {
    console.error('Failed to initialize Google Map:', error);
    throw error;
  }
}

// Create custom marker with SVG/HTML icon
export function createCustomMarker(
  map: any,
  options: MapMarkerOptions & { markerType: 'driver' | 'destination' | 'pharmacy' }
): any {
  // If fallback map, don't try to add markers
  if (map._isFallback) {
    return null;
  }

  const { position, title, markerType } = options;

  let iconUrl: string;

  if (markerType === 'driver') {
    // Driver marker - Blue pulsing dot
    iconUrl = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="%233B82F6" stroke="white" stroke-width="2"/></svg>`;
  } else if (markerType === 'destination') {
    // Destination marker - Red pin
    iconUrl = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40"><path d="M16 0C7.17 0 0 7.17 0 16c0 12 16 24 16 24s16-12 16-24c0-8.83-7.17-16-16-16zm0 22c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z" fill="%23EF4444"/></svg>`;
  } else {
    // Pharmacy marker - Green icon
    iconUrl = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40"><path d="M16 0C7.17 0 0 7.17 0 16c0 12 16 24 16 24s16-12 16-24c0-8.83-7.17-16-16-16zm0 22c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z" fill="%2322C55E"/></svg>`;
  }

  const marker = new google.maps.Marker({
    position,
    map,
    title,
    icon: {
      url: iconUrl,
      scaledSize: new google.maps.Size(
        markerType === 'driver' ? 14 : 32,
        markerType === 'driver' ? 14 : 40
      ),
      anchor: new google.maps.Point(
        markerType === 'driver' ? 7 : 16,
        markerType === 'driver' ? 7 : 40
      )
    }
  });

  markers.push(marker);
  return marker;
}

// Add polyline route between two points
export function addRoute(
  map: any,
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): any {
  polyline = new google.maps.Polyline({
    path: [from, to],
    geodesic: true,
    strokeColor: '#3B82F6',
    strokeOpacity: 0.8,
    strokeWeight: 4,
    map
  });

  return polyline;
}

// Fit map bounds to show start and end points
export function fitMapBounds(
  map: any,
  bounds: MapBounds
): void {
  const bounds_obj = new google.maps.LatLngBounds();
  bounds_obj.extend(new google.maps.LatLng(bounds.start.lat, bounds.start.lng));
  bounds_obj.extend(new google.maps.LatLng(bounds.end.lat, bounds.end.lng));
  map.fitBounds(bounds_obj, { top: 100, right: 100, bottom: 100, left: 100 });
}

// Center map on a specific location
export function centerMapOnLocation(
  map: any,
  location: { lat: number; lng: number },
  zoom?: number
): void {
  map.setCenter(location);
  if (zoom) {
    map.setZoom(zoom);
  }
}

// Update driver marker position (for live tracking)
export function updateDriverMarkerPosition(
  position: { lat: number; lng: number }
): void {
  if (markers.length > 0) {
    // Last marker is usually the driver marker
    const driverMarker = markers[markers.length - 1];
    if (driverMarker) {
      driverMarker.setPosition(position);
    }
  }
}

// Clear all markers from map
export function clearMarkers(): void {
  markers.forEach(marker => marker.setMap(null));
  markers = [];
}

// Clear polyline
export function clearPolyline(): void {
  if (polyline) {
    polyline.setMap(null);
    polyline = null;
  }
}

// Get current map instance
export function getMapInstance(): any {
  return googleMapInstance;
}

// Calculate distance between two points using haversine formula
export function calculateDistanceGoogleMaps(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): number {
  const R = 6371; // Earth's radius in km
  const dLat = (to.lat - from.lat) * Math.PI / 180;
  const dLng = (to.lng - from.lng) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(from.lat * Math.PI / 180) * Math.cos(to.lat * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Destroy map and clean up
export function destroyMap(): void {
  clearMarkers();
  clearPolyline();
  if (googleMapInstance) {
    googleMapInstance = null;
  }
}
