import { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, PanResponder, Animated, StyleSheet } from 'react-native';

const PRICE_STEP = 5;
const MIN_PRICE = 50;
const MAX_PRICE = 500;

const FareSlider = ({ baseFare, onConfirm, onPriceChange }:{baseFare:any,onConfirm:(arg:any)=>void,onPriceChange:(arg:any)=>void}) => {
  const [price, setPrice] = useState(baseFare);
  const sliderWidth = useRef(300).current;
  const stepWidth = sliderWidth / ((MAX_PRICE - MIN_PRICE) / PRICE_STEP);
  const pan = useRef(new Animated.Value((baseFare - MIN_PRICE) / PRICE_STEP * stepWidth)).current;

  const calculatePriceFromPosition = (position:any) => {
    const steps = Math.round(position / stepWidth);
    return Math.min(MAX_PRICE, Math.max(MIN_PRICE, MIN_PRICE + (steps * PRICE_STEP)));
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      const newPosition = Math.max(0, Math.min(sliderWidth, gestureState.dx + ((price - MIN_PRICE) / PRICE_STEP * stepWidth)));
      const newPrice = calculatePriceFromPosition(newPosition);
      setPrice(newPrice);
      onPriceChange(newPrice);
      Animated.event([null, { dx: pan }], { useNativeDriver: false })(_, { dx: newPosition });
    },
    onPanResponderRelease: () => {
      // Snap to nearest step
      const snappedPrice = Math.round(price / PRICE_STEP) * PRICE_STEP;
      setPrice(snappedPrice);
      onPriceChange(snappedPrice);
      pan.setValue((snappedPrice - MIN_PRICE) / PRICE_STEP * stepWidth);
    },
  });

  return (
    <View style={styles.sliderContainer}>
      <Text style={styles.priceText}>Rs {price}</Text>
      
      <View style={[styles.sliderTrack, { width: sliderWidth }]} {...panResponder.panHandlers}>
        <Animated.View 
          style={[
            styles.sliderThumb, 
            { 
              transform: [{ translateX: pan }],
              left: -10, // Half of thumb width to center it
            }
          ]} 
        />
        <View style={styles.sliderFill} />
      </View>

      <View style={styles.priceRange}>
        <Text style={styles.rangeText}>Rs {MIN_PRICE}</Text>
        <Text style={styles.rangeText}>Rs {MAX_PRICE}</Text>
      </View>

      <TouchableOpacity style={styles.confirmButton} onPress={() => onConfirm(price)}>
        <Text style={styles.confirmButtonText}>Confirm Rs {price}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  sliderContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  priceText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00A86B',
    marginBottom: 15,
  },
  sliderTrack: {
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    position: 'relative',
  },
  sliderFill: {
    position: 'absolute',
    height: '100%',
    backgroundColor: '#00A86B',
    borderRadius: 2,
    left: 0,
    right: 0,
  },
  sliderThumb: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#00A86B',
    top: -8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  priceRange: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 8,
  },
  rangeText: {
    fontSize: 14,
    color: '#666',
  },
  confirmButton: {
    backgroundColor: '#00A86B',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginTop: 20,
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});


export default FareSlider;