import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';
import { localDatabaseUrl } from './dist/demo-config.js';
dotenv.config({ path: '.env' });
dotenv.config({ path: '../../.env' });

export default defineConfig({
  schema: './dist/database/schema/index.js',
  out: './src/database/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: localDatabaseUrl(process.env.DATABASE_URL),
  },
});
