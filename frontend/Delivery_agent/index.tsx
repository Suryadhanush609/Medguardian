
import {
  loadLeaflet,
  initializeLeafletMap,
  addMarkersToMap,
  addRouteOSRM,
  fitMapBounds,
  centerMapOnLocation,
  destroyLeafletMap,
  injectMarkerStyles,
  getMapInstance,
  updateDriverPosition,
  getRouteDetails
} from './leaflet-utils';
import { api } from './api';

// --- Icons ---
const Icons = {
  Truck: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5"/><path d="M14 17h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>`,
  Package: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.5 4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" x2="12" y1="22.08" y2="12"/></svg>`,
  MapPin: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  Phone: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  User: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  Home: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  Wallet: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>`,
  History: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12"/><path d="M3 3v9h9"/><path d="M12 7v5l4 2"/></svg>`,
  CheckCircle: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
  Scan: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/></svg>`,
  Eye: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-10 7-10 7-10 7-10 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  Snowflake: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>`,
  Flame: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.1.2-2.2.5-3.3.3-1.12.5-2.2.5-3.2 0 1.25.5 2.5 1.5 3.5Z"/></svg>`,
  ChevronRight: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
  Box: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" x2="12" y1="22.08" y2="12"/></svg>`,
  Settings: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
  Power: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" x2="12" y1="2" y2="12"/></svg>`,
  Navigation: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`,
  Shield: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  NavigateFill: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`,
  ArrowLeft: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>`,
  QrPhone: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line><rect x="9" y="7" width="6" height="6"></rect></svg>`,
  Lock: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`,
  Wand: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8 19 13"/><path d="M15 9h0"/><path d="M17.8 6.2 19 5"/><path d="m3 21 9-9"/><path d="M12.2 6.2 11 5"/></svg>`,
  Bell: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
  HelpCircle: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>`,
  LogOut: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>`,
  Camera: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  AlertCircle: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
  XCircle: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
  X: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
};

// --- Types ---
type OrderStatus = 'PENDING' | 'PICKUP' | 'TRANSIT' | 'DELIVERED';
type OrderPriority = 'STANDARD' | 'URGENT' | 'COLD_CHAIN';

interface Order {
  id: string;
  pharmacy: { name: string; address: string; lat: number; lng: number };
  patient: { name: string; address: string; lat: number; lng: number; phone: string };
  items: string[];
  earnings: number;
  distance: number; // km
  priority: OrderPriority;
  status: OrderStatus;
  otp: string;
  timestamp: number;
}

interface User {
  phone: string;
  name: string;
  photoDataUrl: string; // Base64
  totalEarnings: number;
  password?: string;
  id?: string;
}

interface NotificationItem {
  id: string;
  message: string;
  timestamp: number;
}

interface AppState {
  view: 'LOGIN' | 'REGISTER' | 'PHOTO_CAPTURE' | 'DASHBOARD' | 'MISSION' | 'HISTORY' | 'SETTINGS';
  user: User | null;
  isOnline: boolean;
  activeOrder: Order | null;
  availableOrders: Order[];
  completedOrders: Order[];
  location: { lat: number; lng: number };
  isScanning: boolean;
  notifications: NotificationItem[];
  tempRegData?: { name: string; phone: string; password: string };
  savedProfile?: User | null; // Persisted user profile even after sign out
}

// --- Mock Data Removed ---
// Real GPS and dynamic generation used instead.

// --- State Initialization ---
const savedState = localStorage.getItem('medguardian_driver_state');
const initialState: AppState = savedState ? JSON.parse(savedState) : {
  view: 'LOGIN',
  user: null,
  isOnline: true,
  activeOrder: null,
  availableOrders: [],
  completedOrders: [],

  location: { lat: 0, lng: 0 }, // Will be updated by GPS
  isScanning: false,
  savedProfile: null
};

// Ensure notifications exist on initial load
if (!initialState.notifications) initialState.notifications = [];

let state: AppState = { ...initialState, isScanning: initialState.isScanning || false };

const root = document.getElementById('root')!;
let mapInstance: any = null;
let driverMarker: any = null;
let routeCorrectionFactor: number = 1.2; // Default winding factor


// Fetch device location IMMEDIATELY on page load (before login even)
fetchDeviceLocation().then(deviceLocation => {
  state.location = deviceLocation;

  // Fetch Orders from API
  if (state.availableOrders.length === 0) {
    api.getAvailableOrders().then(orders => {
      // Map backend orders to frontend format
      const mappedOrders = orders.map((o: any) => ({
        id: o.id,
        pharmacy: {
          name: o.pharmacy?.name || 'Pharmacy',
          address: o.pharmacy?.address || 'Unknown',
          lat: o.pharmacy?.location?.lat || state.location.lat,
          lng: o.pharmacy?.location?.lng || state.location.lng
        },
        patient: {
          name: o.userId || 'Customer',
          address: o.deliveryAddress?.street || 'Customer Address',
          lat: state.location.lat + 0.01, // Mock patient location relative to driver for now if not in DB
          lng: state.location.lng + 0.01,
          phone: '+91 9999999999'
        },
        items: o.items.map((i: any) => i.name),
        earnings: 50, // Mock calculation
        distance: 2.5,
        priority: 'STANDARD',
        status: 'PENDING',
        otp: '1234',
        timestamp: o.timestamp
      }));
      updateState({ availableOrders: mappedOrders });
    });
  }

  saveState();
  renderApp();
});

// Global function to manually set location for testing (available in console)
(window as any).setMedGuardianLocation = (lat: number, lng: number) => {
  const location = { lat, lng };
  localStorage.setItem('medguardian_override_location', JSON.stringify(location));
  console.log('Location override set:', location);
  console.log('Refresh the page to apply the new location');
};

(window as any).clearMedGuardianLocation = () => {
  localStorage.removeItem('medguardian_override_location');
  console.log('Location override cleared');
  console.log('Refresh the page to apply');
};

(window as any).getMedGuardianLocation = () => {
  const location = localStorage.getItem('medguardian_device_location');
  if (location) {
    console.log('Current location:', JSON.parse(location));
  } else {
    console.log('No location found. Current state:', state.location);
  }
};

// --- Helper Functions ---
function saveState() {
  localStorage.setItem('medguardian_driver_state', JSON.stringify(state));
}

function pushNotification(message: string) {
  const note: NotificationItem = { id: 'N-' + Math.floor(Math.random() * 100000), message, timestamp: Date.now() };
  const newList = [note, ...(state.notifications || [])].slice(0, 50);
  updateState({ notifications: newList });
}

function updateState(updates: Partial<AppState>) {
  state = { ...state, ...updates };
  saveState();
  renderApp();
}

function renderApp() {
  root.innerHTML = '';
  // Cleanup Leaflet map
  if (mapInstance) {
    try {
      destroyLeafletMap();
    } catch (e) {
      console.warn('Error cleaning up map:', e);
    }
    mapInstance = null;
    driverMarker = null;
  }

  let view: HTMLElement;

  switch (state.view) {
    case 'LOGIN':
      view = createLoginView();
      break;
    case 'REGISTER':
      view = createRegisterView();
      break;
    case 'PHOTO_CAPTURE':
      view = createPhotoCaptureView();
      break;
    case 'DASHBOARD':
      view = createDashboardView();
      break;
    case 'MISSION':
      view = createMissionView();
      break;
    case 'HISTORY':
      view = createHistoryView();
      break;
    case 'SETTINGS':
      view = createSettingsView();
      break;
    default:
      view = createLoginView();
  }
  root.appendChild(view);
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

// Fetch device location using ONLY Geolocation watchPosition
function fetchDeviceLocation(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      alert('Geolocation is required for this app. Please enable it.');
      return;
    }

    let firstFix = false;

    const opts: PositionOptions = {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 10000
    };

    const startWatch = () => {
      try {
        if (gpsWatchId !== null) {
          try { navigator.geolocation.clearWatch(gpsWatchId); } catch (e) { }
          gpsWatchId = null;
        }

        gpsWatchId = navigator.geolocation.watchPosition((position) => {
          const newLocation = { lat: position.coords.latitude, lng: position.coords.longitude };
          state.location = { ...newLocation };
          localStorage.setItem('medguardian_device_location', JSON.stringify({ ...newLocation, timestamp: Date.now() }));

          // Update driver marker position
          try { updateDriverPosition({ lat: state.location.lat, lng: state.location.lng }); } catch (e) { }

          // On first fix, resolve promise and center map once
          if (!firstFix) {
            firstFix = true;
            try {
              const map = getMapInstance();
              if (map) {
                try { centerMapOnLocation(map, { lat: state.location.lat, lng: state.location.lng }, 15); } catch (e) { }
              }
            } catch (e) { }
            resolve({ lat: state.location.lat, lng: state.location.lng });
          }

          // Live updates for Transit Mode (update UI elements)
          if (state.activeOrder && state.activeOrder.status === 'TRANSIT' && state.view === 'MISSION') {
            const dist = haversine(
              state.location.lat, state.location.lng,
              state.activeOrder.patient.lat, state.activeOrder.patient.lng
            );
            const distEl = document.getElementById('live-distance');
            const timeEl = document.getElementById('live-time');
            if (distEl) distEl.textContent = `${dist} km away`;
            if (timeEl) timeEl.textContent = formatDuration(Math.ceil(dist * 3));
          }

        }, (err) => {
          console.warn('watchPosition error:', err && (err.message || err));
          // Retry starting watch after 2 seconds
          setTimeout(() => startWatch(), 2000);
        }, opts);
      } catch (e) {
        console.error('Error starting geolocation watch:', e);
        setTimeout(() => startWatch(), 2000);
      }
    };

    // Start the watch
    startWatch();
  });
}

// Generate orders near driver location with small coordinate offsets (0.5-5km range)
function generateOrdersNearLocation(centerLat: number, centerLng: number, urgentCount: number, normalCount: number): Order[] {
  const orders: Order[] = [];
  const EARNINGS_PER_KM = 3.5; // 1km = 3.5 currency units

  // Create realistic nearby coordinates (1-4km range)
  const generateNearbyCoordinate = (baseLat: number, baseLng: number) => {
    // Generate random offset between ±0.002 and ±0.01 (approx 200m to 1km offset per axis)
    // This results in realistic short-distance delivery orders
    const getOffset = () => {
      const min = 0.002;
      const max = 0.01;
      const val = min + Math.random() * (max - min);
      return Math.random() > 0.5 ? val : -val;
    };

    return {
      lat: baseLat + getOffset(),
      lng: baseLng + getOffset()
    };
  };

  // Generate urgent orders (2-3)
  for (let i = 0; i < urgentCount; i++) {
    // Pharmacy is near driver
    const pharmacyCoord = generateNearbyCoordinate(centerLat, centerLng);
    // Patient is near pharmacy (short hop)
    const patientCoord = generateNearbyCoordinate(pharmacyCoord.lat, pharmacyCoord.lng);

    // Initial distance estimate (will be updated by OSRM in UI)
    const distance = Number(haversine(pharmacyCoord.lat, pharmacyCoord.lng, patientCoord.lat, patientCoord.lng).toFixed(2));
    const earnings = Math.max(15, Math.round(distance * EARNINGS_PER_KM)); // Min 15

    orders.push({
      id: 'ORD-' + Math.floor(Math.random() * 10000),
      pharmacy: {
        name: `Pharmacy ${i + 1}`,
        address: `${(distance * 0.8).toFixed(1)}km from here`,
        lat: pharmacyCoord.lat,
        lng: pharmacyCoord.lng
      },
      patient: {
        name: `Patient ${i + 1}`,
        address: 'Residential Area',
        lat: patientCoord.lat,
        lng: patientCoord.lng,
        phone: '+91 98765 43210'
      },
      items: ['Prescription Meds', 'Insulin Injection (Cold Chain)'],
      earnings: earnings,
      distance: distance,
      priority: 'URGENT',
      status: 'PENDING',
      otp: String(Math.floor(1000 + Math.random() * 9000)),
      timestamp: Date.now()
    });
  }

  // Generate normal orders (4-5)
  for (let i = 0; i < normalCount; i++) {
    const pharmacyCoord = generateNearbyCoordinate(centerLat, centerLng);
    const patientCoord = generateNearbyCoordinate(pharmacyCoord.lat, pharmacyCoord.lng);

    const distance = Number(haversine(pharmacyCoord.lat, pharmacyCoord.lng, patientCoord.lat, patientCoord.lng).toFixed(2));
    const earnings = Math.max(15, Math.round(distance * EARNINGS_PER_KM));

    orders.push({
      id: 'ORD-' + Math.floor(Math.random() * 10000),
      pharmacy: {
        name: `Pharmacy ${urgentCount + i + 1}`,
        address: `${(distance * 0.9).toFixed(1)}km from here`,
        lat: pharmacyCoord.lat,
        lng: pharmacyCoord.lng
      },
      patient: {
        name: `Patient ${urgentCount + i + 1}`,
        address: 'Apartment Complex',
        lat: patientCoord.lat,
        lng: patientCoord.lng,
        phone: '+91 98765 43210'
      },
      items: ['Prescription Meds', Math.random() > 0.5 ? 'Pain Relief' : 'Vitamins'],
      earnings: earnings,
      distance: distance,
      priority: 'STANDARD',
      status: 'PENDING',
      otp: String(Math.floor(1000 + Math.random() * 9000)),
      timestamp: Date.now()
    });
  }

  return orders;
}

function formatDuration(minutes: number) {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0) return `${hrs} hr ${mins} min`;
  return `${mins} min`;
}

