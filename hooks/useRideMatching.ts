import { useState, useEffect } from 'react';
import { useLocation } from './useLocation';

// Dummy data for available drivers and passengers
const DUMMY_DRIVERS = [
  {
    id: '1',
    name: 'John Driver',
    rating: 4.8,
    location: {
      latitude: 37.78825,
      longitude: -122.4324,
    },
    vehicle: {
      model: 'Toyota Camry',
      color: 'Silver',
      plate: 'ABC123',
    },
  },
  {
    id: '2',
    name: 'Sarah Driver',
    rating: 4.9,
    location: {
      latitude: 37.78925,
      longitude: -122.4334,
    },
    vehicle: {
      model: 'Honda Civic',
      color: 'Black',
      plate: 'XYZ789',
    },
  },
];

const DUMMY_PASSENGERS = [
  {
    id: '1',
    name: 'Alice Passenger',
    rating: 4.7,
    location: {
      latitude: 37.78725,
      longitude: -122.4314,
    },
    destination: {
      latitude: 37.79925,
      longitude: -122.4434,
    },
  },
  {
    id: '2',
    name: 'Bob Passenger',
    rating: 4.6,
    location: {
      latitude: 37.78625,
      longitude: -122.4304,
    },
    destination: {
      latitude: 37.79825,
      longitude: -122.4424,
    },
  },
];

export function useRideMatching() {
  const { location } = useLocation();
  const [nearbyDrivers, setNearbyDrivers] = useState(DUMMY_DRIVERS);
  const [nearbyPassengers, setNearbyPassengers] = useState(DUMMY_PASSENGERS);

  useEffect(() => {
    if (location) {
      // In a real app, this would filter based on actual distance calculations
      // For now, we're just returning all dummy data
      setNearbyDrivers(DUMMY_DRIVERS);
      setNearbyPassengers(DUMMY_PASSENGERS);
    }
  }, [location]);

  return {
    nearbyDrivers,
    nearbyPassengers,
  };
}