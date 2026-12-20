import {
  ArrowUpRight,
  Camera,
  ListChecks,
  PlayCircle,
  Plus,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatBDT, HERO_BANNER_IMAGE, resolveTaskImage } from '../store/defaultState';
import type { AppSettings, TaskItem, UserAccount, VideoKey } from '../types';

interface TasksViewProps {
  tasks: TaskItem[];
  categories: string[];
  settings: AppSettings;
  user: UserAccount;
  pendingCount: number;
  onSelectTask: (task: TaskItem) => void;
  onOpenPostJob: () => void;
  onOpenVideo: (key: VideoKey, label: string) => void;
  onGoWallet: () => void;
  onOpenGoogleTasks: () => void;
}

export function TasksView({
  tasks,
  categories,
  settings,
  user,
  pendingCount,
  onSelectTask,
  onOpenPostJob,
  onOpenVideo,
  onGoWallet,
  onOpenGoogleTasks,
}: TasksViewProps) {
  const [activeCat, setActiveCat] = useState<string>('ALL');
  const [query, setQuery] = useState<string>('');
  const [heroError, setHeroError] = useState(false);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      const catMatch = activeCat === 'ALL' || t.cat === activeCat;
      const qMatch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.cat.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [tasks, activeCat, query]);

  return (
    <div className="space-y-6">
      <section className="relative rounded-2xl overflow-hidden border border-[var(--color-line)] bg-[#1d070d]">
        {!heroError ? (
          <img
            src={HERO_BANNER_IMAGE}
            alt="TrustEarn layered burgundy and brushed gold showcase"
            referrerPolicy="no-referrer"
            onError={() => setHeroError(true)}
            className="absolute inset-0 w-full h-full object-cover object-right opacity-85"
          />
        ) : null}
        <div
          className="relative z-10 bg-gradient-to-r from-[#140508]/95 via-[#140508]/82 to-[#140508]/35 px-5 py-7 sm:px-8 sm:py-9 flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-xl space-y-3">
            <h1 className="text-2xl sm:text-4xl font-bold text-[var(--color-ink)] leading-tight">
              মাইক্রো-জব করুন, দ্রুত আর্নিং বাড়ান
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
              প্রতিটি ভেরিফায়েড টাস্ক শেষে স্ক্রিনশট প্রমাণ জমা দিন। অনুমোদনের পর টাকা সরাসরি আপনার আর্নিং ওয়ালেটে যুক্ত হবে।
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onGoWallet}
                className="btn-3d rounded-xl px-5 py-2.5 text-sm font-bold min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Wallet খুলুন
              </button>
              <button
                type="button"
                onClick={onOpenGoogleTasks}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold min-h-[44px] bg-white/10 hover:bg-white/15 border border-[var(--color-line)] text-[var(--color-gold)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ListChecks className="w-4 h-4" />
                <span>Google Tasks</span>
              </button>
              {settings.postJobEnabled && (
                <button
                  type="button"
                  onClick={onOpenPostJob}
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold min-h-[44px] bg-white/10 hover:bg-white/15 border border-white/15 text-[var(--color-ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[var(--color-gold)]" />
                  <span>Post Job</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenVideo('task', 'কাজ করার ভিডিও গাইড')}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-medium min-h-[44px] text-[var(--color-gold)] hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PlayCircle className="w-4 h-4" />
                <span>কাজের গাইড</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4 border-t lg:border-t-0 lg:border-l border-white/10 pt-4 lg:pt-0 lg:pl-8 shrink-0">
            <div>
              <div className="text-xs text-[var(--color-ink-muted)]">Earn Balance</div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[var(--color-gold)] mt-0.5">
                {formatBDT(user.earnBalance)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--color-ink-muted)]">Shop Wallet</div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[var(--color-ink)] mt-0.5">
                {formatBDT(user.shopBalance)}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="text-xs text-[var(--color-ink-muted)]">Completed / Pending</div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[var(--color-ink)] mt-0.5">
                {user.completed}
                <span className="text-sm font-normal text-[var(--color-ink-muted)]">
                  {' '}
                  / {pendingCount}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {settings.adsEnabled && settings.adDirectLink && (
        <a
          href={settings.adDirectLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-4 rounded-2xl px-5 py-3.5 bg-gradient-to-r from-[#520f20] via-[#7f1d1d] to-[#3f0c18] border border-[var(--color-line)] hover:brightness-110 transition-all"
        >
          <div className="min-w-0">
            <div className="text-xs text-[var(--color-gold)] font-semibold">Sponsored</div>
            <div className="text-sm sm:text-base font-bold text-[var(--color-ink)] truncate">
              {settings.adLabel || 'Sponsored Offer — Tap to Open'}
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-gold)] whitespace-nowrap shrink-0">
            <span>Open</span>
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </a>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          <button
            type="button"
            onClick={() => setActiveCat('ALL')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeCat === 'ALL'
                ? 'bg-[var(--color-crimson)] text-white'
                : 'bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] border border-[var(--color-line-subtle)]'
            }`}
          >
            সব কাজ ({tasks.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCat === cat
                  ? 'bg-[var(--color-crimson)] text-white'
                  : 'bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] border border-[var(--color-line-subtle)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="relative md:w-72 shrink-0 block">
          <Search className="w-4 h-4 text-[var(--color-ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="কাজ খুঁজুন..."
            className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] pl-10 pr-4 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/60 focus:border-[var(--color-gold)]/50 focus:outline-none"
          />
        </label>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="surface-panel rounded-2xl p-10 text-center space-y-2">
          <p className="text-base font-semibold text-[var(--color-ink)]">
            এই ক্যাটাগরিতে কোনো কাজ পাওয়া যায়নি
          </p>
          <p className="text-sm text-[var(--color-ink-muted)]">
            অন্য ক্যাটাগরি সিলেক্ট করুন অথবা সার্চ লেখা পরিবর্তন করে আবার দেখুন।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.map((task) => {
            const logoUrl = resolveTaskImage(task);
            return (
              <article
                key={task.id}
                role="link"
                tabIndex={0}
                onClick={() => onSelectTask(task)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTask(task);
                  }
                }}
                className="group surface-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[var(--color-gold)]/45 hover:bg-[#310e19] transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)]/60"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3.5">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[var(--color-line)] bg-[#140508] shadow-md shrink-0 group-hover:scale-105 transition-transform">
                      <img
                        src={logoUrl}
                        alt={task.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-base font-bold text-[var(--color-ink)] leading-snug group-hover:text-[var(--color-gold-bright)] transition-colors">
                          {task.title}
                        </h2>
                        <span className="font-mono tabular-nums text-base font-bold text-[var(--color-gold)] shrink-0">
                          {formatBDT(task.reward)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--color-ink-muted)]">
                        <span>{task.cat}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                      {task.reqScreenshots}টি স্ক্রিনশট
                    </span>
                    {task.createdAt ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{task.createdAt}</span>
                      </>
                    ) : null}
                  </div>

                  <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed line-clamp-2">
                    {task.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--color-line-subtle)]">
                  <span className="text-xs text-[var(--color-ink-muted)] truncate">
                    {task.postedBy || 'TrustEarn'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTask(task);
                    }}
                    className="btn-3d rounded-xl px-4 py-2 text-xs font-bold min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    কাজ শুরু করুন
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
