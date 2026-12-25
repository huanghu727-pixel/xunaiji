import { expect, test, type Page } from '@playwright/test';

async function enterFirstLevel(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: '开始游戏' }).click();
  await page.getByRole('button', { name: '跳过开头' }).click();
  await expect(page.locator('canvas')).toBeVisible();
  await page.locator('canvas').click({ position: { x: 640, y: 600 } });
}

async function jumpFiveTimes(page: Page): Promise<void> {
  for (let index = 0; index < 5; index += 1) {
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(90);
    await page.keyboard.up('ArrowUp');
    await page.waitForTimeout(850);
  }
}

async function crossLowObstacle(page: Page): Promise<void> {
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(300);
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(90);
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(650);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(400);
}

async function touchHighObstacle(page: Page): Promise<void> {
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(900);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowLeft');
  await page.waitForTimeout(650);
}

test('第一关练习五次会失败，跳过后只推进一次并保存跳过完成状态', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await enterFirstLevel(page);
  await jumpFiveTimes(page);
  await crossLowObstacle(page);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    await touchHighObstacle(page);
  }

  await expect(page.getByRole('heading', { name: '练习失败' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('xunaiji.progress.v1'))).toBeNull();

  await page.getByRole('button', { name: '跳过' }).evaluate((button) => {
    // 同一事件循环内触发两次，流程层必须忽略第二次。
    (button as HTMLElement).click();
    (button as HTMLElement).click();
  });

  await expect(page.getByRole('button', { name: '跳过结尾' })).toBeVisible();
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(Object.keys(saved.completed)).toEqual(['level-01-jump']);
  expect(saved.completed['level-01-jump'].completionKind).toBe('skipped');

  await page.getByRole('button', { name: '跳过结尾' }).click();
  await expect(page.getByRole('heading', { name: '通关完成' })).toBeVisible();
  await expect(page.locator('.ending-stat-value').first()).toHaveText('1');
  expect(pageErrors).toEqual([]);
});