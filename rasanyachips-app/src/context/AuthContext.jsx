import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authRepository } from '../repositories/authRepository';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const user = await authRepository.fetchMe();
      setCurrentUser(user);
      return user;
    } catch {
      setCurrentUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const user = await authRepository.login(credentials);
    setCurrentUser(user);
    return user;
  };

  const register = async (payload) => {
    const user = await authRepository.register(payload);
    setCurrentUser(user);
    return user;
  };

  const logout = async () => {
    try {
      await authRepository.logout();
    } finally {
      setCurrentUser(null);
    }
  };

  const isAdmin = Boolean(
    currentUser && (currentUser.role === 'admin' || currentUser.role === 'superadmin')
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        isAuthenticated: Boolean(currentUser),
        isAdmin,
        login,
        register,
        logout,
        refreshUser,
        setCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
