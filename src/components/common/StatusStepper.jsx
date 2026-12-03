import React from 'react';
import {
  CheckCircle,
  Radio,
  Clock,
  Car,
  MapPin,
  Flame,
  CheckCheck,
  XCircle,
} from 'lucide-react';

const STEPS = [
  { key: 'broadcast', label: 'Matching Pro', icon: Radio },
  { key: 'accepted', label: 'Pro Assigned', icon: CheckCircle },
  { key: 'provider_en_route', label: 'En Route', icon: Car },
  { key: 'arrived', label: 'Pro Arrived', icon: MapPin },
  { key: 'in_progress', label: 'Service In Progress', icon: Flame },
  { key: 'completed', label: 'Completed', icon: CheckCheck },
];

const STATUS_INDEX = {
  pending: 0,
  broadcast: 0,
  accepted: 1,
  provider_en_route: 2,
  arrived: 3,
  in_progress: 4,
  completed: 5,
};

export default function StatusStepper({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
        <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
        <div>
          <h4 className="text-sm font-bold">Booking Cancelled</h4>
          <p className="text-xs text-rose-600 mt-0.5">
            This booking was cancelled. If you were charged, a refund is processed automatically.
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = STATUS_INDEX[status] ?? 0;

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        {/* Background track line */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-slate-200 -z-0" />
        {/* Active progress bar */}
        <div
          className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 transition-all duration-500 -z-0"
          style={{
            width: `${Math.min(100, (currentIndex / (STEPS.length - 1)) * 100)}%`,
          }}
        />

        {STEPS.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex flex-col items-center relative z-10">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  isDone
                    ? 'bg-indigo-600 text-white shadow-md'
                    : isCurrent
                    ? 'bg-white text-indigo-600 ring-4 ring-indigo-200 border-2 border-indigo-600 animate-pulse'
                    : 'bg-white text-slate-400 border-2 border-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span
                className={`mt-2 text-[11px] font-semibold text-center whitespace-nowrap hidden sm:block ${
                  isDone || isCurrent ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
