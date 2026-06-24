import { NextRequest, NextResponse } from 'next/server';
import { DashboardRepositoryImpl } from '@/src/data/repositories/DashboardRepositoryImpl';
import { CancelSubscription } from '@/src/domain/use-cases/subscription/CancelSubscription';
import { createClient as createServerSupabase } from '@/src/data/api/supabase/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  try {
    // 1. 로그인된 사용자 정보 검증 (쿠키 세션 사용)
    const userSupabase = await createServerSupabase();
    const { data: { user }, error: userError } = await userSupabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { message: '인증되지 않은 사용자입니다.' },
        { status: 401 }
      );
    }

    // 2. Service Role Key 유무에 따라 관리자 또는 유저 권한으로 DB 업데이트 진행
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
    const cancelSubscriptionUseCase = new CancelSubscription(dashboardRepository);
    
    await cancelSubscriptionUseCase.execute(user.id);

    return NextResponse.json({ success: true, message: '구독이 정상적으로 취소 예약되었습니다.' });
  } catch (error: any) {
    console.error('Subscription cancel API error:', error);
    return NextResponse.json(
      { message: error.message || '구독 취소 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
