import { Ultrademon } from './client';

export { Ultrademon };
export {
  UltrademonError,
  AuthenticationError,
  RateLimitError,
  NotFoundError,
  ValidationError,
  APIError,
} from './errors';
export type {
  UltrademonOptions,
  SearchMode,
  SearchParams,
  SearchResultItem,
  SearchResponse,
  FetchPageResult,
  MemoryScale,
  StoreMemoryParams,
  StoredMemory,
  QueryMemoryParams,
  MemoryRecallItem,
  MemoryRecallResponse,
  MemoryStats,
  UsageReport,
  AIToolDefinition,
} from './types';
export { SearchService } from './services/search';
export { MemoryService } from './services/memory';
export { KeysService } from './services/keys';
export { ToolsService } from './services/tools';

export default Ultrademon;
