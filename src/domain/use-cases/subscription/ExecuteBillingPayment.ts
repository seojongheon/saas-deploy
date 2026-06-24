import { DashboardRepository } from '../../repositories/DashboardRepository';
import { PaymentRepository } from '../../repositories/PaymentRepository';
import { Payment } from '../../entities/Payment';

export class ExecuteBillingPayment {
  constructor(
    private dashboardRepository: DashboardRepository,
    private paymentRepository: PaymentRepository
  ) {}

  async execute(params: {
    userId: string;
    orderId: string;
    orderName: string;
  }): Promise<Payment> {
    const { userId, orderId, orderName } = params;

    if (!userId) {
      throw new Error('유저 ID가 유효하지 않습니다.');
    }

    // 1. 유저의 현재 구독 및 빌링 정보 가져오기
    const subscription = await this.dashboardRepository.getSubscription(userId);

    if (!subscription.billingKey || !subscription.customerKey) {
      throw new Error('등록된 빌링 정보(billingKey, customerKey)가 없어 정기 결제를 실행할 수 없습니다.');
    }

    const { billingKey, customerKey, plan, price } = subscription;

    // 2. 빌링키를 사용해 정기 결제 요청 실행
    try {
      const paymentResult = await this.paymentRepository.requestBillingPayment(
        billingKey,
        customerKey,
        Number(price),
        orderId,
        orderName
      );

      // 3. 결제 성공 시 구독 만료일 30일 연장
      await this.dashboardRepository.extendSubscriptionPeriod(userId, 30);

      // 4. 결제 성공 활동 로그 기록
      await this.dashboardRepository.logActivity(
        userId,
        'PAYMENT',
        `${plan} 구독 정기 결제 갱신 성공 (금액: ₩${Number(price).toLocaleString()}원, 30일 연장 완료)`,
        'SUCCESS'
      );

      return paymentResult;
    } catch (paymentError: any) {
      // 결제 실패 활동 로그 기록
      await this.dashboardRepository.logActivity(
        userId,
        'PAYMENT',
        `${plan} 구독 정기 결제 갱신 실패: ${paymentError.message || '결제 오류'}`,
        'FAILED'
      );
      throw paymentError;
    }
  }
}
