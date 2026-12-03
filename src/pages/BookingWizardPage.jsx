import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Plus,
} from 'lucide-react';
import { servicesApi, addressApi, bookingsApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import DynamicFormRenderer from '../components/common/DynamicFormRenderer';
import LocationPickerMap from '../components/common/LocationPickerMap';

export default function BookingWizardPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [subService, setSubService] = useState(null);
  const [formSchema, setFormSchema] = useState(null);
  const [answers, setAnswers] = useState({});
  const [formErrors, setFormErrors] = useState({});

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [newAddress, setNewAddress] = useState({
    title: 'Home',
    street: '',
    city: 'Chennai',
    state: 'Tamil Nadu',
    postal_code: '600001',
    latitude: 13.0827,
    longitude: 80.2707,
  });
  const [showNewAddress, setShowNewAddress] = useState(false);

  const [scheduleType, setScheduleType] = useState('asap'); // asap | custom
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('10:00');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/book/${slug}`);
      return;
    }

    setLoading(true);
    // 1. Fetch sub-service details
    servicesApi
      .getSubServiceDetail(slug)
      .then((res) => {
        const subData = res.data?.data || res.data;
        setSubService(subData);
        // 2. Fetch merged form schema
        return servicesApi.getFormSchema(slug);
      })
      .then((res) => {
        const schema = res.data?.data || res.data;
        setFormSchema(schema);
        // 3. Fetch user addresses
        return addressApi.getAddresses();
      })
      .then((res) => {
        const addrList = res.data?.data || res.data || [];
        setAddresses(addrList);
        if (addrList.length > 0) {
          const defaultAddr = addrList.find((a) => a.is_default) || addrList[0];
          setSelectedAddressId(defaultAddr.id);
        } else {
          setShowNewAddress(true);
        }
      })
      .catch((err) => {
        console.error(err);
        setError('Failed to load service details.');
      })
      .finally(() => setLoading(false));
  }, [slug, isAuthenticated, navigate]);

  const cleanCoord = (val, fallback = 13.0827) => {
    if (val === undefined || val === null || val === '') return fallback;
    const num = parseFloat(val);
    return isNaN(num) ? fallback : parseFloat(num.toFixed(6));
  };

  const handleCreateAddress = async () => {
    if (!newAddress.street && !newAddress.full_address) {
      setError('Please enter a street or door address.');
      return;
    }
    const payload = {
      label: newAddress.title?.toLowerCase() === 'work' ? 'work' : 'home',
      custom_label: newAddress.title || 'Home',
      street_address: newAddress.street,
      full_address: [newAddress.street, newAddress.city, newAddress.state, newAddress.postal_code].filter(Boolean).join(', '),
      city: newAddress.city || 'Chennai',
      state: newAddress.state || 'Tamil Nadu',
      postal_code: newAddress.postal_code || '600001',
      latitude: cleanCoord(newAddress.latitude, 13.0827),
      longitude: cleanCoord(newAddress.longitude, 80.2707),
    };
    try {
      const res = await addressApi.createAddress(payload);
      const created = res.data?.data || res.data;
      setAddresses([...addresses, created]);
      setSelectedAddressId(created.id);
      setShowNewAddress(false);
      setError('');
    } catch (err) {
      const errData = err.response?.data?.error || err.response?.data;
      let msg = errData?.message;
      if (!msg && typeof errData === 'object') {
        msg = Object.entries(errData)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`)
          .join(' | ');
      }
      setError(msg || 'Could not save address.');
    }
  };

  const handleMapLocationSelect = (geo) => {
    setNewAddress((prev) => ({
      ...prev,
      street: geo.formatted_address || geo.landmark || prev.street,
      city: geo.city || prev.city,
      state: geo.state || prev.state,
      postal_code: geo.postal_code || prev.postal_code,
      latitude: cleanCoord(geo.latitude, 13.0827),
      longitude: cleanCoord(geo.longitude, 80.2707),
    }));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    let addressId = selectedAddressId;
    if (showNewAddress || !addressId) {
      if (!newAddress.street && !newAddress.full_address) {
        setError('Please enter a delivery address.');
        setSubmitting(false);
        return;
      }
      const payload = {
        label: newAddress.title?.toLowerCase() === 'work' ? 'work' : 'home',
        custom_label: newAddress.title || 'Home',
        street_address: newAddress.street,
        full_address: [newAddress.street, newAddress.city, newAddress.state, newAddress.postal_code].filter(Boolean).join(', '),
        city: newAddress.city || 'Chennai',
        state: newAddress.state || 'Tamil Nadu',
        postal_code: newAddress.postal_code || '600001',
        latitude: cleanCoord(newAddress.latitude, 13.0827),
        longitude: cleanCoord(newAddress.longitude, 80.2707),
      };
      try {
        const res = await addressApi.createAddress(payload);
        const created = res.data?.data || res.data;
        addressId = created.id;
      } catch (err) {
        const errData = err.response?.data?.error || err.response?.data;
        let msg = errData?.message;
        if (!msg && typeof errData === 'object') {
          msg = Object.entries(errData)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`)
            .join(' | ');
        }
        setError(msg || 'Failed to create address.');
        setSubmitting(false);
        return;
      }
    }

      let scheduledAt = null;
      if (scheduleType === 'custom' && scheduledDate) {
        scheduledAt = `${scheduledDate}T${scheduledTime}:00Z`;
      }

      try {
        const payload = {
          sub_service_id: subService.id,
          address_id: addressId,
          form_answers: answers,
          scheduled_at: scheduledAt,
          auto_assign: true,
        };

        const res = await bookingsApi.createBooking(payload);
        const bookingData = res.data?.data || res.data;
        navigate(`/tracking/${bookingData.id}`);
      } catch (err) {
        const errData = err.response?.data?.error || err.response?.data;
        if (errData?.details) {
          setFormErrors(errData.details);
        }
        setError(errData?.message || 'Booking submission failed. Please try again.');
      } finally {
        setSubmitting(false);
      }
    };

    if (loading) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-xs text-slate-500 font-semibold">Configuring your booking...</p>
        </div>
      );
    }

    const basePrice = Number(subService?.base_price || 0);
    const platformFee = Math.round(basePrice * 0.15 * 100) / 100;
    const totalPrice = basePrice + platformFee;

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <Link
          to={subService ? `/category/${subService.category?.slug || ''}` : '/'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to services
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Form: Details & Schedule */}
          <div className="md:col-span-2 space-y-8">
            {/* Header */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Customize Booking
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                {subService?.name}
              </h1>
              <p className="text-xs text-slate-500 mt-1">{subService?.description}</p>
            </div>

            {/* Dynamic Questions */}
            {formSchema?.fields?.length > 0 && (
              <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                <DynamicFormRenderer
                  schema={formSchema}
                  values={answers}
                  onChange={setAnswers}
                  errors={formErrors}
                />
              </div>
            )}

            {/* Schedule Selection */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                Service Schedule
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setScheduleType('asap')}
                  className={`p-3.5 rounded-xl border text-left text-xs transition-all ${scheduleType === 'asap'
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 font-semibold ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                >
                  <div className="font-bold">⚡ ASAP (Within 30 Mins)</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Nearest pro dispatched immediately</div>
                </button>

                <button
                  type="button"
                  onClick={() => setScheduleType('custom')}
                  className={`p-3.5 rounded-xl border text-left text-xs transition-all ${scheduleType === 'custom'
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 font-semibold ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                >
                  <div className="font-bold">📅 Schedule for Later</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Choose preferred date and time slot</div>
                </button>
              </div>

              {scheduleType === 'custom' && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={scheduledDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Time Slot</label>
                    <select
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="09:00">09:00 AM - 11:00 AM</option>
                      <option value="12:00">12:00 PM - 02:00 PM</option>
                      <option value="15:00">03:00 PM - 05:00 PM</option>
                      <option value="18:00">06:00 PM - 08:00 PM</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Address Selection */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-indigo-600" />
                  Service Address
                </h3>
                {!showNewAddress && (
                  <button
                    type="button"
                    onClick={() => setShowNewAddress(true)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Address
                  </button>
                )}
              </div>

              {!showNewAddress && addresses.length > 0 ? (
                <div className="space-y-2">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${selectedAddressId === addr.id
                          ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                          : 'border-slate-200 hover:border-slate-300'
                        }`}
                    >
                      <input
                        type="radio"
                        name="selected_address"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-0.5 text-indigo-600"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-900">{addr.title}</span>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {addr.street}, {addr.city} - {addr.postal_code}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="space-y-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <LocationPickerMap
                    initialLat={newAddress.latitude}
                    initialLng={newAddress.longitude}
                    onLocationSelect={handleMapLocationSelect}
                  />

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">Label</label>
                      <input
                        type="text"
                        value={newAddress.title}
                        onChange={(e) => setNewAddress({ ...newAddress, title: e.target.value })}
                        placeholder="e.g. Home, Office"
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">City / Town</label>
                      <input
                        type="text"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        placeholder="e.g. Chennai, Sivagangai, Madurai"
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">State</label>
                      <input
                        type="text"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        placeholder="Tamil Nadu"
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">Pincode</label>
                      <input
                        type="text"
                        value={newAddress.postal_code}
                        onChange={(e) => setNewAddress({ ...newAddress, postal_code: e.target.value })}
                        placeholder="e.g. 600001, 630561"
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Door / Flat / Street / Area</label>
                    <input
                      type="text"
                      value={newAddress.street}
                      onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      placeholder="e.g. Door No. 12, Gandhi Road, Anna Nagar"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleCreateAddress}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white gradient-primary shadow-xs hover:opacity-95 transition-opacity"
                    >
                      Save & Use This Address
                    </button>
                    {addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowNewAddress(false)}
                        className="text-xs text-slate-500 hover:text-slate-800"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Sticky Summary Card */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-lg sticky top-24 space-y-5">
              <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
                Payment Summary
              </h3>

              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Base Service Rate</span>
                  <span className="font-semibold text-slate-900">₹{basePrice.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Platform Commission & Safety (15%)</span>
                  <span className="font-semibold text-slate-900">₹{platformFee.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-emerald-600">
                  <span>Arrival Inspection Fee</span>
                  <span className="font-bold">FREE</span>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-900">Estimated Total</span>
                  <span className="text-base font-extrabold text-indigo-600">
                    ₹{totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 space-y-1">
                <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  Pay After Service Completion
                </div>
                <p>You can pay via Online UPI/Card or Cash once the technician completes your job.</p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                onClick={handleBookingSubmit}
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white gradient-primary shadow-md shadow-indigo-500/25 hover:opacity-95 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2"
              >
                {submitting ? 'Confirming Booking...' : 'Confirm & Request Technician'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
}
