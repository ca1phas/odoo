import { defineConfig } from '@playwright/test';
import path from 'path';
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch { /* no .env: the session must be signed in by itself */ }

// RUN marks every record of one run; PART keeps the files of parallel writers apart (module name, or "all")
process.env.RUN_ID ||= 'TEST' + new Date(Date.now() + 8 * 3600e3).toISOString().slice(5, 16).replace(/\D/g, '');
const part = process.env.PART || 'all';
// a run of a whole module is what the report counts; it is kept apart, so that a later run of some of its tests does not overwrite it
const whole = process.env.PART && !process.argv.some(a => /^(-g|--grep|--repeat-each|--last-failed|--list)/.test(a));

export default defineConfig({
  testDir: 'tests',
  outputDir: `test-results/${part}`,
  workers: 1,                       // role debug belongs to the account, not to the browser: proven on 1 January 2027
  fullyParallel: false,
  retries: 0,                       // failures are rerun by hand, three times, so that a flaky test shows
  timeout: 600_000,                 // long flows take five minutes; every single step has its own, short limit
  expect: { timeout: 20_000 },
  globalTeardown: './lib/teardown.ts',
  reporter: [['list'], ['json', { outputFile: `results/${part}.json` }], ['json', { outputFile: `results/history/${part}-${process.env.RUN_ID}.json` }], ...(whole ? [['json', { outputFile: `results/final-${part}.json` }] as ['json', { outputFile: string }]] : []), ['html', { outputFolder: `playwright-report/${part}`, open: 'never' }]],
  use: {
    baseURL: process.env.EMS_URL || 'https://www.nocoly.com',
    testIdAttribute: 'id',          // HAP has no test ids; its form fields carry a stable id: formItem-<worksheet>-<field>
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur',
    viewport: { width: 1600, height: 1000 },
    actionTimeout: 20_000, navigationTimeout: 60_000,
  },
  projects: [
    { name: 'setup', testMatch: 'setup/*.setup.ts' },
    { name: 'explore', testMatch: '**/*.explore.ts', dependencies: ['setup'], use: { browserName: 'chromium', storageState: '.auth/admin.json' } },
    { name: 'chromium', testMatch: '**/*.spec.ts', dependencies: ['setup'], use: { browserName: 'chromium', storageState: '.auth/admin.json' } },
  ],
});
