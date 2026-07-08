export const GOVT_COLORS = {
  primary: '#1B3A6B',
  secondary: '#C4A035',
  accent: '#2E7D32',
  error: '#C62828',
  warning: '#E65100',
  info: '#0277BD',
};

export const TRAFFIC_STATUS = {
  Normal: { color: '#2E7D32', label: 'Normal', min: 0, max: 105 },
  Moderate: { color: '#F9A825', label: 'Moderate', min: 105, max: 130 },
  Heavy: { color: '#E65100', label: 'Heavy', min: 130, max: 160 },
  Severe: { color: '#C62828', label: 'Severe', min: 160, max: Infinity },
};

export const NAV_ITEMS = [
  { segment: '', label: 'Dashboard', icon: 'Dashboard' },
  { segment: 'junction-details', label: 'Junction Details', icon: 'Place' },
  { segment: 'road-network', label: 'Road Network', icon: 'AltRoute' },
  { segment: 'traffic-analysis', label: 'Traffic Analysis', icon: 'Traffic' },
  { segment: 'movement-analysis', label: 'Movement Analysis', icon: 'SwapHoriz' },
  { segment: 'historical-analysis', label: 'Historical Analysis', icon: 'Timeline' },
  { segment: 'tier2-validation', label: 'Tier-2 Validation', icon: 'VerifiedUser' },
  { segment: 'ai-insights', label: 'AI Insights', icon: 'Psychology' },
  { segment: 'reports', label: 'Reports', icon: 'Assessment' },
  { segment: 'settings', label: 'Settings', icon: 'Settings' },
];

export const COORD_TOLERANCE = 0.0005;
export const LOADING_DURATION_MS = 2000;

export const JUNCTION_QUICK_LINKS = [
  { name: 'Inner Ring Road-Amaravati', lat: 16.3343, lng: 80.4378 },
  { name: 'Manipuram Level Crossing', lat: 16.3020, lng: 80.4565 },
  { name: 'Tadikonda Junction', lat: 16.4100, lng: 80.4199 },
  { name: 'JKC Road-Inner Ring', lat: 16.3387, lng: 80.4210 },
];
