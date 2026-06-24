"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDashboard } from '@/src/presentation/hooks/useDashboard';
import { useAuth } from '@/src/presentation/hooks/useAuth';
import { SideNavBar } from '@/src/presentation/components/common/SideNavBar';
import { Footer } from '@/src/presentation/components/common/Footer';
import { UsageStatBar } from '@/src/presentation/components/dashboard/UsageStatBar';
import { ActivityLogItem } from '@/src/presentation/components/dashboard/ActivityLogItem';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { data, loading, error, cancelSubscription } = useDashboard();
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);

  const handleActionClick = (label: string) => {
    alert(`${label} 기능은 결제 모듈 연동 전으로, 현재는 데모 모드입니다.`);
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-surface-container-lowest">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="font-label-md text-label-md text-on-surface-variant">대시보드 로드 중...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-surface-container-lowest p-6">
        <span className="material-symbols-outlined text-error text-5xl mb-4">error</span>
        <h3 className="font-headline-md text-headline-md font-bold mb-2">데이터 로드 실패</h3>
        <p className="font-body-md text-body-md text-on-surface-variant mb-6 text-center max-w-sm">
          {error || '사용자 정보를 불러올 수 없습니다. 다시 로그인해 주세요.'}
        </p>
        <button
          onClick={() => router.push('/auth')}
          className="px-6 py-2.5 bg-primary text-on-primary font-label-md text-label-md font-bold rounded-lg cursor-pointer"
        >
          로그인 페이지로
        </button>
      </div>
    );
  }

  const { subscription, usageStats, activityLogs } = data;
  const username = user?.name || user?.email.split('@')[0] || '사용자';

  // 스토리지 단위 변환 (Bytes -> GB)
  const formatGB = (bytes: number) => (bytes / (1024 * 1024 * 1024)).toFixed(1);

  // 날짜 포맷팅 (YYYY년 MM월 DD일)
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };

  // 최근 활동 내역의 아이콘 가져오기
  const getActivityIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case 'PAYMENT':
        return 'payments';
      case 'AI_SUMMARY':
        return 'edit_note';
      case 'SYNC':
        return 'cloud_sync';
      case 'COLLAB':
        return 'person_add';
      case 'LOGIN':
        return 'devices';
      default:
        return 'history';
    }
  };

  // 메모 수 프로그레스 비율
  const memoPercent = Math.min((usageStats.notesCount / usageStats.notesLimit) * 100, 100);
  // 스토리지 프로그레스 비율
  const storagePercent = Math.min((usageStats.storageBytes / usageStats.storageLimitBytes) * 100, 100);
  // AI 요약 비율
  const aiPercent = usageStats.aiUsageLimit > 0 
    ? Math.min((usageStats.aiUsageCount / usageStats.aiUsageLimit) * 100, 100) 
    : 0;

  return (
    <div className="bg-surface-container-lowest font-body-md text-on-surface h-screen flex overflow-hidden w-full">
      {/* Mobile TopNavBar */}
      <nav className="md:hidden fixed top-0 w-full bg-surface z-50 flex justify-between items-center px-margin-mobile h-14 border-b border-outline-variant/30">
        <div className="font-headline-md text-headline-md font-bold text-primary">CloudNote</div>
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined text-primary cursor-pointer hover:bg-surface-container-highest rounded-full transition-all active:scale-95 p-2">
            notifications
          </span>
          <span className="material-symbols-outlined text-primary cursor-pointer hover:bg-surface-container-highest rounded-full transition-all active:scale-95 p-2">
            help
          </span>
        </div>
      </nav>

      {/* SideNavBar (Desktop) */}
      <SideNavBar onNewNoteClick={() => router.push('/note')} userPlan={subscription.plan} />

      {/* Main Content Canvas */}
      <main className="flex-1 overflow-y-auto bg-surface-container-lowest pt-16 md:pt-0 pb-20 md:pb-0">
        {/* Desktop Header Actions */}
        <div className="hidden md:flex justify-end items-center px-margin-desktop h-16 w-full max-w-container-max mx-auto mb-8 border-b border-surface-variant">
          <div className="flex items-center gap-4">
            <button className="text-on-surface-variant hover:bg-surface-container-highest rounded-full p-2 transition-all active:scale-95 cursor-pointer">
              <span className="material-symbols-outlined">search</span>
            </button>
            <button className="text-on-surface-variant hover:bg-surface-container-highest rounded-full p-2 transition-all active:scale-95 cursor-pointer">
              <span className="material-symbols-outlined">notifications</span>
            </button>
          </div>
        </div>

        <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto md:mt-12 w-full">
          {/* Welcome Header */}
          <div className="mb-10 mt-6 md:mt-0 animate-fade-in">
            <h2 className="font-headline-xl-mobile md:font-headline-xl text-headline-xl-mobile md:text-headline-xl font-bold text-on-surface mb-2">
              안녕하세요, {username}님!
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              현재 <span className="font-semibold text-primary">{subscription.plan} 플랜</span>을 이용 중입니다.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 animate-fade-in">
            {/* Subscription Card */}
            <div className="lg:col-span-2 bg-white rounded-[24px] p-8 shadow-level-1 relative overflow-hidden flex flex-col justify-between min-h-[320px]">
              {/* Decorative subtle gradient */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary-fixed opacity-20 rounded-full blur-3xl -mr-20 -mt-20"></div>
              
              <div className="relative z-10 flex justify-between items-start mb-8">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                      workspace_premium
                    </span>
                    <h3 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg font-bold text-on-surface">
                      {subscription.plan} Plan
                    </h3>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm border ${
                    subscription.status === 'ACTIVE'
                      ? 'bg-[#f0fdf4] text-[#166534] border-[#bbf7d0]'
                      : 'bg-error-container text-on-error-container border-error/10'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${subscription.status === 'ACTIVE' ? 'bg-[#16a34a]' : 'bg-error'}`}></span>
                    {subscription.status}
                  </span>
                </div>
                <div className="text-right">
                  <p className="font-body-md text-body-md text-on-surface-variant mb-1">다음 결제일</p>
                  <p className="font-headline-md text-headline-md font-semibold text-on-surface">
                    {formatDate(subscription.currentPeriodEnd)}
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between mt-auto gap-6 border-t border-surface-variant pt-6">
                <div>
                  <p className="font-label-md text-label-md text-on-surface-variant mb-1">결제 금액</p>
                  <div className="flex items-baseline gap-1">
                    <span className="font-headline-xl-mobile md:font-headline-xl text-headline-xl-mobile md:text-headline-xl font-bold text-on-surface">
                      ₩{subscription.price.toLocaleString()}
                    </span>
                    <span className="font-body-md text-body-md text-on-surface-variant">/ 월</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 w-full sm:w-auto">
                  <div className="flex gap-3 w-full justify-end">
                    <button
                      onClick={() => handleActionClick('결제 수단 변경')}
                      className="flex-1 sm:flex-none px-6 py-3 rounded-lg border border-outline-variant text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors active:scale-95 whitespace-nowrap cursor-pointer"
                    >
                      결제 수단 변경
                    </button>
                    {subscription.plan !== 'FREE' && !subscription.cancelAtPeriodEnd && (
                      <button
                        onClick={() => setIsCancelDialogOpen(true)}
                        className="flex-1 sm:flex-none px-6 py-3 rounded-lg border border-error text-error font-label-md text-label-md hover:bg-error-container hover:border-error-container transition-colors active:scale-95 whitespace-nowrap cursor-pointer"
                      >
                        구독 취소
                      </button>
                    )}
                    {subscription.plan !== 'FREE' && subscription.cancelAtPeriodEnd && (
                      <div className="flex-1 sm:flex-none px-6 py-3 rounded-lg border border-outline-variant text-on-surface-variant font-label-md text-label-md flex items-center justify-center whitespace-nowrap bg-surface-container-low cursor-not-allowed">
                        해지 예약됨
                      </div>
                    )}
                  </div>
                  <Link
                    href="/payment"
                    className="w-full text-center px-6 py-3 bg-primary-container text-on-primary-container font-label-md text-label-md font-bold rounded-lg hover:bg-primary hover:text-on-primary transition-colors active:scale-95 whitespace-nowrap"
                  >
                    구독 변경 및 결제 페이지로 이동
                  </Link>
                </div>
              </div>
            </div>

            {/* Usage Stats Card */}
            <div className="bg-white rounded-[24px] p-8 shadow-level-1 flex flex-col gap-8">
              <div className="flex items-center gap-2 mb-2 border-b border-surface-variant pb-4">
                <span className="material-symbols-outlined text-secondary">monitoring</span>
                <h3 className="font-headline-md text-headline-md font-bold text-on-surface">사용 현황</h3>
              </div>
              
              {/* Stat 1: Memo Count */}
              <UsageStatBar
                label="메모 생성"
                valueText={`${usageStats.notesCount} / ${usageStats.notesLimit}`}
                percent={memoPercent}
                color="primary"
              />

              {/* Stat 2: Storage */}
              <UsageStatBar
                label="스토리지 용량"
                valueText={`${formatGB(usageStats.storageBytes)}GB / ${formatGB(usageStats.storageLimitBytes)}GB`}
                percent={storagePercent}
                color="sky"
              />

              {/* Stat 3: AI Summaries */}
              <UsageStatBar
                label="AI 요약 횟수"
                valueText={`${usageStats.aiUsageCount} / ${usageStats.aiUsageLimit || '무제한'}`}
                percent={aiPercent}
                color="purple"
                footerText="매월 1일 초기화"
              />
            </div>

            {/* Recent Activity Bento Item */}
            <div className="lg:col-span-3 bg-white rounded-[24px] p-8 shadow-level-1 mt-4">
              <div className="flex items-center justify-between mb-6 border-b border-surface-variant pb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary">history</span>
                  <h3 className="font-headline-md text-headline-md font-bold text-on-surface">최근 활동 내역</h3>
                </div>
              </div>
              
              <div className="flex flex-col">
                {activityLogs.length === 0 ? (
                  <div className="py-8 text-center font-body-md text-body-md text-on-surface-variant">
                    최근 활동 내역이 없습니다.
                  </div>
                ) : (
                  activityLogs.map((log) => (
                    <ActivityLogItem
                      key={log.id}
                      log={log}
                      getActivityIcon={getActivityIcon}
                      formatDate={formatDate}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <Footer />
        </div>
      </main>

      {/* Cancel Subscription Dialog */}
      {isCancelDialogOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-level-3 p-8 max-w-md w-full mx-4 relative overflow-hidden">
            <h3 className="font-headline-md text-headline-md font-bold text-on-surface mb-2">
              정말 구독을 취소하시겠습니까?
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-6 leading-relaxed">
              구독을 취소하더라도 다음 결제일({formatDate(subscription.currentPeriodEnd)}) 전까지는 현재 플랜의 기능을 계속 이용하실 수 있습니다. 이후 결제는 진행되지 않으며 FREE 플랜으로 전환됩니다.
            </p>
            
            <div className="flex gap-3 justify-end mt-4">
              <button
                onClick={() => setIsCancelDialogOpen(false)}
                disabled={isCanceling}
                className="px-5 py-2.5 rounded-lg border border-outline text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors disabled:opacity-50"
              >
                유지하기
              </button>
              <button
                onClick={async () => {
                  setIsCanceling(true);
                  const success = await cancelSubscription();
                  setIsCanceling(false);
                  if (success) {
                    setIsCancelDialogOpen(false);
                    alert('구독 취소가 완료되었습니다. 다음 결제일부터 요금이 청구되지 않습니다.');
                  }
                }}
                disabled={isCanceling}
                className="px-5 py-2.5 rounded-lg bg-error text-on-error font-label-md text-label-md font-bold hover:bg-error/90 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isCanceling ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    처리 중...
                  </>
                ) : (
                  '구독 취소'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
