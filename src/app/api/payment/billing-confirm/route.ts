import { NextRequest, NextResponse } from 'next/server';
import { PaymentRepositoryImpl } from '@/src/data/repositories/PaymentRepositoryImpl';
import { RegisterBillingKey } from '@/src/domain/use-cases/subscription/RegisterBillingKey';
import { createClient as createServerSupabase } from '@/src/data/api/supabase/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { DashboardRepositoryImpl } from '@/src/data/repositories/DashboardRepositoryImpl';

export async function POST(req: NextRequest) {
  try {
    const { authKey, customerKey, plan, price } = await req.json();

    if (!authKey || !customerKey || !plan || typeof price !== 'number') {
      return NextResponse.json(
        { message: '필수 요청 파라미터가 누락되었거나 올바르지 않습니다.' },
        { status: 400 }
      );
    }

    // 1. 로그인 유저 세션 검증
    const userSupabase = await createServerSupabase();
    const { data: { user }, error: userError } = await userSupabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { message: '로그인 정보가 없거나 세션이 만료되었습니다.' },
        { status: 401 }
      );
    }

    // 2. RLS 우회를 위한 Admin Supabase 클라이언트 인스턴스화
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
    const registerBillingKeyUseCase = new RegisterBillingKey(dashboardRepository, paymentRepository);

    // 가상 결제 주문번호 및 주문 상품명 준비
    const orderId = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(
      100000 + Math.random() * 900000
    )}`;
    const orderName = `CloudNote ${plan} 정기구독 요금`;

    // 4. 빌링키 발급, DB 등록 및 첫 결제 수행
    const payment = await registerBillingKeyUseCase.execute({
      userId: user.id,
      authKey,
      customerKey,
      plan,
      price,
      orderId,
      orderName,
    });

    return NextResponse.json({ success: true, data: payment });
  } catch (error: any) {
    console.error('Billing confirm API error:', error);
    return NextResponse.json(
      { message: error.message || '정기 결제 등록 및 최초 승인 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
