import {
  Banknote,
  ClipboardList,
  Clock,
  CreditCard,
  ListChecks,
  Lock,
  LogOut,
  PlayCircle,
  RefreshCw,
  Shield,
  ShoppingBag,
  User,
} from 'lucide-react';
import { type User as FirebaseUser } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { AuthView } from './components/AuthView';
import { GoogleTasksView } from './components/GoogleTasksView';
import { HistoryView } from './components/HistoryView';
import { MarketView } from './components/MarketView';
import { Modal } from './components/Modal';
import { ShopView } from './components/ShopView';
import { TaskDetailPage } from './components/TaskDetailPage';
import { TasksView } from './components/TasksView';
import { ToastHost } from './components/ToastHost';
import { WalletView } from './components/WalletView';
import { WithdrawView } from './components/WithdrawView';
import {
  clearGoogleAccessToken,
  googleLogout,
  googleSignIn,
  initGoogleAuth,
} from './lib/googleAuth';
import {
  DEFAULT_STATE,
  formatBDT,
  getDeviceLockedEmail,
  loadState,
  makeCode,
  resolveProductImage,
  resolveTaskImage,
  saveState,
  setDeviceLockedEmail,
} from './store/defaultState';
import type {
  AppSettings,
  AppState,
  MarketAccountType,
  ShopProduct,
  TabKey,
  TaskItem,
  TaskSubmission,
  ToastMessage,
  UserAccount,
  VideoKey,
} from './types';

const NAV_ITEMS: Array<{ key: TabKey; label: string; icon: typeof ClipboardList }> = [
  { key: 'tasks', label: 'Tasks', icon: ClipboardList },
  { key: 'gtasks', label: 'G-Tasks', icon: ListChecks },
  { key: 'market', label: 'Market', icon: RefreshCw },
  { key: 'shop', label: 'Shop', icon: ShoppingBag },
  { key: 'wallet', label: 'Wallet', icon: CreditCard },
  { key: 'withdraw', label: 'Withdraw', icon: Banknote },
  { key: 'history', label: 'History', icon: Clock },
];

function safeEmbedUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return trimmed;
  return '';
}

