import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  GitBranch,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { BookId, ChapterData, QuizDifficulty } from '../types/curriculum';
import { BOOK_EXAMS, CHAPTER_MAP, CHAPTERS, getBookMeta, getChaptersByBook } from '../data';
import { MathText } from './MathText';
import { ChapterLab } from './labs/ChapterLab';

interface ChapterViewProps {
  chapter: ChapterData;
  isMastered: boolean;
  isBookmarked: boolean;
  onToggleMastered: (id: string) => void;
  onToggleBookmarked: (id: string) => void;
  onSelectChapter: (id: string) => void;
  onOpenBookExam: (bookId: BookId) => void;
}

export const ChapterView: React.FC<ChapterViewProps> = ({
  chapter,
  isMastered,
  isBookmarked,
  onToggleMastered,
  onToggleBookmarked,
  onSelectChapter,
  onOpenBookExam,
}) => {
  const book = getBookMeta(chapter.bookId);
  const bookChapters = getChaptersByBook(chapter.bookId);
  const isLastChapterOfBook = bookChapters[bookChapters.length - 1]?.id === chapter.id;
  const bookExam = BOOK_EXAMS[chapter.bookId];

  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizFilter, setQuizFilter] = useState<'all' | QuizDifficulty>('all');

  useEffect(() => {
    setSelectedAnswers({});
    setQuizFilter('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [chapter.id]);

  const curIdx = CHAPTERS.findIndex((c) => c.id === chapter.id);
  const prevChapter = curIdx > 0 ? CHAPTERS[curIdx - 1] : null;
  const nextChapter = curIdx < CHAPTERS.length - 1 ? CHAPTERS[curIdx + 1] : null;

  const domainBadgeClass =
    chapter.domain === '数与代数'
      ? 'badge-algebra'
      : chapter.domain === '图形与几何'
      ? 'badge-geometry'
      : 'badge-stats';

  const weightLabel =
    chapter.examWeight === 3 ? '★★★ 中考核心高频' : chapter.examWeight === 2 ? '★★ 学期重点' : '★ 基础入门';

  // Quiz statistics
  const indexedQuiz = chapter.quiz.map((q, idx) => ({
    ...q,
    origIdx: idx,
    diff: (q.difficulty ?? 'medium') as QuizDifficulty,
  }));
  const mediumQuestions = indexedQuiz.filter((q) => q.diff === 'medium');
  const hardQuestions = indexedQuiz.filter((q) => q.diff === 'hard');
  const visibleQuiz = indexedQuiz.filter((q) => quizFilter === 'all' || q.diff === quizFilter);

  const answeredCount = Object.keys(selectedAnswers).length;
  const mediumCorrect = mediumQuestions.filter((q) => selectedAnswers[q.origIdx] === q.answerIndex).length;
  const hardCorrect = hardQuestions.filter((q) => selectedAnswers[q.origIdx] === q.answerIndex).length;
  const totalCorrect = mediumCorrect + hardCorrect;

  return (
    <div>
      {/* Header Card */}
      <div className="card" style={{ padding: '22px 24px', marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <span
                className="badge"
                style={{ background: book.bgLight, color: book.accentColor }}
              >
                人教版 · {book.title}
              </span>
              <span className={`badge ${domainBadgeClass}`}>{chapter.domain}</span>
              <span className="badge badge-exam">{weightLabel}</span>
            </div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#0f172a' }}>
              第 {chapter.number} 章　{chapter.title}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn-action ${isMastered ? 'mastered' : ''}`}
              onClick={() => onToggleMastered(chapter.id)}
            >
              <CheckCircle2 size={16} />
              {isMastered ? '已掌握' : '标记已掌握'}
            </button>
            <button
              className={`btn-action ${isBookmarked ? 'bookmarked' : ''}`}
              onClick={() => onToggleBookmarked(chapter.id)}
            >
              <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
              {isBookmarked ? '已收藏' : '收藏重点'}
            </button>
          </div>
        </div>

        {/* TL;DR Banner */}
        <div
          style={{
            marginTop: 16,
            padding: '12px 16px',
            borderRadius: 12,
            background: '#f8fbff',
            border: '1px solid #dbeafe',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            fontSize: 14.5,
            color: '#1e3a8a',
          }}
        >
          <Sparkles size={18} style={{ flexShrink: 0, marginTop: 3, color: '#2563eb' }} />
          <div>
            <strong>一句话吃透本章：</strong>
            <MathText text={chapter.tldr} />
          </div>
        </div>
      </div>

      {/* 1. Interactive Visual Lab */}
      <div className="lab-card">
        <div className="lab-header">
          <div className="lab-title-row">
            <FlaskConical size={19} color="#2563eb" />
            <div>
              <div style={{ fontSize: 15.5, fontWeight: 800, color: '#1e3a8a' }}>
                图形化交互实验室 · {chapter.labTitle}
              </div>
              <div style={{ fontSize: 12.5, color: '#475569' }}>{chapter.labSubtitle}</div>
            </div>
          </div>
          <span className="badge" style={{ background: '#fff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
            可拖动/调节参数
          </span>
        </div>
        <div className="lab-body">
          <ChapterLab chapterId={chapter.id} />
        </div>
      </div>

      {/* 2. Concise Knowledge Points */}
      <h2 className="section-heading">
        <BookOpen size={20} color="#2563eb" />
        核心知识点简明精讲
      </h2>
      <div className="points-grid">
        {chapter.points.map((pt, idx) => (
          <div className="point-card" key={idx}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: '#0f172a' }}>
                {idx + 1}. {pt.title}
              </h3>
              {pt.tag && (
                <span className="badge" style={{ background: '#f1f5f9', color: '#334155', fontSize: 11 }}>
                  {pt.tag}
                </span>
              )}
            </div>
            <div style={{ fontSize: 14, color: '#334155' }}>
              <MathText text={pt.summary} />
            </div>
            {pt.formula && (
              <div className="formula-box">
                <MathText text={pt.formula} block />
              </div>
            )}
            <ul className="point-bullets">
              {pt.bullets.map((b, bIdx) => (
                <li key={bIdx}>
                  <MathText text={b} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* 3. High-Frequency Pitfalls */}
      <h2 className="section-heading" style={{ color: '#be123c' }}>
        <AlertTriangle size={20} color="#e11d48" />
        高频易错点与避坑指南（必看！）
      </h2>
      <div>
        {chapter.pitfalls.map((pf, idx) => (
          <div className="pitfall-card" key={pf.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ fontSize: 15.5, fontWeight: 800, color: '#9f1239' }}>
                易错点 {idx + 1}：{pf.title}
              </div>
              <span
                className="badge"
                style={{
                  background: pf.severity === 'high' ? '#ffe4e6' : '#fef3c7',
                  color: pf.severity === 'high' ? '#be123c' : '#b45309',
                }}
              >
                {pf.severity === 'high' ? '极高频易错' : '常见疏漏'}
              </span>
            </div>

            <div className="pitfall-compare">
              <div className="pitfall-wrong">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#be123c', marginBottom: 4 }}>
                  <XCircle size={15} /> 常见错解 / 误区
                </div>
                <div style={{ color: '#881337' }}>
                  <MathText text={pf.wrongExample} />
                </div>
              </div>
              <div className="pitfall-right">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#047857', marginBottom: 4 }}>
                  <CheckCircle2 size={15} /> 正确思路 / 正解
                </div>
                <div style={{ color: '#064e3b' }}>
                  <MathText text={pf.rightExample} />
                </div>
              </div>
            </div>

            <div style={{ fontSize: 13.5, color: '#475569' }}>
              <strong>错因剖析：</strong>
              <MathText text={pf.reason} />
            </div>
            <div className="pitfall-tip">
              <Lightbulb size={16} color="#d97706" style={{ flexShrink: 0 }} />
              <span>
                避坑口诀：<MathText text={pf.tip} />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Knowledge Graph Connections */}
      {(chapter.prerequisites.length > 0 || chapter.nextTopics.length > 0) && (
        <>
          <h2 className="section-heading">
            <GitBranch size={20} color="#7c3aed" />
            知识脉络关联
          </h2>
          <div className="card" style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>前置基础章节（没听懂先回顾）</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {chapter.prerequisites.length === 0 ? (
                  <span style={{ fontSize: 13, color: '#94a3b8' }}>本章为起始基础章</span>
                ) : (
                  chapter.prerequisites.map((pid) => {
                    const target = CHAPTER_MAP[pid];
                    if (!target) return null;
                    return (
                      <button
                        key={pid}
                        className="lab-btn"
                        onClick={() => onSelectChapter(pid)}
                      >
                        ← 第{target.number}章 {target.title}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>后续延伸章节（学完可衔接）</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {chapter.nextTopics.length === 0 ? (
                  <span style={{ fontSize: 13, color: '#94a3b8' }}>本章为初中阶段综合应用章</span>
                ) : (
                  chapter.nextTopics.map((nid) => {
                    const target = CHAPTER_MAP[nid];
                    if (!target) return null;
                    return (
                      <button
                        key={nid}
                        className="lab-btn"
                        onClick={() => onSelectChapter(nid)}
                      >
                        第{target.number}章 {target.title} →
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* 5. Tiered Pitfall Self-Check Quiz (3 Medium + 3 Hard) */}
      <h2 className="section-heading">
        <HelpCircle size={20} color="#059669" />
        随堂易错微测（中级 {mediumQuestions.length} 题 + 高级 {hardQuestions.length} 题）
      </h2>

      {/* Quiz toolbar & live scorecard */}
      <div
        className="card"
        style={{
          padding: '14px 18px',
          marginBottom: 14,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div className="lab-btn-row">
          <button
            className={`lab-btn ${quizFilter === 'all' ? 'active' : ''}`}
            onClick={() => setQuizFilter('all')}
          >
            全部 ({chapter.quiz.length})
          </button>
          <button
            className={`lab-btn ${quizFilter === 'medium' ? 'active' : ''}`}
            onClick={() => setQuizFilter('medium')}
          >
            ★★ 中级 ({mediumQuestions.length})
          </button>
          <button
            className={`lab-btn ${quizFilter === 'hard' ? 'active' : ''}`}
            onClick={() => setQuizFilter('hard')}
          >
            ★★★ 高级 ({hardQuestions.length})
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontSize: 13 }}>
          <span style={{ color: '#475569' }}>
            已答 <strong>{answeredCount}/{chapter.quiz.length}</strong>
          </span>
          <span style={{ color: '#0369a1' }}>
            中级 <strong>{mediumCorrect}/{mediumQuestions.length}</strong>
          </span>
          <span style={{ color: '#7e22ce' }}>
            高级 <strong>{hardCorrect}/{hardQuestions.length}</strong>
          </span>
          {answeredCount > 0 && (
            <button
              className="lab-btn"
              onClick={() => setSelectedAnswers({})}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <RotateCcw size={13} /> 重做本章微测
            </button>
          )}
        </div>
      </div>

      {/* Completion celebration banner */}
      {answeredCount === chapter.quiz.length && chapter.quiz.length > 0 && (
        <div
          style={{
            marginBottom: 14,
            padding: '14px 18px',
            borderRadius: 12,
            background: totalCorrect >= 5 ? '#ecfdf5' : totalCorrect >= 3 ? '#fffbeb' : '#fff1f2',
            border: `1px solid ${totalCorrect >= 5 ? '#6ee7b7' : totalCorrect >= 3 ? '#fde68a' : '#fecdd3'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            fontSize: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0f172a' }}>
            <Award size={19} color={totalCorrect >= 5 ? '#059669' : totalCorrect >= 3 ? '#d97706' : '#e11d48'} />
            本章微测完成！共答对 {totalCorrect}/{chapter.quiz.length} 题（中级 {mediumCorrect}/{mediumQuestions.length}，高级 {hardCorrect}/{hardQuestions.length}）
            {totalCorrect >= 5
              ? ' — 掌握非常扎实！'
              : totalCorrect >= 3
              ? ' — 基础过关，建议再攻克一下高级拔高题。'
              : ' — 建议重看上方易错卡片后再战！'}
          </div>
          {totalCorrect >= 5 && !isMastered && (
            <button
              className="lab-btn active"
              onClick={() => onToggleMastered(chapter.id)}
            >
              一键标记本章“已掌握”
            </button>
          )}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {visibleQuiz.map((q) => {
          const picked = selectedAnswers[q.origIdx];
          const answered = picked !== undefined;
          const isHard = q.diff === 'hard';
          return (
            <div className="card" style={{ padding: '18px 20px' }} key={q.origIdx}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span className={isHard ? 'diff-badge diff-hard' : 'diff-badge diff-medium'}>
                  {isHard ? '★★★ 高级难度' : '★★ 中级难度'}
                </span>
                {q.topicTag && (
                  <span className="badge" style={{ background: '#f1f5f9', color: '#475569', fontSize: 11.5 }}>
                    考点：{q.topicTag}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: '#0f172a' }}>
                第 {q.origIdx + 1} 题：<MathText text={q.question} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                {q.options.map((opt, oIdx) => {
                  let cls = 'quiz-option';
                  if (answered) {
                    if (oIdx === q.answerIndex) cls += ' correct';
                    else if (oIdx === picked) cls += ' wrong';
                  }
                  return (
                    <button
                      key={oIdx}
                      className={cls}
                      disabled={answered}
                      onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.origIdx]: oIdx }))}
                    >
                      <span style={{ fontWeight: 800, color: '#64748b' }}>{String.fromCharCode(65 + oIdx)}.</span>
                      <span>
                        <MathText text={opt} />
                      </span>
                    </button>
                  );
                })}
              </div>
              {answered && (
                <div
                  style={{
                    marginTop: 12,
                    padding: '10px 14px',
                    borderRadius: 10,
                    fontSize: 13.5,
                    background: picked === q.answerIndex ? '#ecfdf5' : '#fff1f2',
                    border: `1px solid ${picked === q.answerIndex ? '#a7f3d0' : '#fecdd3'}`,
                    color: picked === q.answerIndex ? '#065f46' : '#9f1239',
                  }}
                >
                  <strong>{picked === q.answerIndex ? '✓ 回答正确，成功避坑！' : '✗ 踩坑啦，看解析：'}</strong>
                  <MathText text={q.explanation} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* End-of-book Exam Call-to-Action Card */}
      {isLastChapterOfBook && bookExam && (
        <div className="exam-cta-banner" style={{ marginTop: 28 }}>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#fde68a', marginBottom: 4 }}>
              🎉 恭喜学完「{book.title}」全部章节！
            </div>
            <div style={{ fontSize: 19, fontWeight: 800, marginBottom: 4 }}>
              {bookExam.title}（共 {bookExam.questions.length} 道中高级综合题）
            </div>
            <div style={{ fontSize: 13.5, opacity: 0.9 }}>
              交卷后立即生成《{book.title}分章节掌握度诊断报告》，精准定位需要重点复习的薄弱章节！
            </div>
          </div>
          <button
            onClick={() => onOpenBookExam(chapter.bookId)}
            style={{
              padding: '11px 20px',
              borderRadius: 10,
              border: 'none',
              background: '#fff',
              color: '#1e3a8a',
              fontWeight: 800,
              fontSize: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              flexShrink: 0,
            }}
          >
            <ClipboardCheck size={17} /> 立即进入本册综合测验
          </button>
        </div>
      )}

      {/* Bottom Prev/Next Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, gap: 12, flexWrap: 'wrap' }}>
        {prevChapter ? (
          <button className="btn-action" onClick={() => onSelectChapter(prevChapter.id)}>
            <ArrowLeft size={16} />
            上一章：第{prevChapter.number}章 {prevChapter.title}
          </button>
        ) : (
          <div />
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {!isLastChapterOfBook && (
            <button className="btn-action" onClick={() => onOpenBookExam(chapter.bookId)}>
              <ClipboardCheck size={16} color="#2563eb" />
              挑战{book.shortTitle}综合测验
            </button>
          )}
          {nextChapter && (
            <button
              className="btn-action"
              style={{ background: '#2563eb', color: '#fff', borderColor: '#2563eb' }}
              onClick={() => onSelectChapter(nextChapter.id)}
            >
              下一章：第{nextChapter.number}章 {nextChapter.title}
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
