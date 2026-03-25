import { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

const LABS_STATIC = [
  { id: 'cc1', name: 'CC1', full_name: 'Computer Centre 1', floor: 'Ground Floor', total_seats: 64 },
  { id: 'cts', name: 'CTS', full_name: 'Cisco Training Suite', floor: 'First Floor', total_seats: 60 },
  { id: 'cc2', name: 'CC2', full_name: 'Computer Centre 2', floor: 'Second Floor', total_seats: 88 },
];

export function useRealTime() {
  const [connected, setConnected] = useState(false);
  const [labs, setLabs] = useState(LABS_STATIC.map(l => ({ ...l, occupied: 0, utilization_pct: 0 })));
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [machines, setMachines] = useState({});
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  const fetchData = useCallback(async () => {
    try {
      const [labsRes, overviewRes] = await Promise.all([
        axios.get(`${API_BASE}/labs`),
        axios.get(`${API_BASE}/analytics/overview`)
      ]);
      
      setLabs(labsRes.data);
      setStats(overviewRes.data);
      setEvents(overviewRes.data.recent_events || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching initial data:", err);
      setError("Failed to connect to backend");
    }
  }, []);

  const fetchLabMachines = useCallback(async (labId) => {
    try {
      const res = await axios.get(`${API_BASE}/labs/${labId}/machines`);
      setMachines(prev => ({ ...prev, [labId]: res.data }));
    } catch (err) {
      console.error(`Error fetching machines for ${labId}:`, err);
    }
  }, []);

  useEffect(() => {
    fetchData();
    
    // Initial fetch for all lab machines
    LABS_STATIC.forEach(lab => fetchLabMachines(lab.id));

    const socket = io(SOCKET_URL, {
      reconnectionAttempts: 5,
      timeout: 5000
    });
    socketRef.current = socket;
    
    socket.on('connect', () => {
      setConnected(true);
      console.log('✅ WebSocket Connected');
    });

    socket.on('disconnect', () => {
      setConnected(false);
      console.log('❌ WebSocket Disconnected');
    });

    socket.on('connect_error', (err) => {
      console.error('WebSocket connection error:', err);
      setConnected(false);
    });

    socket.on('machine_update', (updatedMachine) => {
      setMachines(prev => {
        const labId = updatedMachine.lab_id;
        if (!prev[labId]) return prev;
        return {
          ...prev,
          [labId]: prev[labId].map(m => m.id === updatedMachine.id ? updatedMachine : m)
        };
      });
      fetchData();
    });

    socket.on('new_event', (event) => {
      setEvents(prev => [event, ...prev].slice(0, 50));
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchData, fetchLabMachines]);

  return {
    connected,
    labs,
    events,
    stats,
    machines,
    error,
    refresh: fetchData,
    fetchLabMachines
  };
}

export { LABS_STATIC };
