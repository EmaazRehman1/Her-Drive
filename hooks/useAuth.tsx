// import {
//   useState,
//   useEffect,
//   createContext,
//   useContext,
//   ReactNode,
// } from 'react';
// import { useRouter } from 'expo-router';
// import * as SecureStore from 'expo-secure-store';

// // Dummy users data
// const DUMMY_USERS = [
//   {
//     id: '1',
//     email: 'passenger@example.com',
//     password: 'password123',
//     name: 'John Passenger',
//     role: 'passenger',
//   },
//   {
//     id: '2',
//     email: 'driver@example.com',
//     password: 'password123',
//     name: 'Sarah Driver',
//     role: 'driver',
//   },
//   {
//     id: '3',
//     email: 'admin@example.com',
//     password: 'password123',
//     name: 'Admin User',
//     role: 'admin',
//   },
// ];

// type User = {
//   id: string;
//   email: string;
//   name: string;
//   cnic: string;
//   phone: string;
//   password?: string;
//   role: 'passenger' | 'driver' | 'admin' | null;
//   // token?: string;
//   accessToken?: string; // Optional, if you're using JWT or similar
// };

// type AuthContextType = {
//   user: User | null;
//   isAuthenticated: boolean;
//   isLoading: boolean;
//   error: string | null;
//   register: (name: string, email: string, password: string) => Promise<void>;
//   login: (email: string, password: string) => Promise<void>;
//   logout: () => Promise<void>;
//   forgotPassword: (email: string) => Promise<void>;
//   setUserRole: (role: 'passenger' | 'driver' | 'admin') => Promise<void>;
//   checkAuthentication: () => Promise<void>;
// };

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export function AuthProvider({ children }: { children: ReactNode }) {
//   const [user, setUser] = useState<User | null>(null);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const router = useRouter();

//   const storeUser = async (userData: User | null) => {
//     try {
//       if (userData) {
//         await SecureStore.setItemAsync('user', JSON.stringify(userData));
//       } else {
//         await SecureStore.deleteItemAsync('user');
//       }
//     } catch (err) {
//       console.error('Failed to store user data:', err);
//     }
//   };

//   const getStoredUser = async () => {
//     try {
//       const userJson = await SecureStore.getItemAsync('user');
//       return userJson ? JSON.parse(userJson) : null;
//     } catch (err) {
//       console.error('Failed to get user data:', err);
//       return null;
//     }
//   };

//   const checkAuthentication = async () => {
//     setIsLoading(true);
//     try {
//       const storedUser = await getStoredUser();

//       if (storedUser) {
//         setUser(storedUser);
//         setIsAuthenticated(true);

//         if (storedUser.role) {
//           router.replace(`/(${storedUser.role})/`);
//         } else {
//           router.replace('/(auth)/role-selection');
//         }
//       } else {
//         router.replace('/(auth)/login');
//       }
//     } catch (err) {
//       console.error('Authentication check failed:', err);
//       router.replace('/(auth)/login');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // const register = async (user:User) => {
//   //   setIsLoading(true);
//   //   setError(null);

//   //   try {
//   //     // Check if user already exists
//   //     // if (DUMMY_USERS.some((user) => user.email === email)) {
//   //     //   throw new Error('Email already in use');
//   //     // }
//   //     const response = await fetch('https://herdrive.vercel.app/api/auth/register', {
//   //       method: 'POST',
//   //       headers: {
//   //         'Content-Type': 'application/json',
//   //       },
//   //       body: JSON.stringify({ }),
//   //     });

//   //     // const newUser = {
//   //     //   id: String(DUMMY_USERS.length + 1),
//   //     //   email,
//   //     //   name,
//   //     //   role: null,
//   //     // };

//   //     // DUMMY_USERS.push({ ...newUser, password });
//   //     // setUser(newUser);
//   //     setIsAuthenticated(true);
//   //     await storeUser(newUser);

//   //     router.replace(`/(${role})/`);
//   //     // router.replace('/(auth)/role-selection');
//   //   } catch (err: any) {
//   //     setError(err.message || 'Registration failed');
//   //     throw err;
//   //   } finally {
//   //     setIsLoading(false);
//   //   }
//   // };

//   const register = async (user: User) => {
//     setIsLoading(true);
//     setError(null);

//     try {
//       const response = await fetch('https://herdrive.vercel.app/api/auth/register', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           username: user.name,
//           email: user.email,
//           password: user.password,
//           role: user.role,
//           phone: user.phone,
//           cnic: user.cnic
//           // faceImage: user.faceImage - uncomment if you're using this
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.Message || 'Registration failed');
//       }

