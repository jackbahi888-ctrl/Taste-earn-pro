import {
  ArrowLeft,
  Check,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  formatBDT,
  MARKET_TYPES,
  resolveProductImage,
  resolveTaskImage,
} from '../store/defaultState';
import type {
  AppSettings,
  AppState,
  MarketAccountType,
  ShopProduct,
  TaskItem,
  UserAccount,
} from '../types';
import { StatusText } from './StatusText';

type AdminTab = 'settings' | 'approvals' | 'tasks' | 'shop' | 'users';

interface AdminPanelProps {
  state: AppState;
  deviceLockedEmail: string | null;
  onExit: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateVideo: (key: keyof AppSettings['videos'], value: string) => void;
  onAddCategory: (cat: string) => void;
  onRemoveCategory: (cat: string) => void;
  onAddTask: (task: Omit<TaskItem, 'id'>) => void;
  onDeleteTask: (taskId: string) => void;
  onReviewTask: (submissionId: string, action: 'Completed' | 'Rejected') => void;
  onReviewWithdraw: (withdrawId: string, action: 'Completed' | 'Rejected') => void;
  onReviewMarket: (submissionId: string, action: 'Completed' | 'Rejected') => void;
  onUpdateMarketRate: (type: MarketAccountType, rate: number) => void;
  onAddProduct: (product: Omit<ShopProduct, 'id'>) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateUser: (email: string, patch: Partial<UserAccount>) => void;
  onUnlockDevice: () => void;
  onResetAll: () => void;
}

const ADMIN_TABS: Array<{ key: AdminTab; label: string }> = [
  { key: 'settings', label: 'Controls' },
  { key: 'approvals', label: 'Approvals' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'shop', label: 'Shop & Rates' },
  { key: 'users', label: 'Users' },
];

const TOGGLE_ITEMS: Array<{
  key: keyof Pick<
    AppSettings,
    | 'siteEnabled'
    | 'depositEnabled'
    | 'withdrawEnabled'
    | 'postJobEnabled'
    | 'marketplaceEnabled'
    | 'shopEnabled'
    | 'adsEnabled'
    | 'aiCheckEnabled'
  >;
  label: string;
  desc: string;
}> = [
  { key: 'siteEnabled', label: 'Site Active', desc: 'বন্ধ করলে ইউজাররা মেইনটেন্যান্স নোটিশ দেখবে।' },
  { key: 'depositEnabled', label: 'Add Money (Deposit)', desc: 'Shop Wallet ডিপোজিট ফর্ম চালু/বন্ধ।' },
  { key: 'withdrawEnabled', label: 'Withdraw Requests', desc: 'আর্নিং ব্যালেন্স উত্তোলন চালু/বন্ধ।' },
  { key: 'postJobEnabled', label: 'Post Job Button', desc: 'ইউজারের নতুন জব পোস্ট করার অপশন।' },
  { key: 'marketplaceEnabled', label: 'Marketplace Tab', desc: 'অ্যাকাউন্ট বিক্রি সেকশন চালু/বন্ধ।' },
  { key: 'shopEnabled', label: 'Digital Shop Tab', desc: 'প্রোডাক্ট কেনাকাটা চালু/বন্ধ।' },
  { key: 'adsEnabled', label: 'Sponsored Ad Banner', desc: 'টাস্ক ফিডে ডাইরেক্ট লিংক বিজ্ঞাপন।' },
  { key: 'aiCheckEnabled', label: 'AI Screenshot Check', desc: 'সাবমিশনে সার্ভার-সাইড ভেরিফিকেশন।' },
];

