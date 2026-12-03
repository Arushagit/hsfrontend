import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, ShieldCheck, CheckCircle2, ChevronRight, Wrench } from 'lucide-react';
import { servicesApi } from '../api/endpoints';

export default function CategoryDetailPage() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [subServices, setSubServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    servicesApi
      .getCategoryDetail(slug)
      .then((res) => {
        const catData = res.data?.data || res.data;
        setCategory(catData);
        return servicesApi.getSubServices({ category: slug });
      })
      .then((res) => {
        const items = res.data?.data || res.data || [];
        setSubServices(items);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="h-10 w-48 bg-slate-200 rounded-lg animate-pulse mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-800">Category not found</h2>
        <Link to="/" className="mt-4 inline-block text-sm text-indigo-600 font-semibold">
          Return to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb / Back button */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all categories
      </Link>

      {/* Category Header */}
      <div className="p-8 rounded-3xl gradient-hero border border-slate-200/80 mb-10">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Home Services
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            {category.name}
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            {category.description ||
              'Book vetted and skilled technicians with guaranteed upfront pricing, genuine spare parts, and 30-day warranty.'}
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-6 text-xs text-slate-600 font-medium">
            <span className="flex items-center gap-1.5 bg-white/80 px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              Instant 30-min doorstep arrival
            </span>
            <span className="flex items-center gap-1.5 bg-white/80 px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Verified & background checked
            </span>
          </div>
        </div>
      </div>

      {/* Sub-services Grid */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Available Services</h2>
        <span className="text-xs text-slate-500 font-medium">
          {subServices.length} options available
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subServices.map((sub) => (
          <div
            key={sub.id}
            className="flex flex-col rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-indigo-300 card-hover p-6 transition-all"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <h3 className="text-base font-bold text-slate-900">{sub.name}</h3>
              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold shrink-0 border border-indigo-100">
                ₹{sub.base_price}
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-4">
              {sub.description || 'Professional service by certified specialists.'}
            </p>

            <div className="space-y-1.5 text-[11px] text-slate-600 mb-6 mt-auto">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Includes complete inspection & diagnosis</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>30-day post-service warranty</span>
              </div>
            </div>

            <Link
              to={`/book/${sub.slug}`}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-center text-white gradient-primary shadow-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-1.5"
            >
              Book Now
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
