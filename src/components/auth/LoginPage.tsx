import React, { useState } from 'react';
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Building2, 
  ArrowRight, 
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Users
} from 'lucide-react';
import { login, DEFAULT_SYSTEM_USERS } from '../../services/authService';
import { UserSession } from '../../types';

interface LoginPageProps {
  onLoginSuccess: (session: UserSession) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('superadmin');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    setTimeout(() => {
      const result = login(username, password);
      setIsLoading(false);

      if (result.success && result.session) {
        onLoginSuccess(result.session);
      } else {
        setError(result.error || 'Login failed. Please check your credentials.');
      }
    }, 300);
  };

  const handleQuickFill = (user: typeof DEFAULT_SYSTEM_USERS[0]) => {
    setUsername(user.username);
    setPassword(user.passwordHash);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#293241] via-[#202834] to-[#293241] flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 font-sans selection:bg-[#ee6c4d] selection:text-white">
      {/* Background Ambience Graphic */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#3d5a80]/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-[#ee6c4d]/15 blur-3xl" />
      </div>

      <div className="relative w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white rounded-3xl shadow-2xl border border-[#98c1d9]/40 overflow-hidden z-10">
        {/* Left Side: Brand Visual & Official Society Context (5 Columns) */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#293241] via-[#202834] to-[#293241] text-white p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#3d5a80]/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-radial from-white/5 to-transparent pointer-events-none" />

          <div>
            {/* Prominent Official Emblem */}
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-2 shadow-2xl border-2 border-[#98c1d9] flex items-center justify-center mb-6 transition-transform hover:scale-105">
              <img
                src="/assets/aistudio/PHASE-III_logo_f401bc18.png"
                alt="W.E.C.H.S. Multan Phase-III Official Emblem"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#ee6c4d] text-white text-[10px] font-black uppercase tracking-widest mb-2 shadow-xs">
              Phase III Land Directorate
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">
              W.E.C.H.S. Multan
            </h1>
            <p className="text-xs text-[#98c1d9] font-medium mt-1">
              Wapda Employees Cooperative Housing Society
            </p>

            <p className="text-xs text-[#e0fbfc]/90 mt-4 leading-relaxed">
              Official Transfer Module, Counter Slot Scheduling, and Biometric Land Mutation Records System.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#3d5a80]/60 space-y-3">
            <div className="flex items-center gap-2.5 text-xs text-[#98c1d9]">
              <ShieldCheck className="w-4 h-4 text-[#ee6c4d] shrink-0" />
              <span>Role-Based Secure Access System (RBAC)</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#98c1d9]">
              <Users className="w-4 h-4 text-[#98c1d9] shrink-0" />
              <span>Dedicated Accounts for 6 Transfer Officer Desks</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-3">
              Cooperative Societies Act 1925 • Reg # 418/M
            </div>
          </div>
        </div>

        {/* Right Side: Login Form & Role Quick-Access (7 Columns) */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-[#293241] tracking-tight">
                  Sign In to Terminal
                </h2>
                <p className="text-xs text-[#3d5a80] mt-0.5">
                  Enter your credentials to access your designated operational dashboard
                </p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-[#e0fbfc] text-[#3d5a80] border border-[#98c1d9] flex items-center justify-center font-bold">
                <Lock className="w-5 h-5" />
              </span>
            </div>

            {/* Error Notification */}
            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#293241] mb-1.5">
                  Username or Official Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="superadmin or officer1"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50/50 text-[#293241] text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#3d5a80]/30 focus:border-[#3d5a80] transition"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#293241]">
                    Password
                  </label>
                  <span className="text-[11px] text-[#3d5a80] font-medium">
                    Protected terminal
                  </span>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 bg-slate-50/50 text-[#293241] text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#3d5a80]/30 focus:border-[#3d5a80] transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-[#3d5a80] focus:ring-[#3d5a80]"
                  />
                  <span>Keep session active on this workstation</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white font-black text-xs shadow-md shadow-[#ee6c4d]/30 transition flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                {isLoading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>Authenticate &amp; Access Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Quick Demo Credentials Panel for Fast Evaluation */}
          <div className="mt-6 pt-5 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#3d5a80]">
                Quick Test Logins (Click to Autofill)
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Pre-seeded RBAC</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {/* Super Admin */}
              <button
                type="button"
                onClick={() => handleQuickFill(DEFAULT_SYSTEM_USERS[0])}
                className="p-2 rounded-lg border border-[#3d5a80]/40 bg-[#e0fbfc]/30 hover:bg-[#e0fbfc] text-left transition text-xs"
              >
                <div className="font-black text-[#293241] truncate">Super Admin</div>
                <div className="text-[10px] text-[#3d5a80] truncate">Full Authority</div>
              </button>

              {/* Admin */}
              <button
                type="button"
                onClick={() => handleQuickFill(DEFAULT_SYSTEM_USERS[1])}
                className="p-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#e0fbfc]/40 text-left transition text-xs"
              >
                <div className="font-black text-[#293241] truncate">Admin</div>
                <div className="text-[10px] text-slate-500 truncate">Operations</div>
              </button>

              {/* Officer 1 (Desk A) */}
              <button
                type="button"
                onClick={() => handleQuickFill(DEFAULT_SYSTEM_USERS[2])}
                className="p-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#e0fbfc]/40 text-left transition text-xs"
              >
                <div className="font-black text-[#293241] truncate">Officer 1 (Desk A)</div>
                <div className="text-[10px] text-slate-500 truncate">Account 1</div>
              </button>

              {/* Officer 2 (Desk B) */}
              <button
                type="button"
                onClick={() => handleQuickFill(DEFAULT_SYSTEM_USERS[3])}
                className="p-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#e0fbfc]/40 text-left transition text-xs"
              >
                <div className="font-black text-[#293241] truncate">Officer 2 (Desk B)</div>
                <div className="text-[10px] text-slate-500 truncate">Account 2</div>
              </button>

              {/* Officer 3 (Desk C) */}
              <button
                type="button"
                onClick={() => handleQuickFill(DEFAULT_SYSTEM_USERS[4])}
                className="p-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#e0fbfc]/40 text-left transition text-xs"
              >
                <div className="font-black text-[#293241] truncate">Officer 3 (Desk C)</div>
                <div className="text-[10px] text-slate-500 truncate">Account 3</div>
              </button>

              {/* Officer 4 (Desk D) */}
              <button
                type="button"
                onClick={() => handleQuickFill(DEFAULT_SYSTEM_USERS[5])}
                className="p-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#e0fbfc]/40 text-left transition text-xs"
              >
                <div className="font-black text-[#293241] truncate">Officer 4 (Desk D)</div>
                <div className="text-[10px] text-slate-500 truncate">Account 4</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
