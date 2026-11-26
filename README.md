# ultrademon

Official TypeScript and JavaScript SDK for UltraDemon: Sub-10ms Anycast Web Search, Sovereign SQLite FTS5 Persistent Agent Memory, and 1-Line AI Tool Adapters.

## Installation

```bash
npm install ultrademon
# or
pnpm add ultrademon
# or
bun add ultrademon
```

## Quickstart

```typescript
import { Ultrademon } from 'ultrademon';

const ud = new Ultrademon({ apiKey: process.env.ULTRADEMON_API_KEY });

// 1. Instant Sub-15ms Web Search
const search = await ud.instantSearch('Frankfurt data center latency');
console.log(search.results[0].title, search.results[0].url);

// 2. Persistent Memory (Sovereign SQLite FTS5)
await ud.storeMemory('Production database is hosted on Cloudflare D1 in Frankfurt', {
  category: 'infra',
  scale: 'entity', // ephemeral, entity, cognitive, or collective
});

// 3. Recall Knowledge via BM25 Matching
const memories = await ud.recallMemory('Where is our database hosted?');
console.log(memories.memories[0].content);
```

## 1-Line AI Agent Tool Integration

UltraDemon provides native tool adapters so AI agents can execute search and memory retrieval with zero boilerplate.

### Vercel AI SDK (`ai` package)

```typescript
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { Ultrademon } from 'ultrademon';

const ud = new Ultrademon();

const { text } = await generateText({
  model: openai('gpt-4o'),
  tools: ud.tools.all, // Automatically binds ultrademon_search, memory_store, and memory_recall
  prompt: 'Research the latest developments in AI memory and save the top facts.',
});
```

### OpenAI Function Calling

```typescript
import OpenAI from 'openai';
import { Ultrademon } from 'ultrademon';

const openaiClient = new OpenAI();
const ud = new Ultrademon();

const response = await openaiClient.chat.completions.create({
  model: 'gpt-4o',
  messages: [{ role: 'user', content: 'What are our infrastructure endpoints?' }],
  tools: ud.tools.openai,
});

// Handle tool calls in 1 line:
for (const toolCall of response.choices[0].message.tool_calls || []) {
  const result = await ud.tools.handleToolCall(
    toolCall.function.name,
    JSON.parse(toolCall.function.arguments)
  );
  console.log(result);
}
```

### Anthropic Claude Tools

```typescript
import Anthropic from '@anthropic-ai/sdk';
import { Ultrademon } from 'ultrademon';

const anthropic = new Anthropic();
const ud = new Ultrademon();

const msg = await anthropic.messages.create({
  model: 'claude-3-5-sonnet-20241022',
  max_tokens: 1024,
  tools: ud.tools.anthropic,
  messages: [{ role: 'user', content: 'Look up recent edge database benchmarks.' }],
});
```

## Memory Scales

UltraDemon organizes persistent knowledge across four distinct cognitive scales:

| Scale | Latency | Scope & Lifetime | Description |
| :--- | :--- | :--- | :--- |
| `ephemeral` | <0.8ms | Single task / execution | In-memory V8 cache for active reasoning scratchpads. |
| `entity` | <2.1ms | Project / user entity | Partitioned KV memory for user preferences and configs. |
| `cognitive` | <3.8ms | Persistent session | Execution graph state and decision tree persistence. |
| `collective` | <11.2ms | Global agent swarm | Cross-session consensus knowledge indexed via SQLite FTS5. |

```typescript
// Example: Storing at cognitive scale
await ud.storeMemory('Decision: migrate reservation slots to auto-scaling', {
  scale: 'cognitive',
  category: 'architecture',
});
```

## CLI Usage

```bash
# Web search
npx ultrademon search "SQLite FTS5 BM25" --mode 1

# Store knowledge
npx ultrademon memory store "Primary server is in Frankfurt" --category infra --scale entity

# Recall knowledge
npx ultrademon memory recall "server location"

# Quota telemetry
npx ultrademon usage
```

## License

MIT
