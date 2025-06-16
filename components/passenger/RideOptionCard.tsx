import { ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface RideOptionCardProps {
  title: string;
  price: string;
  icon: ReactNode;
  isSelected: boolean;
  onSelect: () => void;
  arrivalTime: string;
}

export function RideOptionCard({
  title,
  price,
  icon,
  isSelected,
  onSelect,
  arrivalTime
}: RideOptionCardProps) {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        isSelected && styles.containerSelected
      ]}
      onPress={onSelect}
    >
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          {icon}
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      
      <View style={styles.info}>
        <Text style={styles.price}>{price}</Text>
        <View style={styles.arrivalContainer}>
          <Text style={styles.arrivalTime}>{arrivalTime}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 140,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F8F8F8',
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  containerSelected: {
    borderColor: '#147EFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
  },
  info: {
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 8,
  },
  arrivalContainer: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  arrivalTime: {
    fontSize: 12,
    fontWeight: '500',
    color: '#147EFB',
  },
});