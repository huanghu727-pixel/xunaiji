export interface StoryOptionContent {
  readonly id: string;
  readonly letter: string;
  readonly label: string;
}

export const STORY_CONTENT = {
  label: '午夜故事 · 页角沾着墨迹',
  title: '无翼鸟与午夜之门',
  leftPageLines: [
    '很久以前，一只无翼鸟',
    '住在没有星光的城里。',
    '它听说，城市尽头有一扇',
    '只在午夜打开的门。',
  ],
  rightPageLines: [
    '它翻过矮墙，绕过沉睡的钟楼，',
    '终于来到门前。',
    '可故事最后一页上，',
    '门后的答案被一滴墨水盖住了。',
    '书页上只剩下一句话：',
    '别选最响亮的答案，',
    '先听听你记得的那一页。',
  ],
  question: '故事里，无翼鸟走到午夜之门前，手里拿着什么？',
  options: [
    { id: 'option-a', letter: 'A', label: '一盏从窗台借来的小灯' },
    { id: 'option-b', letter: 'B', label: '一页写着自己名字的纸' },
    { id: 'option-c', letter: 'C', label: '一枚不会响的铜铃' },
    { id: 'option-d', letter: 'D', label: '一根从钟楼掉下的指针' },
  ] satisfies readonly StoryOptionContent[],
} as const;
