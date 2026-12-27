import { GAME_SETTINGS } from '../config/game';
import { resolvePublicAssetUrl } from '../config/story';
import { button, el } from './dom';
import { formatDuration, splitGameTitle } from './format';

function applyJourneyBackdrop(screen: HTMLElement): void {
  screen.style.backgroundImage = `linear-gradient(90deg, rgba(251, 248, 236, 0.99) 0%, rgba(251, 248, 236, 0.96) 34%, rgba(251, 248, 236, 0.44) 54%, rgba(251, 248, 236, 0) 76%), url("${resolvePublicAssetUrl('pixel-title.png')}")`;
  screen.style.backgroundSize = '100% 100%, cover';
  screen.style.backgroundPosition = 'center';
}

export interface TitleScreenOptions {
  readonly canStart: boolean;
  readonly continueLabel: string | null;
  readonly onStart: () => void;
  readonly onContinue: () => void;
}

export function renderTitleScreen(
  container: HTMLElement,
  options: TitleScreenOptions,
): void {
  const screen = el('section', 'screen title-screen');
  screen.dataset.screen = 'title';
  applyJourneyBackdrop(screen);

  const halo = el('div', 'title-halo');
  halo.setAttribute('aria-hidden', 'true');
  const copy = el('div', 'title-copy');
  const title = el('h1', 'game-title');
  const titleLines = splitGameTitle(GAME_SETTINGS.name);
  if (titleLines.length > 1) {
    titleLines.forEach((line) => {
      title.append(el('span', 'game-title-line', line));
    });
  } else {
    title.textContent = titleLines[0] ?? GAME_SETTINGS.name;
  }
  copy.append(
    el('p', 'eyebrow', 'A TWO-DIMENSIONAL JOURNEY'),
    title,
    el('p', 'game-tagline', GAME_SETTINGS.tagline),
  );

  if (!options.canStart) {
    copy.append(
      el(
        'p',
        'title-empty-note',
        '当前还没有可用关卡。先在 docs/LEVEL_DESIGNS/ 编写关卡设计，再让 AI 实现 src/levels/level-xx-name/。',
      ),
    );
  }

  const actions = el('div', 'title-actions');
  if (options.canStart) {
    actions.append(button('开始游戏', 'button button--primary button--wide', options.onStart));
    if (options.continueLabel) {
      actions.append(
        button(options.continueLabel, 'button button--secondary button--wide', options.onContinue),
      );
    }
  }

  const footer = el('footer', 'title-footer');
  footer.append(
    el('span', 'title-footer-line'),
    el('span', 'title-footer-text', `框架版本 v${GAME_SETTINGS.version}`),
    el('span', 'title-footer-line'),
  );

  const menu = el('div', 'title-menu');
  menu.append(copy, actions);
  screen.append(halo, menu, footer);
  container.replaceChildren(screen);
}
export interface EndingScreenOptions {
  readonly levelCount: number;
  readonly totalBestTimeMs: number;
  readonly onReplay: () => void;
  readonly onHome: () => void;
}

export function renderEndingScreen(
  container: HTMLElement,
  options: EndingScreenOptions,
): void {
  const screen = el('section', 'screen ending-screen');
  screen.dataset.screen = 'ending';
  applyJourneyBackdrop(screen);

  const glow = el('div', 'ending-glow');
  glow.setAttribute('aria-hidden', 'true');
  const content = el('div', 'ending-content');
  content.append(
    el('p', 'eyebrow', 'THE JOURNEY CONTINUES'),
    el('h1', 'ending-title', '通关完成'),
    el('p', 'ending-subtitle', '感谢你走完这段旅程。新的故事，正在前方等待。'),
  );

  const stats = el('div', 'ending-stats');
  const levels = el('div', 'ending-stat');
  levels.append(
    el('span', 'ending-stat-value', `${options.levelCount}`),
    el('span', 'ending-stat-label', '完成关卡'),
  );
  const time = el('div', 'ending-stat');
  time.append(
    el('span', 'ending-stat-value', formatDuration(options.totalBestTimeMs)),
    el('span', 'ending-stat-label', '最佳总用时'),
  );
  stats.append(levels, time);

  const actions = el('div', 'ending-actions');
  actions.append(
    button('重新开始旅程', 'button button--primary', options.onReplay),
    button('返回标题', 'button button--secondary', options.onHome),
  );
  content.append(stats, actions);
  screen.append(glow, content);
  container.replaceChildren(screen);
}

