export interface SubscriptionDto {
  id: string;
  user_id: string;
  plan: 'FREE' | 'PRO' | 'ENTERPRISE';
  status: 'ACTIVE' | 'CANCELED' | 'PAST_DUE' | 'INACTIVE';
  price: number;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  created_at: string;
  billing_key?: string | null;
  customer_key?: string | null;
}

export interface UsageStatsDto {
  id: string;
  user_id: string;
  notes_count: number;
  notes_limit: number;
  storage_bytes: number;
  storage_limit_bytes: number;
  ai_usage_count: number;
  ai_usage_limit: number;
  created_at: string;
  updated_at: string;
}

export interface ActivityLogDto {
  id: string;
  user_id: string;
  activity_type: string;
  description: string;
  status?: string | null;
  created_at: string;
}
