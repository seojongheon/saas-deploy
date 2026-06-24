import { Payment } from '@/src/domain/entities/Payment';
import { TossPaymentResponseDto } from '../dto/TossPaymentDto';

export class PaymentMapper {
  static toEntity(dto: TossPaymentResponseDto): Payment {
    return {
      paymentKey: dto.paymentKey,
      orderId: dto.orderId,
      amount: dto.totalAmount ?? dto.amount,
      status: dto.status,
      approvedAt: new Date(dto.approvedAt),
    };
  }
}
