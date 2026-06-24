'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function FailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const errorCode = searchParams.get('code') || 'UNKNOWN_ERROR';
  const errorMessage = searchParams.get('message') || '결제 진행 중 알 수 없는 에러가 발생했습니다.';

  return (
    <main className="bg-surface-container-lowest rounded-2xl shadow-md w-full max-w-[560px] p-8 md:p-12 flex flex-col items-center text-center relative overflow-hidden">
      {/* Error Icon */}
      <div className="mb-6 rounded-full bg-red-100 p-4 flex items-center justify-center">
        <span className="text-[48px] text-red-500">⚠️</span>
      </div>

      {/* Headers */}
      <h1 className="font-headline-xl text-headline-xl text-on-surface mb-2">결제에 실패하였습니다</h1>
      <p className="font-body-lg text-body-lg text-secondary mb-8">오류 정보를 확인하고 다시 시도해 주세요.</p>

      {/* Error Details */}
      <div className="bg-surface rounded-xl p-6 w-full text-left space-y-4 mb-8 border border-surface-variant">
        <dl className="space-y-4">
          <div className="flex justify-between items-center">
            <dt className="font-label-sm text-label-sm text-secondary">에러 코드</dt>
            <dd className="font-label-md text-label-md text-red-600 font-mono">{errorCode}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="font-label-sm text-label-sm text-secondary">에러 메시지</dt>
            <dd className="font-label-md text-label-md text-on-surface mt-1">{errorMessage}</dd>
          </div>
        </dl>
      </div>

      {/* Action Buttons */}
      <div className="w-full space-y-3">
        <button
          onClick={() => router.push('/payment')}
          className="w-full bg-primary text-on-primary rounded-lg py-3 px-6 font-label-md text-label-md hover:bg-surface-tint transition-colors active:scale-95 duration-200"
        >
          결제 다시 시도하기
        </button>
        <button
          onClick={() => router.push('/dashboard')}
          className="w-full bg-transparent border border-outline-variant text-on-surface rounded-lg py-3 px-6 font-label-md text-label-md hover:bg-surface-container-low transition-colors active:scale-95 duration-200"
        >
          대시보드로 돌아가기
        </button>
      </div>
    </main>
  );
}

export default function PaymentFailPage() {
  return (
    <div className="bg-background min-h-screen flex items-center justify-center p-margin-mobile md:p-margin-desktop font-body-md text-on-background">
      <Suspense fallback={
        <div className="text-center">
          <p>로딩 중...</p>
        </div>
      }>
        <FailContent />
      </Suspense>
    </div>
  );
}
