import type { BookId, QuizDifficulty } from './curriculum';

export type QuestionType = 'single_choice' | 'multi_choice' | 'fill_blank' | 'solution';

/**
 * 1: 入门, 2: 基础, 3: 中档(对应旧 medium), 4: 拔高(对应旧 hard), 5: 压轴/拓展
 */
export type QuestionDifficulty = 1 | 2 | 3 | 4 | 5;

export type QuestionStatus = 'draft' | 'review' | 'published' | 'deprecated';

export type QuestionUsage = 'chapter_quiz' | 'book_exam' | 'mock_exam' | 'special_drill';

export interface QuestionOption {
  key: string; // e.g. 'A', 'B', 'C', 'D'
  content: string;
}

export interface QuestionFigure {
  type: 'svg' | 'image';
  /** Relative path under content/assets/, e.g. "ch12/q_ch12_0010.svg" */
  path: string;
  alt: string;
  caption?: string;
}

/**
 * Canonical question entity (Single Source of Truth).
 * Stored as YAML in content/questions/ and compiled into SQLite content.db.
 */
export interface QuestionRecord {
  id: string;
  chapterId: string;
  bookId: BookId;
  type: QuestionType;
  difficulty: QuestionDifficulty;
  usage: QuestionUsage[];
  tags: string[];
  knowledgePointIds: string[];
  pitfallIds: string[];
  source?: string;
  year?: number;
  region?: string;
  status: QuestionStatus;
  version: number;
  updatedAt: string;
  stem: string;
  figure?: QuestionFigure;
  options?: QuestionOption[];
  answer: string | string[];
  explanation: string;
  hint?: string;
  legacyId?: string;
}

export interface DynamicPaperRules {
  perChapterCount?: number;
  difficultyMix?: Partial<Record<QuestionDifficulty, number>>;
  usageFilter?: QuestionUsage[];
}

export interface ExamPaperConfig {
  id: string;
  bookId: BookId;
  title: string;
  subtitle: string;
  recommendedMinutes: number;
  mode: 'fixed' | 'dynamic';
  questionIds: string[];
  rules?: DynamicPaperRules;
  status: QuestionStatus;
  version: number;
  updatedAt: string;
}

export interface TaxonomyConfig {
  version: number;
  updatedAt: string;
  /** Controlled tag vocabulary grouped by chapterId (or "global") */
  tagsByChapter: Record<string, string[]>;
}

// ---------- Server Distribution & iPad Offline Sync Protocol ----------

export const QUESTION_BANK_SCHEMA_VERSION = 1;

export interface SyncArtifactInfo {
  /** Path relative to manifest.json base URL */
  url: string;
  sha256: string;
  sizeBytes: number;
}

export interface SyncDeltaEntry extends SyncArtifactInfo {
  fromRevision: number;
  toRevision: number;
  addedCount: number;
  updatedCount: number;
  deprecatedCount: number;
}

export interface SyncAssetEntry {
  /** Logical path referenced by QuestionFigure.path */
  path: string;
  /** Content-addressed relative URL, e.g. "assets/<hash>.svg" */
  url: string;
  sha256: string;
  sizeBytes: number;
}

export interface SyncManifest {
  schemaVersion: number;
  revision: number;
  contentHash: string;
  publishedAt: string;
  totalQuestions: number;
  publishedQuestions: number;
  totalPapers: number;
  full: SyncArtifactInfo;
  fullUncompressedSha256: string;
  deltas: SyncDeltaEntry[];
  assets: SyncAssetEntry[];
}

export interface SyncDeltaPayload {
  schemaVersion: number;
  fromRevision: number;
  toRevision: number;
  generatedAt: string;
  upsertQuestions: QuestionRecord[];
  deprecateQuestionIds: string[];
  upsertPapers: ExamPaperConfig[];
  removePaperIds: string[];
}

// ---------- Compatibility helpers ----------

export function legacyDifficultyToNumeric(diff?: QuizDifficulty): QuestionDifficulty {
  return diff === 'hard' ? 4 : 3;
}

export function numericDifficultyToLegacy(diff: QuestionDifficulty): QuizDifficulty {
  return diff >= 4 ? 'hard' : 'medium';
}
