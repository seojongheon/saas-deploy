import { DashboardRepository } from '../../repositories/DashboardRepository';
import { Subscription } from '../../entities/Dashboard';

export class ChangeSubscription {
  constructor(private dashboardRepository: DashboardRepository) {}

  async execute(
    userId: string,
    plan: 'FREE' | 'PRO' | 'ENTERPRISE',
    price: number
  ): Promise<Subscription> {
    if (!userId) {
      throw new Error('유저 ID가 유효하지 않습니다.');
    }
    return await this.dashboardRepository.changeSubscription(userId, plan, price);
  }
}
