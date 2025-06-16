import { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput,
  FlatList,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { 
  Search, 
  Filter, 
  Plus, 
  X, 
  ChevronRight, 
  User, 
  Car,
  Mail,
  Phone,
  Shield
} from 'lucide-react-native';
import { UserListItem } from '@/components/admin/UserListItem';
import { format } from 'date-fns';

// Sample users data
const usersData = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@example.com',
    phone: '+1 (415) 555-3890',
    role: 'passenger',
    status: 'active',
    joinDate: '2025-01-15T10:30:00',
    rating: 4.8,
    ridesCompleted: 45,
    image: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    phone: '+1 (415) 555-1234',
    role: 'driver',
    status: 'active',
    joinDate: '2024-11-20T14:45:00',
    rating: 4.9,
    ridesCompleted: 386,
    image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
  {
    id: '3',
    name: 'Michael Davis',
    email: 'michael.davis@example.com',
    phone: '+1 (415) 555-5678',
    role: 'passenger',
    status: 'inactive',
    joinDate: '2025-02-05T09:15:00',
    rating: 4.2,
    ridesCompleted: 12,
    image: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
  {
    id: '4',
    name: 'Emily Wilson',
    email: 'emily.wilson@example.com',
    phone: '+1 (415) 555-9012',
    role: 'driver',
    status: 'pending',
    joinDate: '2025-03-18T16:20:00',
    rating: 0,
    ridesCompleted: 0,
    image: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
  {
    id: '5',
    name: 'Robert Chen',
    email: 'robert.chen@example.com',
    phone: '+1 (415) 555-3456',
    role: 'admin',
    status: 'active',
    joinDate: '2024-10-10T11:30:00',
    rating: 5.0,
    ridesCompleted: 0,
    image: 'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
];

export default function UsersScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState(usersData);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const roleOptions = [
    { id: 'all', label: 'All Roles' },
    { id: 'passenger', label: 'Passengers' },
    { id: 'driver', label: 'Drivers' },
    { id: 'admin', label: 'Admins' },
  ];
  
  const statusOptions = [
    { id: 'all', label: 'All Statuses' },
    { id: 'active', label: 'Active' },
    { id: 'inactive', label: 'Inactive' },
    { id: 'pending', label: 'Pending Approval' },
  ];
  
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });
  
  const handleUserPress = (user) => {
    setSelectedUser(user);
    setUserModalVisible(true);
  };
  
  const handleApproveUser = () => {
    if (selectedUser && selectedUser.status === 'pending') {
      setUsers(users.map(user => 
        user.id === selectedUser.id ? { ...user, status: 'active' } : user
      ));
      
      // Update the selected user to reflect changes in the modal
      setSelectedUser({ ...selectedUser, status: 'active' });
    }
  };
  
  const handleDeactivateUser = () => {
    if (selectedUser && selectedUser.status === 'active') {
      setUsers(users.map(user => 
        user.id === selectedUser.id ? { ...user, status: 'inactive' } : user
      ));
      
      // Update the selected user to reflect changes in the modal
      setSelectedUser({ ...selectedUser, status: 'inactive' });
    }
  };
  
  const handleActivateUser = () => {
    if (selectedUser && selectedUser.status === 'inactive') {
      setUsers(users.map(user => 
        user.id === selectedUser.id ? { ...user, status: 'active' } : user
      ));
      
      // Update the selected user to reflect changes in the modal
      setSelectedUser({ ...selectedUser, status: 'active' });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>User Management</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {/* Handle add user */}}
        >
          <Plus size={20} color="#FFFFFF" />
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
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setFilterModalVisible(true)}
        >
          <Filter size={20} color="#757575" />
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={filteredUsers}
        renderItem={({ item }) => (
          <UserListItem 
            user={item} 
            onPress={() => handleUserPress(item)}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No users found</Text>
          </View>
        }
      />
      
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
                    onPress={() => setRoleFilter(option.id)}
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
                    onPress={() => setStatusFilter(option.id)}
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
                  {selectedUser.image ? (
                    <View style={styles.userAvatar}>
                      <View style={styles.userImage} />
                    </View>
                  ) : (
                    <View style={styles.userAvatar}>
                      <User size={30} color="#FFFFFF" />
                    </View>
                  )}
                  
                  <View style={[
                    styles.userRoleBadge,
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
                  <Text style={styles.userName}>{selectedUser.name}</Text>
                  <View style={styles.userStatusContainer}>
                    <View style={[
                      styles.statusIndicator, 
                      selectedUser.status === 'active' && styles.statusActive,
                      selectedUser.status === 'inactive' && styles.statusInactive,
                      selectedUser.status === 'pending' && styles.statusPending,
                    ]} />
                    <Text style={styles.userStatus}>
                      {selectedUser.status.charAt(0).toUpperCase() + selectedUser.status.slice(1)}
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
                  <Text style={styles.userDetailValue}>{selectedUser.phone}</Text>
                </View>
                
                <View style={styles.userDetailItem}>
                  <Calendar size={18} color="#757575" />
                  <Text style={styles.userDetailLabel}>Joined:</Text>
                  <Text style={styles.userDetailValue}>
                    {format(new Date(selectedUser.joinDate), 'MMM d, yyyy')}
                  </Text>
                </View>
                
                {selectedUser.role !== 'admin' && (
                  <View style={styles.userDetailItem}>
                    <Star size={18} color="#757575" />
                    <Text style={styles.userDetailLabel}>Rating:</Text>
                    <Text style={styles.userDetailValue}>
                      {selectedUser.rating.toFixed(1)} ★
                    </Text>
                  </View>
                )}
                
                {selectedUser.role === 'driver' && (
                  <View style={styles.userDetailItem}>
                    <Navigation size={18} color="#757575" />
                    <Text style={styles.userDetailLabel}>Rides:</Text>
                    <Text style={styles.userDetailValue}>
                      {selectedUser.ridesCompleted}
                    </Text>
                  </View>
                )}
                
                {selectedUser.role === 'passenger' && (
                  <View style={styles.userDetailItem}>
                    <Car size={18} color="#757575" />
                    <Text style={styles.userDetailLabel}>Trips:</Text>
                    <Text style={styles.userDetailValue}>
                      {selectedUser.ridesCompleted}
                    </Text>
                  </View>
                )}
              </View>
              
              <View style={styles.userActions}>
                {selectedUser.status === 'pending' && (
                  <TouchableOpacity 
                    style={[styles.userActionButton, styles.approveButton]}
                    onPress={handleApproveUser}
                  >
                    <Text style={styles.approveButtonText}>Approve User</Text>
                  </TouchableOpacity>
                )}
                
                {selectedUser.status === 'active' && (
                  <TouchableOpacity 
                    style={[styles.userActionButton, styles.deactivateButton]}
                    onPress={handleDeactivateUser}
                  >
                    <Text style={styles.deactivateButtonText}>Deactivate User</Text>
                  </TouchableOpacity>
                )}
                
                {selectedUser.status === 'inactive' && (
                  <TouchableOpacity 
                    style={[styles.userActionButton, styles.activateButton]}
                    onPress={handleActivateUser}
                  >
                    <Text style={styles.activateButtonText}>Activate User</Text>
                  </TouchableOpacity>
                )}
                
                <TouchableOpacity 
                  style={[styles.userActionButton, styles.editButton]}
                  onPress={() => {/* Handle edit user */}}
                >
                  <Text style={styles.editButtonText}>Edit User</Text>
                </TouchableOpacity>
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
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#34C759',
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
  filterButton: {
    padding: 8,
  },
  listContainer: {
    paddingHorizontal: 16,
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
  },
  userModalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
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
  userAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  userImage: {
    width: '100%',
    height: '100%',
    borderRadius: 32,
    backgroundColor: '#9E9E9E',
  },
  userRoleBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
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
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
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
  statusActive: {
    backgroundColor: '#34C759',
  },
  statusInactive: {
    backgroundColor: '#FF3B30',
  },
  statusPending: {
    backgroundColor: '#FFCC00',
  },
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
    width: 60,
  },
  userDetailValue: {
    fontSize: 14,
    color: '#212121',
    flex: 1,
  },
  userActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  userActionButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approveButton: {
    backgroundColor: '#34C759',
    marginRight: 8,
  },
  approveButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  deactivateButton: {
    backgroundColor: '#FF3B30',
    marginRight: 8,
  },
  deactivateButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  activateButton: {
    backgroundColor: '#34C759',
    marginRight: 8,
  },
  activateButtonText: {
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