import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import Constants from 'expo-constants';

interface Place {
  description: string;
  place_id: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

interface GooglePlacesAutocompleteProps {
  placeholder?: string;
  onPress: (data: any, details: any) => void;
  query?: {
    key: string;
    language?: string;
    types?: string;
    components?: string;
    location?: string;
    radius?: number;
  };
  styles?: {
    container?: object;
    textInput?: object;
    listView?: object;
    row?: object;
    separator?: object;
  };
  debounce?: number;
  minLength?: number;
  enableCurrentLocation?: boolean;
  currentLocationLabel?: string;
  fetchDetails?: boolean;
}

const GooglePlacesAutocomplete: React.FC<GooglePlacesAutocompleteProps> = ({
  placeholder = 'Search',
  onPress,
  query = {
    key: Constants.expoConfig?.extra?.googlePlacesApiKey || 'AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM',
    language: 'en',
    types: 'geocode',
  },
  styles: customStyles = {},
  debounce = 300,
  minLength = 2,
  enableCurrentLocation = true,
  currentLocationLabel = 'Use current location',
  fetchDetails = true,
}) => {
  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Get current location on mount
  useEffect(() => {
    (async () => {
      if (enableCurrentLocation) {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('Permission to access location was denied');
          return;
        }

        try {
          let location = await Location.getCurrentPositionAsync({});
          setCurrentLocation({
            lat: location.coords.latitude,
            lng: location.coords.longitude,
          });
        } catch (err) {
          console.warn('Error getting current location:', err);
        }
      }
    })();
  }, [enableCurrentLocation]);

  // Debounce search
  useEffect(() => {
    if (searchText.length < minLength) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          input: searchText,
          key: query.key,
          language: query.language || 'en',
          types: query.types || 'geocode',
        });

        if (currentLocation) {
          params.append('location', `${currentLocation.lat},${currentLocation.lng}`);
          params.append('radius', '50000'); // 50km radius
        }

        const response = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?${params.toString()}`
        );
        const data = await response.json();

        if (data.status === 'OK') {
          setResults(data.predictions);
        } else if (data.status === 'ZERO_RESULTS') {
          setResults([]);
        } else {
          setError(data.error_message || 'Something went wrong');
        }
      } catch (err) {
        setError('Failed to fetch locations');
        console.error('Google Places error:', err);
      } finally {
        setLoading(false);
      }
    }, debounce);

    return () => clearTimeout(timer);
  }, [searchText, debounce, minLength, query, currentLocation]);

  const handleSelect = async (item: Place) => {
    if (!fetchDetails) {
      onPress(item, null);
      setSearchText(item.description);
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${item.place_id}&key=${query.key}`
      );
      const data = await response.json();

      if (data.status === 'OK') {
        onPress(item, data.result);
        setSearchText(item.description);
        setResults([]);
      } else {
        setError('Failed to get place details');
      }
    } catch (err) {
      setError('Failed to fetch place details');
      console.error('Google Places details error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCurrentLocation = async () => {
    if (!currentLocation) return;

    try {
      setLoading(true);
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${currentLocation.lat},${currentLocation.lng}&key=${query.key}`
      );
      const data = await response.json();

      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0];
        onPress(
          {
            description: result.formatted_address,
            place_id: result.place_id,
          },
          {
            geometry: {
              location: {
                lat: currentLocation.lat,
                lng: currentLocation.lng,
              },
            },
            formatted_address: result.formatted_address,
          }
        );
        setSearchText(result.formatted_address);
        setResults([]);
      }
    } catch (err) {
      setError('Failed to get current location details');
      console.error('Reverse geocode error:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: Place }) => (
    <TouchableOpacity
      style={[styles.row, customStyles.row]}
      onPress={() => handleSelect(item)}
    >
      <MaterialIcons name="location-on" size={24} color="#757575" />
      <View style={styles.rowText}>
        <Text style={styles.mainText} numberOfLines={1}>
          {item.structured_formatting.main_text}
        </Text>
        <Text style={styles.secondaryText} numberOfLines={1}>
          {item.structured_formatting.secondary_text}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, customStyles.container]}>
      <View style={[styles.textInputContainer, customStyles?.textInputContainer]}>
        <MaterialIcons name="search" size={20} color="#757575" style={styles.searchIcon} />
        <TextInput
          style={[styles.textInput, customStyles.textInput]}
          placeholder={placeholder}
          value={searchText}
          onChangeText={setSearchText}
          autoCorrect={false}
          autoCapitalize="none"
          placeholderTextColor="#9E9E9E"
        />
        {loading && <ActivityIndicator style={styles.loadingIndicator} />}
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText('')}>
            <MaterialIcons name="close" size={20} color="#757575" />
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={[
            ...(enableCurrentLocation && currentLocation
              ? [
                  {
                    place_id: 'current_location',
                    description: currentLocationLabel,
                    structured_formatting: {
                      main_text: currentLocationLabel,
                      secondary_text: '',
                    },
                  },
                ]
              : []),
            ...results,
          ]}
          keyExtractor={(item) => item.place_id}
          renderItem={({ item }) =>
            item.place_id === 'current_location' ? (
              <TouchableOpacity
                style={[styles.row, customStyles.row]}
                onPress={handleCurrentLocation}
              >
                <MaterialIcons name="my-location" size={24} color="#757575" />
                <Text style={[styles.mainText, { marginLeft: 12 }]}>
                  {currentLocationLabel}
                </Text>
              </TouchableOpacity>
            ) : (
              renderItem({ item })
            )
          }
          style={[styles.listView, customStyles.listView]}
          keyboardShouldPersistTaps="always"
          ItemSeparatorComponent={() => (
            <View style={[styles.separator, customStyles.separator]} />
          )}
          ListEmptyComponent={
            searchText.length >= minLength && !loading ? (
              <Text style={styles.noResultsText}>No results found</Text>
            ) : null
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    zIndex: 1,
  },
  textInputContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#212121',
    height: '100%',
    paddingVertical: 0,
  },
  loadingIndicator: {
    marginLeft: 8,
    marginRight: 4,
  },
  listView: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginTop: 8,
    maxHeight: 300,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 3,
  },
  row: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowText: {
    marginLeft: 12,
    flex: 1,
  },
  mainText: {
    fontSize: 16,
    color: '#212121',
  },
  secondaryText: {
    fontSize: 14,
    color: '#757575',
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginLeft: 12,
  },
  errorText: {
    color: '#F44336',
    marginTop: 8,
    fontSize: 14,
    paddingHorizontal: 12,
  },
  noResultsText: {
    padding: 12,
    color: '#757575',
    textAlign: 'center',
  },
});

export default GooglePlacesAutocomplete;