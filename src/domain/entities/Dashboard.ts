export interface Subscription {
  id: string;
  userId: string;
  plan: 'FREE' | 'PRO' | 'ENTERPRISE';
  status: 'ACTIVE' | 'CANCELED' | 'PAST_DUE' | 'INACTIVE';
  price: number;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  createdAt: Date;
  billingKey?: string | null;
  customerKey?: string | null;
}

export interface UsageStats {
  id: string;
  userId: string;
  notesCount: number;
  notesLimit: number;
  storageBytes: number;
  storageLimitBytes: number;
  aiUsageCount: number;
  aiUsageLimit: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ActivityLog {
  id: string;
  userId: string;
  activityType: string;
  description: string;
  status?: string | null;
  createdAt: Date;
}

export interface DashboardData {
  subscription: Subscription;
  usageStats: UsageStats;
  activityLogs: ActivityLog[];
}
