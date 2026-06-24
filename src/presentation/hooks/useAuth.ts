import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/src/data/api/supabase/client';
import { AuthRepositoryImpl } from '@/src/data/repositories/AuthRepositoryImpl';
import { Login } from '@/src/domain/use-cases/Login';
import { SignUp } from '@/src/domain/use-cases/SignUp';
import { Logout } from '@/src/domain/use-cases/Logout';
import { GetCurrentUser } from '@/src/domain/use-cases/GetCurrentUser';
import { User } from '@/src/domain/entities/User';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Supabase 클라이언트 및 Repository, UseCase 인스턴스화
  const supabase = createClient();
  const repository = new AuthRepositoryImpl(supabase);
  const loginUseCase = new Login(repository);
  const signUpUseCase = new SignUp(repository);
  const logoutUseCase = new Logout(repository);
  const getCurrentUserUseCase = new GetCurrentUser(repository);

  // 현재 세션 로드
  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await getCurrentUserUseCase.execute();
        setUser(currentUser);
      } catch (err: any) {
        console.error('Failed to load user session', err);
      } finally {
        setLoading(false);
      }
    };

    loadUser();

    // Supabase Auth 상태 변경 구독
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const currentUser = await getCurrentUserUseCase.execute();
        setUser(currentUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const loggedInUser = await loginUseCase.execute(email, password);
      setUser(loggedInUser);
      router.push('/dashboard'); // 로그인 성공 시 대시보드로 이동
      return loggedInUser;
    } catch (err: any) {
      setError(err.message || '로그인에 실패했습니다.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (email: string, password: string, name?: string) => {
    setLoading(true);
    setError(null);
    try {
      const signedUpUser = await signUpUseCase.execute(email, password, name);
      setUser(signedUpUser);
      router.push('/dashboard');
      return signedUpUser;
    } catch (err: any) {
      setError(err.message || '회원가입에 실패했습니다.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    setError(null);
    try {
      await logoutUseCase.execute();
      setUser(null);
      router.push('/auth');
    } catch (err: any) {
      setError(err.message || '로그아웃에 실패했습니다.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    loading,
    error,
    login: handleLogin,
    signUp: handleSignUp,
    logout: handleLogout,
    clearError: () => setError(null),
  };
}
