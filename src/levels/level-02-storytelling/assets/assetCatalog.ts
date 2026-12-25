import type Phaser from 'phaser';
import { preparePlaceholderAssets } from './placeholderAssets';

/** 与第一关及未来共享角色库保持同一个稳定 key。 */
export const SHARED_PLAYER_ASSET_KEY = 'shared:wingless-bird:player-idle';

export const ASSET_KEYS = {
  background: 'level-02-storytelling:bg-main',
  storyBook: 'level-02-storytelling:story-book',
  questionCard: 'level-02-storytelling:question-card',
  optionCard: 'level-02-storytelling:option-card',
  scarIcon: 'level-02-storytelling:ui-scar',
  player: SHARED_PLAYER_ASSET_KEY,
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  storyBook: 'story-book',
  questionCard: 'question-card',
  optionCard: 'option-card',
  scarIcon: 'ui-scar',
  player: 'player-shared-idle',
} as const;

export function prepareLevelAssets(scene: Phaser.Scene): void {
  preparePlaceholderAssets(scene);
}