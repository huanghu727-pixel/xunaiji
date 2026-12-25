import { expect, test } from '@playwright/test';

test('新玩家可以从标题页一路通关到结尾页', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', { level: 1, name: '未命名闯关游戏' }),
  ).toBeVisible();
  await page.getByRole('button', { name: '开始游戏' }).click();

  await expect(page.locator('[data-screen="intro"]')).toBeVisible();
  await page.getByRole('button', { name: '跳过开头' }).click();

  await expect(page.locator('.hud-title')).toHaveText('示例关卡 · 向右前进');
  await expect(page.locator('#game-root canvas')).toBeVisible();

  await page.keyboard.down('ArrowRight');
  try {
    await expect(page.locator('[data-screen="outro"]')).toBeVisible({
      timeout: 10_000,
    });
  } finally {
    await page.keyboard.up('ArrowRight');
  }

  await page.getByRole('button', { name: '跳过结尾' }).click();

  await expect(page.getByRole('heading', { name: '通关完成' })).toBeVisible();
  await expect(page.getByText('最佳总用时')).toBeVisible();
});
