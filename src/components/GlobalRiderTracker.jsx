import { useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { SocketContext } from '../context/SocketContext';
import axios from 'axios';

const GlobalRiderTracker = () => {
  const { userData, backendUrl, isLoggedin } = useContext(AppContext);
  const { socket, isConnected } = useContext(SocketContext);

  useEffect(() => {
    let watchId;
    let activeTasks = [];

    const fetchAndTrack = async () => {
      if (isLoggedin && userData?.role === 'foodRider' && socket && isConnected) {
        try {
          // Fetch active tasks for this rider
          const { data } = await axios.get(`${backendUrl}/api/request`);
          if (data.success && data.data) {
            activeTasks = data.data.filter(t => t.status === 'accepted' || t.status === 'on the way');
            
            if (activeTasks.length > 0 && navigator.geolocation) {
              console.log(`[GlobalTracker] Starting tracking for ${activeTasks.length} tasks`);
              
              watchId = navigator.geolocation.watchPosition(
                (position) => {
                  const { latitude, longitude } = position.coords;
                  activeTasks.forEach(task => {
                    socket.emit("update_location", {
                      requestId: task._id,
                      location: { latitude, longitude }
                    });
                  });
                },
                (error) => console.error("[GlobalTracker] Geolocation error:", error),
                { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
              );
            }
          }
        } catch (err) {
          console.error("[GlobalTracker] Error fetching tasks:", err);
        }
      }
    };

    fetchAndTrack();

    return () => {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isLoggedin, userData, socket, isConnected, backendUrl]);

  return null; // This component doesn't render anything
};

export default GlobalRiderTracker;
