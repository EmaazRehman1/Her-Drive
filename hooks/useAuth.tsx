import {
  useState,
  useEffect,
  createContext,
  useContext,
  ReactNode,
} from 'react';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

// Dummy users data
const DUMMY_USERS = [
  {
    id: '1',
    email: 'passenger@example.com',
    password: 'password123',
    name: 'John Passenger',
    role: 'passenger',
  },
  {
    id: '2',
    email: 'driver@example.com',
    password: 'password123',
    name: 'Sarah Driver',
    role: 'driver',
  },
  {
    id: '3',
    email: 'admin@example.com',
    password: 'password123',
    name: 'Admin User',
    role: 'admin',
  },
];

type User = {
  id: string;
  email: string;
  name: string;
  role: 'passenger' | 'driver' | 'admin' | null;
  token?: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  setUserRole: (role: 'passenger' | 'driver' | 'admin') => Promise<void>;
  checkAuthentication: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const storeUser = async (userData: User | null) => {
    try {
      if (userData) {
        await SecureStore.setItemAsync('user', JSON.stringify(userData));
      } else {
        await SecureStore.deleteItemAsync('user');
      }
    } catch (err) {
      console.error('Failed to store user data:', err);
    }
  };

  const getStoredUser = async () => {
    try {
      const userJson = await SecureStore.getItemAsync('user');
      return userJson ? JSON.parse(userJson) : null;
    } catch (err) {
      console.error('Failed to get user data:', err);
      return null;
    }
  };

  const checkAuthentication = async () => {
    setIsLoading(true);
    try {
      const storedUser = await getStoredUser();

      if (storedUser) {
        setUser(storedUser);
        setIsAuthenticated(true);

        if (storedUser.role) {
          router.replace(`/(${storedUser.role})/`);
        } else {
          router.replace('/(auth)/role-selection');
        }
      } else {
        router.replace('/(auth)/login');
      }
    } catch (err) {
      console.error('Authentication check failed:', err);
      router.replace('/(auth)/login');
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // Check if user already exists
      if (DUMMY_USERS.some((user) => user.email === email)) {
        throw new Error('Email already in use');
      }

      const newUser = {
        id: String(DUMMY_USERS.length + 1),
        email,
        name,
        role: null,
      };

      DUMMY_USERS.push({ ...newUser, password });
      setUser(newUser);
      setIsAuthenticated(true);
      await storeUser(newUser);

      router.replace('/(auth)/role-selection');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const foundUser = DUMMY_USERS.find(
        (user) => user.email === email && user.password === password
      );

      if (!foundUser) {
        throw new Error('Invalid email or password');
      }

      const userData: any = {
        ...foundUser,
      };

      setUser(userData);
      setIsAuthenticated(true);
      await storeUser(userData);

      if (userData.role) {
        router.replace(`/(${userData.role})/`);
      } else {
        router.replace('/(auth)/role-selection');
      }

      // router.replace('/(auth)/role-selection');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    setIsAuthenticated(false);
    await storeUser(null);
    router.replace('/(auth)/login');
  };

  const setUserRole = async (role: 'passenger' | 'driver' | 'admin') => {
    if (!user) return;

    const updatedUser = { ...user, role };
    setUser(updatedUser);
    await storeUser(updatedUser);

    switch (role) {
      case 'passenger':
        router.replace('/(passenger)/');
        break;
      case 'driver':
        router.replace('/(driver)/');
        break;
      case 'admin':
        router.replace('/(admin)/');
        break;
    }
  };

  const forgotPassword = async (email: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const foundUser = DUMMY_USERS.find((user) => user.email === email);
      if (!foundUser) {
        throw new Error('Email not found');
      }

      // In a real app, send password reset email here
      return true;
    } catch (err: any) {
      setError(err.message || 'Password reset failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        error,
        register,
        login,
        logout,
        setUserRole,
        checkAuthentication,
        forgotPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
