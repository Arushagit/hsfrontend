import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Radio,
  Clock,
  MapPin,
  CheckCircle,
  Car,
  KeyRound,
  CheckCheck,
  CreditCard,
  DollarSign,
  Star,
  MessageSquare,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { bookingsApi, paymentsApi, reviewsApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

export default function ProviderDashboardPage() {
  const { user, isProvider, toggleOnline } = useAuth();

  const [activeJobs, setActiveJobs] = useState([]);
  const [broadcastJobs, setBroadcastJobs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [otpInputs, setOtpInputs] = useState({});
  const [replyInput, setReplyInput] = useState('');
  const [selectedReviewId, setSelectedReviewId] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [togglingOnline, setTogglingOnline] = useState(false);

  const isOnline = user?.provider_profile?.is_online ?? false;

  const handleToggleOnline = async () => {
    setTogglingOnline(true);
    setError('');
    try {
      await toggleOnline(!isOnline);
      setNotice(
        !isOnline
          ? 'You are now ONLINE and accepting new booking dispatches!'
          : 'You are now OFFLINE. New client requests will be paused.'
      );
    } catch (err) {
      console.error('Failed to toggle online status:', err);
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.detail ||
        'Failed to update online status. Please check account approval.';
      setError(msg);
    } finally {
      setTogglingOnline(false);
    }
  };

  const fetchDashboardData = async () => {
    try {
      // 1. Fetch assigned bookings for provider
      const myBookingsRes = await bookingsApi.getMyBookings();
      const myJobs = myBookingsRes.data?.data || myBookingsRes.data || [];
      const ongoing = myJobs.filter((b) => !['cancelled'].includes(b.status));
      setActiveJobs(ongoing);

      // 2. Fetch reviews
      if (user?.id) {
        const revRes = await reviewsApi.getReviews({ provider: user.id });
        setReviews(revRes.data?.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 12000); // 12s poll
    return () => clearInterval(interval);
  }, [user]);

  // Actions
  const handleDepart = async (jobId) => {
    setActionLoading(jobId);
    setError('');
    try {
      await bookingsApi.departBooking(jobId);
      setNotice('Marked as En Route to client doorstep.');
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not update status to departed.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleArrive = async (jobId) => {
    setActionLoading(jobId);
    setError('');
    try {
      await bookingsApi.arriveBooking(jobId);
      setNotice('Marked as Arrived! Please collect the 6-digit OTP from client.');
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not update status to arrived.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleVerifyOtp = async (jobId) => {
    const otp = otpInputs[jobId];
    if (!otp || otp.length !== 6) {
      setError('Please enter the full 6-digit OTP provided by the client.');
      return;
    }
    setActionLoading(jobId);
    setError('');
    try {
      await bookingsApi.verifyOtp(jobId, otp);
      setNotice('OTP Verified successfully! Service is now In Progress.');
      setOtpInputs({ ...otpInputs, [jobId]: '' });
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Invalid or expired OTP. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleComplete = async (jobId) => {
    setActionLoading(jobId);
    setError('');
    try {
      await bookingsApi.completeBooking(jobId);
      setNotice('Service marked as Completed! Client invoice generated.');
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not complete booking.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCashCollect = async (jobId) => {
    setActionLoading(jobId);
    setError('');
    try {
      await paymentsApi.cashCollect(jobId);
      setNotice('Cash on Delivery marked as collected! Payout reconciled.');
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to collect cash.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReplyReview = async (reviewId) => {
    if (!replyInput.trim()) return;
    try {
      await reviewsApi.replyToReview(reviewId, replyInput.trim());
      setSelectedReviewId(null);
      setReplyInput('');
      fetchDashboardData();
    } catch (err) {
      setError('Failed to post reply.');
    }
  };

  const totalEarnings = activeJobs
    .filter((j) => j.status === 'completed')
    .reduce((sum, j) => sum + Number(j.provider_payout || 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Top Banner: Status & KPI Cards */}
      <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-xl flex flex-wrap items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{user?.name}</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-semibold uppercase tracking-wider border border-slate-700">
              Verified Pro
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Service Domain: {user?.provider_profile?.primary_category?.name || 'Home Maintenance'}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right px-4 border-r border-slate-800">
            <span className="text-[11px] text-slate-400">Total Jobs Done</span>
            <p className="text-xl font-bold text-white">
              {user?.provider_profile?.total_ratings || activeJobs.filter((j) => j.status === 'completed').length}
            </p>
          </div>

          <div className="text-right px-4 border-r border-slate-800">
            <span className="text-[11px] text-slate-400">Average Rating</span>
            <p className="text-xl font-bold text-amber-400 flex items-center justify-end gap-1">
              <Star className="w-4 h-4 fill-amber-400" />
              {user?.provider_profile?.rating_avg || '5.0'}
            </p>
          </div>

          {/* Online Toggle Button */}
          <button
            onClick={handleToggleOnline}
            disabled={togglingOnline}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2.5 shadow-md cursor-pointer ${
              isOnline
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/25 ring-2 ring-emerald-400/40'
                : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700'
            } disabled:opacity-50`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isOnline ? 'bg-white animate-pulse' : 'bg-slate-500'
              }`}
            />
            {togglingOnline
              ? 'Updating...'
              : isOnline
              ? 'ONLINE (Accepting Jobs)'
              : 'GO ONLINE'}
          </button>
        </div>
      </div>

      {/* Notifications / Alerts banner */}
      {notice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice('')} className="text-emerald-600 hover:text-emerald-900">
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-rose-600 hover:text-rose-900">
            ✕
          </button>
        </div>
      )}

      {/* Active Jobs Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            Active Service Jobs ({activeJobs.filter((j) => j.status !== 'completed').length})
          </h2>
          <button
            onClick={fetchDashboardData}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>

        {activeJobs.filter((j) => j.status !== 'completed').length === 0 ? (
          <div className="p-10 rounded-3xl bg-white border border-slate-200 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-sm font-bold text-slate-700">Waiting for New Job Broadcasts</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {isOnline
                ? 'Your status is Online. You will receive notifications as soon as clients in your area place a booking.'
                : 'You are currently Offline. Turn your status Online above to start receiving jobs.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeJobs
              .filter((j) => j.status !== 'completed')
              .map((job) => (
                <div
                  key={job.id}
                  className="p-6 rounded-3xl bg-white border-2 border-indigo-100 shadow-md space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                        Job #{job.id.slice(0, 8)}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                        {job.sub_service?.name}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {job.address_snapshot?.street || job.client_address} (
                        {job.address_snapshot?.city || 'Mumbai'})
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 font-medium">Your Payout</span>
                      <p className="text-xl font-black text-emerald-600">₹{job.provider_payout}</p>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {job.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Client Notes & Details */}
                  {job.form_answers && Object.keys(job.form_answers).length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                      <span className="font-bold text-slate-800 block mb-1">Client Questionnaire Answers:</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600">
                        {Object.entries(job.form_answers).map(([k, v]) => (
                          <div key={k}>
                            <span className="font-semibold capitalize">{k.replace(/_/g, ' ')}: </span>
                            <span>{String(v)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Step Action Buttons */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {/* 1. Accepted -> Depart */}
                    {job.status === 'accepted' && (
                      <button
                        onClick={() => handleDepart(job.id)}
                        disabled={actionLoading === job.id}
                        className="px-5 py-2.5 rounded-xl text-xs font-bold text-white gradient-primary shadow-sm hover:opacity-95 disabled:opacity-50 flex items-center gap-2"
                      >
                        <Car className="w-4 h-4" />
                        {actionLoading === job.id ? 'Updating...' : 'I Am Departing (En Route)'}
                      </button>
                    )}

                    {/* 2. En Route -> Arrived */}
                    {job.status === 'provider_en_route' && (
                      <button
                        onClick={() => handleArrive(job.id)}
                        disabled={actionLoading === job.id}
                        className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-sm disabled:opacity-50 flex items-center gap-2"
                      >
                        <MapPin className="w-4 h-4" />
                        {actionLoading === job.id ? 'Updating...' : 'I Have Arrived at Doorstep'}
                      </button>
                    )}

                    {/* 3. Arrived -> Enter 6-digit OTP */}
                    {job.status === 'arrived' && (
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="Enter Client 6-Digit OTP"
                          value={otpInputs[job.id] || ''}
                          onChange={(e) =>
                            setOtpInputs({ ...otpInputs, [job.id]: e.target.value })
                          }
                          className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono tracking-widest text-slate-800 focus:ring-2 focus:ring-indigo-500 uppercase"
                        />
                        <button
                          onClick={() => handleVerifyOtp(job.id)}
                          disabled={actionLoading === job.id}
                          className="px-4 py-2 rounded-xl text-xs font-bold text-white gradient-primary hover:opacity-95 disabled:opacity-50 flex items-center gap-1.5"
                        >
                          <KeyRound className="w-4 h-4" />
                          Verify & Start Job
                        </button>
                      </div>
                    )}

                    {/* 4. In Progress -> Complete Job */}
                    {job.status === 'in_progress' && (
                      <button
                        onClick={() => handleComplete(job.id)}
                        disabled={actionLoading === job.id}
                        className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm disabled:opacity-50 flex items-center gap-2"
                      >
                        <CheckCheck className="w-4 h-4" />
                        {actionLoading === job.id ? 'Completing...' : 'Service Finished (Complete Job)'}
                      </button>
                    )}

                    <a
                      href={`tel:${job.client?.phone}`}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                    >
                      Call Client ({job.client?.phone || 'Customer'})
                    </a>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Completed Jobs & Cash Collect (COD) */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Recent Completed Jobs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeJobs
            .filter((j) => j.status === 'completed')
            .slice(0, 6)
            .map((job) => {
              const isPaid = job.payment?.status === 'captured';
              return (
                <div
                  key={job.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{job.sub_service?.name}</h4>
                      <p className="text-xs text-slate-500">Client: {job.client?.name}</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">
                      ₹{job.provider_payout} earned
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-xs text-slate-500">
                      Status:{' '}
                      <strong className={isPaid ? 'text-emerald-600' : 'text-amber-600'}>
                        {isPaid ? 'Paid' : 'Payment Pending'}
                      </strong>
                    </span>

                    {!isPaid && (
                      <button
                        onClick={() => handleCashCollect(job.id)}
                        disabled={actionLoading === job.id}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 transition-colors"
                      >
                        Confirm Cash Collected (COD)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Customer Reviews Section with Reply */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Client Ratings & Feedback</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.length === 0 ? (
            <p className="text-xs text-slate-400">No reviews yet.</p>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i <= rev.rating ? 'fill-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                    <span className="text-xs font-bold text-slate-800 ml-1">
                      {rev.rating}.0
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(rev.created_at).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-xs text-slate-700 italic">
                  "{rev.comment || 'Great service.'}"
                </p>

                {rev.provider_reply ? (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-700 block text-[11px]">
                      Your Reply:
                    </span>
                    <p className="text-slate-600 mt-0.5">{rev.provider_reply}</p>
                  </div>
                ) : (
                  <div>
                    {selectedReviewId === rev.id ? (
                      <div className="space-y-2 mt-2">
                        <textarea
                          rows={2}
                          value={replyInput}
                          onChange={(e) => setReplyInput(e.target.value)}
                          placeholder="Write a polite response to your client..."
                          className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleReplyReview(rev.id)}
                            className="px-3 py-1 rounded-lg text-xs font-bold text-white gradient-primary"
                          >
                            Post Reply
                          </button>
                          <button
                            onClick={() => setSelectedReviewId(null)}
                            className="text-xs text-slate-500 hover:text-slate-700"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedReviewId(rev.id);
                          setReplyInput('');
                        }}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Reply to Review
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
