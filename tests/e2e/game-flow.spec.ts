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
  useKeyboard = false,
): Promise<void> {
  await expect(page.locator('.video-screen')).toHaveAttribute('data-screen', kind);
  await expect(page.locator('.video-screen .video-label')).toHaveCount(0);
  await expect(page.locator('.video-screen .video-caption')).toHaveCount(0);
  await expect
    .poll(() => page.locator('.story-video source').getAttribute('src'))
    .toContain(sourcePart);
  await expect(page.getByRole('button', { name: '跳过', exact: true })).toBeVisible();
  if (useKeyboard) {
    await page.keyboard.press('Space');
  } else {
    await page.getByRole('button', { name: '跳过', exact: true }).click();
  }
}

async function enterFirstLevel(page: Page): Promise<void> {
  await page.goto('/');
  await skipVideoScreen(page, 'intro', 'intro.mp4', true);
  await expect(page).toHaveTitle('Kiwi寻爱记');
  await expect(page.locator('.game-title')).toHaveText('Kiwi寻爱记');
  await expect(page.locator('.title-screen')).toHaveCSS('background-image', /pixel-title\.png/);
  await page.getByRole('button', { name: '开始游戏' }).click();
  await page.clock.runFor(2_800);
  await walkMapToPhase(page, 1);
  await walkCorridorToGate(page, 1, 0);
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
  if (await page.locator('.level-result-overlay').count()) return;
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

async function walkMapToPhase(page: Page, phase: 1 | 2 | 3): Promise<void> {
  const targetX = phase === 1 ? 225 : phase === 2 ? 665 : 1_035;
  const duration = Math.abs(targetX - 640) / 230 * 1_000;
  if (targetX < 640) {
    await page.keyboard.down('ArrowLeft');
    await page.clock.runFor(duration);
    await page.keyboard.up('ArrowLeft');
  } else if (targetX > 640) {
    await page.keyboard.down('ArrowRight');
    await page.clock.runFor(duration);
    await page.keyboard.up('ArrowRight');
  }
  await page.keyboard.down('ArrowUp');
  await page.clock.runFor(600);
  await page.keyboard.up('ArrowUp');
  await page.clock.runFor(500);
}

async function walkCorridorToGate(
  page: Page,
  phase: 1 | 2 | 3,
  gateIndex: number,
): Promise<void> {
  const gateXs = phase === 2 ? [400, 820] : [285, 620, 955];
  const gateX = gateXs[gateIndex];
  if (!gateX) {
    throw new Error(`缺少阶段 ${phase} 的第 ${gateIndex + 1} 个关卡门坐标。`);
  }
  await page.clock.runFor(250);
  await page.keyboard.down('ArrowRight');
  await page.clock.runFor((gateX - 105) / 230 * 1_000);
  await page.keyboard.up('ArrowRight');
  await page.clock.runFor(350);
}
async function dismissLevelResult(page: Page): Promise<void> {
  await expect(page.locator('.level-result-overlay')).toBeVisible();
  await page.keyboard.press('Space');
  await page.clock.runFor(500);
  await expect(page.locator('.level-result-overlay')).toHaveCount(0);
}

async function moveToNearbyGate(page: Page, durationMs: number): Promise<void> {
  await page.keyboard.down('ArrowRight');
  await page.clock.runFor(durationMs);
  await page.keyboard.up('ArrowRight');
  await page.clock.runFor(350);
}

async function reenterCurrentGate(
  page: Page,
  videoKind: string | null,
  sourcePart: string | null,
): Promise<void> {
  await moveToNearbyGate(page, 780);
  if (videoKind && sourcePart) {
    await skipVideoScreen(page, videoKind, sourcePart);
  }
}

async function enterNextGateFromReturn(
  page: Page,
  videoKind: string | null,
  sourcePart: string | null,
): Promise<void> {
  await moveToNearbyGate(page, 950);
  if (videoKind && sourcePart) {
    await skipVideoScreen(page, videoKind, sourcePart);
  }
}
async function navigateHauntedHouseToExit(page: Page): Promise<void> {
  const steps = [
    { key: 'ArrowRight', durationMs: 625 },
    { key: 'ArrowUp', durationMs: 3_100 },
    { key: 'ArrowLeft', durationMs: 625 },
    { key: 'ArrowUp', durationMs: 3_850 },
    { key: 'ArrowRight', durationMs: 625 },
    { key: 'ArrowUp', durationMs: 800 },
  ] as const;

  for (const step of steps) {
    await page.keyboard.down(step.key);
    await page.clock.runFor(step.durationMs);
    await page.keyboard.up(step.key);
    await page.clock.runFor(100);
    if (await page.locator('.level-result-overlay').count()) {
      return;
    }
  }
}
async function startSecondLevelFromSavedProgress(page: Page): Promise<void> {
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
        },
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    );
  });
  await page.goto('/');
  await skipVideoScreen(page, 'intro', 'intro.mp4', true);
  await page.getByRole('button', { name: '继续游戏 · 第 2 关' }).click();
  await page.clock.runFor(2_800);
  await walkMapToPhase(page, 1);
  await walkCorridorToGate(page, 1, 1);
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
  await skipVideoScreen(page, 'intro', 'intro.mp4', true);
  await page.getByRole('button', { name: '继续游戏 · 第 3 关' }).click();
  await page.clock.runFor(2_800);
  await walkMapToPhase(page, 1);
  await walkCorridorToGate(page, 1, 2);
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
  await skipVideoScreen(page, 'intro', 'intro.mp4', true);
  await page.getByRole('button', { name: '继续游戏 · 第 4 关' }).click();
  await page.clock.runFor(2_800);
  await walkMapToPhase(page, 2);
  await walkCorridorToGate(page, 2, 0);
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
  await skipVideoScreen(page, 'intro', 'intro.mp4', true);
  await page.getByRole('button', { name: '继续游戏 · 第 5 关' }).click();
  await page.clock.runFor(2_800);
  await walkMapToPhase(page, 2);
  await walkCorridorToGate(page, 2, 1);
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
  await skipVideoScreen(page, 'intro', 'intro.mp4', true);
  await page.getByRole('button', { name: '继续游戏 · 第 6 关' }).click();
  await page.clock.runFor(2_800);
  await walkMapToPhase(page, 3);
  await walkCorridorToGate(page, 3, 0);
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
  await skipVideoScreen(page, 'intro', 'intro.mp4', true);
  await page.getByRole('button', { name: '继续游戏 · 第 7 关' }).click();
  await page.clock.runFor(2_800);
  await walkMapToPhase(page, 3);
  await walkCorridorToGate(page, 3, 1);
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
  await skipVideoScreen(page, 'intro', 'intro.mp4', true);
  await page.getByRole('button', { name: '继续游戏 · 第 8 关' }).click();
  await page.clock.runFor(2_800);
  await walkMapToPhase(page, 3);
  await walkCorridorToGate(page, 3, 2);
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
    page.getByRole('heading', { name: '闯关失败' }),
  ).toBeVisible();
}

