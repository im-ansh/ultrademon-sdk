#!/usr/bin/env node

const { Ultrademon } = require('../dist/index.js');

const argv = process.argv.slice(2);
const command = argv[0];

function printHelp() {
  console.log(`
UltraDemon CLI: Autonomous Agent Memory & Sub-10ms Edge Search

Usage:
  npx ultrademon search <query> [--mode 1|2|3] [--limit 5]
  npx ultrademon memory store <content> [--category fact] [--scale entity]
  npx ultrademon memory recall <query> [--limit 5]
  npx ultrademon usage

Environment:
  ULTRADEMON_API_KEY     Your UltraDemon API Key
  ULTRADEMON_BASE_URL    API Base URL (optional)
`);
}

async function main() {
  if (!command || command === '--help' || command === '-h' || command === 'help') {
    printHelp();
    return;
  }

  const client = new Ultrademon();

  try {
    if (command === 'search') {
      const query = argv[1];
      if (!query) {
        console.error('Error: Search query required. Example: ultrademon search "Frankfurt latency"');
        process.exit(1);
      }
      const modeIdx = argv.indexOf('--mode');
      const mode = modeIdx !== -1 ? parseInt(argv[modeIdx + 1], 10) : 1;
      const limitIdx = argv.indexOf('--limit');
      const limit = limitIdx !== -1 ? parseInt(argv[limitIdx + 1], 10) : 5;

      const res = await client.searchWeb(query, mode, limit);
      console.log(`\nUltraSearch (${res.count} results, ${res.latency_ms || 0}ms):\n`);
      res.results.forEach((r, idx) => {
        console.log(`[${idx + 1}] ${r.title}`);
        console.log(`    URL:     ${r.url}`);
        console.log(`    Snippet: ${r.snippet.slice(0, 140)}...\n`);
      });

    } else if (command === 'memory') {
      const sub = argv[1];
      if (sub === 'store') {
        const content = argv[2];
        if (!content) {
          console.error('Error: Content required. Example: ultrademon memory store "Server DB in Frankfurt"');
          process.exit(1);
        }
        const catIdx = argv.indexOf('--category');
        const category = catIdx !== -1 ? argv[catIdx + 1] : 'fact';
        const scaleIdx = argv.indexOf('--scale');
        const scale = scaleIdx !== -1 ? argv[scaleIdx + 1] : 'entity';

        const mem = await client.storeMemory(content, { category, scale });
        console.log(`Memory stored successfully:\n  ID:        ${mem.memory_id}\n  Scale:     ${mem.scale}\n  Category:  ${mem.category}`);

      } else if (sub === 'recall') {
        const query = argv[2];
        if (!query) {
          console.error('Error: Query required. Example: ultrademon memory recall "database location"');
          process.exit(1);
        }
        const limitIdx = argv.indexOf('--limit');
        const limit = limitIdx !== -1 ? parseInt(argv[limitIdx + 1], 10) : 5;

        const res = await client.recallMemory(query, limit);
        console.log(`\nRecalled ${res.count} memories:\n`);
        res.memories.forEach((m, idx) => {
          console.log(`[${idx + 1}] ID: ${m.memory_id} (Score: ${(m.score || 0).toFixed(2)}, Scale: ${m.scale})`);
          console.log(`    ${m.content}\n`);
        });

      } else {
        console.error(`Unknown memory subcommand: ${sub}. Use "store" or "recall".`);
        process.exit(1);
      }

    } else if (command === 'usage') {
      const u = await client.usage();
      console.log(`\nUltraDemon Key Quota Telemetry:`);
      console.log(`  Tier:           ${u.tier}`);
      console.log(`  Requests Today: ${u.total_requests} / ${u.max_requests}`);
      console.log(`  Remaining:      ${u.remaining}`);
      console.log(`  Rate Limited:   ${u.rate_limited ? 'Yes' : 'No'}\n`);

    } else {
      console.error(`Unknown command: ${command}`);
      printHelp();
      process.exit(1);
    }

  } catch (err) {
    console.error(`\nError: ${err.message}\n`);
    process.exit(1);
  }
}

main();
