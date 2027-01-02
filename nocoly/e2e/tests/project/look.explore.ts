import { test } from '@playwright/test';
import { Stored } from '../../lib/admin';
test('look', async ({ page }) => {
  await page.goto('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9');
  const s = new Stored(page.request, true);
  console.log('CLOSED', JSON.stringify(await s.find('Closed Hours', '', ['Name', 'Closed Until'])));
  console.log('STAGES', JSON.stringify(await s.find('Task Stages', '', ['Name', 'Sequence', 'For New Projects'])));
});
