import type { UsageReport } from '../types';
export declare class KeysService {
    private readonly request;
    constructor(request: <T>(path: string, options?: RequestInit) => Promise<T>);
    /**
     * Fetch quota, rate limits, and request consumption for the current API key.
     */
    usage(): Promise<UsageReport>;
}
