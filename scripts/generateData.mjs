import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, '..', 'src', 'data');

const JUNCTIONS = [
  { id: 'inner-ring-amaravati', name: 'Inner Ring Road-Amaravati Road (Chillies)', latitude: 16.3343, longitude: 80.4378, uniqueLocations: 18, totalCameras: 27, seed: 202, baseVolume: 1420, lanes: 3, roadWidth: 11 },
  { id: 'manipuram-nehru-nagar', name: 'Manipuram / Nehru Nagar Level Crossing', latitude: 16.3020, longitude: 80.4565, uniqueLocations: 15, totalCameras: 24, seed: 303, baseVolume: 980, lanes: 2, roadWidth: 9 },
  { id: 'tadikonda', name: 'Tadikonda Junction', latitude: 16.4100, longitude: 80.4199, uniqueLocations: 9, totalCameras: 14, seed: 404, baseVolume: 720, lanes: 2, roadWidth: 8 },
  { id: 'jkc-inner-ring', name: 'JKC Road-Inner Ring Road', latitude: 16.3387, longitude: 80.4210, uniqueLocations: 6, totalCameras: 6, seed: 505, baseVolume: 560, lanes: 2, roadWidth: 7 },
];

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pick(rand, arr) {
  return arr[Math.floor(rand() * arr.length)];
}

function round(n, d = 0) {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}

function generateHourlyTraffic(j, rand) {
  const hours = [];
  for (let h = 0; h < 24; h++) {
    let factor = 1;
    if (h >= 7 && h <= 10) factor = 1.4 + rand() * 0.3;
    else if (h >= 17 && h <= 20) factor = 1.5 + rand() * 0.4;
    else if (h >= 11 && h <= 16) factor = 1.1 + rand() * 0.2;
    else if (h >= 21 && h <= 23) factor = 0.7 + rand() * 0.2;
    else factor = 0.25 + rand() * 0.15;

    const vehicles = Math.round(j.baseVolume * factor * (0.85 + rand() * 0.3));
    const capacity = j.lanes * 450;
    const utilization = vehicles / capacity;
    const avgSpeed = round(Math.max(8, 55 - utilization * 42 + (rand() - 0.5) * 8), 1);
    const freeFlowSpeed = 50;
    const distance = round(0.8 + rand() * 0.6, 2);
    const freeFlowTime = round((distance / freeFlowSpeed) * 60, 1);
    const travelTime = round((distance / avgSpeed) * 60, 1);
    const delay = round(Math.max(0, travelTime - freeFlowTime), 1);
    const queue = Math.round(Math.max(0, (utilization - 0.5) * j.lanes * 25 + rand() * 10));

    hours.push({
      hour: `${String(h).padStart(2, '0')}:00`,
      vehicles,
      avgSpeed,
      delay,
      queue,
      distance,
      freeFlowTime,
      travelTime,
    });
  }
  return { hours, laneCapacity: j.lanes * 450 };
}

function generateHistorical(j, rand) {
  const periods = { '7days': 7, '30days': 30, '90days': 90 };
  const result = {};
  for (const [key, days] of Object.entries(periods)) {
    const data = [];
    for (let d = days - 1; d >= 0; d--) {
      const date = new Date(2026, 6, 7 - d);
      const dayFactor = [0.7, 1.0, 1.0, 1.0, 1.0, 1.1, 0.85][date.getDay()];
      data.push({
        date: date.toISOString().split('T')[0],
        avgVehicles: Math.round(j.baseVolume * dayFactor * (0.9 + rand() * 0.2)),
        avgSpeed: round(28 + rand() * 22, 1),
        avgDelay: round(2 + rand() * 18, 1),
        congestionIndex: round(95 + rand() * 55, 1),
        peakHour: pick(rand, ['08:00', '09:00', '17:00', '18:00']),
      });
    }
    result[key] = data;
  }
  return result;
}

