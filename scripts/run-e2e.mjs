import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import process from 'node:process';
import { preview } from 'vite';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const playwrightCli = path.join(
  projectRoot,
  'node_modules',
  '@playwright',
  'test',
  'cli.js',
);

// Managing Vite in-process lets Windows close the preview server cleanly.
// Playwright's webServer option can hang while tearing down a child process tree.
const server = await preview({
  root: projectRoot,
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
});

let exitCode = 1;
try {
  const child = spawn(process.execPath, [playwrightCli, 'test', ...process.argv.slice(2)], {
    cwd: projectRoot,
    env: process.env,
    stdio: 'inherit',
  });

  exitCode = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code, signal) => {
      resolve(code ?? (signal ? 1 : 0));
    });
  });
} finally {
  await server.close();
}

process.exitCode = exitCode;
