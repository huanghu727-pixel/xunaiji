import './styles.css';
import { App } from './app/App';
import { GAME_SETTINGS } from './config/game';
import { loadLevels } from './levels/loadLevels';
import { ProgressStore, type StorageLike } from './services/ProgressStore';
import { renderFatalScreen } from './ui/views';

const mount = document.querySelector<HTMLElement>('#app');
if (!mount) {
  throw new Error('index.html 缺少 #app 挂载节点。');
}

document.title = GAME_SETTINGS.name;

try {
  let storage: StorageLike | null = null;
  try {
    storage = window.localStorage;
  } catch {
    // Some privacy settings disable localStorage entirely.
  }

  const levels = loadLevels();
  const progress = new ProgressStore(storage, GAME_SETTINGS.storageKey);
  new App(mount, levels, progress);
} catch (error: unknown) {
  console.error(error);
  renderFatalScreen(mount, error);
}
