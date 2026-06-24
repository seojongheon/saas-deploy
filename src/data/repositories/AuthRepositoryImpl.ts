import { SupabaseClient } from '@supabase/supabase-js';
import { AuthRepository } from '@/src/domain/repositories/AuthRepository';
import { User } from '@/src/domain/entities/User';
import { UserMapper } from '../mappers/UserMapper';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private supabase: SupabaseClient) {}

  async login(email: string, password: string): Promise<User> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user) {
      throw new Error('로그인에 실패했습니다. 사용자 정보가 없습니다.');
    }

    return UserMapper.toEntity(data.user);
  }

  async signUp(email: string, password: string, name?: string): Promise<User> {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name || '',
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user) {
      throw new Error('회원가입에 실패했습니다.');
    }

    return UserMapper.toEntity(data.user);
  }

  async getCurrentUser(): Promise<User | null> {
    const { data: { user }, error } = await this.supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    return UserMapper.toEntity(user);
  }

  async logout(): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
  }
}
