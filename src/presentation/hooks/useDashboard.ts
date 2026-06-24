import { useState, useEffect } from 'react';
import { createClient } from '@/src/data/api/supabase/client';
import { DashboardRepositoryImpl } from '@/src/data/repositories/DashboardRepositoryImpl';
import { GetDashboardData } from '@/src/domain/use-cases/dashboard/GetDashboardData';
import { DashboardData } from '@/src/domain/entities/Dashboard';

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const supabase = createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
          throw new Error('인증 정보가 없습니다. 다시 로그인해 주세요.');
        }

        const repository = new DashboardRepositoryImpl(supabase);
        const useCase = new GetDashboardData(repository);
        const dashboardData = await useCase.execute(user.id);
        
        setData(dashboardData);
      } catch (err: any) {
        setError(err.message || '대시보드 데이터를 로드하는 데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const cancelSubscription = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/payment/cancel', {
        method: 'POST',
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || '구독 취소 중 오류가 발생했습니다.');
      }
      
      // Update local state to reflect cancellation
      if (data) {
        setData({
          ...data,
          subscription: {
            ...data.subscription,
            cancelAtPeriodEnd: true,
            billingKey: null,
            customerKey: null
          }
        });
      }
      return true;
    } catch (err: any) {
      setError(err.message || '구독 취소 중 오류가 발생했습니다.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, cancelSubscription };
}
