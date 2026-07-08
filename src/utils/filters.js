import dayjs from 'dayjs';

export const FILTER_PRESETS = [
  { id: 'today', label: 'Today' },
  { id: 'last_hour', label: 'Last Hour' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'last_7_days', label: 'Last 7 Days' },
  { id: 'last_30_days', label: 'Last 30 Days' },
  { id: 'custom', label: 'Custom' },
];

export function getReferenceToday(availableDates = []) {
  if (availableDates.length) return dayjs(availableDates[availableDates.length - 1]);
  return dayjs();
}

export function snapToAvailableDate(date, availableDates) {
  if (!availableDates.length) return date.format('YYYY-MM-DD');
  const str = date.format('YYYY-MM-DD');
  if (availableDates.includes(str)) return str;
  const prior = [...availableDates].reverse().find((d) => d <= str);
  return prior || availableDates[0];
}

export function getDefaultFilters(availableDates = []) {
  return resolvePresetFilters('today', availableDates);
}

export function resolvePresetFilters(preset, availableDates = []) {
  const today = getReferenceToday(availableDates);
  const todayStr = today.format('YYYY-MM-DD');
  const currentHour = new Date().getHours();

  switch (preset) {
    case 'last_hour':
      return {
        preset,
        date: todayStr,
        endDate: todayStr,
        startHour: Math.max(0, currentHour - 1),
        endHour: currentHour,
      };
    case 'yesterday': {
      const y = snapToAvailableDate(today.subtract(1, 'day'), availableDates);
      return { preset, date: y, endDate: y, startHour: 0, endHour: 23 };
    }
    case 'last_7_days':
      return {
        preset,
        date: snapToAvailableDate(today.subtract(6, 'day'), availableDates),
        endDate: todayStr,
        startHour: 0,
        endHour: 23,
      };
    case 'last_30_days':
      return {
        preset,
        date: snapToAvailableDate(today.subtract(29, 'day'), availableDates),
        endDate: todayStr,
        startHour: 0,
        endHour: 23,
      };
    case 'custom':
      return {
        preset,
        date: todayStr,
        endDate: todayStr,
        startHour: 0,
        endHour: 23,
      };
    case 'today':
    default:
      return {
        preset: 'today',
        date: todayStr,
        endDate: todayStr,
        startHour: 0,
        endHour: 23,
      };
  }
}

export function getAvailableDates(historicalTraffic) {
  if (!historicalTraffic) return [];
  const dates = new Set();
  ['7days', '30days', '90days'].forEach((period) => {
    historicalTraffic[period]?.forEach((d) => dates.add(d.date));
  });
  return Array.from(dates).sort();
}

export function getDaysInDateRange(historicalTraffic, startDate, endDate) {
  if (!historicalTraffic || !startDate || !endDate) return [];
  const map = new Map();
  ['90days', '30days', '7days'].forEach((period) => {
    historicalTraffic[period]?.forEach((d) => {
      if (d.date >= startDate && d.date <= endDate) {
        map.set(d.date, d);
      }
    });
  });
  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function findHistoricalForDate(historicalTraffic, date) {
  if (!historicalTraffic || !date) return null;
  for (const period of ['90days', '30days', '7days']) {
    const found = historicalTraffic[period]?.find((d) => d.date === date);
    if (found) return found;
  }
  return null;
}

export function aggregateHistoricalPeriod(days) {
  if (!days?.length) return null;
  const n = days.length;
  const avg = (key) => Math.round((days.reduce((a, d) => a + d[key], 0) / n) * 10) / 10;
  return {
    date: `${days[0].date} to ${days[n - 1].date}`,
    avgVehicles: Math.round(days.reduce((a, d) => a + d.avgVehicles, 0) / n),
    avgSpeed: avg('avgSpeed'),
    avgDelay: avg('avgDelay'),
    congestionIndex: avg('congestionIndex'),
    peakHour: days[Math.floor(n / 2)].peakHour,
    dayCount: n,
  };
}

export function findHistoricalForFilters(historicalTraffic, filters) {
  const isRange = filters.date !== filters.endDate;
  if (!isRange) {
    return findHistoricalForDate(historicalTraffic, filters.date);
  }
  const days = getDaysInDateRange(historicalTraffic, filters.date, filters.endDate);
  return aggregateHistoricalPeriod(days);
}

const PRESET_LABELS = {
  today: 'Today',
  last_hour: 'Last Hour',
  yesterday: 'Yesterday',
  last_7_days: 'Last 7 Days',
  last_30_days: 'Last 30 Days',
  custom: 'Custom',
};

export function formatFilterLabel(filters) {
  const start = `${String(filters.startHour).padStart(2, '0')}:00`;
  const end = `${String(filters.endHour).padStart(2, '0')}:59`;

  if (filters.preset && filters.preset !== 'custom') {
    if (filters.preset === 'last_hour') {
      return `${PRESET_LABELS.last_hour} · ${start} – ${end}`;
    }
    if (filters.preset === 'last_7_days' || filters.preset === 'last_30_days') {
      const from = dayjs(filters.date).format('DD MMM');
      const to = dayjs(filters.endDate).format('DD MMM YYYY');
      return `${PRESET_LABELS[filters.preset]} (${from} – ${to})`;
    }
    if (filters.preset === 'yesterday') {
      return `Yesterday · ${dayjs(filters.date).format('DD MMM YYYY')}`;
    }
    if (filters.preset === 'today') {
      if (filters.startHour === 0 && filters.endHour === 23) {
        return `Today · ${dayjs(filters.date).format('DD MMM YYYY')} (Full Day)`;
      }
      return `Today · ${dayjs(filters.date).format('DD MMM YYYY')} · ${start} – ${end}`;
    }
  }

  const dateLabel = dayjs(filters.date).format('DD MMM YYYY');
  const isRange = filters.date !== filters.endDate;
  if (isRange) {
    const to = dayjs(filters.endDate).format('DD MMM YYYY');
    return `${dateLabel} – ${to} · ${start} – ${end}`;
  }
  if (filters.startHour === 0 && filters.endHour === 23) {
    return `${dateLabel} (Full Day)`;
  }
  return `${dateLabel} · ${start} – ${end}`;
}

export const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => ({
  value: i,
  label: `${String(i).padStart(2, '0')}:00`,
}));
