import { Payment } from '@/src/domain/entities/Payment';
import { PaymentRepository } from '@/src/domain/repositories/PaymentRepository';
import { TossPaymentResponseDto, TossBillingKeyResponseDto } from '../dto/TossPaymentDto';
import { PaymentMapper } from '../mappers/PaymentMapper';

export class PaymentRepositoryImpl implements PaymentRepository {
  private secretKey: string;

  constructor() {
    // TOSS_PAYMENTS_SECRET_KEY 또는 TOSS_SECRET_KEY가 설정되어 있지 않으면 토스페이먼츠 공식 테스트용 시크릿 키를 사용합니다.
    this.secretKey = process.env.TOSS_PAYMENTS_SECRET_KEY || process.env.TOSS_SECRET_KEY || 'test_sk_zXLkKEypNArWmo50nX3lmeaxYG5R';
  }

  async confirmPayment(paymentKey: string, orderId: string, amount: number): Promise<Payment> {
    const basicToken = Buffer.from(`${this.secretKey}:`).toString('base64');

    const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${basicToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        paymentKey,
        orderId,
        amount,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: '결제 승인 중 오류가 발생했습니다.' }));
      throw new Error(errorData.message || '결제 승인에 실패했습니다.');
    }

    const data: TossPaymentResponseDto = await response.json();
    return PaymentMapper.toEntity(data);
  }

  async issueBillingKey(authKey: string, customerKey: string): Promise<{ billingKey: string; customerKey: string; authenticatedAt: string; card?: any }> {
    const basicToken = Buffer.from(`${this.secretKey}:`).toString('base64');

    const response = await fetch(`https://api.tosspayments.com/v1/billing/authorizations/${authKey}`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${basicToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customerKey,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: '빌링키 발급 중 오류가 발생했습니다.' }));
      throw new Error(errorData.message || '빌링키 발급에 실패했습니다.');
    }

    const data: TossBillingKeyResponseDto = await response.json();
    return {
      billingKey: data.billingKey,
      customerKey: data.customerKey,
      authenticatedAt: data.authenticatedAt,
      card: data.card,
    };
  }

  async requestBillingPayment(billingKey: string, customerKey: string, amount: number, orderId: string, orderName: string): Promise<Payment> {
    const basicToken = Buffer.from(`${this.secretKey}:`).toString('base64');

    const response = await fetch(`https://api.tosspayments.com/v1/billing/${billingKey}`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${basicToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customerKey,
        amount,
        orderId,
        orderName,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: '정기 결제 승인 중 오류가 발생했습니다.' }));
      throw new Error(errorData.message || '정기 결제 승인에 실패했습니다.');
    }

    const data: TossPaymentResponseDto = await response.json();
    return PaymentMapper.toEntity(data);
  }
}
