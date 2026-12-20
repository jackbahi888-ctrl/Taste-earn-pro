import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  Clock,
  Lock,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { formatBDT } from '../store/defaultState';
import type { AppSettings, UserAccount, WithdrawRequest } from '../types';
import { StatusText } from './StatusText';

interface WithdrawMethodConfig {
  id: string;
  name: string;
  bnName: string;
  hint: string;
  inputLabel: string;
  placeholder: string;
  badgeText: string;
  accentBg: string;
  accentText: string;
  activeBorder: string;
}

const WITHDRAW_METHODS: WithdrawMethodConfig[] = [
  {
    id: 'bKash',
    name: 'bKash',
    bnName: 'বিকাশ',
    hint: 'Personal / Agent',
    inputLabel: 'বিকাশ নাম্বার',
    placeholder: '01XXXXXXXXX',
    badgeText: 'bK',
    accentBg: 'bg-[#e2136e]/20',
    accentText: 'text-[#ff5ea4]',
    activeBorder: 'border-[#e2136e] bg-[#e2136e]/12',
  },
  {
    id: 'Nagad',
    name: 'Nagad',
    bnName: 'নগদ',
    hint: 'Personal Account',
    inputLabel: 'নগদ নাম্বার',
    placeholder: '01XXXXXXXXX',
    badgeText: 'NG',
    accentBg: 'bg-[#f7941d]/20',
    accentText: 'text-[#ffb454]',
    activeBorder: 'border-[#f7941d] bg-[#f7941d]/12',
  },
  {
    id: 'Rocket',
    name: 'Rocket',
    bnName: 'রকেট',
    hint: 'DBBL Mobile Banking',
    inputLabel: 'রকেট নাম্বার',
    placeholder: '01XXXXXXXXXX',
    badgeText: 'RK',
    accentBg: 'bg-[#8c3494]/25',
    accentText: 'text-[#d985e0]',
    activeBorder: 'border-[#b95ec2] bg-[#8c3494]/15',
  },
  {
    id: 'Binance',
    name: 'Binance',
    bnName: 'বাইনান্স',
    hint: 'Pay ID / UID / USDT',
    inputLabel: 'Binance Pay ID / UID / USDT Address',
    placeholder: 'যেমন: 123456789 বা T... (TRC20)',
    badgeText: 'BN',
    accentBg: 'bg-[#f0b90b]/20',
    accentText: 'text-[#fcd535]',
    activeBorder: 'border-[#f0b90b] bg-[#f0b90b]/12',
  },
];

interface WithdrawViewProps {
  user: UserAccount;
  settings: AppSettings;
  withdrawHistory: WithdrawRequest[];
  onWithdraw: (payload: {
    method: string;
    accountNumber: string;
    amount: number;
  }) => void;
  onGoTasks: () => void;
}

