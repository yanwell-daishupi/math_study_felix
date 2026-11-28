import React from 'react';
import {
  Ch01Lab, Ch02Lab, Ch03Lab, Ch04Lab, Ch05Lab,
  Ch06Lab, Ch07Lab, Ch08Lab, Ch09Lab, Ch10Lab,
} from './Grade7Labs';
import {
  Ch11Lab, Ch12Lab, Ch13Lab, Ch14Lab, Ch15Lab,
  Ch16Lab, Ch17Lab, Ch18Lab, Ch19Lab, Ch20Lab,
} from './Grade8Labs';
import {
  Ch21Lab, Ch22Lab, Ch23Lab, Ch24Lab, Ch25Lab,
  Ch26Lab, Ch27Lab, Ch28Lab, Ch29Lab,
} from './Grade9Labs';

const LAB_COMPONENTS: Record<string, React.FC> = {
  ch01: Ch01Lab,
  ch02: Ch02Lab,
  ch03: Ch03Lab,
  ch04: Ch04Lab,
  ch05: Ch05Lab,
  ch06: Ch06Lab,
  ch07: Ch07Lab,
  ch08: Ch08Lab,
  ch09: Ch09Lab,
  ch10: Ch10Lab,
  ch11: Ch11Lab,
  ch12: Ch12Lab,
  ch13: Ch13Lab,
  ch14: Ch14Lab,
  ch15: Ch15Lab,
  ch16: Ch16Lab,
  ch17: Ch17Lab,
  ch18: Ch18Lab,
  ch19: Ch19Lab,
  ch20: Ch20Lab,
  ch21: Ch21Lab,
  ch22: Ch22Lab,
  ch23: Ch23Lab,
  ch24: Ch24Lab,
  ch25: Ch25Lab,
  ch26: Ch26Lab,
  ch27: Ch27Lab,
  ch28: Ch28Lab,
  ch29: Ch29Lab,
};

export const ChapterLab: React.FC<{ chapterId: string }> = ({ chapterId }) => {
  const Comp = LAB_COMPONENTS[chapterId];
  if (!Comp) return null;
  return <Comp />;
};
