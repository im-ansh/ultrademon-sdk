import type {
  UltrademonOptions,
  SearchParams,
  SearchResponse,
  StoreMemoryParams,
  StoredMemory,
  QueryMemoryParams,
  MemoryRecallResponse,
  UsageReport,
  FetchPageResult,
} from './types';

declare const process: any;
import {
  UltrademonError,
  AuthenticationError,
  RateLimitError,
  NotFoundError,
  ValidationError,
  APIError,
} from './errors';
import { SearchService } from './services/search';
import { MemoryService } from './services/memory';
import { KeysService } from './services/keys';
import { ToolsService } from './services/tools';

const DEFAULT_BASE_URL = 'https://ultrasearch-api.aaronvanoss.workers.dev';
const DEFAULT_TIMEOUT_MS = 30000;

export class Ultrademon {
  public readonly search: SearchService;
  public readonly memory: MemoryService;
  public readonly keys: KeysService;
  public readonly tools: ToolsService;

  private readonly apiKey?: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly customFetch: typeof fetch;

  constructor(options: UltrademonOptions = {}) {
    const envKey = typeof process !== 'undefined' && process.env ? process.env.ULTRADEMON_API_KEY : undefined;
    const envUrl = typeof process !== 'undefined' && process.env ? process.env.ULTRADEMON_BASE_URL : undefined;

    this.apiKey = options.apiKey || envKey;
    this.baseUrl = (options.baseUrl || envUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.customFetch = options.fetch ?? globalThis.fetch;

    const requestFn = this.request.bind(this);
    this.search = new SearchService(requestFn);
    this.memory = new MemoryService(requestFn);
    this.keys = new KeysService(requestFn);
    this.tools = new ToolsService(this.search, this.memory);
  }

  /**
   * One-line search shortcut across the edge network.
   */
  async searchWeb(query: string, mode: 1 | 2 | 3 = 1, numResults: number = 10): Promise<SearchResponse> {
    return this.search.query({ query, mode, numResults });
  }

  /**
   * One-line instant search (<15ms).
   */
  async instantSearch(query: string, numResults: number = 10): Promise<SearchResponse> {
    return this.search.instant(query, numResults);
  }

  /**
   * One-line deep research search.
   */
  async deepSearch(query: string, numResults: number = 10): Promise<SearchResponse> {
    return this.search.deep(query, numResults);
  }

  /**
   * Extract clean text content from a web page.
   */
  async fetchPage(url: string): Promise<FetchPageResult> {
    return this.search.fetch(url);
  }

  /**
   * One-line persistent memory storage across 4 scales (ephemeral, entity, cognitive, collective).
   */
  async storeMemory(content: string, options?: Omit<StoreMemoryParams, 'content'>): Promise<StoredMemory> {
    return this.memory.store({ content, ...options });
  }

  /**
   * One-line memory recall via BM25 relevance matching.
   */
  async recallMemory(query: string, limit: number = 5, containerTag: string = 'default'): Promise<MemoryRecallResponse> {
    return this.memory.recall({ query, limit, containerTag });
  }

  /**
   * Check API key quota and daily request consumption.
   */
  async usage(): Promise<UsageReport> {
    return this.keys.usage();
  }

  /**
   * Internal HTTP execution wrapper with standard error classification and timeout.
   */
  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    const headers = new Headers(init.headers || {});

    if (!headers.has('Content-Type') && init.body && typeof init.body === 'string') {
      headers.set('Content-Type', 'application/json');
    }

    if (this.apiKey && !headers.has('X-API-Key')) {
      headers.set('X-API-Key', this.apiKey);
    }
    if (this.apiKey && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${this.apiKey}`);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.customFetch(url, {
        ...init,
        headers,
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = isJson ? await response.json() : await response.text();

      if (!response.ok) {
        const errorMessage = (typeof data === 'object' && data !== null && 'error' in data)
          ? String((data as { error: unknown }).error)
          : (typeof data === 'string' ? data : `HTTP ${response.status} ${response.statusText}`);

        if (response.status === 401 || response.status === 403) {
          throw new AuthenticationError(errorMessage, response.status, data);
        }
        if (response.status === 429) {
          throw new RateLimitError(errorMessage, response.status, data);
        }
        if (response.status === 404) {
          throw new NotFoundError(errorMessage, response.status, data);
        }
        if (response.status === 400) {
          throw new ValidationError(errorMessage, response.status, data);
        }
        if (response.status >= 500) {
          throw new APIError(errorMessage, response.status, data);
        }
        throw new UltrademonError(errorMessage, response.status, data);
      }

      return data as T;
    } finally {
      clearTimeout(timeout);
    }
  }
}
