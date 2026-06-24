import { AuthRepository } from '../repositories/AuthRepository';
import { User } from '../entities/User';

export class SignUp {
  constructor(private authRepository: AuthRepository) {}

  async execute(email: string, password: string, name?: string): Promise<User> {
    if (!email || !password) {
      throw new Error('이메일과 비밀번호를 모두 입력해야 합니다.');
    }
    if (password.length < 8) {
      throw new Error('비밀번호는 최소 8자 이상이어야 합니다.');
    }
    return await this.authRepository.signUp(email, password, name);
  }
}
