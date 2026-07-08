import dayjs from 'dayjs';
import { TRAFFIC_STATUS } from '../constants';
import { getDefaultFilters, findHistoricalForFilters, formatFilterLabel } from './filters';

function parseHour(hourStr) {
  return parseInt(hourStr.split(':')[0], 10);
}

function round(n, d = 1) {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}

export function getHoursInRange(hours, startHour, endHour) {
  return hours.filter((h) => {
    const hr = parseHour(h.hour);
    return hr >= startHour && hr <= endHour;
  });
}

export function applyDateToHourlyTraffic(hourlyTraffic, historicalDay) {
  if (!hourlyTraffic?.hours) {
    return { hours: [], laneCapacity: 0 };
  }
  if (!historicalDay) return hourlyTraffic;

  const baseAvgVehicles = hourlyTraffic.hours.reduce((a, h) => a + h.vehicles, 0) / 24;
  const baseAvgDelay = hourlyTraffic.hours.reduce((a, h) => a + h.delay, 0) / 24;
  const baseAvgSpeed = hourlyTraffic.hours.reduce((a, h) => a + h.avgSpeed, 0) / 24;

  const vehicleFactor = baseAvgVehicles > 0 ? historicalDay.avgVehicles / baseAvgVehicles : 1;
  const speedFactor = baseAvgSpeed > 0 ? historicalDay.avgSpeed / baseAvgSpeed : 1;
  const delayFactor = baseAvgDelay > 0 ? historicalDay.avgDelay / baseAvgDelay : 1;

  return {
    ...hourlyTraffic,
    hours: hourlyTraffic.hours.map((h) => {
      const vehicles = Math.round(h.vehicles * vehicleFactor);
      const avgSpeed = round(Math.max(8, h.avgSpeed * speedFactor), 1);
      const travelTime = round((h.distance / avgSpeed) * 60, 1);
      const delay = round(Math.max(0, h.delay * delayFactor), 1);
      const queue = Math.round(Math.max(0, h.queue * vehicleFactor * Math.max(1, delayFactor * 0.8)));
      return { ...h, vehicles, avgSpeed, travelTime, delay, queue };
    }),
  };
}

export function aggregateHours(hours) {
  if (!hours.length) return null;
  const n = hours.length;
  const sum = (key) => hours.reduce((a, h) => a + h[key], 0);
  const first = parseHour(hours[0].hour);
  const last = parseHour(hours[hours.length - 1].hour);

  return {
    hour: n === 1
      ? hours[0].hour
      : `${String(first).padStart(2, '0')}:00–${String(last).padStart(2, '0')}:00`,
    vehicles: Math.round(sum('vehicles') / n),
    avgSpeed: round(sum('avgSpeed') / n, 1),
    delay: round(sum('delay') / n, 1),
    queue: Math.round(sum('queue') / n),
    distance: round(sum('distance') / n, 2),
    freeFlowTime: round(sum('freeFlowTime') / n, 1),
    travelTime: round(sum('travelTime') / n, 1),
    aggregated: true,
    hourCount: n,
  };
}

export function scaleMovementAnalysis(movementAnalysis, vehicleFactor, congestionFactor) {
  return {
    movements: movementAnalysis.movements.map((m) => {
      const volume = Math.round(m.volume * vehicleFactor);
      const travelTime = round(m.travelTime * congestionFactor, 1);
      const delay = round(m.delay * congestionFactor, 1);
      const congestion = round(m.congestion * congestionFactor, 1);
      const queue = Math.round(m.queue * vehicleFactor);
      let status = 'Normal';
      if (congestion > 160) status = 'Severe';
      else if (congestion > 130) status = 'Heavy';
      else if (congestion > 105) status = 'Moderate';
      return { ...m, volume, travelTime, delay, congestion, queue, status };
    }),
  };
}

export function deriveEnvironmentFromHour(baseEnvironment, hourData, laneCapacity) {
  const utilization = hourData.vehicles / laneCapacity;
  return {
    ...baseEnvironment,
    noise: round(55 + utilization * 25 + hourData.delay * 0.5, 1),
    airQuality: Math.round(80 + utilization * 120),
    fuelConsumption: round(hourData.vehicles * 0.08 * (1 + hourData.delay / 30), 1),
    idleTime: round(hourData.delay * 0.6, 1),
    co2: round(hourData.vehicles * 0.08 * (1 + hourData.delay / 30) * 2.31, 1),
    carbonEmission: round(hourData.vehicles * 0.08 * (1 + hourData.delay / 30) * 2.31, 1),
  };
}

