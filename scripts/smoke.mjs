// Start actual built API and Vite preview against an isolated no-key environment.
// Health is process liveness, not verification of database connectivity.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import assert from 'node:assert/strict';

const repo = new URL('../', import.meta.url);
const env = {
  PATH: process.env.PATH,
  ...(process.platform === 'win32' ? { SystemRoot: process.env.SystemRoot } : {}),
  CI: 'true',
  NODE_ENV: 'development',
  AI_PROVIDER: 'mock',
  DATABASE_URL: 'postgresql://postgres:password@127.0.0.1:5432/swasthyasetu_demo',
  TURBO_TELEMETRY_DISABLED: '1',
};
const children = [];
async function freePort() {
  const server = net.createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}
function start(args, cwd, extra = {}) {
  const child = spawn(process.execPath, args, { cwd, env: { ...env, ...extra }, stdio: ['ignore', 'inherit', 'inherit'] });
  children.push(child);
  return child;
}
async function waitFor(url, child) {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (child.exitCode !== null) throw new Error(`Server exited: ${child.exitCode}`);
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return response;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error(`No successful response from ${url}`);
}
try {
  const apiPort = await freePort();
  const api = start(['dist/main.js'], new URL('services/api/', repo), { PORT: String(apiPort) });
  const health = await waitFor(`http://127.0.0.1:${apiPort}/health`, api);
  assert.deepEqual(await health.json(), { status: 'ok' });
  const webPort = await freePort();
  const web = start(['../../node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(webPort), '--strictPort'], new URL('apps/web/', repo));
  const html = await waitFor(`http://127.0.0.1:${webPort}/login`, web);
  assert.match(await html.text(), /id="root"/);
  console.log('Built API health and web preview smoke passed.');
} finally {
  for (const child of children) child.kill();
}
