import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router-dom';

export default function PageTransition({ children, title, breadcrumbs = [] }) {
  return (
    <Box>
      {breadcrumbs.length > 0 && (
        <Breadcrumbs sx={{ mb: 2 }}>
          {breadcrumbs.map((crumb, i) =>
            crumb.path ? (
              <Link key={i} component={RouterLink} to={crumb.path} underline="hover" color="inherit">
                {crumb.label}
              </Link>
            ) : (
              <Typography key={i} color="text.primary">{crumb.label}</Typography>
            )
          )}
        </Breadcrumbs>
      )}
      {title && (
        <Typography variant="h5" fontWeight={700} gutterBottom>
          {title}
        </Typography>
      )}
      {children}
    </Box>
  );
}