test('第一关失败提示、跳过通关与彩蛋解锁流程', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.clock.install();
  await enterFirstLevel(page);
  await page.clock.runFor(100);
  await crossLowObstacleWithClock(page);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    await touchHighObstacleWithClock(page);
    if (await page.locator('.level-result-overlay').count()) break;
  }

  await page.clock.runFor(50);
  await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();
  await expect(page.locator('.level-result-egg')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '重试本关' })).toHaveCount(0);

  await dismissLevelResult(page);
  await reenterCurrentGate(page, 'levelOneIntro', 'level-01-intro.mp4');
  await page.clock.runFor(100);
  await crossLowObstacleWithClock(page);
  await practiceJumpTimes(page, 20);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    await touchHighObstacleWithClock(page);
    if (await page.locator('.level-result-overlay').count()) break;
  }

  await page.clock.runFor(50);
  await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();
  await expect(page.locator('.level-result-egg')).toContainText('极限跳跃徽章');
  const skippedProgress = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(skippedProgress.completed['level-01-jump'].completionKind).toBe('skipped');

  await dismissLevelResult(page);
  await enterNextGateFromReturn(page, 'levelTwoIntro', 'level-02-intro.mp4');
  await expect(page.locator('.hud-title')).toHaveText('学讲故事');
  expect(pageErrors).toEqual([]);
});

