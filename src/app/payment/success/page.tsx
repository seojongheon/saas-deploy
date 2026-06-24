'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

interface PaymentData {
  paymentKey: string;
  orderId: string;
  amount: number;
  status: string;
  approvedAt: string;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const paymentKey = searchParams.get('paymentKey');
  const orderId = searchParams.get('orderId');
  const amount = searchParams.get('amount');

  useEffect(() => {
    if (!paymentKey || !orderId || !amount) {
      setStatus('error');
      setErrorMessage('잘못된 접근입니다. 필수 결제 정보가 누락되었습니다.');
      return;
    }

    async function confirmPayment() {
      try {
        const response = await fetch('/api/payment/confirm', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paymentKey,
            orderId,
            amount: Number(amount),
          }),
        });

        const json = await response.json();

        if (response.ok && json.success) {
          setPaymentData(json.data);
          setStatus('success');
        } else {
          setStatus('error');
          setErrorMessage(json.message || '결제 승인 처리에 실패했습니다.');
        }
      } catch (error) {
        console.error('Payment confirm request error:', error);
        setStatus('error');
        setErrorMessage('결제 승인 요청 중 서버 통신 에러가 발생했습니다.');
      }
    }

    confirmPayment();
  }, [paymentKey, orderId, amount]);

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        <h2 className="text-xl font-semibold">결제 승인 처리 중입니다...</h2>
        <p className="text-secondary text-sm">잠시만 기다려 주세요. 결제를 안전하게 처리하고 있습니다.</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex flex-col items-center justify-center p-8 max-w-[560px] mx-auto text-center space-y-6">
        <div className="rounded-full bg-red-100 p-4 flex items-center justify-center">
          <span className="text-[48px] text-red-500">⚠️</span>
        </div>
        <h1 className="font-headline-xl text-headline-xl text-on-surface">결제 승인 실패</h1>
        <p className="font-body-lg text-body-lg text-secondary">{errorMessage}</p>
        <button
          onClick={() => router.push('/payment')}
          className="w-full bg-primary text-on-primary rounded-lg py-3 px-6 font-label-md text-label-md hover:bg-surface-tint transition-colors active:scale-95 duration-200"
        >
          결제 페이지로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <main className="bg-surface-container-lowest rounded-2xl shadow-md w-full max-w-[560px] p-8 md:p-12 flex flex-col items-center text-center relative overflow-hidden">
      {/* Success Icon */}
      <div className="mb-6 rounded-full bg-primary-container p-4 flex items-center justify-center">
        <span className="text-[48px] text-primary">✓</span>
      </div>

      {/* Headers */}
      <h1 className="font-headline-xl text-headline-xl text-on-surface mb-2">결제가 완료되었습니다!</h1>
      <p className="font-body-lg text-body-lg text-secondary mb-8">CloudNote Pro 플랜이 활성화되었습니다.</p>

      {/* Details Box */}
      {paymentData && (
        <div className="bg-surface rounded-xl p-6 w-full text-left space-y-4 mb-8 border border-surface-variant">
          <dl className="space-y-4">
            <div className="flex justify-between items-center">
              <dt className="font-label-sm text-label-sm text-secondary">주문 번호</dt>
              <dd className="font-label-md text-label-md text-on-surface">{paymentData.orderId}</dd>
            </div>
            <div className="flex justify-between items-center">
              <dt className="font-label-sm text-label-sm text-secondary">결제 금액</dt>
              <dd className="font-label-md text-label-md text-on-surface">
                ₩{(paymentData.amount ?? 0).toLocaleString()}
              </dd>
            </div>
            <div className="flex justify-between items-center">
              <dt className="font-label-sm text-label-sm text-secondary">결제 상태</dt>
              <dd className="font-label-md text-label-md text-on-surface">{paymentData.status}</dd>
            </div>
            <div className="flex justify-between items-center">
              <dt className="font-label-sm text-label-sm text-secondary">승인 일시</dt>
              <dd className="font-label-md text-label-md text-on-surface">
                {new Date(paymentData.approvedAt).toLocaleString('ko-KR')}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {/* Action Buttons */}
      <div className="w-full space-y-3">
        <button
          onClick={() => router.push('/dashboard')}
          className="w-full bg-primary text-on-primary rounded-lg py-3 px-6 font-label-md text-label-md hover:bg-surface-tint transition-colors active:scale-95 duration-200"
        >
          대시보드로 이동
        </button>
      </div>

      {/* Footer Info */}
      <div className="mt-8 pt-6 border-t border-surface-variant w-full text-center space-y-1">
        <p className="font-label-sm text-label-sm text-secondary">
          상세 결제 내역 및 영수증이 이메일로 전송되었습니다.
        </p>
        <p className="font-label-sm text-label-sm text-secondary">
          문제가 발생했나요? <a className="text-primary hover:underline" href="#">고객지원팀</a>에 문의해주세요.
        </p>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="bg-background min-h-screen flex items-center justify-center p-margin-mobile md:p-margin-desktop font-body-md text-on-background">
      <Suspense fallback={
        <div className="text-center">
          <p>로딩 중...</p>
        </div>
      }>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
