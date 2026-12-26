export interface VideoSource {
  readonly src: string;
  readonly type: string;
}

export interface StoryCue {
  readonly label: string;
  readonly title: string;
  readonly skipLabel: string;
  readonly fallbackTitle: string;
  readonly fallbackText: string;
  readonly continueLabel: string;
  readonly sources: readonly VideoSource[];
}

export interface StoryConfig {
  readonly intro: StoryCue;
  readonly levelOneIntro: StoryCue;
  readonly levelTwoIntro: StoryCue;
  readonly levelThreeIntro: StoryCue;
  readonly phaseTwoIntro: StoryCue;
  readonly levelFourIntro: StoryCue;
  readonly levelFiveIntro: StoryCue;
  readonly phaseThreeIntro: StoryCue;
  readonly levelSixIntro: StoryCue;
  readonly levelSevenIntro: StoryCue;
  readonly levelEightIntro: StoryCue;
  readonly eighthEnding: StoryCue;
  readonly outro: StoryCue;
}

export type StoryCueKey = keyof StoryConfig;

/**
 * 片段引用 public/ 下的文件。路径不要以斜杠开头，部署到子目录时也能正常加载。
 * 若要提供备用格式，把 webm 放在 mp4 后面即可；浏览器会从第一个可播放的源开始。
 */
export const STORY: StoryConfig = {
  intro: {
    label: '片头',
    title: '故事开始的地方',
    skipLabel: '跳过',
    fallbackTitle: '片头动画尚未放置',
    fallbackText: '将正式片头放到 public/media/intro.mp4，刷新后这里会自动播放。',
    continueLabel: '进入标题页',
    sources: [{ src: 'media/intro.mp4', type: 'video/mp4' }],
  },
  levelOneIntro: {
    label: '第一关开场',
    title: '远方的思念',
    skipLabel: '跳过',
    fallbackTitle: '第一关开场动画尚未放置',
    fallbackText: '将第一关开场放到 public/media/level-01-intro.mp4。',
    continueLabel: '进入第一关',
    sources: [{ src: 'media/level-01-intro.mp4', type: 'video/mp4' }],
  },
  levelTwoIntro: {
    label: '第二关开场',
    title: '睡前的电话',
    skipLabel: '跳过',
    fallbackTitle: '第二关开场动画尚未放置',
    fallbackText: '将第二关开场放到 public/media/level-02-intro.mp4。',
    continueLabel: '进入第二关',
    sources: [{ src: 'media/level-02-intro.mp4', type: 'video/mp4' }],
  },
  levelThreeIntro: {
    label: '第三关开场',
    title: '等待回复',
    skipLabel: '跳过',
    fallbackTitle: '第三关开场动画尚未放置',
    fallbackText: '将第三关开场放到 public/media/level-03-intro.mp4。',
    continueLabel: '进入第三关',
    sources: [{ src: 'media/level-03-intro.mp4', type: 'video/mp4' }],
  },
  phaseTwoIntro: {
    label: '第二阶段引入',
    title: '天台上的选择',
    skipLabel: '跳过',
    fallbackTitle: '第二阶段引入动画尚未放置',
    fallbackText: '将第二阶段引入动画放到 public/media/phase-02-intro.mp4。',
    continueLabel: '继续',
    sources: [{ src: 'media/phase-02-intro.mp4', type: 'video/mp4' }],
  },
  levelFourIntro: {
    label: '第四关开场',
    title: '无尽的工作',
    skipLabel: '跳过',
    fallbackTitle: '第四关开场动画尚未放置',
    fallbackText: '将第四关开场放到 public/media/level-04-intro.mp4。',
    continueLabel: '进入第四关',
    sources: [{ src: 'media/level-04-intro.mp4', type: 'video/mp4' }],
  },
  levelFiveIntro: {
    label: '第五关开场',
    title: '购物欲望',
    skipLabel: '跳过',
    fallbackTitle: '第五关开场动画尚未放置',
    fallbackText: '将第五关开场放到 public/media/level-05-intro.mp4。',
    continueLabel: '进入第五关',
    sources: [{ src: 'media/level-05-intro.mp4', type: 'video/mp4' }],
  },
  phaseThreeIntro: {
    label: '第三阶段引入',
    title: '崭新的周末',
    skipLabel: '跳过',
    fallbackTitle: '第三阶段引入动画尚未放置',
    fallbackText: '将第三阶段引入动画放到 public/media/phase-03-intro.mp4。',
    continueLabel: '继续',
    sources: [{ src: 'media/phase-03-intro.mp4', type: 'video/mp4' }],
  },
  levelSixIntro: {
    label: '第六关开场',
    title: '想去兜风',
    skipLabel: '跳过',
    fallbackTitle: '第六关开场动画尚未放置',
    fallbackText: '将第六关开场放到 public/media/level-06-intro.mp4。',
    continueLabel: '进入第六关',
    sources: [{ src: 'media/level-06-intro.mp4', type: 'video/mp4' }],
  },
  levelSevenIntro: {
    label: '第七关开场',
    title: '想和幽灵玩',
    skipLabel: '跳过',
    fallbackTitle: '第七关开场动画尚未放置',
    fallbackText: '将第七关开场放到 public/media/level-07-intro.mp4。',
    continueLabel: '进入第七关',
    sources: [{ src: 'media/level-07-intro.mp4', type: 'video/mp4' }],
  },
  levelEightIntro: {
    label: '第八关开场',
    title: '想要锻炼',
    skipLabel: '跳过',
    fallbackTitle: '第八关开场动画尚未放置',
    fallbackText: '将第八关开场放到 public/media/level-08-intro.mp4。',
    continueLabel: '进入第八关',
    sources: [{ src: 'media/level-08-intro.mp4', type: 'video/mp4' }],
  },
  eighthEnding: {
    label: '第八关结局',
    title: '坚持到底之后',
    skipLabel: '跳过',
    fallbackTitle: '第八关结局动画尚未放置',
    fallbackText:
      '将第八关专属结局放到 public/media/level-08-ending.mp4。它不是正式结尾 CG，播放后会继续进入片尾流程。',
    continueLabel: '继续观看结尾 CG',
    sources: [{ src: 'media/level-08-ending.mp4', type: 'video/mp4' }],
  },
  outro: {
    label: '结尾 CG',
    title: '每一段旅程，都会留下答案',
    skipLabel: '跳过',
    fallbackTitle: '结尾 CG 尚未放置',
    fallbackText: '将正式结尾 CG 放到 public/media/outro.mp4，刷新并完成全部关卡后即可观看。',
    continueLabel: '完成旅程',
    sources: [{ src: 'media/outro.mp4', type: 'video/mp4' }],
  },
};

export function resolvePublicAssetUrl(path: string): string {
  const cleanPath = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}
