export interface Payment {
  paymentKey: string;
  orderId: string;
  amount: number;
  status: string;
  approvedAt: Date;
}
