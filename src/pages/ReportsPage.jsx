import { useOutletContext } from 'react-router-dom';
import Grid from '../components/common/Grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import PrintIcon from '@mui/icons-material/Print';
import PageTransition from '../components/common/PageTransition';
import { useDashboardBreadcrumbs } from '../hooks/useDashboardBreadcrumbs';
import GlassCard from '../components/common/GlassCard';
import StatusBadge from '../components/common/StatusBadge';
import HourlyTrafficChart from '../components/charts/HourlyTrafficChart';
import VehiclePieChart from '../components/charts/VehiclePieChart';
import { formatDate } from '../utils/formatters';

export default function ReportsPage() {
  const { data, filters } = useOutletContext();
  const { junction, kpis, executiveSummary, hourlyTraffic, vehiclePercentages, insights, recommendations } = data;

  const handlePrint = () => window.print();

  const breadcrumbs = useDashboardBreadcrumbs('Reports');

  return (
    <PageTransition title="Reports" breadcrumbs={breadcrumbs}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2, '@media print': { display: 'none' } }}>
        <Button variant="contained" startIcon={<PrintIcon />} onClick={handlePrint}>Export / Print Report</Button>
      </Box>

      <Box id="report-content" sx={{ '@media print': { p: 2 } }}>
        <GlassCard>
          <Typography variant="h5" fontWeight={700} gutterBottom>Traffic Intelligence Report</Typography>
          <Typography variant="subtitle1" color="text.secondary">{junction.name}</Typography>
          <Typography variant="body2" color="text.secondary">{formatDate()} | {junction.latitude}°N, {junction.longitude}°E</Typography>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h6" gutterBottom>Executive Summary</Typography>
          <Typography variant="body1" paragraph>{executiveSummary}</Typography>
          <StatusBadge status={kpis.trafficStatus} />
        </GlassCard>

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={6} sm={4} md={2}><Typography variant="caption">Travel Time</Typography><Typography fontWeight={700}>{kpis.travelTime} min</Typography></Grid>
          <Grid item xs={6} sm={4} md={2}><Typography variant="caption">Delay</Typography><Typography fontWeight={700}>{kpis.delay} min</Typography></Grid>
          <Grid item xs={6} sm={4} md={2}><Typography variant="caption">Avg Speed</Typography><Typography fontWeight={700}>{kpis.avgSpeed} km/h</Typography></Grid>
          <Grid item xs={6} sm={4} md={2}><Typography variant="caption">Congestion Index</Typography><Typography fontWeight={700}>{kpis.congestionIndex}%</Typography></Grid>
          <Grid item xs={6} sm={4} md={2}><Typography variant="caption">Health Score</Typography><Typography fontWeight={700}>{kpis.trafficHealth}/100</Typography></Grid>
          <Grid item xs={6} sm={4} md={2}><Typography variant="caption">Queue Length</Typography><Typography fontWeight={700}>{kpis.queueLength}</Typography></Grid>
        </Grid>

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} md={7}>
            <GlassCard title="Hourly Traffic">
              <HourlyTrafficChart data={hourlyTraffic} startHour={filters.startHour} endHour={filters.endHour} />
            </GlassCard>
          </Grid>
          <Grid item xs={12} md={5}>
            <GlassCard title="Vehicle Classification">
              <VehiclePieChart data={vehiclePercentages} />
            </GlassCard>
          </Grid>
        </Grid>

        <GlassCard title="Key Insights" sx={{ mt: 2 }}>
          {insights.slice(0, 5).map((ins, i) => (
            <Typography key={i} variant="body2" sx={{ mb: 1 }}>• {ins.text}</Typography>
          ))}
        </GlassCard>

        <GlassCard title="Recommendations" sx={{ mt: 2 }}>
          {[...recommendations.immediate, ...recommendations.mediumTerm].slice(0, 4).map((rec, i) => (
            <Typography key={i} variant="body2" sx={{ mb: 1 }}>• {rec.action} ({rec.timeline}, {rec.budget})</Typography>
          ))}
        </GlassCard>
      </Box>
    </PageTransition>
  );
}
