import { BASE_URL } from '@/env';
import axios from 'axios';
// import { useAuth } from '../context/AuthContext';
import * as SecureStore from 'expo-secure-store';


export const getOngoingRide = async () => {
  const token = await SecureStore.getItemAsync("token");
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  console.log("Fetching ongoing ride with token:", token);
  const response = await axios.get(`${BASE_URL}/ride/passenger/ongoing`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  console.log("Ongoing Ride Response:", response.data);
  
  return response;
};

export const createRide = async (rideData: {
  pickup: { lat: number; lng: number; address: string };
  destination: { lat: number; lng: number; address: string };
  rideType: string;
}) => {
  const token = await SecureStore.getItemAsync("token");
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await axios.post(`${BASE_URL}/api/rides`, rideData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  
  return response.data;
};

export const cancelRide = async (rideId: string) => {
  const token = await SecureStore.getItemAsync("token");
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  console.log(`${BASE_URL}/ride/${rideId}/cancel`)

  const response = await axios.put(`${BASE_URL}/ride/${rideId}/cancel`, {}, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  console.log(response.data)

  
  return response.data;
};

export const getRideHistory = async () => {
  const token = await SecureStore.getItemAsync("token");
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await axios.get(`${BASE_URL}/api/rides/passenger/history`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  
  return response.data.rides;
};

export const getRideDetails = async (rideId: string) => {
  const token = await SecureStore.getItemAsync("token");
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await axios.get(`${BASE_URL}/api/rides/${rideId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  
  return response.data.ride;
};

// Driver-specific ride functions
export const getAvailableRides = async () => {
  const token = await SecureStore.getItemAsync("token");
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await axios.get(`${BASE_URL}/api/ride/available`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  
  return response.data.rides;
};

export const acceptRide = async (rideId: string) => {
  const token = await SecureStore.getItemAsync("token");
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await axios.put(`/api/rides/${rideId}/accept`, {}, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  
  return response.data;
};

export const startRide = async (rideId: string) => {
  const token = await SecureStore.getItemAsync("token");
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await axios.put(`/api/rides/${rideId}/start`, {}, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  
  return response.data;
};

export const completeRide = async (rideId: string) => {
  const token = await SecureStore.getItemAsync("token");
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await axios.put(`/api/rides/${rideId}/complete`, {}, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  
  return response.data;
};

export const updateDriverLocation = async (location: { lat: number; lng: number }) => {
  const token = await SecureStore.getItemAsync("token");
  
  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await axios.put('/api/rides/driver/location', location, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  
  return response.data;
};