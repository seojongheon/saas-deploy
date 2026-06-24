import { NextRequest, NextResponse } from 'next/server';
import { PaymentRepositoryImpl } from '@/src/data/repositories/PaymentRepositoryImpl';
import { ConfirmPayment } from '@/src/domain/use-cases/payment/ConfirmPayment';
import { createClient as createServerSupabase } from '@/src/data/api/supabase/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { DashboardRepositoryImpl } from '@/src/data/repositories/DashboardRepositoryImpl';
import { ChangeSubscription } from '@/src/domain/use-cases/subscription/ChangeSubscription';

export async function POST(req: NextRequest) {
  try {
    const { paymentKey, orderId, amount } = await req.json();

    if (!paymentKey || !orderId || typeof amount !== 'number') {
      return NextResponse.json(
        { message: '필수 요청 파라미터가 누락되었거나 올바르지 않습니다.' },
        { status: 400 }
      );
    }

    // 1. 토스페이먼츠 승인 요청 실행
    const paymentRepository = new PaymentRepositoryImpl();
    const confirmPaymentUseCase = new ConfirmPayment(paymentRepository);

    const payment = await confirmPaymentUseCase.execute({
      paymentKey,
      orderId,
      amount,
    });

    // 2. 로그인된 사용자 정보 검증 (쿠키 세션 사용)
    const userSupabase = await createServerSupabase();
    const { data: { user }, error: userError } = await userSupabase.auth.getUser();

    if (userError || !user) {
      console.warn('결제 승인은 완료되었으나 로그인 사용자 정보를 찾을 수 없습니다.');
    } else {
      // 결제 금액 기준으로 플랜 판별
      let plan: 'FREE' | 'PRO' | 'ENTERPRISE' = 'PRO';
      if (amount === 0) {
        plan = 'FREE';
      } else if (amount === 24000) {
        plan = 'ENTERPRISE';
      } else {
        plan = 'PRO';
      }

      // 3. Service Role Key 유무에 따라 관리자 또는 유저 권한으로 DB 업데이트 진행
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
      const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      
      let dbSupabase = userSupabase;
      if (serviceRoleKey) {
        // RLS를 우회하는 Admin 클라이언트 생성
        dbSupabase = createSupabaseClient(supabaseUrl, serviceRoleKey, {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          }
        });
      } else {
        console.warn('SUPABASE_SERVICE_ROLE_KEY가 설정되지 않아 유저 세션 권한으로 업데이트를 시도합니다. (RLS 에러가 발생할 수 있습니다.)');
      }

      const dashboardRepository = new DashboardRepositoryImpl(dbSupabase);
      const changeSubscriptionUseCase = new ChangeSubscription(dashboardRepository);
      await changeSubscriptionUseCase.execute(user.id, plan, amount);
    }

    return NextResponse.json({ success: true, data: payment });
  } catch (error: any) {
    console.error('Payment confirm API error:', error);
    return NextResponse.json(
      { message: error.message || '결제 승인 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
