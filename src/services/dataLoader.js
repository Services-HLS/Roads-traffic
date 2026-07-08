import junctionsIndex from '../data/junctions.json';
import { COORD_TOLERANCE } from '../constants';

const dataModules = import.meta.glob('../data/junctions/*/*.json');

const REQUIRED_DATA_KEYS = [
  'hourlyTraffic',
  'historicalTraffic',
  'vehicles',
  'roads',
  'cameras',
  'nearbyPlaces',
  'movementAnalysis',
  'environment',
  'tier2',
  'roadGeometry',
];

export function isValidJunctionId(junctionId) {
  return junctionsIndex.some((j) => j.id === junctionId);
}

export function findJunctionByCoordinates(lat, lng) {
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);
  if (isNaN(latitude) || isNaN(longitude)) return null;

  return junctionsIndex.find(
    (j) =>
      Math.abs(j.latitude - latitude) <= COORD_TOLERANCE &&
      Math.abs(j.longitude - longitude) <= COORD_TOLERANCE
  ) || null;
}

export function getAllJunctions() {
  return junctionsIndex;
}

export async function loadJunctionData(junctionId) {
  const junction = junctionsIndex.find((j) => j.id === junctionId);
  if (!junction) {
    throw new Error(`Junction not found: ${junctionId}`);
  }

  const prefix = `../data/junctions/${junctionId}/`;
  const data = {};

  for (const [path, loader] of Object.entries(dataModules)) {
    const normalized = path.replace(/\\/g, '/');
    if (normalized.startsWith(prefix)) {
      const key = normalized.replace(prefix, '').replace('.json', '');
      data[key] = (await loader()).default;
    }
  }

  const missing = REQUIRED_DATA_KEYS.filter((key) => !data[key]);
  if (missing.length > 0) {
    throw new Error(`Incomplete junction data for ${junctionId}: missing ${missing.join(', ')}`);
  }

  return { junction, ...data };
}
