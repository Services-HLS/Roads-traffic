import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

export default function GlassCard({ title, subtitle, icon, action, children, sx = {} }) {
  return (
    <Card sx={{ height: '100%', ...sx }}>
      <CardContent>
        {(title || action) && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {icon}
              <Box>
                {title && <Typography variant="h6" component="h3">{title}</Typography>}
                {subtitle && <Typography variant="body2" color="text.secondary">{subtitle}</Typography>}
              </Box>
            </Box>
            {action}
          </Box>
        )}
        {children}
      </CardContent>
    </Card>
  );
}
