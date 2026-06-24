'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function BillingSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const authKey = searchParams.get('authKey');
  const customerKey = searchParams.get('customerKey');
  const plan = searchParams.get('plan') || 'PRO';
  const price = searchParams.get('price') || '8900';

  useEffect(() => {
    if (!authKey || !customerKey) {
      setStatus('error');
      setErrorMessage('잘못된 접근입니다. 빌링 인증 정보가 누락되었습니다.');
      return;
    }

    async function confirmBilling() {
      try {
        const response = await fetch('/api/payment/billing-confirm', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            authKey,
            customerKey,
            plan,
            price: Number(price),
          }),
        });

        const json = await response.json();

        if (response.ok && json.success) {
          setStatus('success');
          // 빌링키 발급 및 첫 결제 성공 시 영수증 페이지인 /payment/done으로 이동
          const orderId = json.data.orderId || `ORD-${Date.now()}`;
          const params = new URLSearchParams({
            plan,
            paymentMethod: 'card', // 빌링은 카드 결제만 수행
            price,
            orderId,
            date: new Date().toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            }),
          });
          router.replace(`/payment/done?${params.toString()}`);
        } else {
          setStatus('error');
          setErrorMessage(json.message || '정기 결제 승인 등록에 실패했습니다.');
        }
      } catch (error) {
        console.error('Billing confirm request error:', error);
        setStatus('error');
        setErrorMessage('정기 결제 등록 요청 중 서버와 통신하는 데 에러가 발생했습니다.');
      }
    }

    confirmBilling();
  }, [authKey, customerKey, plan, price, router]);

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-4 max-w-[560px] mx-auto text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        <h2 className="text-xl font-semibold">정기 구독 등록 처리 중입니다...</h2>
        <p className="text-secondary text-sm">카드 정보를 검증하고 첫 정기 결제를 안전하게 승인 요청하고 있습니다.</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex flex-col items-center justify-center p-8 max-w-[560px] mx-auto text-center space-y-6 bg-surface-container-lowest rounded-2xl shadow-md border border-outline-variant">
        <div className="rounded-full bg-red-100 p-4 flex items-center justify-center">
          <span className="text-[48px] text-red-500">⚠️</span>
        </div>
        <h1 className="font-headline-xl text-headline-xl text-on-surface">정기 결제 등록 실패</h1>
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

  return null;
}

export default function BillingSuccessPage() {
  return (
    <div className="bg-background min-h-screen flex items-center justify-center p-margin-mobile md:p-margin-desktop font-body-md text-on-background">
      <Suspense fallback={
        <div className="text-center">
          <p>로딩 중...</p>
        </div>
      }>
        <BillingSuccessContent />
      </Suspense>
    </div>
  );
}