export function deriveTier2ForFilters(tier2, hourData) {
  const congestionConfirmed = hourData.queue > 15 || hourData.delay > 8;
  return {
    ...tier2,
    validationStatus: congestionConfirmed ? 'Congestion Confirmed' : 'Normal Flow',
    summary: {
      ...tier2.summary,
      avgQueue: hourData.queue,
      avgWaitingTime: round(hourData.delay * 0.7, 1),
    },
  };
}

export function calcCongestionIndex(travelTime, freeFlowTime) {
  if (!freeFlowTime || freeFlowTime <= 0) return 100;
  return Math.round((travelTime / freeFlowTime) * 100 * 10) / 10;
}

export function calcHealthScore(congestionIndex) {
  return Math.max(0, Math.min(100, Math.round(220 - congestionIndex)));
}

export function calcDelay(travelTime, freeFlowTime) {
  return Math.max(0, Math.round((travelTime - freeFlowTime) * 10) / 10);
}

export function getTrafficStatus(congestionIndex) {
  if (congestionIndex >= TRAFFIC_STATUS.Severe.min) return 'Severe';
  if (congestionIndex >= TRAFFIC_STATUS.Heavy.min) return 'Heavy';
  if (congestionIndex >= TRAFFIC_STATUS.Moderate.min) return 'Moderate';
  return 'Normal';
}

export function findPeakHour(hourlyTraffic, startHour = 0, endHour = 23) {
  const hours = getHoursInRange(hourlyTraffic.hours, startHour, endHour);
  if (!hours.length) return hourlyTraffic.hours[0];
  let peak = hours[0];
  for (const h of hours) {
    if (h.vehicles > peak.vehicles) peak = h;
  }
  return peak;
}

export function findEveningPeakStart(hourlyTraffic) {
  for (const h of hourlyTraffic.hours) {
    const hour = parseHour(h.hour);
    if (hour >= 16 && h.vehicles > hourlyTraffic.laneCapacity * 0.7) {
      return h.hour;
    }
  }
  return '17:00';
}

export function calcQueueSeverity(queue, laneCapacity) {
  const ratio = queue / (laneCapacity * 0.15);
  if (ratio > 1.5) return 'Critical';
  if (ratio > 1) return 'High';
  if (ratio > 0.5) return 'Moderate';
  return 'Low';
}

export function calcRoadCapacityUtilization(vehicles, laneCapacity) {
  return Math.round((vehicles / laneCapacity) * 100);
}

export function calcAvgWaitingTime(delay, queue) {
  return Math.round((delay * 0.4 + queue * 0.15) * 10) / 10;
}

export function deriveKPIs(hourlyTraffic, currentHour, startHour, endHour) {
  const h = currentHour;
  const ci = calcCongestionIndex(h.travelTime, h.freeFlowTime);
  const peak = findPeakHour(hourlyTraffic, startHour, endHour);

  return {
    travelTime: h.travelTime,
    freeFlowTime: h.freeFlowTime,
    delay: calcDelay(h.travelTime, h.freeFlowTime),
    distance: h.distance,
    avgSpeed: h.avgSpeed,
    congestionIndex: ci,
    trafficHealth: calcHealthScore(ci),
    peakHourVolume: peak.vehicles,
    peakHour: peak.hour,
    vehicleCount: h.vehicles,
    avgWaitingTime: calcAvgWaitingTime(h.delay, h.queue),
    queueLength: h.queue,
    roadCapacity: hourlyTraffic.laneCapacity,
    capacityUtilization: calcRoadCapacityUtilization(h.vehicles, hourlyTraffic.laneCapacity),
    trafficStatus: getTrafficStatus(ci),
    queueSeverity: calcQueueSeverity(h.queue, hourlyTraffic.laneCapacity),
  };
}

export function deriveQueueAnalysis(hourlyTraffic, startHour = 0, endHour = 23) {
  const inRange = getHoursInRange(hourlyTraffic.hours, startHour, endHour);
  const queues = inRange.map((h) => h.queue);
  const avg = queues.length ? Math.round(queues.reduce((a, b) => a + b, 0) / queues.length) : 0;
  const max = queues.length ? Math.max(...queues) : 0;
  const peakHour = inRange.find((h) => h.queue === max);
  return {
    averageQueue: avg,
    maximumQueue: max,
    peakQueueHour: peakHour?.hour || 'N/A',
    hourlyQueue: hourlyTraffic.hours.map((h) => {
      const hr = parseHour(h.hour);
      const inFilter = hr >= startHour && hr <= endHour;
      return { hour: h.hour, queue: h.queue, vehicles: h.vehicles, inFilter };
    }),
  };
}

