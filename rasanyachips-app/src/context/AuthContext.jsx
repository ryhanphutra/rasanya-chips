import React, { createContext, useContext, useState, useEffect } from 'react';
import { authRepository } from '../repositories/authRepository';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = authRepository.getCurrentUser();
    setCurrentUser(user);
    setLoading(false);
  }, []);

  const login = (credentials) => {
    const user = authRepository.login(credentials);
    setCurrentUser(user);
    return user;
  };

  const logout = () => {
    authRepository.logout();
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, loading, isAuthenticated: !!currentUser }}>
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
