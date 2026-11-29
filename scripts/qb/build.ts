import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import zlib from 'node:zlib';
import {
  QUESTION_BANK_SCHEMA_VERSION,
  type ExamPaperConfig,
  type QuestionRecord,
  type SyncAssetEntry,
  type SyncDeltaEntry,
  type SyncDeltaPayload,
  type SyncManifest,
} from '../../src/types/questionBank';
import { loadAndValidateQuestionBank } from './loader';
import { ASSETS_DIR, DIST_QB_DIR, SEED_DIR, SNAPSHOTS_DIR } from './paths';

interface BuildSnapshot {
  schemaVersion: number;
  revision: number;
  contentHash: string;
  generatedAt: string;
  questions: Array<QuestionRecord & { contentHash: string }>;
  papers: ExamPaperConfig[];
}

function sha256Buffer(buf: Buffer): string {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function sha256String(str: string): string {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

function canonicalJson(obj: unknown): string {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return '[' + obj.map(canonicalJson).join(',') + ']';
  }
  const entries = Object.entries(obj as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));
  return '{' + entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',') + '}';
}

function collectReferencedAssets(questions: QuestionRecord[]): SyncAssetEntry[] {
  const referencedPaths = new Set<string>();
  for (const q of questions) {
    if (q.figure?.path) {
      referencedPaths.add(q.figure.path);
    }
  }

  const entries: SyncAssetEntry[] = [];
  const outAssetsDir = path.join(DIST_QB_DIR, 'assets');
  if (referencedPaths.size > 0) {
    fs.mkdirSync(outAssetsDir, { recursive: true });
  }

  for (const relPath of [...referencedPaths].sort()) {
    const srcPath = path.join(ASSETS_DIR, relPath);
    const buf = fs.readFileSync(srcPath);
    const hash = sha256Buffer(buf);
    const ext = path.extname(relPath) || '.bin';
    const hashedFileName = `${hash.slice(0, 16)}${ext}`;
    const destPath = path.join(outAssetsDir, hashedFileName);
    if (!fs.existsSync(destPath)) {
      fs.writeFileSync(destPath, buf);
    }
    entries.push({
      path: relPath.replace(/\\/g, '/'),
      url: `assets/${hashedFileName}`,
      sha256: hash,
      sizeBytes: buf.length,
    });
  }

  return entries;
}

