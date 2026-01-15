import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { DevicesProvider } from '@/context/DevicesContext';
import { ThemeProvider } from '@/context/ThemeContext';
import LoginPage from '@/pages/LoginPage';
import DevicesPage from '@/pages/DevicesPage';
import DevicePage from '@/pages/DevicePage';
import DeviceChartsPage from '@/pages/DeviceChartsPage';
import DeviceSchedulePage from '@/pages/DeviceSchedulePage';
import '@/App.css';

// Protected route wrapper
function ProtectedRoute({ children }) {
  const { isLoading, isLoggedIn } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Public route (redirect to devices if logged in)
function PublicRoute({ children }) {
  const { isLoading, isLoggedIn } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  if (isLoggedIn()) {
    return <Navigate to="/devices" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />

      {/* Protected routes */}
      <Route
        path="/devices"
        element={
          <ProtectedRoute>
            <DevicesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/device/:id"
        element={
          <ProtectedRoute>
            <DevicePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/device/:id/charts"
        element={
          <ProtectedRoute>
            <DeviceChartsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/device/:id/schedule"
        element={
          <ProtectedRoute>
            <DeviceSchedulePage />
          </ProtectedRoute>
        }
      />

      {/* Redirect root to devices */}
      <Route path="/" element={<Navigate to="/devices" replace />} />
      
      {/* Catch all - redirect to devices */}
      <Route path="*" element={<Navigate to="/devices" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DevicesProvider>
          <BrowserRouter>
            <AppRoutes />
            <Toaster 
              position="top-center" 
              richColors 
              closeButton
              toastOptions={{
                duration: 4000,
              }}
            />
          </BrowserRouter>
        </DevicesProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
