// utils/directions.js
import GOOGLE_MAPS_APIKEY from '@env'

export const getDirections = async (start: any, end: any) => {
  try {
    const apiKey = GOOGLE_MAPS_APIKEY;
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${start.latitude},${start.longitude}&destination=${end.latitude},${end.longitude}&key=${apiKey}&mode=driving`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.routes.length > 0) {
      const points = data.routes[0].overview_polyline.points;
      const legs = data.routes[0].legs[0];
      return {
        polylinePoints: points,
        distance: legs.distance,
        duration: legs.duration,
        steps: legs.steps,
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching directions:', error);
    return null;
  }
};
