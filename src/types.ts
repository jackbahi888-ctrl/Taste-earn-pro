export type TabKey =
  | 'tasks'
  | 'gtasks'
  | 'market'
  | 'shop'
  | 'wallet'
  | 'withdraw'
  | 'history';

export type SubmissionStatus = 'Pending' | 'Completed' | 'Rejected';

export type HistorySection = 'tasks' | 'withdraw' | 'market' | 'orders' | 'deposits';

export type HistoryFilter = 'ALL' | SubmissionStatus;

export type VideoKey = 'deposit' | 'task' | 'postJob';

export type MarketAccountType = 'Gmail' | 'Facebook' | 'Twitter' | 'Instagram' | 'Other';

export interface AppSettings {
  siteEnabled: boolean;
  depositEnabled: boolean;
  withdrawEnabled: boolean;
  minWithdrawAmount: number;
  postJobEnabled: boolean;
  marketplaceEnabled: boolean;
  shopEnabled: boolean;
  adsEnabled: boolean;
  adDirectLink: string;
  adLabel: string;
  aiCheckEnabled: boolean;
  autoPayLink: string;
  videos: Record<VideoKey, string>;
}

export interface TaskItem {
  id: string;
  title: string;
  cat: string;
  reward: number;
  link: string;
  reqScreenshots: number;
  desc: string;
  imageUrl?: string;
  postedBy?: string;
  createdAt?: string;
}

export interface MarketSubmission {
  id: string;
  type: MarketAccountType;
  emailOrUser: string;
  secretHint?: string;
  rate: number;
  status: SubmissionStatus;
  userEmail: string;
  createdAt?: string;
}

export interface ShopProduct {
  id: string;
  name: string;
  cat: string;
  price: number;
  desc: string;
  imageUrl?: string;
  deliveryTemplate?: string;
  stock?: number;
}

export interface UserAccount {
  name: string;
  email: string;
  password: string;
  earnBalance: number;
  shopBalance: number;
  banned: boolean;
  completed: number;
  rejected: number;
  note: string;
}

export interface TaskSubmission {
  id: string;
  taskId?: string;
  title: string;
  amount: number;
  status: SubmissionStatus;
  userEmail: string;
  proofText?: string;
  screenshotCount?: number;
  aiVerdict?: 'looks_valid' | 'needs_review' | 'likely_invalid';
  aiSummary?: string;
  createdAt?: string;
}

export interface WithdrawRequest {
  id: string;
  method: string;
  accountNumber?: string;
  amount: number;
  status: SubmissionStatus;
  userEmail: string;
  createdAt?: string;
}

export interface ShopOrder {
  id: string;
  productId?: string;
  productName: string;
  price: number;
  userEmail: string;
  status: 'Delivered' | 'Pending' | 'Refunded';
  deliveryDetails?: string;
  createdAt?: string;
}

export interface DepositRecord {
  id: string;
  method: string;
  txId: string;
  amount: number;
  status: SubmissionStatus;
  userEmail: string;
  createdAt?: string;
}

export interface AppState {
  settings: AppSettings;
  categories: string[];
  tasks: TaskItem[];
  marketRates: Record<MarketAccountType, number>;
  marketSubmissions: MarketSubmission[];
  shopProducts: ShopProduct[];
  users: UserAccount[];
  currentUserEmail: string | null;
  taskHistory: TaskSubmission[];
  withdrawHistory: WithdrawRequest[];
  shopOrders: ShopOrder[];
  depositHistory: DepositRecord[];
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'ok' | 'warn' | 'bad' | 'info';
}
