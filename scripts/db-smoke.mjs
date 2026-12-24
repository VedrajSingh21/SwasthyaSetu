// Run only against a newly initialized and seeded synthetic PostgreSQL database.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import postgres from 'postgres';
import { assertLocalDemoConfig, localDatabaseUrl } from '../services/api/dist/demo-config.js';

if (!process.env.DATABASE_URL) throw new Error('Explicit disposable DATABASE_URL required.');
assertLocalDemoConfig(process.env);
const dbUrl = localDatabaseUrl(process.env.DATABASE_URL);
const sql = postgres(dbUrl, { connect_timeout: 5 });
let child;
try {
  const [counts] = await sql`SELECT
    (SELECT count(*)::int FROM patients) as patients,
    (SELECT count(*)::int FROM facilities) as facilities,
    (SELECT count(*)::int FROM care_requirements) as requirements,
    (SELECT count(*)::int FROM referrals) as referrals,
    (SELECT count(*)::int FROM care_journeys) as journeys`;
  assert.deepEqual(counts, { patients: 1, facilities: 3, requirements: 3, referrals: 1, journeys: 1 });
  // Read only the known fictional fixture; never print row values.
  const [patient] = await sql`SELECT id FROM patients WHERE name = 'John Doe (Demo)' AND phone IS NULL`;
  assert.ok(patient);
  const [referral] = await sql`SELECT id, status FROM referrals WHERE patient_id = ${patient.id}`;
  assert.equal(referral.status, 'BLOCKED');

  const socket = net.createServer();
  socket.listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const { port } = socket.address();
  await new Promise(resolve => socket.close(resolve));
  child = spawn(process.execPath, ['dist/main.js'], {
    cwd: new URL('../services/api/', import.meta.url),
    env: { PATH: process.env.PATH, CI: 'true', AI_PROVIDER: 'mock', DATABASE_URL: dbUrl, PORT: String(port) },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const base = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 80; attempt++) {
    if (child.exitCode !== null) throw new Error('API process terminated before liveness check.');
    try {
      const health = await fetch(base + '/health', { signal: AbortSignal.timeout(1000) });
      if (health.ok) break;
    } catch {}
    if (attempt === 79) throw new Error('API liveness timed out.');
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  async function get(path) {
    const res = await fetch(base + path, { signal: AbortSignal.timeout(5000) });
    assert.equal(res.status, 200, path);
    return res.json();
  }
  const person = await get('/patients/' + patient.id);
  assert.equal(person.id, patient.id);
  const referrals = await get('/patients/' + patient.id + '/referrals');
  assert.ok(referrals.some(r => r.id === referral.id && r.status === 'BLOCKED'));
  const facilities = await get('/facilities');
  assert.equal(facilities.length, 3);
  const interop = await get('/interoperability/patients/' + patient.id);
  assert.equal(interop.resourceType, 'Patient');
  assert.match(interop.identifier[0].description, /not an ABHA identifier/i);
  console.log('Synthetic PostgreSQL fixture counts and actual patient/referral/facility/FHIR-shaped HTTP reads passed.');
} finally {
  child?.kill();
  await sql.end();
}