function generateVehicles(j, rand) {
  const types = [
    { type: 'Cars', weight: 42 },
    { type: 'Motorcycles', weight: 28 },
    { type: 'Auto Rickshaw', weight: 12 },
    { type: 'Bus', weight: 5 },
    { type: 'Truck', weight: 4 },
    { type: 'LCV', weight: 3 },
    { type: 'Emergency', weight: 0.5 },
    { type: 'Cycle', weight: 4 },
    { type: 'Pedestrian', weight: 1.5 },
  ];
  const total = Math.round(j.baseVolume * (1.1 + rand() * 0.3));
  const counts = types.map((t) => ({
    type: t.type,
    count: Math.round((t.weight / 100) * total * (0.85 + rand() * 0.3)),
    weight: t.weight,
  }));
  const sum = counts.reduce((a, c) => a + c.count, 0);
  return { classifications: counts, totalCount: sum, pedestrianCount: counts.find((c) => c.type === 'Pedestrian')?.count || 0 };
}

function generateMovements(j, rand) {
  const directions = ['North', 'South', 'East', 'West'];
  const movements = [];
  for (const from of directions) {
    for (const to of directions) {
      if (from === to) continue;
      const volume = Math.round(j.baseVolume * 0.08 * (0.5 + rand()));
      const speed = round(15 + rand() * 35, 1);
      const distance = round(0.3 + rand() * 1.2, 2);
      const travelTime = round((distance / speed) * 60, 1);
      const freeFlowTime = round((distance / 45) * 60, 1);
      const delay = round(Math.max(0, travelTime - freeFlowTime), 1);
      const congestion = round((travelTime / freeFlowTime) * 100, 1);
      const queue = Math.round(rand() * 35 * (volume / j.baseVolume));
      let status = 'Normal';
      if (congestion > 160) status = 'Severe';
      else if (congestion > 130) status = 'Heavy';
      else if (congestion > 105) status = 'Moderate';
      movements.push({ from, to, label: `${from} → ${to}`, volume, speed, distance, travelTime, delay, congestion, queue, status });
    }
  }
  return { movements };
}

function generateRoads(j, rand) {
  const roadNames = [
    ['Inner Ring Road', 'Amaravati Road', 'Chillies Junction Road', 'PNB Road'],
    ['Manipuram Road', 'Nehru Nagar Road', 'Railway Station Road', 'Guntur Highway'],
    ['Tadikonda Main Road', 'Guntur Road', 'Narasaraopet Road'],
    ['JKC Road', 'Inner Ring Road', 'Lakshmipuram Road'],
  ];
  const idx = JUNCTIONS.indexOf(j);
  const names = roadNames[idx];
  const primary = names.slice(0, 2).map((name, i) => ({
    name,
    type: 'Primary',
    width: j.roadWidth,
    lanes: j.lanes,
    median: i === 0,
    footpath: true,
    streetLights: Math.round(12 + rand() * 20),
    trafficSignals: Math.round(2 + rand() * 4),
    surfaceCondition: pick(rand, ['Good', 'Fair', 'Excellent']),
    speedLimit: pick(rand, [40, 50, 60]),
  }));
  const secondary = names.slice(2).map((name) => ({
    name,
    type: 'Secondary',
    width: round(j.roadWidth * 0.7, 1),
    lanes: Math.max(1, j.lanes - 1),
    median: false,
    footpath: rand() > 0.3,
    streetLights: Math.round(4 + rand() * 12),
    trafficSignals: Math.round(rand() * 2),
    surfaceCondition: pick(rand, ['Good', 'Fair', 'Poor']),
    speedLimit: pick(rand, [30, 40, 50]),
  }));
  return { primary, secondary, junctionName: j.name };
}

function generateNearbyPlaces(j, rand) {
  const categories = {
    hospitals: ['Government General Hospital', 'Apollo Clinic', 'Ramesh Hospital', 'Care Hospital'],
    schools: ['ZP High School', 'Bhashyam School', 'Vignan School', 'St. Joseph School'],
    governmentOffices: ['RTO Office', 'Municipal Office', 'Revenue Division', 'Police Commissionerate'],
    busStops: ['Main Bus Stop', 'Ring Road Stop', 'Market Stop'],
    commercialAreas: ['Market Complex', 'Shopping Mall', 'Wholesale Market'],
    petrolPumps: ['HP Petrol Pump', 'Indian Oil', 'Bharat Petroleum'],
    metroStations: ['Metro Station Phase 1'],
    parking: ['Municipal Parking', 'Commercial Parking Lot'],
    signalPoles: ['Signal Pole A', 'Signal Pole B', 'Signal Pole C'],
    flyovers: ['Ring Road Flyover'],
    pedestrianCrossings: ['Zebra Crossing North', 'Zebra Crossing South'],
    policeStations: ['Traffic Police Station', 'Local Police Station'],
    fireStations: ['Fire Station Guntur'],
  };
  const result = {};
  const count = Math.min(j.uniqueLocations, 50);
  let placed = 0;
  for (const [cat, names] of Object.entries(categories)) {
    const n = Math.min(names.length, Math.max(1, Math.round(count / 13 * (0.5 + rand()))));
    result[cat] = names.slice(0, n).map((name, i) => ({
      name,
      latitude: round(j.latitude + (rand() - 0.5) * 0.008, 6),
      longitude: round(j.longitude + (rand() - 0.5) * 0.008, 6),
      distance: round(50 + rand() * 800, 0),
    }));
    placed += n;
  }
  return result;
}

