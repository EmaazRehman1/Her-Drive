import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput,
  FlatList,
  Modal,
  ActivityIndicator,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { 
  Search, 
  Filter, 
  Plus, 
  X, 
  User, 
  Car,
  Mail,
  Phone,
  Shield,
  Calendar,
  Star,
  Navigation,
  ChevronRight
} from 'lucide-react-native';
import * as SecureStore from 'expo-secure-store';
import { format } from 'date-fns';

type User = {
  _id: string;
  username: string;
  email: string;
  phone: string;
  role: 'passenger' | 'driver' | 'admin';
  isApproved: boolean;
  rejectionFeedback?: string;
  createdAt: string;
  cnic?: string;
  carModel?: string;
  licensePlate?: string;
  carColor?: string;
  rating?: number;
  completedRides?: number;
  faceImage?: string;
};

type UserListItemProps = {
  user: User;
  onPress: () => void;
};

const UserListItem = ({ user, onPress }: UserListItemProps) => {
  const status = user.isApproved ? 'active' : 'pending';
  
  return (
    <TouchableOpacity style={styles.listItem} onPress={onPress}>
      <View style={styles.listItemContent}>
        <View style={styles.userAvatar}>
          <User size={20} color="#FFFFFF" />
        </View>
        
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{user.username}</Text>
          <View style={styles.userDetails}>
            <Text style={styles.userEmail}>{user.email}</Text>
            <View style={styles.userRoleBadge}>
              <Text style={styles.userRoleText}>
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </Text>
            </View>
          </View>
        </View>
        
        <View style={[
          styles.statusBadge,
          status === 'active' && styles.statusActive,
          status === 'pending' && styles.statusPending,
        ]}>
          <Text style={styles.statusText}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Text>
        </View>
        
        <ChevronRight size={20} color="#757575" />
      </View>
    </TouchableOpacity>
  );
};

