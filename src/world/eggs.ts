export interface LevelEggContent {
  readonly name: string;
  readonly message: string;
}

export const LEVEL_EGGS: Readonly<Record<string, LevelEggContent>> = {
  'level-01-jump': { name: '极限跳跃徽章', message: '一枚橙红色的跳跃徽章，背面写着“你真的练到了极限”。' },
  'level-02-storytelling': { name: '记得的书签', message: '一枚书签，上面只留下“记得的那一页”。' },
  'level-03-sleep': { name: '十五点齿轮', message: '一颗不会响的闹钟齿轮，时间永远停在 15:00。' },
  'level-04-performance': { name: '已下班印章', message: '一张盖着“已下班”印章的文件。' },
  'level-05-wealth': { name: '无债小票', message: '一张没有欠款的购物小票。' },
  'level-06-racing': { name: '终点格纹', message: '一小段黑白格纹终点带。' },
  'level-07-haunted-house': { name: '幽灵笑脸', message: '一张幽灵留下的笑脸便利贴。' },
  'level-08-fitness': { name: '发亮螺母', message: '一枚被握得发亮的杠铃螺母。' },
};

export function getLevelEgg(levelId: string): LevelEggContent {
  return LEVEL_EGGS[levelId] ?? { name: '旅程纪念', message: '一件记录这段旅程的小物件。' };
}