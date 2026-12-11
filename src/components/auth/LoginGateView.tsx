import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Lock, User, Eye, EyeOff, ArrowRight, AlertCircle, Sparkles, ExternalLink } from 'lucide-react';

export const LoginGateView: React.FC = () => {
  const { login } = useApp();

  const [clientId, setClientId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!clientId.trim()) {
      setError('Please enter your Client ID or authorized email.');
      return;
    }
    if (!password) {
      setError('Please enter your access password.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const result = login(clientId, password, rememberMe);
      setIsLoading(false);
      if (!result.success) {
        setError(result.message);
      }
    }, 350);
  };

  return (
    <div className="min-h-screen bg-[#f4f4f5] text-[#111111] flex flex-col justify-between p-4 sm:p-8 selection:bg-[#111111] selection:text-white relative overflow-hidden font-sans">
      {/* Precision right-edge ruler rail */}
      <div
        aria-hidden="true"
        className="hidden xl:block fixed top-0 right-0 bottom-0 w-3 ruler-rail pointer-events-none opacity-60"
      />

      {/* Floating top pill bar */}
      <div className="w-full max-w-5xl mx-auto">
        <div className="glass-pill rounded-full px-4 sm:px-6 h-13 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#111111] text-white flex items-center justify-center font-display font-bold text-xs">
              MP
            </div>
            <span className="font-display font-bold text-sm tracking-tight text-[#111111]">
              meetprep
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Private Executive Instance</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, transform: 'translateY(12px)' }}
        animate={{ opacity: 1, transform: 'translateY(0px)' }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-md mx-auto my-8 relative z-10 space-y-6"
      >
        {/* Editorial Hero Header */}
        <div className="text-center space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-black/[0.08] shadow-xs text-[11px] font-medium text-zinc-600">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>01 · Authorized Client Portal</span>
          </span>

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111] leading-[1.04]">
            Walk in prepared.
            <br />
            <span className="text-zinc-500">→ Every single call.</span>
          </h1>
          <p className="text-xs text-zinc-500 flex items-center justify-center gap-1.5 pt-0.5">
            <span>Executive Intelligence CRM</span>
            <span>·</span>
            <span className="text-[#111111] font-medium">Swaraj Shelke</span>
          </p>
        </div>

        {/* Studio White Login Card */}
        <div className="studio-card rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.06]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-semibold text-[#111111]">Client Credentials</span>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 border border-black/[0.06]">
              12h Vault
            </span>
          </div>

          {error && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5 flex-1 leading-snug">
                <p className="font-semibold text-red-900">Access Denied</p>
                <p className="text-[11px] text-red-700">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Client ID / Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-zinc-400" />
                <span>Client ID or Email</span>
              </label>
              <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="e.g. client"
                autoComplete="username"
                className="w-full bg-zinc-50 border border-black/[0.09] focus:border-[#111111] focus:bg-white rounded-xl px-3.5 py-2.5 text-xs text-[#111111] placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#111111]/10 transition-all font-mono"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-zinc-400" />
                <span>Access Password</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  className="w-full bg-zinc-50 border border-black/[0.09] focus:border-[#111111] focus:bg-white rounded-xl px-3.5 py-2.5 text-xs text-[#111111] placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#111111]/10 transition-all font-mono pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#111111] p-1 transition-colors"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Remember Me Toggle */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-zinc-600 hover:text-[#111111]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-zinc-300 bg-white text-[#111111] focus:ring-0 focus:ring-offset-0 cursor-pointer accent-[#111111]"
                />
                <span className="text-[11px]">Remember this browser</span>
              </label>

              <span className="text-[11px] text-zinc-400">Developer Issued</span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>{isLoading ? 'Verifying Credentials...' : 'Open meetprep'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Client Notice */}
          <div className="pt-3.5 border-t border-black/[0.06] text-[11px] text-zinc-500 leading-relaxed space-y-1.5">
            <div className="flex items-center gap-1.5 text-[#111111] font-medium">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span>Need your client credentials?</span>
            </div>
            <p>
              This CRM is private to authorized executives. Your Client ID and Access Key are provisioned directly by{' '}
              <span className="text-[#111111] font-medium">Swaraj Shelke</span>.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Footer info */}
      <div className="text-center text-[11px] text-zinc-500 flex items-center justify-center gap-3">
        <span>Engineered by Swaraj Shelke</span>
        <span>·</span>
        <a
          href="https://github.com/swarajshelke12"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#111111] flex items-center gap-0.5 transition-colors"
        >
          <span>GitHub</span>
          <ExternalLink className="w-2.5 h-2.5" />
        </a>
        <span>·</span>
        <a
          href="https://linkedin.com/in/swaraj-shelke-0a3a752b8"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#111111] flex items-center gap-0.5 transition-colors"
        >
          <span>LinkedIn</span>
          <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </div>
    </div>
  );
};
