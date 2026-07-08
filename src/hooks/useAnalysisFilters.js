import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import {
  getDefaultFilters,
  getAvailableDates,
  resolvePresetFilters,
  snapToAvailableDate,
} from '../utils/filters';

export function useAnalysisFilters(rawData) {
  const availableDates = useMemo(
    () => getAvailableDates(rawData?.historicalTraffic),
    [rawData]
  );

  const [filters, setFilters] = useState(() => getDefaultFilters());
  const prevJunctionId = useRef(null);

  useEffect(() => {
    const id = rawData?.junction?.id;
    if (id && prevJunctionId.current && prevJunctionId.current !== id) {
      setFilters(getDefaultFilters(availableDates));
    }
    if (id) prevJunctionId.current = id;
  }, [rawData?.junction?.id, availableDates]);

  useEffect(() => {
    if (!availableDates.length) return;
    if (!availableDates.includes(filters.date)) {
      setFilters((prev) => ({
        ...prev,
        date: snapToAvailableDate(
          prev.date ? dayjs(prev.date) : dayjs(),
          availableDates
        ),
      }));
    }
  }, [availableDates, filters.date]);

  const setPreset = useCallback((preset) => {
    setFilters(resolvePresetFilters(preset, availableDates));
  }, [availableDates]);

  const updateFilters = useCallback((partial) => {
    setFilters((prev) => {
      const next = { ...prev, ...partial, preset: 'custom' };
      if (partial.date && !partial.endDate) next.endDate = partial.date;
      if (next.endDate && next.endDate < next.date) {
        [next.date, next.endDate] = [next.endDate, next.date];
      }
      if (next.startHour > next.endHour) {
        next.endHour = next.startHour;
      }
      return next;
    });
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(getDefaultFilters(availableDates));
  }, [availableDates]);

  const dateBounds = useMemo(() => ({
    min: availableDates[0] || filters.date,
    max: availableDates[availableDates.length - 1] || filters.date,
  }), [availableDates, filters.date]);

  return {
    filters,
    setPreset,
    updateFilters,
    resetFilters,
    availableDates,
    dateBounds,
  };
}
