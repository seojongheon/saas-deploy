import { Payment } from '../entities/Payment';

export interface PaymentRepository {
  confirmPayment(paymentKey: string, orderId: string, amount: number): Promise<Payment>;
  issueBillingKey(authKey: string, customerKey: string): Promise<{ billingKey: string; customerKey: string; authenticatedAt: string; card?: any }>;
  requestBillingPayment(billingKey: string, customerKey: string, amount: number, orderId: string, orderName: string): Promise<Payment>;
}
