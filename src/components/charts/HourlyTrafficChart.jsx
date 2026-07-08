import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell } from 'recharts';
import { useTheme, alpha } from '@mui/material/styles';

export default function HourlyTrafficChart({ data, startHour = 0, endHour = 23 }) {
  const theme = useTheme();
  const chartData = data?.hours?.map((h) => {
    const hr = parseInt(h.hour.split(':')[0], 10);
    const inRange = hr >= startHour && hr <= endHour;
    return {
      hour: h.hour.slice(0, 2),
      Vehicles: h.vehicles,
      Speed: h.avgSpeed,
      Delay: h.delay,
      Queue: h.queue,
      inRange,
    };
  }) || [];

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
        <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip contentStyle={{ backgroundColor: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}` }} />
        <Legend />
        <Bar dataKey="Vehicles" name="Vehicles" radius={[4, 4, 0, 0]}>
          {chartData.map((entry, i) => (
            <Cell
              key={i}
              fill={entry.inRange ? theme.palette.primary.main : alpha(theme.palette.primary.main, 0.25)}
            />
          ))}
        </Bar>
        <Bar dataKey="Queue" name="Queue" radius={[4, 4, 0, 0]}>
          {chartData.map((entry, i) => (
            <Cell
              key={i}
              fill={entry.inRange ? theme.palette.warning.main : alpha(theme.palette.warning.main, 0.25)}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