export interface LevelFailureScreenOptions {
  readonly title: string;
  readonly message: string;
  readonly canSkip: boolean;
  readonly canRetry: boolean;
  readonly onRetry: () => void;
  readonly onSkip: () => void;
}

export function renderLevelFailureScreen(
  container: HTMLElement,
  options: LevelFailureScreenOptions,
): void {
  const screen = el('section', 'screen level-result-screen');
  screen.dataset.screen = 'level-failure';

  const card = el('div', 'level-result-card');
  const copy = el('div', 'level-result-copy');
  copy.append(
    el('p', 'eyebrow', 'PRACTICE RESULT'),
    el('h2', 'level-result-title', options.title),
    el('p', 'level-result-message', options.message),
  );

  const actions = el('div', 'level-result-actions');
  if (options.canRetry) {
    actions.append(button('重试', 'button button--primary', options.onRetry));
  }
  if (options.canSkip) {
    actions.append(button('跳过', 'button button--secondary', options.onSkip));
  }

  card.append(copy, actions);
  screen.append(card);
  container.replaceChildren(screen);
}

export interface LevelResultOverlayOptions {
  readonly outcome: 'success' | 'failure';
  readonly title: string;
  readonly message: string;
  readonly eggName?: string;
}

export function renderLevelResultOverlay(
  container: HTMLElement,
  options: LevelResultOverlayOptions,
): void {
  const screen = el(
    'section',
    `screen level-result-screen level-result-overlay level-result-overlay--${options.outcome}`,
  );
  screen.dataset.screen = 'level-result-overlay';

  const card = el('div', 'level-result-card');
  const copy = el('div', 'level-result-copy');
  copy.append(
    el('p', 'eyebrow', 'LEVEL RESULT'),
    el('h2', 'level-result-title', options.title),
    el('p', 'level-result-message', options.message),
  );
  if (options.eggName) {
    copy.append(
      el(
        'p',
        'level-result-egg',
        `恭喜你得到了「${options.eggName}」彩蛋`,
      ),
    );
  }
  copy.append(el('p', 'level-result-key-hint', '按任意键回到建筑'));

  card.append(copy);
  screen.append(card);
  container.replaceChildren(screen);
}

export interface LevelCompleteScreenOptions {
  readonly levelNumber: number;
  readonly totalLevels: number;
  readonly levelTitle: string;
  readonly elapsedTimeMs: number;
  readonly bestTimeMs: number;
  readonly nextLabel: string;
  readonly onNext: () => void;
}

export function renderLevelCompleteScreen(
  container: HTMLElement,
  options: LevelCompleteScreenOptions,
): void {
  const screen = el('section', 'screen level-result-screen level-complete-screen');
  screen.dataset.screen = 'level-complete';

  const card = el('div', 'level-result-card level-complete-card');
  const copy = el('div', 'level-result-copy');
  copy.append(
    el('p', 'eyebrow', 'LEVEL COMPLETE'),
    el('h2', 'level-result-title', '本关完成'),
    el(
      'p',
      'level-result-message',
      `第 ${options.levelNumber} / ${options.totalLevels} 关 · ${options.levelTitle}`,
    ),
  );

  const stats = el('div', 'level-complete-stats');
  const current = el('div', 'level-complete-stat');
  current.append(
    el('span', 'level-complete-stat-value', formatDuration(options.elapsedTimeMs)),
    el('span', 'level-complete-stat-label', '本次用时'),
  );
  const best = el('div', 'level-complete-stat');
  best.append(
    el('span', 'level-complete-stat-value', formatDuration(options.bestTimeMs)),
    el('span', 'level-complete-stat-label', '最佳用时'),
  );
  stats.append(current, best);

  const actions = el('div', 'level-result-actions');
  actions.append(button(options.nextLabel, 'button button--primary', options.onNext));
  card.append(copy, stats, actions);
  screen.append(card);
  container.replaceChildren(screen);
}

export function renderFatalScreen(container: HTMLElement, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  const screen = el('main', 'fatal-screen');
  screen.append(
    el('p', 'eyebrow', 'FRAMEWORK STARTUP ERROR'),
    el('h1', 'fatal-title', '游戏框架没有成功启动'),
    el('pre', 'fatal-detail', message),
    el('p', 'fatal-hint', '请把以上信息交给开发 AI；修正后刷新页面即可。'),
  );
  container.replaceChildren(screen);
}
