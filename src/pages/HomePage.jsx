import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  Wrench,
  Wind,
  Sparkles,
  Tv,
  ShieldCheck,
  Clock,
  ArrowRight,
  Star,
  CheckCircle2,
  Users,
  Search,
} from 'lucide-react';
import { servicesApi } from '../api/endpoints';

const ICON_MAP = {
  zap: Zap,
  wrench: Wrench,
  wind: Wind,
  sparkles: Sparkles,
  tv: Tv,
};

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    servicesApi
      .getCategories()
      .then((res) => {
        const data = res.data?.data || res.data || [];
        setCategories(data);
      })
      .catch((err) => console.error('Failed to load categories', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/category/${searchQuery.trim().toLowerCase().replace(/\s+/g, '-')}`);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero pt-12 pb-20 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
              ⚡ Verified Pros Arrive in 30 Mins • Upfront Pricing
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Quality home services,{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 bg-clip-text text-transparent">
                on demand.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Book expert plumbers, electricians, AC technicians, cleaning, and appliance repair specialists in minutes with guaranteed satisfaction and warranty.
            </p>

            {/* Quick Search Bar */}
            <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto relative mt-4">
              <div className="relative flex items-center">
                <Search className="absolute left-4 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 'AC Repair', 'Tap Leakage', 'Switch Replacement'..."
                  className="w-full pl-12 pr-28 py-3.5 rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-md shadow-lg shadow-slate-200/50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-2 px-4 py-2 rounded-xl text-xs font-semibold text-white gradient-primary shadow-xs hover:opacity-95 transition-opacity"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Trust Metrics Pill Bar */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>4.8/5 Star Rated Pros</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-500" />
                <span>30-Day Service Warranty</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-purple-500" />
                <span>50,000+ Happy Homes</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid Section */}
      <section id="services" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Explore Categories
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                What do you need help with?
              </h2>
            </div>
            <span className="hidden sm:block text-xs font-medium text-slate-500">
              Transparent Pricing • Zero Surge Charges
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-44 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
              {categories.map((cat) => {
                const IconComponent = ICON_MAP[cat.icon] || Wrench;
                return (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className="group flex flex-col p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-indigo-300 card-hover transition-all"
                  >
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-white mb-4 shadow-sm group-hover:scale-110 transition-transform">
                      <IconComponent className="w-6 h-6" />
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {cat.description || 'Reliable home repair & maintenance by specialists.'}
                    </p>

                    <div className="mt-auto pt-4 flex items-center justify-between text-xs font-semibold text-slate-800">
                      <span>Starts ₹{cat.base_price}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-500 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Seamless Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              How HomeServe Works
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              From doorstep arrival to guaranteed service completion in 3 easy steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Choose Service & Details</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Pick your required service, answer a few quick questions to customize parts/scope, and select your preferred schedule.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 font-bold flex items-center justify-center mb-4">
                2
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Nearest Pro Dispatched</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Our hyperlocal algorithm instantly matches and broadcasts your job to verified top-rated technicians within 5km of your location.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center mb-4">
                3
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">OTP Arrival & Secure Pay</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Verify provider arrival via one-time PIN. Once the job is completed to perfection, pay via Razorpay UPI/Cards or Cash.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Real Customer Reviews Banner */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="flex items-center justify-center gap-1 text-amber-400 mb-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-5 h-5 fill-amber-400" />
              ))}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Loved by Homeowners Across Cities
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Read verified feedback from genuine bookings
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-1 text-amber-400 mb-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-700 italic leading-relaxed mb-3">
                "The AC technician reached my flat in Powai within 25 minutes! Fixed the cooling issue and refilled the gas. Very transparent billing."
              </p>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                  S
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Siddharth Rao</p>
                  <p className="text-[10px] text-slate-400">AC Deep Clean • Mumbai</p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-1 text-amber-400 mb-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-700 italic leading-relaxed mb-3">
                "Had a serious water pipe leakage under the kitchen sink. The plumber arrived with all spare parts and repaired it professionally. 5 stars!"
              </p>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-purple-600 text-white font-bold text-xs flex items-center justify-center">
                  P
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Pooja Sharma</p>
                  <p className="text-[10px] text-slate-400">Plumbing Repair • Bengaluru</p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-1 text-amber-400 mb-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-700 italic leading-relaxed mb-3">
                "The arrival OTP security feature gave me complete peace of mind. Great electrician, resolved short-circuit issue quickly."
              </p>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                  A
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Arjun Verma</p>
                  <p className="text-[10px] text-slate-400">Switch & MCB Fix • Delhi NCR</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
