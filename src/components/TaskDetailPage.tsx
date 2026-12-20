import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  PlayCircle,
  ShieldAlert,
  Upload,
  User,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { formatBDT, resolveTaskImage } from '../store/defaultState';
import type { TaskItem, TaskSubmission, VideoKey } from '../types';

interface TaskDetailPageProps {
  task: TaskItem | null;
  allTasks: TaskItem[];
  aiCheckEnabled: boolean;
  onBack: () => void;
  onSelectTask: (task: TaskItem) => void;
  onOpenVideo: (key: VideoKey, label: string) => void;
  onSubmitProof: (result: {
    task: TaskItem;
    proofText: string;
    screenshotCount: number;
    aiVerdict?: TaskSubmission['aiVerdict'];
    aiSummary?: string;
    noticeTone: 'ok' | 'warn' | 'info';
    noticeText: string;
  }) => void;
}

interface EncodedImage {
  name: string;
  mimeType: string;
  data: string;
  previewUrl: string;
}

function readFileAsBase64(file: File): Promise<EncodedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
      resolve({
        name: file.name,
        mimeType: file.type || 'image/jpeg',
        data: base64,
        previewUrl: dataUrl,
      });
    };
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

export function TaskDetailPage({
  task,
  allTasks,
  aiCheckEnabled,
  onBack,
  onSelectTask,
  onOpenVideo,
  onSubmitProof,
}: TaskDetailPageProps) {
  const [proofText, setProofText] = useState('');
  const [files, setFiles] = useState<Array<EncodedImage | null>>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (task) {
      setProofText('');
      setFiles(Array.from({ length: task.reqScreenshots }, () => null));
      setSubmitting(false);
      setErrorMsg(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [task?.id]);

  const otherTasks = useMemo(
    () => (task ? allTasks.filter((t) => t.id !== task.id).slice(0, 3) : []),
    [allTasks, task],
  );

  if (!task) {
    return (
      <div className="max-w-lg mx-auto mt-12 surface-panel rounded-3xl p-8 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-[var(--color-warn)] mx-auto" />
        <h1 className="text-xl font-bold text-[var(--color-ink)]">
          টাস্কটি পাওয়া যায়নি
        </h1>
        <p className="text-sm text-[var(--color-ink-muted)]">
          এই টাস্কটি মুছে ফেলা হয়ে থাকতে পারে অথবা লিংকটি সঠিক নয়।
        </p>
        <button
          type="button"
          onClick={onBack}
          className="btn-3d inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold min-h-[44px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>সব কাজে ফিরে যান</span>
        </button>
      </div>
    );
  }

  const taskLogo = resolveTaskImage(task);
  const readyCount = files.filter(Boolean).length;

  const handleFileChange = async (idx: number, file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    try {
      const encoded = await readFileAsBase64(file);
      setFiles((prev) => {
        const next = [...prev];
        next[idx] = encoded;
        return next;
      });
    } catch {
      setErrorMsg('ছবি পড়তে সমস্যা হয়েছে। অন্য একটি স্ক্রিনশট নির্বাচন করুন।');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const readyFiles = files.filter((f): f is EncodedImage => Boolean(f));
    if (readyFiles.length < task.reqScreenshots) {
      setErrorMsg(`এই টাস্কে ${task.reqScreenshots}টি স্ক্রিনশট বাধ্যতামূলক।`);
      return;
    }

    setErrorMsg(null);

    if (!aiCheckEnabled) {
      onSubmitProof({
        task,
        proofText: proofText.trim(),
        screenshotCount: readyFiles.length,
        noticeTone: 'info',
        noticeText: 'অটো-চেক বন্ধ আছে। আপনার সাবমিশন অ্যাডমিন রিভিউয়ের জন্য Pending-এ পাঠানো হলো।',
      });
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/verify-proof', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskTitle: task.title,
          taskDescription: task.desc,
          proofText: proofText.trim(),
          requiredScreenshots: task.reqScreenshots,
          screenshots: readyFiles.map((f) => ({
            mimeType: f.mimeType,
            data: f.data,
          })),
        }),
      });

      const data = (await resp.json().catch(() => ({}))) as {
        verdict?: TaskSubmission['aiVerdict'];
        confidence?: number;
        summary?: string;
        error?: string;
      };

      if (!resp.ok) {
        onSubmitProof({
          task,
          proofText: proofText.trim(),
          screenshotCount: readyFiles.length,
          noticeTone: 'warn',
          noticeText:
            data.error ||
            'স্বয়ংক্রিয় যাচাই সম্পন্ন করা যায়নি; সাবমিশনটি ম্যানুয়াল রিভিউয়ের জন্য Pending-এ সেভ হয়েছে।',
        });
        return;
      }

      onSubmitProof({
        task,
        proofText: proofText.trim(),
        screenshotCount: readyFiles.length,
        aiVerdict: data.verdict,
        aiSummary: data.summary,
        noticeTone: data.verdict === 'likely_invalid' ? 'warn' : 'ok',
        noticeText: data.summary || 'যাচাই সম্পন্ন হয়েছে। সাবমিশন Pending-এ পাঠানো হলো।',
      });
    } catch {
      onSubmitProof({
        task,
        proofText: proofText.trim(),
        screenshotCount: readyFiles.length,
        noticeTone: 'warn',
        noticeText:
          'সার্ভার সংযোগ পাওয়া যায়নি; আপনার সাবমিশন ম্যানুয়াল রিভিউয়ের জন্য Pending-এ রাখা হলো।',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-white/8 hover:bg-white/12 border border-[var(--color-line-subtle)] text-sm font-semibold text-[var(--color-ink)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[var(--color-gold)]" />
          <span>সব কাজে ফিরে যান</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenVideo('task', 'কাজ করার ভিডিও গাইড')}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl text-xs font-semibold text-[var(--color-gold)] hover:bg-white/5 transition-colors cursor-pointer"
        >
          <PlayCircle className="w-4 h-4" />
          <span>কাজের গাইড</span>
        </button>
      </div>

      <section className="surface-gold-border rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border border-[var(--color-line)] bg-[#140508] shadow-xl shrink-0">
              <img
                src={taskLogo}
                alt={task.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2 min-w-0">
              <div className="text-xs font-semibold text-[var(--color-gold)]">
                {task.cat}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] leading-snug">
                {task.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--color-ink-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                  {task.postedBy || 'TrustEarn'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                  {task.reqScreenshots}টি স্ক্রিনশট প্রয়োজন
                </span>
                {task.createdAt ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {task.createdAt}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-white/10 pt-4 sm:pt-0 sm:pl-6 shrink-0">
            <div className="text-xs text-[var(--color-ink-muted)]">Task Reward</div>
            <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-[var(--color-gold)] mt-1">
              {formatBDT(task.reward)}
            </div>
            <div className="text-xs text-[var(--color-ok)] mt-1">
              Approval পর ওয়ালেটে যুক্ত হবে
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 space-y-5">
          <div className="surface-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              কাজের বিস্তারিত নির্দেশনা
            </h2>
            <p className="text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed whitespace-pre-line">
              {task.desc}
            </p>

            <div className="pt-2 space-y-2.5 border-t border-[var(--color-line-subtle)]">
              <div className="flex items-start gap-2.5 text-xs text-[var(--color-ink-muted)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--color-gold)] shrink-0 mt-0.5" />
                <span>প্রথমে নিচের লিংক বাটনে ক্লিক করে টাস্কটি সম্পন্ন করুন।</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-[var(--color-ink-muted)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--color-gold)] shrink-0 mt-0.5" />
                <span>সঠিক ও স্পষ্ট {task.reqScreenshots}টি স্ক্রিনশট প্রমাণ হিসেবে আপলোড করুন।</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-[var(--color-ink-muted)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--color-gold)] shrink-0 mt-0.5" />
                <span>সাবমিট করার পর রিভিউ অনুমোদিত হলে টাকা আপনার Earn Balance-এ যাবে।</span>
              </div>
            </div>

            <a
              href={task.link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold-3d w-full min-h-[48px] rounded-xl text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all"
            >
              <span>টাস্ক লিংকে যান</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        <section className="lg:col-span-7 surface-panel rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--color-line-subtle)] pb-3.5">
            <div>
              <h2 className="text-lg font-bold text-[var(--color-ink)]">
                প্রমাণ জমা দিন
              </h2>
              <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                আপলোড সম্পন্ন: <span className="font-mono text-[var(--color-gold)]">{readyCount}/{task.reqScreenshots}</span>
              </p>
            </div>
            {aiCheckEnabled && (
              <span className="text-xs font-semibold text-[var(--color-gold)]">
                Auto Verification চালু
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                প্রমাণ / ইউজারনেম (ঐচ্ছিক লেখা)
              </span>
              <textarea
                rows={3}
                value={proofText}
                onChange={(e) => setProofText(e.target.value)}
                placeholder="আপনার ইউজারনেম বা কাজের সংক্ষিপ্ত প্রমাণ লিখুন..."
                className="w-full rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] p-3.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/50 focus:border-[var(--color-gold)]/50 focus:outline-none"
              />
            </label>

            <div className="space-y-3">
              {Array.from({ length: task.reqScreenshots }, (_, idx) => {
                const shot = files[idx];
                return (
                  <label
                    key={idx}
                    className="block rounded-2xl border border-dashed border-[var(--color-line)] bg-[var(--color-surface-input)] p-4 cursor-pointer hover:border-[var(--color-gold)] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {shot ? (
                          <img
                            src={shot.previewUrl}
                            alt={`Screenshot ${idx + 1}`}
                            className="w-16 h-16 rounded-xl object-cover border border-white/15 shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                            <Upload className="w-5 h-5 text-[var(--color-gold)]" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[var(--color-ink)] truncate">
                            স্ক্রিনশট #{idx + 1} (বাধ্যতামূলক)
                          </div>
                          <div className="text-xs text-[var(--color-ink-muted)] truncate mt-0.5">
                            {shot ? shot.name : 'ছবি নির্বাচন করতে ট্যাপ করুন'}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[var(--color-gold)] shrink-0">
                        {shot ? 'Change' : 'Upload'}
                      </span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(idx, e.target.files?.[0])}
                    />
                  </label>
                );
              })}
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-xl bg-[var(--color-bad)]/10 border border-[var(--color-bad)]/35 p-3.5 text-xs text-[var(--color-bad)]">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-3d w-full min-h-[50px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>যাচাই করা হচ্ছে...</span>
                </>
              ) : (
                <span>{aiCheckEnabled ? 'AI Check & Submit' : 'প্রমাণ জমা দিন'}</span>
              )}
            </button>
          </form>
        </section>
      </div>

      {otherTasks.length > 0 && (
        <section className="space-y-4 pt-2">
          <h2 className="text-lg font-bold text-[var(--color-ink)]">অন্যান্য টাস্ক</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {otherTasks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTask(item)}
                className="text-left surface-panel rounded-2xl p-4 flex items-center gap-3.5 hover:border-[var(--color-line)] transition-colors cursor-pointer"
              >
                <img
                  src={resolveTaskImage(item)}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover border border-[var(--color-line)] shrink-0 bg-[#140508]"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[var(--color-ink)] truncate">
                    {item.title}
                  </div>
                  <div className="text-xs text-[var(--color-ink-muted)] truncate mt-0.5">
                    {item.cat}
                  </div>
                </div>
                <span className="font-mono tabular-nums text-sm font-bold text-[var(--color-gold)] shrink-0">
                  {formatBDT(item.reward)}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
