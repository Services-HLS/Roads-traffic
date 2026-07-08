import { useOutletContext } from 'react-router-dom';
import { useDashboardBreadcrumbs } from '../hooks/useDashboardBreadcrumbs';
import Grid from '../components/common/Grid';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableContainer from '@mui/material/TableContainer';
import Chip from '@mui/material/Chip';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import PageTransition from '../components/common/PageTransition';
import GlassCard from '../components/common/GlassCard';

function RoadTable({ roads, title }) {
  return (
    <GlassCard title={title}>
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 800 }}>
          <TableHead>
            <TableRow>
              <TableCell>Road Name</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Width (m)</TableCell>
              <TableCell>Lanes</TableCell>
              <TableCell>Median</TableCell>
              <TableCell>Footpath</TableCell>
              <TableCell>Signals</TableCell>
              <TableCell>Surface</TableCell>
              <TableCell>Speed Limit</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {roads.map((road) => (
              <TableRow key={road.name} hover>
                <TableCell><Typography fontWeight={600}>{road.name}</Typography></TableCell>
                <TableCell><Chip label={road.type} size="small" color={road.type === 'Primary' ? 'primary' : 'default'} /></TableCell>
                <TableCell>{road.width}</TableCell>
                <TableCell>{road.lanes}</TableCell>
                <TableCell>{road.median ? <CheckCircleIcon color="success" fontSize="small" /> : <CancelIcon color="disabled" fontSize="small" />}</TableCell>
                <TableCell>{road.footpath ? <CheckCircleIcon color="success" fontSize="small" /> : <CancelIcon color="disabled" fontSize="small" />}</TableCell>
                <TableCell>{road.trafficSignals}</TableCell>
                <TableCell><Chip label={road.surfaceCondition} size="small" color={road.surfaceCondition === 'Excellent' ? 'success' : road.surfaceCondition === 'Good' ? 'info' : 'warning'} /></TableCell>
                <TableCell>{road.speedLimit} km/h</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </GlassCard>
  );
}

export default function RoadNetworkPage() {
  const { data } = useOutletContext();
  const breadcrumbs = useDashboardBreadcrumbs('Road Network');
  const { roads } = data;

  return (
    <PageTransition title="Road Network" breadcrumbs={breadcrumbs}>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <RoadTable roads={roads.primary} title="Primary Roads" />
        </Grid>
        <Grid item xs={12}>
          <RoadTable roads={roads.secondary} title="Secondary Roads" />
        </Grid>
      </Grid>
    </PageTransition>
  );
}