test('第二关每次失败返回通道，四选项后可通关并解锁第三关', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startSecondLevelFromSavedProgress(page);
  await page.locator('canvas').click({ position: CANVAS_OPTION_POINTS[0] });
  await page.clock.runFor(300);
  await expect(page.locator('.level-result-overlay')).toHaveCount(0);
  await page.clock.runFor(5_500);

  for (let index = 0; index < 4; index += 1) {
    await chooseOptionAndWaitForFailure(page, index);
    await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();
    if (index < 3) {
      await dismissLevelResult(page);
      await reenterCurrentGate(page, 'levelTwoIntro', 'level-02-intro.mp4');
      await page.clock.runFor(5_500);
    }
  }

  await expect(page.locator('.level-result-egg')).toContainText('记得的书签');
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-02-storytelling'].completionKind).toBe('skipped');

  await dismissLevelResult(page);
  await enterNextGateFromReturn(page, 'levelThreeIntro', 'level-03-intro.mp4');
  await expect(page.locator('.hud-title')).toHaveText('戒掉久睡');
  expect(pageErrors).toEqual([]);
});

test('第三关失败与跳过通关，并解锁第二阶段', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startThirdLevelFromSavedProgress(page);
  await page.clock.runFor(9_000);
  await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();
  await expect(page.locator('.level-result-egg')).toHaveCount(0);

  await dismissLevelResult(page);
  await reenterCurrentGate(page, 'levelThreeIntro', 'level-03-intro.mp4');
  await page.clock.runFor(500);
  for (let index = 0; index < 70; index += 1) {
    await page.mouse.click(640, 400);
    await page.clock.runFor(230);
  }

  await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();
  await expect(page.locator('.level-result-egg')).toContainText('十五点齿轮');
  await dismissLevelResult(page);
  await walkMapToPhase(page, 2);
  await walkCorridorToGate(page, 2, 0);
  await skipFourthLevelIntro(page);
  await expect(page.locator('.hud-title')).toHaveText('业绩第一');

  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('xunaiji.progress.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved.completed['level-03-sleep'].completionKind).toBe('skipped');
  expect(pageErrors).toEqual([]);
});

test('第四关失败后返回通道，首次成功显示彩蛋并解锁第五关', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startFourthLevelFromSavedProgress(page);
  await page.clock.runFor(15_000);
  await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();
  await expect(page.locator('.level-result-egg')).toHaveCount(0);

  await dismissLevelResult(page);
  await reenterCurrentGate(page, 'levelFourIntro', 'level-04-intro.mp4');
  await page.clock.runFor(500);
  for (let index = 0; index < 4; index += 1) {
    await page.clock.runFor(2_000);
    await page.mouse.click(960, 430);
  }
  await page.clock.runFor(2_500);

  await expect(page.getByRole('heading', { name: '通关成功' })).toBeVisible();
  await expect(page.locator('.level-result-egg')).toContainText('已下班印章');
  await dismissLevelResult(page);
  await enterNextGateFromReturn(page, 'levelFiveIntro', 'level-05-intro.mp4');
  await expect(page.locator('.hud-title')).toHaveText('成为大款');
  expect(pageErrors).toEqual([]);
});

