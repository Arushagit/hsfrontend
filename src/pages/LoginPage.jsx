import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Wrench,
  Phone,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/endpoints';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, setUser } = useAuth();

  // mode: 'password' | 'email_otp'
  const [mode, setMode] = useState('email_otp');

  // Fields
  const [identifier, setIdentifier] = useState('rahul@client.in'); // Phone or Email for password login
  const [password, setPassword] = useState('pass1234');
  const [showPassword, setShowPassword] = useState(false);

  // Email verification state
  const [email, setEmail] = useState('rahul@client.in');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const redirectPath = searchParams.get('redirect') || '/';

  // Cooldown timer
  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const userData = await login(identifier.trim(), password);
      if (userData.role === 'provider') {
        navigate('/provider');
      } else if (userData.role === 'admin') {
        navigate('/admin');
      } else {
        navigate(redirectPath);
      }
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.detail ||
          'Invalid phone/email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmailOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setSuccessMsg('');

    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail || !targetEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.sendEmailOtp(targetEmail, 'login');
      setOtpSent(true);
      setCooldown(60);
      setSuccessMsg(`Verification code sent to ${targetEmail}. Please check your inbox.`);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.detail ||
          'Failed to send verification code. Please make sure your email is registered.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail) {
      setError('Email address is required.');
      return;
    }
    if (!otp || otp.trim().length < 4) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.verifyEmailOtp(targetEmail, otp.trim(), 'login');
      const data = res.data?.data || res.data;
      const token = data.access || data.tokens?.access;
      const refresh = data.refresh || data.tokens?.refresh;
      const user = data.user;

      if (token) {
        localStorage.setItem('access_token', token);
        if (refresh) localStorage.setItem('refresh_token', refresh);
        if (user) {
          localStorage.setItem('user_data', JSON.stringify(user));
          setUser(user);
        }
      }

      setSuccessMsg('Email verified successfully! Logging you in...');
      setTimeout(() => {
        if (user?.role === 'provider') {
          navigate('/provider');
        } else if (user?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate(redirectPath);
        }
      }, 500);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.detail ||
          'Invalid or expired verification code.'
      );
    } finally {
      setLoading(false);
    }
  };

  const setDemoUser = (userEmail, userPhone) => {
    setEmail(userEmail);
    setIdentifier(userEmail);
    setPassword('pass1234');
    setError('');
    setSuccessMsg('');
    setOtp('');
    setOtpSent(false);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-50/50">
      <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200/90 shadow-2xl p-8 space-y-6 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brand header */}
        <div className="text-center space-y-2 relative">
          <div className="w-14 h-14 rounded-2xl gradient-primary text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/25 ring-4 ring-indigo-50">
            <Wrench className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome Back</h1>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Sign in with email verification or password to manage bookings and services
          </p>
        </div>

        {/* Mode Switcher: Email Verification vs Password */}
        <div className="flex p-1.5 rounded-2xl bg-slate-100/90 text-xs font-semibold border border-slate-200/60">
          <button
            type="button"
            onClick={() => {
              setMode('email_otp');
              setError('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              mode === 'email_otp'
                ? 'bg-white text-indigo-700 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email Verification</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('password');
              setError('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              mode === 'password'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Password Sign In</span>
          </button>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-700 text-xs flex items-start gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span className="leading-relaxed font-medium">{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs flex items-start gap-2.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span className="leading-relaxed font-medium">{successMsg}</span>
          </div>
        )}

        {/* Email Verification Form */}
        {mode === 'email_otp' ? (
          <div className="space-y-4">
            <form onSubmit={otpSent ? handleVerifyEmailOtp : handleSendEmailOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Registered Email Address
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (otpSent) setOtpSent(false);
                      }}
                      placeholder="e.g. rahul@client.in"
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendEmailOtp}
                    disabled={loading || cooldown > 0}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 disabled:opacity-50 shrink-0 transition-colors flex items-center gap-1.5"
                  >
                    {loading && !otpSent ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Mail className="w-3.5 h-3.5" />
                    )}
                    <span>{cooldown > 0 ? `${cooldown}s` : otpSent ? 'Resend' : 'Send Code'}</span>
                  </button>
                </div>
              </div>

              {otpSent && (
                <div className="space-y-3 pt-1 animate-in fade-in slide-in-from-top-2">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Enter 6-Digit Email Verification Code
                      </label>
                      <span className="text-[11px] text-indigo-600 font-medium">Valid for 10 min</span>
                    </div>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        maxLength={6}
                        autoFocus
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="123456"
                        className="w-full pl-9 pr-3.5 py-2.5 text-sm font-mono tracking-widest text-slate-900 font-bold rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-slate-300"
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                      Code sent to your email inbox
                    </span>
                    <button
                      type="button"
                      onClick={handleSendEmailOtp}
                      disabled={loading || cooldown > 0}
                      className="text-indigo-600 font-bold hover:underline disabled:opacity-50"
                    >
                      {cooldown > 0 ? `Resend (${cooldown}s)` : 'Resend Code'}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || (!otpSent && !email)}
                className="w-full py-3 rounded-xl text-xs font-bold text-white gradient-primary shadow-md shadow-indigo-500/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{otpSent ? 'Verifying Code...' : 'Sending Verification Code...'}</span>
                  </>
                ) : otpSent ? (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify Email & Sign In</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    <span>Send Verification Code</span>
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Password Login Form */
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Number or Email Address
              </label>
              <div className="relative">
                {identifier.includes('@') ? (
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                ) : (
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                )}
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="rahul@client.in or +919876543210"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[11px] text-slate-500 hover:text-indigo-600 flex items-center gap-1"
                >
                  {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>{showPassword ? 'Hide' : 'Show'}</span>
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-xs font-bold text-white gradient-primary shadow-md shadow-indigo-500/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Quick Demo Logins Bar */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Quick Test Accounts
            </p>
            <span className="text-[10px] text-indigo-500 font-semibold bg-indigo-50 px-2 py-0.5 rounded-md">
              1-Click Fill
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setDemoUser('rahul@client.in', '+919876543210')}
              className="px-2 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all group"
            >
              <span className="block text-[11px] font-bold text-slate-800 group-hover:text-indigo-600">
                Client
              </span>
              <span className="block text-[9px] text-slate-400 truncate">rahul@client.in</span>
            </button>
            <button
              type="button"
              onClick={() => setDemoUser('rajesh.kumar@provider.in', '+919876543211')}
              className="px-2 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all group"
            >
              <span className="block text-[11px] font-bold text-slate-800 group-hover:text-indigo-600">
                Provider
              </span>
              <span className="block text-[9px] text-slate-400 truncate">rajesh.kumar@...</span>
            </button>
            <button
              type="button"
              onClick={() => setDemoUser('admin@homeserve.in', '+919876543212')}
              className="px-2 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all group"
            >
              <span className="block text-[11px] font-bold text-slate-800 group-hover:text-indigo-600">
                Admin
              </span>
              <span className="block text-[9px] text-slate-400 truncate">admin@homeserve.in</span>
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-indigo-600 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
