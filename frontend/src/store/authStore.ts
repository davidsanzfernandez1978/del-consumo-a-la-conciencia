import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface User {
  id: string;
  email: string;
  profile_type: 'user' | 'family';
  user_mode: 'individual' | 'entity';  // individual = shows sessions, entity = hides sessions
  name?: string;
  onboarding_completed?: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, profileType: string, userMode: string, entityCode?: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  loadToken: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const storeToken = async (token: string) => {
  if (Platform.OS === 'web') {
    localStorage.setItem('auth_token', token);
  } else {
    await SecureStore.setItemAsync('auth_token', token);
  }
};

const getStoredToken = async (): Promise<string | null> => {
  if (Platform.OS === 'web') {
    return localStorage.getItem('auth_token');
  } else {
    return await SecureStore.getItemAsync('auth_token');
  }
};

const removeToken = async () => {
  if (Platform.OS === 'web') {
    localStorage.removeItem('auth_token');
  } else {
    await SecureStore.deleteItemAsync('auth_token');
  }
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  loadToken: async () => {
    try {
      const token = await getStoredToken();
      if (token) {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const user = await response.json();
          set({ token, user, isAuthenticated: true, isLoading: false });
        } else {
          await removeToken();
          set({ token: null, user: null, isAuthenticated: false, isLoading: false });
        }
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Error loading token:', error);
      set({ isLoading: false });
    }
  },

  login: async (email: string, password: string) => {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Error al iniciar sesión');
    }
    
    const data = await response.json();
    await storeToken(data.access_token);
    set({ token: data.access_token, user: data.user, isAuthenticated: true });
  },

  register: async (email: string, password: string, profileType: string, userMode: string, entityCode?: string, name?: string) => {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        email, 
        password, 
        profile_type: profileType, 
        user_mode: userMode, 
        entity_code: entityCode || null,
        name 
      }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Error al registrarse');
    }
    
    const data = await response.json();
    await storeToken(data.access_token);
    set({ token: data.access_token, user: data.user, isAuthenticated: true });
  },

  logout: async () => {
    await removeToken();
    set({ token: null, user: null, isAuthenticated: false });
  },

  completeOnboarding: async () => {
    const { token, user } = get();
    if (!token) return;
    
    await fetch(`${API_URL}/api/auth/complete-onboarding`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
    });
    
    if (user) {
      set({ user: { ...user, onboarding_completed: true } });
    }
  },
}));
