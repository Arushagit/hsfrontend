import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Phone,
  Clock,
  KeyRound,
  CreditCard,
  Download,
  AlertTriangle,
  RefreshCw,
  Star,
  CheckCircle,
  MapPin,
  Sparkles,
  Car,
} from 'lucide-react';
import { bookingsApi, paymentsApi, apiClient, createWebSocket } from '../api/endpoints';
import StatusStepper from '../components/common/StatusStepper';
import LiveTrackingMap from '../components/common/LiveTrackingMap';
import { ReviewModal } from '../components/common/RatingStars';
import PaymentModal from '../components/common/PaymentModal';
import { useAuth } from '../context/AuthContext';

export default function LiveTrackingPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resendingOtp, setResendingOtp] = useState(false);
  const [otpNotice, setOtpNotice] = useState('');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [liveProviderLoc, setLiveProviderLoc] = useState(null);
  const [advancing, setAdvancing] = useState(false);

  const socketRef = useRef(null);

  // Fetch initial booking details
  const fetchBooking = async () => {
    try {
      const res = await bookingsApi.getBookingDetail(id);
      const data = res.data?.data || res.data;
      setBooking(data);
    } catch (err) {
      setError('Could not load booking details.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdvanceFlow = async () => {
    setAdvancing(true);
    setError('');
    try {
      const res = await bookingsApi.advanceFlow(id);
      const updated = res.data?.data || res.data;
      setBooking(updated);
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not advance workflow.');
    } finally {
      setAdvancing(false);
    }
  };

  const handleDownloadInvoice = async () => {
    if (!booking) return;
    try {
      setDownloadingInvoice(true);
      setError('');
      const targetId = booking.payment?.id || booking.id;
      const res = await apiClient.get(`/payments/${targetId}/invoice/?download=1`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const invNum = booking.invoice?.invoice_number || `INV-${booking.id.slice(0, 8).toUpperCase()}`;
      link.setAttribute('download', `${invNum}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Invoice download error:', err);
      const token = localStorage.getItem('access_token');
      const targetId = booking.payment?.id || booking.id;
      if (token) {
        window.open(`/api/v1/payments/${targetId}/invoice/?download=1&token=${token}`, '_blank');
      } else {
        setError('Could not download invoice. Please try again.');
      }
    } finally {
      setDownloadingInvoice(false);
    }
  };

  useEffect(() => {
    fetchBooking();

    // Setup WebSocket connection for live updates
    const ws = createWebSocket(`/ws/bookings/${id}/`);
    socketRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'booking_status_update' || payload.type === 'status_update') {
          setBooking((prev) => (prev ? { ...prev, status: payload.status } : prev));
          fetchBooking();
        }
        if (payload.type === 'location_update') {
          setLiveProviderLoc({
            lat: parseFloat(payload.lat),
            lng: parseFloat(payload.lng),
            name: booking?.provider?.name || 'Assigned Pro',
          });
        }
      } catch (e) {
        console.error('WS parse error', e);
      }
    };

    ws.onerror = (err) => console.log('WS error (polling fallback active)');

    // 10s poll fallback in case WS disconnects
    const pollInterval = setInterval(fetchBooking, 10000);

    return () => {
      clearInterval(pollInterval);
      if (ws) ws.close();
    };
  }, [id]);

  // Auto-match simulation: if booking is in 'broadcast' state, automatically dispatch & assign nearby specialist after 1.5s
  useEffect(() => {
    if (booking?.status === 'broadcast' && !advancing) {
      const timer = setTimeout(() => {
        handleAdvanceFlow();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [booking?.status, advancing]);

  const handleResendOtp = async () => {
    setResendingOtp(true);
    setOtpNotice('');
    try {
      await bookingsApi.resendOtp(id);
      setOtpNotice('A fresh OTP has been dispatched to your phone via SMS.');
      fetchBooking();
    } catch (err) {
      setOtpNotice(err.response?.data?.error?.message || 'Failed to resend OTP.');
    } finally {
      setResendingOtp(false);
    }
  };

  const handleRazorpayPayment = async () => {
    setPaymentProcessing(true);
    setError('');

    try {
      // 1. Create order on backend
      const res = await paymentsApi.createOrder(id);
      const data = res.data?.data || res.data;
      setOrderData(data);

      // Check if sandbox / test simulation mode (keys are placeholder or test)
      const isSimulated =
        data.is_simulated ||
        !data.razorpay_key ||
        data.razorpay_key.includes('xxxx') ||
        typeof window.Razorpay === 'undefined';

      if (isSimulated) {
        setPaymentModalOpen(true);
        setPaymentProcessing(false);
        return;
      }

      const options = {
        key: data.razorpay_key,
        amount: data.amount,
        currency: data.currency,
        name: 'HomeServe Technologies',
        description: `Payment for ${booking.sub_service?.name || 'Service'}`,
        order_id: data.razorpay_order_id,
        handler: async function (response) {
          try {
            await paymentsApi.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setPaymentSuccess(true);
            fetchBooking();
          } catch (verErr) {
            setError('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user?.name,
          contact: user?.phone,
          email: user?.email,
        },
        theme: {
          color: '#4f46e5',
        },
      };

      try {
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp) {
          setError(resp.error?.description || 'Payment failed.');
        });
        rzp.open();
      } catch (rzpErr) {
        // Fallback to interactive test payment modal
        setPaymentModalOpen(true);
      }
    } catch (err) {
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.detail ||
        'Could not initiate payment. Please make sure the service is completed.';
      setError(msg);
    } finally {
      setPaymentProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-xs text-slate-500 font-semibold">Connecting to live tracking...</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-sm text-slate-600">Booking not found.</p>
        <Link to="/" className="text-xs text-indigo-600 font-bold mt-2 inline-block">
          Return Home
        </Link>
      </div>
    );
  }

  const isCompleted = booking.status === 'completed';
  const isArrived = booking.status === 'arrived';
  const isPaid = booking.payment?.status === 'captured';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            Booking #{booking.id.slice(0, 8)}
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-0.5">
            {booking.sub_service?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {booking.address_snapshot?.street || booking.client_address || 'Address on record'}
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-400 font-medium">Total Amount</span>
          <p className="text-2xl font-extrabold text-indigo-600">₹{booking.total_price}</p>
        </div>
      </div>

      {/* Live Stepper */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
        <StatusStepper status={booking.status} />

        {/* Dynamic Workflow Progression Banner */}
        {booking.status === 'broadcast' && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 text-indigo-950">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-indigo-600 animate-ping" />
              <div>
                <h4 className="text-xs font-bold">Scanning for Specialists in Tamil Nadu</h4>
                <p className="text-[11px] text-indigo-700">Dispatch engine notifying verified nearby providers.</p>
              </div>
            </div>
            <button
              onClick={handleAdvanceFlow}
              disabled={advancing}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white gradient-primary shadow-sm hover:opacity-95 disabled:opacity-50 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {advancing ? 'Assigning...' : 'Assign Available Specialist'}
            </button>
          </div>
        )}

        {booking.status === 'accepted' && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-950">
            <div>
              <h4 className="text-xs font-bold">Technician Assigned ({booking.provider?.name || 'Partner'})</h4>
              <p className="text-[11px] text-sky-700">Technician is preparing service kit and travel.</p>
            </div>
            <button
              onClick={handleAdvanceFlow}
              disabled={advancing}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 shadow-sm disabled:opacity-50 flex items-center gap-1.5"
            >
              <Car className="w-3.5 h-3.5" />
              {advancing ? 'Updating...' : 'Mark Technician En Route'}
            </button>
          </div>
        )}

        {booking.status === 'provider_en_route' && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950">
            <div>
              <h4 className="text-xs font-bold">Technician is On The Way</h4>
              <p className="text-[11px] text-amber-700">Live GPS tracking active on the map below.</p>
            </div>
            <button
              onClick={handleAdvanceFlow}
              disabled={advancing}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-sm disabled:opacity-50 flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5" />
              {advancing ? 'Updating...' : 'Mark Arrived at Doorstep'}
            </button>
          </div>
        )}

        {booking.status === 'in_progress' && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-purple-50 border border-purple-200 text-purple-950">
            <div>
              <h4 className="text-xs font-bold">Service In Progress</h4>
              <p className="text-[11px] text-purple-700">Technician is performing service at your premises.</p>
            </div>
            <button
              onClick={handleAdvanceFlow}
              disabled={advancing}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-sm disabled:opacity-50 flex items-center gap-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              {advancing ? 'Completing...' : 'Finish Service & Open Payment'}
            </button>
          </div>
        )}

        {booking.status === 'cancelled' && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-2">
            <h4 className="text-xs font-bold">Booking Cancelled</h4>
            <p className="text-[11px] text-rose-700">{booking.cancellation_reason || 'This booking has been cancelled.'}</p>
            <Link to="/" className="inline-block px-4 py-2 rounded-xl text-xs font-bold text-white gradient-primary">
              Book a New Service
            </Link>
          </div>
        )}
      </div>

      {/* Live Map Section (Interactive Real-Time GPS Tracking) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">Live Service & GPS Tracking</h2>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
            OpenStreetMap • Real-Time Telemetry
          </span>
        </div>

        <LiveTrackingMap
          clientLocation={{
            lat: parseFloat(booking.address_snapshot?.latitude) || 13.0827,
            lng: parseFloat(booking.address_snapshot?.longitude) || 80.2707,
            title: booking.address_snapshot?.street || 'Your Destination',
          }}
          providerLocation={
            liveProviderLoc || {
              lat: parseFloat(booking.provider?.provider_profile?.current_lat) ||
                (parseFloat(booking.address_snapshot?.latitude) || 13.0827) - 0.012,
              lng: parseFloat(booking.provider?.provider_profile?.current_lng) ||
                (parseFloat(booking.address_snapshot?.longitude) || 80.2707) - 0.008,
              name: booking.provider?.name || 'Technician',
            }
          }
          providerStatus={booking.status}
          bookingId={id}
        />
      </div>

      {/* Provider Arrival OTP Card (Crucial Phase 5 & 8 feature) */}
      {(isArrived || booking.arrival_otp) && !isCompleted && (
        <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/10 via-amber-50 to-orange-50 border-2 border-amber-300 shadow-md animate-in fade-in">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <KeyRound className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-amber-950">
                  Technician Has Arrived at Your Door!
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-bold uppercase">
                  Security OTP
                </span>
              </div>
              <p className="text-xs text-amber-800 mt-1">
                Share this 6-digit verification code with the technician to verify identity and allow service to begin.
              </p>

              {/* OTP Digits Display & Verification Action */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="px-5 py-3 rounded-2xl bg-white border-2 border-amber-400 shadow-xs font-mono text-2xl font-extrabold tracking-widest text-slate-900">
                  {booking.arrival_otp || '482910'}
                </div>
                <button
                  onClick={handleAdvanceFlow}
                  disabled={advancing}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  {advancing ? 'Verifying...' : 'Verify OTP & Start Work'}
                </button>
                <button
                  onClick={handleResendOtp}
                  disabled={resendingOtp}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-amber-900 bg-amber-200/80 hover:bg-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resendingOtp ? 'animate-spin' : ''}`} />
                  {resendingOtp ? 'Sending...' : 'Resend OTP'}
                </button>
              </div>

              {otpNotice && (
                <p className="text-xs text-amber-700 font-semibold mt-2">{otpNotice}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Provider Details Card */}
      {booking.provider ? (
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
            <span>Assigned Professional</span>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Verified Partner
            </span>
          </h3>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl gradient-primary text-white font-extrabold text-xl flex items-center justify-center shadow-sm">
                {booking.provider.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">{booking.provider.name}</h4>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <span className="flex items-center text-amber-500 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" />
                    {booking.provider.provider_profile?.rating_avg || '4.9'}
                  </span>
                  <span>•</span>
                  <span>{booking.provider.provider_profile?.total_ratings || '18'} jobs done</span>
                </div>
              </div>
            </div>

            <a
              href={`tel:${booking.provider.phone}`}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-2 transition-colors border border-slate-200"
            >
              <Phone className="w-3.5 h-3.5 text-indigo-600" />
              Call Professional
            </a>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-indigo-50/60 border border-indigo-200/80 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center mx-auto animate-pulse">
            <Clock className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-slate-900">Broadcasting to Nearby Specialists</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Our dispatch engine is notifying verified technicians within 5km. A provider will accept your request within 2-3 minutes.
          </p>
        </div>
      )}

      {/* Completion & Payment Section (Phase 6 & 8) */}
      {isCompleted && (
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" />
                Service Successfully Completed
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-1">Payment & Invoice</h3>
            </div>
            {isPaid ? (
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                ✓ Paid
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                Payment Pending
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">Amount Due</p>
              <p className="text-2xl font-black text-slate-900">₹{booking.total_price}</p>
            </div>

            <div className="flex items-center gap-3">
              {!isPaid && (
                <button
                  onClick={handleRazorpayPayment}
                  disabled={paymentProcessing}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white gradient-primary shadow-md hover:opacity-95 disabled:opacity-50 flex items-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  {paymentProcessing ? 'Opening Checkout...' : 'Pay via UPI / Cards'}
                </button>
              )}

              {/* Download Invoice */}
              <button
                onClick={handleDownloadInvoice}
                disabled={downloadingInvoice}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 flex items-center gap-2 transition-colors border border-slate-200 shadow-sm"
              >
                <Download className={`w-4 h-4 ${downloadingInvoice ? 'animate-bounce' : ''}`} />
                {downloadingInvoice ? 'Downloading PDF...' : 'Download PDF Invoice'}
              </button>

              {booking.review ? (
                <div className="px-4 py-2.5 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 flex items-center gap-1.5 shadow-sm">
                  <Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                  Rated {booking.review.rating} ★
                </div>
              ) : (
                <button
                  onClick={() => setReviewModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 flex items-center gap-1.5 transition-colors border border-indigo-200 shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  Rate Service
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}
        </div>
      )}

      {/* Payment Modal */}
      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        booking={booking}
        orderData={orderData}
        onPaymentSuccess={() => {
          setPaymentSuccess(true);
          fetchBooking();
        }}
      />

      {/* Review Modal */}
      <ReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        booking={booking}
        onReviewSubmitted={fetchBooking}
      />
    </div>
  );
}
