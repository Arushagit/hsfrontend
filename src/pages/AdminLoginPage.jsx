import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Phone, Lock, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userData = await login(phone, password);
      if (userData.role === "admin" || userData.is_staff) {
        navigate("/admin");
      } else {
        setError("Access denied. This portal is for administrators only.");
      }
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.detail ||
          "Invalid credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setPhone("+919876543212");
    setPassword("pass1234");
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-950">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8 space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto shadow-lg shadow-purple-900/30">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Admin Portal</h1>
          <p className="text-xs text-slate-400">Restricted access - authorised personnel only</p>
        </div>

        {/* Card */}
        <div className="rounded-3xl bg-slate-900/80 border border-slate-700/60 shadow-2xl shadow-black/40 p-8 space-y-5 backdrop-blur-sm">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-700/50 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Admin Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91XXXXXXXXXX"
                  className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 disabled:opacity-50 transition-colors shadow-lg shadow-purple-900/40 mt-2"
            >
              {loading ? "Authenticating..." : "Sign in to Admin Portal"}
            </button>
          </form>

          {/* Dev helper */}
          <div className="pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={fillDemo}
              className="w-full text-[10px] text-slate-500 hover:text-purple-400 transition-colors py-1"
            >
              Use demo admin credentials
            </button>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-600 mt-6">
          Not an admin?{" "}
          <a href="/login" className="text-slate-500 hover:text-slate-300 transition-colors">
            Go to regular login
          </a>
        </p>
      </div>
    </div>
  );
}
