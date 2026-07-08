import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { useTheme } from '@mui/material/styles';

const COLORS = ['#1B3A6B', '#2E7D32', '#C4A035', '#0277BD', '#E65100', '#6A1B9A', '#C62828', '#00838F', '#4E342E'];

export default function VehiclePieChart({ data }) {
  const theme = useTheme();
  const chartData = data?.map((v) => ({ name: v.type, value: v.count })) || [];

  return (
    <ResponsiveContainer width="100%" height={320}>
      <PieChart>
        <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={110} paddingAngle={2} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
          {chartData.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ backgroundColor: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}` }} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
