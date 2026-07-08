import { useOutletContext } from 'react-router-dom';
import Grid from '@mui/material/Grid';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import PageTransition from '../components/common/PageTransition';
import { useDashboardBreadcrumbs } from '../hooks/useDashboardBreadcrumbs';
import GlassCard from '../components/common/GlassCard';
import StatusBadge from '../components/common/StatusBadge';

export default function MovementAnalysisPage() {
  const { data } = useOutletContext();
  const { movementAnalysis } = data;

  const breadcrumbs = useDashboardBreadcrumbs('Movement Analysis');

  return (
    <PageTransition title="Turning Movement Analysis" breadcrumbs={breadcrumbs}>
      <GlassCard title="12 Turning Movements" subtitle="Real-time movement analysis from traffic sensors">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Movement</TableCell>
              <TableCell align="right">Volume</TableCell>
              <TableCell align="right">Travel Time</TableCell>
              <TableCell align="right">Delay</TableCell>
              <TableCell align="right">Speed</TableCell>
              <TableCell align="right">Distance</TableCell>
              <TableCell align="right">Congestion</TableCell>
              <TableCell align="right">Queue</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {movementAnalysis.movements.map((m) => (
              <TableRow key={m.label} hover>
                <TableCell><strong>{m.label}</strong></TableCell>
                <TableCell align="right">{m.volume}</TableCell>
                <TableCell align="right">{m.travelTime} min</TableCell>
                <TableCell align="right">{m.delay} min</TableCell>
                <TableCell align="right">{m.speed} km/h</TableCell>
                <TableCell align="right">{m.distance} km</TableCell>
                <TableCell align="right">{m.congestion}%</TableCell>
                <TableCell align="right">{m.queue}</TableCell>
                <TableCell><StatusBadge status={m.status} size="small" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </GlassCard>
    </PageTransition>
  );
}
