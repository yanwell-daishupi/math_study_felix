import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { BOOK_EXAMS, BOOKS, CHAPTER_MAP, getBookMeta, getChaptersByBook } from '../data';
import { BookExamRecord, BookId, ChapterMasteryStat } from '../types/curriculum';
import { MathText } from './MathText';

interface BookExamViewProps {
  bookId: BookId;
  examRecords: Partial<Record<BookId, BookExamRecord>>;
  onSelectBook: (bookId: BookId) => void;
  onSaveRecord: (record: BookExamRecord) => void;
  onSelectChapter: (chapterId: string) => void;
}

function getMasteryStatus(rate: number) {
  if (rate >= 80) return { label: '掌握牢固', color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' };
  if (rate >= 50) return { label: '存在薄弱', color: '#d97706', bg: '#fffbeb', border: '#fde68a' };
  return { label: '急需重点复习', color: '#e11d48', bg: '#fff1f2', border: '#fecdd3' };
}

function getOverallGrade(pct: number) {
  if (pct >= 90) return { rank: 'S', title: '炉火纯青', desc: '整册知识融会贯通，中高级拔高题游刃有余！', color: '#059669' };
  if (pct >= 75) return { rank: 'A', title: '掌握良好', desc: '大部分章节已过关，集中补齐少数薄弱点即可冲刺满分。', color: '#2563eb' };
  if (pct >= 60) return { rank: 'B', title: '尚有漏洞', desc: '基础框架在，但综合运用和易错点仍易失分，建议按下方清单逐章复盘。', color: '#d97706' };
  return { rank: 'C', title: '建议系统复习', desc: '多个章节核心考点掌握不牢，请优先点击下方红色章节回到图形实验室重学！', color: '#e11d48' };
}

export const BookExamView: React.FC<BookExamViewProps> = ({
  bookId,
  examRecords,
  onSelectBook,
  onSaveRecord,
  onSelectChapter,
}) => {
  const exam = BOOK_EXAMS[bookId];
  const book = getBookMeta(bookId);
  const bookChapters = getChaptersByBook(bookId);
  const prevRecord = examRecords[bookId];

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'wrong' | 'all'>('wrong');
  const [showPrevHistory, setShowPrevHistory] = useState(false);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setReviewFilter('wrong');
    setShowPrevHistory(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [bookId]);

  const totalCount = exam.questions.length;
  const answeredCount = Object.keys(answers).length;
  const mediumQuestions = exam.questions.filter((q) => q.difficulty === 'medium');
  const hardQuestions = exam.questions.filter((q) => q.difficulty === 'hard');

  const diagnostic = useMemo(() => {
    if (!submitted) return null;
    const correctCount = exam.questions.filter((q) => answers[q.id] === q.answerIndex).length;
    const scorePct = Math.round((correctCount / totalCount) * 100);
    const mediumCorrect = mediumQuestions.filter((q) => answers[q.id] === q.answerIndex).length;
    const hardCorrect = hardQuestions.filter((q) => answers[q.id] === q.answerIndex).length;

    const chapterStats: ChapterMasteryStat[] = bookChapters.map((ch) => {
      const qs = exam.questions.filter((q) => q.chapterId === ch.id);
      const cor = qs.filter((q) => answers[q.id] === q.answerIndex).length;
      const rate = qs.length > 0 ? Math.round((cor / qs.length) * 100) : 100;
      return { chapterId: ch.id, correct: cor, total: qs.length, rate };
    });

    const weakChapters = [...chapterStats]
      .filter((s) => s.rate < 80)
      .sort((a, b) => a.rate - b.rate);

    return {
      correctCount,
      scorePct,
      mediumCorrect,
      hardCorrect,
      chapterStats,
      weakChapters,
    };
  }, [submitted, exam.questions, answers, totalCount, mediumQuestions, hardQuestions, bookChapters]);

  const handleSubmit = () => {
    const correctCount = exam.questions.filter((q) => answers[q.id] === q.answerIndex).length;
    const scorePct = Math.round((correctCount / totalCount) * 100);
    const chapterStats: ChapterMasteryStat[] = bookChapters.map((ch) => {
      const qs = exam.questions.filter((q) => q.chapterId === ch.id);
      const cor = qs.filter((q) => answers[q.id] === q.answerIndex).length;
      return {
        chapterId: ch.id,
        correct: cor,
        total: qs.length,
        rate: qs.length > 0 ? Math.round((cor / qs.length) * 100) : 100,
      };
    });

    const record: BookExamRecord = {
      bookId,
      scorePct,
      correctCount,
      totalCount,
      completedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      chapterStats,
    };
    onSaveRecord(record);
    setSubmitted(true);
    setReviewFilter(correctCount === totalCount ? 'all' : 'wrong');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    setAnswers({});
    setSubmitted(false);
    setReviewFilter('wrong');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToQuestion = (qid: string) => {
    const el = document.getElementById(`exam-q-${qid}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div>
      {/* Book Switcher Tabs */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ClipboardCheck size={22} color="#2563eb" />
            <h1 style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>分册综合验收测验中心</h1>
          </div>
          <span style={{ fontSize: 12.5, color: '#64748b' }}>
            选择册次进行整册闭卷模拟，交卷后自动生成分章节掌握诊断报告
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
          {BOOKS.map((b) => {
            const rec = examRecords[b.id];
            const active = b.id === bookId;
            return (
              <button
                key={b.id}
                onClick={() => onSelectBook(b.id)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 11,
                  border: active ? `2px solid ${b.accentColor}` : '1px solid #e2e8f0',
                  background: active ? b.bgLight : '#fff',
                  textAlign: 'left',
                  transition: 'all 0.15s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                  <span style={{ fontWeight: 800, fontSize: 14, color: active ? b.accentColor : '#0f172a' }}>
                    {b.title}
                  </span>
                  {rec && (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: 99,
                        background: rec.scorePct >= 80 ? '#d1fae5' : rec.scorePct >= 60 ? '#fef3c7' : '#ffe4e6',
                        color: rec.scorePct >= 80 ? '#047857' : rec.scorePct >= 60 ? '#b45309' : '#be123c',
                      }}
                    >
                      {rec.scorePct}%
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                  {BOOK_EXAMS[b.id].questions.length} 题 · 覆盖 {getChaptersByBook(b.id).length} 章
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Previous Exam History Banner (before submitting current attempt) */}
      {!submitted && prevRecord && (
        <div
          className="card"
          style={{
            padding: '14px 18px',
            marginBottom: 16,
            borderColor: '#bfdbfe',
            background: '#f8fbff',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontSize: 13.5, color: '#1e3a8a' }}>
              <strong>上次测验成绩：</strong>
              {prevRecord.correctCount}/{prevRecord.totalCount} 题（<strong>{prevRecord.scorePct}%</strong>）
              <span style={{ color: '#64748b', marginLeft: 10, fontSize: 12 }}>完成于 {prevRecord.completedAt}</span>
            </div>
            <button className="lab-btn" onClick={() => setShowPrevHistory(!showPrevHistory)}>
              {showPrevHistory ? '收起上次各章诊断' : '查看上次各章掌握情况'}
            </button>
          </div>
          {showPrevHistory && (
            <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
              {prevRecord.chapterStats.map((st) => {
                const ch = CHAPTER_MAP[st.chapterId];
                const status = getMasteryStatus(st.rate);
                if (!ch) return null;
                return (
                  <div
                    key={st.chapterId}
                    style={{
                      background: '#fff',
                      border: `1px solid ${status.border}`,
                      borderRadius: 9,
                      padding: '8px 12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: 12.5,
                    }}
                  >
                    <span>第{ch.number}章 {ch.title}</span>
                    <span style={{ fontWeight: 700, color: status.color }}>
                      {st.correct}/{st.total} ({st.rate}%)
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== DIAGNOSTIC REPORT (AFTER SUBMIT) ==================== */}
      {submitted && diagnostic && (
        <div style={{ marginBottom: 24 }}>
          {(() => {
            const grade = getOverallGrade(diagnostic.scorePct);
            return (
              <div className="card" style={{ padding: '24px 26px', marginBottom: 18, borderTop: `5px solid ${grade.color}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                    <div
                      style={{
                        width: 72,
                        height: 72,
                        borderRadius: 18,
                        background: `${grade.color}16`,
                        border: `2px solid ${grade.color}`,
                        color: grade.color,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ fontSize: 30, fontWeight: 900, lineHeight: 1 }}>{grade.rank}</span>
                      <span style={{ fontSize: 11, fontWeight: 700 }}>{grade.title}</span>
                    </div>
                    <div>
                      <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>
                        {exam.title} · 综合诊断报告
                      </div>
                      <div style={{ fontSize: 28, fontWeight: 900, color: '#0f172a', margin: '2px 0' }}>
                        {diagnostic.scorePct}%{' '}
                        <span style={{ fontSize: 15, fontWeight: 600, color: '#475569' }}>
                          （答对 {diagnostic.correctCount} / {totalCount} 题）
                        </span>
                      </div>
                      <div style={{ fontSize: 13.5, color: '#475569' }}>{grade.desc}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <div className="stat-mini-box">
                      <div style={{ fontSize: 11.5, color: '#64748b' }}>中级题掌握</div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#0369a1' }}>
                        {diagnostic.mediumCorrect}/{mediumQuestions.length}
                      </div>
                    </div>
                    <div className="stat-mini-box">
                      <div style={{ fontSize: 11.5, color: '#64748b' }}>高级题攻克</div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#7e22ce' }}>
                        {diagnostic.hardCorrect}/{hardQuestions.length}
                      </div>
                    </div>
                    <button className="btn-action" onClick={handleRestart}>
                      <RotateCcw size={15} /> 重新测验
                    </button>
                  </div>
                </div>

                {/* Weak chapters priority callout */}
                {diagnostic.weakChapters.length > 0 ? (
                  <div
                    style={{
                      marginTop: 18,
                      padding: '12px 16px',
                      borderRadius: 12,
                      background: '#fff1f2',
                      border: '1px solid #fecdd3',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: '#9f1239' }}>
                      <Target size={18} color="#e11d48" style={{ flexShrink: 0 }} />
                      <span>
                        <strong>重点复习建议（按薄弱程度排序）：</strong>
                        {diagnostic.weakChapters
                          .map((w) => {
                            const c = CHAPTER_MAP[w.chapterId];
                            return `第${c.number}章 ${c.title}(${w.rate}%)`;
                          })
                          .join('  →  ')}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      marginTop: 18,
                      padding: '12px 16px',
                      borderRadius: 12,
                      background: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 13.5,
                      color: '#065f46',
                      fontWeight: 700,
                    }}
                  >
                    <Award size={18} color="#059669" />
                    太棒了！本册所有章节掌握率均达到 80% 以上，可以放心进入下一册学习！
                  </div>
                )}
              </div>
            );
          })()}

          {/* Per-Chapter Mastery Breakdown Table */}
          <div className="card" style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <BarChart3 size={20} color="#2563eb" />
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                《{book.title}》分章节掌握度诊断
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {diagnostic.chapterStats.map((st) => {
                const ch = CHAPTER_MAP[st.chapterId];
                if (!ch) return null;
                const status = getMasteryStatus(st.rate);
                return (
                  <div
                    key={st.chapterId}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 12,
                      border: `1px solid ${status.border}`,
                      background: '#fff',
                      display: 'grid',
                      gridTemplateColumns: 'minmax(170px, 1.2fr) 2fr auto auto',
                      alignItems: 'center',
                      gap: 14,
                    }}
                    className="chapter-diag-row"
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 14.5, color: '#0f172a' }}>
                        第 {ch.number} 章　{ch.title}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        答对 {st.correct} / {st.total} 题
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                        <span style={{ fontWeight: 700, color: status.color }}>{status.label}</span>
                        <span style={{ fontWeight: 800, color: status.color }}>{st.rate}%</span>
                      </div>
                      <div style={{ height: 9, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${st.rate}%`,
                            background: status.color,
                            borderRadius: 99,
                            transition: 'width 0.4s ease',
                          }}
                        />
                      </div>
                    </div>

                    <span
                      className="badge"
                      style={{ background: status.bg, color: status.color, border: `1px solid ${status.border}` }}
                    >
                      {status.label}
                    </span>

                    <button
                      className="lab-btn"
                      onClick={() => onSelectChapter(ch.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        borderColor: st.rate < 80 ? status.color : undefined,
                        color: st.rate < 80 ? status.color : undefined,
                      }}
                    >
                      {st.rate < 80 ? '重点复习本章' : '回顾本章'} <ExternalLink size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== EXAM HEADER & PALETTE ==================== */}
      {!submitted && (
        <div className="card" style={{ padding: '20px 24px', marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                <span className="badge" style={{ background: book.bgLight, color: book.accentColor }}>
                  {book.title}
                </span>
                <span className="badge" style={{ background: '#f1f5f9', color: '#334155' }}>
                  <Clock size={12} /> 建议 {exam.recommendedMinutes} 分钟
                </span>
                <span className="diff-badge diff-medium">中级 {mediumQuestions.length} 题</span>
                <span className="diff-badge diff-hard">高级 {hardQuestions.length} 题</span>
              </div>
              <h2 style={{ margin: '0 0 6px', fontSize: 21, fontWeight: 800 }}>{exam.title}</h2>
              <div style={{ fontSize: 13.5, color: '#475569' }}>{exam.subtitle}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: '#64748b' }}>当前作答进度</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#2563eb' }}>
                {answeredCount} <span style={{ fontSize: 14, color: '#64748b' }}>/ {totalCount}</span>
              </div>
            </div>
          </div>

          {/* Question Palette (答题卡) */}
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #f1f5f9' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>
              答题卡（点击题号快速跳转，交卷前可随时修改选项）：
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {exam.questions.map((q, idx) => {
                const isDone = answers[q.id] !== undefined;
                return (
                  <button
                    key={q.id}
                    onClick={() => scrollToQuestion(q.id)}
                    className={`palette-btn ${isDone ? 'done' : ''}`}
                    title={`第${idx + 1}题 · ${CHAPTER_MAP[q.chapterId]?.title}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== REVIEW FILTER BAR (AFTER SUBMIT) ==================== */}
      {submitted && diagnostic && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <h2 className="section-heading" style={{ margin: 0 }}>
            <BookOpen size={20} color="#2563eb" />
            逐题解析复盘
          </h2>
          <div className="lab-btn-row">
            <button
              className={`lab-btn ${reviewFilter === 'wrong' ? 'active' : ''}`}
              onClick={() => setReviewFilter('wrong')}
            >
              仅看错题 ({totalCount - diagnostic.correctCount})
            </button>
            <button
              className={`lab-btn ${reviewFilter === 'all' ? 'active' : ''}`}
              onClick={() => setReviewFilter('all')}
            >
              查看全部解析 ({totalCount})
            </button>
          </div>
        </div>
      )}

      {/* ==================== QUESTIONS LIST ==================== */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {exam.questions.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.answerIndex;
          const ch = CHAPTER_MAP[q.chapterId];
          if (submitted && reviewFilter === 'wrong' && isCorrect) return null;

          return (
            <div className="card" id={`exam-q-${q.id}`} style={{ padding: '18px 20px' }} key={q.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 800, fontSize: 14, color: '#2563eb' }}>第 {idx + 1} 题</span>
                  <span className={q.difficulty === 'hard' ? 'diff-badge diff-hard' : 'diff-badge diff-medium'}>
                    {q.difficulty === 'hard' ? '★★★ 高级' : '★★ 中级'}
                  </span>
                  {ch && (
                    <span className="badge" style={{ background: book.bgLight, color: book.accentColor, fontSize: 11.5 }}>
                      第{ch.number}章 {ch.title}
                    </span>
                  )}
                  {q.topicTag && (
                    <span className="badge" style={{ background: '#f1f5f9', color: '#475569', fontSize: 11.5 }}>
                      {q.topicTag}
                    </span>
                  )}
                </div>

                {submitted && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 13,
                      fontWeight: 700,
                      color: isCorrect ? '#059669' : '#e11d48',
                    }}
                  >
                    {isCorrect ? <><CheckCircle2 size={15} /> 正确</> : <><XCircle size={15} /> {picked === undefined ? '未作答' : '答错'}</>}
                  </span>
                )}
              </div>

              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: '#0f172a' }}>
                <MathText text={q.question} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                {q.options.map((opt, oIdx) => {
                  let cls = 'quiz-option';
                  if (!submitted && picked === oIdx) {
                    cls += ' selected';
                  } else if (submitted) {
                    if (oIdx === q.answerIndex) cls += ' correct';
                    else if (oIdx === picked) cls += ' wrong';
                  }
                  return (
                    <button
                      key={oIdx}
                      className={cls}
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                    >
                      <span style={{ fontWeight: 800, color: !submitted && picked === oIdx ? '#2563eb' : '#64748b' }}>
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      <span>
                        <MathText text={opt} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  style={{
                    marginTop: 12,
                    padding: '10px 14px',
                    borderRadius: 10,
                    fontSize: 13.5,
                    background: isCorrect ? '#ecfdf5' : '#fff1f2',
                    border: `1px solid ${isCorrect ? '#a7f3d0' : '#fecdd3'}`,
                    color: isCorrect ? '#065f46' : '#9f1239',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <strong>
                      {isCorrect
                        ? '✓ 解答正确：'
                        : `✗ 正确答案 ${String.fromCharCode(65 + q.answerIndex)}，解析：`}
                    </strong>
                    <MathText text={q.explanation} />
                  </div>
                  {!isCorrect && ch && (
                    <button
                      className="lab-btn"
                      onClick={() => onSelectChapter(ch.id)}
                      style={{ flexShrink: 0, fontSize: 12 }}
                    >
                      复习第{ch.number}章 →
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {submitted && reviewFilter === 'wrong' && diagnostic && diagnostic.correctCount === totalCount && (
          <div className="card" style={{ padding: '28px', textAlign: 'center', color: '#059669', fontWeight: 700 }}>
            🏆 本次测验全对，无错题！你可以点击上方“查看全部解析”回顾解题技巧。
          </div>
        )}
      </div>

      {/* Bottom Submit Bar */}
      {!submitted && (
        <div
          className="card"
          style={{
            marginTop: 22,
            padding: '18px 22px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            position: 'sticky',
            bottom: 14,
            boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
            borderColor: '#bfdbfe',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#334155' }}>
            {answeredCount < totalCount ? (
              <>
                <AlertCircle size={18} color="#d97706" />
                <span>
                  已完成 <strong>{answeredCount}/{totalCount}</strong> 题，还有{' '}
                  <strong style={{ color: '#d97706' }}>{totalCount - answeredCount}</strong> 题未选
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 size={18} color="#059669" />
                <span style={{ color: '#047857', fontWeight: 700 }}>全部 {totalCount} 题已作答完毕，可以交卷！</span>
              </>
            )}
          </div>
          <button
            onClick={handleSubmit}
            style={{
              padding: '10px 22px',
              borderRadius: 10,
              border: 'none',
              background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
              color: '#fff',
              fontSize: 14.5,
              fontWeight: 800,
              boxShadow: '0 4px 12px rgba(37,99,235,0.3)',
            }}
          >
            提交试卷，生成分章节诊断报告
          </button>
        </div>
      )}
    </div>
  );
};
