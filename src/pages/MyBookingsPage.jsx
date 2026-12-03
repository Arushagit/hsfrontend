import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { bookingsApi } from '../api/endpoints';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active'); // active | past

  useEffect(() => {
    bookingsApi
      .getMyBookings()
      .then((res) => {
        const list = res.data?.data || res.data || [];
        setBookings(list);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const activeBookings = bookings.filter(
    (b) => !['completed', 'cancelled'].includes(b.status)
  );
  const pastBookings = bookings.filter((b) =>
    ['completed', 'cancelled'].includes(b.status)
  );

  const displayed = tab === 'active' ? activeBookings : pastBookings;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-xs text-slate-500 mt-1">Track ongoing visits and history</p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setTab('active')}
            className={`px-4 py-1.5 rounded-lg transition-all ${
              tab === 'active'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Active ({activeBookings.length})
          </button>
          <button
            onClick={() => setTab('past')}
            className={`px-4 py-1.5 rounded-lg transition-all ${
              tab === 'past'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            History ({pastBookings.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">No {tab} bookings found</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Need home repairs or maintenance? Browse our verified categories and book now.
          </p>
          <Link
            to="/#services"
            className="inline-block mt-2 px-4 py-2 rounded-xl text-xs font-bold text-white gradient-primary"
          >
            Book a Service
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map((b) => (
            <div
              key={b.id}
              className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-indigo-300 card-hover transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {b.sub_service?.name}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      b.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : b.status === 'cancelled'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-indigo-100 text-indigo-800 animate-pulse'
                    }`}
                  >
                    {b.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(b.created_at).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {b.address_snapshot?.city || 'Mumbai'}
                  </span>
                  <span className="font-bold text-slate-900">₹{b.total_price}</span>
                </div>
              </div>

              <Link
                to={`/tracking/${b.id}`}
                className="px-4 py-2 rounded-xl text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 flex items-center justify-center gap-1.5 transition-colors border border-indigo-200 shrink-0"
              >
                Track Live
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
