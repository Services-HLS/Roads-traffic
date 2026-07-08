import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import { getAllJunctions } from '../../services/dataLoader';

const junctions = getAllJunctions();

export default function JunctionSelector({ value, onChange, compact = false }) {
  return (
    <TextField
      select
      size="small"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      label={compact ? undefined : 'Select Junction'}
      variant="outlined"
      sx={{
        minWidth: { xs: 140, sm: 180, md: 240 },
        maxWidth: { xs: 160, sm: 220, md: 280 },
        '& .MuiOutlinedInput-root': {
          color: 'inherit',
          bgcolor: 'rgba(255,255,255,0.1)',
          '& fieldset': { borderColor: 'rgba(255,255,255,0.35)' },
          '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.55)' },
          '&.Mui-focused fieldset': { borderColor: 'secondary.main' },
        },
        '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
        '& .MuiSvgIcon-root': { color: 'rgba(255,255,255,0.85)' },
      }}
    >
      {junctions.map((j) => (
        <MenuItem key={j.id} value={j.id}>
          {j.name}
        </MenuItem>
      ))}
    </TextField>
  );
}
