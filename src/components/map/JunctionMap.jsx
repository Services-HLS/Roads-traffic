import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Circle, Polyline, Marker, Popup, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import 'leaflet/dist/leaflet.css';

const cameraIcon = new L.DivIcon({
  html: '<div style="background:#1B3A6B;width:12px;height:12px;border-radius:50%;border:2px solid #C4A035;"></div>',
  className: '',
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

const placeIcon = new L.DivIcon({
  html: '<div style="background:#2E7D32;width:10px;height:10px;border-radius:2px;border:1px solid white;"></div>',
  className: '',
  iconSize: [10, 10],
  iconAnchor: [5, 5],
});

const junctionIcon = new L.DivIcon({
  html: '<div style="background:#C62828;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>',
  className: '',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export default function JunctionMap({ roadGeometry, cameras, nearbyPlaces, junction }) {
  const center = [junction.latitude, junction.longitude];
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return <Box sx={{ height: 400, bgcolor: 'action.hover', borderRadius: 2 }} />;

  const allPlaces = nearbyPlaces
    ? Object.entries(nearbyPlaces).flatMap(([cat, items]) =>
        items.map((p) => ({ ...p, category: cat }))
      )
    : [];

  return (
    <Box sx={{ height: { xs: 300, md: 450 }, borderRadius: 2, overflow: 'hidden', '& .leaflet-container': { height: '100%', width: '100%' } }}>
      <MapContainer center={center} zoom={16} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={center} icon={junctionIcon}>
          <Popup>
            <Typography variant="subtitle2">{junction.name}</Typography>
          </Popup>
        </Marker>
        <Circle center={center} radius={roadGeometry?.radiusMeters || 300} pathOptions={{ color: '#1B3A6B', fillColor: '#1B3A6B', fillOpacity: 0.08, weight: 2 }} />
        {roadGeometry?.arms?.map((arm, i) => (
          <Polyline key={`arm-${i}`} positions={arm.coordinates} pathOptions={{ color: '#C62828', weight: 4, opacity: 0.8 }}>
            <Tooltip permanent direction="center">{arm.direction}</Tooltip>
          </Polyline>
        ))}
        {roadGeometry?.nearbyRoads?.map((road, i) => (
          <Polyline key={`near-${i}`} positions={road.coordinates} pathOptions={{ color: '#0277BD', weight: 2, opacity: 0.5, dashArray: '5 5' }} />
        ))}
        {cameras?.cameras?.slice(0, 20).map((cam) => (
          <Marker key={cam.id} position={[cam.latitude, cam.longitude]} icon={cameraIcon}>
            <Popup>{cam.name} — {cam.status}</Popup>
          </Marker>
        ))}
        {allPlaces.slice(0, 15).map((place, i) => (
          <Marker key={`place-${i}`} position={[place.latitude, place.longitude]} icon={placeIcon}>
            <Popup>{place.name} ({place.category})</Popup>
          </Marker>
        ))}
      </MapContainer>
    </Box>
  );
}
