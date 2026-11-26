"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  APIError: () => APIError,
  AuthenticationError: () => AuthenticationError,
  KeysService: () => KeysService,
  MemoryService: () => MemoryService,
  NotFoundError: () => NotFoundError,
  RateLimitError: () => RateLimitError,
  SearchService: () => SearchService,
  ToolsService: () => ToolsService,
  Ultrademon: () => Ultrademon,
  UltrademonError: () => UltrademonError,
  ValidationError: () => ValidationError,
  default: () => index_default
});
module.exports = __toCommonJS(index_exports);

// src/errors.ts
var UltrademonError = class extends Error {
  statusCode;
  responseBody;
  constructor(message, statusCode, responseBody) {
    super(statusCode ? `[HTTP ${statusCode}] ${message}` : message);
    this.name = "UltrademonError";
    this.statusCode = statusCode;
    this.responseBody = responseBody;
  }
};
var AuthenticationError = class extends UltrademonError {
  constructor(message, statusCode = 401, responseBody) {
    super(message, statusCode, responseBody);
    this.name = "AuthenticationError";
  }
};
var RateLimitError = class extends UltrademonError {
  constructor(message, statusCode = 429, responseBody) {
    super(message, statusCode, responseBody);
    this.name = "RateLimitError";
  }
};
var NotFoundError = class extends UltrademonError {
  constructor(message, statusCode = 404, responseBody) {
    super(message, statusCode, responseBody);
    this.name = "NotFoundError";
  }
};
var ValidationError = class extends UltrademonError {
  constructor(message, statusCode = 400, responseBody) {
    super(message, statusCode, responseBody);
    this.name = "ValidationError";
  }
};
var APIError = class extends UltrademonError {
  constructor(message, statusCode = 500, responseBody) {
    super(message, statusCode, responseBody);
    this.name = "APIError";
  }
};

// src/services/search.ts
var SearchService = class {
  constructor(request) {
    this.request = request;
  }
  request;
  /**
   * Execute an UltraSearch query across the global Anycast edge network.
   */
  async query(params) {
    if (!params.query || !params.query.trim()) {
      throw new ValidationError("Search query parameter is required.");
    }
    const res = await this.request("/v1/search", {
      method: "POST",
      body: JSON.stringify({
        query: params.query.trim(),
        mode: params.mode ?? 1,
        num_results: params.numResults ?? 10,
        use_cache: params.useCache ?? true,
        country: params.country
      })
    });
    const rawResults = res.results || res.items || [];
    return {
      query: res.query || params.query,
      mode: res.mode || params.mode || 1,
      count: rawResults.length,
      results: rawResults.map((r) => ({
        title: r.title || "",
        url: r.url || "",
        snippet: r.snippet || r.description || "",
        score: typeof r.score === "number" ? r.score : r.bm25_score,
        published_at: r.published_at,
        metadata: r.metadata || {}
      })),
      latency_ms: res.latency_ms || res.server_latency_ms,
      cached: Boolean(res.cached)
    };
  }
  /**
   * Mode 1: Instant sub-15ms edge search.
   */
  async instant(query, numResults = 10) {
    return this.query({ query, mode: 1, numResults });
  }
  /**
   * Mode 2: Standard hybrid BM25 + PageRank edge search.
   */
  async standard(query, numResults = 10) {
    return this.query({ query, mode: 2, numResults });
  }
  /**
   * Mode 3: Multi-pass deep semantic research.
   */
  async deep(query, numResults = 10) {
    return this.query({ query, mode: 3, numResults });
  }
  /**
   * Fetch and extract clean text content from any public URL.
   */
  async fetch(url) {
    if (!url || !url.trim()) {
      throw new ValidationError("URL parameter is required.");
    }
    return this.request("/v1/search/fetch", {
      method: "POST",
      body: JSON.stringify({ url: url.trim() })
    });
  }
};

