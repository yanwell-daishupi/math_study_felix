import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { BOOK_EXAM_LIST, CHAPTERS } from '../../src/data';
import {
  legacyDifficultyToNumeric,
  type ExamPaperConfig,
  type QuestionOption,
  type QuestionRecord,
  type TaxonomyConfig,
} from '../../src/types/questionBank';
import {
  ASSETS_DIR,
  CONTENT_DIR,
  PAPERS_DIR,
  QUESTIONS_DIR,
  TAXONOMY_FILE,
} from './paths';

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

function toOptions(rawOptions: string[]): QuestionOption[] {
  return rawOptions.map((content, idx) => ({
    key: OPTION_KEYS[idx] ?? String(idx + 1),
    content: content.trim(),
  }));
}

function formatQuestionForYaml(q: QuestionRecord) {
  const out: Record<string, unknown> = {
    id: q.id,
    type: q.type,
    difficulty: q.difficulty,
    usage: q.usage,
    tags: q.tags,
  };
  if (q.knowledgePointIds.length > 0) out.knowledgePointIds = q.knowledgePointIds;
  if (q.pitfallIds.length > 0) out.pitfallIds = q.pitfallIds;
  if (q.source) out.source = q.source;
  if (q.legacyId) out.legacyId = q.legacyId;
  out.status = q.status;
  out.version = q.version;
  out.updatedAt = q.updatedAt;
  out.stem = q.stem;
  if (q.figure) out.figure = q.figure;
  if (q.options) out.options = q.options;
  out.answer = q.answer;
  out.explanation = q.explanation;
  if (q.hint) out.hint = q.hint;
  return out;
}

