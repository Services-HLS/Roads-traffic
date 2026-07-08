import Grid from '../components/common/Grid';
import Typography from '@mui/material/Typography';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Divider from '@mui/material/Divider';
import PageTransition from '../components/common/PageTransition';
import { useDashboardBreadcrumbs } from '../hooks/useDashboardBreadcrumbs';
import GlassCard from '../components/common/GlassCard';
import { useThemeMode } from '../hooks/useThemeMode';

export default function SettingsPage() {
  const { mode, toggleMode } = useThemeMode();

  const breadcrumbs = useDashboardBreadcrumbs('Settings');

  return (
    <PageTransition title="Settings" breadcrumbs={breadcrumbs}>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <GlassCard title="Appearance">
            <FormControlLabel
              control={<Switch checked={mode === 'dark'} onChange={toggleMode} />}
              label={`Dark Mode ${mode === 'dark' ? '(On)' : '(Off)'}`}
            />
            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" color="text.secondary">
              Theme preference is saved locally and persists across sessions.
            </Typography>
          </GlassCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <GlassCard title="System Information">
            <Typography variant="body2" paragraph><strong>Application:</strong> Smart Urban Infrastructure Planning System</Typography>
            <Typography variant="body2" paragraph><strong>Version:</strong> 1.0.0</Typography>
            <Typography variant="body2" paragraph><strong>Data Source:</strong> Local Static JSON (Offline)</Typography>
            <Typography variant="body2" paragraph><strong>Engine:</strong> Traffic Intelligence Engine v1.0</Typography>
            <Typography variant="body2" paragraph><strong>Supported Junctions:</strong> 4</Typography>
            <Typography variant="body2" color="text.secondary">
              This is a frontend-only demonstration system. All data is simulated from pre-collected static datasets.
            </Typography>
          </GlassCard>
        </Grid>
      </Grid>
    </PageTransition>
  );
}
