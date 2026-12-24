import { Provider } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema/index.js';
import * as dotenv from 'dotenv';
import { existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { assertLocalDemoConfig, localDatabaseUrl } from '../demo-config.js';

const candidateEnvPaths = [
  fileURLToPath(new URL('../../.env', import.meta.url)),
  fileURLToPath(new URL('../../../../.env', import.meta.url)),
];
for (const p of candidateEnvPaths) {
  if (existsSync(p)) {
    dotenv.config({ path: p });
  }
}

export const DATABASE_CONNECTION = 'DATABASE_CONNECTION';

export const databaseProvider: Provider = {
  provide: DATABASE_CONNECTION,
  useFactory: () => {
    assertLocalDemoConfig(process.env);
    const connectionString = localDatabaseUrl(process.env.DATABASE_URL);
    const queryClient = postgres(connectionString);
    return drizzle(queryClient, { schema });
  },
};
