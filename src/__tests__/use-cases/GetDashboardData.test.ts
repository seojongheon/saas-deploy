import { describe, it, expect, vi } from 'vitest';
import { DashboardRepository } from '@/src/domain/repositories/DashboardRepository';
import { GetDashboardData } from '@/src/domain/use-cases/dashboard/GetDashboardData';
import { Subscription, UsageStats, ActivityLog } from '@/src/domain/entities/Dashboard';

describe('GetDashboardData Use Case', () => {
  it('should fetch all dashboard elements in parallel', async () => {
    const mockSubscription: Subscription = {
      id: 'sub-1',
      userId: 'user-123',
      plan: 'PRO',
      status: 'ACTIVE',
      price: 9900,
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(),
      cancelAtPeriodEnd: false,
      createdAt: new Date(),
    };

    const mockUsageStats: UsageStats = {
      id: 'usage-1',
      userId: 'user-123',
      notesCount: 15,
      notesLimit: 100,
      storageBytes: 1024 * 1024 * 10,
      storageLimitBytes: 1024 * 1024 * 100,
      aiUsageCount: 2,
      aiUsageLimit: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockActivityLogs: ActivityLog[] = [
      {
        id: 'log-1',
        userId: 'user-123',
        activityType: 'LOGIN',
        description: '새로운 기기에서 로그인',
        createdAt: new Date(),
      },
    ];

    const mockDashboardRepository: DashboardRepository = {
      getSubscription: vi.fn().mockResolvedValue(mockSubscription),
      getUsageStats: vi.fn().mockResolvedValue(mockUsageStats),
      getActivityLogs: vi.fn().mockResolvedValue(mockActivityLogs),
      changeSubscription: vi.fn(),
      logActivity: vi.fn(),
    };

    const getDashboardData = new GetDashboardData(mockDashboardRepository);

    const result = await getDashboardData.execute('user-123');

    expect(result.subscription.plan).toBe('PRO');
    expect(result.usageStats.notesCount).toBe(15);
    expect(result.activityLogs.length).toBe(1);
    expect(mockDashboardRepository.getSubscription).toHaveBeenCalledWith('user-123');
    expect(mockDashboardRepository.getUsageStats).toHaveBeenCalledWith('user-123');
    expect(mockDashboardRepository.getActivityLogs).toHaveBeenCalledWith('user-123');
  });
});
