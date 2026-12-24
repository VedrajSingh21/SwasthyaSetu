import postgres from 'postgres';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { assertLocalDemoConfig, localDatabaseUrl } from '../demo-config.js';

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });
dotenv.config({ path: fileURLToPath(new URL('../../../../.env', import.meta.url)) });
assertLocalDemoConfig(process.env);
const sql = postgres(localDatabaseUrl(process.env.DATABASE_URL), { connect_timeout: 5 });

// Only initialize a fresh demo database; never migrate or overwrite existing records.
try {
  await sql.begin(async (tx) => {
    const tables = await tx`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`;
    if (tables.length) throw new Error('Demo database is not empty; create a new disposable database.');

    // Explicitly include the two historical enum changes that were absent from the Drizzle journal.
    for (const name of ['0000_cool_sentry.sql', '0001_care_journey_stages.sql', '0002_requirement_type_followup.sql']) {
      const content = await readFile(new URL(`./migrations/${name}`, import.meta.url), 'utf8');
      await tx.unsafe(content).simple();
    }
    const tablesAfter = await tx`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`;
    if (tablesAfter.length !== 17) throw new Error('Unexpected table count after demo initialization.');
    console.log('Initialized 17 tables in the disposable demo database.');
  });
} catch {
  console.error('Demo database initialization failed. Verify an empty local database and connection settings.');
  process.exitCode = 1;
} finally {
  await sql.end();
}
