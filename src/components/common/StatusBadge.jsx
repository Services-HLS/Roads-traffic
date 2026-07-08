import Chip from '@mui/material/Chip';
import { TRAFFIC_STATUS } from '../../constants';

export default function StatusBadge({ status, size = 'medium' }) {
  const config = TRAFFIC_STATUS[status] || TRAFFIC_STATUS.Normal;
  return (
    <Chip
      label={status || config.label}
      size={size}
      sx={{
        bgcolor: config.color,
        color: '#fff',
        fontWeight: 700,
        fontSize: size === 'small' ? '0.75rem' : '0.875rem',
      }}
    />
  );
}
