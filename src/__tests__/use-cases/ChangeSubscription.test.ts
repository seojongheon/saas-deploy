import { describe, it, expect, vi } from 'vitest';
import { DashboardRepository } from '@/src/domain/repositories/DashboardRepository';
import { ChangeSubscription } from '@/src/domain/use-cases/subscription/ChangeSubscription';
import { Subscription } from '@/src/domain/entities/Dashboard';

describe('ChangeSubscription Use Case', () => {
  it('should update the subscription for a user', async () => {
    const mockSubscription: Subscription = {
      id: 'sub-123',
      userId: 'user-123',
      plan: 'PRO',
      status: 'ACTIVE',
      price: 8900,
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(),
      cancelAtPeriodEnd: false,
      createdAt: new Date(),
    };

    const mockDashboardRepository: DashboardRepository = {
      getSubscription: vi.fn(),
      getUsageStats: vi.fn(),
      getActivityLogs: vi.fn(),
      changeSubscription: vi.fn().mockResolvedValue(mockSubscription),
      logActivity: vi.fn(),
    };

    const changeSubscription = new ChangeSubscription(mockDashboardRepository);

    const result = await changeSubscription.execute('user-123', 'PRO', 8900);

    expect(result.plan).toBe('PRO');
    expect(result.price).toBe(8900);
    expect(mockDashboardRepository.changeSubscription).toHaveBeenCalledWith('user-123', 'PRO', 8900);
  });

  it('should throw an error if userId is missing', async () => {
    const mockDashboardRepository: DashboardRepository = {
      getSubscription: vi.fn(),
      getUsageStats: vi.fn(),
      getActivityLogs: vi.fn(),
      changeSubscription: vi.fn(),
      logActivity: vi.fn(),
    };

    const changeSubscription = new ChangeSubscription(mockDashboardRepository);

    await expect(
      changeSubscription.execute('', 'PRO', 8900)
    ).rejects.toThrow('유저 ID가 유효하지 않습니다.');
  });
});
