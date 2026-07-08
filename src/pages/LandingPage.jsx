import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Alert from '@mui/material/Alert';
import Grid from '../components/common/Grid';
import CircularProgress from '@mui/material/LinearProgress';
import { motion } from 'framer-motion';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { findJunctionByCoordinates } from '../services/dataLoader';
import { JUNCTION_QUICK_LINKS, LOADING_DURATION_MS } from '../constants';

export default function LandingPage() {
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.fromAnalysis) {
      setLat('');
      setLng('');
      setError('');
      setLoading(false);
      navigate('/', { replace: true, state: {} });
    }
  }, [location.state, navigate]);

  const analyze = (latitude, longitude) => {
    setError('');
    const junction = findJunctionByCoordinates(latitude, longitude);
    if (!junction) {
      setError('No Analysis Available for the entered coordinates. Please use one of the supported junctions below.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      navigate(`/analysis/${junction.id}`, {
        state: { lat: parseFloat(latitude), lng: parseFloat(longitude) },
      });
    }, LOADING_DURATION_MS);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!lat || !lng) {
      setError('Please enter both latitude and longitude.');
      return;
    }
    analyze(lat, lng);
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0D2240 0%, #1B3A6B 50%, #2E5A9B 100%)',
      display: 'flex',
      flexDirection: 'column',
      color: '#FFFFFF',
    }}>
      <Box sx={{ py: 2, px: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{
          width: 48, height: 48, borderRadius: '50%', bgcolor: '#C4A035',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, color: '#fff', fontSize: '1rem',
        }}>
          AP
        </Box>
        <Typography variant="h6" fontWeight={700} sx={{ color: '#FFFFFF' }}>
          Government of Andhra Pradesh
        </Typography>
      </Box>

      <Container maxWidth="md" sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', py: 4 }}>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Typography
            variant="h3"
            fontWeight={700}
            sx={{ textAlign: 'center', color: '#FFFFFF', mb: 1 }}
          >
            Smart Urban Infrastructure Planning
          </Typography>
          <Typography
            variant="h6"
            sx={{ textAlign: 'center', mb: 4, color: 'rgba(255,255,255,0.92)', fontWeight: 400 }}
          >
            AI Powered Traffic Intelligence Dashboard
          </Typography>

          <Card sx={{
            maxWidth: 520,
            mx: 'auto',
            bgcolor: '#FFFFFF',
            color: '#1B3A6B',
            boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
          }}>
            <CardContent sx={{ p: 4 }}>
              {loading ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <CircularProgress sx={{ mb: 2 }} />
                  <Typography sx={{ color: '#1B3A6B', fontWeight: 600 }}>
                    Analyzing junction traffic data...
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#5A6A7E' }}>
                    Loading intelligence engine
                  </Typography>
                </Box>
              ) : (
                <Box component="form" onSubmit={handleSubmit}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                    <LocationOnIcon sx={{ color: '#1B3A6B' }} />
                    <Typography variant="h6" fontWeight={600} sx={{ color: '#1B3A6B' }}>
                      Analyze Junction
                    </Typography>
                  </Box>
                  <TextField
                    fullWidth
                    label="Latitude"
                    type="number"
                    slotProps={{ htmlInput: { step: '0.0001' } }}
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    label="Longitude"
                    type="number"
                    slotProps={{ htmlInput: { step: '0.0001' } }}
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    sx={{ mb: 2 }}
                  />
                  {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    type="submit"
                    startIcon={<SearchIcon />}
                    sx={{ py: 1.5, bgcolor: '#1B3A6B', '&:hover': { bgcolor: '#0D2240' } }}
                  >
                    Analyze Junction
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>

          {!loading && (
            <Box sx={{ mt: 4, textAlign: 'center' }}>
              <Typography
                variant="subtitle1"
                fontWeight={600}
                sx={{ color: '#FFFFFF', mb: 2 }}
              >
                Supported Junctions
              </Typography>
              <Grid container spacing={1} justifyContent="center">
                {JUNCTION_QUICK_LINKS.map((j) => (
                  <Grid item key={j.name}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => analyze(j.lat, j.lng)}
                      sx={{
                        color: '#FFFFFF',
                        borderColor: 'rgba(255,255,255,0.65)',
                        fontWeight: 500,
                        '&:hover': {
                          borderColor: '#C4A035',
                          bgcolor: 'rgba(196,160,53,0.2)',
                          color: '#FFFFFF',
                        },
                      }}
                    >
                      {j.name}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </motion.div>
      </Container>

      <Typography
        variant="body2"
        sx={{ textAlign: 'center', py: 2, color: 'rgba(255,255,255,0.75)' }}
      >
        © 2026 Government of Andhra Pradesh — Smart Urban Infrastructure Planning System
      </Typography>
    </Box>
  );
}
