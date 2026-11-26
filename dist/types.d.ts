/**
 * Type declarations for the UltraDemon SDK
 */
export type MemoryScale = 'ephemeral' | 'entity' | 'cognitive' | 'collective';
export type SearchMode = 1 | 2 | 3;
export interface UltrademonOptions {
    apiKey?: string;
    baseUrl?: string;
    timeoutMs?: number;
    fetch?: typeof fetch;
}
export interface SearchParams {
    query: string;
    mode?: SearchMode;
    numResults?: number;
    useCache?: boolean;
    country?: string;
}
export interface SearchResultItem {
    title: string;
    url: string;
    snippet: string;
    score?: number;
    published_at?: string;
    metadata?: Record<string, unknown>;
}
export interface SearchResponse {
    query: string;
    mode: number;
    count: number;
    results: SearchResultItem[];
    latency_ms?: number;
    cached?: boolean;
}
export interface FetchPageResult {
    url: string;
    title: string;
    content: string;
    status: number;
    content_type?: string;
    latency_ms?: number;
}
export interface StoreMemoryParams {
    content: string;
    category?: string;
    containerTag?: string;
    metadata?: Record<string, unknown>;
    importance?: number;
    tags?: string[];
    scale?: MemoryScale;
}
export interface StoredMemory {
    memory_id: string;
    content: string;
    category: string;
    container_tag: string;
    metadata?: Record<string, unknown>;
    importance?: number;
    scale?: MemoryScale;
    created_at?: number;
}
export interface QueryMemoryParams {
    query: string;
    containerTag?: string;
    limit?: number;
    category?: string;
    scale?: MemoryScale;
}
export interface MemoryRecallItem {
    memory_id: string;
    content: string;
    score: number;
    category: string;
    container_tag: string;
    scale?: MemoryScale;
    metadata?: Record<string, unknown>;
}
export interface MemoryRecallResponse {
    query: string;
    count: number;
    memories: MemoryRecallItem[];
    server_latency_ms?: number;
}
export interface MemoryStats {
    total_memories: number;
    active_containers: number;
    fts5_indexed: boolean;
    db_region: string;
}
export interface UsageReport {
    tier: string;
    total_requests: number;
    max_requests: number;
    remaining: number;
    rate_limited: boolean;
}
export interface AIToolDefinition {
    name: string;
    description: string;
    parameters: {
        type: 'object';
        properties: Record<string, unknown>;
        required?: string[];
    };
    execute?: (args: Record<string, unknown>) => Promise<unknown>;
}