function createElement(tag: string, classes: string = '', innerHTML: string = ''): HTMLElement {
  const el = document.createElement(tag);
  if (classes) el.className = classes;
  if (innerHTML) el.innerHTML = innerHTML;
  return el;
}

function getIconDataUrl(svgString: string, color: string = '#0B1C3E') {
  const blob = new Blob([svgString.replace('currentColor', color)], { type: 'image/svg+xml' });
  return URL.createObjectURL(blob);
}

// Simple modal helper to show information overlays
function showModal(title: string, htmlContent: string) {
  const overlay = createElement('div', 'fixed inset-0 z-[120] bg-black/40 flex items-end sm:items-center justify-center p-6');
  overlay.innerHTML = `
    <div class="w-full max-w-lg bg-white rounded-2xl overflow-hidden shadow-lg">
      <div class="p-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="font-bold">${title}</h3>
        <button id="modal-close" class="text-slate-400 hover:text-slate-600">${Icons.XCircle}</button>
      </div>
      <div class="p-6 text-sm text-slate-600">${htmlContent}</div>
    </div>
   `;

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
  // close button
  setTimeout(() => {
    overlay.querySelector('#modal-close')?.addEventListener('click', () => overlay.remove());
  }, 10);

  document.body.appendChild(overlay);
  return overlay;
}
function playSuccessAnimation(onComplete: () => void) {
  const overlay = createElement('div', 'fixed inset-0 z-[100] bg-[#0B1C3E] flex flex-col items-center justify-center animate-[fadeIn_0.3s_ease-out]');
  overlay.innerHTML = `
        <div class="relative w-32 h-32 mb-8">
            <div class="absolute inset-0 border-4 border-white/20 rounded-full"></div>
            <div class="absolute inset-0 border-4 border-emerald-400 rounded-full border-t-transparent animate-[spin_1s_linear_infinite]"></div>
             <div class="absolute inset-0 flex items-center justify-center scale-0 animate-[zoomIn_0.5s_cubic-bezier(0.175,0.885,0.32,1.275)_0.5s_forwards]">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-16 h-16 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
             </div>
        </div>
        <h2 class="text-3xl font-extrabold text-white mb-2 translate-y-4 opacity-0 animate-[slideUp_0.5s_ease-out_0.8s_forwards]">Order Completed!</h2>
        <p class="text-slate-400 translate-y-4 opacity-0 animate-[slideUp_0.5s_ease-out_1s_forwards]">Updating your earnings...</p>
    `;
  root.appendChild(overlay);

  // Play ting sound (will use provided sound later)
  playTingSound();

  setTimeout(() => {
    // Fade out
    overlay.classList.add('opacity-0', 'transition-opacity', 'duration-500');
    setTimeout(() => {
      overlay.remove();
      onComplete();
    }, 500);
  }, 2500);
}

// Play ting sound effect
function playTingSound() {
  try {
    // Create a simple beep sound using Web Audio API as fallback
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Ting sound: high pitch bell-like tone
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  } catch (e) {
    console.log('Audio playback not available');
  }
}

// --- Background Services ---
let gpsWatchId: number | null = null;

function initServices() {
  if ('geolocation' in navigator) {
    if (gpsWatchId === null) {
      gpsWatchId = navigator.geolocation.watchPosition((pos) => {
        state.location = { lat: pos.coords.latitude, lng: pos.coords.longitude };

        // Update Leaflet Driver Marker position if Map is Active
        try {
          updateDriverPosition({ lat: state.location.lat, lng: state.location.lng });
        } catch (e) {
          // ignore if map not initialized yet
        }

        // Live updates for Transit Mode
        if (state.activeOrder && state.activeOrder.status === 'TRANSIT' && state.view === 'MISSION') {
          const rawDist = haversine(
            state.location.lat, state.location.lng,
            state.activeOrder.patient.lat, state.activeOrder.patient.lng
          );

          // Apply correction factor for road distance
          const dist = Number((rawDist * routeCorrectionFactor).toFixed(1));

          const distEl = document.getElementById('live-distance');
          const timeEl = document.getElementById('live-time');
          if (distEl) distEl.textContent = `${dist} km away`;
          if (timeEl) timeEl.textContent = formatDuration(Math.ceil(dist * 3.5)); // 3.5 mins per km rule
        }
      }, (err) => {
        console.warn('GPS Error', err);
      }, { enableHighAccuracy: true });
    }
  }
}

// --- Views ---

function createLoginView() {
  const container = createElement('div', 'h-full flex flex-col items-center justify-center p-6 bg-[#F8FAFC] text-[#0B1C3E] relative overflow-hidden');

  const content = createElement('div', 'w-full max-w-sm z-10 flex flex-col items-center');
  content.innerHTML = `
    <!-- Logo & Branding -->
    <div class="mb-10 text-center flex flex-col items-center animate-[fadeIn_0.5s_ease-out]">
      <div class="bg-[#0B1C3E] w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-2xl shadow-blue-900/20">
        <span class="text-white font-bold text-3xl font-sans">M</span>
      </div>
      <h1 class="text-4xl font-extrabold tracking-tight text-[#0B1C3E] mb-3">MedGuardian</h1>
      <div class="bg-slate-100 text-slate-600 text-[11px] font-bold px-4 py-1.5 rounded-full uppercase tracking-wider border border-slate-200">
        Quantum Care Driver
      </div>
    </div>

    <!-- Login Card -->
    <div class="bg-white w-full max-w-sm rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] p-8 border border-slate-50 animate-[slideUp_0.5s_ease-out]">
      <form id="login-form" class="space-y-6">
        
        <!-- Mobile Input -->
        <div>
          <label class="block text-xs font-bold text-slate-500 mb-2 ml-1">Mobile Number</label>
          <div class="relative group">
            <div class="absolute left-4 top-0 bottom-0 flex items-center text-slate-400 pointer-events-none">
              ${Icons.Phone.replace('width="24"', 'width="20"').replace('height="24"', 'height="20"')}
              <span class="ml-2 font-bold text-slate-600">+91</span>
            </div>
            <input type="tel" id="phone" class="w-full bg-[#F8FAFC] border-2 border-transparent focus:bg-white text-[#0B1C3E] font-bold text-lg rounded-2xl py-4 pl-24 pr-4 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-300" placeholder="98765 43210" maxlength="10">
          </div>
          <p id="phone-error" class="hidden text-xs text-red-500 font-bold mt-1 ml-1"></p>
        </div>
        
        <!-- Password Input -->
        <div>
          <label class="block text-xs font-bold text-slate-500 mb-2 ml-1">Password</label>
          <div class="relative group">
            <div class="absolute left-4 top-0 bottom-0 flex items-center text-slate-400 pointer-events-none">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <input type="password" id="password" class="w-full bg-[#F8FAFC] border-2 border-transparent focus:bg-white text-[#0B1C3E] font-bold text-lg rounded-2xl py-4 pl-12 pr-12 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-300 tracking-widest" placeholder="••••••••">
            <button type="button" id="toggle-pass" class="absolute right-0 top-0 bottom-0 px-4 text-slate-400 hover:text-[#0B1C3E] transition-colors">
              <div class="w-5 h-5">${Icons.Eye}</div>
            </button>
          </div>
        </div>

        <button type="submit" class="w-full bg-[#0B1C3E] hover:bg-slate-800 text-white font-bold py-5 rounded-3xl shadow-xl shadow-blue-900/20 transform active:scale-[0.98] transition-all mt-6 text-lg tracking-wide">
          Secure Login
        </button>
      </form>

      <div class="mt-8 text-center">
        <button id="go-register" class="text-sm text-slate-400 hover:text-[#0B1C3E] transition-colors font-medium">
          Join the Fleet? <span class="text-slate-600 underline decoration-2 underline-offset-4 decoration-blue-500 hover:text-blue-600">Register Now</span>
        </button>
      </div>
    </div>

    <!-- Bottom Watermark -->
    <div class="absolute bottom-6 text-[10px] font-bold tracking-[0.2em] text-slate-300 uppercase text-center w-full">
      Trusted Medical Infrastructure
    </div>
  `;

  const form = content.querySelector('#login-form');
  const phoneInput = content.querySelector('#phone') as HTMLInputElement;
  const passInput = content.querySelector('#password') as HTMLInputElement;
  const toggleBtn = content.querySelector('#toggle-pass');

  phoneInput.addEventListener('input', (e) => {
    phoneInput.value = phoneInput.value.replace(/\D/g, '').substring(0, 10);
  });

  toggleBtn?.addEventListener('click', () => {
    passInput.type = passInput.type === 'password' ? 'text' : 'password';
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const phone = phoneInput.value;
    const pass = passInput.value;

    // 1. Validate Phone Format
    const phoneError = content.querySelector('#phone-error');
    if (!/^[6-9]\d{9}$/.test(phone)) {
      if (phoneError) {
        phoneError.textContent = "Enter valid Indian phone number";
        phoneError.classList.remove('hidden');
      }
      return;
    } else {
      if (phoneError) phoneError.classList.add('hidden');
    }

    // 2. Validate Password Logic
    // Demo Backdoor
    if (phone === '1234567890' && pass === 'Admin@123') { // Updated demo creds for strict regex
      updateState({
        user: { name: 'Demo Driver', phone: '+91 ' + phone, photoDataUrl: '', totalEarnings: 0, password: pass },
        view: 'DASHBOARD'
      });
      return;
    }

    // API Login
    api.login(phone, pass).then(res => {
      if (res.success) {
        updateState({
          user: {
            name: res.user.name,
            phone: res.user.phone,
            id: res.user.id,
            photoDataUrl: '',
            totalEarnings: 0,
            password: pass
          },
          view: state.activeOrder ? 'MISSION' : 'DASHBOARD'
        });
      } else {
        alert(res.message);
      }
    }).catch(err => alert("Login Error"));

    /* 
    // Old Mock Logic logic replaced
    if (state.savedProfile) {
      if (state.savedProfile.phone === formattedPhone) {
        // Check Password
        if (state.savedProfile.password === pass) {
          updateState({
            user: state.savedProfile,
            view: state.activeOrder ? 'MISSION' : 'DASHBOARD'
          });
        } else {
          alert("Incorrect password. Please try again.");
        }
      } else {
        alert("Phone number not registered. Please register first.");
      }
    } else {
      alert("No account found. Please register.");
    }
    */
  });

  // Pre-fill if saved profile exists
  if (state.savedProfile) {
    const savedNumber = state.savedProfile.phone.replace('+91 ', '');
    if (phoneInput) phoneInput.value = savedNumber;
  }

  content.querySelector('#go-register')?.addEventListener('click', () => updateState({ view: 'REGISTER' }));

  container.appendChild(content);
  return container;
}

