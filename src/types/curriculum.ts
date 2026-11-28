export type DomainType = '数与代数' | '图形与几何' | '统计与概率';

export type BookId = '7a' | '7b' | '8a' | '8b' | '9a' | '9b';

export type QuizDifficulty = 'medium' | 'hard';

export interface BookMeta {
  id: BookId;
  title: string;
  shortTitle: string;
  grade: string;
  subtitle: string;
  accentColor: string;
  bgLight: string;
}

export interface KnowledgePoint {
  title: string;
  summary: string;
  formula?: string;
  bullets: string[];
  tag?: string;
}

export interface PitfallItem {
  id: string;
  title: string;
  wrongExample: string;
  rightExample: string;
  reason: string;
  tip: string; // 避坑口诀
  severity: 'high' | 'medium';
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  difficulty?: QuizDifficulty;
  topicTag?: string;
}

export interface BookExamQuestion extends QuizQuestion {
  id: string;
  chapterId: string;
  difficulty: QuizDifficulty;
}

export interface BookExamData {
  bookId: BookId;
  title: string;
  subtitle: string;
  recommendedMinutes: number;
  questions: BookExamQuestion[];
}

export interface ChapterMasteryStat {
  chapterId: string;
  correct: number;
  total: number;
  rate: number;
}

export interface BookExamRecord {
  bookId: BookId;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  completedAt: string;
  chapterStats: ChapterMasteryStat[];
}

export interface ChapterData {
  id: string; // e.g., 'ch01' .. 'ch29'
  number: number; // 1..29
  bookId: BookId;
  title: string;
  domain: DomainType;
  examWeight: 1 | 2 | 3; // 1: 基础, 2: 重点, 3: 中考核心高频
  tldr: string;
  labTitle: string;
  labSubtitle: string;
  points: KnowledgePoint[];
  pitfalls: PitfallItem[];
  prerequisites: string[]; // chapter ids
  nextTopics: string[]; // chapter ids
  quiz: QuizQuestion[];
}