export function deriveVehiclePercentages(vehicles, vehicleFactor = 1) {
  const total = Math.round(vehicles.totalCount * vehicleFactor);
  return vehicles.classifications.map((v) => ({
    ...v,
    count: Math.round(v.count * vehicleFactor),
    percentage: Math.round((v.count / vehicles.totalCount) * 1000) / 10,
  }));
}

export function generateExecutiveSummary(junction, kpis, hourlyTraffic, tier2, filters, historicalDay) {
  const eveningPeak = findEveningPeakStart(hourlyTraffic);
  const tier2Rec = tier2.validationStatus === 'Congestion Confirmed'
    ? 'Tier-2 validation confirms congestion for the selected period.'
    : 'Tier-2 validation shows normal flow for the selected period.';
  const periodLabel = formatFilterLabel(filters);
  const histNote = historicalDay?.dayCount
    ? ` Averaged across ${historicalDay.dayCount} days in period.`
    : historicalDay
      ? ` Historical reference CI: ${historicalDay.congestionIndex}%.`
      : '';

  return `Traffic analysis for ${junction.name} — ${periodLabel}. Status: ${kpis.trafficStatus}. Average speed is ${kpis.avgSpeed} km/h. Congestion Index is ${kpis.congestionIndex}%. Peak volume in range: ${kpis.peakHourVolume} vehicles at ${kpis.peakHour}. Evening congestion typically begins around ${eveningPeak}. Capacity utilization is ${kpis.capacityUtilization}%.${histNote} ${tier2Rec}`;
}

export function generateInsights(junction, kpis, hourlyTraffic, vehicles, cameras, movementAnalysis, environment, tier2, filters) {
  const insights = [];
  const peak = findPeakHour(hourlyTraffic, filters.startHour, filters.endHour);
  const saturated = movementAnalysis.movements.filter((m) => m.status === 'Severe' || m.status === 'Heavy');
  const rangeHours = getHoursInRange(hourlyTraffic.hours, filters.startHour, filters.endHour);

  if (saturated.length > 0) {
    insights.push({
      type: 'warning',
      text: `${saturated[0].label} movement is ${saturated[0].status.toLowerCase()} during ${formatFilterLabel(filters)}.`,
      priority: 'High',
    });
  }

  if (kpis.congestionIndex > 130) {
    insights.push({
      type: 'critical',
      text: 'Signal timing should be optimized for the selected time window.',
      priority: 'High',
    });
  }

  const eveningInRange = rangeHours.filter((h) => parseHour(h.hour) >= 17);
  const morningInRange = rangeHours.filter((h) => parseHour(h.hour) >= 7 && parseHour(h.hour) <= 10);
  if (eveningInRange.length && morningInRange.length) {
    const eveningAvg = eveningInRange.reduce((a, h) => a + h.vehicles, 0) / eveningInRange.length;
    const morningAvg = morningInRange.reduce((a, h) => a + h.vehicles, 0) / morningInRange.length;
    if (eveningAvg > morningAvg * 1.1) {
      insights.push({
        type: 'info',
        text: 'Evening traffic in the selected range exceeds morning volumes.',
        priority: 'Medium',
      });
    }
  }

  if (kpis.avgWaitingTime > 5) {
    insights.push({
      type: 'warning',
      text: `Average waiting time of ${kpis.avgWaitingTime} min exceeds threshold for selected period.`,
      priority: 'High',
    });
  }

  if (kpis.capacityUtilization > 75) {
    insights.push({
      type: 'warning',
      text: `Road capacity utilization reached ${kpis.capacityUtilization}% in selected range.`,
      priority: 'High',
    });
  }

  if (cameras.coveragePercent > 90) {
    insights.push({ type: 'success', text: `Camera coverage is ${cameras.coveragePercent}%.`, priority: 'Low' });
  }

  if (environment.fuelConsumption > kpis.vehicleCount * 0.08) {
    insights.push({
      type: 'warning',
      text: `Estimated fuel wastage ${environment.fuelConsumption} L/hr for filtered period.`,
      priority: 'Medium',
    });
  }

  if (tier2.validationStatus === 'Congestion Confirmed') {
    insights.push({
      type: 'critical',
      text: 'Tier-2 validation confirms congestion for filtered date/time.',
      priority: 'High',
    });
  }

  insights.push({
    type: 'info',
    text: `Peak volume of ${peak.vehicles} vehicles at ${peak.hour} within selected range.`,
    priority: 'Low',
  });

  return insights.slice(0, 10);
}

