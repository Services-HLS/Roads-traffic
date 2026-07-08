import { useOutletContext } from 'react-router-dom';
import Box from '@mui/material/Box';
import Grid from '../components/common/Grid';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import VideocamIcon from '@mui/icons-material/Videocam';
import PageTransition from '../components/common/PageTransition';
import { useDashboardBreadcrumbs } from '../hooks/useDashboardBreadcrumbs';
import GlassCard from '../components/common/GlassCard';
import KPICard from '../components/common/KPICard';
import JunctionMap from '../components/map/JunctionMap';

export default function JunctionDetailsPage() {
  const { data } = useOutletContext();
  const { junction, cameras, nearbyPlaces, roadGeometry } = data;

  const infraCategories = nearbyPlaces ? Object.entries(nearbyPlaces) : [];

  const breadcrumbs = useDashboardBreadcrumbs('Junction Details');

  return (
    <PageTransition title="Junction Details" breadcrumbs={breadcrumbs}>
      <GlassCard title={junction.name} subtitle={`${junction.latitude}°N, ${junction.longitude}°E`}>
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}><Typography variant="body2" color="text.secondary">Unique Locations</Typography><Typography variant="h6">{junction.uniqueLocations}</Typography></Grid>
          <Grid item xs={6} sm={3}><Typography variant="body2" color="text.secondary">Total Cameras</Typography><Typography variant="h6">{junction.totalCameras}</Typography></Grid>
          <Grid item xs={6} sm={3}><Typography variant="body2" color="text.secondary">Junction ID</Typography><Typography variant="body1" fontFamily="monospace">{junction.id}</Typography></Grid>
          <Grid item xs={6} sm={3}><Typography variant="body2" color="text.secondary">Coverage Radius</Typography><Typography variant="h6">{roadGeometry?.radiusMeters || 300}m</Typography></Grid>
        </Grid>
      </GlassCard>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={6} sm={3}><KPICard label="Total Cameras" value={cameras.total} icon={<VideocamIcon />} delay={0.1} /></Grid>
        <Grid item xs={6} sm={3}><KPICard label="Working" value={cameras.working} color="#2E7D32" delay={0.15} /></Grid>
        <Grid item xs={6} sm={3}><KPICard label="Offline" value={cameras.offline} color="#C62828" delay={0.2} /></Grid>
        <Grid item xs={6} sm={3}><KPICard label="Coverage" value={cameras.coveragePercent} suffix="%" decimals={1} color="#1B3A6B" delay={0.25} /></Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <GlassCard title="Camera Network" delay={0.2}>
            <Grid container spacing={1} sx={{ mb: 2 }}>
              <Grid item xs={4}><Typography variant="caption" color="text.secondary">AI Enabled</Typography><Typography fontWeight={600}>{cameras.aiEnabled}</Typography></Grid>
              <Grid item xs={4}><Typography variant="caption" color="text.secondary">ANPR Enabled</Typography><Typography fontWeight={600}>{cameras.anprEnabled}</Typography></Grid>
              <Grid item xs={4}><Typography variant="caption" color="text.secondary">Health Score</Typography><Typography fontWeight={600}>{cameras.healthScore}%</Typography></Grid>
            </Grid>
            <Table size="small">
              <TableHead><TableRow><TableCell>ID</TableCell><TableCell>Direction</TableCell><TableCell>Status</TableCell><TableCell>AI</TableCell></TableRow></TableHead>
              <TableBody>
                {cameras.cameras.slice(0, 10).map((cam) => (
                  <TableRow key={cam.id}>
                    <TableCell>{cam.id}</TableCell>
                    <TableCell>{cam.direction}</TableCell>
                    <TableCell><Chip label={cam.status} size="small" color={cam.status === 'Online' ? 'success' : 'error'} /></TableCell>
                    <TableCell>{cam.aiEnabled ? 'Yes' : 'No'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </GlassCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <GlassCard title="Nearby Infrastructure" delay={0.25}>
            {infraCategories.map(([cat, items]) => (
              <Box key={cat} sx={{ mb: 2 }}>
                <Typography variant="subtitle2" sx={{ textTransform: 'capitalize', mb: 0.5 }}>{cat.replace(/([A-Z])/g, ' $1').trim()}</Typography>
                {items.map((item, i) => (
                  <Chip key={i} label={`${item.name} (${item.distance}m)`} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                ))}
              </Box>
            ))}
          </GlassCard>
        </Grid>
        <Grid item xs={12}>
          <GlassCard title="Junction Map" delay={0.3}>
            <JunctionMap roadGeometry={roadGeometry} cameras={cameras} nearbyPlaces={nearbyPlaces} junction={junction} />
          </GlassCard>
        </Grid>
      </Grid>
    </PageTransition>
  );
}
