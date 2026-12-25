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
  readonly outro: StoryCue;
}

/**
 * 片段引用 public/ 下的文件。路径不要以斜杠开头，部署到子目录时也能正常加载。
 * 若要提供备用格式，把 webm 放在 mp4 后面即可；浏览器会从第一个可播放的源开始。
 */
export const STORY: StoryConfig = {
  intro: {
    label: '序幕',
    title: '故事开始的地方',
    skipLabel: '跳过开头',
    fallbackTitle: '片头动画尚未放置',
    fallbackText:
      '将正式片头放到 public/media/intro.mp4，刷新后这里会自动播放。正式关卡尚未实现时，可在 docs/LEVEL_DESIGNS/ 中编写设计并让 AI 实现。',
    continueLabel: '继续进入关卡',
    sources: [
      { src: 'media/intro.mp4', type: 'video/mp4' },
      // { src: 'media/intro.webm', type: 'video/webm' },
    ],
  },
  outro: {
    label: '尾声',
    title: '每一段旅程，都会留下答案',
    skipLabel: '跳过结尾',
    fallbackTitle: '片尾动画尚未放置',
    fallbackText:
      '将正式片尾放到 public/media/outro.mp4，刷新并完成全部关卡后即可观看。',
    continueLabel: '完成旅程',
    sources: [
      { src: 'media/outro.mp4', type: 'video/mp4' },
      // { src: 'media/outro.webm', type: 'video/webm' },
    ],
  },
};

export function resolvePublicAssetUrl(path: string): string {
  const cleanPath = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}
