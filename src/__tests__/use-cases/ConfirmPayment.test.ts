import { describe, it, expect, vi } from 'vitest';
import { PaymentRepository } from '@/src/domain/repositories/PaymentRepository';
import { ConfirmPayment } from '@/src/domain/use-cases/payment/ConfirmPayment';
import { Payment } from '@/src/domain/entities/Payment';

describe('ConfirmPayment Use Case', () => {
  it('should confirm payment and return Payment entity', async () => {
    const mockPayment: Payment = {
      paymentKey: 'mock-key-123',
      orderId: 'order-123',
      amount: 8900,
      status: 'DONE',
      approvedAt: new Date(),
    };

    const mockPaymentRepository: PaymentRepository = {
      confirmPayment: vi.fn().mockResolvedValue(mockPayment),
    };

    const useCase = new ConfirmPayment(mockPaymentRepository);
    const result = await useCase.execute({
      paymentKey: 'mock-key-123',
      orderId: 'order-123',
      amount: 8900,
    });

    expect(result.paymentKey).toBe('mock-key-123');
    expect(result.status).toBe('DONE');
    expect(mockPaymentRepository.confirmPayment).toHaveBeenCalledWith('mock-key-123', 'order-123', 8900);
  });

  it('should throw an error if amount is less than or equal to 0', async () => {
    const mockPaymentRepository: PaymentRepository = {
      confirmPayment: vi.fn(),
    };

    const useCase = new ConfirmPayment(mockPaymentRepository);

    await expect(
      useCase.execute({
        paymentKey: 'mock-key-123',
        orderId: 'order-123',
        amount: 0,
      })
    ).rejects.toThrow('유효하지 않은 결제 금액입니다.');
  });
});
