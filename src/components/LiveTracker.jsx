import React, { useEffect, useState, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet with React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import markerRetina from 'leaflet/dist/images/marker-icon-2x.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconRetinaUrl: markerRetina,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    tooltipAnchor: [16, -28],
    shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom icons
const branchIcon = L.divIcon({
  html: `<div style="background-color: #0f172a; padding: 8px; border-radius: 50%; border: 2px solid white; display: flex; align-items: center; justify-content: center;"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg></div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

const donorIcon = L.divIcon({
  html: `<div style="background-color: #FF8C00; padding: 8px; border-radius: 50%; border: 2px solid white; display: flex; align-items: center; justify-content: center;"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

const riderIcon = L.divIcon({
  html: `<div style="background-color: white; padding: 8px; border-radius: 50%; border: 2px solid #FF8C00; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF8C00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg></div>`,
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 18]
});

const ChangeView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 14);
  }, [center]);
  return null;
};

const LiveTracker = ({ branchLocation, donorLocation, status, realRiderPos }) => {
  // Mock coordinates if none provided (Rawalpindi/Islamabad area)
  const defaultBranch = [33.6844, 73.0479]; // Islamabad
  const defaultDonor = [33.6425, 73.0782]; // Nearby Islamabad

  const branchCoords = useMemo(() => {
    return branchLocation?.latitude && branchLocation?.longitude 
      ? [branchLocation.latitude, branchLocation.longitude] 
      : defaultBranch;
  }, [branchLocation?.latitude, branchLocation?.longitude]);
    
  const donorCoords = useMemo(() => {
    return donorLocation?.latitude && donorLocation?.longitude
      ? [donorLocation.latitude, donorLocation.longitude]
      : defaultDonor;
  }, [donorLocation?.latitude, donorLocation?.longitude]);

  const [riderPos, setRiderPos] = useState(branchCoords);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (status === 'accepted') {
      // Simulate movement
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 1) return 0;
          return prev + 0.01;
        });
      }, 500);

      return () => clearInterval(interval);
    }
  }, [status]);

  useEffect(() => {
    if (realRiderPos) {
      setRiderPos(realRiderPos);
    } else {
      // Linear interpolation for simulation if real location is not available
      const newLat = branchCoords[0] + (donorCoords[0] - branchCoords[0]) * progress;
      const newLng = branchCoords[1] + (donorCoords[1] - branchCoords[1]) * progress;
      setRiderPos([newLat, newLng]);
    }
  }, [progress, branchCoords, donorCoords, realRiderPos ? JSON.stringify(realRiderPos) : null]);

  return (
    <div className="h-full w-full rounded-xl overflow-hidden border border-slate-200">
      <MapContainer 
        center={branchCoords} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ChangeView center={riderPos} />
        
        <Marker position={branchCoords} icon={branchIcon}>
          <Popup>Branch Location</Popup>
        </Marker>
        
        <Marker position={donorCoords} icon={donorIcon}>
          <Popup>Donor Location</Popup>
        </Marker>
        
        <Marker position={riderPos} icon={riderIcon}>
          <Popup>Rider is en route</Popup>
        </Marker>

        <Polyline 
          positions={[branchCoords, donorCoords]} 
          color="#FF8C00" 
          dashArray="10, 10" 
          weight={2}
          opacity={0.5}
        />
      </MapContainer>
    </div>
  );
};

export default LiveTracker;
