import { useOutletContext } from 'react-router-dom';
import Grid from '../components/common/Grid';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import SpeedIcon from '@mui/icons-material/Speed';
import TimerIcon from '@mui/icons-material/Timer';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import QueueIcon from '@mui/icons-material/Queue';
import RouteIcon from '@mui/icons-material/Route';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import PageTransition from '../components/common/PageTransition';
import GlassCard from '../components/common/GlassCard';
import KPICard from '../components/common/KPICard';
import StatusBadge from '../components/common/StatusBadge';
import JunctionMap from '../components/map/JunctionMap';
import HourlyTrafficChart from '../components/charts/HourlyTrafficChart';
import VehiclePieChart from '../components/charts/VehiclePieChart';
import { TRAFFIC_STATUS } from '../constants';

export default function DashboardPage() {
  const { data, filters } = useOutletContext();
  const { kpis, junction, executiveSummary, hourlyTraffic, roadGeometry, cameras, nearbyPlaces, vehiclePercentages } = data;

  return (
    <PageTransition title="Executive Dashboard" breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Dashboard' }]}>
      <GlassCard title="Executive Summary" delay={0}>
        <Typography variant="body1" sx={{ lineHeight: 1.8 }}>{executiveSummary}</Typography>
        <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <StatusBadge status={kpis.trafficStatus} />
          <Typography variant="body2" color="text.secondary" sx={{ alignSelf: 'center' }}>
            Capacity Utilization: {kpis.capacityUtilization}%
          </Typography>
        </Box>
      </GlassCard>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Travel Time" value={kpis.travelTime} suffix=" min" decimals={1} icon={<TimerIcon />} color="#1B3A6B" delay={0.05} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Free Flow Time" value={kpis.freeFlowTime} suffix=" min" decimals={1} icon={<AccessTimeIcon />} color="#0277BD" delay={0.1} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Delay" value={kpis.delay} suffix=" min" decimals={1} icon={<HourglassTopIcon />} color="#E65100" delay={0.15} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Distance" value={kpis.distance} suffix=" km" decimals={2} icon={<RouteIcon />} color="#6A1B9A" delay={0.2} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Average Speed" value={kpis.avgSpeed} suffix=" km/h" decimals={1} icon={<SpeedIcon />} color="#2E7D32" delay={0.25} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Congestion Index" value={kpis.congestionIndex} suffix="%" decimals={1} icon={<TrendingUpIcon />} color={TRAFFIC_STATUS[kpis.trafficStatus]?.color} delay={0.3} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Traffic Health" value={kpis.trafficHealth} suffix="/100" icon={<HealthAndSafetyIcon />} color="#2E7D32" delay={0.35} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Peak Hour Volume" value={kpis.peakHourVolume} icon={<DirectionsCarIcon />} color="#1B3A6B" delay={0.4} subtitle={`at ${kpis.peakHour}`} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Vehicle Count" value={kpis.vehicleCount} icon={<DirectionsCarIcon />} color="#0277BD" delay={0.45} subtitle="current hour" /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Avg Waiting Time" value={kpis.avgWaitingTime} suffix=" min" decimals={1} icon={<TimerIcon />} color="#E65100" delay={0.5} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Queue Length" value={kpis.queueLength} suffix=" veh" icon={<QueueIcon />} color="#C62828" delay={0.55} subtitle={kpis.queueSeverity} /></Grid>
        <Grid item xs={6} sm={4} md={3}><KPICard label="Road Capacity" value={kpis.roadCapacity} suffix=" veh/hr" icon={<RouteIcon />} color="#6A1B9A" delay={0.6} subtitle={`${kpis.capacityUtilization}% utilized`} /></Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} md={7}>
          <GlassCard title="Interactive Junction Map" subtitle="300m radius coverage" delay={0.3}>
            <JunctionMap roadGeometry={roadGeometry} cameras={cameras} nearbyPlaces={nearbyPlaces} junction={junction} />
          </GlassCard>
        </Grid>
        <Grid item xs={12} md={5}>
          <GlassCard title="Vehicle Classification" delay={0.35}>
            <VehiclePieChart data={vehiclePercentages} />
          </GlassCard>
        </Grid>
        <Grid item xs={12}>
          <GlassCard title="Hourly Traffic Analysis" subtitle="24-hour vehicle and queue patterns" delay={0.4}>
            <HourlyTrafficChart data={hourlyTraffic} startHour={filters.startHour} endHour={filters.endHour} />
          </GlassCard>
        </Grid>
      </Grid>
    </PageTransition>
  );
}
