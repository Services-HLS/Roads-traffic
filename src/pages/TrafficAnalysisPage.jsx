import { useOutletContext } from 'react-router-dom';
import Grid from '../components/common/Grid';
import PageTransition from '../components/common/PageTransition';
import { useDashboardBreadcrumbs } from '../hooks/useDashboardBreadcrumbs';
import GlassCard from '../components/common/GlassCard';
import KPICard from '../components/common/KPICard';
import HourlyTrafficChart from '../components/charts/HourlyTrafficChart';
import VehiclePieChart from '../components/charts/VehiclePieChart';
import QueueHeatmap from '../components/charts/QueueHeatmap';
import StatusBadge from '../components/common/StatusBadge';
import { TRAFFIC_STATUS } from '../constants';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

export default function TrafficAnalysisPage() {
  const { data, filters } = useOutletContext();
  const { kpis, hourlyTraffic, vehiclePercentages, queueAnalysis, environment } = data;

  const breadcrumbs = useDashboardBreadcrumbs('Traffic Analysis');

  return (
    <PageTransition title="Traffic Analysis" breadcrumbs={breadcrumbs}>
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
        <StatusBadge status={kpis.trafficStatus} />
        <Typography variant="body2" color="text.secondary">Queue Severity: {kpis.queueSeverity}</Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Congestion Index" value={kpis.congestionIndex} suffix="%" decimals={1} color={TRAFFIC_STATUS[kpis.trafficStatus]?.color} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Avg Speed" value={kpis.avgSpeed} suffix=" km/h" decimals={1} color="#2E7D32" /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Delay" value={kpis.delay} suffix=" min" decimals={1} color="#E65100" /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Queue Length" value={kpis.queueLength} color="#C62828" /></Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} md={8}>
          <GlassCard title="Hourly Traffic — 24 Hour Pattern">
            <HourlyTrafficChart data={hourlyTraffic} startHour={filters.startHour} endHour={filters.endHour} />
          </GlassCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <GlassCard title="Vehicle Classification">
            <VehiclePieChart data={vehiclePercentages} />
          </GlassCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <GlassCard title="Queue Analysis" subtitle={`Avg: ${queueAnalysis.averageQueue} | Max: ${queueAnalysis.maximumQueue} at ${queueAnalysis.peakQueueHour}`}>
            <QueueHeatmap data={queueAnalysis.hourlyQueue} />
          </GlassCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <GlassCard title="Environmental Analysis">
            <Grid container spacing={2}>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Noise Level</Typography><Typography variant="h6">{environment.noise} dB</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Air Quality (AQI)</Typography><Typography variant="h6">{environment.airQuality}</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">CO₂ Emission</Typography><Typography variant="h6">{environment.co2} kg/hr</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Fuel Consumption</Typography><Typography variant="h6">{environment.fuelConsumption} L/hr</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Idle Time</Typography><Typography variant="h6">{environment.idleTime} min</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Carbon Emission</Typography><Typography variant="h6">{environment.carbonEmission} kg/hr</Typography></Grid>
            </Grid>
          </GlassCard>
        </Grid>
      </Grid>
    </PageTransition>
  );
}
