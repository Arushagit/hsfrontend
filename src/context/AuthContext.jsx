import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/endpoints';

const AuthContext = createContext(null);

function extractUser(data) {
  if (!data) return null;
  if (data.user && typeof data.user === 'object') return data.user;
  return data;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user_data');
      return saved ? extractUser(JSON.parse(saved)) : null;
    } catch {
      localStorage.removeItem('user_data');
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  // Sync profile on mount if token exists
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      authApi
        .getProfile()
        .then((res) => {
          const profileData = extractUser(res.data?.data || res.data);
          setUser(profileData);
          localStorage.setItem('user_data', JSON.stringify(profileData));
        })
        .catch(() => {
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }

    const handleLogoutEvent = () => logout();
    window.addEventListener('auth:logout', handleLogoutEvent);
    return () => window.removeEventListener('auth:logout', handleLogoutEvent);
  }, []);

  const login = async (phone, password) => {
    const res = await authApi.login(phone, password);
    const data = res.data?.data || res.data;
    const { access, refresh } = data;
    const userData = extractUser(data);

    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user_data', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const loginWithEmailOtp = async (email, otp) => {
    const res = await authApi.verifyEmailOtp(email, otp, 'login');
    const data = res.data?.data || res.data;
    const access = data.access || data.tokens?.access;
    const refresh = data.refresh || data.tokens?.refresh;
    const userData = extractUser(data);

    if (access) localStorage.setItem('access_token', access);
    if (refresh) localStorage.setItem('refresh_token', refresh);
    if (userData) {
      localStorage.setItem('user_data', JSON.stringify(userData));
      setUser(userData);
    }
    return userData;
  };

  const registerClient = async (formData) => {
    const res = await authApi.registerClient(formData);
    const data = res.data?.data || res.data;
    const { access, refresh } = data;
    const userData = extractUser(data);

    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user_data', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const registerProvider = async (formData) => {
    const res = await authApi.registerProvider(formData);
    const data = res.data?.data || res.data;
    const { access, refresh } = data;
    const userData = extractUser(data);

    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user_data', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_data');
    setUser(null);
  };

  const toggleOnline = async (is_online, coords = null) => {
    const activeUser = extractUser(user);
    if (!activeUser) return;

    let payload = { is_online };
    if (coords && coords.lat && coords.lng) {
      payload.current_lat = coords.lat;
      payload.current_lng = coords.lng;
    } else if (is_online && navigator.geolocation) {
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 });
        });
        payload.current_lat = parseFloat(pos.coords.latitude.toFixed(6));
        payload.current_lng = parseFloat(pos.coords.longitude.toFixed(6));
      } catch {
        // Fallback default coordinates if GPS unavailable
        if (activeUser.provider_profile?.current_lat) {
          payload.current_lat = activeUser.provider_profile.current_lat;
          payload.current_lng = activeUser.provider_profile.current_lng;
        } else {
          payload.current_lat = 13.082700;
          payload.current_lng = 80.270700;
        }
      }
    }

    const res = await authApi.toggleOnline(payload);
    const updated = {
      ...activeUser,
      provider_profile: {
        ...(activeUser.provider_profile || {}),
        is_online,
        ...(payload.current_lat ? { current_lat: payload.current_lat, current_lng: payload.current_lng } : {}),
      },
    };
    setUser(updated);
    localStorage.setItem('user_data', JSON.stringify(updated));
    return res.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isClient: user?.role === 'client',
        isProvider: user?.role === 'provider',
        isAdmin: user?.role === 'admin' || user?.is_staff,
        login,
        loginWithEmailOtp,
        registerClient,
        registerProvider,
        logout,
        toggleOnline,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
