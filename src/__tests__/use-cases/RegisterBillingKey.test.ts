import { describe, it, expect, vi } from 'vitest';
import { DashboardRepository } from '@/src/domain/repositories/DashboardRepository';
import { PaymentRepository } from '@/src/domain/repositories/PaymentRepository';
import { RegisterBillingKey } from '@/src/domain/use-cases/subscription/RegisterBillingKey';
import { Payment } from '@/src/domain/entities/Payment';

describe('RegisterBillingKey Use Case', () => {
  it('should register a billing key and execute first payment successfully', async () => {
    const mockPaymentResult: Payment = {
      paymentKey: 'pay-billing-123',
      orderId: 'ORD-123',
      amount: 8900,
      status: 'DONE',
      approvedAt: new Date().toISOString(),
    };

    const mockDashboardRepository: DashboardRepository = {
      getSubscription: vi.fn(),
      getUsageStats: vi.fn(),
      getActivityLogs: vi.fn(),
      changeSubscription: vi.fn(),
      logActivity: vi.fn().mockResolvedValue(undefined),
      registerBillingInfo: vi.fn().mockResolvedValue(undefined),
      getActiveSubscriptionsForBilling: vi.fn(),
      extendSubscriptionPeriod: vi.fn(),
    };

    const mockPaymentRepository: PaymentRepository = {
      confirmPayment: vi.fn(),
      issueBillingKey: vi.fn().mockResolvedValue({
        billingKey: 'blnk_test123',
        customerKey: 'cust_123',
        authenticatedAt: new Date().toISOString(),
      }),
      requestBillingPayment: vi.fn().mockResolvedValue(mockPaymentResult),
    };

    const useCase = new RegisterBillingKey(mockDashboardRepository, mockPaymentRepository);

    const result = await useCase.execute({
      userId: 'user-123',
      authKey: 'auth_key_123',
      customerKey: 'cust_123',
      plan: 'PRO',
      price: 8900,
      orderId: 'ORD-123',
      orderName: 'Pro 구독 정기결제',
    });

    expect(result.status).toBe('DONE');
    expect(result.amount).toBe(8900);
    expect(mockPaymentRepository.issueBillingKey).toHaveBeenCalledWith('auth_key_123', 'cust_123');
    expect(mockDashboardRepository.registerBillingInfo).toHaveBeenCalledWith(
      'user-123',
      'blnk_test123',
      'cust_123',
      'PRO',
      8900
    );
    expect(mockPaymentRepository.requestBillingPayment).toHaveBeenCalledWith(
      'blnk_test123',
      'cust_123',
      8900,
      'ORD-123',
      'Pro 구독 정기결제'
    );
    expect(mockDashboardRepository.logActivity).toHaveBeenCalledWith(
      'user-123',
      'PAYMENT',
      expect.stringContaining('PRO 구독 정기 결제 최초 등록 완료'),
      'SUCCESS'
    );
  });

  it('should throw an error if authKey or customerKey or userId is missing', async () => {
    const mockDashboardRepository: DashboardRepository = {
      getSubscription: vi.fn(),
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

    const useCase = new RegisterBillingKey(mockDashboardRepository, mockPaymentRepository);

    await expect(
      useCase.execute({
        userId: '',
        authKey: 'auth_123',
        customerKey: 'cust_123',
        plan: 'PRO',
        price: 8900,
        orderId: 'ORD-123',
        orderName: 'Pro 구독',
      })
    ).rejects.toThrow('유저 ID가 유효하지 않습니다.');
  });
});
