import path from 'node:path';
import { defineConfig } from 'prisma/config';

// Prisma 7 does not load .env on its own. Load the repo-root file when it exists
// (CI and production provide real environment variables instead).
try {
  process.loadEnvFile(path.resolve(__dirname, '../../.env'));
} catch {
  // no .env file: rely on the process environment
}

export default defineConfig({
  schema: 'prisma/schema',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
