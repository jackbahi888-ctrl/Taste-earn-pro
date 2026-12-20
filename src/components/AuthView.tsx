import { Lock, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { HERO_BANNER_IMAGE } from '../store/defaultState';
import { GoogleSignInButton } from './GoogleSignInButton';

interface AuthViewProps {
  deviceLockedEmail: string | null;
  isGoogleSigningIn: boolean;
  googleAuthNotice: string | null;
  onLogin: (email: string, pass: string) => void;
  onRegister: (name: string, email: string, pass: string, pass2: string) => void;
  onGoogleSignIn: () => void;
  onDemoLogin: () => void;
}

export function AuthView({
  deviceLockedEmail,
  isGoogleSigningIn,
  googleAuthNotice,
  onLogin,
  onRegister,
  onGoogleSignIn,
  onDemoLogin,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('rahim@example.com');
  const [pass, setPass] = useState('123456');
  const [pass2, setPass2] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      onLogin(email, pass);
    } else {
      onRegister(name, email, pass, pass2);
    }
  };

  return (
    <div className="min-h-[80vh] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6">
      <div className="hidden lg:flex lg:col-span-7 relative rounded-3xl overflow-hidden border border-[var(--color-line)] min-h-[520px] flex-col justify-end p-10 bg-[#1a060c]">
        <img
          src={HERO_BANNER_IMAGE}
          alt="TrustEarn layered burgundy and gold showcase"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140508] via-[#140508]/60 to-transparent" />
        <div className="relative z-10 max-w-lg space-y-3">
          <h1 className="text-4xl font-bold text-[var(--color-ink)] leading-tight">
            TrustEarn 3D Pro
          </h1>
          <p className="text-base text-[var(--color-ink-muted)] leading-relaxed">
            মাইক্রো-জব, ডিজিটাল অ্যাকাউন্ট মার্কেটপ্লেস, আলাদা ওয়ালেট শপ এবং পূর্ণাঙ্গ অ্যাডমিন কন্ট্রোল এক জায়গায়।
          </p>
          <div className="flex items-center gap-2 text-xs text-[var(--color-gold)] pt-1">
            <ShieldCheck className="w-4 h-4" />
            <span>One Device · One Account Security Protection</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 surface-gold-border rounded-3xl p-6 sm:p-8 space-y-5 max-w-md w-full mx-auto">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-[var(--color-ink)]">
            {mode === 'login' ? 'অ্যাকাউন্টে লগইন করুন' : 'নতুন অ্যাকাউন্ট খুলুন'}
          </h2>
          <p className="text-xs text-[var(--color-ink-muted)]">
            একটি ডিভাইসে শুধুমাত্র একটি অ্যাকাউন্ট ব্যবহার করা যাবে।
          </p>
        </div>

        {deviceLockedEmail && (
          <div className="rounded-xl bg-[var(--color-gold)]/10 border border-[var(--color-line)] px-3.5 py-2.5 text-xs text-[var(--color-gold)] flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Device locked to: {deviceLockedEmail}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)]">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-[var(--color-crimson)] text-white'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[var(--color-crimson)] text-white'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-ink-muted)]">পূর্ণ নাম</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="আপনার নাম"
                className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
              />
            </label>
          )}

          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">ইমেইল</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@example.com"
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">পাসওয়ার্ড</span>
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
            />
          </label>

          {mode === 'register' && (
            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-ink-muted)]">
                কনফার্ম পাসওয়ার্ড
              </span>
              <input
                type="password"
                value={pass2}
                onChange={(e) => setPass2(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
              />
            </label>
          )}

          <button
            type="submit"
            className="btn-3d w-full min-h-[46px] rounded-xl text-sm font-bold cursor-pointer"
          >
            {mode === 'login' ? 'লগইন করুন' : 'রেজিস্টার করুন'}
          </button>
        </form>

        <div className="space-y-2.5 pt-2 border-t border-[var(--color-line-subtle)]">
          {googleAuthNotice && (
            <div className="rounded-xl bg-[var(--color-bad)]/12 border border-[var(--color-bad)]/35 px-3.5 py-2.5 text-xs text-[var(--color-bad)]">
              {googleAuthNotice}
            </div>
          )}
          <GoogleSignInButton
            onClick={onGoogleSignIn}
            disabled={isGoogleSigningIn}
            label={isGoogleSigningIn ? 'Signing in...' : 'Sign in with Google'}
            className="w-full"
          />
          <button
            type="button"
            onClick={onDemoLogin}
            className="w-full min-h-[40px] rounded-xl text-xs font-medium text-[var(--color-gold)] hover:bg-white/5 transition-colors cursor-pointer"
          >
            ডেমো অ্যাকাউন্টে প্রবেশ করুন (rahim@example.com)
          </button>
        </div>
      </div>
    </div>
  );
}
