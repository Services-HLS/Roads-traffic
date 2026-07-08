import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { HOUR_OPTIONS, FILTER_PRESETS, formatFilterLabel } from '../../utils/filters';

export default function AnalysisFilters({
  filters,
  setPreset,
  updateFilters,
  resetFilters,
  dateBounds,
  filterLabel,
}) {
  const isCustom = filters.preset === 'custom';

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        mb: 2,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        <FilterAltIcon color="primary" fontSize="small" />
        <Typography variant="subtitle2" fontWeight={700}>Analysis Period</Typography>
        <Chip label={filterLabel || formatFilterLabel(filters)} size="small" color="primary" variant="outlined" />
      </Box>

      <ToggleButtonGroup
        value={filters.preset}
        exclusive
        onChange={(_, value) => value && setPreset(value)}
        size="small"
        sx={{ mb: 2, flexWrap: 'wrap', display: 'flex' }}
      >
        {FILTER_PRESETS.map((p) => (
          <ToggleButton key={p.id} value={p.id} sx={{ px: 1.5, py: 0.75 }}>
            {p.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {isCustom && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end' }}>
          <TextField
            label="From Date"
            type="date"
            size="small"
            value={filters.date}
            onChange={(e) => updateFilters({ date: e.target.value, endDate: filters.endDate || e.target.value })}
            slotProps={{ htmlInput: { min: dateBounds.min, max: dateBounds.max } }}
            sx={{ minWidth: 160 }}
          />

          <TextField
            label="To Date"
            type="date"
            size="small"
            value={filters.endDate || filters.date}
            onChange={(e) => updateFilters({ endDate: e.target.value })}
            slotProps={{ htmlInput: { min: filters.date, max: dateBounds.max } }}
            sx={{ minWidth: 160 }}
          />

          <TextField
            select
            label="Start Time"
            size="small"
            value={filters.startHour}
            onChange={(e) => updateFilters({ startHour: Number(e.target.value) })}
            sx={{ minWidth: 120 }}
          >
            {HOUR_OPTIONS.map((opt) => (
              <MenuItem key={`start-${opt.value}`} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="End Time"
            size="small"
            value={filters.endHour}
            onChange={(e) => updateFilters({ endHour: Number(e.target.value) })}
            sx={{ minWidth: 120 }}
          >
            {HOUR_OPTIONS.filter((opt) => opt.value >= filters.startHour).map((opt) => (
              <MenuItem key={`end-${opt.value}`} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </TextField>
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: isCustom ? 1.5 : 0 }}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<RestartAltIcon />}
          onClick={resetFilters}
        >
          Reset to Today
        </Button>
        <Typography variant="caption" color="text.secondary">
          {isCustom
            ? 'Custom mode: pick any date range and hourly window. All KPIs and charts update instantly.'
            : 'Quick presets applied. Select Custom for any date and time range.'}
        </Typography>
      </Box>
    </Paper>
  );
}
