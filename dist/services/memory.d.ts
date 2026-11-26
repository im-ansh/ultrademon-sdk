import type { StoreMemoryParams, StoredMemory, QueryMemoryParams, MemoryRecallResponse, MemoryStats } from '../types';
export declare class MemoryService {
    private readonly request;
    constructor(request: <T>(path: string, options?: RequestInit) => Promise<T>);
    /**
     * Store agent knowledge into sovereign SQLite FTS5 across scales.
     */
    store(params: StoreMemoryParams): Promise<StoredMemory>;
    /**
     * Recall relevant memories matching query via BM25 relevance.
     */
    recall(params: QueryMemoryParams): Promise<MemoryRecallResponse>;
    /**
     * List stored memories in a container namespace.
     */
    list(options?: {
        containerTag?: string;
        limit?: number;
        category?: string;
    }): Promise<StoredMemory[]>;
    /**
     * Delete memory item by ID.
     */
    delete(memoryId: string): Promise<boolean>;
    /**
     * Fetch memory index and storage statistics.
     */
    stats(): Promise<MemoryStats>;
}