// src/services/memory.ts
var MemoryService = class {
  constructor(request) {
    this.request = request;
  }
  request;
  /**
   * Store agent knowledge into sovereign SQLite FTS5 across scales.
   */
  async store(params) {
    if (!params.content || !params.content.trim()) {
      throw new ValidationError("Memory content cannot be empty.");
    }
    const res = await this.request("/v1/memory", {
      method: "POST",
      body: JSON.stringify({
        content: params.content.trim(),
        category: params.category || "fact",
        memory_type: params.category || "fact",
        container_tag: params.containerTag || "default",
        metadata: params.metadata || {},
        importance: params.importance ?? 3,
        scale: params.scale || "entity",
        tags: params.tags
      })
    });
    const m = res.memory || res;
    return {
      memory_id: m.memory_id || m.id || res.memory_id || "",
      content: m.content || params.content,
      category: m.category || params.category || "fact",
      container_tag: m.container_tag || params.containerTag || "default",
      metadata: m.metadata || params.metadata,
      importance: m.importance ?? params.importance ?? 3,
      scale: m.scale || params.scale || "entity",
      created_at: m.created_at || Date.now()
    };
  }
  /**
   * Recall relevant memories matching query via BM25 relevance.
   */
  async recall(params) {
    if (!params.query || !params.query.trim()) {
      throw new ValidationError("Query parameter is required.");
    }
    const res = await this.request("/v1/memory/query", {
      method: "POST",
      body: JSON.stringify({
        query: params.query.trim(),
        container_tag: params.containerTag || "default",
        limit: params.limit || 5,
        category: params.category,
        scale: params.scale
      })
    });
    const rawMemories = res.memories || res.results || [];
    return {
      query: res.query || params.query,
      count: rawMemories.length,
      memories: rawMemories.map((m) => ({
        memory_id: m.memory_id || m.id || "",
        content: m.content || "",
        score: typeof m.score === "number" ? m.score : m.rank || 0,
        category: m.category || "fact",
        container_tag: m.container_tag || params.containerTag || "default",
        scale: m.scale || "entity",
        metadata: m.metadata || {}
      })),
      server_latency_ms: res.server_latency_ms || res.latency_ms
    };
  }
  /**
   * List stored memories in a container namespace.
   */
  async list(options) {
    const params = new URLSearchParams();
    if (options?.containerTag) params.set("container_tag", options.containerTag);
    if (options?.limit) params.set("limit", String(options.limit));
    if (options?.category) params.set("category", options.category);
    const queryStr = params.toString() ? `?${params.toString()}` : "";
    const res = await this.request(`/v1/memory/list${queryStr}`);
    const rawList = Array.isArray(res) ? res : res.memories || [];
    return rawList.map((m) => ({
      memory_id: m.memory_id || m.id || "",
      content: m.content || "",
      category: m.category || "fact",
      container_tag: m.container_tag || "default",
      scale: m.scale || "entity",
      metadata: m.metadata || {},
      importance: m.importance ?? 3,
      created_at: m.created_at
    }));
  }
  /**
   * Delete memory item by ID.
   */
  async delete(memoryId) {
    if (!memoryId) {
      throw new ValidationError("memoryId parameter is required.");
    }
    const res = await this.request(`/v1/memory/${encodeURIComponent(memoryId)}`, {
      method: "DELETE"
    });
    return res.success ?? true;
  }
  /**
   * Fetch memory index and storage statistics.
   */
  async stats() {
    return this.request("/v1/memory/stats");
  }
};

// src/services/keys.ts
var KeysService = class {
  constructor(request) {
    this.request = request;
  }
  request;
  /**
   * Fetch quota, rate limits, and request consumption for the current API key.
   */
  async usage() {
    const res = await this.request("/v1/keys/usage");
    const u = res.usage || res;
    return {
      tier: u.tier || "free",
      total_requests: u.total_requests || u.requests_today || 0,
      max_requests: u.max_requests || u.daily_limit || 1e3,
      remaining: u.remaining !== void 0 ? u.remaining : Math.max(0, (u.max_requests || 1e3) - (u.total_requests || 0)),
      rate_limited: Boolean(u.rate_limited)
    };
  }
};

