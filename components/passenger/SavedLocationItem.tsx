import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MapPin, Home, Briefcase, Heart, Edit2, Trash2 } from 'lucide-react-native';

interface SavedLocationItemProps {
  location: {
    id: string;
    name: string;
    address: string;
    type: 'home' | 'work' | 'favorite';
  };
  onEdit: () => void;
  onDelete: () => void;
}

export function SavedLocationItem({ location, onEdit, onDelete }: SavedLocationItemProps) {
  const getIcon = () => {
    switch (location.type) {
      case 'home':
        return <Home size={20} color="#147EFB" />;
      case 'work':
        return <Briefcase size={20} color="#FFCC00" />;
      case 'favorite':
        return <Heart size={20} color="#FF3B30" />;
      default:
        return <MapPin size={20} color="#757575" />;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[
          styles.iconContainer,
          location.type === 'home' && styles.homeIcon,
          location.type === 'work' && styles.workIcon,
          location.type === 'favorite' && styles.favoriteIcon,
        ]}>
          {getIcon()}
        </View>
        
        <View style={styles.details}>
          <Text style={styles.name}>{location.name}</Text>
          <Text style={styles.address}>{location.address}</Text>
        </View>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]} 
          onPress={onEdit}
        >
          <Edit2 size={16} color="#147EFB" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]} 
          onPress={onDelete}
        >
          <Trash2 size={16} color="#FF3B30" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  homeIcon: {
    backgroundColor: '#E3F2FD',
  },
  workIcon: {
    backgroundColor: '#FFF8E1',
  },
  favoriteIcon: {
    backgroundColor: '#FFF1F0',
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: '#757575',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  editButton: {
    backgroundColor: '#E3F2FD',
  },
  deleteButton: {
    backgroundColor: '#FFF1F0',
  },
});