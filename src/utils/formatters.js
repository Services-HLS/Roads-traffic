import dayjs from 'dayjs';

export function formatNumber(n, decimals = 0) {
  if (n == null || isNaN(n)) return '—';
  return n.toLocaleString('en-IN', { maximumFractionDigits: decimals, minimumFractionDigits: decimals });
}

export function formatPercent(n) {
  return `${formatNumber(n, 1)}%`;
}

export function formatSpeed(n) {
  return `${formatNumber(n, 1)} km/h`;
}

export function formatTime(minutes) {
  return `${formatNumber(minutes, 1)} min`;
}

export function formatDistance(km) {
  return `${formatNumber(km, 2)} km`;
}

export function formatDateTime(iso) {
  return dayjs(iso).format('DD MMM YYYY, hh:mm A');
}

export function formatTimeNow() {
  return dayjs().format('hh:mm:ss A');
}

export function formatDate() {
  return dayjs().format('dddd, DD MMMM YYYY');
}

export function getAQILabel(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  return 'Severe';
}

export function getNoiseLabel(db) {
  if (db <= 55) return 'Normal';
  if (db <= 70) return 'Moderate';
  if (db <= 85) return 'High';
  return 'Very High';
}