function createRegisterView() {
  const container = createElement('div', 'h-full flex flex-col items-center justify-center p-6 bg-[#F8FAFC] overflow-hidden');

  container.innerHTML = `
    <div class="w-full max-w-sm z-10 flex flex-col items-center">
       <!-- Logo & Branding -->
       <div class="mb-10 text-center flex flex-col items-center animate-[fadeIn_0.5s_ease-out]">
         <div class="bg-[#0B1C3E] w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-2xl shadow-blue-900/20">
           <span class="text-white font-bold text-3xl font-sans">M</span>
         </div>
         <h1 class="text-4xl font-extrabold tracking-tight text-[#0B1C3E] mb-3">MedGuardian</h1>
         <div class="bg-slate-100 text-slate-600 text-[11px] font-bold px-4 py-1.5 rounded-full uppercase tracking-wider border border-slate-200">
           Driver Registration
         </div>
       </div>

       <!-- Registration Card -->
       <div class="bg-white w-full max-w-sm rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] p-8 border border-slate-50 animate-[slideUp_0.5s_ease-out]">
         <form id="register-form" class="space-y-5">
           
           <!-- Name Input -->
           <div>
             <label class="block text-xs font-bold text-slate-500 mb-2 ml-1">Full Name</label>
             <div class="relative group">
               <div class="absolute left-4 top-0 bottom-0 flex items-center text-slate-400 pointer-events-none">
                 ${Icons.User.replace('width="24"', 'width="20"').replace('height="24"', 'height="20"')}
               </div>
               <input type="text" id="reg-name" class="w-full bg-[#F8FAFC] border-2 border-transparent focus:bg-white text-[#0B1C3E] font-bold text-lg rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-300" placeholder="Your name" required>
             </div>
           </div>

           <!-- Phone Input -->
           <div>
             <label class="block text-xs font-bold text-slate-500 mb-2 ml-1">Mobile Number</label>
             <div class="relative group">
               <div class="absolute left-4 top-0 bottom-0 flex items-center text-slate-400 pointer-events-none">
                 ${Icons.Phone.replace('width="24"', 'width="20"').replace('height="24"', 'height="20"')}
                 <span class="ml-2 font-bold text-slate-600">+91</span>
               </div>
               <input type="tel" id="reg-phone" class="w-full bg-[#F8FAFC] border-2 border-transparent focus:bg-white text-[#0B1C3E] font-bold text-lg rounded-2xl py-4 pl-24 pr-4 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-300" placeholder="98765 43210" maxlength="10" required>
             </div>
             <p id="reg-phone-error" class="hidden text-xs text-red-500 font-bold mt-1 ml-1"></p>
           </div>

           <!-- Password Input -->
           <div>
             <label class="block text-xs font-bold text-slate-500 mb-2 ml-1">Password</label>
             <div class="relative group">
               <div class="absolute left-4 top-0 bottom-0 flex items-center text-slate-400 pointer-events-none">
                 ${Icons.Lock}
               </div>
               <input type="password" id="reg-password" class="w-full bg-[#F8FAFC] border-2 border-transparent focus:bg-white text-[#0B1C3E] font-bold text-lg rounded-2xl py-4 pl-12 pr-12 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-300" placeholder="••••••••" required>
               <button type="button" id="reg-pass-toggle" class="absolute right-4 top-0 bottom-0 flex items-center text-slate-400 hover:text-[#0B1C3E] transition-colors">
                 <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-10 7-10 7-10 7-10 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
               </button>
             </div>
           </div>

           <!-- Confirm Password Input -->
           <div>
             <label class="block text-xs font-bold text-slate-500 mb-2 ml-1">Confirm Password</label>
             <div class="relative group">
               <div class="absolute left-4 top-0 bottom-0 flex items-center text-slate-400 pointer-events-none">
                 ${Icons.Lock}
               </div>
               <input type="password" id="reg-confirm-pass" class="w-full bg-[#F8FAFC] border-2 border-transparent focus:bg-white text-[#0B1C3E] font-bold text-lg rounded-2xl py-4 pl-12 pr-12 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-300" placeholder="••••••••" required>
               <button type="button" id="reg-confirm-toggle" class="absolute right-4 top-0 bottom-0 flex items-center text-slate-400 hover:text-[#0B1C3E] transition-colors">
                 <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-10 7-10 7-10 7-10 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
               </button>
             </div>
           </div>

           <button type="submit" class="w-full bg-[#0B1C3E] hover:bg-slate-800 text-white font-bold py-5 rounded-3xl shadow-xl shadow-blue-900/20 transform active:scale-[0.98] transition-all mt-6 text-lg tracking-wide">
             Continue to Photo
           </button>
         </form>

         <div class="mt-8 text-center">
           <button id="go-login" class="text-sm text-slate-400 hover:text-[#0B1C3E] transition-colors font-medium">
             Already registered? <span class="text-slate-600 underline decoration-2 underline-offset-4 decoration-blue-500 hover:text-blue-600">Login</span>
           </button>
         </div>
       </div>
    </div>
  `;

  const form = container.querySelector('#register-form') as HTMLFormElement;
  const nameInput = container.querySelector('#reg-name') as HTMLInputElement;
  const phoneInput = container.querySelector('#reg-phone') as HTMLInputElement;
  const passInput = container.querySelector('#reg-password') as HTMLInputElement;
  const confirmPassInput = container.querySelector('#reg-confirm-pass') as HTMLInputElement;
  const passToggleBtn = container.querySelector('#reg-pass-toggle') as HTMLButtonElement;
  const confirmToggleBtn = container.querySelector('#reg-confirm-toggle') as HTMLButtonElement;

  phoneInput.addEventListener('input', (e) => {
    phoneInput.value = phoneInput.value.replace(/\D/g, '').substring(0, 10);
  });

  // Password visibility toggles
  passToggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    passInput.type = passInput.type === 'password' ? 'text' : 'password';
    passToggleBtn.style.opacity = passInput.type === 'text' ? '1' : '0.5';
  });

  // Password Strength Logic
  passInput.addEventListener('input', () => {
    const val = passInput.value;
    const chkMin = container.querySelector('#chk-min');
    const chkUpper = container.querySelector('#chk-upper');
    const chkLower = container.querySelector('#chk-lower');
    const chkDigit = container.querySelector('#chk-digit');

    if (!chkMin || !chkUpper || !chkLower || !chkDigit) return;

    const setStatus = (el: Element, valid: boolean) => {
      if (valid) {
        el.classList.remove('text-slate-300', 'bg-slate-50');
        el.classList.add('text-green-600', 'bg-green-50');
      } else {
        el.classList.add('text-slate-300', 'bg-slate-50');
        el.classList.remove('text-green-600', 'bg-green-50');
      }
    };

    setStatus(chkMin, val.length >= 6);
    setStatus(chkUpper, /[A-Z]/.test(val));
    setStatus(chkLower, /[a-z]/.test(val));
    setStatus(chkDigit, /\d/.test(val));
  });

  confirmToggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    confirmPassInput.type = confirmPassInput.type === 'password' ? 'text' : 'password';
    confirmToggleBtn.style.opacity = confirmPassInput.type === 'text' ? '1' : '0.5';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const phone = phoneInput.value;
    const pass = passInput.value;
    const confirmPass = confirmPassInput.value;

    if (!name) { alert('Please enter your name.'); return; }

    // Validate Phone
    const phoneError = container.querySelector('#reg-phone-error');
    if (!/^[6-9]\d{9}$/.test(phone)) {
      if (phoneError) {
        phoneError.textContent = "Enter valid Indian phone number";
        phoneError.classList.remove('hidden');
      }
      return;
    } else {
      if (phoneError) phoneError.classList.add('hidden');
    }
    const formattedPhone = '+91 ' + phone;
    if (state.savedProfile && state.savedProfile.phone === formattedPhone) {
      alert("Account already exists with this phone number. Please login.");
      return;
    }

    // Validate Password Strength
    const hasUpper = /[A-Z]/.test(pass);
    const hasLower = /[a-z]/.test(pass);
    const hasDigit = /\d/.test(pass);
    const hasMinLen = pass.length >= 6;

    if (!hasUpper || !hasLower || !hasDigit || !hasMinLen) {
      alert('Password does not meet requirements:\n- Min 6 characters\n- At least 1 uppercase\n- At least 1 lowercase\n- At least 1 digit');
      return;
    }

    if (pass !== confirmPass) {
      alert('Passwords do not match.');
      return;
    }

    // Trigger OTP Flow instead of direct capture
    showOtpModal({ name, phone, password: pass });
  });

  container.querySelector('#go-login')?.addEventListener('click', () => updateState({ view: 'LOGIN' }));

  return container;
}

function showOtpModal(tempData: any) {
  const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
  alert(`DEMO OTP for Registration: ${generatedOtp}`); // Simulation

  const overlay = createElement('div', 'fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]');

  overlay.innerHTML = `
        <div class="bg-white rounded-[2rem] p-8 w-full max-w-sm text-center relative shadow-2xl">
            <button id="close-otp" class="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 transition-colors">
                ${Icons.X}
            </button>
            
            <div class="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600">
                ${Icons.Lock}
            </div>

            <h2 class="text-2xl font-extrabold text-[#0B1C3E] mb-2">Verify Mobile</h2>
            <p class="text-slate-500 text-sm mb-8">Enter the 4-digit code sent to <br> <span class="font-bold text-[#0B1C3E]">+91 ${tempData.phone}</span></p>

            <div class="flex justify-center gap-3 mb-8">
                <input type="text" maxlength="1" class="otp-input w-14 h-14 border-2 border-slate-200 rounded-xl text-center text-2xl font-bold bg-slate-50 focus:bg-white focus:border-[#0B1C3E] focus:ring-4 focus:ring-blue-500/10 transition-all caret-blue-600 text-[#0B1C3E]">
                <input type="text" maxlength="1" class="otp-input w-14 h-14 border-2 border-slate-200 rounded-xl text-center text-2xl font-bold bg-slate-50 focus:bg-white focus:border-[#0B1C3E] focus:ring-4 focus:ring-blue-500/10 transition-all caret-blue-600 text-[#0B1C3E]">
                <input type="text" maxlength="1" class="otp-input w-14 h-14 border-2 border-slate-200 rounded-xl text-center text-2xl font-bold bg-slate-50 focus:bg-white focus:border-[#0B1C3E] focus:ring-4 focus:ring-blue-500/10 transition-all caret-blue-600 text-[#0B1C3E]">
                <input type="text" maxlength="1" class="otp-input w-14 h-14 border-2 border-slate-200 rounded-xl text-center text-2xl font-bold bg-slate-50 focus:bg-white focus:border-[#0B1C3E] focus:ring-4 focus:ring-blue-500/10 transition-all caret-blue-600 text-[#0B1C3E]">
            </div>

            <button id="verify-otp-btn" disabled class="w-full bg-slate-200 text-slate-400 font-bold py-4 rounded-xl transition-all cursor-not-allowed">
                Verify & Proceed
            </button>
            
            <div class="mt-6 text-xs font-bold text-slate-400 uppercase tracking-widest">
                Resend in 30s
            </div>
        </div>
    `;

  document.body.appendChild(overlay);

  const inputs = overlay.querySelectorAll('.otp-input') as NodeListOf<HTMLInputElement>;
  const verifyBtn = overlay.querySelector('#verify-otp-btn') as HTMLButtonElement;
  const closeBtn = overlay.querySelector('#close-otp');

  // Auto focus first
  inputs[0].focus();

  const checkOtp = () => {
    const entered = Array.from(inputs).map(i => i.value).join('');
    if (entered.length === 4) {
      verifyBtn.disabled = false;
      verifyBtn.classList.remove('bg-slate-200', 'text-slate-400', 'cursor-not-allowed');
      verifyBtn.classList.add('bg-[#0B1C3E]', 'text-white', 'hover:shadow-lg', 'active:scale-95');
    } else {
      verifyBtn.disabled = true;
      verifyBtn.classList.add('bg-slate-200', 'text-slate-400', 'cursor-not-allowed');
      verifyBtn.classList.remove('bg-[#0B1C3E]', 'text-white', 'hover:shadow-lg', 'active:scale-95');
    }
  };

  inputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      input.value = input.value.replace(/\D/g, ''); // Digits only
      if (input.value && index < 3) inputs[index + 1].focus();
      checkOtp();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && index > 0) {
        inputs[index - 1].focus();
      }
    });
  });

  verifyBtn.addEventListener('click', () => {
    const entered = Array.from(inputs).map(i => i.value).join('');
    if (entered === generatedOtp) {
      overlay.remove();
      updateState({ view: 'PHOTO_CAPTURE', tempRegData: tempData });
    } else {
      alert('Incorrect OTP. Please try again.');
      inputs.forEach(i => i.value = '');
      inputs[0].focus();
      checkOtp();
    }
  });

  closeBtn?.addEventListener('click', () => overlay.remove());
}

function createPhotoCaptureView() {
  const container = createElement('div', 'h-full flex flex-col items-center justify-center p-6 bg-white overflow-hidden');
  const tempData = (state as any).tempRegData || { name: 'Driver', phone: '', password: '' };

  container.innerHTML = `
    <div class="w-full max-w-sm text-center">
       
       <!-- Header -->
       <div class="mb-12">
          <h1 class="text-2xl font-extrabold text-[#0B1C3E] mb-2">Profile Photo</h1>
          <p class="text-slate-500 text-sm">Take a clear photo or choose from your device.</p>
       </div>

       <!-- Photo Frame -->
       <div class="bg-slate-50 rounded-[2rem] p-3 shadow-inner mb-8 border border-slate-100 relative inline-block w-full aspect-square max-w-[280px]">
           <div id="camera-view" class="w-full h-full bg-white rounded-[1.5rem] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 overflow-hidden relative">
              
              <!-- Initial State -->
              <div id="camera-placeholder" class="flex flex-col items-center">
                <div class="text-slate-300 mb-2">
                  ${Icons.Camera.replace('width="48"', 'width="64"').replace('height="48"', 'height="64"')}
                </div>
                <span class="text-xs font-bold text-slate-400">Ready for Photo</span>
              </div>
              
              <!-- Video Feed -->
              <video id="video-feed" class="absolute inset-0 w-full h-full object-cover hidden" autoplay playsinline></video>
              
              <!-- Captured Image -->
              <img id="captured-img" class="absolute inset-0 w-full h-full object-cover hidden" />

           </div>
           
           <!-- Capture Trigger (hidden initially) -->
           <button id="snap-btn" class="absolute bottom-6 left-1/2 -translate-x-1/2 w-16 h-16 bg-white rounded-full border-4 border-slate-200 shadow-lg active:scale-95 transition-transform hidden z-20"></button>
       </div>

       <!-- Action Buttons -->
       <div class="flex gap-3 max-w-[280px] w-full">
         <button id="camera-btn" class="flex-1 bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100 font-bold py-4 rounded-2xl shadow-sm transition-all">
           📷 Camera
         </button>
         <button id="file-btn" class="flex-1 bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 font-bold py-4 rounded-2xl shadow-sm transition-all">
           📁 File
         </button>
       </div>
       
       <input id="file-input" type="file" accept="image/*" class="hidden" />

       <div id="submit-btn-container" class="hidden mt-6 w-full max-w-[280px]">
         <button id="complete-registration" class="w-full bg-[#0B1C3E] hover:bg-slate-800 text-white font-bold py-4 rounded-2xl shadow-xl transition-all">
           Complete Registration
         </button>
       </div>
       
       <button id="skip-photo" class="mt-6 text-slate-400 text-xs font-bold tracking-wider hover:text-[#0B1C3E] transition-colors uppercase">
         Skip Photo
       </button>

    </div>
  `;

  const video = container.querySelector('#video-feed') as HTMLVideoElement;
  const placeholder = container.querySelector('#camera-placeholder') as HTMLElement;
  const snapBtn = container.querySelector('#snap-btn') as HTMLButtonElement;
  const capturedImg = container.querySelector('#captured-img') as HTMLImageElement;
  const cameraBtn = container.querySelector('#camera-btn') as HTMLButtonElement;
  const fileBtn = container.querySelector('#file-btn') as HTMLButtonElement;
  const fileInput = container.querySelector('#file-input') as HTMLInputElement;
  const submitBtnContainer = container.querySelector('#submit-btn-container') as HTMLDivElement;
  const completeBtn = container.querySelector('#complete-registration') as HTMLButtonElement;

  let stream: MediaStream | null = null;
  let mode: 'INIT' | 'CAMERA' | 'CAPTURED' = 'INIT';
  let photoDataUrl = '';

  cameraBtn.addEventListener('click', async () => {
    if (mode === 'INIT') {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        video.srcObject = stream;
        video.classList.remove('hidden');
        placeholder.classList.add('hidden');
        snapBtn.classList.remove('hidden');
        cameraBtn.disabled = true;
        fileBtn.disabled = true;
        mode = 'CAMERA';
      } catch (e) {
        alert("Could not access camera.");
      }
    }
  });

  fileBtn.addEventListener('click', () => {
    fileInput.click();
  });

  fileInput.addEventListener('change', (e) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (f) {
      const reader = new FileReader();
      reader.onload = () => {
        photoDataUrl = reader.result as string;
        capturedImg.src = photoDataUrl;
        capturedImg.classList.remove('hidden');
        placeholder.classList.add('hidden');
        snapBtn.classList.add('hidden');
        submitBtnContainer.classList.remove('hidden');
        cameraBtn.disabled = false;
        fileBtn.disabled = false;
        mode = 'CAPTURED';
      };
      reader.readAsDataURL(f);
    }
  });

  snapBtn.addEventListener('click', () => {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    photoDataUrl = canvas.toDataURL('image/jpeg');
    capturedImg.src = photoDataUrl;

    capturedImg.classList.remove('hidden');
    video.classList.add('hidden');
    snapBtn.classList.add('hidden');

    stream?.getTracks().forEach(t => t.stop());

    submitBtnContainer.classList.remove('hidden');
    cameraBtn.disabled = false;
    fileBtn.disabled = false;
    mode = 'CAPTURED';
  });

  completeBtn.addEventListener('click', () => {
    const newUser: User = {
      name: tempData.name,
      phone: '+91 ' + tempData.phone,
      photoDataUrl: photoDataUrl,
      totalEarnings: 0,
      password: tempData.password // Store password for login validation
    };
    updateState({
      user: newUser,
      savedProfile: newUser, // Persist profile
      view: 'DASHBOARD',
      tempRegData: null
    });
    pushNotification(`Welcome, ${tempData.name}! Registration complete.`);
  });

  container.querySelector('#skip-photo')?.addEventListener('click', () => {
    const newUser = {
      name: tempData.name,
      phone: '+91 ' + tempData.phone,
      photoDataUrl: '',
      totalEarnings: 0,
      password: tempData.password
    };
    updateState({
      user: newUser,
      view: 'DASHBOARD',
      tempRegData: null
    });
    pushNotification(`Welcome, ${tempData.name}! Registration complete.`);
  });

  return container;
}


