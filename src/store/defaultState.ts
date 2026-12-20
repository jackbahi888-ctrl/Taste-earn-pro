import type { AppState, MarketAccountType } from '../types';

export const STORAGE_KEY = 'trustearn_v3_state';
export const DEVICE_LOCK_KEY = 'trustearn_device_user';

export const HERO_BANNER_IMAGE =
  '/src/assets/images/hero_trustearn_banner_1797749160749.jpg';

export const TASK_LOGO_IMAGES = {
  youtube: '/src/assets/images/task_youtube_logo_1797750528513.jpg',
  tiktok: '/src/assets/images/task_tiktok_logo_1797750528225.jpg',
  instagram: '/src/assets/images/task_instagram_logo_1797750530250.jpg',
  twitter: '/src/assets/images/task_twitter_x_logo_1797750529868.jpg',
  signup: '/src/assets/images/task_signup_logo_1797750529626.jpg',
  subscribe: '/src/assets/images/task_subscribe_logo_1797750547639.jpg',
  like: '/src/assets/images/task_like_logo_1797750544528.jpg',
} as const;

export const MARKET_TYPES: MarketAccountType[] = [
  'Gmail',
  'Facebook',
  'Twitter',
  'Instagram',
  'Other',
];

export const DEFAULT_STATE: AppState = {
  settings: {
    siteEnabled: true,
    depositEnabled: true,
    withdrawEnabled: true,
    minWithdrawAmount: 300,
    postJobEnabled: true,
    marketplaceEnabled: true,
    shopEnabled: true,
    adsEnabled: true,
    adDirectLink: 'https://example.com/direct-ad',
    adLabel: 'Sponsored Offer — Tap to Open',
    aiCheckEnabled: true,
    autoPayLink: 'https://autopay.example.com/pay',
    videos: {
      deposit: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      task: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      postJob: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    },
  },
  categories: [
    'সাইন আপ করুন',
    'ইউটিউব চ্যানেল সাবস্ক্রাইব করুন',
    'টিকটক অ্যাকাউন্ট ফলো করুন',
    'ইনস্টাগ্রাম ফলো করুন',
    'টুইটার অ্যাকাউন্ট ফলো করুন',
    'সাবস্ক্রাইব করুন',
    'লাইক করুন',
  ],
  tasks: [
    {
      id: 't1',
      title: 'নতুন অ্যাপে সাইন আপ করুন',
      cat: 'সাইন আপ করুন',
      reward: 15,
      link: 'https://example.com/signup',
      reqScreenshots: 2,
      desc: 'লিংকে গিয়ে অ্যাকাউন্ট খুলুন। প্রথম স্ক্রিনশটে প্রোফাইল ও দ্বিতীয় স্ক্রিনশটে সফল মেসেজ দিন।',
      imageUrl: TASK_LOGO_IMAGES.signup,
      postedBy: 'TrustEarn Admin',
      createdAt: 'আজ',
    },
    {
      id: 't2',
      title: 'YouTube চ্যানেল সাবস্ক্রাইব ও বেল অন',
      cat: 'ইউটিউব চ্যানেল সাবস্ক্রাইব করুন',
      reward: 8,
      link: 'https://youtube.com',
      reqScreenshots: 1,
      desc: 'চ্যানেল সাবস্ক্রাইব করে স্ক্রিনশট আপলোড করুন।',
      imageUrl: TASK_LOGO_IMAGES.youtube,
      postedBy: 'Media Desk',
      createdAt: 'আজ',
    },
    {
      id: 't3',
      title: 'TikTok অ্যাকাউন্ট ফলো করুন',
      cat: 'টিকটক অ্যাকাউন্ট ফলো করুন',
      reward: 6,
      link: 'https://tiktok.com',
      reqScreenshots: 1,
      desc: 'প্রোফাইল ফলো করে ইউজারনেম ও স্ক্রিনশট দিন।',
      imageUrl: TASK_LOGO_IMAGES.tiktok,
      postedBy: 'Creator Boost',
      createdAt: 'গতকাল',
    },
    {
      id: 't4',
      title: 'Instagram পেজ ফলো করুন',
      cat: 'ইনস্টাগ্রাম ফলো করুন',
      reward: 6,
      link: 'https://instagram.com',
      reqScreenshots: 1,
      desc: 'পেজ ফলো করে স্ক্রিনশট জমা দিন।',
      imageUrl: TASK_LOGO_IMAGES.instagram,
      postedBy: 'Brand Studio',
      createdAt: 'গতকাল',
    },
    {
      id: 't5',
      title: 'Twitter (X) ফলো ও রিটুইট',
      cat: 'টুইটার অ্যাকাউন্ট ফলো করুন',
      reward: 7,
      link: 'https://x.com',
      reqScreenshots: 2,
      desc: 'ফলো ও রিটুইটের ২টি স্ক্রিনশট দিন।',
      imageUrl: TASK_LOGO_IMAGES.twitter,
      postedBy: 'Pulse Labs',
      createdAt: '২ দিন আগে',
    },
  ],
  marketRates: {
    Gmail: 45,
    Facebook: 90,
    Twitter: 70,
    Instagram: 60,
    Other: 35,
  },
  marketSubmissions: [
    {
      id: 'm1',
      type: 'Gmail',
      emailOrUser: 'demo.user@gmail.com',
      rate: 45,
      status: 'Pending',
      userEmail: 'rahim@example.com',
      createdAt: 'আজ',
    },
  ],
  shopProducts: [
    {
      id: 'p1',
      name: 'Fresh Gmail Account',
      cat: 'Gmail',
      price: 120,
      desc: 'ভেরিফায়েড জিমেইল অ্যাকাউন্ট, ডেলিভারি অর্ডার হিস্ট্রিতে পাবেন।',
      imageUrl: '/src/assets/images/shop_gmail_pack_1797749160595.jpg',
      deliveryTemplate: 'fresh.acc.{CODE}@gmail.com | Pass: TE#{CODE}',
      stock: 18,
    },
    {
      id: 'p2',
      name: 'Residential Proxy (1 Day)',
      cat: 'Proxy',
      price: 180,
      desc: 'হাই-স্পিড প্রক্সি কনফিগ। ২৪ ঘণ্টার আনলিমিটেড ব্যান্ডউইথ।',
      imageUrl: '/src/assets/images/shop_proxy_node_1797749160510.jpg',
      deliveryTemplate: 'socks5://edge-{CODE}.node.local:1080 | user: te_{CODE}',
      stock: 12,
    },
    {
      id: 'p3',
      name: 'Premium VPN Key',
      cat: 'VPN',
      price: 150,
      desc: '৩০ দিনের ভিপিএন অ্যাক্সেস। মাল্টি-রিজিয়ন সাপোর্ট সহ।',
      imageUrl: '/src/assets/images/shop_vpn_key_1797749161223.jpg',
      deliveryTemplate: 'TE-VPN-30D-{CODE}-PRO',
      stock: 25,
    },
    {
      id: 'p4',
      name: 'FB Aged Account',
      cat: 'Facebook',
      price: 350,
      desc: '২FA সহ ফেসবুক অ্যাকাউন্ট। অ্যাডস ও মার্কেটিংয়ের জন্য উপযুক্ত।',
      imageUrl: '/src/assets/images/shop_social_aged_1797749160571.jpg',
      deliveryTemplate: 'UID: 100084{CODE} | 2FA: JBSWY3DPEHPK{CODE}',
      stock: 6,
    },
  ],
  users: [
    {
      name: 'Demo User',
      email: 'rahim@example.com',
      password: '123456',
      earnBalance: 120,
      shopBalance: 0,
      banned: false,
      completed: 4,
      rejected: 1,
      note: 'Verified starter member',
    },
  ],
  currentUserEmail: 'rahim@example.com',
  taskHistory: [
    {
      id: 'th1',
      taskId: 't2',
      title: 'YouTube চ্যানেল সাবস্ক্রাইব',
      amount: 8,
      status: 'Completed',
      userEmail: 'rahim@example.com',
      createdAt: 'আজ',
    },
    {
      id: 'th2',
      taskId: 't3',
      title: 'TikTok ফলো',
      amount: 6,
      status: 'Pending',
      userEmail: 'rahim@example.com',
      createdAt: 'আজ',
    },
    {
      id: 'th3',
      title: 'পুরানো সাইন আপ',
      amount: 15,
      status: 'Rejected',
      userEmail: 'rahim@example.com',
      createdAt: 'গতকাল',
    },
  ],
  withdrawHistory: [
    {
      id: 'wh1',
      method: 'bKash',
      accountNumber: '01700-112233',
      amount: 100,
      status: 'Completed',
      userEmail: 'rahim@example.com',
      createdAt: 'গতকাল',
    },
    {
      id: 'wh2',
      method: 'Nagad',
      accountNumber: '01800-445566',
      amount: 80,
      status: 'Pending',
      userEmail: 'rahim@example.com',
      createdAt: 'আজ',
    },
  ],
  shopOrders: [],
  depositHistory: [],
};

