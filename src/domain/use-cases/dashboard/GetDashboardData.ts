import { DashboardRepository } from '../../repositories/DashboardRepository';
import { DashboardData } from '../../entities/Dashboard';

export class GetDashboardData {
  constructor(private dashboardRepository: DashboardRepository) {}

  async execute(userId: string): Promise<DashboardData> {
    if (!userId) {
      throw new Error('유저 ID가 유효하지 않습니다.');
    }

    const [subscription, usageStats, activityLogs] = await Promise.all([
      this.dashboardRepository.getSubscription(userId),
      this.dashboardRepository.getUsageStats(userId),
      this.dashboardRepository.getActivityLogs(userId),
    ]);

    return {
      subscription,
      usageStats,
      activityLogs,
    };
  }
}
