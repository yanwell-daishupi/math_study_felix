import katex from 'katex';
import { z } from 'zod';
import type { BookId } from '../../src/types/curriculum';
import type {
  ExamPaperConfig,
  QuestionDifficulty,
  QuestionRecord,
  TaxonomyConfig,
} from '../../src/types/questionBank';

export const BookIdSchema = z.enum(['7a', '7b', '8a', '8b', '9a', '9b']);
export const QuestionTypeSchema = z.enum([
  'single_choice',
  'multi_choice',
  'fill_blank',
  'solution',
]);
export const QuestionDifficultySchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);
export const QuestionStatusSchema = z.enum(['draft', 'review', 'published', 'deprecated']);
export const QuestionUsageSchema = z.enum([
  'chapter_quiz',
  'book_exam',
  'mock_exam',
  'special_drill',
]);

export const QuestionOptionSchema = z.object({
  key: z.string().trim().min(1, '选项 key 不能为空'),
  content: z.string().trim().min(1, '选项内容不能为空'),
});

export const QuestionFigureSchema = z.object({
  type: z.enum(['svg', 'image']),
  path: z
    .string()
    .trim()
    .min(1)
    .refine((p) => !p.startsWith('/') && !p.includes('..'), '配图路径必须为相对路径且不能包含 ..'),
  alt: z.string().trim().min(1, '配图 alt 描述不能为空'),
  caption: z.string().trim().optional(),
});

export const QuestionYamlItemSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^q_ch\d{2}_\d{4,}$/, '题目 id 必须符合格式 q_chXX_XXXX（例如 q_ch01_0001）'),
  chapterId: z
    .string()
    .trim()
    .regex(/^ch\d{2}$/, 'chapterId 必须符合格式 chXX（例如 ch01）')
    .optional(),
  bookId: BookIdSchema.optional(),
  type: QuestionTypeSchema,
  difficulty: QuestionDifficultySchema,
  usage: z.array(QuestionUsageSchema).min(1, '至少指定一个 usage 场景'),
  tags: z.array(z.string().trim().min(1)).default([]),
  knowledgePointIds: z.array(z.string().trim().min(1)).default([]),
  pitfallIds: z.array(z.string().trim().min(1)).default([]),
  source: z.string().trim().optional(),
  year: z.number().int().min(1990).max(2100).optional(),
  region: z.string().trim().optional(),
  status: QuestionStatusSchema.default('published'),
  version: z.number().int().min(1).default(1),
  updatedAt: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}(T.*)?$/, 'updatedAt 必须为 YYYY-MM-DD 或 ISO 时间格式'),
  stem: z.string().trim().min(1, '题干 stem 不能为空'),
  figure: QuestionFigureSchema.optional(),
  options: z.array(QuestionOptionSchema).optional(),
  answer: z.union([
    z.string().trim().min(1, '答案不能为空'),
    z.array(z.string().trim().min(1)).min(1, '答案数组不能为空'),
  ]),
  explanation: z.string().trim().min(1, '解析 explanation 不能为空'),
  hint: z.string().trim().optional(),
  legacyId: z.string().trim().optional(),
});

export const ChapterQuestionFileSchema = z.object({
  chapterId: z.string().trim().regex(/^ch\d{2}$/),
  bookId: BookIdSchema,
  chapterTitle: z.string().trim().min(1),
  questions: z.array(QuestionYamlItemSchema),
});

export const ExamPaperSchema = z.object({
  id: z.string().trim().min(1),
  bookId: BookIdSchema,
  title: z.string().trim().min(1),
  subtitle: z.string().trim().min(1),
  recommendedMinutes: z.number().int().min(5).max(180),
  mode: z.enum(['fixed', 'dynamic']),
  questionIds: z.array(z.string().trim().min(1)).default([]),
  rules: z
    .object({
      perChapterCount: z.number().int().min(1).max(20).optional(),
      difficultyMix: z.record(z.string(), z.number().int().min(0)).optional(),
      usageFilter: z.array(QuestionUsageSchema).optional(),
    })
    .optional(),
  status: QuestionStatusSchema.default('published'),
  version: z.number().int().min(1).default(1),
  updatedAt: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}(T.*)?$/, 'updatedAt 必须为 YYYY-MM-DD 或 ISO 时间格式'),
});

