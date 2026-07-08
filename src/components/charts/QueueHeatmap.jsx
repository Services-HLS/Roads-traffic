import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme, alpha } from '@mui/material/styles';

export default function QueueHeatmap({ data }) {
  const theme = useTheme();
  const inFilterItems = data?.filter((d) => d.inFilter !== false) || data || [];
  const maxQueue = Math.max(...(inFilterItems.map((d) => d.queue) || [1]), 1);

  const getColor = (queue, inFilter) => {
    if (!inFilter) return alpha(theme.palette.action.disabled, 0.2);
    const ratio = queue / maxQueue;
    if (ratio > 0.8) return theme.palette.error.main;
    if (ratio > 0.6) return theme.palette.warning.main;
    if (ratio > 0.4) return '#F9A825';
    if (ratio > 0.2) return theme.palette.success.light;
    return alpha(theme.palette.success.main, 0.3);
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 0.5 }}>
      {data?.map((d) => {
        const inFilter = d.inFilter !== false;
        const ratio = d.queue / maxQueue;
        return (
          <Box
            key={d.hour}
            sx={{
              bgcolor: getColor(d.queue, inFilter),
              borderRadius: 1,
              p: 0.5,
              textAlign: 'center',
              minHeight: 48,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              opacity: inFilter ? 1 : 0.45,
            }}
            title={`${d.hour}: Queue ${d.queue}`}
          >
            <Typography variant="caption" sx={{ fontSize: '0.6rem', color: inFilter && ratio > 0.4 ? '#fff' : 'text.primary' }}>
              {d.hour.slice(0, 2)}
            </Typography>
            <Typography variant="caption" fontWeight={700} sx={{ fontSize: '0.65rem', color: inFilter && ratio > 0.4 ? '#fff' : 'text.primary' }}>
              {d.queue}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
