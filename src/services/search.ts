import type { SearchParams, SearchResponse, FetchPageResult } from '../types';
import { ValidationError } from '../errors';

export class SearchService {
  constructor(
    private readonly request: <T>(path: string, options?: RequestInit) => Promise<T>
  ) {}

  /**
   * Execute an UltraSearch query across the global Anycast edge network.
   */
  async query(params: SearchParams): Promise<SearchResponse> {
    if (!params.query || !params.query.trim()) {
      throw new ValidationError('Search query parameter is required.');
    }

    const res = await this.request<any>('/v1/search', {
      method: 'POST',
      body: JSON.stringify({
        query: params.query.trim(),
        mode: params.mode ?? 1,
        num_results: params.numResults ?? 10,
        use_cache: params.useCache ?? true,
        country: params.country,
      }),
    });

    const rawResults = res.results || res.items || [];
    return {
      query: res.query || params.query,
      mode: res.mode || params.mode || 1,
      count: rawResults.length,
      results: rawResults.map((r: any) => ({
        title: r.title || '',
        url: r.url || '',
        snippet: r.snippet || r.description || '',
        score: typeof r.score === 'number' ? r.score : r.bm25_score,
        published_at: r.published_at,
        metadata: r.metadata || {},
      })),
      latency_ms: res.latency_ms || res.server_latency_ms,
      cached: Boolean(res.cached),
    };
  }

  /**
   * Mode 1: Instant sub-15ms edge search.
   */
  async instant(query: string, numResults: number = 10): Promise<SearchResponse> {
    return this.query({ query, mode: 1, numResults });
  }

  /**
   * Mode 2: Standard hybrid BM25 + PageRank edge search.
   */
  async standard(query: string, numResults: number = 10): Promise<SearchResponse> {
    return this.query({ query, mode: 2, numResults });
  }

  /**
   * Mode 3: Multi-pass deep semantic research.
   */
  async deep(query: string, numResults: number = 10): Promise<SearchResponse> {
    return this.query({ query, mode: 3, numResults });
  }

  /**
   * Fetch and extract clean text content from any public URL.
   */
  async fetch(url: string): Promise<FetchPageResult> {
    if (!url || !url.trim()) {
      throw new ValidationError('URL parameter is required.');
    }

    return this.request<FetchPageResult>('/v1/search/fetch', {
      method: 'POST',
      body: JSON.stringify({ url: url.trim() }),
    });
  }
}