test('第五关失败后返回通道，首次成功显示彩蛋并解锁第三阶段', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startFifthLevelFromSavedProgress(page);
  await page.clock.runFor(9_000);
  await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();

  await dismissLevelResult(page);
  await reenterCurrentGate(page, 'levelFiveIntro', 'level-05-intro.mp4');
  await page.clock.runFor(500);
  await page.mouse.click(220, 250);
  await page.clock.runFor(300);
  await page.mouse.click(220, 250);
  await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();

  await dismissLevelResult(page);
  await reenterCurrentGate(page, 'levelFiveIntro', 'level-05-intro.mp4');
  await page.clock.runFor(2_000);
  await page.mouse.click(220, 250);
  await page.clock.runFor(8_500);

  await expect(page.getByRole('heading', { name: '通关成功' })).toBeVisible();
  await expect(page.locator('.level-result-egg')).toContainText('无债小票');
  await dismissLevelResult(page);
  await walkMapToPhase(page, 3);
  await walkCorridorToGate(page, 3, 0);
  await skipVideoScreen(page, 'phaseThreeIntro', 'phase-03-intro.mp4');
  await skipVideoScreen(page, 'levelSixIntro', 'level-06-intro.mp4');
  await expect(page.locator('.hud-title')).toHaveText('飙车');
  expect(pageErrors).toEqual([]);
});

test('第六关撞车后只显示失败提示，返回通道后可再次进入', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startSixthLevelFromSavedProgress(page);
  await page.keyboard.down('ArrowLeft');
  await page.clock.runFor(1_200);
  await page.keyboard.up('ArrowLeft');
  await page.clock.runFor(6_000);

  await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();
  await expect(page.locator('.level-result-overlay button')).toHaveCount(0);
  await dismissLevelResult(page);
  await reenterCurrentGate(page, 'levelSixIntro', 'level-06-intro.mp4');
  await expect(page.locator('.hud-title')).toHaveText('飙车');
  expect(pageErrors).toEqual([]);
});

test('第七关失败后返回通道，成功后解锁第八关', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startSeventhLevelFromSavedProgress(page);
  await page.clock.runFor(104_000);
  await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();

  await dismissLevelResult(page);
  await reenterCurrentGate(page, 'levelSevenIntro', 'level-07-intro.mp4');
  await page.clock.runFor(500);
  await navigateHauntedHouseToExit(page);
  await expect(page.getByRole('heading', { name: '通关成功' })).toBeVisible();
  await expect(page.locator('.level-result-egg')).toContainText('幽灵笑脸');
  await dismissLevelResult(page);
  await enterNextGateFromReturn(page, 'levelEightIntro', 'level-08-intro.mp4');
  await expect(page.locator('.hud-title')).toHaveText('健身');
  expect(pageErrors).toEqual([]);
});

test('第八关完成后显示彩蛋并进入专属结局与正式结尾', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await startEighthLevelFromSavedProgress(page);
  for (let index = 0; index < 60; index += 1) {
    await page.mouse.click(640, 400);
    await page.clock.runFor(100);
    if (await page.locator('.level-result-overlay').count()) break;
  }
  await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();

  for (let failure = 0; failure < 2; failure += 1) {
    await dismissLevelResult(page);
    await reenterCurrentGate(page, 'levelEightIntro', 'level-08-intro.mp4');
    await page.clock.runFor(2_000);
    await expect(page.getByRole('heading', { name: '闯关失败' })).toBeVisible();
  }

  await dismissLevelResult(page);
  await reenterCurrentGate(page, 'levelEightIntro', 'level-08-intro.mp4');
  await page.clock.runFor(500);
  for (let index = 0; index < 52; index += 1) {
    await page.mouse.click(640, 400);
    await page.clock.runFor(200);
  }

  await expect(page.getByRole('heading', { name: '通关成功' })).toBeVisible();
  await expect(page.locator('.level-result-egg')).toContainText('发亮螺母');
  await dismissLevelResult(page);

  await expect(page.locator('.video-screen')).toHaveAttribute('data-screen', 'eighthEnding');
  await expect
    .poll(() => page.locator('.story-video source').getAttribute('src'))
    .toContain('level-08-ending.mp4');
  await page.keyboard.press('Space');
  await expect(page.locator('.video-screen')).toHaveAttribute('data-screen', 'outro');
  await page.keyboard.press('Space');
  await expect(page.getByRole('heading', { name: '通关完成' })).toBeVisible();
  expect(pageErrors).toEqual([]);
});
