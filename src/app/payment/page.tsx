'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSubscription, PaymentMethodType } from '@/src/presentation/hooks/useSubscription';
import { usePaymentWidget } from '@/src/presentation/hooks/usePaymentWidget';
import { TopNavBar } from '@/src/presentation/components/common/TopNavBar';
import { Footer } from '@/src/presentation/components/common/Footer';
import { createClient } from '@/src/data/api/supabase/client';
import { User } from '@supabase/supabase-js';

export default function PaymentPage() {
  const router = useRouter();
  const {
    plan,
    setPlan,
    paymentMethod,
    setPaymentMethod,
    paymentStatus,
    setPaymentStatus,
    loading: submitLoading,
    error: submitError,
    getPlanPrice,
    getPlanName,
    submitSubscription,
    logPaymentActivity,
  } = useSubscription();

  const [user, setUser] = useState<User | null>(null);
  const [internalError, setInternalError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const customerKey = user?.id || 'ANONYMOUS';
  const { requestBillingAuth } = usePaymentWidget(customerKey);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) {
        setInternalError('로그인이 필요합니다. 로그인 페이지로 이동합니다.');
        setTimeout(() => {
          router.push('/auth');
        }, 1500);
      } else {
        setUser(data.user);
      }
    });
  }, [router]);

  const handleCheckout = async () => {
    setInternalError(null);
    setStatusMessage(null);

    // 1. FREE 플랜 처리 (즉시 승인)
    if (plan === 'FREE') {
      try {
        const result = await submitSubscription('FREE');
        if (result) {
          const orderId = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(
            100000 + Math.random() * 900000
          )}`;
          const params = new URLSearchParams({
            plan: 'FREE',
            paymentMethod: 'none',
            price: '0',
            orderId,
            date: new Date().toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            }),
          });
          router.push(`/payment/done?${params.toString()}`);
        }
      } catch (err: any) {
        setInternalError(err.message || '무료 플랜 처리 중 오류가 발생했습니다.');
      }
      return;
    }

    // 2. 유료 플랜 정기 결제 카드 인증창 호출 (빌링)
    try {
      setPaymentStatus('PENDING');
      setStatusMessage('정기 결제를 위한 카드 인증창을 호출하고 있습니다...');

      const price = getPlanPrice(plan);
      // 인증 성공 시 /payment/billing/success 로 이동
      const successUrl = `${window.location.origin}/payment/billing/success?plan=${plan}&price=${price}`;
      const failUrl = `${window.location.origin}/payment/billing/fail?plan=${plan}`;

      await requestBillingAuth(
        successUrl,
        failUrl,
        user?.email || undefined,
        user?.user_metadata?.name || undefined
      );
    } catch (err: any) {
      setPaymentStatus('FAILED');
      setInternalError(err.message || '카드 인증 요청 중 에러가 발생했습니다.');
    }
  };

  const activeError = internalError || submitError;
  const isLoading = submitLoading || paymentStatus === 'PENDING';

  return (
    <div className="min-h-screen flex flex-col bg-background font-body-md text-body-md">
      <TopNavBar user={user} />

      {/* Main Content */}
      <main className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 md:py-20 flex flex-col gap-12">
        {/* Header */}
        <header className="text-center max-w-2xl mx-auto flex flex-col gap-4">
          <h1 className="font-headline-xl-mobile md:font-headline-xl text-headline-xl-mobile md:text-headline-xl text-on-surface">
            구독 플랜 선택
          </h1>
          <p className="font-body-lg text-body-lg text-secondary">
            팀과 개인의 생산성을 극대화하는 완벽한 도구입니다. 언제든 자유롭게 취소할 수 있습니다.
          </p>
        </header>

        {statusMessage && (
          <div className="bg-primary-container text-on-primary-container p-4 rounded-lg text-center font-label-md text-label-md max-w-2xl mx-auto w-full animate-pulse">
            {statusMessage}
          </div>
        )}

        {activeError && (
          <div className="bg-error-container text-on-error-container p-4 rounded-lg text-center font-label-md text-label-md max-w-2xl mx-auto w-full">
            {activeError}
          </div>
        )}

        {/* Bento Grid Layout for Pricing */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-stretch">
          {/* Free Plan */}
          <label className="relative cursor-pointer group">
            <input
              className="sr-only"
              name="plan"
              type="radio"
              checked={plan === 'FREE'}
              onChange={() => setPlan('FREE')}
            />
            <div
              className={`h-full rounded-[24px] p-6 transition-all flex flex-col shadow-[0_4px_12px_rgba(15,23,42,0.04)] border ${
                plan === 'FREE'
                  ? 'border-2 border-primary bg-surface-bright'
                  : 'border-outline-variant bg-surface-container-lowest hover:border-primary'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <h2 className="font-headline-md text-headline-md text-on-surface">Free</h2>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    plan === 'FREE' ? 'border-primary bg-primary' : 'border-outline-variant'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[12px] text-on-primary transition-opacity ${
                      plan === 'FREE' ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    check
                  </span>
                </div>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mb-6 flex-grow">
                개인 노트를 작성하고 기본적인 기능을 체험해보세요.
              </p>
              <div className="mb-6">
                <span className="font-headline-lg text-headline-lg text-on-surface">₩0</span>
                <span className="font-label-md text-label-md text-secondary">/월</span>
              </div>
              <ul className="flex flex-col gap-3 font-label-md text-label-md text-on-surface-variant">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> 최대 100개 메모
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> 기본 텍스트 포맷팅
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> 1개 기기 동기화
                </li>
              </ul>
            </div>
          </label>

          {/* Pro Plan (Recommended) */}
          <label className="relative cursor-pointer group">
            <input
              className="sr-only"
              name="plan"
              type="radio"
              checked={plan === 'PRO'}
              onChange={() => setPlan('PRO')}
            />
            {/* Highlight Badge */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-on-primary font-label-sm text-label-sm px-3 py-1 rounded-full z-10 shadow-[0_12px_24px_rgba(15,23,42,0.08)]">
              Recommended
            </div>
            <div
              className={`h-full rounded-[24px] p-6 border-2 border-primary transition-all flex flex-col shadow-[0_12px_24px_rgba(15,23,42,0.08)] relative overflow-hidden ${
                plan === 'PRO' ? 'bg-surface-bright' : 'bg-surface-container-lowest'
              }`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-fixed rounded-full blur-3xl opacity-50 -mr-10 -mt-10"></div>
              <div className="flex justify-between items-start mb-4 relative z-10">
                <h2 className="font-headline-md text-headline-md text-primary">Pro</h2>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    plan === 'PRO' ? 'border-primary bg-primary' : 'border-primary'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[12px] text-on-primary transition-opacity ${
                      plan === 'PRO' ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    check
                  </span>
                </div>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mb-6 flex-grow relative z-10">
                무제한 노트와 강력한 검색으로 아이디어를 체계화하세요.
              </p>
              <div className="mb-6 relative z-10">
                <span className="font-headline-lg text-headline-lg text-on-surface">₩8,900</span>
                <span className="font-label-md text-label-md text-secondary">/월</span>
              </div>
              <ul className="flex flex-col gap-3 font-label-md text-label-md text-on-surface-variant relative z-10">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> 무제한 메모 생성
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> 고급 검색 및 태그 필터링
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> 무제한 기기 동기화
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> 우선 이메일 지원
                </li>
              </ul>
            </div>
          </label>

          {/* Enterprise Plan */}
          <label className="relative cursor-pointer group">
            <input
              className="sr-only"
              name="plan"
              type="radio"
              checked={plan === 'ENTERPRISE'}
              onChange={() => setPlan('ENTERPRISE')}
            />
            <div
              className={`h-full rounded-[24px] p-6 transition-all flex flex-col shadow-[0_4px_12px_rgba(15,23,42,0.04)] border ${
                plan === 'ENTERPRISE'
                  ? 'border-2 border-primary bg-surface-bright'
                  : 'border-outline-variant bg-surface-container-lowest hover:border-primary'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <h2 className="font-headline-md text-headline-md text-on-surface">Enterprise</h2>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    plan === 'ENTERPRISE' ? 'border-primary bg-primary' : 'border-outline-variant'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[12px] text-on-primary transition-opacity ${
                      plan === 'ENTERPRISE' ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    check
                  </span>
                </div>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mb-6 flex-grow">
                팀 협업을 위한 완벽한 관리 도구와 보안 환경을 제공합니다.
              </p>
              <div className="mb-6">
                <span className="font-headline-lg text-headline-lg text-on-surface">₩24,000</span>
                <span className="font-label-md text-label-md text-secondary">/유저/월</span>
              </div>
              <ul className="flex flex-col gap-3 font-label-md text-label-md text-on-surface-variant">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> Pro 플랜 모든 기능
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> 실시간 공동 편집
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> 관리자 콘솔 및 보안 로그
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check</span> 24/7 전담 지원
                </li>
              </ul>
            </div>
          </label>
        </div>

        {/* Checkout Section (Asymmetric Layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-8">
          {/* Payment Methods (Left, wider) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <h3 className="font-headline-md text-headline-md text-on-surface">결제 수단</h3>
            {plan === 'FREE' ? (
              <div className="p-8 bg-surface-container-low rounded-xl text-center text-secondary border border-outline-variant">
                <p>무료 플랜은 별도의 결제 수단 등록 없이 즉시 이용 가능합니다.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {/* Credit Card */}
                <label className="cursor-pointer">
                  <input
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="sr-only"
                    name="payment"
                    type="radio"
                    value="card"
                  />
                  <div
                    className={`border rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-colors h-24 ${
                      paymentMethod === 'card'
                        ? 'border-primary bg-primary-fixed'
                        : 'bg-surface-container-lowest border-outline-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined ${
                        paymentMethod === 'card' ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      credit_card
                    </span>
                    <span className="font-label-md text-label-md text-on-surface">신용카드</span>
                  </div>
                </label>

                {/* KakaoPay */}
                <label className="cursor-pointer">
                  <input
                    checked={paymentMethod === 'kakao'}
                    onChange={() => setPaymentMethod('kakao')}
                    className="sr-only"
                    name="payment"
                    type="radio"
                    value="kakao"
                  />
                  <div
                    className={`border rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-colors h-24 ${
                      paymentMethod === 'kakao'
                        ? 'border-primary bg-primary-fixed'
                        : 'bg-surface-container-lowest border-outline-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined ${
                        paymentMethod === 'kakao' ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      chat_bubble
                    </span>
                    <span className="font-label-md text-label-md text-on-surface">카카오페이</span>
                  </div>
                </label>

                {/* NaverPay */}
                <label className="cursor-pointer">
                  <input
                    checked={paymentMethod === 'naver'}
                    onChange={() => setPaymentMethod('naver')}
                    className="sr-only"
                    name="payment"
                    type="radio"
                    value="naver"
                  />
                  <div
                    className={`border rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-colors h-24 ${
                      paymentMethod === 'naver'
                        ? 'border-primary bg-primary-fixed'
                        : 'bg-surface-container-lowest border-outline-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined ${
                        paymentMethod === 'naver' ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      payment
                    </span>
                    <span className="font-label-md text-label-md text-on-surface">네이버페이</span>
                  </div>
                </label>

                {/* Toss */}
                <label className="cursor-pointer">
                  <input
                    checked={paymentMethod === 'toss'}
                    onChange={() => setPaymentMethod('toss')}
                    className="sr-only"
                    name="payment"
                    type="radio"
                    value="toss"
                  />
                  <div
                    className={`border rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-colors h-24 ${
                      paymentMethod === 'toss'
                        ? 'border-primary bg-primary-fixed'
                        : 'bg-surface-container-lowest border-outline-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined ${
                        paymentMethod === 'toss' ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      account_balance_wallet
                    </span>
                    <span className="font-label-md text-label-md text-on-surface">토스페이</span>
                  </div>
                </label>

                {/* Virtual Account (무통장 입금) */}
                <label className="cursor-pointer">
                  <input
                    checked={paymentMethod === 'vbank'}
                    onChange={() => setPaymentMethod('vbank')}
                    className="sr-only"
                    name="payment"
                    type="radio"
                    value="vbank"
                  />
                  <div
                    className={`border rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-colors h-24 ${
                      paymentMethod === 'vbank'
                        ? 'border-primary bg-primary-fixed'
                        : 'bg-surface-container-lowest border-outline-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined ${
                        paymentMethod === 'vbank' ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      account_balance
                    </span>
                    <span className="font-label-md text-label-md text-on-surface">무통장입금</span>
                  </div>
                </label>
              </div>
            )}

            <div className="mt-4 p-4 bg-surface-container-low rounded-lg text-secondary font-label-md text-label-md flex gap-2 items-start">
              <span className="material-symbols-outlined text-[18px]">info</span>
              <p>결제 내역은 회원가입 시 등록된 이메일로 발송됩니다. 모든 결제는 안전하게 암호화되어 처리됩니다.</p>
            </div>
          </div>

          {/* Order Summary (Right, narrower, sticky) */}
          <div className="lg:col-span-5 relative">
            <div className="sticky top-24 bg-surface-container-lowest rounded-[24px] p-6 border border-outline-variant shadow-[0_4px_12px_rgba(15,23,42,0.04)] flex flex-col gap-6">
              <h3 className="font-headline-md text-headline-md text-on-surface border-b border-surface-variant pb-4">
                주문 요약
              </h3>
              <div className="flex justify-between items-center text-on-surface font-body-md text-body-md">
                <span id="summary-plan-name">{getPlanName(plan)}</span>
                <span id="summary-plan-price">₩{getPlanPrice(plan).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-secondary font-label-md text-label-md">
                <span>부가세 (VAT 포함)</span>
                <span>₩0</span>
              </div>
              <div className="border-t border-surface-variant pt-4 flex justify-between items-center text-on-surface">
                <span className="font-body-lg text-body-lg font-bold">총 결제 금액</span>
                <span className="font-headline-lg text-headline-lg text-primary" id="summary-total-price">
                  ₩{getPlanPrice(plan).toLocaleString()}
                </span>
              </div>
              <button
                onClick={handleCheckout}
                disabled={isLoading}
                className="w-full bg-primary-container text-on-primary font-body-lg text-body-lg font-bold py-4 rounded-lg hover:bg-primary transition-colors active:scale-95 duration-200 mt-2 disabled:opacity-50"
              >
                {isLoading ? '결제 처리 중...' : plan === 'FREE' ? '무료 플랜 등록하기' : '결제하기'}
              </button>
              <p className="text-center font-label-sm text-label-sm text-secondary flex items-center justify-center gap-1">
                <span className="material-symbols-outlined text-[14px]">lock</span> 안전한 결제 환경
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
