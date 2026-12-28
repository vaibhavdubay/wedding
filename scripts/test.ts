/**
 * Runs the unit tests. VS Code may open this folder as c:\ rather than C:\, and Vitest then loads itself twice and
 * fails, so it is started here from the folder's true name.
 */
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';

const folder = realpathSync.native('.');
const vitest = join(folder, 'node_modules/vitest/vitest.mjs');
const { status } = spawnSync(process.execPath, [vitest, 'run', 'tests', ...process.argv.slice(2)], { cwd: folder, stdio: 'inherit' });
process.exit(status ?? 1);
