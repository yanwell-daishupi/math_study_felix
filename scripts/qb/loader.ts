import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { CHAPTERS } from '../../src/data';
import type { ChapterData } from '../../src/types/curriculum';
import type {
  ExamPaperConfig,
  QuestionRecord,
  TaxonomyConfig,
} from '../../src/types/questionBank';
import {
  ASSETS_DIR,
  PAPERS_DIR,
  QUESTIONS_DIR,
  TAXONOMY_FILE,
} from './paths';
import {
  ChapterQuestionFileSchema,
  PapersFileSchema,
  TaxonomyFileSchema,
  normalizePaperRecord,
  normalizeQuestionRecord,
  normalizeStemForDedup,
  validateMathText,
} from './schema';

export interface ValidationIssue {
  severity: 'error' | 'warning';
  file: string;
  questionId?: string;
  field?: string;
  message: string;
}

export interface LoadedQuestionBank {
  chapters: ChapterData[];
  chapterMap: Map<string, ChapterData>;
  questions: QuestionRecord[];
  papers: ExamPaperConfig[];
  taxonomy: TaxonomyConfig | null;
  issues: ValidationIssue[];
}

export function loadAndValidateQuestionBank(options?: {
  allowUnlistedTags?: boolean;
}): LoadedQuestionBank {
  const issues: ValidationIssue[] = [];
  const chapterMap = new Map<string, ChapterData>(CHAPTERS.map((ch) => [ch.id, ch]));
  const questions: QuestionRecord[] = [];
  const papers: ExamPaperConfig[] = [];
  let taxonomy: TaxonomyConfig | null = null;

  // 1. Load taxonomy.yaml (controlled vocabulary)
  if (fs.existsSync(TAXONOMY_FILE)) {
    try {
      const raw = fs.readFileSync(TAXONOMY_FILE, 'utf8');
      const parsed = TaxonomyFileSchema.safeParse(YAML.parse(raw));
      if (!parsed.success) {
        for (const err of parsed.error.issues) {
          issues.push({
            severity: 'error',
            file: 'content/taxonomy.yaml',
            field: err.path.join('.'),
            message: err.message,
          });
        }
      } else {
        taxonomy = parsed.data;
      }
    } catch (err) {
      issues.push({
        severity: 'error',
        file: 'content/taxonomy.yaml',
        message: `YAML 解析失败: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  } else {
    issues.push({
      severity: 'warning',
      file: 'content/taxonomy.yaml',
      message: '未找到受控词表文件 taxonomy.yaml，将跳过标签白名单检查',
    });
  }

  // 2. Load question YAML files
  if (!fs.existsSync(QUESTIONS_DIR)) {
    issues.push({
      severity: 'error',
      file: 'content/questions/',
      message: '题库目录不存在，请先运行 npm run qb:migrate 初始化题库源文件',
    });
    return { chapters: CHAPTERS, chapterMap, questions, papers, taxonomy, issues };
  }

  const questionFiles = fs
    .readdirSync(QUESTIONS_DIR)
    .filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'))
    .sort();

  const seenIds = new Map<string, string>();
  const seenLegacyIds = new Map<string, string>();
  const seenStems = new Map<string, { id: string; file: string }>();

  for (const filename of questionFiles) {
    const relPath = `content/questions/${filename}`;
    const fullPath = path.join(QUESTIONS_DIR, filename);

    let doc: unknown;
    try {
      doc = YAML.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch (err) {
      issues.push({
        severity: 'error',
        file: relPath,
        message: `YAML 解析失败: ${err instanceof Error ? err.message : String(err)}`,
      });
      continue;
    }

    const parsedFile = ChapterQuestionFileSchema.safeParse(doc);
    if (!parsedFile.success) {
      for (const err of parsedFile.error.issues) {
        issues.push({
          severity: 'error',
          file: relPath,
          field: err.path.join('.'),
          message: err.message,
        });
      }
      continue;
    }

    const fileData = parsedFile.data;
    const chapterMeta = chapterMap.get(fileData.chapterId);
    if (!chapterMeta) {
      issues.push({
        severity: 'error',
        file: relPath,
        field: 'chapterId',
        message: `未知章节 ID "${fileData.chapterId}"`,
      });
      continue;
    }

    if (chapterMeta.bookId !== fileData.bookId) {
      issues.push({
        severity: 'error',
        file: relPath,
        field: 'bookId',
        message: `文件 bookId="${fileData.bookId}" 与章节 ${fileData.chapterId} 所属分册 "${chapterMeta.bookId}" 不一致`,
      });
    }

    const validPitfallIds = new Set(chapterMeta.pitfalls.map((p) => p.id));
    const allowedTags = taxonomy
      ? new Set([
          ...(taxonomy.tagsByChapter.global ?? []),
          ...(taxonomy.tagsByChapter[fileData.chapterId] ?? []),
        ])
      : null;

    for (const rawItem of fileData.questions) {
      const q = normalizeQuestionRecord(rawItem, fileData.chapterId, fileData.bookId);

      // Unique ID check
      const prevFile = seenIds.get(q.id);
      if (prevFile) {
        issues.push({
          severity: 'error',
          file: relPath,
          questionId: q.id,
          field: 'id',
          message: `题目 ID 重复（已在 ${prevFile} 中定义）`,
        });
      } else {
        seenIds.set(q.id, relPath);
      }

      // Unique legacyId check
      if (q.legacyId) {
        const prevLegacy = seenLegacyIds.get(q.legacyId);
        if (prevLegacy) {
          issues.push({
            severity: 'error',
            file: relPath,
            questionId: q.id,
            field: 'legacyId',
            message: `legacyId "${q.legacyId}" 重复（已在 ${prevLegacy} 中使用）`,
          });
        } else {
          seenLegacyIds.set(q.legacyId, `${relPath}#${q.id}`);
        }
      }

      // ID prefix consistency
      if (!q.id.startsWith(`q_${q.chapterId}_`)) {
        issues.push({
          severity: 'error',
          file: relPath,
          questionId: q.id,
          field: 'id',
          message: `题目 ID "${q.id}" 与所属章节 "${q.chapterId}" 不匹配（应以 q_${q.chapterId}_ 开头）`,
        });
      }

      // Chapter / book consistency
      const qChapter = chapterMap.get(q.chapterId);
      if (!qChapter) {
        issues.push({
          severity: 'error',
          file: relPath,
          questionId: q.id,
          field: 'chapterId',
          message: `未知 chapterId "${q.chapterId}"`,
        });
      } else if (qChapter.bookId !== q.bookId) {
        issues.push({
          severity: 'error',
          file: relPath,
          questionId: q.id,
          field: 'bookId',
          message: `bookId "${q.bookId}" 与章节 ${q.chapterId} 所属分册 "${qChapter.bookId}" 不一致`,
        });
      }

      // Pitfall reference check
      for (const pid of q.pitfallIds) {
        if (!validPitfallIds.has(pid)) {
          issues.push({
            severity: 'error',
            file: relPath,
            questionId: q.id,
            field: 'pitfallIds',
            message: `引用了不存在的易错点 ID "${pid}"（本章合法值: ${[...validPitfallIds].join(', ')}）`,
          });
        }
      }

      // Controlled tag vocabulary check
      if (allowedTags && !options?.allowUnlistedTags) {
        for (const tag of q.tags) {
          if (!allowedTags.has(tag)) {
            issues.push({
              severity: 'warning',
              file: relPath,
              questionId: q.id,
              field: 'tags',
              message: `标签 "${tag}" 未登记在 content/taxonomy.yaml 中（请同步加入受控词表以防同义词碎片）`,
            });
          }
        }
      }

      // Asset existence check
      if (q.figure) {
        const assetFullPath = path.join(ASSETS_DIR, q.figure.path);
        if (!fs.existsSync(assetFullPath)) {
          issues.push({
            severity: 'error',
            file: relPath,
            questionId: q.id,
            field: 'figure.path',
            message: `配图文件不存在: content/assets/${q.figure.path}`,
          });
        }
      }

      // Type-specific option & answer checks
      if (q.type === 'single_choice' || q.type === 'multi_choice') {
        if (!q.options || q.options.length < 2) {
          issues.push({
            severity: 'error',
            file: relPath,
            questionId: q.id,
            field: 'options',
            message: '选择题至少需要 2 个选项',
          });
        } else {
          const optionKeys = new Set<string>();
          const optionContents = new Set<string>();
          for (const opt of q.options) {
            if (optionKeys.has(opt.key)) {
              issues.push({
                severity: 'error',
                file: relPath,
                questionId: q.id,
                field: 'options',
                message: `存在重复选项 key "${opt.key}"`,
              });
            }
            optionKeys.add(opt.key);

            const normContent = opt.content.replace(/\s+/g, '');
            if (optionContents.has(normContent)) {
              issues.push({
                severity: 'error',
                file: relPath,
                questionId: q.id,
                field: 'options',
                message: `存在内容完全重复的选项 "${opt.content}"`,
              });
            }
            optionContents.add(normContent);

            // KaTeX validation on option
            for (const mathErr of validateMathText(opt.content)) {
              issues.push({
                severity: 'error',
                file: relPath,
                questionId: q.id,
                field: `options.${opt.key}`,
                message: mathErr,
              });
            }
          }

          if (q.type === 'single_choice') {
            if (typeof q.answer !== 'string' || !optionKeys.has(q.answer)) {
              issues.push({
                severity: 'error',
                file: relPath,
                questionId: q.id,
                field: 'answer',
                message: `单选题答案 "${JSON.stringify(q.answer)}" 未命中任何选项 key（合法值: ${[...optionKeys].join(', ')}）`,
              });
            }
          } else {
            if (
              !Array.isArray(q.answer) ||
              q.answer.length < 1 ||
              q.answer.some((k) => !optionKeys.has(k))
            ) {
              issues.push({
                severity: 'error',
                file: relPath,
                questionId: q.id,
                field: 'answer',
                message: `多选题答案必须是合法选项 key 数组（合法值: ${[...optionKeys].join(', ')}）`,
              });
            }
          }
        }
      }

      // KaTeX validation on stem, explanation, hint
      for (const mathErr of validateMathText(q.stem)) {
        issues.push({
          severity: 'error',
          file: relPath,
          questionId: q.id,
          field: 'stem',
          message: mathErr,
        });
      }
      for (const mathErr of validateMathText(q.explanation)) {
        issues.push({
          severity: 'error',
          file: relPath,
          questionId: q.id,
          field: 'explanation',
          message: mathErr,
        });
      }
      if (q.hint) {
        for (const mathErr of validateMathText(q.hint)) {
          issues.push({
            severity: 'error',
            file: relPath,
            questionId: q.id,
            field: 'hint',
            message: mathErr,
          });
        }
      }

      // Duplicate stem detection (only among active non-deprecated questions)
      if (q.status !== 'deprecated') {
        const normStem = normalizeStemForDedup(q.stem);
        const dup = seenStems.get(normStem);
        if (dup) {
          issues.push({
            severity: 'warning',
            file: relPath,
            questionId: q.id,
            field: 'stem',
            message: `疑似与 ${dup.file}#${dup.id} 题干完全重复，请确认是否为变式题`,
          });
        } else {
          seenStems.set(normStem, { id: q.id, file: relPath });
        }
      }

      questions.push(q);
    }
  }

  // 3. Load papers YAML files
  const questionById = new Map(questions.map((q) => [q.id, q]));
  const seenPaperIds = new Set<string>();

  if (fs.existsSync(PAPERS_DIR)) {
    const paperFiles = fs
      .readdirSync(PAPERS_DIR)
      .filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'))
      .sort();

    for (const filename of paperFiles) {
      const relPath = `content/papers/${filename}`;
      const fullPath = path.join(PAPERS_DIR, filename);

      let doc: unknown;
      try {
        doc = YAML.parse(fs.readFileSync(fullPath, 'utf8'));
      } catch (err) {
        issues.push({
          severity: 'error',
          file: relPath,
          message: `YAML 解析失败: ${err instanceof Error ? err.message : String(err)}`,
        });
        continue;
      }

      const parsed = PapersFileSchema.safeParse(doc);
      if (!parsed.success) {
        for (const err of parsed.error.issues) {
          issues.push({
            severity: 'error',
            file: relPath,
            field: err.path.join('.'),
            message: err.message,
          });
        }
        continue;
      }

      for (const rawPaper of parsed.data.papers) {
        const paper = normalizePaperRecord(rawPaper);
        if (seenPaperIds.has(paper.id)) {
          issues.push({
            severity: 'error',
            file: relPath,
            questionId: paper.id,
            field: 'id',
            message: `试卷 ID "${paper.id}" 重复`,
          });
          continue;
        }
        seenPaperIds.add(paper.id);

        if (paper.mode === 'fixed') {
          if (paper.questionIds.length === 0) {
            issues.push({
              severity: 'error',
              file: relPath,
              questionId: paper.id,
              field: 'questionIds',
              message: '固定组卷模式（fixed）必须包含至少 1 道题目 ID',
            });
          }
          const paperSeenQs = new Set<string>();
          for (const qid of paper.questionIds) {
            if (paperSeenQs.has(qid)) {
              issues.push({
                severity: 'error',
                file: relPath,
                questionId: paper.id,
                field: 'questionIds',
                message: `试卷内包含重复题目 ID "${qid}"`,
              });
            }
            paperSeenQs.add(qid);

            const q = questionById.get(qid);
            if (!q) {
              issues.push({
                severity: 'error',
                file: relPath,
                questionId: paper.id,
                field: 'questionIds',
                message: `试卷引用了不存在的题目 ID "${qid}"`,
              });
            } else {
              if (q.bookId !== paper.bookId) {
                issues.push({
                  severity: 'error',
                  file: relPath,
                  questionId: paper.id,
                  field: 'questionIds',
                  message: `题目 "${qid}" 属于 ${q.bookId}，与试卷分册 ${paper.bookId} 不一致`,
                });
              }
              if (q.status !== 'published') {
                issues.push({
                  severity: 'error',
                  file: relPath,
                  questionId: paper.id,
                  field: 'questionIds',
                  message: `题目 "${qid}" 状态为 "${q.status}"，不可加入已发布试卷`,
                });
              }
            }
          }
        }

        papers.push(paper);
      }
    }
  }

  return {
    chapters: CHAPTERS,
    chapterMap,
    questions,
    papers,
    taxonomy,
    issues,
  };
}
