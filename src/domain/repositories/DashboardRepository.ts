import { Subscription, UsageStats, ActivityLog } from '../entities/Dashboard';

export interface DashboardRepository {
  getSubscription(userId: string): Promise<Subscription>;
  getUsageStats(userId: string): Promise<UsageStats>;
  getActivityLogs(userId: string): Promise<ActivityLog[]>;
  changeSubscription(userId: string, plan: 'FREE' | 'PRO' | 'ENTERPRISE', price: number): Promise<Subscription>;
  logActivity(userId: string, activityType: string, description: string, status?: string | null): Promise<void>;
  registerBillingInfo(userId: string, billingKey: string, customerKey: string, plan: 'PRO' | 'ENTERPRISE', price: number): Promise<void>;
  getActiveSubscriptionsForBilling(): Promise<Subscription[]>;
  extendSubscriptionPeriod(userId: string, additionalDays: number): Promise<void>;
  getSubscriptionsDueToday(): Promise<Subscription[]>;
  cancelSubscription(userId: string): Promise<void>;
}
