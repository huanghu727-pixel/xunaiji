import { describe, expect, it } from 'vitest';
import { splitGameTitle } from '../../src/ui/format';

describe('game title formatting', () => {
  it('在中英文边界拆分 Kiwi寻爱记', () => {
    expect(splitGameTitle('Kiwi寻爱记')).toEqual(['Kiwi', '寻爱记']);
  });

  it('短标题保持单行并清理首尾空格', () => {
    expect(splitGameTitle(' Kiwi ')).toEqual(['Kiwi']);
  });
});
