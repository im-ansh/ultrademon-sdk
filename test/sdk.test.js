const test = require('node:test');
const assert = require('node:assert');
const { Ultrademon, ValidationError, AuthenticationError } = require('../dist/index.js');

test('Ultrademon Client Initialization', () => {
  const client = new Ultrademon({
    apiKey: 'ud_test_key_123',
    baseUrl: 'https://mock.ultrademon.site',
  });

  assert.ok(client.search, 'SearchService should be defined');
  assert.ok(client.memory, 'MemoryService should be defined');
  assert.ok(client.keys, 'KeysService should be defined');
  assert.ok(client.tools, 'ToolsService should be defined');
});

test('Validation: Empty Search Query Throws ValidationError', async () => {
  const client = new Ultrademon({ apiKey: 'ud_test' });
  await assert.rejects(
    async () => {
      await client.searchWeb('');
    },
    (err) => err instanceof ValidationError
  );
});

test('Validation: Empty Memory Content Throws ValidationError', async () => {
  const client = new Ultrademon({ apiKey: 'ud_test' });
  await assert.rejects(
    async () => {
      await client.storeMemory('');
    },
    (err) => err instanceof ValidationError
  );
});

test('Tools Service: Vercel AI SDK tool definitions structure', () => {
  const client = new Ultrademon({ apiKey: 'ud_test' });
  const tools = client.tools.all;

  assert.ok(tools.ultrademon_search, 'ultrademon_search tool must exist');
  assert.ok(tools.memory_store, 'memory_store tool must exist');
  assert.ok(tools.memory_recall, 'memory_recall tool must exist');
  assert.strictEqual(typeof tools.ultrademon_search.execute, 'function');
  assert.strictEqual(typeof tools.memory_store.execute, 'function');
  assert.strictEqual(typeof tools.memory_recall.execute, 'function');
});

test('Tools Service: OpenAI tool definitions structure', () => {
  const client = new Ultrademon({ apiKey: 'ud_test' });
  const tools = client.tools.openai;

  assert.strictEqual(Array.isArray(tools), true);
  assert.strictEqual(tools.length, 3);
  assert.strictEqual(tools[0].type, 'function');
  assert.strictEqual(tools[0].function.name, 'ultrademon_search');
});

test('Tools Service: Anthropic tool definitions structure', () => {
  const client = new Ultrademon({ apiKey: 'ud_test' });
  const tools = client.tools.anthropic;

  assert.strictEqual(Array.isArray(tools), true);
  assert.strictEqual(tools.length, 3);
  assert.strictEqual(tools[0].name, 'ultrademon_search');
  assert.ok(tools[0].input_schema);
});

test('Mock Request Execution: Search Mock', async () => {
  const mockFetch = async (url, init) => {
    return {
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        query: 'test query',
        mode: 1,
        results: [
          {
            title: 'Test Title',
            url: 'https://example.com/test',
            snippet: 'Test Snippet',
            score: 0.95,
          },
        ],
        latency_ms: 8.5,
      }),
    };
  };

  const client = new Ultrademon({
    apiKey: 'ud_test',
    fetch: mockFetch,
  });

  const res = await client.searchWeb('test query');
  assert.strictEqual(res.count, 1);
  assert.strictEqual(res.results[0].title, 'Test Title');
  assert.strictEqual(res.latency_ms, 8.5);
});

test('Mock Request Execution: Memory Store and Recall across Scales', async () => {
  const mockFetch = async (url, init) => {
    const body = JSON.parse(init.body);
    if (url.includes('/v1/memory/query')) {
      return {
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          query: body.query,
          memories: [
            {
              memory_id: 'mem_123',
              content: 'Database on Cloudflare D1',
              score: 0.88,
              category: 'infra',
              scale: 'entity',
            },
          ],
        }),
      };
    }
    return {
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        status: 'stored',
        memory: {
          memory_id: 'mem_123',
          content: body.content,
          category: body.category,
          scale: body.scale,
        },
      }),
    };
  };

  const client = new Ultrademon({
    apiKey: 'ud_test',
    fetch: mockFetch,
  });

  const stored = await client.storeMemory('Database on Cloudflare D1', {
    category: 'infra',
    scale: 'entity',
  });
  assert.strictEqual(stored.memory_id, 'mem_123');
  assert.strictEqual(stored.scale, 'entity');

  const recalled = await client.recallMemory('Where is database?');
  assert.strictEqual(recalled.count, 1);
  assert.strictEqual(recalled.memories[0].scale, 'entity');
});
