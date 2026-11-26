import type { UltrademonOptions, SearchResponse, StoreMemoryParams, StoredMemory, MemoryRecallResponse, UsageReport, FetchPageResult } from './types';
import { SearchService } from './services/search';
import { MemoryService } from './services/memory';
import { KeysService } from './services/keys';
import { ToolsService } from './services/tools';
export declare class Ultrademon {
    readonly search: SearchService;
    readonly memory: MemoryService;
    readonly keys: KeysService;
    readonly tools: ToolsService;
    private readonly apiKey?;
    private readonly baseUrl;
    private readonly timeoutMs;
    private readonly customFetch;
    constructor(options?: UltrademonOptions);
    /**
     * One-line search shortcut across the edge network.
     */
    searchWeb(query: string, mode?: 1 | 2 | 3, numResults?: number): Promise<SearchResponse>;
    /**
     * One-line instant search (<15ms).
     */
    instantSearch(query: string, numResults?: number): Promise<SearchResponse>;
    /**
     * One-line deep research search.
     */
    deepSearch(query: string, numResults?: number): Promise<SearchResponse>;
    /**
     * Extract clean text content from a web page.
     */
    fetchPage(url: string): Promise<FetchPageResult>;
    /**
     * One-line persistent memory storage across 4 scales (ephemeral, entity, cognitive, collective).
     */
    storeMemory(content: string, options?: Omit<StoreMemoryParams, 'content'>): Promise<StoredMemory>;
    /**
     * One-line memory recall via BM25 relevance matching.
     */
    recallMemory(query: string, limit?: number, containerTag?: string): Promise<MemoryRecallResponse>;
    /**
     * Check API key quota and daily request consumption.
     */
    usage(): Promise<UsageReport>;
    /**
     * Internal HTTP execution wrapper with standard error classification and timeout.
     */
    private request;
}