function buildSqliteDb(
  dbPath: string,
  meta: {
    schemaVersion: number;
    revision: number;
    contentHash: string;
    publishedAt: string;
  },
  chapters: Array<{
    id: string;
    number: number;
    bookId: string;
    title: string;
    domain: string;
    examWeight: number;
  }>,
  questions: Array<QuestionRecord & { contentHash: string }>,
  papers: ExamPaperConfig[]
) {
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }

  const db = new DatabaseSync(dbPath);
  try {
    db.exec(`
      PRAGMA journal_mode = DELETE;
      PRAGMA foreign_keys = ON;

      CREATE TABLE sync_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE chapters_meta (
        id TEXT PRIMARY KEY,
        number INTEGER NOT NULL,
        book_id TEXT NOT NULL,
        title TEXT NOT NULL,
        domain TEXT NOT NULL,
        exam_weight INTEGER NOT NULL
      );

      CREATE TABLE questions (
        id TEXT PRIMARY KEY,
        chapter_id TEXT NOT NULL,
        book_id TEXT NOT NULL,
        type TEXT NOT NULL,
        difficulty INTEGER NOT NULL,
        status TEXT NOT NULL,
        version INTEGER NOT NULL,
        updated_at TEXT NOT NULL,
        source TEXT,
        year INTEGER,
        region TEXT,
        legacy_id TEXT,
        stem TEXT NOT NULL,
        figure_json TEXT,
        options_json TEXT,
        answer_json TEXT NOT NULL,
        explanation TEXT NOT NULL,
        hint TEXT,
        tags_json TEXT NOT NULL,
        usage_json TEXT NOT NULL,
        knowledge_point_ids_json TEXT NOT NULL,
        pitfall_ids_json TEXT NOT NULL,
        content_hash TEXT NOT NULL
      );

      CREATE TABLE question_tags (
        question_id TEXT NOT NULL,
        tag TEXT NOT NULL,
        PRIMARY KEY (question_id, tag),
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
      );

      CREATE TABLE question_usages (
        question_id TEXT NOT NULL,
        usage TEXT NOT NULL,
        PRIMARY KEY (question_id, usage),
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
      );

      CREATE TABLE papers (
        id TEXT PRIMARY KEY,
        book_id TEXT NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        recommended_minutes INTEGER NOT NULL,
        mode TEXT NOT NULL,
        question_ids_json TEXT NOT NULL,
        rules_json TEXT,
        status TEXT NOT NULL,
        version INTEGER NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX idx_questions_chapter_status_diff ON questions(chapter_id, status, difficulty);
      CREATE INDEX idx_questions_book_status_diff ON questions(book_id, status, difficulty);
      CREATE INDEX idx_questions_type_status ON questions(type, status);
      CREATE INDEX idx_question_tags_tag ON question_tags(tag);
      CREATE INDEX idx_question_usages_usage ON question_usages(usage);
    `);

    const insertMeta = db.prepare('INSERT INTO sync_meta (key, value) VALUES (?, ?)');
    const insertChapter = db.prepare(
      'INSERT INTO chapters_meta (id, number, book_id, title, domain, exam_weight) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const insertQuestion = db.prepare(`
      INSERT INTO questions (
        id, chapter_id, book_id, type, difficulty, status, version, updated_at,
        source, year, region, legacy_id, stem, figure_json, options_json,
        answer_json, explanation, hint, tags_json, usage_json,
        knowledge_point_ids_json, pitfall_ids_json, content_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertTag = db.prepare('INSERT INTO question_tags (question_id, tag) VALUES (?, ?)');
    const insertUsage = db.prepare('INSERT INTO question_usages (question_id, usage) VALUES (?, ?)');
    const insertPaper = db.prepare(`
      INSERT INTO papers (
        id, book_id, title, subtitle, recommended_minutes, mode,
        question_ids_json, rules_json, status, version, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      insertMeta.run('schema_version', String(meta.schemaVersion));
      insertMeta.run('revision', String(meta.revision));
      insertMeta.run('content_hash', meta.contentHash);
      insertMeta.run('published_at', meta.publishedAt);

      for (const ch of chapters) {
        insertChapter.run(ch.id, ch.number, ch.bookId, ch.title, ch.domain, ch.examWeight);
      }

      for (const q of questions) {
        insertQuestion.run(
          q.id,
          q.chapterId,
          q.bookId,
          q.type,
          q.difficulty,
          q.status,
          q.version,
          q.updatedAt,
          q.source ?? null,
          q.year ?? null,
          q.region ?? null,
          q.legacyId ?? null,
          q.stem,
          q.figure ? JSON.stringify(q.figure) : null,
          q.options ? JSON.stringify(q.options) : null,
          JSON.stringify(q.answer),
          q.explanation,
          q.hint ?? null,
          JSON.stringify(q.tags),
          JSON.stringify(q.usage),
          JSON.stringify(q.knowledgePointIds),
          JSON.stringify(q.pitfallIds),
          q.contentHash
        );
        for (const tag of q.tags) {
          insertTag.run(q.id, tag);
        }
        for (const usage of q.usage) {
          insertUsage.run(q.id, usage);
        }
      }

      for (const p of papers) {
        insertPaper.run(
          p.id,
          p.bookId,
          p.title,
          p.subtitle,
          p.recommendedMinutes,
          p.mode,
          JSON.stringify(p.questionIds),
          p.rules ? JSON.stringify(p.rules) : null,
          p.status,
          p.version,
          p.updatedAt
        );
      }

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    db.exec('VACUUM');
    const integrity = db.prepare('PRAGMA integrity_check').get() as { integrity_check: string };
    if (integrity?.integrity_check !== 'ok') {
      throw new Error(`SQLite 完整性检查失败: ${JSON.stringify(integrity)}`);
    }
  } finally {
    db.close();
  }
}

function generateDeltas(
  currentSnapshot: BuildSnapshot,
  maxLookback = 5
): SyncDeltaEntry[] {
  if (!fs.existsSync(SNAPSHOTS_DIR)) return [];

  const prevFiles = fs
    .readdirSync(SNAPSHOTS_DIR)
    .filter((f) => /^r\d+\.json$/.test(f))
    .map((f) => ({
      file: f,
      rev: Number(f.slice(1, -5)),
    }))
    .filter((item) => item.rev < currentSnapshot.revision)
    .sort((a, b) => b.rev - a.rev)
    .slice(0, maxLookback);

  if (prevFiles.length === 0) return [];

  const deltasDir = path.join(DIST_QB_DIR, 'deltas');
  fs.mkdirSync(deltasDir, { recursive: true });

  const currQuestionMap = new Map(currentSnapshot.questions.map((q) => [q.id, q]));
  const currPaperMap = new Map(currentSnapshot.papers.map((p) => [p.id, p]));
  const deltaEntries: SyncDeltaEntry[] = [];

  for (const prev of prevFiles) {
    const prevSnapshot: BuildSnapshot = JSON.parse(
      fs.readFileSync(path.join(SNAPSHOTS_DIR, prev.file), 'utf8')
    );
    if (prevSnapshot.schemaVersion !== currentSnapshot.schemaVersion) {
      continue;
    }

    const prevQuestionMap = new Map(prevSnapshot.questions.map((q) => [q.id, q]));
    const prevPaperMap = new Map(prevSnapshot.papers.map((p) => [p.id, p]));

    const upsertQuestions: QuestionRecord[] = [];
    const deprecateQuestionIds: string[] = [];
    let addedCount = 0;
    let updatedCount = 0;

    for (const [id, currQ] of currQuestionMap) {
      const oldQ = prevQuestionMap.get(id);
      if (!oldQ) {
        const { contentHash: _ignored, ...plainQ } = currQ;
        upsertQuestions.push(plainQ);
        addedCount++;
      } else if (oldQ.contentHash !== currQ.contentHash) {
        const { contentHash: _ignored, ...plainQ } = currQ;
        upsertQuestions.push(plainQ);
        updatedCount++;
      }
    }

    for (const [id] of prevQuestionMap) {
      if (!currQuestionMap.has(id)) {
        deprecateQuestionIds.push(id);
      }
    }

    const upsertPapers: ExamPaperConfig[] = [];
    const removePaperIds: string[] = [];

    for (const [id, currP] of currPaperMap) {
      const oldP = prevPaperMap.get(id);
      if (!oldP || canonicalJson(oldP) !== canonicalJson(currP)) {
        upsertPapers.push(currP);
      }
    }
    for (const [id] of prevPaperMap) {
      if (!currPaperMap.has(id)) {
        removePaperIds.push(id);
      }
    }

    const payload: SyncDeltaPayload = {
      schemaVersion: currentSnapshot.schemaVersion,
      fromRevision: prev.rev,
      toRevision: currentSnapshot.revision,
      generatedAt: currentSnapshot.generatedAt,
      upsertQuestions,
      deprecateQuestionIds,
      upsertPapers,
      removePaperIds,
    };

    const gzBuf = zlib.gzipSync(Buffer.from(JSON.stringify(payload), 'utf8'), { level: 9 });
    const fileName = `${prev.rev}-to-${currentSnapshot.revision}.json.gz`;
    fs.writeFileSync(path.join(deltasDir, fileName), gzBuf);

    deltaEntries.push({
      fromRevision: prev.rev,
      toRevision: currentSnapshot.revision,
      url: `deltas/${fileName}`,
      sha256: sha256Buffer(gzBuf),
      sizeBytes: gzBuf.length,
      addedCount,
      updatedCount,
      deprecatedCount: deprecateQuestionIds.length,
    });
  }

  return deltaEntries;
}

function main() {
  const force = process.argv.includes('--force');

  // 1. Validate first (never build broken data)
  const loaded = loadAndValidateQuestionBank();
  const errors = loaded.issues.filter((i) => i.severity === 'error');
  const warnings = loaded.issues.filter((i) => i.severity === 'warning');

  if (errors.length > 0) {
    console.error(`❌ 题库存在 ${errors.length} 条错误，已中止构建。请运行 npm run qb:validate 查看详情。`);
    process.exit(1);
  }
  if (warnings.length > 0) {
    console.warn(`⚠️  存在 ${warnings.length} 条警告（不影响构建，建议定期清理）。`);
  }

  // 2. Sort deterministically & compute per-question and overall hashes
  const sortedQuestions = [...loaded.questions]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((q) => ({
      ...q,
      contentHash: sha256String(canonicalJson(q)),
    }));
  const sortedPapers = [...loaded.papers].sort((a, b) => a.id.localeCompare(b.id));

  fs.mkdirSync(DIST_QB_DIR, { recursive: true });
  fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });
  fs.mkdirSync(SEED_DIR, { recursive: true });

  const assets = collectReferencedAssets(sortedQuestions);
  const overallHash = sha256String(
    canonicalJson({
      schemaVersion: QUESTION_BANK_SCHEMA_VERSION,
      questions: sortedQuestions.map((q) => [q.id, q.contentHash]),
      papers: sortedPapers,
      assets,
    })
  );

  // 3. Check previous manifest for idempotency & revision increment
  const manifestPath = path.join(DIST_QB_DIR, 'manifest.json');
  let prevRevision = 0;
  if (fs.existsSync(manifestPath)) {
    const prevManifest: SyncManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    prevRevision = prevManifest.revision;
    if (
      !force &&
      prevManifest.contentHash === overallHash &&
      prevManifest.schemaVersion === QUESTION_BANK_SCHEMA_VERSION
    ) {
      console.log(
        `ℹ️  题库内容与当前版本 r${prevManifest.revision} 完全一致（hash: ${overallHash.slice(0, 12)}），跳过重复构建。如需强制重打请加 --force。`
      );
      return;
    }
  }

  const revision = prevRevision + 1;
  const publishedAt = new Date().toISOString();
  const releaseDir = path.join(DIST_QB_DIR, 'releases', `r${revision}`);
  fs.mkdirSync(releaseDir, { recursive: true });

  // 4. Build SQLite content.db + gzipped distribution file
  const rawDbPath = path.join(releaseDir, 'content.db');
  buildSqliteDb(
    rawDbPath,
    {
      schemaVersion: QUESTION_BANK_SCHEMA_VERSION,
      revision,
      contentHash: overallHash,
      publishedAt,
    },
    loaded.chapters,
    sortedQuestions,
    sortedPapers
  );

  const rawDbBuf = fs.readFileSync(rawDbPath);
  const rawDbSha256 = sha256Buffer(rawDbBuf);
  const gzDbBuf = zlib.gzipSync(rawDbBuf, { level: 9 });
  const gzDbPath = path.join(releaseDir, 'content.db.gz');
  fs.writeFileSync(gzDbPath, gzDbBuf);

  // 5. Save snapshot & generate incremental deltas against previous revisions
  const currentSnapshot: BuildSnapshot = {
    schemaVersion: QUESTION_BANK_SCHEMA_VERSION,
    revision,
    contentHash: overallHash,
    generatedAt: publishedAt,
    questions: sortedQuestions,
    papers: sortedPapers,
  };
  const deltas = generateDeltas(currentSnapshot);
  fs.writeFileSync(
    path.join(SNAPSHOTS_DIR, `r${revision}.json`),
    JSON.stringify(currentSnapshot, null, 2),
    'utf8'
  );

  // 6. Write manifest.json
  const publishedCount = sortedQuestions.filter((q) => q.status === 'published').length;
  const manifest: SyncManifest = {
    schemaVersion: QUESTION_BANK_SCHEMA_VERSION,
    revision,
    contentHash: overallHash,
    publishedAt,
    totalQuestions: sortedQuestions.length,
    publishedQuestions: publishedCount,
    totalPapers: sortedPapers.length,
    full: {
      url: `releases/r${revision}/content.db.gz`,
      sha256: sha256Buffer(gzDbBuf),
      sizeBytes: gzDbBuf.length,
    },
    fullUncompressedSha256: rawDbSha256,
    deltas,
    assets,
  };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  // 7. Copy latest seed DB & manifest into public/seed/ for Capacitor offline-first startup
  fs.copyFileSync(rawDbPath, path.join(SEED_DIR, 'content.db'));
  fs.writeFileSync(path.join(SEED_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

  console.log(`✅ 题库构建成功！`);
  console.log(`   - Revision:      r${revision} (schema v${QUESTION_BANK_SCHEMA_VERSION})`);
  console.log(`   - 题目总数:      ${sortedQuestions.length}（已发布 ${publishedCount}） / 试卷 ${sortedPapers.length} 套`);
  console.log(
    `   - SQLite 体积:   ${(rawDbBuf.length / 1024).toFixed(1)} KB（压缩后 ${(gzDbBuf.length / 1024).toFixed(1)} KB）`
  );
  console.log(`   - 增量补丁:      生成 ${deltas.length} 个 delta 包`);
  console.log(`   - 服务器发布包:  dist-qb/manifest.json`);
  console.log(`   - App 离线种子:  public/seed/content.db`);
}

main();
