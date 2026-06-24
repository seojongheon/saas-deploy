'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { TopNavBar } from '@/src/presentation/components/common/TopNavBar';
import { Footer } from '@/src/presentation/components/common/Footer';
import { createClient } from '@/src/data/api/supabase/client';
import { User } from '@supabase/supabase-js';

function PaymentDoneContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawPlan = searchParams.get('plan');
  const rawPrice = searchParams.get('price');
  const rawOrderId = searchParams.get('orderId');

  const [user, setUser] = useState<User | null>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  useEffect(() => {
    // 필수 결제 완료 정보가 하나라도 누락되면 대시보드로 즉시 리다이렉트
    if (!rawPlan || !rawPrice || !rawOrderId) {
      setIsValid(false);
      router.replace('/dashboard');
      return;
    }
    setIsValid(true);

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
      }
    });
  }, [rawPlan, rawPrice, rawOrderId, router]);

  if (isValid === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background font-body-md text-secondary">
        결제 완료 정보를 검증하고 있습니다...
      </div>
    );
  }

  if (isValid === false) {
    return null;
  }

  const planParam = rawPlan || 'PRO';
  const paymentMethodParam = searchParams.get('paymentMethod') || 'card';
  const priceParam = rawPrice || '8900';
  const orderIdParam = rawOrderId || '';
  const dateParam = searchParams.get('date') || new Date().toLocaleDateString('ko-KR');

  const getPlanName = (p: string) => {
    switch (p.toUpperCase()) {
      case 'FREE':
        return 'CloudNote Free 플랜';
      case 'PRO':
        return 'CloudNote Pro 플랜';
      case 'ENTERPRISE':
        return 'CloudNote Enterprise 플랜';
      default:
        return 'CloudNote 구독 플랜';
    }
  };

  const getPaymentMethodLabel = (m: string) => {
    switch (m.toLowerCase()) {
      case 'card':
        return '신용카드';
      case 'kakao':
        return '카카오페이';
      case 'naver':
        return '네이버페이';
      case 'toss':
        return '토스페이';
      default:
        return '결제 수단';
    }
  };

  const formattedPrice = parseInt(priceParam, 10).toLocaleString();
  const nextPaymentDate = new Date();
  nextPaymentDate.setDate(nextPaymentDate.getDate() + 30);
  const formattedNextPaymentDate = nextPaymentDate.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen flex flex-col bg-background font-body-md text-on-background">
      <TopNavBar user={user} />

      <div className="flex-grow flex items-center justify-center p-margin-mobile md:p-margin-desktop">
        {/* Main Card Container */}
        <main className="bg-surface-container-lowest rounded-2xl shadow-[0_4px_12px_rgba(15,23,42,0.04)] w-full max-w-[560px] p-8 md:p-12 flex flex-col items-center text-center relative overflow-hidden border border-outline-variant">
          {/* Success Icon */}
          <div className="mb-6 rounded-full bg-primary-container p-4 flex items-center justify-center">
            <span className="material-symbols-outlined text-[48px] text-primary icon-fill">
              check_circle
            </span>
          </div>

          {/* Headers */}
          <h1 className="font-headline-xl text-headline-xl text-on-surface mb-2">결제가 완료되었습니다!</h1>
          <p className="font-body-lg text-body-lg text-secondary mb-8">
            {getPlanName(planParam)}이 활성화되었습니다.
          </p>

          {/* Details Box */}
          <div className="bg-surface rounded-xl p-6 w-full text-left space-y-4 mb-8 border border-surface-variant">
            <dl className="space-y-4">
              <div className="flex justify-between items-center">
                <dt className="font-label-sm text-label-sm text-secondary">주문 번호</dt>
                <dd className="font-label-md text-label-md text-on-surface">{orderIdParam}</dd>
              </div>
              <div className="flex justify-between items-center">
                <dt className="font-label-sm text-label-sm text-secondary">결제 금액</dt>
                <dd className="font-label-md text-label-md text-on-surface">₩{formattedPrice} / 월</dd>
              </div>
              <div className="flex justify-between items-center">
                <dt className="font-label-sm text-label-sm text-secondary">결제 수단</dt>
                <dd className="font-label-md text-label-md text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-secondary">credit_card</span>
                  {getPaymentMethodLabel(paymentMethodParam)}
                </dd>
              </div>
              <div className="flex justify-between items-center">
                <dt className="font-label-sm text-label-sm text-secondary">결제 일자</dt>
                <dd className="font-label-md text-label-md text-on-surface">{dateParam}</dd>
              </div>
              {planParam.toUpperCase() !== 'FREE' && (
                <div className="pt-4 mt-4 border-t border-outline-variant flex justify-between items-center">
                  <dt className="font-label-sm text-label-sm text-secondary">다음 결제 예정일</dt>
                  <dd className="font-label-md text-label-md text-on-surface">{formattedNextPaymentDate}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Action Buttons */}
          <div className="w-full space-y-3">
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full bg-primary text-on-primary rounded-lg py-3 px-6 font-label-md text-label-md hover:bg-surface-tint transition-colors active:scale-95 duration-200 font-bold"
            >
              대시보드로 이동
            </button>
            <button
              onClick={() => {
                alert('영수증 다운로드 기능은 데모 모드에서는 준비 중입니다.');
              }}
              className="w-full bg-transparent border border-outline-variant text-on-surface rounded-lg py-3 px-6 font-label-md text-label-md hover:bg-surface-container-low transition-colors active:scale-95 duration-200"
            >
              영수증 다운로드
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
      </div>

      <Footer />
    </div>
  );
}

export default function PaymentDonePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background font-body-md text-secondary">
        결제 완료 정보를 불러오는 중...
      </div>
    }>
      <PaymentDoneContent />
    </Suspense>
  );
}
