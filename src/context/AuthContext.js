import React, { createContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { initDb, subscribeToDb } from '../services/mockDb';

export const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize DB and restore session on startup
  useEffect(() => {
    const startup = async () => {
      try {
        await initDb();
        const storedUser = await authService.getCurrentUser();
        if (storedUser) {
          setUser(storedUser);
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.error('Failed restoring auth session:', err);
      } finally {
        setIsLoading(false);
      }
    };
    startup();
  }, []);

  // Listen to DB changes so we synchronize local user details automatically (e.g. updated earnings, rating, etc.)
  useEffect(() => {
    if (!user) return;
    
    const unsubscribe = subscribeToDb((latestState) => {
      const updatedUser = latestState.users.find(u => u.id === user.id);
      if (updatedUser) {
        setUser(updatedUser);
      }
    });

    return unsubscribe;
  }, [user?.id]);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const loggedUser = await authService.login(email, password);
      setUser(loggedUser);
      setIsAuthenticated(true);
      return loggedUser;
    } catch (err) {
      setIsAuthenticated(false);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    setIsLoading(true);
    try {
      const registeredUser = await authService.register(userData);
      setUser(registeredUser);
      setIsAuthenticated(true);
      return registeredUser;
    } catch (err) {
      setIsAuthenticated(false);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (err) {
      console.error('Failed to log out:', err);
    }
  };

  const updateProfile = async (fields) => {
    if (!user) return;
    try {
      const updated = await authService.updateProfile(user.id, fields);
      setUser(updated);
      return updated;
    } catch (err) {
      console.error('Failed updating user profile:', err);
      throw err;
    }
  };

  const switchRole = async () => {
    if (!user) return;
    const newRole = user.role === 'customer' ? 'provider' : 'customer';
    // Update local profile and persist
    await updateProfile({ role: newRole });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'customer',
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
