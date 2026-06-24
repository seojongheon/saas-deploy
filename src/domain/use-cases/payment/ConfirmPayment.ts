import { Payment } from '../../entities/Payment';
import { PaymentRepository } from '../../repositories/PaymentRepository';

export interface ConfirmPaymentRequest {
  paymentKey: string;
  orderId: string;
  amount: number;
}

export class ConfirmPayment {
  constructor(private paymentRepository: PaymentRepository) {}

  async execute(request: ConfirmPaymentRequest): Promise<Payment> {
    if (request.amount <= 0) {
      throw new Error('유효하지 않은 결제 금액입니다.');
    }

    return await this.paymentRepository.confirmPayment(
      request.paymentKey,
      request.orderId,
      request.amount
    );
  }
}
