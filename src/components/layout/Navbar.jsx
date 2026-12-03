import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wrench,
  Search,
  MapPin,
  Bell,
  User as UserIcon,
  LogOut,
  Calendar,
  Briefcase,
  BarChart3,
  ChevronDown,
  CheckCircle2,
  Clock,
  Crosshair,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { addressApi } from '../../api/endpoints';

export default function Navbar() {
  const { user, isAuthenticated, isProvider, isAdmin, logout, toggleOnline } = useAuth();
  const { unreadCount, notifications, isOpen, setIsOpen, markAsRead, markAllAsRead, fetchNotifications } = useNotifications();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [locationMenuOpen, setLocationMenuOpen] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [location, setLocation] = useState(() => localStorage.getItem('user_location') || 'Tamil Nadu');
  const navigate = useNavigate();

  const handleDetectLocation = () => {
    if (!navigator.geolocation) return;
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await addressApi.reverseGeocode(latitude, longitude);
          const data = res.data?.data || res.data;
          const label = data.city && data.state ? `${data.city}, ${data.state}` : data.city || data.state || 'Tamil Nadu';
          setLocation(label);
          localStorage.setItem('user_location', label);
        } catch {
          setLocation('Tamil Nadu');
        } finally {
          setDetectingLocation(false);
          setLocationMenuOpen(false);
        }
      },
      () => {
        setDetectingLocation(false);
        setLocation('Tamil Nadu');
        setLocationMenuOpen(false);
      },
      { timeout: 8000 }
    );
  };

  const handleSelectCity = (cityName) => {
    setLocation(cityName);
    localStorage.setItem('user_location', cityName);
    setLocationMenuOpen(false);
  };

  const handleToggleNotifications = () => {
    if (!isOpen) {
      fetchNotifications();
    }
    setIsOpen(!isOpen);
    setUserMenuOpen(false);
  };

  const [togglingOnline, setTogglingOnline] = useState(false);

  const handleOnlineToggle = async () => {
    const currentState = user?.provider_profile?.is_online ?? false;
    try {
      setTogglingOnline(true);
      await toggleOnline(!currentState);
    } catch (err) {
      console.error('Navbar toggle online error:', err);
    } finally {
      setTogglingOnline(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 bg-clip-text text-transparent">
                HomeServe
              </span>
              <span className="hidden sm:inline-block text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full ml-1.5 border border-indigo-200">
                PRO
              </span>
            </div>
          </Link>

          {/* Location Selector with Live Geolocation Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLocationMenuOpen(!locationMenuOpen)}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold cursor-pointer transition-colors border border-slate-200 shadow-2xs"
            >
              <MapPin className="w-3.5 h-3.5 text-indigo-600" />
              <span>{location}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {locationMenuOpen && (
              <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95">
                <button
                  onClick={handleDetectLocation}
                  disabled={detectingLocation}
                  className="w-full text-left p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 text-xs font-bold flex items-center gap-2 transition-colors mb-2"
                >
                  {detectingLocation ? (
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                  ) : (
                    <Crosshair className="w-4 h-4 text-indigo-600" />
                  )}
                  <span>{detectingLocation ? 'Detecting GPS...' : 'Detect My Live Location'}</span>
                </button>

                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">Popular Cities</p>
                {['Tamil Nadu', 'Chennai, Tamil Nadu', 'Mumbai, Maharashtra', 'Bengaluru, Karnataka', 'Delhi NCR'].map((city) => (
                  <button
                    key={city}
                    onClick={() => handleSelectCity(city)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center justify-between transition-colors"
                  >
                    <span>{city}</span>
                    {location === city && <span className="text-indigo-600 font-bold">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link to="/#services" className="hover:text-indigo-600 transition-colors">
              Services
            </Link>
            {isAuthenticated && (
              <Link to="/my-bookings" className="hover:text-indigo-600 transition-colors">
                My Bookings
              </Link>
            )}
            {isProvider && (
              <Link to="/provider" className="hover:text-indigo-600 transition-colors flex items-center gap-1.5 text-indigo-600 font-semibold">
                <Briefcase className="w-4 h-4" />
                Provider Jobs
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" className="hover:text-indigo-600 transition-colors flex items-center gap-1.5 text-purple-600 font-semibold">
                <BarChart3 className="w-4 h-4" />
                Admin KPI
              </Link>
            )}
          </nav>

          {/* Right Action Icons & Auth */}
          <div className="flex items-center gap-3">
            {/* Provider Online/Offline Switch */}
            {isProvider && (
              <button
                onClick={handleOnlineToggle}
                disabled={togglingOnline}
                title={user?.provider_profile?.is_online ? 'Click to go Offline' : 'Click to go Online'}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all border cursor-pointer ${
                  user?.provider_profile?.is_online
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm hover:bg-emerald-100'
                    : 'bg-slate-100 text-slate-500 border-slate-300 hover:bg-slate-200'
                } disabled:opacity-50`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    user?.provider_profile?.is_online
                      ? 'bg-emerald-500 animate-pulse'
                      : 'bg-slate-400'
                  }`}
                />
                {togglingOnline
                  ? 'Updating...'
                  : user?.provider_profile?.is_online
                  ? 'Online (Ready)'
                  : 'Offline'}
              </button>
            )}

            {/* Notification Bell */}
            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={handleToggleNotifications}
                  className="relative p-2 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {isOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl glass-panel shadow-2xl border border-slate-200 bg-white py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800 text-sm">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full font-medium">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-slate-400 text-sm">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            onClick={() => !n.is_read && markAsRead(n.id)}
                            className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer ${
                              !n.is_read ? 'bg-indigo-50/40' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                              {!n.is_read && (
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2">{n.body}</p>
                            <span className="text-[10px] text-slate-400 mt-1.5 block">
                              {new Date(n.created_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Profile / Auth State */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setUserMenuOpen(!userMenuOpen);
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-700"
                >
                  <div className="w-8 h-8 rounded-full gradient-primary text-white font-bold text-xs flex items-center justify-center ring-2 ring-indigo-200">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl glass-panel shadow-2xl border border-slate-200 bg-white py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.phone}</p>
                      <span className="inline-block mt-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {user?.role}
                      </span>
                    </div>

                    <Link
                      to="/my-bookings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Calendar className="w-4 h-4 text-slate-400" />
                      My Bookings
                    </Link>

                    {isProvider && (
                      <Link
                        to="/provider"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-indigo-600 font-medium hover:bg-indigo-50/50 transition-colors"
                      >
                        <Briefcase className="w-4 h-4" />
                        Provider Dashboard
                      </Link>
                    )}

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-purple-600 font-medium hover:bg-purple-50/50 transition-colors"
                      >
                        <BarChart3 className="w-4 h-4" />
                        Admin KPI Dashboard
                      </Link>
                    )}

                    <div className="border-t border-slate-100 my-1" />

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="flex items-center gap-2.5 w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white gradient-primary shadow-sm shadow-indigo-500/30 hover:opacity-95 transition-opacity"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