function generateCameras(j, rand) {
  const working = Math.round(j.totalCameras * (0.88 + rand() * 0.1));
  const cameras = [];
  for (let i = 0; i < j.totalCameras; i++) {
    cameras.push({
      id: `CAM-${j.id.toUpperCase().slice(0, 3)}-${String(i + 1).padStart(3, '0')}`,
      name: `Camera ${i + 1}`,
      latitude: round(j.latitude + (rand() - 0.5) * 0.003, 6),
      longitude: round(j.longitude + (rand() - 0.5) * 0.003, 6),
      status: i < working ? 'Online' : 'Offline',
      aiEnabled: rand() > 0.15,
      anprEnabled: rand() > 0.4,
      direction: pick(rand, ['North', 'South', 'East', 'West']),
      coverage: round(85 + rand() * 14, 1),
    });
  }
  return {
    total: j.totalCameras,
    working,
    offline: j.totalCameras - working,
    aiEnabled: cameras.filter((c) => c.aiEnabled).length,
    anprEnabled: cameras.filter((c) => c.anprEnabled).length,
    coveragePercent: round((working / j.totalCameras) * 95 + rand() * 4, 1),
    healthScore: round(75 + rand() * 20, 1),
    cameras,
  };
}

function generateEnvironment(j, hourly, rand) {
  const currentHour = new Date().getHours();
  const h = hourly.hours[currentHour] || hourly.hours[12];
  const idleMinutes = round(h.delay * 0.6 + rand() * 5, 1);
  const fuelPerVehicle = 0.08;
  const fuelConsumption = round(h.vehicles * fuelPerVehicle * (1 + h.delay / 30), 1);
  return {
    noise: round(55 + (h.vehicles / j.baseVolume) * 25 + rand() * 8, 1),
    airQuality: Math.round(80 + (h.vehicles / j.baseVolume) * 120 + rand() * 30),
    co2: round(fuelConsumption * 2.31, 1),
    fuelConsumption,
    idleTime: idleMinutes,
    carbonEmission: round(fuelConsumption * 2.31, 1),
    pm25: round(25 + (h.vehicles / j.baseVolume) * 40, 1),
    humidity: round(55 + rand() * 25, 1),
    temperature: round(28 + rand() * 8, 1),
  };
}

function generateRoadGeometry(j, rand) {
  const roads = [];
  const arms = [
    { direction: 'North', bearing: 0 },
    { direction: 'South', bearing: 180 },
    { direction: 'East', bearing: 90 },
    { direction: 'West', bearing: 270 },
  ];
  for (const arm of arms) {
    const len = 0.003 + rand() * 0.004;
    const rad = (arm.bearing * Math.PI) / 180;
    roads.push({
      direction: arm.direction,
      coordinates: [
        [j.latitude, j.longitude],
        [round(j.latitude + Math.cos(rad) * len, 6), round(j.longitude + Math.sin(rad) * len * 1.2, 6)],
        [round(j.latitude + Math.cos(rad) * len * 2, 6), round(j.longitude + Math.sin(rad) * len * 2.4, 6)],
      ],
      lanes: j.lanes,
      oneWay: rand() > 0.7,
    });
  }
  const nearbyRoads = [];
  for (let i = 0; i < 6; i++) {
    nearbyRoads.push({
      name: `Connecting Road ${i + 1}`,
      coordinates: [
        [round(j.latitude + (rand() - 0.5) * 0.005, 6), round(j.longitude + (rand() - 0.5) * 0.005, 6)],
        [round(j.latitude + (rand() - 0.5) * 0.005, 6), round(j.longitude + (rand() - 0.5) * 0.005, 6)],
      ],
    });
  }
  return { arms: roads, nearbyRoads, center: { latitude: j.latitude, longitude: j.longitude }, radiusMeters: 300 };
}