function createSettingsView() {
  const container = createElement('div', 'h-full flex flex-col bg-slate-50');

  container.innerHTML = `
      <div class="p-6 pt-10 pb-6">
        <h1 class="text-2xl font-extrabold text-[#0B1C3E]">Driver Profile</h1>
      </div>

      <div class="px-6 pb-6 flex-1 overflow-y-auto">
         
         <div class="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex items-center gap-4 mb-8">
            <div class="w-16 h-16 rounded-full bg-slate-100 border-2 border-white shadow-md flex items-center justify-center overflow-hidden shrink-0">
               ${state.user?.photoDataUrl
      ? `<img src="${state.user.photoDataUrl}" class="w-full h-full object-cover" />`
      : `<span class="text-2xl font-bold text-slate-300">${state.user?.name.charAt(0).toUpperCase() || 'D'}</span>`}
            </div>
            <div class="flex-1 min-w-0">
               <h2 class="text-lg font-bold text-[#0B1C3E] truncate">${state.user?.name || 'Driver'}</h2>
               <p class="text-xs text-slate-400 font-medium mb-2 truncate">${state.user?.phone || '+91'}</p>
               <div class="inline-flex items-center bg-emerald-50 border border-emerald-100 rounded-full px-2 py-0.5">
                  <span class="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">VERIFIED PARTNER</span>
               </div>
            </div>
         </div>

         <div class="space-y-4">
            ${renderMenuItem(Icons.Bell, 'Notifications')}
            ${renderMenuItem(Icons.Shield, 'Privacy & Security')}
            ${renderMenuItem(Icons.HelpCircle, 'Help & Support')}
         </div>

         <button id="sign-out-btn" class="w-full mt-8 bg-red-50 border border-red-100 text-red-500 font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-red-100 transition-colors">
            <div class="w-5 h-5">${Icons.LogOut}</div>
            Sign Out
         </button>

         <div class="mt-12 text-center">
            <div class="text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-1">MedGuardian Quantum Care</div>
            <div class="text-[10px] text-slate-300">v2.4.0 (Stable)</div>
         </div>
      </div>
    `;

  container.querySelector('#sign-out-btn')?.addEventListener('click', () => {
    updateState({ user: null, view: 'LOGIN' });
  });

  // Wire up menu buttons to show simple modals
  const notifBtn = container.querySelector('button[data-menu="Notifications"]');
  const privacyBtn = container.querySelector('button[data-menu="Privacy & Security"]');
  const helpBtn = container.querySelector('button[data-menu="Help & Support"]');

  notifBtn?.addEventListener('click', () => {
    const content = `
         <div class="space-y-3">
           <div class="flex items-center justify-between">
             <h4 class="font-bold">Recent Notifications</h4>
             <button id="notif-clear-btn" class="text-xs text-slate-400">Clear</button>
           </div>
           <div id="notif-list" class="max-h-64 overflow-y-auto text-sm text-slate-600">
             ${state.notifications && state.notifications.length ? state.notifications.map(n => `<div class="py-2 border-b border-slate-100"><div class="font-medium">${n.message}</div><div class="text-xs text-slate-400">${new Date(n.timestamp).toLocaleString()}</div></div>`).join('') : '<div class="text-slate-400">No notifications yet.</div>'}
           </div>
         </div>
       `;
    const overlay = showModal('Notifications', content);
    setTimeout(() => {
      overlay.querySelector('#notif-clear-btn')?.addEventListener('click', () => {
        updateState({ notifications: [] });
        overlay.remove();
      });
    }, 10);
  });

  privacyBtn?.addEventListener('click', () => {
    const content = `
         <div class="space-y-4">
           <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center">${state.user?.photoDataUrl ? `<img src="${state.user.photoDataUrl}" class="w-full h-full object-cover"/>` : `<span class="text-slate-300 font-bold">${(state.user?.name || 'D').charAt(0).toUpperCase()}</span>`}</div>
              <div class="flex-1">
                <div class="text-xs text-slate-500">Profile Photo</div>
                <div class="flex gap-2 mt-2">
                  <button id="profile-camera-btn" class="flex-1 bg-blue-50 text-blue-600 py-1.5 px-2 rounded text-xs font-bold hover:bg-blue-100">📷 Camera</button>
                  <button id="profile-file-btn" class="flex-1 bg-slate-100 text-slate-600 py-1.5 px-2 rounded text-xs font-bold hover:bg-slate-200">📁 Choose</button>
                </div>
                <input id="profile-photo-input" type="file" accept="image/*" class="hidden" />
                <video id="profile-camera-feed" class="hidden w-full rounded-lg mt-2" playsinline autoplay></video>
                <canvas id="profile-camera-canvas" class="hidden"></canvas>
                <div id="profile-camera-controls" class="hidden flex gap-2 mt-2">
                  <button id="profile-camera-capture" class="flex-1 bg-green-500 text-white py-1.5 rounded text-xs font-bold">✓ Capture</button>
                  <button id="profile-camera-cancel" class="flex-1 bg-slate-300 text-white py-1.5 rounded text-xs font-bold">✕ Cancel</button>
                </div>
              </div>
           </div>

           <div>
             <label class="text-xs font-bold text-slate-500">Display Name</label>
             <input id="profile-name-input" class="w-full mt-1 p-2 border border-slate-100 rounded-lg" value="${state.user?.name || ''}" />
           </div>

           <div>
             <label class="text-xs font-bold text-slate-500 mb-2 block">Mobile Number</label>
             <div id="mobile-section" class="space-y-2">
               <div class="flex gap-2 items-center">
                 <input id="mobile-display" type="text" class="flex-1 p-2 border border-slate-100 rounded-lg bg-slate-50" value="${state.user?.phone || ''}" disabled />
                 <button id="change-mobile-btn" class="bg-blue-50 text-blue-600 py-2 px-3 rounded text-xs font-bold hover:bg-blue-100">Change</button>
               </div>
             </div>
             
             <div id="otp-section" class="space-y-2 hidden">
               <input id="new-mobile-input" type="tel" placeholder="Enter new mobile number" maxlength="13" class="w-full p-2 border border-slate-100 rounded-lg" />
               <button id="send-otp-btn" class="w-full bg-blue-500 text-white py-2 rounded text-xs font-bold hover:bg-blue-600">Send OTP</button>
               <input id="otp-input" type="text" placeholder="Enter OTP" maxlength="6" class="w-full p-2 border border-slate-100 rounded-lg hidden" />
               <button id="verify-otp-btn" class="w-full bg-green-500 text-white py-2 rounded text-xs font-bold hover:bg-green-600 hidden">Verify OTP</button>
               <button id="cancel-mobile-btn" class="w-full bg-slate-300 text-slate-700 py-2 rounded text-xs font-bold hover:bg-slate-400">Cancel</button>
             </div>
           </div>

           <div>
             <label class="text-xs font-bold text-slate-500">Change Password</label>
             <input id="profile-old-pass" type="password" placeholder="Current password" class="w-full mt-1 p-2 border border-slate-100 rounded-lg mb-2" />
             <input id="profile-new-pass" type="password" placeholder="New password" class="w-full mt-1 p-2 border border-slate-100 rounded-lg" />
           </div>

           <div class="flex gap-3 mt-2">
             <button id="profile-save-btn" class="flex-1 bg-[#0B1C3E] text-white py-2 rounded-lg">Save</button>
             <button id="profile-cancel-btn" class="flex-1 border border-slate-200 py-2 rounded-lg">Cancel</button>
           </div>
         </div>
       `;

    const overlay = showModal('Privacy & Security', content);
    setTimeout(() => {
      const fileInput = overlay.querySelector('#profile-photo-input') as HTMLInputElement;
      const nameInput = overlay.querySelector('#profile-name-input') as HTMLInputElement;
      const saveBtn = overlay.querySelector('#profile-save-btn') as HTMLButtonElement;
      const cancelBtn = overlay.querySelector('#profile-cancel-btn') as HTMLButtonElement;
      const cameraBtn = overlay.querySelector('#profile-camera-btn') as HTMLButtonElement;
      const fileBtn = overlay.querySelector('#profile-file-btn') as HTMLButtonElement;
      const videoFeed = overlay.querySelector('#profile-camera-feed') as HTMLVideoElement;
      const canvas = overlay.querySelector('#profile-camera-canvas') as HTMLCanvasElement;
      const cameraControls = overlay.querySelector('#profile-camera-controls') as HTMLDivElement;
      const captureBtn = overlay.querySelector('#profile-camera-capture') as HTMLButtonElement;
      const cameraCancelBtn = overlay.querySelector('#profile-camera-cancel') as HTMLButtonElement;

      // Mobile number change elements
      const mobileSection = overlay.querySelector('#mobile-section') as HTMLDivElement;
      const otpSection = overlay.querySelector('#otp-section') as HTMLDivElement;
      const changeMobileBtn = overlay.querySelector('#change-mobile-btn') as HTMLButtonElement;
      const newMobileInput = overlay.querySelector('#new-mobile-input') as HTMLInputElement;
      const sendOtpBtn = overlay.querySelector('#send-otp-btn') as HTMLButtonElement;
      const otpInput = overlay.querySelector('#otp-input') as HTMLInputElement;
      const verifyOtpBtn = overlay.querySelector('#verify-otp-btn') as HTMLButtonElement;
      const cancelMobileBtn = overlay.querySelector('#cancel-mobile-btn') as HTMLButtonElement;
      const mobileDisplay = overlay.querySelector('#mobile-display') as HTMLInputElement;

      let generatedOtp = '';
      let newMobileNumber = '';

      let stream: MediaStream | null = null;

      // Mobile number change handlers
      changeMobileBtn?.addEventListener('click', () => {
        mobileSection.classList.add('hidden');
        otpSection.classList.remove('hidden');
      });

      sendOtpBtn?.addEventListener('click', () => {
        newMobileNumber = newMobileInput?.value || '';
        if (newMobileNumber.length < 10) {
          alert('Please enter a valid mobile number (10 digits).');
          return;
        }
        // Generate fake OTP
        generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
        alert(`OTP sent to ${newMobileNumber}\\n(Demo OTP: ${generatedOtp})`);
        newMobileInput.disabled = true;
        sendOtpBtn.classList.add('hidden');
        otpInput.classList.remove('hidden');
        verifyOtpBtn.classList.remove('hidden');
      });

      verifyOtpBtn?.addEventListener('click', () => {
        const enteredOtp = otpInput?.value || '';
        if (enteredOtp === generatedOtp) {
          const updatedUser = state.user ? { ...state.user, phone: newMobileNumber } : null;
          updateState({ user: updatedUser, savedProfile: updatedUser }); // Update saved profile too
          alert('Mobile number updated successfully!');
          mobileDisplay.value = newMobileNumber;
          mobileSection.classList.remove('hidden');
          otpSection.classList.add('hidden');
          newMobileInput.disabled = false;
          newMobileInput.value = '';
          otpInput.value = '';
          sendOtpBtn.classList.remove('hidden');
          otpInput.classList.add('hidden');
          verifyOtpBtn.classList.add('hidden');
        } else {
          alert('Invalid OTP. Please try again.');
        }
      });

      cancelMobileBtn?.addEventListener('click', () => {
        mobileSection.classList.remove('hidden');
        otpSection.classList.add('hidden');
        newMobileInput.disabled = false;
        newMobileInput.value = '';
        otpInput.value = '';
        sendOtpBtn.classList.remove('hidden');
        otpInput.classList.add('hidden');
        verifyOtpBtn.classList.add('hidden');
      });

      fileInput?.addEventListener('change', (e) => {
        const f = (e.target as HTMLInputElement).files?.[0];
        if (f) {
          const reader = new FileReader();
          reader.onload = () => {
            const dataUrl = reader.result as string;
            const updatedUser = state.user ? { ...state.user, photoDataUrl: dataUrl } : null;
            updateState({ user: updatedUser, savedProfile: updatedUser });
          };
          reader.readAsDataURL(f);
        }
      });

      // Camera button
      cameraBtn?.addEventListener('click', async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
          if (videoFeed && stream) {
            videoFeed.srcObject = stream;
            videoFeed.classList.remove('hidden');
            cameraControls.classList.remove('hidden');
            cameraBtn.disabled = true;
            fileBtn.disabled = true;
          }
        } catch (err) {
          alert('Camera access denied or not available.');
        }
      });

      // Capture photo from camera
      captureBtn?.addEventListener('click', () => {
        if (videoFeed && canvas) {
          canvas.width = videoFeed.videoWidth;
          canvas.height = videoFeed.videoHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(videoFeed, 0, 0);
            const dataUrl = canvas.toDataURL('image/png');
            const updatedUser = state.user ? { ...state.user, photoDataUrl: dataUrl } : null;
            updateState({ user: updatedUser, savedProfile: updatedUser });
          }
          // Stop stream
          if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
          }
          videoFeed.classList.add('hidden');
          cameraControls.classList.add('hidden');
          cameraBtn.disabled = false;
          fileBtn.disabled = false;
        }
      });

      // Cancel camera
      cameraCancelBtn?.addEventListener('click', () => {
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
          stream = null;
        }
        videoFeed.classList.add('hidden');
        cameraControls.classList.add('hidden');
        cameraBtn.disabled = false;
        fileBtn.disabled = false;
      });

      // File button
      fileBtn?.addEventListener('click', () => {
        fileInput.click();
      });

      saveBtn?.addEventListener('click', () => {
        const newName = nameInput?.value || state.user?.name || '';
        const updatedUser = state.user ? { ...state.user, name: newName } : null;
        updateState({ user: updatedUser, savedProfile: updatedUser });
        alert('Profile updated successfully (demo).');
        overlay.remove();
      });

      cancelBtn?.addEventListener('click', () => overlay.remove());
    }, 10);
  });

  helpBtn?.addEventListener('click', () => {
    showModal('Help & Support', '<p class="mb-2">Need help? Contact support at <a href="mailto:support@medguardian.example">support@medguardian.example</a></p><p class="text-xs text-slate-400">For urgent issues, call +91 1800-000-000.</p>');
  });

  container.appendChild(createBottomNav('SETTINGS'));
  return container;
}

