import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Wrench, Phone, Lock, User, Briefcase, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { servicesApi } from '../api/endpoints';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { registerClient, registerProvider } = useAuth();

  const [role, setRole] = useState(searchParams.get('role') === 'provider' ? 'provider' : 'client');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Pass@1234');
  const [confirmPassword, setConfirmPassword] = useState('Pass@1234');

  // Provider specific fields
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [experience, setExperience] = useState(3);
  const [bankAccount, setBankAccount] = useState('123456789012');
  const [bankIfsc, setBankIfsc] = useState('HDFC0001234');
  const [upiId, setUpiId] = useState('provider@upi');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (role === 'provider') {
      servicesApi.getCategories().then((res) => {
        const list = res.data?.data || res.data || [];
        setCategories(list);
        if (list.length > 0) setSelectedCategory(list[0].id);
      });
    }
  }, [role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      if (role === 'client') {
        await registerClient({
          name,
          phone,
          email: email || undefined,
          password,
          confirm_password: confirmPassword,
        });
        navigate('/');
      } else {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('phone', phone);
        formData.append('email', email || '');
        formData.append('password', password);
        formData.append('confirm_password', confirmPassword);
        formData.append('primary_category', selectedCategory);
        formData.append('category_ids', JSON.stringify([selectedCategory]));
        formData.append('years_of_experience', experience);
        formData.append('bank_account_number', bankAccount);
        formData.append('bank_ifsc', bankIfsc);
        formData.append('upi_id', upiId);

        await registerProvider(formData);
        navigate('/provider');
      }
    } catch (err) {
      const errDetails = err.response?.data?.error?.details || err.response?.data;
      if (typeof errDetails === 'object') {
        const firstKey = Object.keys(errDetails)[0];
        setError(`${firstKey}: ${errDetails[firstKey]}`);
      } else {
        setError(err.response?.data?.error?.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200/90 shadow-xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl gradient-primary text-white flex items-center justify-center mx-auto shadow-md">
            <Wrench className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create Account</h1>
          <p className="text-xs text-slate-500">Join thousands getting verified home services</p>
        </div>

        {/* Role Tab */}
        <div className="flex p-1 rounded-xl bg-slate-100 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setRole('client')}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              role === 'client' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            I need home services (Client)
          </button>
          <button
            type="button"
            onClick={() => setRole('provider')}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              role === 'provider' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            I want to earn (Partner Pro)
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+919876543210"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Optional)</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Provider Specific Profile */}
          {role === 'provider' && (
            <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-3 pt-3">
              <h3 className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                Provider Partner Details
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Primary Skill</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    min={1}
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Bank Account</label>
                  <input
                    type="text"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    placeholder="Account Number"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Bank IFSC</label>
                  <input
                    type="text"
                    value={bankIfsc}
                    onChange={(e) => setBankIfsc(e.target.value)}
                    placeholder="e.g. HDFC0001234"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white uppercase"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl text-xs font-bold text-white gradient-primary shadow-sm hover:opacity-95 disabled:opacity-50 transition-opacity"
          >
            {loading ? 'Registering...' : `Create ${role === 'provider' ? 'Partner' : 'Client'} Account`}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-indigo-600 hover:underline">
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
}
