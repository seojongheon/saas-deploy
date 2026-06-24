import { NextRequest, NextResponse } from 'next/server';
import { PaymentRepositoryImpl } from '@/src/data/repositories/PaymentRepositoryImpl';
import { ExecuteBillingPayment } from '@/src/domain/use-cases/subscription/ExecuteBillingPayment';
import { BatchBillingPayments } from '@/src/domain/use-cases/subscription/BatchBillingPayments';
import { createClient as createServerSupabase } from '@/src/data/api/supabase/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { DashboardRepositoryImpl } from '@/src/data/repositories/DashboardRepositoryImpl';

// Vercel Cron job 보안 인증 가드 헬퍼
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
  if (!isCronAuthorized(req)) {
    return NextResponse.json({ message: 'Unauthorized (Cron auth failed)' }, { status: 401 });
  }
  return await runCronBilling(req);
}

export async function POST(req: NextRequest) {
  if (!isCronAuthorized(req)) {
    return NextResponse.json({ message: 'Unauthorized (Cron auth failed)' }, { status: 401 });
  }

  let body: any = {};
  try {
    body = await req.json();
  } catch (e) {
    // 바디가 없는 요청인 경우 무시
  }

  const { userId } = body;
  return await runCronBilling(req, userId);
}

async function runCronBilling(req: NextRequest, userId?: string) {
  try {
    // RLS 우회를 위한 Admin Supabase 클라이언트 생성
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

    const paymentRepository = new PaymentRepositoryImpl();
    const dashboardRepository = new DashboardRepositoryImpl(dbSupabase);

    // 1. 특정 유저 단일 결제 트리거 (테스트용)
    if (userId) {
      const executeBillingPaymentUseCase = new ExecuteBillingPayment(dashboardRepository, paymentRepository);
      const orderId = `ORD-CRON-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(
        100000 + Math.random() * 900000
      )}`;
      const subscription = await dashboardRepository.getSubscription(userId);
      
      if (!subscription.billingKey) {
        return NextResponse.json(
          { message: '해당 유저는 등록된 정기 결제 정보(빌링키)가 없습니다.' },
          { status: 400 }
        );
      }

      const orderName = `CloudNote ${subscription.plan} 정기구독 갱신 요금`;

      const payment = await executeBillingPaymentUseCase.execute({
        userId,
        orderId,
        orderName,
      });

      return NextResponse.json({ success: true, message: '단일 유저 정기 결제가 실행되었습니다.', data: payment });
    }

    // 2. 오늘 결제 대상인 정기 결제 일괄 실행 (BatchBillingPayments)
    const batchBillingPaymentsUseCase = new BatchBillingPayments(dashboardRepository, paymentRepository);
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
    console.error('Cron billing API error:', error);
    return NextResponse.json(
      { message: error.message || '정기 결제 배치 수행 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
