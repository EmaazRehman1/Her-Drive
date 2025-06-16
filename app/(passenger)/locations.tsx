import { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity,
  TextInput,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { 
  MapPin, 
  Home, 
  Briefcase, 
  Heart, 
  Plus, 
  X, 
  Search,
  Edit2
} from 'lucide-react-native';
import { SavedLocationItem } from '@/components/passenger/SavedLocationItem';

// Sample saved locations data
const savedLocationsData = [
  {
    id: '1',
    name: 'Home',
    address: '123 Residential Avenue, San Francisco, CA',
    type: 'home',
  },
  {
    id: '2',
    name: 'Work',
    address: '456 Business Street, Financial District, San Francisco, CA',
    type: 'work',
  },
  {
    id: '3',
    name: 'Gym',
    address: '789 Fitness Road, San Francisco, CA',
    type: 'favorite',
  },
  {
    id: '4',
    name: 'Mom\'s House',
    address: '321 Family Lane, Oakland, CA',
    type: 'favorite',
  },
];

export default function SavedLocationsScreen() {
  const [locations, setLocations] = useState(savedLocationsData);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
  const [locationType, setLocationType] = useState('favorite');
  
  const handleAddLocation = () => {
    setEditingLocation(null);
    setLocationName('');
    setLocationAddress('');
    setLocationType('favorite');
    setModalVisible(true);
  };
  
  const handleEditLocation = (location) => {
    setEditingLocation(location);
    setLocationName(location.name);
    setLocationAddress(location.address);
    setLocationType(location.type);
    setModalVisible(true);
  };
  
  const handleDeleteLocation = (id) => {
    setLocations(locations.filter(location => location.id !== id));
  };
  
  const handleSaveLocation = () => {
    if (!locationName || !locationAddress) return;
    
    if (editingLocation) {
      // Update existing location
      setLocations(locations.map(location => 
        location.id === editingLocation.id 
          ? {...location, name: locationName, address: locationAddress, type: locationType} 
          : location
      ));
    } else {
      // Add new location
      const newLocation = {
        id: Date.now().toString(),
        name: locationName,
        address: locationAddress,
        type: locationType,
      };
      setLocations([...locations, newLocation]);
    }
    
    setModalVisible(false);
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Saved Locations</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddLocation}>
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.searchContainer}>
        <Search size={20} color="#757575" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search saved locations"
        />
      </View>
      
      <FlatList
        data={locations}
        renderItem={({ item }) => (
          <SavedLocationItem
            location={item}
            onEdit={() => handleEditLocation(item)}
            onDelete={() => handleDeleteLocation(item.id)}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No saved locations</Text>
          </View>
        }
      />
      
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingLocation ? 'Edit Location' : 'Add New Location'}
              </Text>
              <TouchableOpacity 
                style={styles.closeButton} 
                onPress={() => setModalVisible(false)}
              >
                <X size={20} color="#212121" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Location Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Home, Work, Gym"
                value={locationName}
                onChangeText={setLocationName}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Address</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter full address"
                value={locationAddress}
                onChangeText={setLocationAddress}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Location Type</Text>
              <View style={styles.locationTypeContainer}>
                <TouchableOpacity 
                  style={[
                    styles.locationTypeButton,
                    locationType === 'home' && styles.locationTypeButtonActive
                  ]}
                  onPress={() => setLocationType('home')}
                >
                  <Home 
                    size={18} 
                    color={locationType === 'home' ? '#FFFFFF' : '#757575'} 
                  />
                  <Text 
                    style={[
                      styles.locationTypeText,
                      locationType === 'home' && styles.locationTypeTextActive
                    ]}
                  >
                    Home
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[
                    styles.locationTypeButton,
                    locationType === 'work' && styles.locationTypeButtonActive
                  ]}
                  onPress={() => setLocationType('work')}
                >
                  <Briefcase 
                    size={18} 
                    color={locationType === 'work' ? '#FFFFFF' : '#757575'} 
                  />
                  <Text 
                    style={[
                      styles.locationTypeText,
                      locationType === 'work' && styles.locationTypeTextActive
                    ]}
                  >
                    Work
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[
                    styles.locationTypeButton,
                    locationType === 'favorite' && styles.locationTypeButtonActive
                  ]}
                  onPress={() => setLocationType('favorite')}
                >
                  <Heart 
                    size={18} 
                    color={locationType === 'favorite' ? '#FFFFFF' : '#757575'} 
                  />
                  <Text 
                    style={[
                      styles.locationTypeText,
                      locationType === 'favorite' && styles.locationTypeTextActive
                    ]}
                  >
                    Favorite
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSaveLocation}
            >
              <Text style={styles.saveButtonText}>Save Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#212121',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#147EFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    marginHorizontal: 16,
    marginVertical: 16,
    paddingHorizontal: 16,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#212121',
  },
  listContainer: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#9E9E9E',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    minHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212121',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#757575',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#212121',
  },
  locationTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  locationTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F0F0',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    flex: 1,
    marginHorizontal: 4,
  },
  locationTypeButtonActive: {
    backgroundColor: '#147EFB',
  },
  locationTypeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#757575',
    marginLeft: 8,
  },
  locationTypeTextActive: {
    color: '#FFFFFF',
  },
  saveButton: {
    backgroundColor: '#147EFB',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});