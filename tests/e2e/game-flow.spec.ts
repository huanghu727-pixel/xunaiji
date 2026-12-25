import { expect, test, type Page } from '@playwright/test';

const CANVAS_OPTION_POINTS = [
  { x: 360, y: 375 },
  { x: 790, y: 375 },
  { x: 360, y: 535 },
  { x: 790, y: 535 },
] as const;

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

async function startSecondLevelFromSavedProgress(page: Page): Promise<void> {
  await page.addInitScript(() => {
    localStorage.setItem(
      'xunaiji.progress.v1',
      JSON.stringify({
        version: 1,
        completed: {
          'level-01-jump': {
            bestTimeMs: 4_200,
            completedAt: '2026-01-01T00:00:00.000Z',
            completionKind: 'skipped',
          },
        },
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    );
  });
  await page.goto('/');
  await page.getByRole('button', { name: '继续游戏 · 第 2 关' }).click();
  await expect(page.locator('.hud-title')).toHaveText('学讲故事');
  await expect(page.locator('canvas')).toBeVisible();
}

async function startThirdLevelFromSavedProgress(page: Page): Promise<void> {
  await page.clock.install();
  await page.addInitScript(() => {
    localStorage.setItem(
      'xunaiji.progress.v1',
      JSON.stringify({
        version: 1,
        completed: {
          'level-01-jump': {
            bestTimeMs: 4_200,
            completedAt: '2026-01-01T00:00:00.000Z',
            completionKind: 'skipped',
          },
          'level-02-storytelling': {
            bestTimeMs: 8_400,
            completedAt: '2026-01-01T00:00:00.000Z',
            completionKind: 'skipped',
          },
        },
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    );
  });
  await page.goto('/');
  await page.getByRole('button', { name: '继续游戏 · 第 3 关' }).click();
  await expect(page.locator('.hud-title')).toHaveText('戒掉久睡');
  await expect(page.locator('canvas')).toBeVisible();
}
async function startFourthLevelFromSavedProgress(page: Page): Promise<void> {
  await page.clock.install();
  await page.addInitScript(() => {
    localStorage.setItem(
      'xunaiji.progress.v1',
      JSON.stringify({
        version: 1,
        completed: {
          'level-01-jump': {
            bestTimeMs: 4_200,
            completedAt: '2026-01-01T00:00:00.000Z',
            completionKind: 'skipped',
          },
          'level-02-storytelling': {
            bestTimeMs: 8_400,
            completedAt: '2026-01-01T00:00:00.000Z',
            completionKind: 'skipped',
          },
          'level-03-sleep': {
            bestTimeMs: 32_000,
            completedAt: '2026-01-01T00:00:00.000Z',
            completionKind: 'skipped',
          },
        },
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    );
  });
  await page.goto('/');
  await page.getByRole('button', { name: '继续游戏 · 第 4 关' }).click();
  await expect(page.locator('.hud-title')).toHaveText('业绩第一');
  await expect(page.locator('canvas')).toBeVisible();
}
async function startFifthLevelFromSavedProgress(page: Page): Promise<void> {
  await page.clock.install();
  await page.addInitScript(() => {
    localStorage.setItem(
      'xunaiji.progress.v1',
      JSON.stringify({
        version: 1,
        completed: {
          'level-01-jump': { bestTimeMs: 4_200, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-02-storytelling': { bestTimeMs: 8_400, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-03-sleep': { bestTimeMs: 32_000, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-04-performance': { bestTimeMs: 30_500, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'completed' },
        },
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    );
  });
  await page.goto('/');
  await page.getByRole('button', { name: '继续游戏 · 第 5 关' }).click();
  await expect(page.locator('.hud-title')).toHaveText('成为大款');
  await expect(page.locator('canvas')).toBeVisible();
}
async function startSixthLevelFromSavedProgress(page: Page): Promise<void> {
  await page.clock.install();
  await page.addInitScript(() => {
    localStorage.setItem(
      'xunaiji.progress.v1',
      JSON.stringify({
        version: 1,
        completed: {
          'level-01-jump': { bestTimeMs: 4_200, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-02-storytelling': { bestTimeMs: 8_400, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-03-sleep': { bestTimeMs: 32_000, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-04-performance': { bestTimeMs: 30_500, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'completed' },
          'level-05-wealth': { bestTimeMs: 20_500, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'completed' },
        },
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    );
  });
  await page.goto('/');
  await page.getByRole('button', { name: '继续游戏 · 第 6 关' }).click();
  await expect(page.locator('.hud-title')).toHaveText('飙车');
  await expect(page.locator('canvas')).toBeVisible();
}
async function startSeventhLevelFromSavedProgress(page: Page): Promise<void> {
  await page.clock.install();
  await page.addInitScript(() => {
    localStorage.setItem(
      'xunaiji.progress.v1',
      JSON.stringify({
        version: 1,
        completed: {
          'level-01-jump': { bestTimeMs: 4_200, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-02-storytelling': { bestTimeMs: 8_400, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-03-sleep': { bestTimeMs: 32_000, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-04-performance': { bestTimeMs: 30_500, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'completed' },
          'level-05-wealth': { bestTimeMs: 20_500, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'completed' },
          'level-06-racing': { bestTimeMs: 20_000, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'completed' },
        },
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    );
  });
  await page.goto('/');
  await page.getByRole('button', { name: '继续游戏 · 第 7 关' }).click();
  await expect(page.locator('.hud-title')).toHaveText('鬼屋探险');
  await expect(page.locator('canvas')).toBeVisible();
}
async function startEighthLevelFromSavedProgress(page: Page): Promise<void> {
  await page.clock.install();
  await page.addInitScript(() => {
    localStorage.setItem(
      'xunaiji.progress.v1',
      JSON.stringify({
        version: 1,
        completed: {
          'level-01-jump': { bestTimeMs: 4_200, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-02-storytelling': { bestTimeMs: 8_400, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-03-sleep': { bestTimeMs: 32_000, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'skipped' },
          'level-04-performance': { bestTimeMs: 30_500, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'completed' },
          'level-05-wealth': { bestTimeMs: 20_500, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'completed' },
          'level-06-racing': { bestTimeMs: 20_000, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'completed' },
          'level-07-haunted-house': { bestTimeMs: 10_500, completedAt: '2026-01-01T00:00:00.000Z', completionKind: 'completed' },
        },
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    );
  });
  await page.goto('/');
  await page.getByRole('button', { name: '继续游戏 · 第 8 关' }).click();
  await expect(page.locator('.hud-title')).toHaveText('健身');
  await expect(page.locator('canvas')).toBeVisible();
}
async function chooseOptionAndWaitForFailure(
  page: Page,
  index: number,
): Promise<void> {
  const point = CANVAS_OPTION_POINTS[index];
  if (!point) {
    throw new Error(`缺少第 ${index + 1} 个测试选项坐标。`);
  }
  await page.locator('canvas').click({ position: point });
  await expect(
    page.getByRole('heading', {
      name: index === 3 ? '四个选项都已尝试' : '这个选项没有通过',
    }),
  ).toBeVisible();
}

test('第一关跳过只推进一次并进入第二关', async ({ page }) => {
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

  await expect(page.locator('.hud-title')).toHaveText('学讲故事');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(Object.keys(saved.completed)).toEqual(['level-01-jump']);
  expect(saved.completed['level-01-jump'].completionKind).toBe('skipped');
  expect(pageErrors).toEqual([]);
});

test('第二关故事隐藏后才可作答，尝试四项后只显示跳过并保存进度', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startSecondLevelFromSavedProgress(page);

  // 故事阶段点击选项区域不应提前作答。
  await page.locator('canvas').click({ position: CANVAS_OPTION_POINTS[0] });
  await page.waitForTimeout(300);
  await expect(page.getByRole('heading', { name: '这个选项没有通过' })).toHaveCount(0);

  // 等待固定的 5 秒故事展示结束，再尝试四个不同选项。
  await page.waitForTimeout(5_500);
  await chooseOptionAndWaitForFailure(page, 0);
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  for (let index = 1; index < 4; index += 1) {
    await page.getByRole('button', { name: '重试' }).click();
    await expect(page.getByRole('heading', { name: '这个选项没有通过' })).toHaveCount(0);
    await page.waitForTimeout(300);
    await chooseOptionAndWaitForFailure(page, index);
    if (index < 3) {
      await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);
    }
  }

  await expect(page.getByRole('button', { name: '跳过' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('xunaiji.progress.v1'))).not.toBeNull();

  await page.getByRole('button', { name: '跳过' }).click();
  await expect(page.locator('.hud-title')).toHaveText('戒掉久睡');

  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-02-storytelling'].completionKind).toBe('skipped');
  expect(pageErrors).toEqual([]);
});

test('第三关未满 30 秒无跳过，坚持超过 30 秒后最终闭眼可跳过', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startThirdLevelFromSavedProgress(page);

  await page.clock.runFor(9_000);
  await expect(page.getByRole('heading', { name: '眼睛完全闭上了' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  for (let index = 0; index < 135; index += 1) {
    await page.mouse.click(640, 400);
    await page.clock.runFor(230);
  }
  await page.clock.runFor(12_000);

  await expect(page.getByRole('heading', { name: '眼睛完全闭上了' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toBeVisible();

  await page.getByRole('button', { name: '跳过' }).click();
  await expect(page.locator('.hud-title')).toHaveText('业绩第一');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-03-sleep'].completionKind).toBe('skipped');
  expect(pageErrors).toEqual([]);
});
test('第四关失败无跳过，维持安全高度三十秒后正常通关', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startFourthLevelFromSavedProgress(page);

  await page.clock.runFor(15_000);
  await expect(page.getByRole('heading', { name: '文件高度失控' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  for (let index = 0; index < 7; index += 1) {
    await page.clock.runFor(4_000);
    await page.mouse.click(970, 560);
  }
  await page.clock.runFor(2_500);

  await expect(page.locator('.hud-title')).toHaveText('成为大款');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-04-performance'].completionKind).toBe('completed');
  expect(pageErrors).toEqual([]);
});
test('第五关数值越界无跳过，合理购物维持二十秒后通关', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startFifthLevelFromSavedProgress(page);

  await page.clock.runFor(12_000);
  await expect(page.getByRole('heading', { name: '财务状态失控' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  for (let index = 0; index < 7; index += 1) {
    await page.clock.runFor(3_000);
    await page.mouse.click(220, 290);
  }
  await page.clock.runFor(2_000);

  await expect(page.locator('.hud-title')).toHaveText('飙车');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-05-wealth'].completionKind).toBe('completed');
  expect(pageErrors).toEqual([]);
});
test('第六关超时无跳过，加速抵达终点后正常通关', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startSixthLevelFromSavedProgress(page);

  await page.clock.runFor(31_000);
  await expect(page.getByRole('heading', { name: '倒计时结束' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  await page.keyboard.down('ArrowUp');
  await page.clock.runFor(25_000);
  await page.keyboard.up('ArrowUp');

  await expect(page.locator('.hud-title')).toHaveText('鬼屋探险');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-06-racing'].completionKind).toBe('completed');
  expect(pageErrors).toEqual([]);
});
test('第七关勇气耗尽无跳过，第一视角抵达出口后通关', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startSeventhLevelFromSavedProgress(page);

  await page.clock.runFor(104_000);
  await expect(page.getByRole('heading', { name: '勇气耗尽' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  await page.keyboard.down('ArrowUp');
  await page.clock.runFor(4_500);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.down('ArrowRight');
  await page.clock.runFor(630);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowUp');
  await page.clock.runFor(4_200);
  await page.keyboard.up('ArrowUp');

  await expect(page.locator('.hud-title')).toHaveText('健身');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-07-haunted-house'].completionKind).toBe('completed');
  expect(pageErrors).toEqual([]);
});
test('第八关哑铃掉落无跳过，快速点击坚持三十秒后完成全流程', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startEighthLevelFromSavedProgress(page);

  await page.clock.runFor(4_000);
  await expect(page.getByRole('heading', { name: '哑铃掉落' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  for (let index = 0; index < 167; index += 1) {
    await page.mouse.click(640, 400);
    await page.clock.runFor(181);
  }

  await expect(page.getByRole('button', { name: '跳过结尾' })).toBeVisible();
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-08-fitness'].completionKind).toBe('completed');

  await page.getByRole('button', { name: '跳过结尾' }).click();
  await expect(page.getByRole('heading', { name: '通关完成' })).toBeVisible();
  await expect(page.locator('.ending-stat-value').first()).toHaveText('8');
  expect(pageErrors).toEqual([]);
});
