import { useState, useEffect } from 'react';
import { createClient } from '@/src/data/api/supabase/client';
import { DashboardRepositoryImpl } from '@/src/data/repositories/DashboardRepositoryImpl';
import { ChangeSubscription } from '@/src/domain/use-cases/subscription/ChangeSubscription';
import { Subscription } from '@/src/domain/entities/Dashboard';

export type PaymentMethodType = 'card' | 'kakao' | 'naver' | 'toss' | 'vbank';
export type PaymentStatusType = 'IDLE' | 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELED';

export function useSubscription() {
  const [plan, setPlan] = useState<'FREE' | 'PRO' | 'ENTERPRISE'>('PRO');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('card');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusType>('IDLE');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const supabase = createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          console.warn('구독 페이지: 로그인된 사용자 정보가 없습니다.');
          return;
        }
        setCurrentUserId(user.id);
      } catch (err: any) {
        console.error('사용자 조회 오류:', err);
      }
    };
    fetchUser();
  }, []);

  const getPlanPrice = (targetPlan: 'FREE' | 'PRO' | 'ENTERPRISE') => {
    switch (targetPlan) {
      case 'FREE':
        return 0;
      case 'PRO':
        return 8900;
      case 'ENTERPRISE':
        return 24000;
      default:
        return 0;
    }
  };

  const getPlanName = (targetPlan: 'FREE' | 'PRO' | 'ENTERPRISE') => {
    switch (targetPlan) {
      case 'FREE':
        return 'Free 플랜';
      case 'PRO':
        return 'Pro 플랜 (월간)';
      case 'ENTERPRISE':
        return 'Enterprise 플랜 (유저당/월)';
      default:
        return '';
    }
  };

  // 결제 관련 활동 로그를 DB에 안전하게 기록하는 헬퍼
  const logPaymentActivity = async (
    status: 'SUCCESS' | 'FAILED' | 'CANCELED',
    description: string
  ): Promise<void> => {
    try {
      const supabase = createClient();
      let userId = currentUserId;

      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          userId = user.id;
          setCurrentUserId(userId);
        }
      }

      if (userId) {
        const repository = new DashboardRepositoryImpl(supabase);
        let statusLabel = '결제 완료';
        if (status === 'FAILED') statusLabel = '결제 실패';
        if (status === 'CANCELED') statusLabel = '결제 취소';

        await repository.logActivity(userId, 'PAYMENT', description, statusLabel);
      }
    } catch (err) {
      console.error('결제 활동 로그 인서트 에러 (동작에 영향 없도록 무시):', err);
    }
  };

  const submitSubscription = async (targetPlan: 'FREE' | 'PRO' | 'ENTERPRISE'): Promise<Subscription | null> => {
    setLoading(true);
    setError(null);
    setPaymentStatus('PENDING');

    try {
      const supabase = createClient();
      let userId = currentUserId;

      if (!userId) {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          throw new Error('인증 정보가 없습니다. 다시 로그인해 주세요.');
        }
        userId = user.id;
        setCurrentUserId(userId);
      }

      const repository = new DashboardRepositoryImpl(supabase);
      const useCase = new ChangeSubscription(repository);
      const price = getPlanPrice(targetPlan);
      
      const subscription = await useCase.execute(userId, targetPlan, price);
      
      setPaymentStatus('SUCCESS');
      return subscription;
    } catch (err: any) {
      setPaymentStatus('FAILED');
      const errMsg = err.message || '구독 결제 처리에 실패했습니다.';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return {
    plan,
    setPlan,
    paymentMethod,
    setPaymentMethod,
    paymentStatus,
    setPaymentStatus,
    loading,
    error,
    getPlanPrice,
    getPlanName,
    submitSubscription,
    logPaymentActivity,
  };
}
