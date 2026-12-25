import { expect, test } from '@playwright/test';

test('尚无正式关卡时，标题页提示配置关卡且不提供开始按钮', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', { level: 1, name: '未命名闯关游戏' }),
  ).toBeVisible();
  await expect(page.locator('.title-empty-note')).toContainText('当前还没有可用关卡');
  await expect(page.getByRole('button', { name: '开始游戏' })).toHaveCount(0);
});
