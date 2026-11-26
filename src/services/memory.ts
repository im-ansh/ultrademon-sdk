import type {
  StoreMemoryParams,
  StoredMemory,
  QueryMemoryParams,
  MemoryRecallResponse,
  MemoryStats,
} from '../types';
import { ValidationError } from '../errors';

export class MemoryService {
  constructor(
    private readonly request: <T>(path: string, options?: RequestInit) => Promise<T>
  ) {}

  /**
   * Store agent knowledge into sovereign SQLite FTS5 across scales.
   */
  async store(params: StoreMemoryParams): Promise<StoredMemory> {
    if (!params.content || !params.content.trim()) {
      throw new ValidationError('Memory content cannot be empty.');
    }

    const res = await this.request<any>('/v1/memory', {
      method: 'POST',
      body: JSON.stringify({
        content: params.content.trim(),
        category: params.category || 'fact',
        memory_type: params.category || 'fact',
        container_tag: params.containerTag || 'default',
        metadata: params.metadata || {},
        importance: params.importance ?? 3,
        scale: params.scale || 'entity',
        tags: params.tags,
      }),
    });

    const m = res.memory || res;
    return {
      memory_id: m.memory_id || m.id || res.memory_id || '',
      content: m.content || params.content,
      category: m.category || params.category || 'fact',
      container_tag: m.container_tag || params.containerTag || 'default',
      metadata: m.metadata || params.metadata,
      importance: m.importance ?? params.importance ?? 3,
      scale: m.scale || params.scale || 'entity',
      created_at: m.created_at || Date.now(),
    };
  }

  /**
   * Recall relevant memories matching query via BM25 relevance.
   */
  async recall(params: QueryMemoryParams): Promise<MemoryRecallResponse> {
    if (!params.query || !params.query.trim()) {
      throw new ValidationError('Query parameter is required.');
    }

    const res = await this.request<any>('/v1/memory/query', {
      method: 'POST',
      body: JSON.stringify({
        query: params.query.trim(),
        container_tag: params.containerTag || 'default',
        limit: params.limit || 5,
        category: params.category,
        scale: params.scale,
      }),
    });

    const rawMemories = res.memories || res.results || [];
    return {
      query: res.query || params.query,
      count: rawMemories.length,
      memories: rawMemories.map((m: any) => ({
        memory_id: m.memory_id || m.id || '',
        content: m.content || '',
        score: typeof m.score === 'number' ? m.score : (m.rank || 0),
        category: m.category || 'fact',
        container_tag: m.container_tag || params.containerTag || 'default',
        scale: m.scale || 'entity',
        metadata: m.metadata || {},
      })),
      server_latency_ms: res.server_latency_ms || res.latency_ms,
    };
  }

  /**
   * List stored memories in a container namespace.
   */
  async list(options?: { containerTag?: string; limit?: number; category?: string }): Promise<StoredMemory[]> {
    const params = new URLSearchParams();
    if (options?.containerTag) params.set('container_tag', options.containerTag);
    if (options?.limit) params.set('limit', String(options.limit));
    if (options?.category) params.set('category', options.category);

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    const res = await this.request<any>(`/v1/memory/list${queryStr}`);
    const rawList = Array.isArray(res) ? res : (res.memories || []);

    return rawList.map((m: any) => ({
      memory_id: m.memory_id || m.id || '',
      content: m.content || '',
      category: m.category || 'fact',
      container_tag: m.container_tag || 'default',
      scale: m.scale || 'entity',
      metadata: m.metadata || {},
      importance: m.importance ?? 3,
      created_at: m.created_at,
    }));
  }

  /**
   * Delete memory item by ID.
   */
  async delete(memoryId: string): Promise<boolean> {
    if (!memoryId) {
      throw new ValidationError('memoryId parameter is required.');
    }
    const res = await this.request<{ success: boolean }>(`/v1/memory/${encodeURIComponent(memoryId)}`, {
      method: 'DELETE',
    });
    return res.success ?? true;
  }

  /**
   * Fetch memory index and storage statistics.
   */
  async stats(): Promise<MemoryStats> {
    return this.request<MemoryStats>('/v1/memory/stats');
  }
}