function renderMenuItem(icon: string, label: string) {
  return `
    <button data-menu="${label}" class="w-full bg-white p-4 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] border border-slate-100 flex items-center justify-between hover:bg-slate-50 transition-colors group">
        <div class="flex items-center gap-4">
           <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <div class="w-5 h-5">${icon}</div>
           </div>
           <span class="font-bold text-[#0B1C3E] text-sm">${label}</span>
        </div>
        <div class="text-slate-300">${Icons.ChevronRight.replace('width="24"', 'width="16"').replace('height="24"', 'height="16"')}</div>
     </button>
   `;
}

function createDashboardView() {
  const container = createElement('div', 'h-full flex flex-col bg-[#F8FAFC]');

  const header = createElement('div', 'p-6 pt-10 pb-4');
  header.innerHTML = `
    <div class="flex items-center justify-between mb-8">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 rounded-full bg-slate-100 border-2 border-white shadow-md flex items-center justify-center overflow-hidden shrink-0">
          ${state.user?.photoDataUrl
      ? `<img src="${state.user.photoDataUrl}" class="w-full h-full object-cover" />`
      : `<span class="text-lg font-bold text-slate-300">${state.user?.name.charAt(0).toUpperCase() || 'D'}</span>`}
        </div>
        <div>
          <div class="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full px-3 py-1 mb-2 shadow-sm">
            <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">MedGuardian System</span>
          </div>
          <h1 class="text-2xl font-extrabold text-[#0B1C3E] tracking-tight">Hello, ${state.user?.name || 'Driver'}</h1>
        </div>
      </div>
      
      <button id="status-toggle-btn" class="flex items-center gap-2 ${state.isOnline ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'} text-white px-5 py-2.5 rounded-full shadow-lg font-bold transition-all active:scale-95">
        ${Icons.Power}
        <span class="text-xs font-bold tracking-widest">${state.isOnline ? 'ONLINE' : 'OFFLINE'}</span>
      </button>
    </div>

    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-bold text-[#0B1C3E]">Available Requests (${state.availableOrders.length})</h2>
      <span class="bg-white border border-slate-200 text-slate-400 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide">Live Feed</span>
    </div>
  `;

  header.querySelector('#status-toggle-btn')?.addEventListener('click', () => {
    const newState = !state.isOnline;
    let newOrders = state.availableOrders;

    // Generate new orders when going online
    if (newState) {
      // Use current location or default
      const currentLat = state.location.lat || 28.7041;
      const currentLng = state.location.lng || 77.1025;
      
      // Generate 2-3 urgent and 4-5 normal orders near driver
      const urgentCount = 2 + Math.floor(Math.random() * 2); // 2-3
      const normalCount = 4 + Math.floor(Math.random() * 2); // 4-5
      const ordersNearby = generateOrdersNearLocation(currentLat, currentLng, urgentCount, normalCount);
      updateState({ isOnline: newState, availableOrders: ordersNearby });
    } else {
      updateState({ isOnline: newState, availableOrders: newOrders });
    }
  });

  const content = createElement('div', 'flex-1 overflow-y-auto px-6 pb-6 space-y-4');

  if (!state.isOnline) {
    content.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center opacity-60">
        <div class="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mb-4 text-slate-400">
           <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" x2="12" y1="2" y2="12"/></svg>
        </div>
        <h3 class="font-bold text-slate-600 text-lg mb-2">You are Offline</h3>
        <p class="text-sm">Go online to start receiving delivery requests.</p>
      </div>
    `;
  } else {
    // Filter orders by distance < 30 km
    const nearbyOrders = state.availableOrders.filter(order => {
      const dist = haversine(state.location.lat, state.location.lng, order.pharmacy.lat, order.pharmacy.lng);
      return dist < 30;
    });

    if (nearbyOrders.length === 0) {
      content.innerHTML = `
         <div class="h-full flex flex-col items-center justify-center pt-20">
           <div class="relative w-20 h-20 mb-6">
              <div class="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
              <div class="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
              <div class="absolute inset-0 flex items-center justify-center">
                  <div class="text-blue-500">${Icons.MapPin}</div>
              </div>
           </div>
           <p class="text-slate-500 font-medium animate-pulse">Searching for orders within 30 km...</p>
         </div>
      `;
    } else {
      nearbyOrders.forEach(order => {
        const isUrgent = order.priority === 'URGENT';

        const card = createElement('div', 'bg-white rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 relative animate-[fadeIn_0.3s_ease-out]');
        card.innerHTML = `
        <div class="flex justify-between items-start mb-4">
          <div>
            <h3 class="text-xl font-extrabold text-[#0B1C3E] leading-tight mb-1">${order.pharmacy.name}</h3>
            <p class="text-sm text-slate-500 font-medium flex items-center">
              <span class="w-4 h-4 text-slate-400 mr-2 flex-shrink-0">${Icons.MapPin.replace('width="24"', 'width="16"').replace('height="24"', 'height="16"')}</span>
              ${order.pharmacy.address}
            </p>
          </div>
          ${isUrgent ? `
          <div class="bg-red-50 border border-red-100 text-red-500 px-3 py-1.5 rounded-lg flex items-center gap-3 shadow-sm">
             <span class="text-[10px] font-bold uppercase tracking-wide">URGENT</span>
          </div>` : ''}
        </div>

        <div class="flex gap-3 mb-5">
           <div class="bg-[#F8FAFC] rounded-xl p-3 w-28 border border-slate-50">
              <div class="text-[10px] font-bold text-slate-400 uppercase mb-0.5 tracking-wider">PAY</div>
              <div class="text-xl font-extrabold text-[#0B1C3E]">₹${order.earnings}</div>
           </div>
           <div class="bg-[#F8FAFC] rounded-xl p-3 w-28 border border-slate-50">
              <div class="text-[10px] font-bold text-slate-400 uppercase mb-0.5 tracking-wider">TRIP</div>
              <div class="text-xl font-extrabold text-[#0B1C3E]">${order.distance} km</div>
           </div>
        </div>

        <button class="w-full bg-white border border-slate-200 text-[#0B1C3E] font-bold py-3.5 rounded-xl hover:bg-slate-50 hover:border-slate-300 active:scale-[0.99] transition-all text-sm tracking-wide shadow-sm accept-btn">
           Accept Assignment
        </button>
      `;

        card.querySelector('.accept-btn')?.addEventListener('click', () => {
          // Prevent accepting new orders if already on a mission
          if (state.activeOrder && (state.activeOrder.status === 'PICKUP' || state.activeOrder.status === 'TRANSIT')) {
            alert('You already have an active mission. Please complete or cancel it first.');
            return;
          }

          // Show confirmation modal instead of immediate acceptance
          showAcceptConfirmationModal(order);
        });

        content.appendChild(card);
      });
    }
  }

  container.appendChild(header);
  container.appendChild(content);
  container.appendChild(createBottomNav('DASHBOARD'));

  return container;
}


// Helper to enhance order with OSRM details
async function enrichOrderWithOSRM(order: Order): Promise<Order> {
  const pickupRoute = await getRouteDetails(
    { lat: state.location.lat, lng: state.location.lng },
    { lat: order.pharmacy.lat, lng: order.pharmacy.lng }
  );

  const deliveryRoute = await getRouteDetails(
    { lat: order.pharmacy.lat, lng: order.pharmacy.lng },
    { lat: order.patient.lat, lng: order.patient.lng }
  );

  if (pickupRoute && deliveryRoute) {
    const totalDist = (pickupRoute.distance + deliveryRoute.distance) / 1000;
    // Update earnings based on real distance
    return {
      ...order,
      distance: Number(totalDist.toFixed(1)),
      earnings: Math.max(15, Math.round(totalDist * 3.5))
    };
  }
  return order;
}

function showAcceptConfirmationModal(order: Order) {
  // Fetch details for the popup
  Promise.all([
    getRouteDetails(
      { lat: state.location.lat, lng: state.location.lng },
      { lat: order.pharmacy.lat, lng: order.pharmacy.lng }
    ),
    getRouteDetails(
      { lat: order.pharmacy.lat, lng: order.pharmacy.lng },
      { lat: order.patient.lat, lng: order.patient.lng }
    )
  ]).then(([pickup, drop]) => {
    const pickupDistVal = pickup ? pickup.distance / 1000 : 0.5;
    const pickupDist = pickupDistVal.toFixed(1);
    const pickupTime = Math.ceil(pickupDistVal * 3.5);

    const dropDistVal = drop ? drop.distance / 1000 : 2.0;
    const dropDist = dropDistVal.toFixed(1);
    const dropTime = Math.ceil(dropDistVal * 3.5);

    const overlay = createElement('div', 'fixed inset-0 z-[150] bg-black/60 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]');

    overlay.innerHTML = `
        <div class="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl transform transition-all scale-100">
            <!-- Header -->
            <div class="bg-[#0B1C3E] p-6 text-white flex justify-between items-center">
               <div>
                  <h2 class="text-xl font-extrabold">New Assignment Request</h2>
                  <p class="text-blue-200 text-sm">Review mission details before accepting</p>
               </div>
               <div class="bg-white/10 px-4 py-2 rounded-xl text-center">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-blue-200">EARNINGS</div>
                  <div class="text-2xl font-extrabold text-[#4ADE80]">₹${order.earnings}</div>
               </div>
            </div>

            <div class="p-0">
               <div class="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-100 h-auto">
                  
                  <!-- Pickup Section -->
                  <div class="flex-1 p-6 space-y-4">
                     <div class="flex items-center gap-3 mb-2">
                        <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs shadow-sm">1</div>
                        <h3 class="font-bold text-[#0B1C3E] uppercase tracking-wide text-sm">Pickup Details</h3>
                     </div>
                     
                     <div class="pl-11">
                        <h4 class="font-bold text-lg text-[#0B1C3E] leading-tight mb-1">${order.pharmacy.name}</h4>
                        <p class="text-sm text-slate-500 mb-4">${order.pharmacy.address}</p>
                        
                        <div class="flex gap-3">
                           <div class="bg-blue-50 px-3 py-2 rounded-lg border border-blue-100">
                              <div class="text-[10px] font-bold text-blue-400 uppercase">DISTANCE</div>
                              <div class="font-bold text-[#0B1C3E]">${pickupDist} km</div>
                           </div>
                           <div class="bg-blue-50 px-3 py-2 rounded-lg border border-blue-100">
                               <div class="text-[10px] font-bold text-blue-400 uppercase">ETA</div>
                               <div class="font-bold text-[#0B1C3E]">${pickupTime} mins</div>
                           </div>
                        </div>
                     </div>
                  </div>

                  <!-- Drop Section -->
                  <div class="flex-1 p-6 space-y-4 bg-slate-50/50">
                     <div class="flex items-center gap-3 mb-2">
                        <div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs shadow-sm">2</div>
                        <h3 class="font-bold text-[#0B1C3E] uppercase tracking-wide text-sm">Drop Details</h3>
                     </div>

                     <div class="pl-11">
                        <h4 class="font-bold text-lg text-[#0B1C3E] leading-tight mb-1">${order.patient.name}</h4>
                        <p class="text-sm text-slate-500 mb-4">${order.patient.address}</p>
                        
                        <div class="flex gap-3">
                           <div class="bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                              <div class="text-[10px] font-bold text-emerald-500 uppercase">TRIP DIST.</div>
                              <div class="font-bold text-[#0B1C3E]">${dropDist} km</div>
                           </div>
                           <div class="bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                               <div class="text-[10px] font-bold text-emerald-500 uppercase">ETA</div>
                               <div class="font-bold text-[#0B1C3E]">${dropTime} mins</div>
                           </div>
                        </div>
                     </div>
                  </div>

               </div>
            </div>

            <!-- Footer Actions -->
            <div class="p-6 bg-white border-t border-slate-100 flex gap-4">
               <button id="modal-cancel-btn" class="flex-1 py-4 rounded-xl border-2 border-slate-100 font-bold text-slate-500 hover:bg-slate-50 active:scale-[0.98] transition-all uppercase tracking-wide text-sm">
                  Cancel
               </button>
               <button id="modal-confirm-btn" class="flex-[2] py-4 rounded-xl bg-[#0B1C3E] font-bold text-white shadow-xl shadow-blue-900/10 hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all uppercase tracking-wide text-sm flex items-center justify-center gap-2">
                  ${Icons.CheckCircle.replace('width="24"', 'width="18"').replace('height="24"', 'height="18"')}
                  Confirm Pickup
               </button>
            </div>
        </div>
     `;

    document.body.appendChild(overlay);

    overlay.querySelector('#modal-cancel-btn')?.addEventListener('click', () => {
      overlay.remove();
    });

    overlay.querySelector('#modal-confirm-btn')?.addEventListener('click', () => {
      overlay.remove();
      // Proceed to accept assignment
      const driverId = state.user?.id || 'd1'; // Fallback for demo
      
      // Update state immediately - don't wait for API
      order.status = 'PICKUP';
      updateState({
        activeOrder: order,
        availableOrders: state.availableOrders.filter(o => o.id !== order.id),
        view: 'MISSION',
        isScanning: false
      });
      pushNotification(`Accepted assignment ${order.id}`);
      
      // Also call API in background
      api.acceptOrder(order.id, driverId).catch(err => console.error('API Error:', err));
    });
  });
}

function showMissionDetailsModal(order: Order, actualDist?: number, actualDuration?: number) {
  // Use OSRM values if available, else standard fallback
  const dist = actualDist ? (actualDist / 1000).toFixed(1) : order.distance;
  const eta = formatDuration(Math.ceil(Number(dist) * 3.5));

  // Create Trip Info
  const totalTripDist = (Number(dist) * 1.5).toFixed(1); // Rough estimate of full trip
  const totalEarnings = order.earnings;
  const tempReq = order.priority === 'COLD_CHAIN' ? '2°C - 8°C (Cooler Required)' : 'None';

  const content = `
    <div class="space-y-6">
       <!-- Pickup Details -->
       <div class="bg-blue-50/50 rounded-2xl p-5 border border-blue-100 relative overflow-hidden">
          <div class="absolute top-0 right-0 p-2 opacity-5">
             ${Icons.Box.replace('width="24"', 'width="64"').replace('height="24"', 'height="64"')}
          </div>
          <h4 class="font-bold text-blue-900 text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
             <span class="w-2 h-2 rounded-full bg-blue-500"></span>
             Pickup Details
          </h4>
          
          <div class="space-y-3 relative z-10">
             <div>
                <div class="text-[10px] uppercase text-blue-400 font-bold mb-0.5">PHARMACY NAME</div>
                <div class="font-extrabold text-[#0B1C3E] text-lg leading-tight">${order.pharmacy.name}</div>
             </div>
             <div>
                <div class="text-[10px] uppercase text-blue-400 font-bold mb-0.5">FULL ADDRESS</div>
                <div class="text-sm text-slate-600 leading-snug">${order.pharmacy.address}</div>
             </div>
             <div class="flex gap-4 pt-1">
                <div>
                  <div class="text-[10px] uppercase text-blue-400 font-bold mb-0.5">DISTANCE</div>
                  <div class="font-bold text-[#0B1C3E]">${dist} km</div>
                </div>
                <div>
                  <div class="text-[10px] uppercase text-blue-400 font-bold mb-0.5">ETA</div>
                  <div class="font-bold text-[#0B1C3E]">${eta}</div>
                </div>
                <div class="ml-auto text-right">
                   <div class="text-[10px] uppercase text-blue-400 font-bold mb-0.5">EARNINGS</div>
                   <div class="font-bold text-emerald-600">₹${Math.floor(order.earnings * 0.4)}</div>
                </div>
             </div>
          </div>
       </div>

       <!-- Delivery Details -->
       <div class="bg-emerald-50/50 rounded-2xl p-5 border border-emerald-100 relative overflow-hidden">
          <div class="absolute top-0 right-0 p-2 opacity-5">
             ${Icons.MapPin.replace('width="24"', 'width="64"').replace('height="24"', 'height="64"')}
          </div>
          <h4 class="font-bold text-emerald-900 text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
             <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
             Delivery Details
          </h4>
          
          <div class="space-y-3 relative z-10">
             <div>
                <div class="text-[10px] uppercase text-emerald-400 font-bold mb-0.5">CUSTOMER NAME</div>
                <div class="font-extrabold text-[#0B1C3E] text-lg leading-tight">${order.patient.name}</div>
             </div>
             <div>
                <div class="text-[10px] uppercase text-emerald-400 font-bold mb-0.5">FULL ADDRESS</div>
                <div class="text-sm text-slate-600 leading-snug">${order.patient.address}</div>
             </div>
             <div class="flex gap-4 pt-1">
                <div>
                  <div class="text-[10px] uppercase text-emerald-400 font-bold mb-0.5">DIST. FROM PHARMACY</div>
                  <div class="font-bold text-[#0B1C3E]">${(Number(dist) * 0.8).toFixed(1)} km</div>
                </div>
                <div class="ml-auto text-right">
                   <div class="text-[10px] uppercase text-emerald-400 font-bold mb-0.5">EARNINGS</div>
                   <div class="font-bold text-emerald-600">₹${Math.ceil(order.earnings * 0.6)}</div>
                </div>
             </div>
          </div>
       </div>

       <!-- Trip Info -->
       <div class="bg-slate-50 rounded-xl p-4 border border-slate-100">
          <h4 class="font-bold text-slate-700 text-xs uppercase tracking-widest mb-3">Trip Info</h4>
          <div class="grid grid-cols-2 gap-y-4 gap-x-2">
             <div>
                <div class="text-[10px] font-bold text-slate-400 uppercase">PACKAGE ID</div>
                <div class="font-mono font-bold text-[#0B1C3E] text-sm">${order.id}</div>
             </div>
             <div>
                <div class="text-[10px] font-bold text-slate-400 uppercase">TEMPERATURE</div>
                <div class="font-bold text-[#0B1C3E] text-sm">${tempReq}</div>
             </div>
             <div>
                <div class="text-[10px] font-bold text-slate-400 uppercase">TOTAL DISTANCE</div>
                <div class="font-bold text-[#0B1C3E] text-sm">${totalTripDist} km</div>
             </div>
             <div>
                <div class="text-[10px] font-bold text-slate-400 uppercase">TOTAL EARNING</div>
                <div class="font-extrabold text-emerald-600 text-lg">₹${totalEarnings}</div>
             </div>
          </div>
       </div>
    </div>
  `;

  showModal('Mission Summary', content);
}

function createMissionView() {
  const container = createElement('div', 'h-full flex flex-col bg-[#F8FAFC] relative overflow-hidden');

  const order = state.activeOrder!;

  if (order.status === 'PICKUP') {
    if (state.isScanning) {
      // --- SCANNER VIEW ---
      const header = createElement('div', 'bg-white p-4 flex items-center relative border-b border-slate-50');
      header.innerHTML = `
           <button id="scan-back-btn" class="p-2 text-[#0B1C3E]">${Icons.ArrowLeft}</button>
           <h1 class="flex-1 text-center font-bold text-[#0B1C3E]">Scan Package</h1>
           <div class="w-10"></div> <!-- Spacer -->
        `;

      header.querySelector('#scan-back-btn')?.addEventListener('click', () => {
        updateState({ isScanning: false });
      });

      const content = createElement('div', 'flex-1 flex flex-col items-center justify-center p-8 bg-[#F8FAFC]');
      content.innerHTML = `
           <div class="bg-white p-8 rounded-[2rem] shadow-lg border border-slate-100 w-full max-w-xs text-center mb-8 relative overflow-hidden">
              <div class="flex justify-end mb-2 text-slate-300"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg></div>
              
              <div class="text-[#0B1C3E] mb-4 flex justify-center">
                 ${Icons.QrPhone}
              </div>
              <p class="text-slate-600 text-sm mb-1">Request Camera Permissions</p>
              <button class="text-blue-600 text-sm font-medium underline decoration-blue-200">Scan an Image File</button>
           </div>
           
           <h3 class="font-bold text-[#0B1C3E] mb-2">Align QR Code</h3>
           <p class="text-slate-400 text-sm mb-8 text-center">Place the package label within the frame.</p>

           <button id="sim-scan-btn" class="bg-white border border-slate-200 text-[#0B1C3E] font-bold py-3 px-6 rounded-xl shadow-sm hover:bg-slate-50 w-full max-w-xs flex items-center justify-center gap-2">
              ${Icons.Scan.replace('width="24"', 'width="16"').replace('height="24"', 'height="16"')}
              Simulate Scan (Demo)
           </button>

           <div class="mt-auto text-[10px] font-bold text-slate-300 uppercase tracking-widest pt-8">Dev Mode Enabled</div>
        `;

      content.querySelector('#sim-scan-btn')?.addEventListener('click', () => {
        const btn = content.querySelector('#sim-scan-btn') as HTMLButtonElement;
        btn.innerText = "Verifying...";
        setTimeout(() => {
          order.status = 'TRANSIT';
          updateState({ activeOrder: order, isScanning: false });
          pushNotification(`You picked order ${order.id}.`);
        }, 1000);
      });

      container.appendChild(header);
      container.appendChild(content);
    } else {
      // --- MAP VIEW FOR PICKUP ---
      // Use Haversine as fallback, but fetch real route details
      let currentDist = haversine(state.location.lat, state.location.lng, order.pharmacy.lat, order.pharmacy.lng);
      let eta = formatDuration(Math.ceil(currentDist * 3.5));

      // Fetch accurate OSRM details
      getRouteDetails(
        { lat: state.location.lat, lng: state.location.lng },
        { lat: order.pharmacy.lat, lng: order.pharmacy.lng }
      ).then(details => {
        if (details) {
          const distKm = Number((details.distance / 1000).toFixed(1));
          const durationMins = Math.ceil(distKm * 3.5);

          currentDist = distKm;
          eta = formatDuration(durationMins);

          // Update correction factor for live updates
          if (currentDist > 0) {
            routeCorrectionFactor = distKm / (haversine(state.location.lat, state.location.lng, order.pharmacy.lat, order.pharmacy.lng) || 1);
          }

          // Update UI
          const timeEl = document.getElementById('live-time');
          const distEl = document.getElementById('live-distance');
          if (timeEl) timeEl.textContent = eta;
          if (distEl) distEl.textContent = `${distKm} km away`;
        }
      });

      // Map Container
      const mapBackground = createElement('div', 'absolute inset-0 bg-[#F3F4F6] z-0 overflow-hidden rounded-t-[2rem]');
      mapBackground.id = 'map-container';

      // Bottom Sheet
      const bottomSheet = createElement('div', 'absolute bottom-0 left-0 right-0 bg-white rounded-t-[2rem] shadow-[0_-10px_40px_rgba(0,0,0,0.08)] z-20 transition-transform duration-300 ease-in-out transform');
      bottomSheet.style.height = '60%';
      bottomSheet.style.transform = 'translateY(0%)';

      const openMapBtn = createElement('button', 'absolute right-6 -top-5 bg-[#0B1C3E] text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 shadow-2xl active:scale-95 transition-transform z-30 font-bold text-sm');
      openMapBtn.innerHTML = `👉 Open Map`;
      openMapBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const url = `https://www.google.com/maps/dir/?api=1&origin=${state.location.lat},${state.location.lng}&destination=${order.pharmacy.lat},${order.pharmacy.lng}&travelmode=driving`;
        window.open(url, '_blank');
      });

      bottomSheet.appendChild(openMapBtn);

      const sheetContent = createElement('div', 'h-full flex flex-col p-6 pb-24');
      sheetContent.innerHTML = `
          <div id="sheet-handle" class="w-full flex justify-center pb-6 cursor-pointer">
              <div class="w-12 h-1 bg-slate-200 rounded-full"></div>
          </div>

          <div class="flex-shrink-0">
              <div class="flex items-center justify-between mb-2">
                 <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">PICKUP LOCATION</div>
                 <div class="flex items-center gap-3">
                     <button id="mission-details-btn" class="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">View Details</button>
                     <div class="text-right">
                        <span class="text-xl font-extrabold text-[#0B1C3E]" id="live-time">${eta}</span>
                     </div>
                 </div>
              </div>

              <div class="flex items-start gap-4 mb-6">
                 <div class="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center flex-shrink-0 text-emerald-600">
                    ${Icons.MapPin.replace('width="24"', 'width="24"').replace('height="24"', 'height="24"')}
                 </div>
                 <div class="flex-1">
                    <h2 class="text-xl font-extrabold text-[#0B1C3E] leading-tight mb-1">${order.pharmacy.name}</h2>
                    <p class="text-sm text-slate-500 font-medium leading-snug mb-2">${order.pharmacy.address}</p>
                    
                    <div class="flex items-center gap-2">
                       <span class="inline-flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-[10px] font-bold text-slate-500">
                          ${Icons.Box.replace('width="24"', 'width="12"').replace('height="24"', 'height="12"')}
                          ${order.items.length} Items
                       </span>
                       <span class="text-[10px] font-bold text-slate-400" id="live-distance">${currentDist} km away</span>
                    </div>
                 </div>
              </div>
          </div>

          <div class="flex-1 overflow-y-auto pt-2 space-y-4">
              <div class="bg-slate-50 rounded-xl p-4 text-sm text-slate-500">
                 <h4 class="font-bold text-[#0B1C3E] mb-1">Pickup Instructions</h4>
                 <p>Go to the counter and show Order ID: <span class="font-bold text-[#0B1C3E]">${order.id}</span></p>
              </div>

              <button id="start-scan-btn" class="w-full bg-[#0B1C3E] text-white text-sm font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl active:scale-[0.98] transition-all">
                 ${Icons.Scan.replace('width="24"', 'width="18"').replace('height="24"', 'height="18"')}
                 <span>Scan Package</span>
              </button>
              
              <button id="cancel-pickup-btn" class="w-full text-red-500 text-xs font-bold py-3 uppercase tracking-wider hover:bg-red-50 rounded-xl transition-colors">
                 Cancel Mission
              </button>
          </div>
        `;

      // Back Button Overlay
      const backBtn = createElement('button', 'absolute top-6 left-6 z-10 bg-white p-2.5 rounded-full shadow-lg text-[#0B1C3E] hover:bg-slate-50 transition-colors');
      backBtn.innerHTML = Icons.ArrowLeft;
      backBtn.addEventListener('click', () => {
        if (confirm(`Cancel pickup for ${order.id}?`)) {
          updateState({
            activeOrder: null,
            availableOrders: [order, ...state.availableOrders],
            view: 'DASHBOARD'
          });
        }
      });

      let isExpanded = true;
      const handle = sheetContent.querySelector('#sheet-handle') as HTMLElement;

      handle.addEventListener('click', () => {
        isExpanded = !isExpanded;
        bottomSheet.style.transform = isExpanded ? 'translateY(0%)' : 'translateY(60%)';

        setTimeout(() => {
          if (mapInstance && window.L) {
            mapInstance.invalidateSize();
          }
        }, 300);
      });

      sheetContent.querySelector('#mission-details-btn')?.addEventListener('click', () => {
        // Fetch accurate details again for the modal
        getRouteDetails(
          { lat: state.location.lat, lng: state.location.lng },
          { lat: order.pharmacy.lat, lng: order.pharmacy.lng }
        ).then(details => {
          showMissionDetailsModal(order, details?.distance, details?.duration);
        });
      });

      sheetContent.querySelector('#start-scan-btn')?.addEventListener('click', () => {
        updateState({ isScanning: true });
      });

      sheetContent.querySelector('#cancel-pickup-btn')?.addEventListener('click', () => {
        if (confirm(`Cancel pickup for ${order.id}?`)) {
          updateState({
            activeOrder: null,
            availableOrders: [order, ...state.availableOrders],
            view: 'DASHBOARD'
          });
        }
      });

      bottomSheet.appendChild(sheetContent);

      container.appendChild(mapBackground);
      container.appendChild(backBtn);
      container.appendChild(bottomSheet);
      container.appendChild(createBottomNav('MISSION'));

      // Initialize Leaflet Map
      setTimeout(async () => {
        if (!mapInstance && document.getElementById('map-container')) {
          try {
            injectMarkerStyles();
            const leafletLoaded = await loadLeaflet();
            if (!leafletLoaded) return;

            // Center between Driver and Pharmacy
            const centerLat = (state.location.lat + order.pharmacy.lat) / 2;
            const centerLng = (state.location.lng + order.pharmacy.lng) / 2;

            mapInstance = initializeLeafletMap('map-container', { lat: centerLat, lng: centerLng }, 14);

            if (!mapInstance) return;

            // Markers: Driver -> Pharmacy
            addMarkersToMap(mapInstance, {
              start: { lat: state.location.lat, lng: state.location.lng }, // Start of route (Driver)
              end: { lat: order.pharmacy.lat, lng: order.pharmacy.lng },   // End of route (Pharmacy)
              driver: { lat: state.location.lat, lng: state.location.lng },
              startTitle: 'My Location',
              endTitle: 'Pharmacy',
              startType: 'driver',
              endType: 'pharmacy'
            });

            // Route: Driver -> Pharmacy
            await addRouteOSRM(mapInstance,
              { lat: state.location.lat, lng: state.location.lng },
              { lat: order.pharmacy.lat, lng: order.pharmacy.lng }
            );

            fitMapBounds(mapInstance, [
              { lat: state.location.lat, lng: state.location.lng },
              { lat: order.pharmacy.lat, lng: order.pharmacy.lng }
            ]);

          } catch (e) {
            console.error('Leaflet map init error:', e);
          }
        }
      }, 100);
    }

  } else if (order.status === 'TRANSIT') {
    // Use Haversine as fallback
    let currentDist = haversine(state.location.lat, state.location.lng, order.patient.lat, order.patient.lng);
    let eta = formatDuration(Math.ceil(currentDist * 3.5));

    // Fetch accurate OSRM details
    getRouteDetails(
      { lat: state.location.lat, lng: state.location.lng },
      { lat: order.patient.lat, lng: order.patient.lng }
    ).then(details => {
      if (details) {
        const distKm = Number((details.distance / 1000).toFixed(1));
        const durationMins = Math.ceil(distKm * 3.5);

        currentDist = distKm;
        eta = formatDuration(durationMins);

        // Update correction factor for live updates
        if (currentDist > 0) {
          routeCorrectionFactor = distKm / (haversine(state.location.lat, state.location.lng, order.patient.lat, order.patient.lng) || 1);
        }

        // Update UI
        const timeEl = document.getElementById('live-time');
        const distEl = document.getElementById('live-distance');
        if (timeEl) timeEl.textContent = eta;
        if (distEl) distEl.textContent = `${distKm} km away`;
      }
    });

    // Map Container
    const mapBackground = createElement('div', 'absolute inset-0 bg-[#F3F4F6] z-0 overflow-hidden rounded-t-[2rem]');
    mapBackground.id = 'map-container';

    // Bottom Sheet
    const bottomSheet = createElement('div', 'absolute bottom-0 left-0 right-0 bg-white rounded-t-[2rem] shadow-[0_-10px_40px_rgba(0,0,0,0.08)] z-20 transition-transform duration-300 ease-in-out transform');
    bottomSheet.style.height = '80%';
    bottomSheet.style.transform = 'translateY(60%)';

    const openMapBtn = createElement('button', 'absolute right-6 -top-5 bg-[#0B1C3E] text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 shadow-2xl active:scale-95 transition-transform z-30 font-bold text-sm');
    openMapBtn.innerHTML = `👉 Open Map`;
    openMapBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Navigate Driver -> Patient
      const url = `https://www.google.com/maps/dir/?api=1&origin=${state.location.lat},${state.location.lng}&destination=${order.patient.lat},${order.patient.lng}&travelmode=driving`;
      window.open(url, '_blank');
    });

    bottomSheet.appendChild(openMapBtn);

    const sheetContent = createElement('div', 'h-full flex flex-col p-6 pb-24');
    sheetContent.innerHTML = `
      <div id="sheet-handle" class="w-full flex justify-center pb-6 cursor-pointer">
          <div class="w-12 h-1 bg-slate-200 rounded-full"></div>
      </div>

      <div class="flex-shrink-0">
          <div class="flex items-center justify-between mb-2">
             <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">DESTINATION</div>
             <div class="flex items-center gap-3">
                 <button id="mission-details-btn" class="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">View Details</button>
                 <div class="text-right">
                    <span class="text-xl font-extrabold text-[#0B1C3E]" id="live-time">${eta}</span>
                 </div>
             </div>
          </div>

          <div class="flex items-start gap-4 mb-6">
             <div class="w-12 h-12 bg-[#F1F5F9] rounded-2xl flex items-center justify-center flex-shrink-0 text-[#0B1C3E]">
                ${Icons.MapPin.replace('width="24"', 'width="24"').replace('height="24"', 'height="24"')}
             </div>
             <div class="flex-1">
                <h2 class="text-xl font-extrabold text-[#0B1C3E] leading-tight mb-1">${order.patient.name}</h2>
                <p class="text-sm text-slate-500 font-medium leading-snug mb-2">${order.patient.address}</p>
                
                <div class="flex items-center gap-2">
                   <span class="inline-flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-[10px] font-bold text-slate-500">
                      ${Icons.Box.replace('width="24"', 'width="12"').replace('height="24"', 'height="12"')}
                      ${order.items.length} Items
                   </span>
                   <span class="text-[10px] font-bold text-slate-400" id="live-distance">${currentDist} km away</span>
                </div>
             </div>
          </div>
      </div>

      <div class="flex-1 overflow-y-auto pt-2 space-y-6">
          <div class="flex gap-4">
             <a href="tel:${order.patient.phone}" class="flex-1 border border-slate-200 rounded-xl py-3.5 flex items-center justify-center gap-2 text-sm font-bold text-[#0B1C3E] hover:bg-slate-50 transition-colors">
                ${Icons.Phone.replace('width="24"', 'width="18"').replace('height="24"', 'height="18"')}
                Call
             </a>
             <button class="flex-1 border border-slate-200 rounded-xl py-3.5 flex items-center justify-center gap-2 text-sm font-bold text-[#0B1C3E] hover:bg-slate-50 transition-colors">
                ${Icons.Shield.replace('width="24"', 'width="18"').replace('height="24"', 'height="18"')}
                Report
             </button>
          </div>

          <div class="bg-slate-50 rounded-xl p-4 text-sm text-slate-500">
             <h4 class="font-bold text-[#0B1C3E] mb-1">Delivery Notes</h4>
             <p>Please leave the package at the security gate if the customer is not available. Verification code required.</p>
          </div>

          <div class="flex flex-col gap-3">
             <button id="arrived-btn" class="w-full bg-[#0B1C3E] text-white text-sm font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl active:scale-[0.98] transition-all">
                <span>Tap when Arrived</span>
                ${Icons.ChevronRight.replace('width="24"', 'width="16"').replace('height="24"', 'height="16"')}
             </button>
             
             <button id="cancel-btn" class="w-full text-red-500 text-xs font-bold py-3 uppercase tracking-wider hover:bg-red-50 rounded-xl transition-colors">
                Return Package / Cancel
             </button>
          </div>
      </div>
    `;

    // Back Button Overlay
    const backBtn = createElement('button', 'absolute top-6 left-6 z-10 bg-white p-2.5 rounded-full shadow-lg text-[#0B1C3E] hover:bg-slate-50 transition-colors');
    backBtn.innerHTML = Icons.ArrowLeft;
    backBtn.addEventListener('click', () => updateState({ view: 'DASHBOARD' }));

    let isExpanded = false;
    const handle = sheetContent.querySelector('#sheet-handle') as HTMLElement;

    // Toggle Bottom Sheet & Map View
    handle.addEventListener('click', () => {
      isExpanded = !isExpanded;
      bottomSheet.style.transform = isExpanded ? 'translateY(0%)' : 'translateY(60%)';

      // Resize Map logic for Leaflet
      setTimeout(() => {
        if (mapInstance && window.L) {
          // Trigger invalidateSize for Leaflet
          mapInstance.invalidateSize();
          if (!isExpanded) {
            // Map Maximized -> Center on Driver
            centerMapOnLocation(mapInstance, { lat: state.location.lat, lng: state.location.lng }, 15);
          }
        }
      }, 300);
    });

    sheetContent.querySelector('#mission-details-btn')?.addEventListener('click', () => {
      // Fetch accurate details again for the modal
      getRouteDetails(
        { lat: state.location.lat, lng: state.location.lng },
        { lat: order.patient.lat, lng: order.patient.lng }
      ).then(details => {
        showMissionDetailsModal(order, details?.distance, details?.duration);
      });
    });

    sheetContent.querySelector('#arrived-btn')?.addEventListener('click', () => {
      if (confirm("Have you arrived at the delivery location?")) {
        order.status = 'DELIVERED';
        updateState({ activeOrder: order });
        pushNotification(`Arrived for ${order.id}. Please verify OTP to complete.`);
      }
    });

    sheetContent.querySelector('#cancel-btn')?.addEventListener('click', () => {
      if (confirm("Are you sure you want to return this package and cancel delivery?")) {
        // Reset order status and return to available pool
        order.status = 'PENDING';
        // Add to available pool if not present (simple check by ID)
        if (!state.availableOrders.find(o => o.id === order.id)) {
          state.availableOrders.push(order);
        }
        updateState({ activeOrder: null, view: 'DASHBOARD' });
        pushNotification(`You cancelled order ${order.id}.`);
      }
    });

    bottomSheet.appendChild(sheetContent);

    container.appendChild(mapBackground);
    container.appendChild(backBtn);
    container.appendChild(bottomSheet);
    container.appendChild(createBottomNav('MISSION'));

    // Initialize Leaflet Map
    setTimeout(async () => {
      if (!mapInstance && document.getElementById('map-container')) {
        try {
          console.log('🗺️ Initializing Leaflet map...');

          // Inject marker styles
          injectMarkerStyles();

          // Load Leaflet library
          const leafletLoaded = await loadLeaflet();
          if (!leafletLoaded) {
            console.error('Failed to load Leaflet library');
            return;
          }

          // Calculate center point
          const centerLat = (order.pharmacy.lat + order.patient.lat) / 2;
          const centerLng = (order.pharmacy.lng + order.patient.lng) / 2;

          // Initialize Leaflet map
          mapInstance = initializeLeafletMap('map-container', { lat: centerLat, lng: centerLng }, 14);

          if (!mapInstance) {
            console.error('Failed to initialize Leaflet map');
            return;
          }

          // Add markers to map (pharmacy, destination, driver)
          addMarkersToMap(mapInstance, {
            start: { lat: order.pharmacy.lat, lng: order.pharmacy.lng },
            end: { lat: order.patient.lat, lng: order.patient.lng },
            driver: { lat: state.location.lat, lng: state.location.lng },
            startType: 'pharmacy',
            endType: 'destination'
          });

          // Add OSRM route
          await addRouteOSRM(mapInstance,
            { lat: order.pharmacy.lat, lng: order.pharmacy.lng },
            { lat: order.patient.lat, lng: order.patient.lng }
          );

          // Fit bounds to show all points
          fitMapBounds(mapInstance, [
            { lat: order.pharmacy.lat, lng: order.pharmacy.lng },
            { lat: order.patient.lat, lng: order.patient.lng },
            { lat: state.location.lat, lng: state.location.lng }
          ]);

          console.log('✓ Leaflet map initialized successfully');
        } catch (e) {
          console.error('Leaflet map init error:', e);
          // Fallback handled gracefully
        }
      }
    }, 100);

  } else {
    // DELIVERED / VERIFY OTP
    const content = createElement('div', 'h-full flex flex-col items-center justify-center p-6 bg-[#F8FAFC]');

    // Back Button Logic
    const backBtn = createElement('button', 'absolute top-6 left-6 z-10 p-2 text-[#0B1C3E] rounded-full hover:bg-slate-200 transition-colors');
    backBtn.innerHTML = Icons.ArrowLeft;
    backBtn.addEventListener('click', () => {
      // Revert to TRANSIT state if user wants to go back from Verification
      order.status = 'TRANSIT';
      updateState({ activeOrder: order });
    });
    content.appendChild(backBtn);

    const card = createElement('div', 'bg-white w-full max-w-sm rounded-[2rem] shadow-xl border border-slate-100 p-8 pt-10 relative');

    card.innerHTML = `
      <div class="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-[#0B1C3E] border border-slate-100 shadow-sm">
         ${Icons.Lock}
      </div>

      <h2 class="text-2xl font-extrabold text-center text-[#0B1C3E] mb-2">Patient Verification</h2>
      <p class="text-center text-slate-500 text-sm font-medium mb-8 px-4">Enter the 4-digit secure code sent to <br/><span class="text-[#0B1C3E] font-bold">${order.patient.name}</span></p>

      <div class="bg-blue-50 border border-blue-100 rounded-xl p-3 mb-8 flex items-center justify-between">
         <div class="flex items-center gap-2">
            <div class="text-blue-500">${Icons.Eye.replace('width="24"', 'width="16"').replace('height="24"', 'height="16"')}</div>
            <div class="flex flex-col">
                <span class="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Demo Verification</span>
                <span class="text-xs text-slate-500">Ask patient for this code</span>
            </div>
         </div>
         <div class="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-blue-100 shadow-sm">
            <span class="font-mono font-bold text-lg text-[#0B1C3E] tracking-widest">${order.otp}</span>
            <button id="auto-fill-btn" class="text-blue-400 hover:text-blue-600 transition-colors p-1 rounded hover:bg-blue-50">
               ${Icons.Wand}
            </button>
         </div>
      </div>

      <div class="flex justify-center gap-3 mb-10">
        <input type="text" maxlength="1" class="otp-input w-14 h-14 border-2 border-slate-100 rounded-2xl text-center text-2xl font-bold bg-slate-50 focus:bg-white focus:border-blue-500 focus:shadow-lg focus:shadow-blue-500/20 transition-all text-[#0B1C3E] caret-blue-500">
        <input type="text" maxlength="1" class="otp-input w-14 h-14 border-2 border-slate-100 rounded-2xl text-center text-2xl font-bold bg-slate-50 focus:bg-white focus:border-blue-500 focus:shadow-lg focus:shadow-blue-500/20 transition-all text-[#0B1C3E] caret-blue-500">
        <input type="text" maxlength="1" class="otp-input w-14 h-14 border-2 border-slate-100 rounded-2xl text-center text-2xl font-bold bg-slate-50 focus:bg-white focus:border-blue-500 focus:shadow-lg focus:shadow-blue-500/20 transition-all text-[#0B1C3E] caret-blue-500">
        <input type="text" maxlength="1" class="otp-input w-14 h-14 border-2 border-slate-100 rounded-2xl text-center text-2xl font-bold bg-slate-50 focus:bg-white focus:border-blue-500 focus:shadow-lg focus:shadow-blue-500/20 transition-all text-[#0B1C3E] caret-blue-500">
      </div>

      <div id="otp-error" class="absolute bottom-24 left-0 w-full text-center text-red-500 text-xs font-bold opacity-0 transition-opacity">Incorrect Code</div>

      <button id="verify-btn" disabled class="w-full bg-slate-300 text-white font-bold py-4 rounded-xl shadow-none transition-all cursor-not-allowed">
         Confirm Delivery
      </button>
    `;

    const inputs = card.querySelectorAll('.otp-input') as NodeListOf<HTMLInputElement>;
    const verifyBtn = card.querySelector('#verify-btn') as HTMLButtonElement;

    card.querySelector('#auto-fill-btn')?.addEventListener('click', () => {
      const otpChars = order.otp.split('');
      inputs.forEach((input, idx) => {
        if (otpChars[idx]) input.value = otpChars[idx];
      });
      checkOtpState();
    });

    function checkOtpState() {
      const enteredOtp = Array.from(inputs).map(i => i.value).join('');
      if (enteredOtp.length === 4) {
        verifyBtn.disabled = false;
        verifyBtn.classList.remove('bg-slate-300', 'shadow-none', 'cursor-not-allowed');
        verifyBtn.classList.add('bg-[#0B1C3E]', 'shadow-xl', 'hover:bg-slate-800', 'active:scale-[0.98]');
      } else {
        verifyBtn.disabled = true;
        verifyBtn.classList.add('bg-slate-300', 'shadow-none', 'cursor-not-allowed');
        verifyBtn.classList.remove('bg-[#0B1C3E]', 'shadow-xl', 'hover:bg-slate-800', 'active:scale-[0.98]');
      }
    }

    inputs.forEach((input, index) => {
      input.addEventListener('input', (e) => {
        if (input.value.length === 1 && index < 3) inputs[index + 1].focus();
        checkOtpState();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !input.value && index > 0) inputs[index - 1].focus();
        setTimeout(checkOtpState, 10);
      });
    });

    verifyBtn.addEventListener('click', () => {
      const enteredOtp = Array.from(inputs).map(i => i.value).join('');
      if (enteredOtp === order.otp) {

        playSuccessAnimation(() => {
          const newTotal = (state.user?.totalEarnings || 0) + order.earnings;
          const updatedUser = state.user ? { ...state.user, totalEarnings: newTotal } : null;

          state.completedOrders.push(order);

          updateState({
            activeOrder: null,
            view: 'DASHBOARD',
            user: updatedUser
          });
          pushNotification(`Delivery completed for ${order.id}. Earnings +₹${order.earnings}`);
        });

      } else {
        const err = card.querySelector('#otp-error');
        if (err) err.classList.remove('opacity-0');
        card.animate([
          { transform: 'translateX(0)' },
          { transform: 'translateX(-10px)' },
          { transform: 'translateX(10px)' },
          { transform: 'translateX(0)' }
        ], { duration: 300 });
      }
    });

    content.appendChild(card);
    container.appendChild(content);
    container.appendChild(createBottomNav('MISSION'));
  }

  return container;
}

