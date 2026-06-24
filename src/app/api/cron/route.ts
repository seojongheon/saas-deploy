import { NextRequest, NextResponse } from 'next/server';
import { PaymentRepositoryImpl } from '@/src/data/repositories/PaymentRepositoryImpl';
import { BatchBillingPayments } from '@/src/domain/use-cases/subscription/BatchBillingPayments';
import { createClient as createServerSupabase } from '@/src/data/api/supabase/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { DashboardRepositoryImpl } from '@/src/data/repositories/DashboardRepositoryImpl';

// Vercel Cron Job 보안 인증 가드 헬퍼
function isCronAuthorized(req: NextRequest): boolean {
  // 로컬 개발 환경인 경우 테스트를 위해 통과시킴
  if (process.env.NODE_ENV === 'development') {
    return true;
  }
  
  const authHeader = req.headers.get('Authorization');
  const cronSecret = process.env.CRON_SECRET;
  
  // CRON_SECRET 환경변수가 설정되지 않은 경우 통과 (보안을 위해 배포 시 설정 권장)
  if (!cronSecret) {
    return true;
  }
  
  return authHeader === `Bearer ${cronSecret}`;
}

export async function GET(req: NextRequest) {
  try {
    // 1. Vercel Cron Job 보안 헤더 검증
    if (!isCronAuthorized(req)) {
      return NextResponse.json(
        { message: 'Unauthorized (Cron auth failed)' },
        { status: 401 }
      );
    }

    // 2. RLS 우회를 위한 Admin Supabase 클라이언트 생성
    const userSupabase = await createServerSupabase();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    let dbSupabase = userSupabase;
    if (serviceRoleKey) {
      dbSupabase = createSupabaseClient(supabaseUrl, serviceRoleKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        }
      });
    }

    // 3. 리포지토리 및 유즈케이스 인스턴스 준비
    const paymentRepository = new PaymentRepositoryImpl();
    const dashboardRepository = new DashboardRepositoryImpl(dbSupabase);
    const batchBillingPaymentsUseCase = new BatchBillingPayments(dashboardRepository, paymentRepository);

    // 4. 오늘 결제 대상인 정기 구독 일괄 배치 결제 실행
    const batchResult = await batchBillingPaymentsUseCase.execute();

    return NextResponse.json({
      success: batchResult.success,
      message: '일괄 정기 결제 배치가 완료되었습니다.',
      totalCount: batchResult.totalCount,
      successCount: batchResult.successCount,
      failureCount: batchResult.failureCount,
      results: batchResult.results,
    });
  } catch (error: any) {
    console.error('Vercel Cron billing API error:', error);
    return NextResponse.json(
      { message: error.message || '정기 결제 배치 수행 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
