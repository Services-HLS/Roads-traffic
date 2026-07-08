import { useState, useEffect, memo, useMemo } from 'react';
import { Outlet, useNavigate, useLocation, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import RefreshIcon from '@mui/icons-material/Refresh';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PlaceIcon from '@mui/icons-material/Place';
import AltRouteIcon from '@mui/icons-material/AltRoute';
import TrafficIcon from '@mui/icons-material/Traffic';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import TimelineIcon from '@mui/icons-material/Timeline';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import PsychologyIcon from '@mui/icons-material/Psychology';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SettingsIcon from '@mui/icons-material/Settings';
import { useThemeMode } from '../hooks/useThemeMode';
import { useJunctionData } from '../hooks/useJunctionData';
import { useAnalysisFilters } from '../hooks/useAnalysisFilters';
import { buildTrafficEngine } from '../utils/trafficEngine';
import AnalysisFilters from '../components/common/AnalysisFilters';
import JunctionSelector from '../components/common/JunctionSelector';
import { NAV_ITEMS } from '../constants';
import StatusBadge from '../components/common/StatusBadge';
import { formatTimeNow, formatDateTime } from '../utils/formatters';

const DRAWER_WIDTH = 280;
const iconMap = {
  Dashboard: DashboardIcon, Place: PlaceIcon, AltRoute: AltRouteIcon,
  Traffic: TrafficIcon, SwapHoriz: SwapHorizIcon, Timeline: TimelineIcon,
  VerifiedUser: VerifiedUserIcon, Psychology: PsychologyIcon,
  Assessment: AssessmentIcon, Settings: SettingsIcon,
};

function HeaderClock() {
  const [currentTime, setCurrentTime] = useState(formatTimeNow());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(formatTimeNow()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <Typography variant="body2">{currentTime}</Typography>;
}

const DashboardMain = memo(function DashboardMain({
  data, refresh, filters, setPreset, updateFilters, resetFilters, dateBounds,
}) {
  const context = useMemo(
    () => ({ data, refresh, filters }),
    [data, refresh, filters]
  );
  return (
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        p: { xs: 2, md: 3 },
        width: { xs: '100%', md: `calc(100% - ${DRAWER_WIDTH}px)` },
        minHeight: 'calc(100vh - 64px)',
        mt: '64px',
      }}
    >
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
        Analysis Period: {data?.filterLabel} · Last Updated: {formatDateTime(data?.lastUpdated)}
      </Typography>
      <AnalysisFilters
        filters={filters}
        setPreset={setPreset}
        updateFilters={updateFilters}
        resetFilters={resetFilters}
        dateBounds={dateBounds}
        filterLabel={data?.filterLabel}
      />
      <Outlet context={context} />
    </Box>
  );
});

export default function DashboardLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { toggleMode, mode } = useThemeMode();
  const { junctionId } = useParams();
  const { rawData, loading, error, refresh } = useJunctionData(junctionId);
  const { filters, setPreset, updateFilters, resetFilters, dateBounds } = useAnalysisFilters(rawData);
  const data = useMemo(() => {
    if (!rawData?.junction || !rawData?.hourlyTraffic?.hours) return null;
    try {
      return buildTrafficEngine(rawData, filters);
    } catch {
      return null;
    }
  }, [rawData, filters]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && (error || !rawData?.junction)) {
      navigate('/', { replace: true });
    }
  }, [loading, error, rawData, navigate]);
  const basePath = `/analysis/${junctionId}`;

  const handleRefresh = () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => setRefreshing(false), 1500);
  };

  const handleJunctionChange = (newJunctionId) => {
    if (newJunctionId === junctionId) return;
    const subPath = location.pathname.replace(`/analysis/${junctionId}`, '') || '';
    navigate(`/analysis/${newJunctionId}${subPath}`);
  };

  const handleBackToSearch = () => {
    navigate('/', { state: { fromAnalysis: true } });
  };

  if (loading || !data) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <Tooltip title="Back to search">
            <IconButton color="inherit" edge="start" onClick={handleBackToSearch} sx={{ mr: 1 }}>
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
          {isMobile && (
            <IconButton color="inherit" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1, minWidth: 0 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '50%', bgcolor: 'secondary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.7rem', color: '#fff', flexShrink: 0 }}>AP</Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={700} noWrap>
                Smart Urban Infrastructure Planning
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.85 }} noWrap>
                {data.junction.name}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 2, mr: 2, flexShrink: 0 }}>
            <Chip label={`${data.junction.latitude}, ${data.junction.longitude}`} size="small" variant="outlined" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} />
            <HeaderClock />
            <StatusBadge status={data.kpis.trafficStatus} size="small" />
            <Chip label={`Health: ${data.kpis.trafficHealth}`} size="small" color="success" />
          </Box>
          <Box sx={{ display: 'flex', mr: 1, flexShrink: 0 }}>
            <JunctionSelector value={junctionId} onChange={handleJunctionChange} compact />
          </Box>
          <IconButton color="inherit" onClick={handleRefresh} sx={{ transform: refreshing ? 'rotate(360deg)' : 'none', transition: 'transform 1s' }}>
            <RefreshIcon />
          </IconButton>
          <IconButton color="inherit" onClick={toggleMode}>
            {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? mobileOpen : true}
        onClose={() => setMobileOpen(false)}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            top: 64,
            height: 'calc(100% - 64px)',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        <Box sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.main', color: '#fff' }}>
          <Typography variant="subtitle2" fontWeight={700}>ANDHRA PRADESH</Typography>
          <Typography variant="caption">Smart Urban Infrastructure</Typography>
        </Box>
        <Divider />
        <List sx={{ px: 1, py: 2, flex: 1, overflowY: 'auto' }}>
          {NAV_ITEMS.map((item) => {
            const Icon = iconMap[item.icon];
            const path = item.segment ? `${basePath}/${item.segment}` : basePath;
            const active = location.pathname === path;
            return (
              <ListItemButton
                key={item.segment || 'dashboard'}
                selected={active}
                onClick={() => { navigate(path); if (isMobile) setMobileOpen(false); }}
                sx={{ borderRadius: 2, mb: 0.5, '&.Mui-selected': { bgcolor: 'primary.main', color: '#fff', '& .MuiListItemIcon-root': { color: '#fff' } } }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}><Icon /></ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{ primary: { sx: { fontSize: '0.875rem', fontWeight: active ? 600 : 400 } } }}
                />
              </ListItemButton>
            );
          })}
        </List>
        <Divider />
        <Box sx={{ p: 2 }}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => { handleBackToSearch(); if (isMobile) setMobileOpen(false); }}
          >
            Search Another Junction
          </Button>
        </Box>
      </Drawer>

      <DashboardMain
        data={data}
        refresh={refresh}
        filters={filters}
        setPreset={setPreset}
        updateFilters={updateFilters}
        resetFilters={resetFilters}
        dateBounds={dateBounds}
      />
    </Box>
  );
}
