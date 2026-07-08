import { useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line } from 'recharts';
import { useTheme } from '@mui/material/styles';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Box from '@mui/material/Box';

export default function HistoricalChart({ data, selectedDate }) {
  const theme = useTheme();
  const [period, setPeriod] = useState('7days');
  const chartData = (data?.[period] || []).map((d) => ({
    ...d,
    selected: d.date === selectedDate,
  }));

  return (
    <Box>
      <ToggleButtonGroup value={period} exclusive onChange={(_, v) => v && setPeriod(v)} size="small" sx={{ mb: 2 }}>
        <ToggleButton value="7days">7 Days</ToggleButton>
        <ToggleButton value="30days">30 Days</ToggleButton>
        <ToggleButton value="90days">90 Days</ToggleButton>
      </ToggleButtonGroup>
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
          <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip contentStyle={{ backgroundColor: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}` }} />
          <Legend />
          <Area
            type="monotone"
            dataKey="avgVehicles"
            name="Avg Vehicles"
            stroke={theme.palette.primary.main}
            fill={theme.palette.primary.main}
            fillOpacity={0.2}
            dot={(props) => {
              const { cx, cy, payload } = props;
              if (!payload?.selected) return null;
              return <circle cx={cx} cy={cy} r={5} fill={theme.palette.secondary.main} stroke="#fff" strokeWidth={2} />;
            }}
          />
          <Area type="monotone" dataKey="congestionIndex" name="Congestion Index" stroke={theme.palette.error.main} fill={theme.palette.error.main} fillOpacity={0.15} />
        </AreaChart>
      </ResponsiveContainer>
    </Box>
  );
}

export function SpeedTrendChart({ data, selectedDate }) {
  const theme = useTheme();
  const [period, setPeriod] = useState('7days');
  const chartData = (data?.[period] || []).map((d) => ({
    ...d,
    selected: d.date === selectedDate,
  }));

  return (
    <Box>
      <ToggleButtonGroup value={period} exclusive onChange={(_, v) => v && setPeriod(v)} size="small" sx={{ mb: 2 }}>
        <ToggleButton value="7days">7 Days</ToggleButton>
        <ToggleButton value="30days">30 Days</ToggleButton>
        <ToggleButton value="90days">90 Days</ToggleButton>
      </ToggleButtonGroup>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
          <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="avgSpeed"
            name="Avg Speed (km/h)"
            stroke={theme.palette.success.main}
            strokeWidth={2}
            dot={(props) => {
              const { cx, cy, payload } = props;
              if (!payload?.selected) return null;
              return <circle cx={cx} cy={cy} r={5} fill={theme.palette.secondary.main} stroke="#fff" strokeWidth={2} />;
            }}
          />
          <Line type="monotone" dataKey="avgDelay" name="Avg Delay (min)" stroke={theme.palette.warning.main} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  );
}