function main() {
  const force = process.argv.includes('--force');
  const today = new Date().toISOString().slice(0, 10);

  if (fs.existsSync(QUESTIONS_DIR) && fs.readdirSync(QUESTIONS_DIR).length > 0 && !force) {
    console.error(
      '❌ content/questions/ 已存在题目文件。为避免覆盖手工编辑内容，默认拒绝重复迁移。\n   如确认要重新生成，请运行: npm run qb:migrate -- --force'
    );
    process.exit(1);
  }

  fs.mkdirSync(QUESTIONS_DIR, { recursive: true });
  fs.mkdirSync(PAPERS_DIR, { recursive: true });
  fs.mkdirSync(ASSETS_DIR, { recursive: true });

  const questionsByChapter = new Map<string, QuestionRecord[]>();
  const tagsByChapter = new Map<string, Set<string>>();

  for (const ch of CHAPTERS) {
    questionsByChapter.set(ch.id, []);
    tagsByChapter.set(ch.id, new Set<string>());
  }

  // 1. Migrate chapter quizzes (174 questions)
  let quizCount = 0;
  for (const ch of CHAPTERS) {
    const list = questionsByChapter.get(ch.id)!;
    const tagSet = tagsByChapter.get(ch.id)!;

    ch.quiz.forEach((rawQ, idx) => {
      const seq = String(list.length + 1).padStart(4, '0');
      const id = `q_${ch.id}_${seq}`;
      const options = toOptions(rawQ.options);
      const answerKey = options[rawQ.answerIndex]?.key ?? 'A';
      const tags = rawQ.topicTag ? [rawQ.topicTag.trim()] : [];
      tags.forEach((t) => tagSet.add(t));

      list.push({
        id,
        chapterId: ch.id,
        bookId: ch.bookId,
        type: 'single_choice',
        difficulty: legacyDifficultyToNumeric(rawQ.difficulty),
        usage: ['chapter_quiz'],
        tags,
        knowledgePointIds: [],
        pitfallIds: [],
        source: '数理图鉴精选',
        status: 'published',
        version: 1,
        updatedAt: today,
        stem: rawQ.question.trim(),
        options,
        answer: answerKey,
        explanation: rawQ.explanation.trim(),
        legacyId: `${ch.id}-quiz-${idx + 1}`,
      });
      quizCount++;
    });
  }

  // 2. Migrate book exams (84 questions) + build paper configs
  let examCount = 0;
  const papers: ExamPaperConfig[] = [];

  for (const exam of BOOK_EXAM_LIST) {
    const paperQuestionIds: string[] = [];

    for (const rawQ of exam.questions) {
      const list = questionsByChapter.get(rawQ.chapterId);
      const tagSet = tagsByChapter.get(rawQ.chapterId);
      if (!list || !tagSet) {
        throw new Error(`分册测验 ${exam.bookId} 中的题目 ${rawQ.id} 引用了未知章节 ${rawQ.chapterId}`);
      }

      const seq = String(list.length + 1).padStart(4, '0');
      const id = `q_${rawQ.chapterId}_${seq}`;
      const options = toOptions(rawQ.options);
      const answerKey = options[rawQ.answerIndex]?.key ?? 'A';
      const tags = rawQ.topicTag ? [rawQ.topicTag.trim()] : [];
      tags.forEach((t) => tagSet.add(t));

      list.push({
        id,
        chapterId: rawQ.chapterId,
        bookId: exam.bookId,
        type: 'single_choice',
        difficulty: legacyDifficultyToNumeric(rawQ.difficulty),
        usage: ['book_exam'],
        tags,
        knowledgePointIds: [],
        pitfallIds: [],
        source: '数理图鉴分册验收',
        status: 'published',
        version: 1,
        updatedAt: today,
        stem: rawQ.question.trim(),
        options,
        answer: answerKey,
        explanation: rawQ.explanation.trim(),
        legacyId: rawQ.id,
      });

      paperQuestionIds.push(id);
      examCount++;
    }

    papers.push({
      id: `exam_${exam.bookId}_v1`,
      bookId: exam.bookId,
      title: exam.title,
      subtitle: exam.subtitle,
      recommendedMinutes: exam.recommendedMinutes,
      mode: 'fixed',
      questionIds: paperQuestionIds,
      status: 'published',
      version: 1,
      updatedAt: today,
    });
  }

  // 3. Write per-chapter YAML files
  for (const ch of CHAPTERS) {
    const list = questionsByChapter.get(ch.id)!;
    const payload = {
      chapterId: ch.id,
      bookId: ch.bookId,
      chapterTitle: ch.title,
      questions: list.map(formatQuestionForYaml),
    };
    const yamlText =
      `# 第 ${ch.number} 章：${ch.title}（${ch.bookId}）\n` +
      `# 维护规范见 content/README.md；编辑后请运行 npm run qb:validate\n\n` +
      YAML.stringify(payload, {
        lineWidth: 120,
        defaultStringType: 'PLAIN',
        defaultKeyType: 'PLAIN',
      });
    fs.writeFileSync(path.join(QUESTIONS_DIR, `${ch.id}.yaml`), yamlText, 'utf8');
  }

  // 4. Write papers YAML
  const papersYaml =
    `# 全六册综合验收测验配置（与题库题目解耦，仅引用不可变 questionIds）\n\n` +
    YAML.stringify(
      { papers },
      {
        lineWidth: 120,
      }
    );
  fs.writeFileSync(path.join(PAPERS_DIR, 'book-exams.yaml'), papersYaml, 'utf8');

  // 5. Write taxonomy YAML
  const taxonomy: TaxonomyConfig = {
    version: 1,
    updatedAt: today,
    tagsByChapter: {
      global: ['分类讨论', '数形结合', '整体思想', '方程思想', '转化与化归', '中考压轴'],
      ...Object.fromEntries(
        CHAPTERS.map((ch) => [ch.id, [...tagsByChapter.get(ch.id)!].sort((a, b) => a.localeCompare(b, 'zh-CN'))])
      ),
    },
  };
  const taxonomyYaml =
    `# 受控考点/模型标签词表（避免同义词碎片）\n` +
    `# 新增题目标签时请同步维护此文件\n\n` +
    YAML.stringify(taxonomy, { lineWidth: 120 });
  fs.writeFileSync(TAXONOMY_FILE, taxonomyYaml, 'utf8');

  // 6. Write authoring guide
  const contentReadme = `# 题库内容源目录（Git Single Source of Truth）

本目录是「数理图鉴」题库的唯一权威源文件目录，使用纯文本 YAML 管理，构建后自动编译为 SQLite 数据库（\`content.db\`）及增量同步补丁供自建服务器与 iPad Capacitor 端离线同步。

## 目录结构

- \`questions/ch01.yaml ~ ch29.yaml\`：按人教版 29 章拆分的题目文件
- \`papers/book-exams.yaml\`：套卷配置文件（仅引用不可变题目 \`id\`）
- \`taxonomy.yaml\`：受控考点/模型标签词表
- \`assets/\`：静态几何配图目录（如 \`assets/ch12/q_ch12_0010.svg\`）

## 录题与维护规则

1. **ID 不可变**：新题按本章最大编号顺延（如 \`q_ch01_0010\`），严禁修改或复用已有 ID。
2. **严禁硬删已发布题**：题目如废弃，请将 \`status\` 改为 \`deprecated\` 并递增 \`version\`，确保 iPad 端已有错题记录不受影响。
3. **修改题目内容**：修改题干、选项、答案或解析后，请递增 \`version\` 并更新 \`updatedAt\`。
4. **LaTeX 写法**：YAML 中写**单反斜杠**即可（例如 \`'$-\\frac{1}{2}$'\`），不要写双反斜杠。
5. **难度分级（1~5）**：
   - \`1\` 入门 / \`2\` 基础 / \`3\` 中档（对应原 medium）/ \`4\` 拔高（对应原 hard）/ \`5\` 压轴拓展

## 常用本地工具命令

\`\`\`bash
# 1. 校验全库（Schema + KaTeX 公式语法 + 引用完整性 + 查重）
npm run qb:validate

# 2. 查看 29 章 × 5 难度覆盖度体检报告
npm run qb:stats

# 3. 构建版本化 SQLite 数据库、增量补丁、manifest.json 与 App 离线种子库
npm run qb:build
\`\`\`
`;
  fs.writeFileSync(path.join(CONTENT_DIR, 'README.md'), contentReadme, 'utf8');

  const assetsReadme = `# 题目静态配图目录

将几何/函数静态配图（推荐轻量化 \`.svg\`）按章节放入本目录，例如：

- \`content/assets/ch12/q_ch12_0010.svg\`

在对应题目 YAML 中引用：

\`\`\`yaml
figure:
  type: svg
  path: ch12/q_ch12_0010.svg
  alt: 含公共边的全等三角形示意图
\`\`\`

运行 \`npm run qb:build\` 时会自动按内容哈希打包至 \`dist-qb/assets/\`，iPad 同步时按需增量下载并离线缓存，无需重新打包 Xcode 工程。
`;
  fs.writeFileSync(path.join(ASSETS_DIR, 'README.md'), assetsReadme, 'utf8');

  console.log(
    `✅ 迁移完成！共导出 ${quizCount + examCount} 道题（随堂微测 ${quizCount} 题 + 分册测验 ${examCount} 题），写入 29 个章节 YAML、6 套分册试卷配置与受控词表。`
  );
}

main();