export function generateRecommendations(kpis, cameras) {
  const recommendations = { immediate: [], mediumTerm: [], longTerm: [] };

  if (kpis.congestionIndex > 140) {
    recommendations.immediate.push({
      action: 'Deploy adaptive signal timing for selected peak window',
      priority: 'Critical',
      timeline: '1-2 weeks',
      budget: '₹15-25 Lakhs',
      improvement: '15-20% delay reduction',
      risk: 'Low',
    });
  }

  if (kpis.queueLength > 25) {
    recommendations.immediate.push({
      action: 'Activate manual traffic control during filtered peak hours',
      priority: 'High',
      timeline: 'Immediate',
      budget: '₹2-5 Lakhs/month',
      improvement: '10-15% queue reduction',
      risk: 'Low',
    });
  }

  if (cameras.offline > 0) {
    recommendations.immediate.push({
      action: `Restore ${cameras.offline} offline cameras`,
      priority: 'High',
      timeline: '1 week',
      budget: '₹3-8 Lakhs',
      improvement: 'Improved monitoring',
      risk: 'Low',
    });
  }

  if (kpis.capacityUtilization > 80) {
    recommendations.mediumTerm.push({
      action: 'Implement lane channelization and turning pockets',
      priority: 'High',
      timeline: '3-6 months',
      budget: '₹50-80 Lakhs',
      improvement: '20-25% throughput increase',
      risk: 'Medium',
    });
  }

  recommendations.mediumTerm.push({
    action: 'Install smart traffic signals with vehicle detection',
    priority: 'Medium',
    timeline: '4-8 months',
    budget: '₹1-2 Crores',
    improvement: '25-30% delay reduction',
    risk: 'Medium',
  });

  recommendations.longTerm.push({
    action: 'Construct grade separator or flyover at junction',
    priority: 'High',
    timeline: '18-24 months',
    budget: '₹15-25 Crores',
    improvement: '50-60% congestion reduction',
    risk: 'High',
  });

  return recommendations;
}

export function buildTrafficEngine(rawData, filters = getDefaultFilters()) {
  if (!rawData?.junction || !rawData?.hourlyTraffic?.hours) {
    throw new Error('Invalid junction data: hourly traffic is missing');
  }

  const historicalDay = findHistoricalForFilters(rawData.historicalTraffic, filters);
  const adjustedHourly = applyDateToHourlyTraffic(rawData.hourlyTraffic, historicalDay);

  const rangeHours = getHoursInRange(adjustedHourly.hours, filters.startHour, filters.endHour);
  const currentHour = aggregateHours(rangeHours) || adjustedHourly.hours[12];

  const baseAvgVehicles = rawData.hourlyTraffic.hours.reduce((a, h) => a + h.vehicles, 0) / 24;
  const vehicleFactor = historicalDay && baseAvgVehicles > 0
    ? historicalDay.avgVehicles / baseAvgVehicles
    : 1;
  const congestionFactor = historicalDay
    ? historicalDay.congestionIndex / 120
    : 1;

  const kpis = deriveKPIs(adjustedHourly, currentHour, filters.startHour, filters.endHour);
  const queueAnalysis = deriveQueueAnalysis(adjustedHourly, filters.startHour, filters.endHour);
  const vehiclePercentages = deriveVehiclePercentages(rawData.vehicles, vehicleFactor);
  const movementAnalysis = scaleMovementAnalysis(rawData.movementAnalysis, vehicleFactor, congestionFactor);
  const environment = deriveEnvironmentFromHour(rawData.environment, currentHour, adjustedHourly.laneCapacity);
  const tier2 = deriveTier2ForFilters(rawData.tier2, currentHour);

  const executiveSummary = generateExecutiveSummary(
    rawData.junction, kpis, adjustedHourly, tier2, filters, historicalDay
  );
  const insights = generateInsights(
    rawData.junction, kpis, adjustedHourly, rawData.vehicles, rawData.cameras,
    movementAnalysis, environment, tier2, filters
  );
  const recommendations = generateRecommendations(kpis, rawData.cameras);

  return {
    ...rawData,
    hourlyTraffic: adjustedHourly,
    movementAnalysis,
    environment,
    tier2,
    filters,
    historicalDay,
    filterLabel: formatFilterLabel(filters),
    currentHour,
    kpis,
    queueAnalysis,
    vehiclePercentages,
    executiveSummary,
    insights,
    recommendations,
    lastUpdated: dayjs(filters.date).hour(filters.endHour).minute(59).toISOString(),
  };
}
