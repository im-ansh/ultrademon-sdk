import type { UsageReport } from '../types';

export class KeysService {
  constructor(
    private readonly request: <T>(path: string, options?: RequestInit) => Promise<T>
  ) {}

  /**
   * Fetch quota, rate limits, and request consumption for the current API key.
   */
  async usage(): Promise<UsageReport> {
    const res = await this.request<any>('/v1/keys/usage');
    const u = res.usage || res;
    return {
      tier: u.tier || 'free',
      total_requests: u.total_requests || u.requests_today || 0,
      max_requests: u.max_requests || u.daily_limit || 1000,
      remaining: u.remaining !== undefined ? u.remaining : Math.max(0, (u.max_requests || 1000) - (u.total_requests || 0)),
      rate_limited: Boolean(u.rate_limited),
    };
  }
}
