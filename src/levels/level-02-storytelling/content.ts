export interface StoryOptionContent {
  readonly id: string;
  readonly letter: string;
  readonly label: string;
}

export const STORY_CONTENT = {
  label: '占位故事（等待正式内容）',
  title: '待替换故事页',
  paragraphs: [
    '这一段文字只用于验证“阅读五秒后隐藏”的玩法。',
    '正式故事、插图、题目和选项尚未提供，接入时整体替换本配置即可。',
  ],
  question: '这是一道占位单选题。正式题目尚未提供，请选择一个占位选项。',
  options: [
    { id: 'option-a', letter: 'A', label: '占位选项 A' },
    { id: 'option-b', letter: 'B', label: '占位选项 B' },
    { id: 'option-c', letter: 'C', label: '占位选项 C' },
    { id: 'option-d', letter: 'D', label: '占位选项 D' },
  ] satisfies readonly StoryOptionContent[],
} as const;