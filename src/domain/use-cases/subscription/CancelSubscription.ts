import { DashboardRepository } from '../../repositories/DashboardRepository';

export class CancelSubscription {
  constructor(private dashboardRepository: DashboardRepository) {}

  async execute(userId: string): Promise<void> {
    if (!userId) {
      throw new Error('User ID is required to cancel subscription.');
    }
    await this.dashboardRepository.cancelSubscription(userId);
  }
}
