import { describe, it, expect, vi } from 'vitest';
import { DashboardRepository } from '@/src/domain/repositories/DashboardRepository';
import { PaymentRepository } from '@/src/domain/repositories/PaymentRepository';
import { ExecuteBillingPayment } from '@/src/domain/use-cases/subscription/ExecuteBillingPayment';
import { Payment } from '@/src/domain/entities/Payment';
import { Subscription } from '@/src/domain/entities/Dashboard';

describe('ExecuteBillingPayment Use Case', () => {
  it('should request a billing payment and extend the subscription by 30 days', async () => {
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
      billingKey: 'blnk_test123',
      customerKey: 'cust_123',
    };

    const mockPaymentResult: Payment = {
      paymentKey: 'pay-renew-123',
      orderId: 'ORD-CRON-123',
      amount: 8900,
      status: 'DONE',
      approvedAt: new Date().toISOString(),
    };

    const mockDashboardRepository: DashboardRepository = {
      getSubscription: vi.fn().mockResolvedValue(mockSubscription),
      getUsageStats: vi.fn(),
      getActivityLogs: vi.fn(),
      changeSubscription: vi.fn(),
      logActivity: vi.fn().mockResolvedValue(undefined),
      registerBillingInfo: vi.fn(),
      getActiveSubscriptionsForBilling: vi.fn(),
      extendSubscriptionPeriod: vi.fn().mockResolvedValue(undefined),
    };

    const mockPaymentRepository: PaymentRepository = {
      confirmPayment: vi.fn(),
      issueBillingKey: vi.fn(),
      requestBillingPayment: vi.fn().mockResolvedValue(mockPaymentResult),
    };

    const useCase = new ExecuteBillingPayment(mockDashboardRepository, mockPaymentRepository);

    const result = await useCase.execute({
      userId: 'user-123',
      orderId: 'ORD-CRON-123',
      orderName: 'PRO 구독 정기 갱신',
    });

    expect(result.status).toBe('DONE');
    expect(result.amount).toBe(8900);
    expect(mockDashboardRepository.getSubscription).toHaveBeenCalledWith('user-123');
    expect(mockPaymentRepository.requestBillingPayment).toHaveBeenCalledWith(
      'blnk_test123',
      'cust_123',
      8900,
      'ORD-CRON-123',
      'PRO 구독 정기 갱신'
    );
    expect(mockDashboardRepository.extendSubscriptionPeriod).toHaveBeenCalledWith('user-123', 30);
    expect(mockDashboardRepository.logActivity).toHaveBeenCalledWith(
      'user-123',
      'PAYMENT',
      expect.stringContaining('PRO 구독 정기 결제 갱신 성공'),
      'SUCCESS'
    );
  });

  it('should throw an error if user subscription does not have billing details', async () => {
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
      billingKey: undefined, // 빌링키 없음
      customerKey: undefined,
    };

    const mockDashboardRepository: DashboardRepository = {
      getSubscription: vi.fn().mockResolvedValue(mockSubscription),
      getUsageStats: vi.fn(),
      getActivityLogs: vi.fn(),
      changeSubscription: vi.fn(),
      logActivity: vi.fn(),
      registerBillingInfo: vi.fn(),
      getActiveSubscriptionsForBilling: vi.fn(),
      extendSubscriptionPeriod: vi.fn(),
    };

    const mockPaymentRepository: PaymentRepository = {
      confirmPayment: vi.fn(),
      issueBillingKey: vi.fn(),
      requestBillingPayment: vi.fn(),
    };

    const useCase = new ExecuteBillingPayment(mockDashboardRepository, mockPaymentRepository);

    await expect(
      useCase.execute({
        userId: 'user-123',
        orderId: 'ORD-CRON-123',
        orderName: 'PRO 구독',
      })
    ).rejects.toThrow('등록된 빌링 정보(billingKey, customerKey)가 없어 정기 결제를 실행할 수 없습니다.');
  });
});
