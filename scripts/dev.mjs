import { spawn } from 'node:child_process';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const children = [
  spawn(npmCmd, ['run', 'dev:server'], { cwd: rootDir, stdio: 'inherit', shell: false }),
  spawn(npmCmd, ['run', 'dev:client'], { cwd: rootDir, stdio: 'inherit', shell: false }),
];

let exiting = false;
function shutdown(signal) {
  if (exiting) return;
  exiting = true;
  for (const child of children) {
    if (!child.killed) {
      child.kill(signal);
    }
  }
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

for (const child of children) {
  child.on('exit', (code) => {
    if (!exiting && code && code !== 0) {
      shutdown('SIGTERM');
    }
  });
}
