import { DashboardRepository } from '../../repositories/DashboardRepository';
import { PaymentRepository } from '../../repositories/PaymentRepository';
import { ExecuteBillingPayment } from './ExecuteBillingPayment';

export interface BatchBillingPaymentsResult {
  success: boolean;
  totalCount: number;
  successCount: number;
  failureCount: number;
  results: Array<{
    userId: string;
    success: boolean;
    orderId?: string;
    error?: string;
  }>;
}

export class BatchBillingPayments {
  constructor(
    private dashboardRepository: DashboardRepository,
    private paymentRepository: PaymentRepository
  ) {}

  async execute(): Promise<BatchBillingPaymentsResult> {
    // 1. 오늘 결제 대상인 구독 리스트 조회
    const subscriptions = await this.dashboardRepository.getSubscriptionsDueToday();

    const executeBillingPayment = new ExecuteBillingPayment(
      this.dashboardRepository,
      this.paymentRepository
    );

    const results: BatchBillingPaymentsResult['results'] = [];
    let successCount = 0;
    let failureCount = 0;

    for (const sub of subscriptions) {
      try {
        const orderId = `ORD-CRON-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(
          100000 + Math.random() * 900000
        )}`;
        const orderName = `CloudNote ${sub.plan} 정기구독 갱신 요금`;

        await executeBillingPayment.execute({
          userId: sub.userId,
          orderId,
          orderName,
        });

        results.push({
          userId: sub.userId,
          success: true,
          orderId,
        });
        successCount++;
      } catch (err: any) {
        results.push({
          userId: sub.userId,
          success: false,
          error: err.message || '결제 승인 오류',
        });
        failureCount++;
      }
    }

    return {
      success: failureCount === 0,
      totalCount: subscriptions.length,
      successCount,
      failureCount,
      results,
    };
  }
}