// src/services/tools.ts
var ToolsService = class {
  constructor(searchService, memoryService) {
    this.searchService = searchService;
    this.memoryService = memoryService;
  }
  searchService;
  memoryService;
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
        description: "Execute sub-10ms Anycast web search across indexed edge documents.",
        parameters: {
          type: "object",
          properties: {
            query: { type: "string", description: "The search query to execute" },
            mode: { type: "number", enum: [1, 2, 3], description: "1=Instant (<15ms), 2=Standard Hybrid BM25, 3=Deep Research" },
            num_results: { type: "number", description: "Max number of results to return (default 5)" }
          },
          required: ["query"]
        },
        execute: async ({ query, mode, num_results }) => {
          const res = await this.searchService.query({ query, mode, numResults: num_results });
          return res.results.map((r) => ({ title: r.title, url: r.url, snippet: r.snippet }));
        }
      },
      memory_store: {
        description: "Store persistent agent knowledge into sovereign SQLite FTS5 for cross-session recall.",
        parameters: {
          type: "object",
          properties: {
            content: { type: "string", description: "Fact or note to remember permanently" },
            category: { type: "string", description: "Category (fact, infra, preference, task)" },
            scale: { type: "string", enum: ["ephemeral", "entity", "cognitive", "collective"], description: "Memory scale" },
            container_tag: { type: "string", description: 'Isolated workspace tag (default: "default")' }
          },
          required: ["content"]
        },
        execute: async ({ content, category, scale, container_tag }) => {
          const mem = await this.memoryService.store({
            content,
            category: category || "fact",
            scale: scale || "entity",
            containerTag: container_tag || "default"
          });
          return { status: "stored", memory_id: mem.memory_id, scale: mem.scale };
        }
      },
      memory_recall: {
        description: "Recall persistent agent memories using BM25 relevance matching.",
        parameters: {
          type: "object",
          properties: {
            query: { type: "string", description: "Semantic or keyword query to search stored memories" },
            limit: { type: "number", description: "Max results to return (default 5)" },
            container_tag: { type: "string", description: "Workspace container tag" }
          },
          required: ["query"]
        },
        execute: async ({ query, limit, container_tag }) => {
          const res = await this.memoryService.recall({
            query,
            limit: limit || 5,
            containerTag: container_tag || "default"
          });
          return res.memories.map((m) => ({ memory_id: m.memory_id, content: m.content, score: m.score }));
        }
      }
    };
  }
  /**
   * OpenAI function tool specifications.
   */
  get openai() {
    return [
      {
        type: "function",
        function: {
          name: "ultrademon_search",
          description: "Sub-10ms Anycast web search.",
          parameters: {
            type: "object",
            properties: {
              query: { type: "string", description: "Search query" },
              mode: { type: "integer", enum: [1, 2, 3], description: "Search mode: 1=Instant, 2=Standard, 3=Deep" }
            },
            required: ["query"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "memory_store",
          description: "Save permanent knowledge to SQLite FTS5 index.",
          parameters: {
            type: "object",
            properties: {
              content: { type: "string", description: "Content to store" },
              category: { type: "string", description: "Category" }
            },
            required: ["content"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "memory_recall",
          description: "Recall memories via BM25 matching.",
          parameters: {
            type: "object",
            properties: {
              query: { type: "string", description: "Recall query" }
            },
            required: ["query"]
          }
        }
      }
    ];
  }
  /**
   * Anthropic Claude tool specifications.
   */
  get anthropic() {
    return [
      {
        name: "ultrademon_search",
        description: "Sub-10ms Anycast web search.",
        input_schema: {
          type: "object",
          properties: {
            query: { type: "string", description: "Search query" },
            mode: { type: "integer", enum: [1, 2, 3] }
          },
          required: ["query"]
        }
      },
      {
        name: "memory_store",
        description: "Save permanent knowledge to SQLite FTS5 index.",
        input_schema: {
          type: "object",
          properties: {
            content: { type: "string", description: "Content to store" },
            category: { type: "string" }
          },
          required: ["content"]
        }
      },
      {
        name: "memory_recall",
        description: "Recall memories via BM25 matching.",
        input_schema: {
          type: "object",
          properties: {
            query: { type: "string", description: "Recall query" }
          },
          required: ["query"]
        }
      }
    ];
  }
  /**
   * Dispatch tool call from OpenAI or Anthropic tool execution.
   */
  async handleToolCall(name, args) {
    switch (name) {
      case "ultrademon_search":
        return this.searchService.query({ query: args.query, mode: args.mode });
      case "memory_store":
        return this.memoryService.store({ content: args.content, category: args.category, scale: args.scale });
      case "memory_recall":
        return this.memoryService.recall({ query: args.query, limit: args.limit });
      default:
        throw new Error(`Unknown UltraDemon tool: ${name}`);
    }
  }
};

// src/client.ts
var DEFAULT_BASE_URL = "https://ultrasearch-api.aaronvanoss.workers.dev";
var DEFAULT_TIMEOUT_MS = 3e4;
var Ultrademon = class {
  search;
  memory;
  keys;
  tools;
  apiKey;
  baseUrl;
  timeoutMs;
  customFetch;
  constructor(options = {}) {
    const envKey = typeof process !== "undefined" && process.env ? process.env.ULTRADEMON_API_KEY : void 0;
    const envUrl = typeof process !== "undefined" && process.env ? process.env.ULTRADEMON_BASE_URL : void 0;
    this.apiKey = options.apiKey || envKey;
    this.baseUrl = (options.baseUrl || envUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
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
  async searchWeb(query, mode = 1, numResults = 10) {
    return this.search.query({ query, mode, numResults });
  }
  /**
   * One-line instant search (<15ms).
   */
  async instantSearch(query, numResults = 10) {
    return this.search.instant(query, numResults);
  }
  /**
   * One-line deep research search.
   */
  async deepSearch(query, numResults = 10) {
    return this.search.deep(query, numResults);
  }
  /**
   * Extract clean text content from a web page.
   */
  async fetchPage(url) {
    return this.search.fetch(url);
  }
  /**
   * One-line persistent memory storage across 4 scales (ephemeral, entity, cognitive, collective).
   */
  async storeMemory(content, options) {
    return this.memory.store({ content, ...options });
  }
  /**
   * One-line memory recall via BM25 relevance matching.
   */
  async recallMemory(query, limit = 5, containerTag = "default") {
    return this.memory.recall({ query, limit, containerTag });
  }
  /**
   * Check API key quota and daily request consumption.
   */
  async usage() {
    return this.keys.usage();
  }
  /**
   * Internal HTTP execution wrapper with standard error classification and timeout.
   */
  async request(path, init = {}) {
    const url = `${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
    const headers = new Headers(init.headers || {});
    if (!headers.has("Content-Type") && init.body && typeof init.body === "string") {
      headers.set("Content-Type", "application/json");
    }
    if (this.apiKey && !headers.has("X-API-Key")) {
      headers.set("X-API-Key", this.apiKey);
    }
    if (this.apiKey && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${this.apiKey}`);
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.customFetch(url, {
        ...init,
        headers,
        signal: controller.signal
      });
      const contentType = response.headers.get("content-type") || "";
      const isJson = contentType.includes("application/json");
      const data = isJson ? await response.json() : await response.text();
      if (!response.ok) {
        const errorMessage = typeof data === "object" && data !== null && "error" in data ? String(data.error) : typeof data === "string" ? data : `HTTP ${response.status} ${response.statusText}`;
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
      return data;
    } finally {
      clearTimeout(timeout);
    }
  }
};

// src/index.ts
var index_default = Ultrademon;
