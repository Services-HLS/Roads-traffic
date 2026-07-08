import { useOutletContext } from 'react-router-dom';
import Grid from '../components/common/Grid';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import PageTransition from '../components/common/PageTransition';
import { useDashboardBreadcrumbs } from '../hooks/useDashboardBreadcrumbs';
import GlassCard from '../components/common/GlassCard';

const iconMap = { warning: WarningIcon, info: InfoIcon, success: CheckCircleIcon, critical: ErrorIcon };
const colorMap = { warning: 'warning', info: 'info', success: 'success', critical: 'error' };

function RecommendationList({ items, title }) {
  return (
    <GlassCard title={title}>
      <List dense>
        {items.map((item, i) => (
          <ListItem key={i} sx={{ flexDirection: 'column', alignItems: 'flex-start', borderBottom: '1px solid', borderColor: 'divider', py: 2 }}>
            <Typography variant="subtitle2" fontWeight={600}>{item.action}</Typography>
            <Grid container spacing={1} sx={{ mt: 1, width: '100%' }}>
              <Grid item xs={6} sm={4}><Chip label={`Priority: ${item.priority}`} size="small" color={item.priority === 'Critical' ? 'error' : item.priority === 'High' ? 'warning' : 'default'} /></Grid>
              <Grid item xs={6} sm={4}><Typography variant="caption">Timeline: {item.timeline}</Typography></Grid>
              <Grid item xs={6} sm={4}><Typography variant="caption">Budget: {item.budget}</Typography></Grid>
              <Grid item xs={6} sm={4}><Typography variant="caption">Improvement: {item.improvement}</Typography></Grid>
              <Grid item xs={6} sm={4}><Typography variant="caption">Risk: {item.risk}</Typography></Grid>
            </Grid>
          </ListItem>
        ))}
      </List>
    </GlassCard>
  );
}

export default function AIInsightsPage() {
  const { data } = useOutletContext();
  const { insights, recommendations } = data;

  const breadcrumbs = useDashboardBreadcrumbs('AI Insights');

  return (
    <PageTransition title="AI Insights & Decision Support" breadcrumbs={breadcrumbs}>
      <GlassCard title="AI-Generated Insights" subtitle="Derived from real-time traffic intelligence engine">
        <List>
          {insights.map((insight, i) => {
            const Icon = iconMap[insight.type] || InfoIcon;
            return (
              <ListItem key={i}>
                <ListItemIcon><Icon color={colorMap[insight.type] || 'info'} /></ListItemIcon>
                <ListItemText
                  primary={insight.text}
                  secondary={`Priority: ${insight.priority}`}
                />
              </ListItem>
            );
          })}
        </List>
      </GlassCard>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} md={4}>
          <RecommendationList items={recommendations.immediate} title="Immediate Actions" />
        </Grid>
        <Grid item xs={12} md={4}>
          <RecommendationList items={recommendations.mediumTerm} title="Medium Term" />
        </Grid>
        <Grid item xs={12} md={4}>
          <RecommendationList items={recommendations.longTerm} title="Long Term" />
        </Grid>
      </Grid>
    </PageTransition>
  );
}
