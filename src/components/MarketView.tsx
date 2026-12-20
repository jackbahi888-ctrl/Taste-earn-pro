import { Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatBDT, MARKET_TYPES } from '../store/defaultState';
import type { MarketAccountType, MarketSubmission } from '../types';
import { StatusText } from './StatusText';

interface MarketViewProps {
  rates: Record<MarketAccountType, number>;
  submissions: MarketSubmission[];
  onSubmitAccount: (payload: {
    type: MarketAccountType;
    emailOrUser: string;
    secretHint: string;
  }) => void;
}

export function MarketView({
  rates,
  submissions,
  onSubmitAccount,
}: MarketViewProps) {
  const [type, setType] = useState<MarketAccountType>('Gmail');
  const [emailOrUser, setEmailOrUser] = useState('');
  const [secretHint, setSecretHint] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!emailOrUser.trim()) return;
    onSubmitAccount({
      type,
      emailOrUser: emailOrUser.trim(),
      secretHint: secretHint.trim(),
    });
    setEmailOrUser('');
    setSecretHint('');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
          অ্যাকাউন্ট মার্কেটপ্লেস
        </h1>
        <p className="text-sm text-[var(--color-ink-muted)]">
          নতুন বা পুরানো ডিজিটাল অ্যাকাউন্ট জমা দিন। অ্যাডমিন যাচাই করে অ্যাপ্রুভ করলে নির্ধারিত রেট সরাসরি আর্নিং ব্যালেন্সে যোগ হবে।
        </p>
      </div>

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {MARKET_TYPES.map((accountType) => {
          const selected = type === accountType;
          return (
            <button
              key={accountType}
              type="button"
              onClick={() => setType(accountType)}
              className={`rounded-2xl p-4 text-left transition-all min-h-[76px] cursor-pointer ${
                selected
                  ? 'bg-[#3b111c] border border-[var(--color-gold)]'
                  : 'surface-panel hover:border-[var(--color-line)]'
              }`}
            >
              <div className="text-xs text-[var(--color-ink-muted)]">{accountType}</div>
              <div className="text-xl font-bold font-mono tabular-nums text-[var(--color-gold)] mt-1">
                {formatBDT(rates[accountType] || 0)}
              </div>
            </button>
          );
        })}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 surface-gold-border rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              অ্যাকাউন্ট বিক্রি করুন
            </h2>
            <span className="font-mono tabular-nums text-sm font-bold text-[var(--color-gold)]">
              Rate {formatBDT(rates[type] || 0)}
            </span>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs text-[var(--color-ink-muted)]">অ্যাকাউন্টের ধরন</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as MarketAccountType)}
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
            >
              {MARKET_TYPES.map((m) => (
                <option key={m} value={m}>
                  {m} — {formatBDT(rates[m] || 0)}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs text-[var(--color-ink-muted)]">
              ইমেইল / ইউজারনেম / আইডি
            </span>
            <input
              type="text"
              value={emailOrUser}
              onChange={(e) => setEmailOrUser(e.target.value)}
              placeholder="উদাহরণ: seller.acc@gmail.com"
              required
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/50"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs text-[var(--color-ink-muted)]">
              পাসওয়ার্ড / ভেরিফিকেশন নোট (ঐচ্ছিক)
            </span>
            <input
              type="text"
              value={secretHint}
              onChange={(e) => setSecretHint(e.target.value)}
              placeholder="রিকভারি বা অ্যাকাউন্টের তথ্য"
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/50"
            />
          </label>

          <button
            type="submit"
            className="btn-3d w-full min-h-[46px] rounded-xl px-4 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>জমা দিন ({formatBDT(rates[type] || 0)})</span>
          </button>
        </form>

        <section className="lg:col-span-7 surface-panel rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--color-line-subtle)] flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--color-ink)]">
              আপনার জমা দেওয়া অ্যাকাউন্ট
            </h2>
            <span className="text-xs text-[var(--color-ink-muted)] font-mono tabular-nums">
              {submissions.length} টি
            </span>
          </div>

          {submissions.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--color-ink-muted)]">
              এখনও কোনো অ্যাকাউন্ট জমা দেওয়া হয়নি। বাম পাশের ফর্ম থেকে প্রথম অ্যাকাউন্ট সাবমিট করুন।
            </div>
          ) : (
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {submissions.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[var(--color-ink)] truncate">
                      {item.emailOrUser}
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)] mt-0.5 flex items-center gap-2">
                      <span>{item.type}</span>
                      {item.createdAt ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.createdAt}</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-mono tabular-nums text-sm font-bold text-[var(--color-gold)]">
                      {formatBDT(item.rate)}
                    </span>
                    <StatusText status={item.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
