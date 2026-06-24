import { User } from '@/src/domain/entities/User';
import { SupabaseUserDto } from '../dto/UserDto';

export class UserMapper {
  static toEntity(dto: SupabaseUserDto): User {
    return {
      id: dto.id,
      email: dto.email || '',
      name: dto.user_metadata?.name || dto.user_metadata?.full_name || '',
      avatarUrl: dto.user_metadata?.avatar_url || '',
    };
  }
}