const IMAGE_BY_CAT: Record<string, string> = {
  Gmail: '/src/assets/images/shop_gmail_pack_1797749160595.jpg',
  Proxy: '/src/assets/images/shop_proxy_node_1797749160510.jpg',
  VPN: '/src/assets/images/shop_vpn_key_1797749161223.jpg',
  Facebook: '/src/assets/images/shop_social_aged_1797749160571.jpg',
};

export function resolveProductImage(cat: string, explicit?: string): string {
  if (explicit) return explicit;
  return IMAGE_BY_CAT[cat] || '/src/assets/images/shop_gmail_pack_1797749160595.jpg';
}

export function resolveTaskImage(task: {
  cat?: string;
  title?: string;
  link?: string;
  imageUrl?: string;
}): string {
  const explicit = task.imageUrl?.trim();
  if (explicit) return explicit;

  const haystack = `${task.cat || ''} ${task.title || ''} ${task.link || ''}`.toLowerCase();

  if (haystack.includes('youtube') || haystack.includes('ইউটিউব') || haystack.includes('youtu.be')) {
    return TASK_LOGO_IMAGES.youtube;
  }
  if (haystack.includes('tiktok') || haystack.includes('টিকটক')) {
    return TASK_LOGO_IMAGES.tiktok;
  }
  if (haystack.includes('instagram') || haystack.includes('ইনস্টাগ্রাম')) {
    return TASK_LOGO_IMAGES.instagram;
  }
  if (
    haystack.includes('twitter') ||
    haystack.includes('টুইটার') ||
    haystack.includes('x.com') ||
    haystack.includes('(x)') ||
    haystack.includes('retweet') ||
    haystack.includes('রিটুইট')
  ) {
    return TASK_LOGO_IMAGES.twitter;
  }
  if (
    haystack.includes('facebook') ||
    haystack.includes('ফেসবুক') ||
    haystack.includes('fb.com')
  ) {
    return IMAGE_BY_CAT.Facebook;
  }
  if (haystack.includes('gmail') || haystack.includes('জিমেইল')) {
    return IMAGE_BY_CAT.Gmail;
  }
  if (haystack.includes('সাবস্ক্রাইব') || haystack.includes('subscribe')) {
    return TASK_LOGO_IMAGES.subscribe;
  }
  if (haystack.includes('লাইক') || haystack.includes('like')) {
    return TASK_LOGO_IMAGES.like;
  }
  if (haystack.includes('সাইন আপ') || haystack.includes('sign up') || haystack.includes('signup')) {
    return TASK_LOGO_IMAGES.signup;
  }
  return TASK_LOGO_IMAGES.signup;
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw) as Partial<AppState> & {
      settings?: Partial<AppState['settings']> & { aiCheckApiKey?: string };
    };
    const mergedSettings = {
      ...DEFAULT_STATE.settings,
      ...(parsed.settings || {}),
      minWithdrawAmount:
        typeof parsed.settings?.minWithdrawAmount === 'number' &&
        parsed.settings.minWithdrawAmount >= 1
          ? parsed.settings.minWithdrawAmount
          : DEFAULT_STATE.settings.minWithdrawAmount,
      videos: {
        ...DEFAULT_STATE.settings.videos,
        ...(parsed.settings?.videos || {}),
      },
    };
    const shopProducts = (parsed.shopProducts || DEFAULT_STATE.shopProducts).map((p) => ({
      ...p,
      imageUrl: resolveProductImage(p.cat, p.imageUrl),
    }));
    const tasks = (parsed.tasks || DEFAULT_STATE.tasks).map((t) => ({
      ...t,
      imageUrl: resolveTaskImage(t),
    }));
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      settings: mergedSettings,
      tasks,
      shopProducts,
      marketRates: {
        ...DEFAULT_STATE.marketRates,
        ...(parsed.marketRates || {}),
      },
      depositHistory: Array.isArray(parsed.depositHistory) ? parsed.depositHistory : [],
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getDeviceLockedEmail(): string | null {
  try {
    return localStorage.getItem(DEVICE_LOCK_KEY);
  } catch {
    return null;
  }
}

export function setDeviceLockedEmail(email: string | null): void {
  try {
    if (email) {
      localStorage.setItem(DEVICE_LOCK_KEY, email);
    } else {
      localStorage.removeItem(DEVICE_LOCK_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function makeCode(len = 4): string {
  return Math.random().toString(36).slice(2, 2 + len).toUpperCase();
}

export function formatBDT(amount: number): string {
  return `৳${Number(amount || 0).toLocaleString('en-US')}`;
}
