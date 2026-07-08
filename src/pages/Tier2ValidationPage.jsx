import { useOutletContext } from 'react-router-dom';
import Grid from '../components/common/Grid';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import PageTransition from '../components/common/PageTransition';
import { useDashboardBreadcrumbs } from '../hooks/useDashboardBreadcrumbs';
import GlassCard from '../components/common/GlassCard';
import KPICard from '../components/common/KPICard';
import VideocamIcon from '@mui/icons-material/Videocam';

export default function Tier2ValidationPage() {
  const { data } = useOutletContext();
  const { tier2 } = data;

  const breadcrumbs = useDashboardBreadcrumbs('Tier-2 Validation');

  return (
    <PageTransition title="Tier-2 Validation" breadcrumbs={breadcrumbs}>
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={6} sm={3}><KPICard label="Total Detected" value={tier2.summary.totalDetected} icon={<VideocamIcon />} /></Grid>
        <Grid item xs={6} sm={3}><KPICard label="Avg Confidence" value={tier2.summary.avgConfidence} suffix="%" decimals={1} color="#2E7D32" /></Grid>
        <Grid item xs={6} sm={3}><KPICard label="Avg Queue" value={tier2.summary.avgQueue} color="#E65100" /></Grid>
        <Grid item xs={6} sm={3}><KPICard label="Avg Waiting" value={tier2.summary.avgWaitingTime} suffix=" min" decimals={1} color="#C62828" /></Grid>
      </Grid>

      <Chip label={tier2.validationStatus} color={tier2.validationStatus.includes('Congestion') ? 'error' : 'success'} sx={{ mb: 2 }} />

      <Grid container spacing={2}>
        <Grid item xs={12} md={5}>
          <GlassCard title="CCTV Feed Snapshots">
            <Grid container spacing={1}>
              {tier2.images.map((img) => (
                <Grid item xs={6} key={img.id}>
                  <Box sx={{
                    height: 120, borderRadius: 2, bgcolor: 'action.hover',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid', borderColor: 'divider',
                  }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <VideocamIcon sx={{ fontSize: 32, color: 'text.secondary' }} />
                      <Typography variant="caption" display="block">{img.label}</Typography>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </GlassCard>
        </Grid>
        <Grid item xs={12} md={7}>
          <GlassCard title="Vehicle Detection Table">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Cars</TableCell>
                  <TableCell align="right">Bikes</TableCell>
                  <TableCell align="right">Trucks</TableCell>
                  <TableCell align="right">Bus</TableCell>
                  <TableCell align="right">Queue</TableCell>
                  <TableCell align="right">Wait</TableCell>
                  <TableCell align="right">Conf.</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tier2.detections.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell>{d.id}</TableCell>
                    <TableCell>{d.vehicleType}</TableCell>
                    <TableCell align="right">{d.detectedCars}</TableCell>
                    <TableCell align="right">{d.detectedBikes}</TableCell>
                    <TableCell align="right">{d.detectedTrucks}</TableCell>
                    <TableCell align="right">{d.detectedBus}</TableCell>
                    <TableCell align="right">{d.queue}</TableCell>
                    <TableCell align="right">{d.waitingTime}</TableCell>
                    <TableCell align="right">{d.confidence}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </GlassCard>
        </Grid>
      </Grid>
    </PageTransition>
  );
}
