import RCCountUp from 'react-countup';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { useTheme, alpha } from '@mui/material/styles';

const CountUp = RCCountUp.default ?? RCCountUp;

export default function KPICard({ label, value, suffix = '', prefix = '', decimals = 0, icon, color, subtitle }) {
  const theme = useTheme();
  const cardColor = color || theme.palette.primary.main;

  return (
    <Card sx={{ height: '100%', borderLeft: `4px solid ${cardColor}` }}>
      <CardContent sx={{ py: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {label}
            </Typography>
            <Typography variant="h5" fontWeight={700} sx={{ color: cardColor }} component="div">
              {prefix}
              <CountUp end={value || 0} decimals={decimals} duration={1.5} separator="," preserveValue />
              {suffix}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
            )}
          </Box>
          {icon && (
            <Box sx={{
              p: 1, borderRadius: 2,
              bgcolor: alpha(cardColor, 0.1),
              color: cardColor,
              display: 'flex',
            }}>
              {icon}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
