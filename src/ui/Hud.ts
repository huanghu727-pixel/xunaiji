import { button, el } from './dom';

export interface HudModel {
  readonly currentIndex: number;
  readonly totalLevels: number;
  readonly title: string;
  readonly onRestart: () => void;
  readonly onExit: () => void;
}

export function renderHud(container: HTMLElement, model: HudModel): void {
  const header = el('header', 'hud');

  const identity = el('div', 'hud-identity');
  identity.append(
    el('span', 'hud-count', `第 ${model.currentIndex + 1} / ${model.totalLevels} 关`),
    el('strong', 'hud-title', model.title),
  );

  const actions = el('div', 'hud-actions');
  actions.append(
    button('重新开始', 'button button--hud', model.onRestart),
    button('退出本关', 'button button--hud button--hud-quiet', model.onExit),
  );

  header.append(identity, actions);
  container.replaceChildren(header);
}
