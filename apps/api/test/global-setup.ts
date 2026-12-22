import { execFileSync } from 'node:child_process';
import { useTestEnvironment } from './test-env';

/** Applies migrations to the test database once before the run. */
export default function setup(): void {
  useTestEnvironment();
  execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy'], {
    cwd: process.cwd(),
    env: process.env,
    stdio: 'pipe',
  });
}
