import { SupabaseClient } from '@supabase/supabase-js';
import { DashboardRepository } from '@/src/domain/repositories/DashboardRepository';
import { Subscription, UsageStats, ActivityLog } from '@/src/domain/entities/Dashboard';
import { SubscriptionDto, UsageStatsDto, ActivityLogDto } from '../dto/DashboardDto';
import { DashboardMapper } from '../mappers/DashboardMapper';

export class DashboardRepositoryImpl implements DashboardRepository {
  constructor(private supabase: SupabaseClient) {}

  async getSubscription(userId: string): Promise<Subscription> {
    const { data, error } = await this.supabase
      .from('subscription')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      throw new Error(`구독 정보 조회 실패: ${error.message}`);
    }

    if (!data) {
      return {
        id: 'temp-sub',
        userId,
        plan: 'FREE',
        status: 'ACTIVE',
        price: 0,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        cancelAtPeriodEnd: false,
        createdAt: new Date(),
      };
    }

    return DashboardMapper.toSubscriptionEntity(data as SubscriptionDto);
  }

  async getUsageStats(userId: string): Promise<UsageStats> {
    const { data, error } = await this.supabase
      .from('usage_stats')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      throw new Error(`사용량 지표 조회 실패: ${error.message}`);
    }

    if (!data) {
      return {
        id: 'temp-usage',
        userId,
        notesCount: 0,
        notesLimit: 100,
        storageBytes: 0,
        storageLimitBytes: 5368709120,
        aiUsageCount: 0,
        aiUsageLimit: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    return DashboardMapper.toUsageStatsEntity(data as UsageStatsDto);
  }

  async getActivityLogs(userId: string): Promise<ActivityLog[]> {
    const { data, error } = await this.supabase
      .from('activity_log')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      throw new Error(`활동 내역 조회 실패: ${error.message}`);
    }

    return (data as ActivityLogDto[]).map(DashboardMapper.toActivityLogEntity);
  }

  async changeSubscription(
    userId: string,
    plan: 'FREE' | 'PRO' | 'ENTERPRISE',
    price: number
  ): Promise<Subscription> {
    const currentPeriodStart = new Date();
    const currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const { data: subData, error: subError } = await this.supabase
      .from('subscription')
      .upsert({
        user_id: userId,
        plan,
        status: 'ACTIVE',
        price,
        current_period_start: currentPeriodStart.toISOString(),
        current_period_end: currentPeriodEnd.toISOString(),
        cancel_at_period_end: false,
      }, { onConflict: 'user_id' })
      .select()
      .single();

    if (subError) {
      throw new Error(`구독 상태 변경 실패: ${subError.message}`);
    }

    let notesLimit = 100;
    let storageLimitBytes = 5368709120;
    let aiUsageLimit = 0;

    if (plan === 'PRO') {
      notesLimit = 1000;
      storageLimitBytes = 53687091200;
      aiUsageLimit = 100;
    } else if (plan === 'ENTERPRISE') {
      notesLimit = 10000;
      storageLimitBytes = 107374182400;
      aiUsageLimit = 1000;
    }

    const { error: usageError } = await this.supabase
      .from('usage_stats')
      .upsert({
        user_id: userId,
        notes_limit: notesLimit,
        storage_limit_bytes: storageLimitBytes,
        ai_usage_limit: aiUsageLimit,
      }, { onConflict: 'user_id' });

    if (usageError) {
      console.error(`사용량 한도 업데이트 에러 (무시하고 계속 진행): ${usageError.message}`);
    }

    const { error: logError } = await this.supabase
      .from('activity_log')
      .insert({
        user_id: userId,
        activity_type: 'PAYMENT',
        description: `${plan} 플랜 구독 결제 완료 (₩${price.toLocaleString()} / 월)`,
        status: '결제 완료',
      });

    if (logError) {
      console.error(`활동 로그 생성 에러 (무시하고 계속 진행): ${logError.message}`);
    }

    return DashboardMapper.toSubscriptionEntity(subData as SubscriptionDto);
  }

  async logActivity(
    userId: string,
    activityType: string,
    description: string,
    status?: string | null
  ): Promise<void> {
    const { error } = await this.supabase
      .from('activity_log')
      .insert({
        user_id: userId,
        activity_type: activityType,
        description,
        status: status || null,
      });

    if (error) {
      throw new Error(`활동 로그 기록 실패: ${error.message}`);
    }
  }

  async registerBillingInfo(
    userId: string,
    billingKey: string,
    customerKey: string,
    plan: 'PRO' | 'ENTERPRISE',
    price: number
  ): Promise<void> {
    const currentPeriodStart = new Date();
    const currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const { error: subError } = await this.supabase
      .from('subscription')
      .upsert({
        user_id: userId,
        plan,
        status: 'ACTIVE',
        price,
        current_period_start: currentPeriodStart.toISOString(),
        current_period_end: currentPeriodEnd.toISOString(),
        cancel_at_period_end: false,
        billing_key: billingKey,
        customer_key: customerKey,
      }, { onConflict: 'user_id' });

    if (subError) {
      throw new Error(`빌링 정보 등록 실패: ${subError.message}`);
    }

    // 사용량 한도 업데이트
    let notesLimit = 100;
    let storageLimitBytes = 5368709120;
    let aiUsageLimit = 0;

    if (plan === 'PRO') {
      notesLimit = 1000;
      storageLimitBytes = 53687091200;
      aiUsageLimit = 100;
    } else if (plan === 'ENTERPRISE') {
      notesLimit = 10000;
      storageLimitBytes = 107374182400;
      aiUsageLimit = 1000;
    }

    const { error: usageError } = await this.supabase
      .from('usage_stats')
      .upsert({
        user_id: userId,
        notes_limit: notesLimit,
        storage_limit_bytes: storageLimitBytes,
        ai_usage_limit: aiUsageLimit,
      }, { onConflict: 'user_id' });

    if (usageError) {
      console.error(`사용량 한도 업데이트 에러 (무시하고 계속 진행): ${usageError.message}`);
    }
  }

  async getActiveSubscriptionsForBilling(): Promise<Subscription[]> {
    const { data, error } = await this.supabase
      .from('subscription')
      .select('*')
      .eq('status', 'ACTIVE')
      .not('billing_key', 'is', null);

    if (error) {
      throw new Error(`빌링 구독 조회 실패: ${error.message}`);
    }

    return (data as SubscriptionDto[]).map(DashboardMapper.toSubscriptionEntity);
  }

  async extendSubscriptionPeriod(userId: string, additionalDays: number): Promise<void> {
    const sub = await this.getSubscription(userId);
    let baseDate = new Date(sub.currentPeriodEnd);

    if (baseDate.getTime() < Date.now()) {
      baseDate = new Date();
    }

    const newPeriodEnd = new Date(baseDate.getTime() + additionalDays * 24 * 60 * 60 * 1000);
    const newPeriodStart = new Date();

    const { error } = await this.supabase
      .from('subscription')
      .update({
        current_period_start: newPeriodStart.toISOString(),
        current_period_end: newPeriodEnd.toISOString(),
        status: 'ACTIVE',
      })
      .eq('user_id', userId);

    if (error) {
      throw new Error(`구독 기간 연장 실패: ${error.message}`);
    }
  }

  async getSubscriptionsDueToday(): Promise<Subscription[]> {
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const { data, error } = await this.supabase
      .from('subscription')
      .select('*')
      .eq('status', 'ACTIVE')
      .in('plan', ['PRO', 'ENTERPRISE'])
      .not('billing_key', 'is', null)
      .lte('current_period_end', todayEnd.toISOString());

    if (error) {
      throw new Error(`오늘 결제 대상 구독 조회 실패: ${error.message}`);
    }

    return (data as SubscriptionDto[]).map(DashboardMapper.toSubscriptionEntity);
  }

  async cancelSubscription(userId: string): Promise<void> {
    const { error } = await this.supabase
      .from('subscription')
      .update({
        billing_key: null,
        cancel_at_period_end: true
      })
      .eq('user_id', userId);

    if (error) {
      throw new Error(`구독 취소 실패: ${error.message}`);
    }
  }
}
