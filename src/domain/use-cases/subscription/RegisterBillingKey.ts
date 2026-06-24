import { DashboardRepository } from '../../repositories/DashboardRepository';
import { PaymentRepository } from '../../repositories/PaymentRepository';
import { Payment } from '../../entities/Payment';

export class RegisterBillingKey {
  constructor(
    private dashboardRepository: DashboardRepository,
    private paymentRepository: PaymentRepository
  ) {}

  async execute(params: {
    userId: string;
    authKey: string;
    customerKey: string;
    plan: 'PRO' | 'ENTERPRISE';
    price: number;
    orderId: string;
    orderName: string;
  }): Promise<Payment> {
    const { userId, authKey, customerKey, plan, price, orderId, orderName } = params;

    if (!userId) {
      throw new Error('유저 ID가 유효하지 않습니다.');
    }
    if (!authKey) {
      throw new Error('인증 키(authKey)가 유효하지 않습니다.');
    }
    if (!customerKey) {
      throw new Error('고객 식별 키(customerKey)가 유효하지 않습니다.');
    }

    // 1. 토스페이먼츠로부터 빌링키 발급 받기
    const billingKeyResult = await this.paymentRepository.issueBillingKey(authKey, customerKey);
    const { billingKey } = billingKeyResult;

    if (!billingKey) {
      throw new Error('빌링키를 발급받지 못했습니다.');
    }

    // 2. 데이터베이스에 빌링 정보(billingKey, customerKey) 저장 및 구독 플랜 선 변경
    await this.dashboardRepository.registerBillingInfo(userId, billingKey, customerKey, plan, price);

    // 3. 발급받은 빌링키로 최초 결제 진행
    try {
      const paymentResult = await this.paymentRepository.requestBillingPayment(
        billingKey,
        customerKey,
        price,
        orderId,
        orderName
      );

      // 4. 결제 성공에 따른 활동 로그 기록
      await this.dashboardRepository.logActivity(
        userId,
        'PAYMENT',
        `${plan} 구독 정기 결제 최초 등록 완료 (금액: ₩${price.toLocaleString()}원)`,
        'SUCCESS'
      );

      return paymentResult;
    } catch (paymentError: any) {
      // 결제 실패 시 활동 로그에 실패 내역을 남김
      await this.dashboardRepository.logActivity(
        userId,
        'PAYMENT',
        `${plan} 구독 최초 결제 실패: ${paymentError.message || '결제 오류'}`,
        'FAILED'
      );
      throw paymentError;
    }
  }
}
