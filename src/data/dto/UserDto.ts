import { User as SupabaseAuthUser } from '@supabase/supabase-js';

export interface UserDto {
  id: string;
  email: string;
  name?: string;
  avatar_url?: string;
}

export type SupabaseUserDto = SupabaseAuthUser;
