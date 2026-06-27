import AsyncStorage from '@react-native-async-storage/async-storage';
import { findUserByEmail, registerUser, updateUserProfile } from './mockDb';
import { delay } from '../utils/helpers';

const AUTH_USER_KEY = '@servicely_auth_user';

export const authService = {
  login: async (email, password) => {
    await delay(1000); // Simulate network delay
    const user = findUserByEmail(email);
    if (!user) {
      throw new Error('User not found. Please register.');
    }
    // For mock purposes, accept any password that is valid (6+ characters)
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    
    // Save to session AsyncStorage
    await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    return user;
  },

  register: async (userData) => {
    await delay(1000);
    const existing = findUserByEmail(userData.email);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }
    
    const user = await registerUser(userData);
    await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    return user;
  },

  logout: async () => {
    await delay(500);
    await AsyncStorage.removeItem(AUTH_USER_KEY);
    return true;
  },

  getCurrentUser: async () => {
    try {
      const data = await AsyncStorage.getItem(AUTH_USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  updateProfile: async (userId, fields) => {
    await delay(800);
    const updated = await updateUserProfile(userId, fields);
    // Refresh session details in storage
    await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(updated));
    return updated;
  }
};
