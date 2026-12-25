import { existsSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

function detectSystemBrowser(): string | undefined {
  const candidates: Array<{ channel: string; paths: string[] }> = [];

  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA;
    candidates.push(
      {
        channel: 'chrome',
        paths: [
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          ...(localAppData
            ? [path.join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe')]
            : []),
        ],
      },
      {
        channel: 'msedge',
        paths: [
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        ],
      },
    );
  } else if (process.platform === 'darwin') {
    candidates.push(
      {
        channel: 'chrome',
        paths: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
      },
      {
        channel: 'msedge',
        paths: ['/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
      },
    );
  } else {
    candidates.push({
      channel: 'chrome',
      paths: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable'],
    });
  }

  return candidates.find(({ paths }) => paths.some((candidate) => existsSync(candidate)))
    ?.channel;
}

// Reuse a locally installed Chrome/Edge when possible; otherwise use the
// Playwright Chromium installed by `npm run setup:e2e`.
// PLAYWRIGHT_CHANNEL=chrome|msedge|chromium overrides automatic detection.
const browserChannel = process.env.PLAYWRIGHT_CHANNEL ?? detectSystemBrowser();
const optionalChannel = browserChannel ? { channel: browserChannel } : {};

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 800 },
    ...optionalChannel,
  },
});