export const PapersFileSchema = z.object({
  papers: z.array(ExamPaperSchema),
});

export const TaxonomyFileSchema = z.object({
  version: z.number().int().min(1),
  updatedAt: z.string().trim().min(1),
  tagsByChapter: z.record(z.string(), z.array(z.string().trim().min(1))),
});

export type ParsedQuestionFile = z.infer<typeof ChapterQuestionFileSchema>;

/**
 * Validate inline $...$ KaTeX expressions inside a text field.
 * Returns a list of human-readable error strings (empty = valid).
 */
export function validateMathText(text: string): string[] {
  const errors: string[] = [];

  // Count unescaped dollar signs (ignore \$)
  let unescapedDollarCount = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '$' && (i === 0 || text[i - 1] !== '\\')) {
      unescapedDollarCount++;
    }
  }
  if (unescapedDollarCount % 2 !== 0) {
    errors.push(`存在未配对的 $ 符号（共 ${unescapedDollarCount} 个）`);
    return errors;
  }

  // Extract inline $...$ chunks (matching MathText.tsx behavior)
  const regex = /(?<!\\)\$([^$]+?)(?<!\\)\$/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const expr = match[1];
    if (!expr.trim()) {
      errors.push('存在空公式 $$');
      continue;
    }

    // Catch accidental TS double-escaped LaTeX commands like \\frac, \\le, \\pm in YAML
    // (Note: \\ followed by whitespace/newline/symbol is valid line break in cases/aligned)
    const doubleEscapeMatch = expr.match(/\\\\([a-zA-Z]+)/);
    if (doubleEscapeMatch) {
      errors.push(
        `公式 "${expr}" 中疑似包含多余的双反斜杠转义 "${doubleEscapeMatch[0]}"（YAML 中应写单反斜杠 \\${doubleEscapeMatch[1]}）`
      );
    }

    try {
      katex.renderToString(expr, {
        displayMode: false,
        throwOnError: true,
        strict: false,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`KaTeX 渲染错误 "${expr}": ${msg}`);
    }
  }

  return errors;
}

/** Normalize stem text for near-duplicate detection */
export function normalizeStemForDedup(stem: string): string {
  return stem
    .replace(/\s+/g, '')
    .replace(/[（(]\s*[)）]/g, '')
    .replace(/[，。；：、？！,.?:;!]/g, '')
    .toLowerCase();
}

export function normalizeQuestionRecord(
  item: z.infer<typeof QuestionYamlItemSchema>,
  fileChapterId: string,
  fileBookId: BookId
): QuestionRecord {
  return {
    id: item.id,
    chapterId: item.chapterId ?? fileChapterId,
    bookId: item.bookId ?? fileBookId,
    type: item.type,
    difficulty: item.difficulty as QuestionDifficulty,
    usage: item.usage,
    tags: item.tags ?? [],
    knowledgePointIds: item.knowledgePointIds ?? [],
    pitfallIds: item.pitfallIds ?? [],
    source: item.source,
    year: item.year,
    region: item.region,
    status: item.status,
    version: item.version,
    updatedAt: item.updatedAt,
    stem: item.stem,
    figure: item.figure,
    options: item.options,
    answer: item.answer,
    explanation: item.explanation,
    hint: item.hint,
    legacyId: item.legacyId,
  };
}

export function normalizePaperRecord(paper: z.infer<typeof ExamPaperSchema>): ExamPaperConfig {
  return {
    id: paper.id,
    bookId: paper.bookId,
    title: paper.title,
    subtitle: paper.subtitle,
    recommendedMinutes: paper.recommendedMinutes,
    mode: paper.mode,
    questionIds: paper.questionIds,
    rules: paper.rules as ExamPaperConfig['rules'],
    status: paper.status,
    version: paper.version,
    updatedAt: paper.updatedAt,
  };
}

export type { TaxonomyConfig };
