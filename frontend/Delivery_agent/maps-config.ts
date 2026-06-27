declare const google: any;

const getApiKey = (): string => {
  // Try to get API key from window object or localStorage
  return (window as any).__GOOGLE_MAPS_API_KEY__ || localStorage.getItem('google_maps_api_key') || '';
};

export const MAPS_CONFIG = {
  API_KEY: getApiKey(),
  
  getCDNUrl: (): string => {
    const apiKey = MAPS_CONFIG.API_KEY || 'YOUR_API_KEY';
    return `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
  },
  
  allowedDomains: ['localhost', '127.0.0.1'],
  
  mapOptions: {
    zoom: 15,
    zoomControl: false,
    fullscreenControl: false,
    mapTypeControl: false,
    scaleControl: false,
    rotateControl: false,
    streetViewControl: false,
    styles: [
      {
        featureType: 'all',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#0B1C3E' }]
      },
      {
        featureType: 'water',
        stylers: [{ color: '#B3DEE5' }]
      }
    ]
  }
};

export async function loadGoogleMapsAPI(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).google?.maps) {
      resolve();
      return;
    }

    if (!MAPS_CONFIG.API_KEY) {
      console.warn(
        'Google Maps API key not found. Set __GOOGLE_MAPS_API_KEY__ on window or use localStorage. ' +
        'Map will not load until key is configured.'
      );
      reject(new Error('Google Maps API key not configured'));
      return;
    }

    const script = document.createElement('script');
    script.src = MAPS_CONFIG.getCDNUrl();
    script.async = true;
    script.defer = true;

    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Google Maps API failed to load'));

    document.head.appendChild(script);
  });
}