export default function UsersScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [roleFilter, setRoleFilter] = useState<'all' | 'passenger' | 'driver' | 'admin'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const roleOptions = [
    { id: 'all', label: 'All Roles' },
    { id: 'passenger', label: 'Passengers' },
    { id: 'driver', label: 'Drivers' },
    { id: 'admin', label: 'Admins' },
  ];

  const statusOptions = [
    { id: 'all', label: 'All Statuses' },
    { id: 'active', label: 'Active' },
    { id: 'pending', label: 'Pending' },
  ];
  
  useEffect(() => {
    fetchUsers();
  }, []);
  
  useEffect(() => {
    filterUsers();
  }, [users, searchQuery, roleFilter, statusFilter]);
  
  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const token = await SecureStore.getItemAsync('token');
      
      const response = await fetch('https://herdrive.vercel.app/api/auth/pending-users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      console.log('Fetch Users Response:', data);
      
      if (!response.ok || !data.Status) {
        throw new Error(data.Message || 'Failed to fetch users');
      }
      
      setUsers(data.Data);
    } catch (error:any) {
      Alert.alert('Error', error.message || 'Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  };
  
  const filterUsers = () => {
    let filtered = users.filter(user => {
      const matchesSearch = 
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'active' && user.isApproved) || 
        (statusFilter === 'pending' && !user.isApproved);
      
      return matchesSearch && matchesRole && matchesStatus;
    });
    
    setFilteredUsers(filtered);
  };
  
  const handleUserPress = (user: User) => {
    setSelectedUser(user);
    setUserModalVisible(true);
  };
  
  const handleApproveReject = async (action: 'approve' | 'reject', feedback?: string) => {
    if (!selectedUser) return;
    
    try {
      setIsProcessing(true);
      const token = await SecureStore.getItemAsync('token');
      
      const response = await fetch(`https://herdrive.vercel.app/api/auth/approve-user/${selectedUser._id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action, feedback }),
      });
      
      const data = await response.json();
      
      if (!response.ok || !data.Status) {
        throw new Error(data.Message || 'Action failed');
      }
      
      // Update local state
      const updatedUsers = users.map(user => 
        user._id === selectedUser._id 
          ? { 
              ...user, 
              isApproved: action === 'approve', 
              rejectionFeedback: action === 'reject' ? feedback : undefined 
            } 
          : user
      );
      
      setUsers(updatedUsers);
      setSelectedUser(prev => prev ? { 
        ...prev, 
        isApproved: action === 'approve', 
        rejectionFeedback: action === 'reject' ? feedback : undefined 
      } : null);
      
      Alert.alert('Success', data.Message || `${selectedUser.role} ${action}ed successfully`);
    } catch (error:any) {
      Alert.alert('Error', error.message || 'Action failed');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const fetchApprovedUsers = async () => {
    try {
      setIsLoading(true);
      const token = await SecureStore.getItemAsync('token');
      
      const response = await fetch('https://herdrive.vercel.app/api/auth/approved-users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      
      if (!response.ok || !data.Status) {
        throw new Error(data.Message || 'Failed to fetch approved users');
      }
      
      setUsers(data.Data);
    } catch (error:any) {
      Alert.alert('Error', error.message || 'Failed to fetch approved users');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>User Management</Text>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setFilterModalVisible(true)}
        >
          <Filter size={24} color="#34C759" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.searchContainer}>
        <Search size={20} color="#757575" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or email"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#34C759" />
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          renderItem={({ item }) => (
            <UserListItem 
              user={item} 
              onPress={() => handleUserPress(item)}
            />
          )}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No users found</Text>
            </View>
          }
        />
      )}
      
      {/* Filter Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={filterModalVisible}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Users</Text>
              <TouchableOpacity 
                style={styles.closeButton} 
                onPress={() => setFilterModalVisible(false)}
              >
                <X size={20} color="#212121" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>User Role</Text>
              <View style={styles.filterOptions}>
                {roleOptions.map(option => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.filterOption,
                      roleFilter === option.id && styles.filterOptionActive
                    ]}
                    onPress={() => setRoleFilter(option.id as any)}
                  >
                    <Text 
                      style={[
                        styles.filterOptionText,
                        roleFilter === option.id && styles.filterOptionTextActive
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>User Status</Text>
              <View style={styles.filterOptions}>
                {statusOptions.map(option => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.filterOption,
                      statusFilter === option.id && styles.filterOptionActive
                    ]}
                    onPress={() => setStatusFilter(option.id as any)}
                  >
                    <Text 
                      style={[
                        styles.filterOptionText,
                        statusFilter === option.id && styles.filterOptionTextActive
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.resetButton}
                onPress={() => {
                  setRoleFilter('all');
                  setStatusFilter('all');
                }}
              >
                <Text style={styles.resetButtonText}>Reset Filters</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.applyButton}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.applyButtonText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      {/* User Details Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={userModalVisible}
        onRequestClose={() => setUserModalVisible(false)}
      >
        {selectedUser && (
          <View style={styles.modalOverlay}>
            <View style={styles.userModalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>User Details</Text>
                <TouchableOpacity 
                  style={styles.closeButton} 
                  onPress={() => setUserModalVisible(false)}
                >
                  <X size={20} color="#212121" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.userDetailsHeader}>
                <View style={styles.userAvatarContainer}>
                  {selectedUser.faceImage ? (
                    <View style={styles.userAvatarLarge}>
                      {/* You would use an Image component here in a real app */}
                      <User size={30} color="#FFFFFF" />
                    </View>
                  ) : (
                    <View style={styles.userAvatarLarge}>
                      <User size={30} color="#FFFFFF" />
                    </View>
                  )}
                  
                  <View style={[
                    styles.userRoleBadgeLarge,
                    selectedUser.role === 'driver' && styles.driverBadge,
                    selectedUser.role === 'admin' && styles.adminBadge,
                  ]}>
                    {selectedUser.role === 'driver' ? (
                      <Car size={14} color="#FFFFFF" />
                    ) : selectedUser.role === 'admin' ? (
                      <Shield size={14} color="#FFFFFF" />
                    ) : (
                      <User size={14} color="#FFFFFF" />
                    )}
                  </View>
                </View>
                
                <View style={styles.userInfo}>
                  <Text style={styles.userNameLarge}>{selectedUser.username}</Text>
                  <View style={styles.userStatusContainer}>
                    <View style={[
                      styles.statusIndicator, 
                      selectedUser.isApproved ? styles.statusActive : styles.statusPending,
                    ]} />
                    <Text style={styles.userStatus}>
                      {selectedUser.isApproved ? 'Active' : 'Pending'}
                    </Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.userDetailsContent}>
                <View style={styles.userDetailItem}>
                  <Mail size={18} color="#757575" />
                  <Text style={styles.userDetailLabel}>Email:</Text>
                  <Text style={styles.userDetailValue}>{selectedUser.email}</Text>
                </View>
                
                <View style={styles.userDetailItem}>
                  <Phone size={18} color="#757575" />
                  <Text style={styles.userDetailLabel}>Phone:</Text>
                  <Text style={styles.userDetailValue}>{selectedUser.phone || 'N/A'}</Text>
                </View>
                
                <View style={styles.userDetailItem}>
                  <Calendar size={18} color="#757575" />
                  <Text style={styles.userDetailLabel}>Joined:</Text>
                  <Text style={styles.userDetailValue}>
                    {format(new Date(selectedUser.createdAt), 'MMM d, yyyy')}
                  </Text>
                </View>
                
                {selectedUser.role === 'driver' && (
                  <>
                    <View style={styles.userDetailItem}>
                      <Car size={18} color="#757575" />
                      <Text style={styles.userDetailLabel}>Car Model:</Text>
                      <Text style={styles.userDetailValue}>
                        {selectedUser.carModel || 'N/A'}
                      </Text>
                    </View>
                    
                    <View style={styles.userDetailItem}>
                      <Navigation size={18} color="#757575" />
                      <Text style={styles.userDetailLabel}>License Plate:</Text>
                      <Text style={styles.userDetailValue}>
                        {selectedUser.licensePlate || 'N/A'}
                      </Text>
                    </View>
                    
                    <View style={styles.userDetailItem}>
                      <Star size={18} color="#757575" />
                      <Text style={styles.userDetailLabel}>Completed Rides:</Text>
                      <Text style={styles.userDetailValue}>
                        {selectedUser.completedRides || 0}
                      </Text>
                    </View>
                  </>
                )}
                
                {!selectedUser.isApproved && selectedUser.rejectionFeedback && (
                  <View style={styles.rejectionFeedback}>
                    <Text style={styles.rejectionFeedbackTitle}>Rejection Feedback:</Text>
                    <Text style={styles.rejectionFeedbackText}>
                      {selectedUser.rejectionFeedback}
                    </Text>
                  </View>
                )}
              </View>
              
              <View style={styles.userActions}>
                {!selectedUser.isApproved && (
                  <>
                    <TouchableOpacity 
                      style={[styles.userActionButton, styles.approveButton]}
                      onPress={() => handleApproveReject('approve')}
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.approveButtonText}>Approve User</Text>
                      )}
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={[styles.userActionButton, styles.rejectButton]}
                      onPress={() => {
                        Alert.prompt(
                          'Rejection Feedback',
                          'Please provide feedback for the rejection:',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            { 
                              text: 'Submit', 
                              onPress: (feedback) => handleApproveReject('reject', feedback) 
                            },
                          ],
                          'plain-text',
                          '',
                          // { placeholder: 'Enter feedback...' }
                        );
                      }}
                      disabled={isProcessing}
                    >
                      <Text style={styles.rejectButtonText}>Reject User</Text>
                    </TouchableOpacity>
                  </>
                )}
                
                {selectedUser.isApproved && (
                  <TouchableOpacity 
                    style={[styles.userActionButton, styles.editButton]}
                    onPress={() => {
                      // Navigation to edit screen would go here
                    }}
                  >
                    <Text style={styles.editButtonText}>Edit User</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        )}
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
  filterButton: {
    padding: 8,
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
    paddingHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  listItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  listItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#34C759',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  userDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userEmail: {
    fontSize: 14,
    color: '#757575',
    marginRight: 8,
  },
  userRoleBadge: {
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  userRoleText: {
    fontSize: 12,
    color: '#424242',
    fontWeight: '500',
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 12,
  },
  statusActive: {
    backgroundColor: '#E7F8EE',
  },
  statusPending: {
    backgroundColor: '#FFF8E6',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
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
  },
  userModalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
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
  filterSection: {
    marginBottom: 20,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212121',
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#F0F0F0',
  },
  filterOptionActive: {
    backgroundColor: '#34C759',
  },
  filterOptionText: {
    fontSize: 14,
    color: '#757575',
  },
  filterOptionTextActive: {
    color: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  resetButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    flex: 1,
    marginRight: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#757575',
  },
  applyButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#34C759',
    flex: 1,
    marginLeft: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  userDetailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  userAvatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  userAvatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userRoleBadgeLarge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#147EFB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  driverBadge: {
    backgroundColor: '#FFCC00',
  },
  adminBadge: {
    backgroundColor: '#34C759',
  },
  // userInfo: {
  //   flex: 1,
  // },
  userNameLarge: {
    fontSize: 22,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
  },
  userStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9E9E9E',
    marginRight: 6,
  },
  // statusActive: {
  //   backgroundColor: '#34C759',
  // },
  // statusPending: {
  //   backgroundColor: '#FFCC00',
  // },
  userStatus: {
    fontSize: 14,
    color: '#757575',
  },
  userDetailsContent: {
    marginBottom: 24,
  },
  userDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  userDetailLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#757575',
    marginLeft: 12,
    width: 100,
  },
  userDetailValue: {
    fontSize: 14,
    color: '#212121',
    flex: 1,
  },
  rejectionFeedback: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#FFF3F3',
    borderRadius: 8,
  },
  rejectionFeedbackTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF3B30',
    marginBottom: 4,
  },
  rejectionFeedbackText: {
    fontSize: 14,
    color: '#757575',
  },
  userActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  userActionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginHorizontal: 4,
  },
  approveButton: {
    backgroundColor: '#34C759',
  },
  approveButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  rejectButton: {
    backgroundColor: '#FF3B30',
  },
  rejectButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  editButton: {
    backgroundColor: '#F0F0F0',
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#212121',
  },
});