function generateTier2(j, vehicles, hourly, rand) {
  const currentHour = new Date().getHours();
  const h = hourly.hours[currentHour] || hourly.hours[12];
  const detections = [];
  const types = ['Car', 'Bike', 'Truck', 'Bus'];
  for (let i = 0; i < 12; i++) {
    detections.push({
      id: `DET-${String(i + 1).padStart(4, '0')}`,
      vehicleType: pick(rand, types),
      detectedCars: Math.round(rand() * 3),
      detectedBikes: Math.round(rand() * 5),
      detectedTrucks: Math.round(rand() * 2),
      detectedBus: Math.round(rand() * 1),
      queue: Math.round(rand() * h.queue),
      waitingTime: round(rand() * h.delay * 1.5, 1),
      confidence: round(82 + rand() * 17, 1),
      timestamp: `2026-07-07T${String(currentHour).padStart(2, '0')}:${String(Math.floor(rand() * 60)).padStart(2, '0')}:00`,
      cameraId: `CAM-${String(Math.floor(rand() * j.totalCameras) + 1).padStart(3, '0')}`,
    });
  }
  return {
    validationStatus: h.queue > 20 ? 'Congestion Confirmed' : 'Normal Flow',
    lastValidated: '2026-07-07T10:30:00',
    images: [
      { id: 'img1', label: 'North Approach CCTV', url: '/assets/images/cctv-placeholder-1.jpg' },
      { id: 'img2', label: 'South Approach CCTV', url: '/assets/images/cctv-placeholder-2.jpg' },
      { id: 'img3', label: 'East Approach CCTV', url: '/assets/images/cctv-placeholder-3.jpg' },
      { id: 'img4', label: 'West Approach CCTV', url: '/assets/images/cctv-placeholder-4.jpg' },
    ],
    detections,
    summary: {
      totalDetected: detections.reduce((a, d) => a + d.detectedCars + d.detectedBikes + d.detectedTrucks + d.detectedBus, 0),
      avgConfidence: round(detections.reduce((a, d) => a + d.confidence, 0) / detections.length, 1),
      avgQueue: round(detections.reduce((a, d) => a + d.queue, 0) / detections.length, 1),
      avgWaitingTime: round(detections.reduce((a, d) => a + d.waitingTime, 0) / detections.length, 1),
    },
  };
}

// Generate all data
const junctionIndex = JUNCTIONS.map(({ id, name, latitude, longitude, uniqueLocations, totalCameras }) => ({
  id, name, latitude, longitude, uniqueLocations, totalCameras,
}));

if (!existsSync(join(dataDir, 'junctions'))) mkdirSync(join(dataDir, 'junctions'), { recursive: true });
writeFileSync(join(dataDir, 'junctions.json'), JSON.stringify(junctionIndex, null, 2));

for (const j of JUNCTIONS) {
  const rand = seededRandom(j.seed);
  const dir = join(dataDir, 'junctions', j.id);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  const hourlyTraffic = generateHourlyTraffic(j, rand);
  const historicalTraffic = generateHistorical(j, rand);
  const vehicles = generateVehicles(j, rand);
  const movementAnalysis = generateMovements(j, rand);
  const roads = generateRoads(j, rand);
  const nearbyPlaces = generateNearbyPlaces(j, rand);
  const cameras = generateCameras(j, rand);
  const environment = generateEnvironment(j, hourlyTraffic, rand);
  const roadGeometry = generateRoadGeometry(j, rand);
  const tier2 = generateTier2(j, vehicles, hourlyTraffic, rand);

  const files = {
    roads: roads,
    nearbyPlaces,
    cameras,
    hourlyTraffic,
    historicalTraffic,
    vehicles,
    environment,
    roadGeometry,
    movementAnalysis,
    tier2,
  };

  for (const [name, data] of Object.entries(files)) {
    writeFileSync(join(dir, `${name}.json`), JSON.stringify(data, null, 2));
  }
  console.log(`Generated data for ${j.name}`);
}

console.log('All junction data generated successfully.');
