import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { expect as baseExpect, test } from '@playwright/test';

const expect = baseExpect.configure({ timeout: 30_000 });

test('pnpm dev runs both apps with their own database, and stops cleanly', async ({ page }) => {
  test.setTimeout(120_000);
  const { DATABASE_URL: _url, PORT: _port, NODE_ENV: _env, ...env } = process.env;
  const dev = spawn(process.execPath, ['scripts/dev.ts'], {
    env: { ...env, NO_COLOR: '1' } as NodeJS.ProcessEnv,
  });
  const exited = once(dev, 'exit');
  try {
    let output = '';
    const url = await new Promise<string>((done, fail) => {
      const read = (chunk: Buffer) => {
        output += chunk;
        const address = /http:\/\/localhost:\d+/.exec(output)?.[0];
        if (address) done(address);
      };
      dev.stdout.on('data', read);
      dev.stderr.on('data', read);
      exited.then(() => fail(new Error(`pnpm dev exited early:\n${output}`)));
    });

    await page.goto(`${url}/login`);
    await page.getByLabel('Email').fill('demo@example.com');
    await page.getByLabel('Password').fill('demo-password-123');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByRole('heading', { name: 'Your notes' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Welcome' })).toBeVisible();

    await page.goto(`${url}/api/docs`);
    await expect(page.getByText('List your notes, newest first')).toBeVisible();
  } finally {
    dev.kill('SIGTERM');
  }
  expect((await exited)[0]).toBe(0);
});
