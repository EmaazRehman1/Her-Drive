// hooks/useRideBooking.ts
import { useState } from 'react';

type RideType = 'standard' | 'premium' | 'xl';

export const useRideBooking = () => {
  const [selectedRideType, setSelectedRideType] = useState<RideType | null>(
    null
  );
  const [pickupLocation, setPickupLocation] =
    useState<string>('Current Location');
  const [destination, setDestination] = useState<string>('');
  const [estimatedTime, setEstimatedTime] = useState<number>(0);
  const [estimatedPrice, setEstimatedPrice] = useState<number>(0);

  // Mock fare estimation based on ride type
  const estimateFare = (
    rideType: RideType,
    distance: number,
    duration: number
  ) => {
    setEstimatedTime(duration);

    const baseFares = {
      standard: 2.5,
      premium: 4.0,
      xl: 5.5,
    };

    const perMileRates = {
      standard: 1.5,
      premium: 2.0,
      xl: 2.5,
    };

    const perMinuteRates = {
      standard: 0.25,
      premium: 0.35,
      xl: 0.45,
    };

    const fare =
      baseFares[rideType] +
      distance * perMileRates[rideType] +
      duration * perMinuteRates[rideType];

    setEstimatedPrice(fare);
    return fare;
  };

  // Mock function to book a ride
  const bookRide = async () => {
    if (!selectedRideType || !destination) {
      throw new Error('Please select a ride type and destination');
    }

    // In a real app, this would call your API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          rideId: `ride_${Math.random().toString(36).substring(7)}`,
          driver: {
            name: 'John Driver',
            rating: 4.9,
            vehicle: {
              make: 'Toyota',
              model: 'Camry',
              color: 'White',
              licensePlate: 'ABC123',
            },
          },
          estimatedArrival: '3 minutes',
          price: estimatedPrice.toFixed(2),
        });
      }, 1500);
    });
  };

  // Mock function to cancel a ride
  const cancelRide = async (rideId: string) => {
    // In a real app, this would call your API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true });
      }, 1000);
    });
  };

  // Mock function to get ride history
  const getRideHistory = async () => {
    // In a real app, this would call your API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: '1',
            date: '2023-05-15',
            pickup: '123 Main St',
            destination: '456 Elm St',
            fare: 18.5,
            rideType: 'standard',
          },
          {
            id: '2',
            date: '2023-05-10',
            pickup: '789 Oak Ave',
            destination: '321 Pine Blvd',
            fare: 24.75,
            rideType: 'premium',
          },
        ]);
      }, 1000);
    });
  };

  return {
    selectedRideType,
    setSelectedRideType,
    pickupLocation,
    setPickupLocation,
    destination,
    setDestination,
    estimatedTime,
    estimatedPrice,
    estimateFare,
    bookRide,
    cancelRide,
    getRideHistory,
  };
};
