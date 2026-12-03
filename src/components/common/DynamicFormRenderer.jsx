import React from 'react';
import { HelpCircle, Check, AlertCircle } from 'lucide-react';

export default function DynamicFormRenderer({ schema, values, onChange, errors = {} }) {
  if (!schema || !schema.fields || schema.fields.length === 0) {
    return null;
  }

  const handleFieldChange = (fieldName, val) => {
    onChange({
      ...values,
      [fieldName]: val,
    });
  };

  return (
    <div className="space-y-6">
      {schema.title && (
        <div>
          <h3 className="text-base font-bold text-slate-900">{schema.title}</h3>
          {schema.description && (
            <p className="text-xs text-slate-500 mt-0.5">{schema.description}</p>
          )}
        </div>
      )}

      <div className="space-y-5">
        {schema.fields.map((field) => {
          const val = values[field.name] !== undefined ? values[field.name] : field.default;
          const error = errors[field.name];

          return (
            <div key={field.name} className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {field.label}
                {field.required && <span className="text-rose-500 ml-1">*</span>}
              </label>

              {/* Select dropdown */}
              {field.type === 'select' && (
                <div className="relative">
                  <select
                    value={val || ''}
                    onChange={(e) => handleFieldChange(field.name, e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow appearance-none"
                  >
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Radio Group / Cards */}
              {field.type === 'radio' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {field.options?.map((opt) => {
                    const isSelected = val === opt.value;
                    return (
                      <button
                        type="button"
                        key={opt.value}
                        onClick={() => handleFieldChange(field.name, opt.value)}
                        className={`flex items-center justify-between p-3 rounded-xl border text-left text-xs transition-all ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 font-semibold ring-1 ring-indigo-600'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isSelected && <Check className="w-4 h-4 text-indigo-600 shrink-0 ml-2" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Number / Counter */}
              {field.type === 'number' && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleFieldChange(field.name, Math.max(1, (Number(val) || 1) - 1))}
                    className="w-9 h-9 rounded-lg border border-slate-300 bg-slate-50 text-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 transition-colors"
                  >
                    -
                  </button>
                  <span className="text-sm font-bold text-slate-800 min-w-8 text-center">
                    {val || 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleFieldChange(field.name, (Number(val) || 1) + 1)}
                    className="w-9 h-9 rounded-lg border border-slate-300 bg-slate-50 text-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 transition-colors"
                  >
                    +
                  </button>
                </div>
              )}

              {/* Boolean switch */}
              {field.type === 'boolean' && (
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!val}
                    onChange={(e) => handleFieldChange(field.name, e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                  />
                  <span className="text-xs text-slate-600">Yes, include this option</span>
                </label>
              )}

              {/* Textarea */}
              {field.type === 'textarea' && (
                <textarea
                  rows={3}
                  value={val || ''}
                  placeholder={field.placeholder || ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                />
              )}

              {/* Text input */}
              {(!field.type || field.type === 'text') && (
                <input
                  type="text"
                  value={val || ''}
                  placeholder={field.placeholder || ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                />
              )}

              {error && (
                <p className="text-[11px] text-rose-500 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3" />
                  {error}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