export function WithdrawView({
  user,
  settings,
  withdrawHistory,
  onWithdraw,
  onGoTasks,
}: WithdrawViewProps) {
  const minWithdraw = Math.max(1, Number(settings.minWithdrawAmount) || 300);
  const [selectedMethodId, setSelectedMethodId] = useState<string>(WITHDRAW_METHODS[0].id);
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState(String(minWithdraw));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedMethod = useMemo(
    () => WITHDRAW_METHODS.find((m) => m.id === selectedMethodId) || WITHDRAW_METHODS[0],
    [selectedMethodId],
  );

  const pendingTotal = useMemo(
    () =>
      withdrawHistory
        .filter((w) => w.status === 'Pending')
        .reduce((sum, w) => sum + w.amount, 0),
    [withdrawHistory],
  );

  const completedTotal = useMemo(
    () =>
      withdrawHistory
        .filter((w) => w.status === 'Completed')
        .reduce((sum, w) => sum + w.amount, 0),
    [withdrawHistory],
  );

  const presetAmounts = useMemo(() => {
    const unique = new Set<number>([minWithdraw, minWithdraw * 2, 500, 1000]);
    return Array.from(unique)
      .filter((v) => v >= minWithdraw)
      .sort((a, b) => a - b)
      .slice(0, 4);
  }, [minWithdraw]);

  const numericAmount = Number(amount) || 0;
  const shortfall = Math.max(0, minWithdraw - user.earnBalance);
  const meetsBalance = user.earnBalance >= minWithdraw;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanNumber = accountNumber.trim();
    if (!cleanNumber) {
      setErrorMsg(`দয়া করে আপনার ${selectedMethod.inputLabel} দিন।`);
      return;
    }

    if (numericAmount < minWithdraw) {
      setErrorMsg(
        `মিনিমাম উইথড্র ${formatBDT(minWithdraw)}। এর কম টাকা উত্তোলন করা যাবে না।`,
      );
      return;
    }

    if (numericAmount > user.earnBalance) {
      setErrorMsg(
        `পর্যাপ্ত Earning Balance নেই। সর্বোচ্চ ${formatBDT(user.earnBalance)} উইথড্র করতে পারবেন।`,
      );
      return;
    }

    onWithdraw({
      method: selectedMethod.name,
      accountNumber: cleanNumber,
      amount: numericAmount,
    });
    setAccountNumber('');
    setAmount(String(minWithdraw));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
            টাকা উত্তোলন (Withdraw)
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            বিকাশ, নগদ, রকেট ও বাইনান্সের মাধ্যমে আপনার অর্জিত টাকা সহজেই উইথড্র করুন।
          </p>
        </div>
        <button
          type="button"
          onClick={onGoTasks}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold min-h-[42px] bg-white/8 hover:bg-white/12 border border-[var(--color-line)] text-[var(--color-gold)] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Wallet className="w-4 h-4" />
          <span>আরও কাজ করুন</span>
        </button>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="surface-gold-border rounded-2xl p-5 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
            <Banknote className="w-4 h-4 text-[var(--color-ok)]" />
            <span>উত্তোলনযোগ্য ব্যালেন্স</span>
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--color-gold)]">
            {formatBDT(user.earnBalance)}
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            শুধুমাত্র Earn Balance থেকে উইথড্র করা যায়
          </p>
        </div>

        <div className="surface-panel rounded-2xl p-5 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
            <ShieldCheck className="w-4 h-4 text-[var(--color-gold)]" />
            <span>মিনিমাম উইথড্র</span>
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--color-ink)]">
            {formatBDT(minWithdraw)}
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            অ্যাডমিন প্যানেল থেকে এই সীমা নিয়ন্ত্রিত
          </p>
        </div>

        <div className="surface-panel rounded-2xl p-5 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
            <Clock className="w-4 h-4 text-[var(--color-warn)]" />
            <span>Pending / Total Paid</span>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--color-ink)]">
            {formatBDT(pendingTotal)}
            <span className="text-sm font-normal text-[var(--color-ok)]">
              {' '}
              / {formatBDT(completedTotal)}
            </span>
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            মোট রিকোয়েস্ট: {withdrawHistory.length}টি
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 surface-panel rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              উইথড্র মেথড বেছে নিন
            </h2>
            <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
              যেকোনো একটি মাধ্যমে আপনার সঠিক নাম্বার বা ওয়ালেট আইডি দিন।
            </p>
          </div>

          {!settings.withdrawEnabled ? (
            <div className="rounded-2xl border border-dashed border-[var(--color-bad)]/50 bg-[var(--color-bad)]/8 p-8 text-center space-y-2.5">
              <Lock className="w-8 h-8 text-[var(--color-bad)] mx-auto" />
              <div className="text-base font-bold text-[var(--color-ink)]">
                Withdraw সাময়িকভাবে বন্ধ আছে
              </div>
              <p className="text-xs text-[var(--color-ink-muted)]">
                অ্যাডমিন প্যানেল থেকে Withdraw চালু হলে এখান থেকে রিকোয়েস্ট পাঠাতে পারবেন।
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {WITHDRAW_METHODS.map((method) => {
                  const active = method.id === selectedMethod.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setSelectedMethodId(method.id);
                        setErrorMsg(null);
                      }}
                      className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${
                        active
                          ? `${method.activeBorder} ring-1 ring-white/10`
                          : 'bg-[var(--color-surface-input)] border-[var(--color-line-subtle)] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span
                          className={`w-9 h-9 rounded-xl ${method.accentBg} ${method.accentText} font-mono font-bold text-xs flex items-center justify-center`}
                        >
                          {method.badgeText}
                        </span>
                        {active && (
                          <CheckCircle2 className="w-4 h-4 text-[var(--color-gold)] shrink-0" />
                        )}
                      </div>
                      <div className="text-sm font-bold text-[var(--color-ink)]">
                        {method.bnName}
                      </div>
                      <div className="text-[11px] text-[var(--color-ink-muted)] truncate">
                        {method.name}
                      </div>
                    </button>
                  );
                })}
              </div>

              {!meetsBalance && (
                <div className="rounded-xl bg-[var(--color-warn)]/10 border border-[var(--color-warn)]/35 px-4 py-3 text-xs text-[var(--color-warn)] flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    উইথড্র করতে কমপক্ষে <strong>{formatBDT(minWithdraw)}</strong> প্রয়োজন। আপনার
                    আরও <strong>{formatBDT(shortfall)}</strong> আয় করতে হবে।
                  </span>
                </div>
              )}

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                  {selectedMethod.inputLabel} ({selectedMethod.hint})
                </span>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => {
                    setAccountNumber(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder={selectedMethod.placeholder}
                  required
                  className="w-full min-h-[46px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-4 text-sm font-mono text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/50 focus:border-[var(--color-gold)]/50 focus:outline-none"
                />
              </label>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                    উত্তোলনের পরিমাণ (৳) — মিনিমাম {formatBDT(minWithdraw)}
                  </span>
                  {meetsBalance && (
                    <button
                      type="button"
                      onClick={() => {
                        setAmount(String(user.earnBalance));
                        setErrorMsg(null);
                      }}
                      className="text-xs font-bold text-[var(--color-gold)] hover:underline cursor-pointer"
                    >
                      Max ({formatBDT(user.earnBalance)})
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {presetAmounts.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAmount(String(preset));
                        setErrorMsg(null);
                      }}
                      className={`min-h-[38px] px-3.5 rounded-xl text-xs font-mono tabular-nums font-semibold transition-colors cursor-pointer ${
                        numericAmount === preset
                          ? 'bg-[var(--color-gold)] text-[#21070d]'
                          : 'bg-white/5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] border border-[var(--color-line-subtle)]'
                      }`}
                    >
                      {formatBDT(preset)}
                    </button>
                  ))}
                </div>

                <input
                  type="number"
                  min={minWithdraw}
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder={`কমপক্ষে ${minWithdraw}`}
                  required
                  className="w-full min-h-[46px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-4 text-sm font-mono tabular-nums text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/50 focus:border-[var(--color-gold)]/50 focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div className="rounded-xl bg-[var(--color-bad)]/10 border border-[var(--color-bad)]/35 px-4 py-3 text-xs text-[var(--color-bad)] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!meetsBalance}
                className="btn-3d w-full min-h-[48px] rounded-xl text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                {selectedMethod.bnName} ({selectedMethod.name})-এ Withdraw রিকোয়েস্ট পাঠান
              </button>
            </form>
          )}
        </section>

        <section className="lg:col-span-5 surface-panel rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--color-line-subtle)] flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--color-ink)]">
              সাম্প্রতিক Withdraw তালিকা
            </h2>
            <span className="text-xs font-mono text-[var(--color-gold)]">
              {withdrawHistory.length}
            </span>
          </div>

          {withdrawHistory.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--color-ink-muted)]">
              এখনও কোনো Withdraw রিকোয়েস্ট পাঠানো হয়নি।
            </div>
          ) : (
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {withdrawHistory.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-bold text-[var(--color-ink)] truncate">
                      {item.method}
                    </div>
                    <div className="text-xs font-mono text-[var(--color-ink-muted)] truncate">
                      {item.accountNumber || '—'}
                    </div>
                    {item.createdAt && (
                      <div className="text-[11px] text-[var(--color-ink-muted)]">
                        {item.createdAt}
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <div className="font-mono tabular-nums text-sm font-bold text-[var(--color-gold)]">
                      {formatBDT(item.amount)}
                    </div>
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
