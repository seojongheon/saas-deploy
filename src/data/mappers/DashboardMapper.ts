import { Subscription, UsageStats, ActivityLog } from '@/src/domain/entities/Dashboard';
import { SubscriptionDto, UsageStatsDto, ActivityLogDto } from '../dto/DashboardDto';

export class DashboardMapper {
  static toSubscriptionEntity(dto: SubscriptionDto): Subscription {
    return {
      id: dto.id,
      userId: dto.user_id,
      plan: dto.plan,
      status: dto.status,
      price: Number(dto.price),
      currentPeriodStart: new Date(dto.current_period_start),
      currentPeriodEnd: new Date(dto.current_period_end),
      cancelAtPeriodEnd: dto.cancel_at_period_end,
      createdAt: new Date(dto.created_at),
      billingKey: dto.billing_key,
      customerKey: dto.customer_key,
    };
  }

  static toUsageStatsEntity(dto: UsageStatsDto): UsageStats {
    return {
      id: dto.id,
      userId: dto.user_id,
      notesCount: dto.notes_count,
      notesLimit: dto.notes_limit,
      storageBytes: Number(dto.storage_bytes),
      storageLimitBytes: Number(dto.storage_limit_bytes),
      aiUsageCount: dto.ai_usage_count,
      aiUsageLimit: dto.ai_usage_limit,
      createdAt: new Date(dto.created_at),
      updatedAt: new Date(dto.updated_at),
    };
  }

  static toActivityLogEntity(dto: ActivityLogDto): ActivityLog {
    return {
      id: dto.id,
      userId: dto.user_id,
      activityType: dto.activity_type,
      description: dto.description,
      status: dto.status,
      createdAt: new Date(dto.created_at),
    };
  }
}
