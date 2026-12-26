import { expect, test, type Page } from '@playwright/test';

const CANVAS_OPTION_POINTS = [
  { x: 360, y: 375 },
  { x: 790, y: 375 },
  { x: 360, y: 535 },
  { x: 790, y: 535 },
] as const;

async function skipVideoScreen(
  page: Page,
  kind: string,
  sourcePart: string,
): Promise<void> {
  await expect(page.locator('.video-screen')).toHaveAttribute('data-screen', kind);
  await expect(page.locator('.video-screen .video-label')).toHaveCount(0);
  await expect(page.locator('.video-screen .video-caption')).toHaveCount(0);
  await expect
    .poll(() => page.locator('.story-video source').getAttribute('src'))
    .toContain(sourcePart);
  await page.getByRole('button', { name: '跳过', exact: true }).click();
}

async function enterFirstLevel(page: Page): Promise<void> {
  await page.goto('/');
  await skipVideoScreen(page, 'intro', 'intro.mp4');
  await expect(page).toHaveTitle('Kiwi寻爱记');
  await expect(page.locator('.game-title')).toHaveText('Kiwi寻爱记');
  await expect(page.locator('.title-screen')).toHaveCSS('background-image', /pixel-title\.png/);
  await page.getByRole('button', { name: '开始游戏' }).click();
  await skipVideoScreen(page, 'levelOneIntro', 'level-01-intro.mp4');
  await expect(page.locator('canvas')).toBeVisible();
  await page.locator('canvas').click({ position: { x: 640, y: 600 } });
}

async function crossLowObstacleWithClock(page: Page): Promise<void> {
  await page.keyboard.down('ArrowRight');
  await page.clock.runFor(300);
  await page.keyboard.down('ArrowUp');
  await page.clock.runFor(90);
  await page.keyboard.up('ArrowUp');
  await page.clock.runFor(650);
  await page.keyboard.up('ArrowRight');
  await page.clock.runFor(400);
}

async function touchHighObstacleWithClock(page: Page): Promise<void> {
  await page.keyboard.down('ArrowRight');
  await page.clock.runFor(900);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowLeft');
  await page.clock.runFor(300);
  await page.keyboard.up('ArrowLeft');
  await page.clock.runFor(650);
}

async function practiceJumpTimes(page: Page, count: number): Promise<void> {
  for (let index = 0; index < count; index += 1) {
    await page.keyboard.down('ArrowUp');
    await page.clock.runFor(30);
    await page.keyboard.up('ArrowUp');
    await page.clock.runFor(1_550);
  }
}

