import {
  ArrowUpRight,
  Banknote,
  Lock,
  PlayCircle,
  Wallet,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatBDT } from '../store/defaultState';
import type { AppSettings, UserAccount, VideoKey } from '../types';

interface WalletViewProps {
  user: UserAccount;
  settings: AppSettings;
  onAddMoney: (payload: { amount: number; txId: string; method: string }) => void;
  onGoWithdraw: () => void;
  onOpenVideo: (key: VideoKey, label: string) => void;
}

const DEPOSIT_METHODS = ['bKash Auto-Pay', 'Nagad Auto-Pay', 'Rocket Auto-Pay'];

export function WalletView({
  user,
  settings,
  onAddMoney,
  onGoWithdraw,
  onOpenVideo,
}: WalletViewProps) {
  const [addAmount, setAddAmount] = useState('200');
  const [addTxId, setAddTxId] = useState('');
  const [addMethod, setAddMethod] = useState(DEPOSIT_METHODS[0]);

  const minWithdraw = Math.max(1, Number(settings.minWithdrawAmount) || 300);

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(addAmount);
    if (!amt || amt <= 0 || !addTxId.trim()) return;
    onAddMoney({ amount: amt, txId: addTxId.trim(), method: addMethod });
    setAddTxId('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
            ওয়ালেট ও লেনদেন
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            কাজের আর্নিং ব্যালেন্স ও শপ ডিপোজিট ব্যালেন্স সম্পূর্ণ আলাদাভাবে পরিচালিত হয়।
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenVideo('deposit', 'Add Money / Auto-Pay ভিডিও গাইড')}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold min-h-[42px] bg-white/5 hover:bg-white/10 border border-[var(--color-line)] text-[var(--color-gold)] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <PlayCircle className="w-4 h-4" />
          <span>ডিপোজিট ভিডিও গাইড</span>
        </button>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="surface-gold-border rounded-2xl p-6 space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Banknote className="w-4 h-4 text-[var(--color-ok)]" />
              <span>Earning Balance (Withdraw Eligible)</span>
            </span>
          </div>
          <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-[var(--color-gold)]">
            {formatBDT(user.earnBalance)}
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            কাজ সম্পন্ন ও মার্কেটপ্লেস অ্যাপ্রুভালের টাকা এখানে জমা হয়। এই ব্যালেন্স শপে ব্যবহার করা যায় না।
          </p>
        </div>

        <div className="surface-panel rounded-2xl p-6 space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-[var(--color-gold)]" />
              <span>Shop Wallet (Orders Only)</span>
            </span>
          </div>
          <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-[var(--color-ink)]">
            {formatBDT(user.shopBalance)}
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            Add Money / Auto-Pay দিয়ে ডিপোজিট করা ব্যালেন্স। শপ থেকে প্রোডাক্ট কিনতে ব্যবহৃত হয়।
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="surface-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[var(--color-ink)]">
                Add Money (Shop Wallet)
              </h2>
              <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                Auto-Pay লিংকে পেমেন্ট করে TxID সাবমিট করুন।
              </p>
            </div>
            {settings.autoPayLink && (
              <a
                href={settings.autoPayLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-gold)] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Pay Link</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {!settings.depositEnabled ? (
            <div className="rounded-xl border border-dashed border-[var(--color-bad)]/50 bg-[var(--color-bad)]/5 p-6 text-center space-y-2">
              <Lock className="w-6 h-6 text-[var(--color-bad)] mx-auto" />
              <div className="text-sm font-bold text-[var(--color-ink)]">
                Add Money সাময়িকভাবে বন্ধ আছে
              </div>
              <p className="text-xs text-[var(--color-ink-muted)]">
                অ্যাডমিন প্যানেল থেকে Deposit আবার চালু হলে এখানে ফর্ম দেখা যাবে।
              </p>
            </div>
          ) : (
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {[100, 200, 500, 1000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAddAmount(String(preset))}
                    className={`min-h-[38px] px-3.5 rounded-xl text-xs font-mono tabular-nums font-semibold transition-colors cursor-pointer ${
                      Number(addAmount) === preset
                        ? 'bg-[var(--color-gold)] text-[#21070d]'
                        : 'bg-white/5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] border border-[var(--color-line-subtle)]'
                    }`}
                  >
                    {formatBDT(preset)}
                  </button>
                ))}
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs text-[var(--color-ink-muted)]">পেমেন্ট মেথড</span>
                <select
                  value={addMethod}
                  onChange={(e) => setAddMethod(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
                >
                  {DEPOSIT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs text-[var(--color-ink-muted)]">পরিমাণ (৳)</span>
                <input
                  type="number"
                  min={10}
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  required
                  className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm font-mono tabular-nums text-[var(--color-ink)]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs text-[var(--color-ink-muted)]">
                  Transaction ID (TxID)
                </span>
                <input
                  type="text"
                  value={addTxId}
                  onChange={(e) => setAddTxId(e.target.value)}
                  placeholder="যেমন: BL9X82K7QA"
                  required
                  className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm font-mono text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/50"
                />
              </label>

              <button
                type="submit"
                className="btn-gold-3d w-full min-h-[46px] rounded-xl text-sm font-extrabold cursor-pointer"
              >
                Auto-Pay যাচাই ও যোগ করুন
              </button>
            </form>
          )}
        </section>

        <section className="surface-gold-border rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              টাকা উত্তোলন (Withdraw)
            </h2>
            <p className="text-xs text-[var(--color-ink-muted)]">
              উইথড্র এখন আলাদা ক্যাটাগরিতে! বিকাশ, নগদ, রকেট ও বাইনান্স দিয়ে সহজেই উত্তোলন করুন।
            </p>
          </div>

          <div className="rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] divide-y divide-[var(--color-line-subtle)] text-sm">
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-[var(--color-ink-muted)]">উত্তোলনযোগ্য ব্যালেন্স</span>
              <span className="font-mono tabular-nums font-bold text-[var(--color-gold)]">
                {formatBDT(user.earnBalance)}
              </span>
            </div>
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-[var(--color-ink-muted)]">মিনিমাম উইথড্র</span>
              <span className="font-mono tabular-nums font-bold text-[var(--color-ink)]">
                {formatBDT(minWithdraw)}
              </span>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-[var(--color-ink-muted)]">মেথডসমূহ</span>
              <span className="text-xs font-semibold text-[var(--color-ink)]">
                বিকাশ · নগদ · রকেট · বাইনান্স
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoWithdraw}
            className="btn-3d w-full min-h-[48px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Banknote className="w-4 h-4" />
            <span>Withdraw পেজে যান</span>
          </button>
        </section>
      </div>
    </div>
  );
}