function createHistoryView() {
  const container = createElement('div', 'h-full flex flex-col bg-[#F8FAFC]');

  const header = createElement('div', 'p-6 pt-10 pb-4');
  header.innerHTML = `
    <h1 class="text-2xl font-extrabold text-[#0B1C3E] mb-2">Earnings & History</h1>
    <div class="bg-[#0B1C3E] rounded-2xl p-6 text-white shadow-lg shadow-blue-900/20 relative overflow-hidden">
        <div class="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10"></div>
        <div class="relative z-10">
            <div class="text-blue-200 text-xs font-bold uppercase tracking-widest mb-1">TOTAL EARNINGS</div>
            <div class="text-4xl font-extrabold tracking-tight">₹${state.user?.totalEarnings || 0}</div>
            <div class="mt-4 flex items-center gap-2 text-sm text-blue-200">
                <div class="bg-white/20 p-1 rounded-md">${Icons.CheckCircle.replace('width="24"', 'width="14"').replace('height="24"', 'height="14"')}</div>
                <span>${state.completedOrders.length} Deliveries Completed</span>
            </div>
        </div>
    </div>
  `;

  const content = createElement('div', 'flex-1 overflow-y-auto px-6 pb-6 space-y-4');

  if (state.completedOrders.length === 0) {
    content.innerHTML = `
        <div class="flex flex-col items-center justify-center h-64 text-slate-400">
           <div class="mb-2 opacity-50">${Icons.History}</div>
           <p class="text-sm font-medium">No deliveries yet.</p>
        </div>
      `;
  } else {
    [...state.completedOrders].reverse().forEach(order => {
      const card = createElement('div', 'bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex items-center gap-4');
      const date = new Date(order.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

      card.innerHTML = `
             <div class="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                 ${Icons.CheckCircle}
             </div>
             <div class="flex-1 min-w-0">
                 <h4 class="font-bold text-[#0B1C3E] truncate">${order.pharmacy.name}</h4>
                 <p class="text-xs text-slate-500">${date} • ${order.distance} km</p>
             </div>
             <div class="text-right">
                 <div class="font-extrabold text-[#0B1C3E]">₹${order.earnings}</div>
                 <div class="text-[10px] text-slate-400 font-bold uppercase">PAID</div>
             </div>
          `;
      content.appendChild(card);
    });
  }

  container.appendChild(header);
  container.appendChild(content);
  container.appendChild(createBottomNav('HISTORY'));

  return container;
}

function createBottomNav(activeTab: 'DASHBOARD' | 'MISSION' | 'HISTORY' | 'SETTINGS') {
  const nav = createElement('div', 'bg-white border-t border-slate-100 flex justify-around items-center p-2 pb-4 pt-3 shadow-[0_-5px_20px_rgba(0,0,0,0.02)] z-50 shrink-0');

  const tabs = [
    { id: 'DASHBOARD', icon: Icons.Home, label: 'Home' },
    { id: 'MISSION', icon: Icons.Truck, label: 'Mission', badge: state.activeOrder ? '1' : null },
    { id: 'HISTORY', icon: Icons.History, label: 'History' },
    { id: 'SETTINGS', icon: Icons.Settings, label: 'Profile' },
  ];

  tabs.forEach(tab => {
    const isActive = activeTab === tab.id;
    const btn = createElement('button', `flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${isActive ? 'text-[#0B1C3E]' : 'text-slate-400 hover:text-slate-500'}`);

    let iconHtml = tab.icon;
    if (isActive) {
      iconHtml = tab.icon.replace(/stroke-width="2"/, 'stroke-width="2.5"');
    }

    btn.innerHTML = `
      <div class="relative">
        ${iconHtml}
        ${tab.badge ? `<span class="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">${tab.badge}</span>` : ''}
      </div>
      <span class="text-[10px] font-bold tracking-wide">${tab.label}</span>
    `;

    btn.addEventListener('click', () => {
      // Prevent navigation away from mission if one is active (PICKUP or TRANSIT)
      if (tab.id === 'DASHBOARD' && state.activeOrder && (state.activeOrder.status === 'PICKUP' || state.activeOrder.status === 'TRANSIT')) {
        alert('You have an active mission. Complete it or go to Mission tab to cancel.');
        return;
      }

      if (tab.id === 'MISSION' && !state.activeOrder) {
        alert("No active mission. Accept an order from Dashboard first.");
        return;
      }

      updateState({ view: tab.id as any });
    });

    nav.appendChild(btn);
  });

  return nav;
}

// --- Initialization ---
initServices();
renderApp();
