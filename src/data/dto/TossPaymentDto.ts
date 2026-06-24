export interface TossPaymentConfirmRequestDto {
  paymentKey: string;
  orderId: string;
  amount: number;
}

export interface TossPaymentResponseDto {
  paymentKey: string;
  orderId: string;
  amount: number;
  totalAmount?: number;
  status: string;
  approvedAt: string;
}

export interface TossBillingKeyResponseDto {
  mId: string;
  customerKey: string;
  billingKey: string;
  authenticatedAt: string;
  card?: {
    issuerCode: string;
    acquirerCode: string;
    number: string;
    cardType: string;
    ownerType: string;
  };
}
