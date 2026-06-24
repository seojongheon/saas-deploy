import { useEffect, useState } from 'react';
import { loadTossPayments, TossPaymentsWidgets, ANONYMOUS } from '@tosspayments/tosspayments-sdk';

const TOSS_CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || 'test_ck_D5GePWvyJnrK0W0k6q8gLzN97Eoq';

export type DirectPaymentMethod = 'CARD' | 'KAKAOPAY' | 'NAVERPAY' | 'TOSSPAY' | 'VIRTUAL_ACCOUNT';

export function usePaymentWidget(customerKey: string, options?: { isWidgetMode?: boolean }) {
  const [widgets, setWidgets] = useState<TossPaymentsWidgets | null>(null);
  const isWidgetMode = options?.isWidgetMode ?? false;

  useEffect(() => {
    if (!isWidgetMode) return;

    async function initWidget() {
      try {
        const tossPayments = await loadTossPayments(TOSS_CLIENT_KEY);
        const widgetInstance = tossPayments.widgets({
          customerKey: customerKey === 'ANONYMOUS' ? ANONYMOUS : (customerKey || ANONYMOUS),
        });
        setWidgets(widgetInstance);
      } catch (error) {
        console.error('Failed to initialize Toss Payments Widget:', error);
      }
    }

    if (typeof window !== 'undefined') {
      initWidget();
    }
  }, [customerKey, isWidgetMode]);

  const renderWidgets = async (amount: number, methodsSelector: string, agreementSelector: string) => {
    if (!widgets) return;

    await widgets.setAmount({
      currency: 'KRW',
      value: amount,
    });

    await Promise.all([
      widgets.renderPaymentMethods({
        selector: methodsSelector,
        variantKey: 'DEFAULT',
      }),
      widgets.renderAgreement({
        selector: agreementSelector,
        variantKey: 'AGREEMENT',
      }),
    ]);
  };

  const updateAmount = async (amount: number) => {
    if (!widgets) return;
    await widgets.setAmount({
      currency: 'KRW',
      value: amount,
    });
  };

  const requestPayment = async (orderId: string, orderName: string, successUrl: string, failUrl: string) => {
    if (!widgets) {
      throw new Error('결제 위젯이 아직 준비되지 않았습니다.');
    }

    await widgets.requestPayment({
      orderId,
      orderName,
      successUrl,
      failUrl,
    });
  };

  // 일반 결제창 직접 호출 (위젯 없이 직접 수단 매핑하여 결제창 노출)
  const requestDirectPayment = async (
    method: DirectPaymentMethod,
    amount: number,
    orderId: string,
    orderName: string,
    successUrl: string,
    failUrl: string
  ) => {
    try {
      const tossPayments = await loadTossPayments(TOSS_CLIENT_KEY);
      const payment = tossPayments.payment({ customerKey: customerKey === 'ANONYMOUS' ? ANONYMOUS : (customerKey || ANONYMOUS) });
      
      const requestPayload: any = {
        method,
        amount: {
          currency: 'KRW',
          value: amount,
        },
        orderId,
        orderName,
        successUrl,
        failUrl,
      };

      // 무통장 입금(가상계좌) 시 가상계좌 발급 만료기한 등 필수 옵션이 요구될 수 있어 최소화된 설정 제공
      if (method === 'VIRTUAL_ACCOUNT') {
        requestPayload.virtualAccount = {
          validHours: 24,
          cashReceipt: {
            type: '소득공제',
          },
        };
      }

      await payment.requestPayment(requestPayload);
    } catch (error) {
      console.error('Toss Payments Direct Payment Error:', error);
      throw error;
    }
  };

  // 정기결제 빌링인증창 호출
  const requestBillingAuth = async (
    successUrl: string,
    failUrl: string,
    customerEmail?: string,
    customerName?: string
  ) => {
    try {
      const tossPayments = await loadTossPayments(TOSS_CLIENT_KEY);
      const payment = tossPayments.payment({
        customerKey: customerKey === 'ANONYMOUS' ? ANONYMOUS : (customerKey || ANONYMOUS)
      });

      await payment.requestBillingAuth({
        method: 'CARD', // 정기결제(빌링)는 카드 결제만 지원합니다.
        successUrl,
        failUrl,
        customerEmail,
        customerName,
      });
    } catch (error) {
      console.error('Toss Payments Billing Auth Error:', error);
      throw error;
    }
  };

  return {
    widgets,
    renderWidgets,
    updateAmount,
    requestPayment,
    requestDirectPayment,
    requestBillingAuth,
  };
}