//       // If registration is successful
//       setIsAuthenticated(true);
//       // Store the access token you get from the backend
//       await storeUser({
//         id: data.id, // or whatever user identifier you get back
//         email: user.email,
//         name: user.name,
//         role: user.role,
//         accessToken: data.accessToken
//       });

//       router.replace(`/(${user.role})/`);
//     } catch (err: any) {
//       setError(err.message || 'Registration failed');
//       throw err;
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const login = async (email: string, password: string) => {
//     setIsLoading(true);
//     setError(null);

//     try {
//       const response = await fetch('https://localhost:8800/api/auth/login', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ email, password }),
//       });
//       console.log('Response:', response);
//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.Message || 'Login failed');
//       }

//       if (!data.Status) {
//         throw new Error(data.Message || 'Login failed');
//       }

//       const decodedToken = jwtDecode(data.accessToken);

//       const userData: User = {
//         id: decodedToken.id,
//         email: decodedToken.email,
//         name: decodedToken.username,
//         role: decodedToken.role,
//         token: data.accessToken,
//         cnic: decodedToken.cnic,
//         phone: decodedToken.phone
//       };

//       setUser(userData);
//       setIsAuthenticated(true);
//       await storeUser(userData);

//       router.replace(`/(${userData.role})`);
//       // if (userData.role) {
//       //   router.replace(`/(${userData.role})/`);
//       // } else {
//       //   router.replace('/(auth)/role-selection');
//       // }
//     } catch (err: any) {
//       setError(err.message || 'Login failed');
//       throw err;
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const logout = async () => {
//     setUser(null);
//     setIsAuthenticated(false);
//     await storeUser(null);
//     router.replace('/(auth)/login');
//   };

//   const setUserRole = async (role: 'passenger' | 'driver' | 'admin') => {
//     if (!user) return;

//     const updatedUser = { ...user, role };
//     setUser(updatedUser);
//     await storeUser(updatedUser);

//     switch (role) {
//       case 'passenger':
//         router.replace('/(passenger)/');
//         break;
//       case 'driver':
//         router.replace('/(driver)/');
//         break;
//       case 'admin':
//         router.replace('/(admin)/');
//         break;
//     }
//   };

//   const forgotPassword = async (email: string) => {
//     setIsLoading(true);
//     setError(null);

//     try {
//       const foundUser = DUMMY_USERS.find((user) => user.email === email);
//       if (!foundUser) {
//         throw new Error('Email not found');
//       }

//       // In a real app, send password reset email here
//       return true;
//     } catch (err: any) {
//       setError(err.message || 'Password reset failed');
//       throw err;
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         isAuthenticated,
//         isLoading,
//         error,
//         register,
//         login,
//         logout,
//         setUserRole,
//         checkAuthentication,
//         forgotPassword,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (context === undefined) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// };
// function jwtDecode(accessToken: any) {
//   throw new Error('Function not implemented.');
// }

import {
  useState,
  useEffect,
  createContext,
  useContext,
  ReactNode,
} from 'react';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

type User = {
  id: string;
  email: string;
  name: string;
  cnic: string;
  phone: string;
  password?: string;
  role: 'passenger' | 'driver' | 'admin' | null;
  accessToken?: string;
  isVerified?: boolean;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  otpSent: boolean;
  otpVerified: boolean;
  sendOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  register: (userData: User) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  setUserRole: (role: 'passenger' | 'driver' | 'admin') => Promise<void>;
  checkAuthentication: () => Promise<void>;
  getStoredUser:any;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const router = useRouter();

  // Storage functions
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

  // Authentication check
  const checkAuthentication = async () => {
    setIsLoading(true);
    try {
      const storedUser = await getStoredUser();

      if (storedUser?.accessToken) {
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

  // OTP Flow Functions
  const sendOtp = async (email: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('https://herdrive.vercel.app/api/auth/sendOTP', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok || !data.Status) {
        throw new Error(data.Message || 'Failed to send OTP');
      }

      console.log('OTP sent successfully:', data);
      setOtpSent(true);
      // Store email temporarily for verification step
      // await SecureStore.setItemAsync('pendingEmail', email);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (email: string, otp: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('https://herdrive.vercel.app/api/auth/validateOTP', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();
      console.log('OTP Verification Response:', data);

      if (!response.ok || !data.Status) {
        throw new Error(data.Message || 'OTP verification failed');
      }

      setOtpVerified(true);
      // Store verification token temporarily for registration step
      if (data.accessToken) {
        await SecureStore.setItemAsync('verificationToken', data.accessToken);
      }
    } catch (err: any) {
      setError(err.message || 'OTP verification failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Registration function
  const register = async (userData: User) => {
    setIsLoading(true);
    setError(null);

    try {
      // Get the verification token from secure store
      const accessToken = await SecureStore.getItemAsync('verificationToken');
      if (!accessToken) {
        throw new Error('Verification token not found. Please complete OTP verification first.');
      }

      const response = await fetch('https://herdrive.vercel.app/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          username: userData.name,
          email: userData.email,
          password: userData.password,
          role: userData.role,
          phone: userData.phone,
          cnic: userData.cnic,
        }),
      });

      const data = await response.json();
      console.log('Registration Response:', data);

      if (!response.ok || !data.Status) {
        throw new Error(data.Message || 'Registration failed');
      }

      // Create complete user object
      const newUser: User = {
        id: data.id || userData.id,
        email: userData.email,
        name: userData.name,
        role: userData.role,
        phone: userData.phone,
        cnic: userData.cnic,
        accessToken: data.accessToken,
        isVerified: true,
      };

      setUser(newUser);
      setIsAuthenticated(true);
      await storeUser(newUser);

      // Clean up temporary storage
      await SecureStore.deleteItemAsync('pendingEmail');
      await SecureStore.deleteItemAsync('verificationToken');
      setOtpSent(false);
      setOtpVerified(false);

      if (userData.role) {
        router.replace(`/(${userData.role})/`);
      } else {
        router.replace('/(auth)/role-selection');
      }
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
      const response = await fetch('https://localhost:8800/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      console.log('Response:', response);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.Message || 'Login failed');
      }

      if (!data.Status) {
        throw new Error(data.Message || 'Login failed');
      }

      const decodedToken = jwtDecode(data.accessToken);

      const userData: User = {
        id: decodedToken.id,
        email: decodedToken.email,
        name: decodedToken.username,
        role: decodedToken.role,
        token: data.accessToken,
        cnic: decodedToken.cnic,
        phone: decodedToken.phone
      };

      setUser(userData);
      setIsAuthenticated(true);
      await storeUser(userData);

      router.replace(`/(${userData.role})`);
      // if (userData.role) {
      //   router.replace(`/(${userData.role})/`);
      // } else {
      //   router.replace('/(auth)/role-selection');
      // }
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
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('user');
  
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

  // Other existing functions (login, logout, setUserRole, forgotPassword) remain the same
  // ... [keep your existing implementations of these functions]

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        error,
        otpSent,
        otpVerified,
        sendOtp,
        verifyOtp,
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