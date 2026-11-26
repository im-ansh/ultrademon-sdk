const { build } = require('esbuild');
const { execSync } = require('child_process');
const fs = require('fs');

async function runBuild() {
  console.log('[build] Cleaning dist directory...');
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true, force: true });
  }
  fs.mkdirSync('dist', { recursive: true });

  console.log('[build] Emitting TypeScript declaration files...');
  execSync('npx tsc --project tsconfig.json', { stdio: 'inherit' });

  console.log('[build] Bundling CommonJS (dist/index.js)...');
  await build({
    entryPoints: ['src/index.ts'],
    outfile: 'dist/index.js',
    bundle: true,
    platform: 'neutral',
    format: 'cjs',
    sourcemap: false,
    minify: false,
    target: ['node18', 'es2022'],
  });

  console.log('[build] Bundling ESM (dist/index.mjs)...');
  await build({
    entryPoints: ['src/index.ts'],
    outfile: 'dist/index.mjs',
    bundle: true,
    platform: 'neutral',
    format: 'esm',
    sourcemap: false,
    minify: false,
    target: ['node18', 'es2022'],
  });

  console.log('[build] Build completed successfully.');
}

runBuild().catch((err) => {
  console.error('[build] Failed:', err);
  process.exit(1);
});
