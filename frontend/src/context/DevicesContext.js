import React, { createContext, useContext, useState, useCallback } from 'react';

const DevicesContext = createContext(null);

export const DevicesProvider = ({ children }) => {
  // Saved devices (local storage) - devices attached to user locally
  const [savedDevices, setSavedDevices] = useState(() => {
    const saved = localStorage.getItem('savedDevices');
    return saved ? JSON.parse(saved) : {};
  });

  // Save device to local storage
  const saveDevice = useCallback((id, guid, type) => {
    setSavedDevices(prev => {
      const updated = {
        ...prev,
        [id]: { myId: id, GUID: guid, type }
      };
      localStorage.setItem('savedDevices', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Remove device from local storage
  const removeDevice = useCallback((id) => {
    setSavedDevices(prev => {
      const updated = { ...prev };
      delete updated[id];
      localStorage.setItem('savedDevices', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Get saved device
  const getSavedDevice = useCallback((id) => {
    return savedDevices[id] || null;
  }, [savedDevices]);

  // Check if device is saved
  const isDeviceSaved = useCallback((id) => {
    return !!savedDevices[id];
  }, [savedDevices]);

  return (
    <DevicesContext.Provider value={{
      savedDevices,
      saveDevice,
      removeDevice,
      getSavedDevice,
      isDeviceSaved,
    }}>
      {children}
    </DevicesContext.Provider>
  );
};

export const useDevices = () => {
  const context = useContext(DevicesContext);
  if (!context) {
    throw new Error('useDevices must be used within a DevicesProvider');
  }
  return context;
};