function parseTaskIdFromHash(hash: string): string | null {
  if (!hash.startsWith('#/task/')) return null;
  const raw = hash.slice('#/task/'.length).trim();
  return raw ? decodeURIComponent(raw) : null;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabKey>('tasks');
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(
    () => window.location.hash === '#/admin-panel',
  );
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(() =>
    parseTaskIdFromHash(window.location.hash),
  );
  const [deviceLock, setDeviceLock] = useState<string | null>(() => getDeviceLockedEmail());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(1);

  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);
  const [postJobOpen, setPostJobOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [videoModal, setVideoModal] = useState<{ key: VideoKey; label: string } | null>(null);

  const [isCheckingGoogleAuth, setIsCheckingGoogleAuth] = useState(true);
  const [needsGoogleAuth, setNeedsGoogleAuth] = useState(true);
  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);
  const [googleAuthNotice, setGoogleAuthNotice] = useState<string | null>(null);

  const [jobTitle, setJobTitle] = useState('');
  const [jobCat, setJobCat] = useState(state.categories[0] || '');
  const [jobReward, setJobReward] = useState('10');
  const [jobShots, setJobShots] = useState('1');
  const [jobLink, setJobLink] = useState('https://');
  const [jobImageUrl, setJobImageUrl] = useState('');
  const [jobDesc, setJobDesc] = useState('');

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      setIsAdminRoute(hash === '#/admin-panel');
      const taskId = parseTaskIdFromHash(hash);
      setSelectedTaskId(taskId);
      if (taskId) {
        setActiveTab('tasks');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTab = useCallback((tab: TabKey) => {
    setSelectedTaskId(null);
    setActiveTab(tab);
    setIsAdminRoute(false);
    window.location.hash = `#/${tab}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openTaskPage = useCallback((task: TaskItem) => {
    setIsAdminRoute(false);
    setActiveTab('tasks');
    setSelectedTaskId(task.id);
    window.location.hash = `#/task/${encodeURIComponent(task.id)}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectedTask = useMemo(() => {
    if (!selectedTaskId) return null;
    return state.tasks.find((t) => t.id === selectedTaskId) || null;
  }, [state.tasks, selectedTaskId]);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (signedInUser, token) => {
        setGoogleUser(signedInUser);
        setGoogleAccessToken(token);
        setNeedsGoogleAuth(false);
        setIsCheckingGoogleAuth(false);
      },
      () => {
        setGoogleUser(null);
        setGoogleAccessToken(null);
        setNeedsGoogleAuth(true);
        setIsCheckingGoogleAuth(false);
      },
    );
    return unsubscribe;
  }, []);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const currentUser: UserAccount | null = useMemo(() => {
    if (!state.currentUserEmail) return null;
    return state.users.find((u) => u.email === state.currentUserEmail) || null;
  }, [state.users, state.currentUserEmail]);

  const userTaskHistory = useMemo(
    () =>
      currentUser
        ? state.taskHistory.filter((h) => h.userEmail === currentUser.email)
        : [],
    [state.taskHistory, currentUser],
  );

  const userWithdrawHistory = useMemo(
    () =>
      currentUser
        ? state.withdrawHistory.filter((w) => w.userEmail === currentUser.email)
        : [],
    [state.withdrawHistory, currentUser],
  );

  const userMarketSubmissions = useMemo(
    () =>
      currentUser
        ? state.marketSubmissions.filter((m) => m.userEmail === currentUser.email)
        : [],
    [state.marketSubmissions, currentUser],
  );

  const userOrders = useMemo(
    () =>
      currentUser
        ? state.shopOrders.filter((o) => o.userEmail === currentUser.email)
        : [],
    [state.shopOrders, currentUser],
  );

  const userDeposits = useMemo(
    () =>
      currentUser
        ? state.depositHistory.filter((d) => d.userEmail === currentUser.email)
        : [],
    [state.depositHistory, currentUser],
  );

  const pendingTaskCount = useMemo(
    () => userTaskHistory.filter((t) => t.status === 'Pending').length,
    [userTaskHistory],
  );

  const goAdmin = () => {
    setAccountOpen(false);
    window.location.hash = '#/admin-panel';
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAdmin = () => {
    window.location.hash = `#/${activeTab}`;
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const lockAndSetUser = (email: string) => {
    setDeviceLockedEmail(email);
    setDeviceLock(email);
    setState((prev) => ({ ...prev, currentUserEmail: email }));
  };

  const handleLogin = (emailRaw: string, pass: string) => {
    const email = emailRaw.trim().toLowerCase();
    const u = state.users.find((x) => x.email === email && x.password === pass);
    if (!u) {
      notify('ইমেইল বা পাসওয়ার্ড সঠিক নয়।', 'bad');
      return;
    }
    if (u.banned) {
      notify('আপনার অ্যাকাউন্টটি ব্যান করা হয়েছে।', 'bad');
      return;
    }
    if (deviceLock && deviceLock !== email) {
      notify(`এই ফোনে অন্য একটি অ্যাকাউন্ট লক করা আছে (${deviceLock})।`, 'bad');
      return;
    }
    lockAndSetUser(email);
    notify(`স্বাগতম, ${u.name}!`, 'ok');
  };

  const handleRegister = (
    nameRaw: string,
    emailRaw: string,
    pass: string,
    pass2: string,
  ) => {
    const name = nameRaw.trim();
    const email = emailRaw.trim().toLowerCase();
    if (pass !== pass2) {
      notify('পাসওয়ার্ড ও কনফার্ম পাসওয়ার্ড মেলেনি।', 'bad');
      return;
    }
    if (deviceLock && deviceLock !== email) {
      notify('একটি ফোনে একটি অ্যাকাউন্টই খোলা/লগইন করা যাবে।', 'bad');
      return;
    }
    if (state.users.some((u) => u.email === email)) {
      notify('এই ইমেইল দিয়ে ইতিমধ্যে অ্যাকাউন্ট আছে।', 'bad');
      return;
    }
    const newUser: UserAccount = {
      name: name || email.split('@')[0],
      email,
      password: pass,
      earnBalance: 0,
      shopBalance: 0,
      banned: false,
      completed: 0,
      rejected: 0,
      note: '',
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserEmail: email,
    }));
    setDeviceLockedEmail(email);
    setDeviceLock(email);
    notify('নতুন অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।', 'ok');
  };

  const handleGoogleSignIn = async (linkAppAccount: boolean) => {
    setIsGoogleSigningIn(true);
    setGoogleAuthNotice(null);
    try {
      const session = await googleSignIn();
      setGoogleUser(session.user);
      setGoogleAccessToken(session.accessToken);
      setNeedsGoogleAuth(false);
      setIsCheckingGoogleAuth(false);

      const email = session.user.email?.trim().toLowerCase();
      if (linkAppAccount && email) {
        if (deviceLock && deviceLock !== email) {
          notify(
            `Google Tasks connected (${email}), but this device is locked to ${deviceLock} for TrustEarn local login.`,
            'warn',
          );
          setActiveTab('gtasks');
          return;
        }
        const existing = state.users.find((x) => x.email === email);
        if (existing?.banned) {
          notify('আপনার অ্যাকাউন্টটি ব্যান করা হয়েছে।', 'bad');
          return;
        }
        if (!existing) {
          const created: UserAccount = {
            name: session.user.displayName || email.split('@')[0],
            email,
            password: 'google-oauth-linked',
            earnBalance: 0,
            shopBalance: 0,
            banned: false,
            completed: 0,
            rejected: 0,
            note: '',
          };
          setState((prev) => ({
            ...prev,
            users: [...prev.users, created],
            currentUserEmail: email,
          }));
        } else {
          setState((prev) => ({ ...prev, currentUserEmail: email }));
        }
        setDeviceLockedEmail(email);
        setDeviceLock(email);
        notify(`Google অ্যাকাউন্ট ও Google Tasks সংযুক্ত হয়েছে (${email})।`, 'ok');
      } else {
        notify(
          `Connected Google Tasks${email ? ` (${email})` : ''}.`,
          'ok',
        );
      }
    } catch {
      const message =
        'Sign-in was cancelled or blocked. Please allow pop-ups and try again.';
      setGoogleAuthNotice(message);
      notify(message, 'bad');
    } finally {
      setIsGoogleSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await googleLogout();
    } catch {
      clearGoogleAccessToken();
    }
    setGoogleUser(null);
    setGoogleAccessToken(null);
    setNeedsGoogleAuth(true);
    setGoogleAuthNotice(null);
    notify('Disconnected Google Tasks.', 'info');
  };

  const handleGoogleAuthExpired = useCallback(
    (message: string) => {
      clearGoogleAccessToken();
      setGoogleAccessToken(null);
      setNeedsGoogleAuth(true);
      setGoogleAuthNotice(message);
      notify(message, 'warn');
    },
    [notify],
  );

  const handleLogout = () => {
    setState((prev) => ({ ...prev, currentUserEmail: null }));
    setAccountOpen(false);
    notify('আপনি সাইন আউট হয়েছেন।', 'info');
  };

  const handleDemoLogin = () => {
    const demo = state.users.find((u) => u.email === 'rahim@example.com');
    if (!demo) return;
    if (deviceLock && deviceLock !== demo.email) {
      notify(`এই ডিভাইসটি ${deviceLock}-এ লক করা আছে। Admin Panel থেকে Unlock করুন।`, 'warn');
      return;
    }
    lockAndSetUser(demo.email);
    notify('ডেমো অ্যাকাউন্টে প্রবেশ করা হয়েছে।', 'ok');
  };

  const handleSubmitTaskProof = (result: {
    task: TaskItem;
    proofText: string;
    screenshotCount: number;
    aiVerdict?: TaskSubmission['aiVerdict'];
    aiSummary?: string;
    noticeTone: 'ok' | 'warn' | 'info';
    noticeText: string;
  }) => {
    if (!currentUser) return;
    const entry: TaskSubmission = {
      id: `th_${Date.now()}`,
      taskId: result.task.id,
      title: result.task.title,
      amount: result.task.reward,
      status: 'Pending',
      userEmail: currentUser.email,
      proofText: result.proofText,
      screenshotCount: result.screenshotCount,
      aiVerdict: result.aiVerdict,
      aiSummary: result.aiSummary,
      createdAt: 'আজ',
    };
    setState((prev) => ({
      ...prev,
      taskHistory: [entry, ...prev.taskHistory],
    }));
    navigateTab('tasks');
    notify(result.noticeText, result.noticeTone);
  };

  const handleMarketSubmit = (payload: {
    type: MarketAccountType;
    emailOrUser: string;
    secretHint: string;
  }) => {
    if (!currentUser) return;
    const rate = state.marketRates[payload.type] || 30;
    setState((prev) => ({
      ...prev,
      marketSubmissions: [
        {
          id: `m_${Date.now()}`,
          type: payload.type,
          emailOrUser: payload.emailOrUser,
          secretHint: payload.secretHint,
          rate,
          status: 'Pending',
          userEmail: currentUser.email,
          createdAt: 'আজ',
        },
        ...prev.marketSubmissions,
      ],
    }));
    notify('অ্যাকাউন্ট সাবমিট হয়েছে। অ্যাডমিন যাচাই করে অ্যাপ্রুভ করবে।', 'ok');
  };

  const handleBuyProduct = (product: ShopProduct) => {
    if (!currentUser) return;
    if (currentUser.shopBalance < product.price) {
      notify('পর্যাপ্ত Shop Balance নেই। Wallet থেকে Add Money করুন।', 'bad');
      return;
    }
    const code = makeCode(5);
    const delivery = (product.deliveryTemplate || `${product.cat}-{CODE}`).replaceAll(
      '{CODE}',
      code,
    );
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.email === currentUser.email
          ? { ...u, shopBalance: u.shopBalance - product.price }
          : u,
      ),
      shopProducts: prev.shopProducts.map((p) =>
        p.id === product.id && typeof p.stock === 'number' && p.stock > 0
          ? { ...p, stock: p.stock - 1 }
          : p,
      ),
      shopOrders: [
        {
          id: `o_${Date.now()}`,
          productId: product.id,
          productName: product.name,
          price: product.price,
          userEmail: currentUser.email,
          status: 'Delivered',
          deliveryDetails: delivery,
          createdAt: 'আজ',
        },
        ...prev.shopOrders,
      ],
    }));
    setSelectedProduct(null);
    setActiveTab('history');
    notify(
      `অর্ডার সফল! Shop Balance থেকে ${formatBDT(product.price)} কাটা হয়েছে।`,
      'ok',
    );
  };

  const handleAddMoney = (payload: { amount: number; txId: string; method: string }) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.email === currentUser.email
          ? { ...u, shopBalance: u.shopBalance + payload.amount }
          : u,
      ),
      depositHistory: [
        {
          id: `dp_${Date.now()}`,
          method: payload.method,
          txId: payload.txId,
          amount: payload.amount,
          status: 'Completed',
          userEmail: currentUser.email,
          createdAt: 'আজ',
        },
        ...prev.depositHistory,
      ],
    }));
    notify(
      `Auto-Pay TxID (${payload.txId}) যাচাইয়ের পর Shop Wallet-এ ${formatBDT(payload.amount)} যুক্ত হয়েছে।`,
      'ok',
    );
  };

  const handleWithdraw = (payload: {
    method: string;
    accountNumber: string;
    amount: number;
  }) => {
    if (!currentUser) return;
    const minWithdraw = Math.max(1, Number(state.settings.minWithdrawAmount) || 300);
    if (payload.amount < minWithdraw) {
      notify(
        `মিনিমাম উইথড্র ${formatBDT(minWithdraw)}। এর কম টাকা উত্তোলন করা যাবে না।`,
        'bad',
      );
      return;
    }
    if (payload.amount <= 0 || currentUser.earnBalance < payload.amount) {
      notify('পর্যাপ্ত Earning Balance নেই।', 'bad');
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.email === currentUser.email
          ? { ...u, earnBalance: u.earnBalance - payload.amount }
          : u,
      ),
      withdrawHistory: [
        {
          id: `wh_${Date.now()}`,
          method: payload.method,
          accountNumber: payload.accountNumber,
          amount: payload.amount,
          status: 'Pending',
          userEmail: currentUser.email,
          createdAt: 'আজ',
        },
        ...prev.withdrawHistory,
      ],
    }));
    notify(
      `${payload.method}-এ ${formatBDT(payload.amount)} উইথড্র রিকোয়েস্ট পাঠানো হয়েছে।`,
      'ok',
    );
  };

  const handlePostJob = (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser || !jobTitle.trim()) return;
    const reward = Math.max(1, Number(jobReward) || 5);
    const reqScreenshots = Math.max(1, Math.min(4, Number(jobShots) || 1));
    const cat = jobCat || state.categories[0] || 'সাইন আপ করুন';
    const title = jobTitle.trim();
    const link = jobLink.trim() || 'https://example.com';
    setState((prev) => ({
      ...prev,
      tasks: [
        {
          id: `t_${Date.now()}`,
          title,
          cat,
          reward,
          reqScreenshots,
          link,
          imageUrl: resolveTaskImage({
            cat,
            title,
            link,
            imageUrl: jobImageUrl.trim() || undefined,
          }),
          desc: jobDesc.trim() || 'কাজটি সম্পূর্ণ করে স্ক্রিনশট প্রমাণ জমা দিন।',
          postedBy: currentUser.name,
          createdAt: 'এইমাত্র',
        },
        ...prev.tasks,
      ],
    }));
    setPostJobOpen(false);
    setJobTitle('');
    setJobImageUrl('');
    setJobDesc('');
    setJobLink('https://');
    notify('নতুন জব সফলভাবে লাইভ হয়েছে।', 'ok');
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify('ক্লিপবোর্ডে কপি হয়েছে।', 'ok');
    } catch {
      notify('কপি করা যায়নি।', 'warn');
    }
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const updateVideo = (key: keyof AppSettings['videos'], value: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        videos: { ...prev.settings.videos, [key]: value },
      },
    }));
  };

  const reviewTask = (submissionId: string, action: 'Completed' | 'Rejected') => {
    const target = state.taskHistory.find((t) => t.id === submissionId);
    if (!target || target.status !== 'Pending') return;
    setState((prev) => ({
      ...prev,
      taskHistory: prev.taskHistory.map((t) =>
        t.id === submissionId ? { ...t, status: action } : t,
      ),
      users: prev.users.map((u) => {
        if (u.email !== target.userEmail) return u;
        if (action === 'Completed') {
          return {
            ...u,
            earnBalance: u.earnBalance + target.amount,
            completed: u.completed + 1,
          };
        }
        return { ...u, rejected: u.rejected + 1 };
      }),
    }));
    notify(
      action === 'Completed'
        ? `Task অনুমোদিত ও ${formatBDT(target.amount)} ক্রেডিট হয়েছে।`
        : 'Task রিজেক্ট করা হয়েছে।',
      action === 'Completed' ? 'ok' : 'warn',
    );
  };

  const reviewWithdraw = (withdrawId: string, action: 'Completed' | 'Rejected') => {
    const target = state.withdrawHistory.find((w) => w.id === withdrawId);
    if (!target || target.status !== 'Pending') return;
    setState((prev) => ({
      ...prev,
      withdrawHistory: prev.withdrawHistory.map((w) =>
        w.id === withdrawId ? { ...w, status: action } : w,
      ),
      users: prev.users.map((u) =>
        action === 'Rejected' && u.email === target.userEmail
          ? { ...u, earnBalance: u.earnBalance + target.amount }
          : u,
      ),
    }));
    notify(
      action === 'Completed'
        ? `Withdraw পেইড হিসেবে চিহ্নিত হয়েছে।`
        : `Withdraw রিজেক্ট ও ${formatBDT(target.amount)} রিফান্ড হয়েছে।`,
      action === 'Completed' ? 'ok' : 'warn',
    );
  };

  const reviewMarket = (submissionId: string, action: 'Completed' | 'Rejected') => {
    const target = state.marketSubmissions.find((m) => m.id === submissionId);
    if (!target || target.status !== 'Pending') return;
    setState((prev) => ({
      ...prev,
      marketSubmissions: prev.marketSubmissions.map((m) =>
        m.id === submissionId ? { ...m, status: action } : m,
      ),
      users: prev.users.map((u) =>
        action === 'Completed' && u.email === target.userEmail
          ? { ...u, earnBalance: u.earnBalance + target.rate }
          : u,
      ),
    }));
    notify(
      action === 'Completed'
        ? `Account অনুমোদিত ও ${formatBDT(target.rate)} ক্রেডিট হয়েছে।`
        : 'Market সাবমিশন রিজেক্ট করা হয়েছে।',
      action === 'Completed' ? 'ok' : 'warn',
    );
  };

  const handleResetAll = () => {
    const fresh = structuredClone(DEFAULT_STATE);
    setState(fresh);
    setDeviceLockedEmail(null);
    setDeviceLock(null);
    notify('ডেমো ডেটা রিসেট করা হয়েছে।', 'info');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#18060b]/90 backdrop-blur-md border-b border-[var(--color-line-subtle)]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              if (isAdminRoute) {
                exitAdmin();
              } else {
                navigateTab('tasks');
              }
            }}
            className="text-lg font-bold tracking-tight text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer font-[var(--font-display)]"
          >
            TrustEarn <span className="text-[var(--color-gold)]">3D</span>
          </button>

          {!isAdminRoute && (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.key && !selectedTaskId;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigateTab(item.key)}
                    className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[var(--color-gold)] font-semibold'
                        : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[var(--color-gold)]" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="flex items-center shrink-0">
            {isAdminRoute ? (
              <button
                type="button"
                onClick={exitAdmin}
                className="min-h-[40px] px-4 rounded-xl bg-white/8 hover:bg-white/12 border border-[var(--color-line)] text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Back to App
              </button>
            ) : currentUser ? (
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-xl bg-[var(--color-crimson)] hover:brightness-110 text-xs font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-4 h-4" />
                <span className="max-w-[110px] truncate">{currentUser.name}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={goAdmin}
                className="min-h-[40px] px-4 rounded-xl bg-white/8 hover:bg-white/12 border border-[var(--color-line)] text-xs font-semibold text-[var(--color-gold)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Admin Panel
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {isAdminRoute ? (
          <AdminPanel
            state={state}
            deviceLockedEmail={deviceLock}
            onExit={exitAdmin}
            onUpdateSettings={updateSettings}
            onUpdateVideo={updateVideo}
            onAddCategory={(cat) => {
              if (state.categories.includes(cat)) return;
              setState((prev) => ({ ...prev, categories: [...prev.categories, cat] }));
              notify('ক্যাটাগরি যুক্ত হয়েছে।', 'ok');
            }}
            onRemoveCategory={(cat) => {
              setState((prev) => ({
                ...prev,
                categories: prev.categories.filter((c) => c !== cat),
              }));
            }}
            onAddTask={(task) => {
              setState((prev) => ({
                ...prev,
                tasks: [{ ...task, id: `t_${Date.now()}` }, ...prev.tasks],
              }));
              notify('নতুন টাস্ক যুক্ত হয়েছে।', 'ok');
            }}
            onDeleteTask={(taskId) => {
              setState((prev) => ({
                ...prev,
                tasks: prev.tasks.filter((t) => t.id !== taskId),
              }));
              notify('টাস্ক মুছে ফেলা হয়েছে।', 'info');
            }}
            onReviewTask={reviewTask}
            onReviewWithdraw={reviewWithdraw}
            onReviewMarket={reviewMarket}
            onUpdateMarketRate={(type, rate) => {
              setState((prev) => ({
                ...prev,
                marketRates: { ...prev.marketRates, [type]: rate },
              }));
            }}
            onAddProduct={(product) => {
              setState((prev) => ({
                ...prev,
                shopProducts: [
                  {
                    ...product,
                    id: `p_${Date.now()}`,
                    imageUrl: resolveProductImage(product.cat, product.imageUrl),
                  },
                  ...prev.shopProducts,
                ],
              }));
              notify('নতুন প্রোডাক্ট শপে যুক্ত হয়েছে।', 'ok');
            }}
            onDeleteProduct={(productId) => {
              setState((prev) => ({
                ...prev,
                shopProducts: prev.shopProducts.filter((p) => p.id !== productId),
              }));
              notify('প্রোডাক্ট মুছে ফেলা হয়েছে।', 'info');
            }}
            onUpdateUser={(email, patch) => {
              setState((prev) => ({
                ...prev,
                users: prev.users.map((u) => (u.email === email ? { ...u, ...patch } : u)),
              }));
            }}
            onUnlockDevice={() => {
              setDeviceLockedEmail(null);
              setDeviceLock(null);
              notify('ডিভাইস লক রিসেট হয়েছে।', 'ok');
            }}
            onResetAll={handleResetAll}
          />
        ) : !state.settings.siteEnabled ? (
          <div className="max-w-lg mx-auto mt-16 surface-panel rounded-3xl p-8 text-center space-y-4">
            <Lock className="w-10 h-10 text-[var(--color-bad)] mx-auto" />
            <h1 className="text-2xl font-bold text-[var(--color-ink)]">
              সাইট সাময়িকভাবে বন্ধ আছে
            </h1>
            <p className="text-sm text-[var(--color-ink-muted)]">
              মেইনটেন্যান্সের কারণে প্ল্যাটফর্মটি বর্তমানে পজ করা আছে। অ্যাডমিন প্যানেল থেকে আবার চালু করতে পারেন।
            </p>
            <button
              type="button"
              onClick={goAdmin}
              className="btn-gold-3d rounded-xl px-5 py-2.5 text-sm font-extrabold min-h-[44px] cursor-pointer"
            >
              Open Admin Panel
            </button>
          </div>
        ) : activeTab === 'gtasks' ? (
          <GoogleTasksView
            googleUser={googleUser}
            accessToken={googleAccessToken}
            isCheckingAuth={isCheckingGoogleAuth}
            needsAuth={needsGoogleAuth}
            isSigningIn={isGoogleSigningIn}
            authNotice={googleAuthNotice}
            onSignIn={() => void handleGoogleSignIn(!currentUser)}
            onSignOut={() => void handleGoogleSignOut()}
            onAuthExpired={handleGoogleAuthExpired}
            onNotify={notify}
          />
        ) : !currentUser ? (
          <AuthView
            deviceLockedEmail={deviceLock}
            isGoogleSigningIn={isGoogleSigningIn}
            googleAuthNotice={googleAuthNotice}
            onLogin={handleLogin}
            onRegister={handleRegister}
            onGoogleSignIn={() => void handleGoogleSignIn(true)}
            onDemoLogin={handleDemoLogin}
          />
        ) : selectedTaskId ? (
          <TaskDetailPage
            task={selectedTask}
            allTasks={state.tasks}
            aiCheckEnabled={state.settings.aiCheckEnabled}
            onBack={() => navigateTab('tasks')}
            onSelectTask={openTaskPage}
            onOpenVideo={(key, label) => setVideoModal({ key, label })}
            onSubmitProof={handleSubmitTaskProof}
          />
        ) : activeTab === 'tasks' ? (
          <TasksView
            tasks={state.tasks}
            categories={state.categories}
            settings={state.settings}
            user={currentUser}
            pendingCount={pendingTaskCount}
            onSelectTask={openTaskPage}
            onOpenPostJob={() => setPostJobOpen(true)}
            onOpenVideo={(key, label) => setVideoModal({ key, label })}
            onGoWallet={() => navigateTab('wallet')}
            onOpenGoogleTasks={() => navigateTab('gtasks')}
          />
        ) : activeTab === 'market' ? (
          state.settings.marketplaceEnabled ? (
            <MarketView
              rates={state.marketRates}
              submissions={userMarketSubmissions}
              onSubmitAccount={handleMarketSubmit}
            />
          ) : (
            <FeaturePausedCard label="Marketplace" onGoTasks={() => setActiveTab('tasks')} />
          )
        ) : activeTab === 'shop' ? (
          state.settings.shopEnabled ? (
            <ShopView
              products={state.shopProducts}
              user={currentUser}
              onSelectProduct={(product) => setSelectedProduct(product)}
              onGoWallet={() => setActiveTab('wallet')}
            />
          ) : (
            <FeaturePausedCard label="Digital Shop" onGoTasks={() => setActiveTab('tasks')} />
          )
        ) : activeTab === 'wallet' ? (
          <WalletView
            user={currentUser}
            settings={state.settings}
            onAddMoney={handleAddMoney}
            onGoWithdraw={() => navigateTab('withdraw')}
            onOpenVideo={(key, label) => setVideoModal({ key, label })}
          />
        ) : activeTab === 'withdraw' ? (
          <WithdrawView
            user={currentUser}
            settings={state.settings}
            withdrawHistory={userWithdrawHistory}
            onWithdraw={handleWithdraw}
            onGoTasks={() => navigateTab('tasks')}
          />
        ) : (
          <HistoryView
            taskHistory={userTaskHistory}
            withdrawHistory={userWithdrawHistory}
            marketSubmissions={userMarketSubmissions}
            shopOrders={userOrders}
            depositHistory={userDeposits}
            onCopy={handleCopy}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[var(--color-line-subtle)] py-5">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
          <span>TrustEarn 3D Pro — Micro-Job, Marketplace &amp; Digital Shop</span>
          <button
            type="button"
            onClick={goAdmin}
            className="inline-flex items-center gap-1.5 text-[var(--color-gold)] hover:underline cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Admin Panel</span>
          </button>
        </div>
      </footer>

      {!isAdminRoute && (currentUser || activeTab === 'gtasks') && (
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 pb-safe bg-[#18060b]/95 backdrop-blur-md border-t border-[var(--color-line-subtle)] grid grid-cols-7"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  navigateTab(item.key);
                }}
                className={`flex flex-col items-center justify-center gap-1 px-0.5 text-[9px] font-medium transition-colors cursor-pointer ${
                  active && !selectedTaskId
                    ? 'text-[var(--color-gold)] font-bold'
                    : 'text-[var(--color-ink-muted)]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active && !selectedTaskId ? 2.4 : 1.8} />
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      <Modal
        open={Boolean(selectedProduct)}
        title={selectedProduct?.name || 'Product'}
        onClose={() => setSelectedProduct(null)}
      >
        {selectedProduct && currentUser && (
          <div className="space-y-4">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#16050a]">
              <img
                src={resolveProductImage(selectedProduct.cat, selectedProduct.imageUrl)}
                alt={selectedProduct.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {selectedProduct.desc}
            </p>
            <div className="rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] divide-y divide-[var(--color-line-subtle)] text-sm">
              <div className="px-4 py-3 flex items-center justify-between">
                <span className="text-[var(--color-ink-muted)]">দাম</span>
                <span className="font-mono tabular-nums font-bold text-[var(--color-gold)]">
                  {formatBDT(selectedProduct.price)}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between">
                <span className="text-[var(--color-ink-muted)]">Shop Wallet ব্যালেন্স</span>
                <span className="font-mono tabular-nums font-bold text-[var(--color-ink)]">
                  {formatBDT(currentUser.shopBalance)}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between">
                <span className="text-[var(--color-ink-muted)]">কাজের আর্নিং ব্যালেন্স</span>
                <span className="text-xs font-mono tabular-nums text-[var(--color-ink-muted)]">
                  {formatBDT(currentUser.earnBalance)} (শপে অচল)
                </span>
              </div>
            </div>

            {currentUser.shopBalance >= selectedProduct.price ? (
              <button
                type="button"
                onClick={() => handleBuyProduct(selectedProduct)}
                className="btn-3d w-full min-h-[48px] rounded-xl text-sm font-bold cursor-pointer"
              >
                Shop Balance দিয়ে কিনুন ({formatBDT(selectedProduct.price)})
              </button>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--color-bad)]/50 bg-[var(--color-bad)]/8 p-5 text-center space-y-2.5">
                <div className="text-sm font-bold text-[var(--color-ink)]">
                  Shop ব্যালেন্স নেই!
                </div>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  আর্নিং ব্যালেন্স দিয়ে কেনা যাবে না। আলাদা Add Money করুন।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProduct(null);
                    setActiveTab('wallet');
                  }}
                  className="btn-gold-3d rounded-xl px-5 py-2.5 text-xs font-extrabold min-h-[42px] cursor-pointer"
                >
                  Add Money পেজে যান
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={postJobOpen}
        title="নতুন জব পোস্ট করুন"
        onClose={() => setPostJobOpen(false)}
      >
        <form onSubmit={handlePostJob} className="space-y-3.5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setVideoModal({ key: 'postJob', label: 'জব পোস্ট করার গাইড' })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-gold)] cursor-pointer"
            >
              <PlayCircle className="w-4 h-4" />
              <span>ভিডিও গাইড দেখুন</span>
            </button>
          </div>
          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">টাস্ক শিরোনাম</span>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              required
              placeholder="উদাহরণ: নতুন YouTube চ্যানেল সাবস্ক্রাইব"
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">ক্যাটাগরি</span>
            <select
              value={jobCat}
              onChange={(e) => setJobCat(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
            >
              {state.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-ink-muted)]">Reward (৳)</span>
              <input
                type="number"
                min={1}
                value={jobReward}
                onChange={(e) => setJobReward(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 font-mono tabular-nums text-sm text-[var(--color-ink)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-ink-muted)]">স্ক্রিনশট সংখ্যা</span>
              <input
                type="number"
                min={1}
                max={4}
                value={jobShots}
                onChange={(e) => setJobShots(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 font-mono tabular-nums text-sm text-[var(--color-ink)]"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">টাস্ক লিংক</span>
            <input
              type="url"
              value={jobLink}
              onChange={(e) => setJobLink(e.target.value)}
              required
              placeholder="https://example.com"
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 font-mono text-xs text-[var(--color-ink)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">
              টাস্ক লোগো/ইমেজ URL (ঐচ্ছিক — খালি রাখলে অটো বসবে)
            </span>
            <input
              type="url"
              value={jobImageUrl}
              onChange={(e) => setJobImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 font-mono text-xs text-[var(--color-ink)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">নির্দেশনা</span>
            <textarea
              rows={3}
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              required
              placeholder="কিভাবে কাজটি করতে হবে তা বিস্তারিত লিখুন..."
              className="w-full rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] p-3 text-sm text-[var(--color-ink)]"
            />
          </label>
          <button
            type="submit"
            className="btn-3d w-full min-h-[46px] rounded-xl text-sm font-bold cursor-pointer"
          >
            জব পাবলিশ করুন
          </button>
        </form>
      </Modal>

      <Modal
        open={Boolean(videoModal)}
        title={videoModal?.label || 'Video Guide'}
        onClose={() => setVideoModal(null)}
      >
        {videoModal && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--color-ink-muted)]">
              অ্যাডমিন প্যানেল থেকে এই ভিডিও লিংক নিয়ন্ত্রণ করা যায়।
            </p>
            {safeEmbedUrl(state.settings.videos[videoModal.key]) ? (
              <iframe
                title={videoModal.label}
                src={safeEmbedUrl(state.settings.videos[videoModal.key])}
                className="w-full h-60 rounded-xl border-0 bg-black"
                allowFullScreen
              />
            ) : (
              <div className="rounded-xl bg-[var(--color-surface-input)] p-6 text-center text-sm text-[var(--color-ink-muted)]">
                কোনো বৈধ ভিডিও লিংক সেট করা নেই।
              </div>
            )}
          </div>
        )}
      </Modal>


      <Modal
        open={accountOpen}
        title="অ্যাকাউন্ট প্রোফাইল"
        onClose={() => setAccountOpen(false)}
      >
        {currentUser && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-[var(--color-line-subtle)]">
              <div className="text-lg font-bold text-[var(--color-ink)]">
                {currentUser.name}
              </div>
              <div className="text-xs font-mono text-[var(--color-ink-muted)] mt-0.5">
                {currentUser.email}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--color-surface-input)] p-3.5">
                <div className="text-xs text-[var(--color-ink-muted)]">Earn Balance</div>
                <div className="text-xl font-bold font-mono tabular-nums text-[var(--color-gold)] mt-0.5">
                  {formatBDT(currentUser.earnBalance)}
                </div>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-input)] p-3.5">
                <div className="text-xs text-[var(--color-ink-muted)]">Shop Wallet</div>
                <div className="text-xl font-bold font-mono tabular-nums text-[var(--color-ink)] mt-0.5">
                  {formatBDT(currentUser.shopBalance)}
                </div>
              </div>
            </div>

            <div className="text-xs text-[var(--color-ink-muted)] flex items-center justify-between">
              <span>Completed: {currentUser.completed}</span>
              <span>Rejected: {currentUser.rejected}</span>
              <span>Pending: {pendingTaskCount}</span>
            </div>

            <div className="flex flex-col gap-2.5 pt-2 border-t border-[var(--color-line-subtle)]">
              <button
                type="button"
                onClick={goAdmin}
                className="btn-gold-3d w-full min-h-[44px] rounded-xl text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Shield className="w-4 h-4" />
                <span>Open Admin Panel</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full min-h-[44px] rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 text-sm font-semibold text-[var(--color-ink)] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ToastHost
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

function FeaturePausedCard({
  label,
  onGoTasks,
}: {
  label: string;
  onGoTasks: () => void;
}) {
  return (
    <div className="max-w-lg mx-auto mt-12 surface-panel rounded-3xl p-8 text-center space-y-3">
      <Lock className="w-8 h-8 text-[var(--color-warn)] mx-auto" />
      <h2 className="text-xl font-bold text-[var(--color-ink)]">
        {label} সাময়িকভাবে বন্ধ আছে
      </h2>
      <p className="text-sm text-[var(--color-ink-muted)]">
        অ্যাডমিন প্যানেল থেকে এই সেকশনটি আবার চালু করা যাবে।
      </p>
      <button
        type="button"
        onClick={onGoTasks}
        className="btn-3d rounded-xl px-5 py-2.5 text-sm font-bold min-h-[42px] cursor-pointer"
      >
        Tasks-এ ফিরে যান
      </button>
    </div>
  );
}
