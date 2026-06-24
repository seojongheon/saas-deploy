import { describe, it, expect, vi } from 'vitest';
import { DashboardRepository } from '@/src/domain/repositories/DashboardRepository';
import { PaymentRepository } from '@/src/domain/repositories/PaymentRepository';
import { BatchBillingPayments } from '@/src/domain/use-cases/subscription/BatchBillingPayments';
import { Subscription } from '@/src/domain/entities/Dashboard';
import { Payment } from '@/src/domain/entities/Payment';

describe('BatchBillingPayments Use Case', () => {
  it('should retrieve subscriptions due today and execute billing payments for each', async () => {
    // 오늘 결제해야 하는 가상 구독 리스트
    const mockSubscriptionsDueToday: Subscription[] = [
      {
        id: 'sub-1',
        userId: 'user-1',
        plan: 'PRO',
        status: 'ACTIVE',
        price: 8900,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(),
        cancelAtPeriodEnd: false,
        createdAt: new Date(),
        billingKey: 'blnk_user_1',
        customerKey: 'cust_user_1',
      },
      {
        id: 'sub-2',
        userId: 'user-2',
        plan: 'ENTERPRISE',
        status: 'ACTIVE',
        price: 24000,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(),
        cancelAtPeriodEnd: false,
        createdAt: new Date(),
        billingKey: 'blnk_user_2',
        customerKey: 'cust_user_2',
      },
    ];

    const mockDashboardRepository: DashboardRepository = {
      getSubscription: vi.fn().mockImplementation((userId) => {
        const found = mockSubscriptionsDueToday.find(s => s.userId === userId);
        return Promise.resolve(found);
      }),
      getUsageStats: vi.fn(),
      getActivityLogs: vi.fn(),
      changeSubscription: vi.fn(),
      logActivity: vi.fn().mockResolvedValue(undefined),
      registerBillingInfo: vi.fn(),
      getActiveSubscriptionsForBilling: vi.fn(),
      extendSubscriptionPeriod: vi.fn().mockResolvedValue(undefined),
      getSubscriptionsDueToday: vi.fn().mockResolvedValue(mockSubscriptionsDueToday),
    };

    const mockPaymentRepository: PaymentRepository = {
      confirmPayment: vi.fn(),
      issueBillingKey: vi.fn(),
      requestBillingPayment: vi.fn().mockImplementation((billingKey, customerKey, amount, orderId, orderName) => {
        const paymentResult: Payment = {
          paymentKey: `pay-${customerKey}`,
          orderId,
          amount,
          status: 'DONE',
          approvedAt: new Date().toISOString(),
        };
        return Promise.resolve(paymentResult);
      }),
    };

    const useCase = new BatchBillingPayments(mockDashboardRepository, mockPaymentRepository);

    const result = await useCase.execute();

    // 일괄 배치 처리 요약 검증
    expect(result.success).toBe(true);
    expect(result.totalCount).toBe(2);
    expect(result.successCount).toBe(2);
    expect(result.failureCount).toBe(0);
    expect(result.results.length).toBe(2);

    // 각 대상이 결제되었는지 검증
    expect(mockPaymentRepository.requestBillingPayment).toHaveBeenCalledTimes(2);
    expect(mockDashboardRepository.extendSubscriptionPeriod).toHaveBeenCalledWith('user-1', 30);
    expect(mockDashboardRepository.extendSubscriptionPeriod).toHaveBeenCalledWith('user-2', 30);
  });
});
