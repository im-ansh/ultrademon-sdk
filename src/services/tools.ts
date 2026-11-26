import type { SearchService } from './search';
import type { MemoryService } from './memory';

export class ToolsService {
  constructor(
    private readonly searchService: SearchService,
    private readonly memoryService: MemoryService
  ) {}

  /**
   * Universal tool definitions compatible with Vercel AI SDK (ai package).
   *
   * Usage:
   * const { text } = await generateText({
   *   model: openai('gpt-4o'),
   *   tools: ud.tools.all,
   *   prompt: 'Find recent tech news and store the findings.'
   * });
   */
  get all() {
    return {
      ultrademon_search: {
        description: 'Execute sub-10ms Anycast web search across indexed edge documents.',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'The search query to execute' },
            mode: { type: 'number', enum: [1, 2, 3], description: '1=Instant (<15ms), 2=Standard Hybrid BM25, 3=Deep Research' },
            num_results: { type: 'number', description: 'Max number of results to return (default 5)' },
          },
          required: ['query'],
        },
        execute: async ({ query, mode, num_results }: { query: string; mode?: 1 | 2 | 3; num_results?: number }) => {
          const res = await this.searchService.query({ query, mode, numResults: num_results });
          return res.results.map(r => ({ title: r.title, url: r.url, snippet: r.snippet }));
        },
      },
      memory_store: {
        description: 'Store persistent agent knowledge into sovereign SQLite FTS5 for cross-session recall.',
        parameters: {
          type: 'object',
          properties: {
            content: { type: 'string', description: 'Fact or note to remember permanently' },
            category: { type: 'string', description: 'Category (fact, infra, preference, task)' },
            scale: { type: 'string', enum: ['ephemeral', 'entity', 'cognitive', 'collective'], description: 'Memory scale' },
            container_tag: { type: 'string', description: 'Isolated workspace tag (default: "default")' },
          },
          required: ['content'],
        },
        execute: async ({ content, category, scale, container_tag }: { content: string; category?: string; scale?: any; container_tag?: string }) => {
          const mem = await this.memoryService.store({
            content,
            category: category || 'fact',
            scale: scale || 'entity',
            containerTag: container_tag || 'default',
          });
          return { status: 'stored', memory_id: mem.memory_id, scale: mem.scale };
        },
      },
      memory_recall: {
        description: 'Recall persistent agent memories using BM25 relevance matching.',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Semantic or keyword query to search stored memories' },
            limit: { type: 'number', description: 'Max results to return (default 5)' },
            container_tag: { type: 'string', description: 'Workspace container tag' },
          },
          required: ['query'],
        },
        execute: async ({ query, limit, container_tag }: { query: string; limit?: number; container_tag?: string }) => {
          const res = await this.memoryService.recall({
            query,
            limit: limit || 5,
            containerTag: container_tag || 'default',
          });
          return res.memories.map(m => ({ memory_id: m.memory_id, content: m.content, score: m.score }));
        },
      },
    };
  }

  /**
   * OpenAI function tool specifications.
   */
  get openai() {
    return [
      {
        type: 'function' as const,
        function: {
          name: 'ultrademon_search',
          description: 'Sub-10ms Anycast web search.',
          parameters: {
            type: 'object',
            properties: {
              query: { type: 'string', description: 'Search query' },
              mode: { type: 'integer', enum: [1, 2, 3], description: 'Search mode: 1=Instant, 2=Standard, 3=Deep' },
            },
            required: ['query'],
          },
        },
      },
      {
        type: 'function' as const,
        function: {
          name: 'memory_store',
          description: 'Save permanent knowledge to SQLite FTS5 index.',
          parameters: {
            type: 'object',
            properties: {
              content: { type: 'string', description: 'Content to store' },
              category: { type: 'string', description: 'Category' },
            },
            required: ['content'],
          },
        },
      },
      {
        type: 'function' as const,
        function: {
          name: 'memory_recall',
          description: 'Recall memories via BM25 matching.',
          parameters: {
            type: 'object',
            properties: {
              query: { type: 'string', description: 'Recall query' },
            },
            required: ['query'],
          },
        },
      },
    ];
  }

  /**
   * Anthropic Claude tool specifications.
   */
  get anthropic() {
    return [
      {
        name: 'ultrademon_search',
        description: 'Sub-10ms Anycast web search.',
        input_schema: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Search query' },
            mode: { type: 'integer', enum: [1, 2, 3] },
          },
          required: ['query'],
        },
      },
      {
        name: 'memory_store',
        description: 'Save permanent knowledge to SQLite FTS5 index.',
        input_schema: {
          type: 'object',
          properties: {
            content: { type: 'string', description: 'Content to store' },
            category: { type: 'string' },
          },
          required: ['content'],
        },
      },
      {
        name: 'memory_recall',
        description: 'Recall memories via BM25 matching.',
        input_schema: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Recall query' },
          },
          required: ['query'],
        },
      },
    ];
  }

  /**
   * Dispatch tool call from OpenAI or Anthropic tool execution.
   */
  async handleToolCall(name: string, args: Record<string, any>): Promise<unknown> {
    switch (name) {
      case 'ultrademon_search':
        return this.searchService.query({ query: args.query, mode: args.mode });
      case 'memory_store':
        return this.memoryService.store({ content: args.content, category: args.category, scale: args.scale });
      case 'memory_recall':
        return this.memoryService.recall({ query: args.query, limit: args.limit });
      default:
        throw new Error(`Unknown UltraDemon tool: ${name}`);
    }
  }
}