async function skipFourthLevelIntro(page: Page): Promise<void> {
  await skipVideoScreen(page, 'phaseTwoIntro', 'phase-02-intro.mp4');
  await skipVideoScreen(page, 'levelFourIntro', 'level-04-intro.mp4');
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
  await skipVideoScreen(page, 'intro', 'intro.mp4');
  await page.getByRole('button', { name: '继续游戏 · 第 2 关' }).click();
  await skipVideoScreen(page, 'levelTwoIntro', 'level-02-intro.mp4');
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
  await skipVideoScreen(page, 'intro', 'intro.mp4');
  await page.getByRole('button', { name: '继续游戏 · 第 3 关' }).click();
  await skipVideoScreen(page, 'levelThreeIntro', 'level-03-intro.mp4');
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
  await skipVideoScreen(page, 'intro', 'intro.mp4');
  await page.getByRole('button', { name: '继续游戏 · 第 4 关' }).click();
  await skipFourthLevelIntro(page);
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
  await skipVideoScreen(page, 'intro', 'intro.mp4');
  await page.getByRole('button', { name: '继续游戏 · 第 5 关' }).click();
  await skipVideoScreen(page, 'levelFiveIntro', 'level-05-intro.mp4');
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
  await skipVideoScreen(page, 'intro', 'intro.mp4');
  await page.getByRole('button', { name: '继续游戏 · 第 6 关' }).click();
  await skipVideoScreen(page, 'phaseThreeIntro', 'phase-03-intro.mp4');
  await skipVideoScreen(page, 'levelSixIntro', 'level-06-intro.mp4');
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
  await skipVideoScreen(page, 'intro', 'intro.mp4');
  await page.getByRole('button', { name: '继续游戏 · 第 7 关' }).click();
  await skipVideoScreen(page, 'levelSevenIntro', 'level-07-intro.mp4');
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
  await skipVideoScreen(page, 'intro', 'intro.mp4');
  await page.getByRole('button', { name: '继续游戏 · 第 8 关' }).click();
  await skipVideoScreen(page, 'levelEightIntro', 'level-08-intro.mp4');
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

test('第一关伤痕满 3 时按跳跃能力决定必须重试或允许跳过', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.clock.install();
  await enterFirstLevel(page);
  await page.clock.runFor(100);
  await crossLowObstacleWithClock(page);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    await touchHighObstacleWithClock(page);
  }

  await page.clock.runFor(50);
  await expect(page.getByRole('heading', { name: '练习失败' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(100);
  await crossLowObstacleWithClock(page);
  await practiceJumpTimes(page, 20);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    await touchHighObstacleWithClock(page);
  }

  await page.clock.runFor(50);
  await expect(page.getByRole('heading', { name: '练习失败' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('xunaiji.progress.v1'))).toBeNull();

  await page.getByRole('button', { name: '跳过' }).evaluate((button) => {
    // 同一事件循环内触发两次，流程层必须忽略第二次。
    (button as HTMLElement).click();
    (button as HTMLElement).click();
  });

  await skipVideoScreen(page, 'levelTwoIntro', 'level-02-intro.mp4');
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
  await skipVideoScreen(page, 'levelThreeIntro', 'level-03-intro.mp4');
  await expect(page.locator('.hud-title')).toHaveText('戒掉久睡');

  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-02-storytelling'].completionKind).toBe('skipped');
  expect(pageErrors).toEqual([]);
});

test('第三关未满 15 秒无跳过，坚持超过 15 秒后最终闭眼可跳过', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startThirdLevelFromSavedProgress(page);

  await page.clock.runFor(9_000);
  await expect(page.getByRole('heading', { name: '眼睛完全闭上了' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  for (let index = 0; index < 70; index += 1) {
    await page.mouse.click(640, 400);
    await page.clock.runFor(230);
  }

  await expect(page.getByRole('heading', { name: '眼睛完全闭上了' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toBeVisible();

  await page.getByRole('button', { name: '跳过' }).click();
  await skipFourthLevelIntro(page);
  await expect(page.locator('.hud-title')).toHaveText('业绩第一');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-03-sleep'].completionKind).toBe('skipped');
  expect(pageErrors).toEqual([]);
});
test('第四关越线失败无跳过，单按钮做工作并保持十秒后通关', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startFourthLevelFromSavedProgress(page);

  await page.clock.runFor(15_000);
  await expect(page.getByRole('heading', { name: '工作文件越过安全线' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  for (let index = 0; index < 4; index += 1) {
    await page.clock.runFor(2_000);
    await page.mouse.click(960, 430);
  }
  await page.clock.runFor(2_500);

  await expect(page.getByRole('heading', { name: '本关完成' })).toBeVisible();
  await page.getByRole('button', { name: '下一关' }).click();
  await skipVideoScreen(page, 'levelFiveIntro', 'level-05-intro.mp4');
  await expect(page.locator('.hud-title')).toHaveText('成为大款');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-04-performance'].completionKind).toBe('completed');
  expect(pageErrors).toEqual([]);
});
test('第五关生命耗尽或负债超线均失败，购买回血后保持十秒通关', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startFifthLevelFromSavedProgress(page);
  await page.clock.runFor(9_000);

  await expect(page.getByRole('heading', { name: '生命耗尽' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  await page.mouse.click(220, 250);
  await page.clock.runFor(300);
  await page.mouse.click(220, 250);

  await expect(page.getByRole('heading', { name: '负债超过安全线' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(2_000);
  await page.mouse.click(220, 250);
  await page.clock.runFor(8_500);

  await expect(page.getByRole('heading', { name: '本关完成' })).toBeVisible();
  await page.getByRole('button', { name: '下一关' }).click();
  await skipVideoScreen(page, 'phaseThreeIntro', 'phase-03-intro.mp4');
  await skipVideoScreen(page, 'levelSixIntro', 'level-06-intro.mp4');
  await expect(page.locator('.hud-title')).toHaveText('飙车');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-05-wealth'].completionKind).toBe('completed');
  expect(pageErrors).toEqual([]);
});
test('第六关撞到车辆立即失败，重试后仍可继续挑战', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startSixthLevelFromSavedProgress(page);

  // 首辆交通车固定在左侧车道出现，先把玩家车辆移入该车道。
  await page.keyboard.down('ArrowLeft');
  await page.clock.runFor(1_200);
  await page.keyboard.up('ArrowLeft');
  await page.clock.runFor(6_000);

  await expect(page.getByRole('heading', { name: '发生碰撞' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.getByRole('heading', { name: '发生碰撞' })).toHaveCount(0);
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

  await expect(page.getByRole('heading', { name: '本关完成' })).toBeVisible();
  await page.getByRole('button', { name: '下一关' }).click();
  await skipVideoScreen(page, 'levelEightIntro', 'level-08-intro.mp4');
  await expect(page.locator('.hud-title')).toHaveText('健身');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-07-haunted-house'].completionKind).toBe('completed');
  expect(pageErrors).toEqual([]);
});
test('第八关体力耗尽无跳过，快速点击坚持十秒后完成全流程', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startEighthLevelFromSavedProgress(page);

  await page.clock.runFor(4_000);
  await expect(page.getByRole('heading', { name: '体力耗尽' })).toBeVisible();
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
  await expect(page.getByRole('button', { name: '跳过' })).toHaveCount(0);

  await page.getByRole('button', { name: '重试' }).click();
  await page.clock.runFor(500);
  for (let index = 0; index < 52; index += 1) {
    await page.mouse.click(640, 400);
    await page.clock.runFor(200);
  }

  await expect(page.locator('.video-screen')).toHaveAttribute('data-screen', 'eighthEnding');
  await expect(page.locator('.video-screen .video-label')).toHaveCount(0);
  await expect(page.locator('.video-screen .video-caption')).toHaveCount(0);
  await expect(page.locator('.video-screen .video-frame-note')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '跳过', exact: true })).toBeVisible();
  await expect
    .poll(() => page.locator('.story-video source').getAttribute('src'))
    .toContain('level-08-ending.mp4');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-08-fitness'].completionKind).toBe('completed');

  await page.getByRole('button', { name: '跳过', exact: true }).click();
  await expect(page.locator('.video-screen')).toHaveAttribute('data-screen', 'outro');
  await expect
    .poll(() => page.locator('.story-video source').getAttribute('src'))
    .toContain('outro.mp4');
  await page.getByRole('button', { name: '跳过', exact: true }).click();
  await expect(page.getByRole('heading', { name: '通关完成' })).toBeVisible();
  await expect(page.locator('.ending-stat-value').first()).toHaveText('8');
  await expect(page.locator('.ending-screen')).toHaveCSS('background-image', /pixel-title\.png/);
  await expect(page.locator('.ending-screen')).toHaveCSS('background-size', '100% 100%, cover');
  expect(pageErrors).toEqual([]);
});
