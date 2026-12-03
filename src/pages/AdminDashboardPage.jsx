import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  DollarSign,
  TrendingUp,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  ShieldAlert,
  Star,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { adminApi } from '../api/endpoints';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [kycProviders, setKycProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [kycActionLoading, setKycActionLoading] = useState(null);
  const [notice, setNotice] = useState('');

  const fetchAdminData = async () => {
    try {
      const [dashRes, trendsRes, kycRes] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getBookingAnalytics(14),
        adminApi.getKycProviders({ kyc_status: 'pending' }),
      ]);

      setStats(dashRes.data);
      setTrends(trendsRes.data?.trends || []);
      setKycProviders(kycRes.data?.data || kycRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleApproveKyc = async (providerId) => {
    setKycActionLoading(providerId);
    try {
      await adminApi.approveKyc(providerId);
      setNotice('Provider KYC Approved successfully!');
      fetchAdminData();
    } catch (err) {
      alert('Could not approve provider.');
    } finally {
      setKycActionLoading(null);
    }
  };

  const handleRejectKyc = async (providerId) => {
    const reason = window.prompt('Please enter the rejection reason:');
    if (!reason) return;
    setKycActionLoading(providerId);
    try {
      await adminApi.rejectKyc(providerId, reason);
      setNotice('Provider KYC Rejected.');
      fetchAdminData();
    } catch (err) {
      alert('Could not reject provider.');
    } finally {
      setKycActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-xs text-slate-500 font-semibold">Aggregating platform intelligence...</p>
      </div>
    );
  }

  const fin = stats?.financials || {};
  const bk = stats?.bookings || {};
  const prov = stats?.providers || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-600">
            Executive Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
            Platform Analytics & KPI Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time financial volume, matching health, and provider compliance
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-2xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Stats
        </button>
      </div>

      {notice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {notice}
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* GMV */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Gross Merchandise (GMV)</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
              ₹
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900">₹{Number(fin.total_gmv || 0).toFixed(2)}</p>
          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Total paid volume captured
          </span>
        </div>

        {/* Platform Commission Revenue */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Net Platform Revenue</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-sm">
              15%
            </div>
          </div>
          <p className="text-2xl font-black text-purple-600">
            ₹{Number(fin.platform_revenue || 0).toFixed(2)}
          </p>
          <span className="text-[11px] text-slate-500">Net platform fees earned</span>
        </div>

        {/* Bookings & Completion */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Completed Bookings</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm">
              ✓
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900">{bk.completed || 0}</p>
          <span className="text-[11px] text-emerald-600 font-semibold">
            {bk.completion_rate_pct}% completion rate ({bk.total} total)
          </span>
        </div>

        {/* Active Providers & Rating */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Provider Health</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center font-bold text-sm">
              ★
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-black text-slate-900">{prov.online || 0}</p>
            <span className="text-xs text-emerald-600 font-bold">Online Now</span>
          </div>
          <span className="text-[11px] text-slate-500 flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {prov.platform_avg_rating || '5.0'} platform average rating
          </span>
        </div>
      </div>

      {/* Top Services & Booking Volume Trend Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Services */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-600" />
            Top Booked Services
          </h3>

          <div className="divide-y divide-slate-100">
            {stats?.top_services?.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No completed bookings yet.</p>
            ) : (
              stats?.top_services?.map((svc, i) => (
                <div key={i} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-900">{svc.sub_service__name}</span>
                    <p className="text-[11px] text-slate-400">{svc.sub_service__category__name}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-900">{svc.completed_count} orders</span>
                    <p className="text-[11px] text-emerald-600 font-semibold">₹{svc.total_volume}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 14-Day Trends Table / Visual Bars */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-purple-600" />
            Recent Daily Trends (Last 14 Days)
          </h3>

          <div className="space-y-3">
            {trends.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No booking trends recorded yet.</p>
            ) : (
              trends.slice(-6).map((t, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{t.date}</span>
                    <span>
                      {t.completed} completed / {t.total} total
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className="bg-indigo-600 h-full"
                      style={{ width: `${Math.min(100, (t.completed / (t.total || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* KYC Verification Queue */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            Pending Provider KYC Verification Queue ({kycProviders.length})
          </h3>
          <span className="text-xs text-slate-500">Requires Admin Document Review</span>
        </div>

        {kycProviders.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            ✓ All provider KYC documents are currently verified. No pending applications.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {kycProviders.map((p) => (
              <div
                key={p.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{p.name}</h4>
                  <p className="text-xs text-slate-500">
                    Phone: {p.phone} • Experience: {p.provider_profile?.years_of_experience || 3} Years
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Bank Account: {p.provider_profile?.bank_account_number || 'On File'} • IFSC: {p.provider_profile?.bank_ifsc || 'HDFC0001234'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleApproveKyc(p.id)}
                    disabled={kycActionLoading === p.id}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-2xs disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Approve KYC
                  </button>
                  <button
                    onClick={() => handleRejectKyc(p.id)}
                    disabled={kycActionLoading === p.id}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
