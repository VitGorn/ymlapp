import React, { createContext, useContext, useState, useSyncExternalStore } from 'react';

const AuthContext = createContext(null);

// Storage helper
const getStoredUser = () => {
  const savedAuth = localStorage.getItem('authKey');
  const savedEmail = localStorage.getItem('userEmail');
  const savedName = localStorage.getItem('userName');
  
  if (savedAuth && savedEmail) {
    return {
      email: savedEmail,
      name: savedName || '',
      authKey: savedAuth,
    };
  }
  return null;
};

export const AuthProvider = ({ children }) => {
  // Initialize state from localStorage synchronously
  const [user, setUser] = useState(() => getStoredUser());
  const [isLoading] = useState(false);

  const login = (email, name, authKey) => {
    localStorage.setItem('authKey', authKey);
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userName', name);
    setUser({ email, name, authKey });
  };

  const logout = () => {
    localStorage.removeItem('authKey');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('savedDevices');
    setUser(null);
  };

  const isLoggedIn = () => {
    return user !== null && user.authKey;
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, isLoggedIn }}>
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
