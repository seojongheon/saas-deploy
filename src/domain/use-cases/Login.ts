import { AuthRepository } from '../repositories/AuthRepository';
import { User } from '../entities/User';

export class Login {
  constructor(private authRepository: AuthRepository) {}

  async execute(email: string, password: string): Promise<User> {
    if (!email || !password) {
      throw new Error('이메일과 비밀번호를 모두 입력해야 합니다.');
    }
    return await this.authRepository.login(email, password);
  }
}
