import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { formatBDT, resolveTaskImage } from '../store/defaultState';
import type {
  DepositRecord,
  HistoryFilter,
  HistorySection,
  MarketSubmission,
  ShopOrder,
  TaskSubmission,
  WithdrawRequest,
} from '../types';
import { StatusText } from './StatusText';

interface HistoryViewProps {
  taskHistory: TaskSubmission[];
  withdrawHistory: WithdrawRequest[];
  marketSubmissions: MarketSubmission[];
  shopOrders: ShopOrder[];
  depositHistory: DepositRecord[];
  onCopy: (text: string) => void;
}

const SECTIONS: Array<{ key: HistorySection; label: string }> = [
  { key: 'tasks', label: 'Tasks' },
  { key: 'withdraw', label: 'Withdraw' },
  { key: 'market', label: 'Market' },
  { key: 'orders', label: 'Orders' },
  { key: 'deposits', label: 'Deposits' },
];

const FILTERS: HistoryFilter[] = ['ALL', 'Pending', 'Completed', 'Rejected'];

export function HistoryView({
  taskHistory,
  withdrawHistory,
  marketSubmissions,
  shopOrders,
  depositHistory,
  onCopy,
}: HistoryViewProps) {
  const [section, setSection] = useState<HistorySection>('tasks');
  const [filter, setFilter] = useState<HistoryFilter>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, value: string) => {
    onCopy(value);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  const filteredTasks = taskHistory.filter(
    (t) => filter === 'ALL' || t.status === filter,
  );
  const filteredWithdraws = withdrawHistory.filter(
    (w) => filter === 'ALL' || w.status === filter,
  );
  const filteredMarket = marketSubmissions.filter(
    (m) => filter === 'ALL' || m.status === filter,
  );
  const filteredDeposits = depositHistory.filter(
    (d) => filter === 'ALL' || d.status === filter,
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
          লেনদেন ও কাজের হিস্ট্রি
        </h1>
        <p className="text-sm text-[var(--color-ink-muted)]">
          আপনার সকল টাস্ক সাবমিশন, উইথড্র, মার্কেটপ্লেস অ্যাকাউন্ট এবং শপ অর্ডারের ডেলিভারি তথ্য এখানে সংরক্ষিত থাকে।
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 rounded-xl bg-[var(--color-surface)] border border-[var(--color-line-subtle)]">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSection(s.key)}
              className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                section === s.key
                  ? 'bg-[var(--color-crimson)] text-white'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {section !== 'orders' && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  filter === f
                    ? 'bg-[var(--color-gold)] text-[#21070d] font-bold'
                    : 'bg-white/5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {f === 'ALL' ? 'সব' : f}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="surface-panel rounded-2xl overflow-hidden">
        {section === 'tasks' && (
          filteredTasks.length === 0 ? (
            <EmptyRow text="এই ফিল্টারে কোনো টাস্ক হিস্ট্রি পাওয়া যায়নি।" />
          ) : (
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {filteredTasks.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <img
                      src={resolveTaskImage({ title: item.title })}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-xl object-cover border border-[var(--color-line)] bg-[#140508] shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="font-semibold text-sm text-[var(--color-ink)]">
                        {item.title}
                      </div>
                      <div className="text-xs text-[var(--color-ink-muted)] flex flex-wrap items-center gap-2">
                      {item.createdAt && <span>{item.createdAt}</span>}
                      {item.screenshotCount ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.screenshotCount}টি স্ক্রিনশট</span>
                        </>
                      ) : null}
                      {item.proofText ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate max-w-xs">{item.proofText}</span>
                        </>
                      ) : null}
                    </div>
                      {item.aiSummary && (
                        <p className="text-xs text-[var(--color-gold)]/90 pt-0.5">
                          Auto-check: {item.aiSummary}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-mono tabular-nums text-sm font-bold text-[var(--color-gold)]">
                      {formatBDT(item.amount)}
                    </span>
                    <StatusText status={item.status} />
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {section === 'withdraw' && (
          filteredWithdraws.length === 0 ? (
            <EmptyRow text="কোনো Withdraw রেকর্ড পাওয়া যায়নি।" />
          ) : (
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {filteredWithdraws.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[var(--color-ink)]">
                      {item.method}
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)] flex items-center gap-2 mt-0.5 font-mono">
                      <span>{item.accountNumber || '—'}</span>
                      {item.createdAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans">{item.createdAt}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-mono tabular-nums text-sm font-bold text-[var(--color-gold)]">
                      {formatBDT(item.amount)}
                    </span>
                    <StatusText status={item.status} />
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {section === 'market' && (
          filteredMarket.length === 0 ? (
            <EmptyRow text="কোনো মার্কেটপ্লেস সাবমিশন পাওয়া যায়নি।" />
          ) : (
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {filteredMarket.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[var(--color-ink)] truncate">
                      {item.emailOrUser}
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)] flex items-center gap-2 mt-0.5">
                      <span>{item.type}</span>
                      {item.createdAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.createdAt}</span>
                        </>
                      )}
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
          )
        )}

        {section === 'orders' && (
          shopOrders.length === 0 ? (
            <EmptyRow text="এখনও কোনো শপ অর্ডার করা হয়নি।" />
          ) : (
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {shopOrders.map((order) => (
                <div key={order.id} className="px-5 py-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[var(--color-ink)] truncate">
                        {order.productName}
                      </div>
                      <div className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                        {order.createdAt || 'আজ'} · Order #{order.id.slice(-6).toUpperCase()}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono tabular-nums text-sm font-bold text-[var(--color-gold)]">
                        {formatBDT(order.price)}
                      </span>
                      <StatusText status={order.status} />
                    </div>
                  </div>

                  {order.deliveryDetails && (
                    <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 py-2.5">
                      <code className="text-xs font-mono text-[var(--color-ink)] break-all">
                        {order.deliveryDetails}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(order.id, order.deliveryDetails!)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-gold)] min-h-[32px] px-2 shrink-0 cursor-pointer"
                      >
                        {copiedId === order.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        )}

        {section === 'deposits' && (
          filteredDeposits.length === 0 ? (
            <EmptyRow text="কোনো ডিপোজিট রেকর্ড পাওয়া যায়নি।" />
          ) : (
            <div className="divide-y divide-[var(--color-line-subtle)]">
              {filteredDeposits.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[var(--color-ink)]">
                      {item.method}
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)] font-mono mt-0.5">
                      TxID: {item.txId}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-mono tabular-nums text-sm font-bold text-[var(--color-gold)]">
                      {formatBDT(item.amount)}
                    </span>
                    <StatusText status={item.status} />
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

function EmptyRow({ text }: { text: string }) {
  return (
    <div className="p-10 text-center text-sm text-[var(--color-ink-muted)]">{text}</div>
  );
}
