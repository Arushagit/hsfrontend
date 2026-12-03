import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, ShieldCheck, Clock, Award, PhoneCall, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      {/* Trust Badges Bar */}
      <div className="border-b border-slate-800/80 py-8 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">100% Verified Pros</p>
              <p className="text-[11px] text-slate-500">Rigorous KYC & background checks</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">Standard Pricing</p>
              <p className="text-[11px] text-slate-500">Transparent rates, no hidden fees</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">Fast 30-Min Arrival</p>
              <p className="text-[11px] text-slate-500">Hyperlocal nearest match dispatch</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">24/7 Helpline</p>
              <p className="text-[11px] text-slate-500">Direct dedicated customer support</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white">
              <Wrench className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">HomeServe</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mb-4">
            India's most trusted on-demand home services marketplace. Book verified plumbers, electricians, AC technicians, deep cleaning, and appliance repair experts with instant booking and warranty.
          </p>
          <div className="text-xs text-slate-500">
            Helpline: <span className="text-slate-300 font-semibold">+91 1800-419-4663</span> (Toll-Free)
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">Popular Services</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/category/plumbing" className="hover:text-indigo-400">Plumbing & Sanitary</Link></li>
            <li><Link to="/category/electrician" className="hover:text-indigo-400">Electrical Wiring & MCB</Link></li>
            <li><Link to="/category/ac-service-repair" className="hover:text-indigo-400">AC Gas Refill & Cleaning</Link></li>
            <li><Link to="/category/cleaning" className="hover:text-indigo-400">Bathroom Deep Clean</Link></li>
            <li><Link to="/category/appliance-repair" className="hover:text-indigo-400">Washing Machine Repair</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">Cities We Serve</h4>
          <ul className="space-y-2 text-xs">
            <li>Tamil Nadu</li>
            <li>Sivagangai</li>
            <li>Trichy</li>
            <li>Chennai</li>
            <li>Coimbatore</li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">For Providers</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/register?role=provider" className="hover:text-indigo-400">Register as a Partner</Link></li>
            <li><Link to="/provider" className="hover:text-indigo-400">Partner Dashboard</Link></li>
            <li><span className="text-slate-500">Partner Insurance Policy</span></li>
            <li><span className="text-slate-500">Safety & Standards</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} HomeServe Technologies Pvt. Ltd. All rights reserved. Built with pride for urban India.</span>
          <Link
            to="/admin-login"
            className="text-slate-700 hover:text-slate-400 transition-colors text-[11px] shrink-0"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
