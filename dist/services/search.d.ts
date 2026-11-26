import type { SearchParams, SearchResponse, FetchPageResult } from '../types';
export declare class SearchService {
    private readonly request;
    constructor(request: <T>(path: string, options?: RequestInit) => Promise<T>);
    /**
     * Execute an UltraSearch query across the global Anycast edge network.
     */
    query(params: SearchParams): Promise<SearchResponse>;
    /**
     * Mode 1: Instant sub-15ms edge search.
     */
    instant(query: string, numResults?: number): Promise<SearchResponse>;
    /**
     * Mode 2: Standard hybrid BM25 + PageRank edge search.
     */
    standard(query: string, numResults?: number): Promise<SearchResponse>;
    /**
     * Mode 3: Multi-pass deep semantic research.
     */
    deep(query: string, numResults?: number): Promise<SearchResponse>;
    /**
     * Fetch and extract clean text content from any public URL.
     */
    fetch(url: string): Promise<FetchPageResult>;
}