export function AdminPanel({
  state,
  deviceLockedEmail,
  onExit,
  onUpdateSettings,
  onUpdateVideo,
  onAddCategory,
  onRemoveCategory,
  onAddTask,
  onDeleteTask,
  onReviewTask,
  onReviewWithdraw,
  onReviewMarket,
  onUpdateMarketRate,
  onAddProduct,
  onDeleteProduct,
  onUpdateUser,
  onUnlockDevice,
  onResetAll,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('settings');

  const [newCat, setNewCat] = useState('');
  const [tTitle, setTTitle] = useState('');
  const [tCat, setTCat] = useState(state.categories[0] || '');
  const [tReward, setTReward] = useState('10');
  const [tShots, setTShots] = useState('1');
  const [tLink, setTLink] = useState('https://example.com');
  const [tImageUrl, setTImageUrl] = useState('');
  const [tDesc, setTDesc] = useState('');

  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState('Gmail');
  const [pPrice, setPPrice] = useState('150');
  const [pStock, setPStock] = useState('10');
  const [pDesc, setPDesc] = useState('');

  const pendingTasks = state.taskHistory.filter((t) => t.status === 'Pending');
  const pendingWithdraws = state.withdrawHistory.filter((w) => w.status === 'Pending');
  const pendingMarket = state.marketSubmissions.filter((m) => m.status === 'Pending');
  const totalPending = pendingTasks.length + pendingWithdraws.length + pendingMarket.length;

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) return;
    const cat = tCat || state.categories[0] || 'সাইন আপ করুন';
    const link = tLink.trim() || 'https://example.com';
    const title = tTitle.trim();
    onAddTask({
      title,
      cat,
      reward: Math.max(1, Number(tReward) || 5),
      reqScreenshots: Math.max(1, Math.min(4, Number(tShots) || 1)),
      link,
      imageUrl: resolveTaskImage({
        cat,
        title,
        link,
        imageUrl: tImageUrl.trim() || undefined,
      }),
      desc: tDesc.trim() || 'নির্দেশনা মেনে স্ক্রিনশট জমা দিন।',
      postedBy: 'TrustEarn Admin',
      createdAt: 'আজ',
    });
    setTTitle('');
    setTImageUrl('');
    setTDesc('');
  };

  const handleAddProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    onAddProduct({
      name: pName.trim(),
      cat: pCat,
      price: Math.max(1, Number(pPrice) || 100),
      stock: Math.max(0, Number(pStock) || 1),
      desc: pDesc.trim() || 'অর্ডার করার পর হিস্ট্রিতে ডেলিভারি তথ্য পাবেন।',
      imageUrl: resolveProductImage(pCat),
      deliveryTemplate: `${pCat.toUpperCase()}-ITEM-{CODE} | Verified`,
    });
    setPName('');
    setPDesc('');
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--color-line)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-white/8 hover:bg-white/12 border border-[var(--color-line-subtle)] text-[var(--color-ink)] cursor-pointer"
            aria-label="Back to app"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
              Admin Control Panel
            </h1>
            <p className="text-xs text-[var(--color-ink-muted)]">
              ফিচার টগল, অনুমোদন, রেট, প্রোডাক্ট ও ইউজার নিয়ন্ত্রণ
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold min-h-[40px] bg-white/5 hover:bg-white/10 border border-[var(--color-line-subtle)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SummaryMetric label="Pending Tasks" value={pendingTasks.length} />
        <SummaryMetric label="Pending Withdraws" value={pendingWithdraws.length} />
        <SummaryMetric label="Market Queue" value={pendingMarket.length} />
        <SummaryMetric label="Registered Users" value={state.users.length} />
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 rounded-xl bg-[var(--color-surface)] border border-[var(--color-line-subtle)]">
        {ADMIN_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tab === t.key
                ? 'bg-[var(--color-crimson)] text-white'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            {t.key === 'approvals' ? `${t.label} (${totalPending})` : t.label}
          </button>
        ))}
      </div>

      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 surface-panel rounded-2xl divide-y divide-[var(--color-line-subtle)]">
            {TOGGLE_ITEMS.map((item) => {
              const checked = state.settings[item.key];
              return (
                <div
                  key={item.key}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-semibold text-[var(--color-ink)]">
                      {item.label}
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => onUpdateSettings({ [item.key]: !checked })}
                    className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                      checked ? 'bg-[var(--color-crimson)]' : 'bg-white/15'
                    }`}
                  >
                    <span
                      className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </section>

          <section className="lg:col-span-5 surface-panel rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[var(--color-ink)]">
              উইথড্র লিমিট, লিংক ও ভিডিও কনফিগ
            </h2>

            <label className="block space-y-1.5 rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line)] p-3.5">
              <span className="text-xs font-semibold text-[var(--color-gold)]">
                Minimum Withdraw Amount (৳)
              </span>
              <input
                type="number"
                min={1}
                value={state.settings.minWithdrawAmount}
                onChange={(e) =>
                  onUpdateSettings({
                    minWithdrawAmount: Math.max(1, Number(e.target.value) || 300),
                  })
                }
                className="w-full min-h-[42px] rounded-xl bg-[#21080f] border border-[var(--color-line-subtle)] px-3 text-base font-mono tabular-nums font-bold text-[var(--color-ink)]"
              />
              <span className="block text-[11px] text-[var(--color-ink-muted)]">
                বর্তমানে ইউজাররা কমপক্ষে {formatBDT(state.settings.minWithdrawAmount)} উইথড্র করতে পারবে।
              </span>
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-ink-muted)]">Ad Banner Label</span>
              <input
                type="text"
                value={state.settings.adLabel}
                onChange={(e) => onUpdateSettings({ adLabel: e.target.value })}
                className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3 text-sm text-[var(--color-ink)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-ink-muted)]">Ad Direct Link</span>
              <input
                type="url"
                value={state.settings.adDirectLink}
                onChange={(e) => onUpdateSettings({ adDirectLink: e.target.value })}
                className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3 text-xs font-mono text-[var(--color-ink)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-ink-muted)]">Auto-Pay Link</span>
              <input
                type="url"
                value={state.settings.autoPayLink}
                onChange={(e) => onUpdateSettings({ autoPayLink: e.target.value })}
                className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3 text-xs font-mono text-[var(--color-ink)]"
              />
            </label>

            <div className="pt-2 border-t border-[var(--color-line-subtle)] space-y-3">
              <div className="text-xs font-semibold text-[var(--color-gold)]">
                Video Guide Embed URLs
              </div>
              {(['task', 'deposit', 'postJob'] as const).map((vk) => (
                <label key={vk} className="block space-y-1">
                  <span className="text-xs text-[var(--color-ink-muted)] capitalize">
                    {vk} Guide URL
                  </span>
                  <input
                    type="url"
                    value={state.settings.videos[vk]}
                    onChange={(e) => onUpdateVideo(vk, e.target.value)}
                    className="w-full min-h-[40px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3 text-xs font-mono text-[var(--color-ink)]"
                  />
                </label>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'approvals' && (
        <div className="space-y-6">
          <section className="surface-panel rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--color-line-subtle)] font-bold text-sm text-[var(--color-ink)]">
              Task Submissions ({state.taskHistory.length})
            </div>
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {state.taskHistory.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-sm font-semibold text-[var(--color-ink)]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)]">
                      {item.userEmail} ·{' '}
                      <span className="font-mono tabular-nums text-[var(--color-gold)]">
                        {formatBDT(item.amount)}
                      </span>
                    </div>
                    {item.aiSummary && (
                      <div className="text-xs text-[var(--color-gold)]/90">
                        AI Note: {item.aiSummary}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.status === 'Pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onReviewTask(item.id, 'Completed')}
                          className="inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-xl bg-[var(--color-ok)]/15 hover:bg-[var(--color-ok)]/25 text-[var(--color-ok)] text-xs font-bold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewTask(item.id, 'Rejected')}
                          className="inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-xl bg-[var(--color-bad)]/15 hover:bg-[var(--color-bad)]/25 text-[var(--color-bad)] text-xs font-bold cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    ) : (
                      <StatusText status={item.status} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="surface-panel rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--color-line-subtle)] font-bold text-sm text-[var(--color-ink)]">
              Withdraw Requests ({state.withdrawHistory.length})
            </div>
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {state.withdrawHistory.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--color-ink)]">
                      {item.method} · {item.accountNumber || '—'}
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                      {item.userEmail} ·{' '}
                      <span className="font-mono tabular-nums text-[var(--color-gold)]">
                        {formatBDT(item.amount)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.status === 'Pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onReviewWithdraw(item.id, 'Completed')}
                          className="inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-xl bg-[var(--color-ok)]/15 hover:bg-[var(--color-ok)]/25 text-[var(--color-ok)] text-xs font-bold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Paid</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewWithdraw(item.id, 'Rejected')}
                          className="inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-xl bg-[var(--color-bad)]/15 hover:bg-[var(--color-bad)]/25 text-[var(--color-bad)] text-xs font-bold cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject &amp; Refund</span>
                        </button>
                      </>
                    ) : (
                      <StatusText status={item.status} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="surface-panel rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--color-line-subtle)] font-bold text-sm text-[var(--color-ink)]">
              Marketplace Submissions ({state.marketSubmissions.length})
            </div>
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {state.marketSubmissions.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--color-ink)] truncate">
                      {item.type} — {item.emailOrUser}
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                      {item.userEmail} ·{' '}
                      <span className="font-mono tabular-nums text-[var(--color-gold)]">
                        {formatBDT(item.rate)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.status === 'Pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onReviewMarket(item.id, 'Completed')}
                          className="inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-xl bg-[var(--color-ok)]/15 hover:bg-[var(--color-ok)]/25 text-[var(--color-ok)] text-xs font-bold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewMarket(item.id, 'Rejected')}
                          className="inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-xl bg-[var(--color-bad)]/15 hover:bg-[var(--color-bad)]/25 text-[var(--color-bad)] text-xs font-bold cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    ) : (
                      <StatusText status={item.status} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'tasks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5">
            <form
              onSubmit={handleAddTask}
              className="surface-panel rounded-2xl p-5 space-y-3.5"
            >
              <h2 className="text-base font-bold text-[var(--color-ink)]">
                নতুন টাস্ক যুক্ত করুন
              </h2>
              <input
                type="text"
                value={tTitle}
                onChange={(e) => setTTitle(e.target.value)}
                required
                placeholder="টাস্কের শিরোনাম"
                className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
              />
              <select
                value={tCat}
                onChange={(e) => setTCat(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
              >
                {state.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={1}
                  value={tReward}
                  onChange={(e) => setTReward(e.target.value)}
                  placeholder="Reward (৳)"
                  className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm font-mono tabular-nums text-[var(--color-ink)]"
                />
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={tShots}
                  onChange={(e) => setTShots(e.target.value)}
                  placeholder="Screenshots"
                  className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm font-mono tabular-nums text-[var(--color-ink)]"
                />
              </div>
              <input
                type="url"
                value={tLink}
                onChange={(e) => setTLink(e.target.value)}
                placeholder="https://..."
                className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-xs font-mono text-[var(--color-ink)]"
              />
              <input
                type="url"
                value={tImageUrl}
                onChange={(e) => setTImageUrl(e.target.value)}
                placeholder="লোগো/ইমেজ URL (খালি রাখলে অটো বসবে)"
                className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-xs font-mono text-[var(--color-ink)]"
              />
              <textarea
                rows={2}
                value={tDesc}
                onChange={(e) => setTDesc(e.target.value)}
                placeholder="কাজের বিস্তারিত নির্দেশনা..."
                className="w-full rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] p-3 text-sm text-[var(--color-ink)]"
              />
              <button
                type="submit"
                className="btn-3d w-full min-h-[44px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Task</span>
              </button>
            </form>

            <section className="surface-panel rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-bold text-[var(--color-ink)]">Categories</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCat.trim()) return;
                  onAddCategory(newCat.trim());
                  setNewCat('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  placeholder="নতুন ক্যাটাগরি..."
                  className="flex-1 min-h-[40px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3 text-sm text-[var(--color-ink)]"
                />
                <button
                  type="submit"
                  className="btn-gold-3d px-4 rounded-xl text-xs font-extrabold min-h-[40px] cursor-pointer"
                >
                  Add
                </button>
              </form>
              <div className="divide-y divide-[var(--color-line-subtle)]">
                {state.categories.map((cat) => (
                  <div
                    key={cat}
                    className="py-2 flex items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]"
                  >
                    <span className="truncate">{cat}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveCategory(cat)}
                      className="text-[var(--color-bad)] hover:opacity-80 min-h-[28px] min-w-[28px] flex items-center justify-center cursor-pointer"
                      aria-label={`Remove ${cat}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="lg:col-span-7 surface-panel rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--color-line-subtle)] font-bold text-sm text-[var(--color-ink)]">
              Active Tasks ({state.tasks.length})
            </div>
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {state.tasks.map((task) => (
                <div
                  key={task.id}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={resolveTaskImage(task)}
                      alt={task.title}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-xl object-cover border border-[var(--color-line)] bg-[#140508] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--color-ink)] truncate">
                        {task.title}
                      </div>
                      <div className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                        {task.cat} · {task.reqScreenshots}টি স্ক্রিনশট ·{' '}
                        <span className="font-mono tabular-nums text-[var(--color-gold)]">
                          {formatBDT(task.reward)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[var(--color-bad)]/10 text-[var(--color-bad)] hover:bg-[var(--color-bad)]/20 shrink-0 cursor-pointer"
                    aria-label="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'shop' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 space-y-5">
            <div className="surface-panel rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-bold text-[var(--color-ink)]">
                Marketplace Rates (৳)
              </h2>
              <div className="space-y-2.5">
                {MARKET_TYPES.map((mType) => (
                  <div key={mType} className="flex items-center justify-between gap-4">
                    <span className="text-sm text-[var(--color-ink)]">{mType}</span>
                    <input
                      type="number"
                      min={1}
                      value={state.marketRates[mType] || 0}
                      onChange={(e) =>
                        onUpdateMarketRate(mType, Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-28 min-h-[40px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3 text-right font-mono tabular-nums text-sm text-[var(--color-gold)]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleAddProduct}
              className="surface-panel rounded-2xl p-5 space-y-3.5"
            >
              <h2 className="text-base font-bold text-[var(--color-ink)]">
                নতুন শপ প্রোডাক্ট
              </h2>
              <input
                type="text"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                required
                placeholder="প্রোডাক্টের নাম"
                className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
              />
              <select
                value={pCat}
                onChange={(e) => setPCat(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
              >
                <option value="Gmail">Gmail</option>
                <option value="Proxy">Proxy</option>
                <option value="VPN">VPN</option>
                <option value="Facebook">Facebook</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={1}
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  placeholder="Price (৳)"
                  className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm font-mono tabular-nums text-[var(--color-ink)]"
                />
                <input
                  type="number"
                  min={0}
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  placeholder="Stock"
                  className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm font-mono tabular-nums text-[var(--color-ink)]"
                />
              </div>
              <textarea
                rows={2}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                placeholder="সংক্ষিপ্ত বিবরণ..."
                className="w-full rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] p-3 text-sm text-[var(--color-ink)]"
              />
              <button
                type="submit"
                className="btn-gold-3d w-full min-h-[44px] rounded-xl text-sm font-extrabold cursor-pointer"
              >
                Add Product
              </button>
            </form>
          </section>

          <section className="lg:col-span-7 surface-panel rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--color-line-subtle)] font-bold text-sm text-[var(--color-ink)]">
              Shop Catalog ({state.shopProducts.length})
            </div>
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {state.shopProducts.map((p) => (
                <div
                  key={p.id}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--color-ink)] truncate">
                      {p.name}
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                      {p.cat} · Stock {p.stock ?? 0} ·{' '}
                      <span className="font-mono tabular-nums text-[var(--color-gold)]">
                        {formatBDT(p.price)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(p.id)}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[var(--color-bad)]/10 text-[var(--color-bad)] hover:bg-[var(--color-bad)]/20 shrink-0 cursor-pointer"
                    aria-label="Delete product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          <div className="surface-panel rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[var(--color-ink-muted)]">
              Current device lock:{' '}
              <span className="font-mono text-[var(--color-ink)]">
                {deviceLockedEmail || 'Unlocked'}
              </span>
            </div>
            <button
              type="button"
              onClick={onUnlockDevice}
              className="min-h-[38px] px-4 rounded-xl bg-white/8 hover:bg-white/12 border border-[var(--color-line-subtle)] text-xs font-semibold text-[var(--color-gold)] self-start sm:self-auto cursor-pointer"
            >
              Unlock Device
            </button>
          </div>

          <section className="surface-panel rounded-2xl divide-y divide-[var(--color-line-subtle)]">
            {state.users.map((u) => (
              <div key={u.email} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--color-ink)]">
                      {u.name} {u.banned ? '· Banned' : ''}
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)] font-mono truncate">
                      {u.email} · Completed {u.completed} · Rejected {u.rejected}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateUser(u.email, { banned: !u.banned })}
                    className={`min-h-[38px] px-4 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                      u.banned
                        ? 'bg-[var(--color-ok)]/15 text-[var(--color-ok)]'
                        : 'bg-[var(--color-bad)]/15 text-[var(--color-bad)]'
                    }`}
                  >
                    {u.banned ? 'Unban User' : 'Ban User'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs text-[var(--color-ink-muted)]">Earn Balance (৳)</span>
                    <input
                      type="number"
                      value={u.earnBalance}
                      onChange={(e) =>
                        onUpdateUser(u.email, {
                          earnBalance: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full min-h-[40px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3 font-mono tabular-nums text-sm text-[var(--color-gold)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[var(--color-ink-muted)]">Shop Balance (৳)</span>
                    <input
                      type="number"
                      value={u.shopBalance}
                      onChange={(e) =>
                        onUpdateUser(u.email, {
                          shopBalance: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full min-h-[40px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3 font-mono tabular-nums text-sm text-[var(--color-ink)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[var(--color-ink-muted)]">Admin Note</span>
                    <input
                      type="text"
                      value={u.note}
                      onChange={(e) => onUpdateUser(u.email, { note: e.target.value })}
                      placeholder="Optional note"
                      className="w-full min-h-[40px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3 text-xs text-[var(--color-ink)]"
                    />
                  </label>
                </div>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}

function SummaryMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="surface-panel rounded-2xl p-4">
      <div className="text-xs text-[var(--color-ink-muted)]">{label}</div>
      <div className="text-2xl font-bold font-mono tabular-nums text-[var(--color-gold)] mt-1">
        {value}
      </div>
    </div>
  );
}
