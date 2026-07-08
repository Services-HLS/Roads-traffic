import { useOutletContext } from 'react-router-dom';
import Grid from '../components/common/Grid';
import PageTransition from '../components/common/PageTransition';
import { useDashboardBreadcrumbs } from '../hooks/useDashboardBreadcrumbs';
import GlassCard from '../components/common/GlassCard';
import HistoricalChart, { SpeedTrendChart } from '../components/charts/HistoricalChart';

export default function HistoricalAnalysisPage() {
  const { data, filters } = useOutletContext();
  const { historicalTraffic } = data;

  const breadcrumbs = useDashboardBreadcrumbs('Historical Analysis');

  return (
    <PageTransition title="Historical Analysis" breadcrumbs={breadcrumbs}>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <GlassCard title="Traffic Volume & Congestion Trends">
            <HistoricalChart data={historicalTraffic} selectedDate={filters.date} />
          </GlassCard>
        </Grid>
        <Grid item xs={12}>
          <GlassCard title="Speed & Delay Trends">
            <SpeedTrendChart data={historicalTraffic} selectedDate={filters.date} />
          </GlassCard>
        </Grid>
      </Grid>
    </PageTransition>
  );
}
