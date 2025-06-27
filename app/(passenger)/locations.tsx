import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { 
  Home, 
  Briefcase, 
  Heart, 
  Plus, 
  X, 
  Search,
  MapPin
} from 'lucide-react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { SavedLocationItem } from '@/components/passenger/SavedLocationItem';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '@/env';
import { set } from 'date-fns';

interface SavedLocation {
  _id: string;
  title: string;
  address: string;
  location: {
    type: string;
    coordinates: [number, number]; // [longitude, latitude]
  };
  type?: 'home' | 'work' | 'favorite';
}

export default function SavedLocationsScreen() {
  const [locations, setLocations] = useState<SavedLocation[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingLocation, setEditingLocation] = useState<SavedLocation | null>(null);
  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [locationType, setLocationType] = useState<'home' | 'work' | 'favorite'>('favorite');
  const [isLoading, setIsLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [region, setRegion] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [selectedLocation, setSelectedLocation] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
  });

  const getAuthHeader = async () => {
    const token = await SecureStore.getItemAsync('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  };

  const getCurrentLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Location permission is required to select locations');
      return;
    }

    let location = await Location.getCurrentPositionAsync({});
    setRegion({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    });
    setSelectedLocation({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });
    
    const addressResult = await Location.reverseGeocodeAsync({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });
    
    if (addressResult.length > 0) {
      const formattedAddress = `${addressResult[0].name || ''} ${addressResult[0].street || ''}, ${addressResult[0].city || ''}, ${addressResult[0].region || ''}, ${addressResult[0].postalCode || ''}, ${addressResult[0].country || ''}`;
      setAddress(formattedAddress);
    }
  };

  const fetchLocations = async () => {
    try {
      setIsLoading(true);
      const headers = await getAuthHeader();
      const response = await fetch(`${BASE_URL}/locations`, {
        method: 'GET',
        headers,
      });
     
      if (!response.ok) {
        throw new Error('Failed to fetch saved locations');
      }
      const responseData = await response.json();
      console.log('Fetched locations:', responseData.Data);
      setLocations(responseData.Data);
    } catch (error) {
      console.error('Error fetching locations:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    fetchLocations();
    getCurrentLocation();
  }, []);

  const handleAddLocation = () => {
    setEditingLocation(null);
    setTitle('');
    setAddress('');
    setLocationType('favorite');
    setShowMap(false);
    setModalVisible(true);
  };
  
  const handleEditLocation = (location: SavedLocation) => {
    setEditingLocation(location);
    setTitle(location.title);
    setAddress(location.address);
    setLocationType(location.type || 'favorite');
    setSelectedLocation({
      latitude: location.location.coordinates[1],
      longitude: location.location.coordinates[0],
    });
    setRegion({
      latitude: location.location.coordinates[1],
      longitude: location.location.coordinates[0],
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    });
    setShowMap(false);
    setModalVisible(true);
  };
  
  const handleDeleteLocation = async (id: string) => {
    try {
      setIsLoading(true);
      const headers = await getAuthHeader();
      const response = await fetch(`${BASE_URL}/locations/${id}`, {
        method: 'DELETE',
        headers,
      });

      if (!response.ok) {
        throw new Error('Failed to delete location');
      }

      Alert.alert('Success', 'Location deleted successfully');
      fetchLocations(); 
    } catch (error) {
      Alert.alert('Error', 'Failed to delete location');
      console.error('Error deleting location:', error);
    }finally{
      setIsLoading(false);
    }
  };
  
  const handleSaveLocation = async () => {

    if (!title || !address) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    
    try {
      setIsLoading(true);
      const locationData = {
        title,
        address,
        longitude: selectedLocation.longitude,
        latitude: selectedLocation.latitude,
      };
      
      const headers = await getAuthHeader();
      
      if (editingLocation) {
        // Update existing location
        const response = await fetch(`${BASE_URL}/locations/${editingLocation._id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(locationData),
        });

        if (!response.ok) {
          throw new Error('Failed to update location');
        }

        Alert.alert('Success', 'Location updated successfully');
      } else {
        // Add new location with type
        const response = await fetch(`${BASE_URL}/locations`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            ...locationData,
            type: locationType
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to save location');
        }

        Alert.alert('Success', 'Location saved successfully');
      }
      
      setModalVisible(false);
      fetchLocations(); 
    } catch (error) {
      Alert.alert('Error', editingLocation ? 'Failed to update location' : 'Failed to save location');
      console.error('Error saving location:', error);
    }finally{
      setIsLoading(false);
    }
  };

  const handleMapPress = async (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setSelectedLocation({ latitude, longitude });
    
    const addressResult = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (addressResult.length > 0) {
      const formattedAddress = `${addressResult[0].name || ''} ${addressResult[0].street || ''}, ${addressResult[0].city || ''}, ${addressResult[0].region || ''}, ${addressResult[0].postalCode || ''}, ${addressResult[0].country || ''}`;
      setAddress(formattedAddress);
    }
  };

  const handleAddressSearch = async () => {
    if (!address) return;
    
    try {
      const geocode = await Location.geocodeAsync(address);
      if (geocode.length > 0) {
        const { latitude, longitude } = geocode[0];
        setSelectedLocation({ latitude, longitude });
        setRegion({
          latitude,
          longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
        setShowMap(true);
      } else {
        Alert.alert('Error', 'Address not found');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      Alert.alert('Error', 'Failed to find location');
    }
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
      
      {/* <View style={styles.searchContainer}>
        <Search size={20} color="#757575" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search saved locations"
        />
      </View> */}
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      ) : (
        <FlatList
          data={locations}
          renderItem={({ item }) => (
            <SavedLocationItem
              location={{
                id: item._id,
                name: item.title,
                address: item.address,
                type: item.type || 'favorite'
              }}
              onEdit={() => handleEditLocation(item)}
              onDelete={() => handleDeleteLocation(item._id)}
            />
          )}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No saved locations</Text>
            </View>
          }
        />
      )}
      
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
            
            {showMap ? (
              <>
                <MapView
                  style={styles.map}
                  region={region}
                  onPress={handleMapPress}
                >
                  <Marker
                    coordinate={selectedLocation}
                    title={title || 'Selected Location'}
                  />
                </MapView>
                <TouchableOpacity
                  style={styles.confirmLocationButton}
                  onPress={() => setShowMap(false)}
                >
                  <Text style={styles.confirmLocationText}>Confirm Location</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Location Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Home, Work, Gym"
                    value={title}
                    onChangeText={setTitle}
                  />
                </View>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Address</Text>
                  <View style={{ flexDirection: 'row' }}>
                    <TextInput
                      style={[styles.input, { flex: 1 }]}
                      placeholder="Enter full address"
                      value={address}
                      onChangeText={setAddress}
                    />
                    <TouchableOpacity 
                      style={styles.searchButton}
                      onPress={handleAddressSearch}
                    >
                      <Search size={18} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
                
                <TouchableOpacity
                  style={styles.selectOnMapButton}
                  onPress={() => setShowMap(true)}
                >
                  <MapPin size={18} color="#147EFB" style={{ marginRight: 8 }} />
                  <Text style={styles.selectOnMapText}>Select on Map</Text>
                </TouchableOpacity>
                
                <View style={styles.coordinatesContainer}>
                  <Text style={styles.coordinateText}>
                    Latitude: {selectedLocation.latitude.toFixed(6)}
                  </Text>
                  <Text style={styles.coordinateText}>
                    Longitude: {selectedLocation.longitude.toFixed(6)}
                  </Text>
                </View>
                
                {!editingLocation && (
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
                )}
                
                <TouchableOpacity 
                  style={styles.saveButton}
                  onPress={handleSaveLocation}
                >
                  {isLoading? (
                    <Text style={styles.saveButtonText}>Saving...</Text>

                  ):(
                    
                    <Text style={styles.saveButtonText}>Save Location</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const { width, height } = Dimensions.get('window');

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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButton: {
    backgroundColor: '#147EFB',
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  coordinatesContainer: {
    marginBottom: 16,
  },
  coordinateText: {
    fontSize: 14,
    color: '#757575',
  },
  map: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 16,
  },
  selectOnMapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#147EFB',
    borderRadius: 12,
    marginBottom: 16,
  },
  selectOnMapText: {
    color: '#147EFB',
    fontSize: 16,
    fontWeight: '500',
  },
  confirmLocationButton: {
    backgroundColor: '#147EFB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  confirmLocationText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});