import React from 'react';
import { AlertTriangle, Bookmark, CheckCircle2, ClipboardCheck, Compass, FlaskConical, Sparkles } from 'lucide-react';
import { BOOK_EXAMS, BOOKS, CHAPTERS, getChaptersByBook } from '../data';
import { BookExamRecord, BookId } from '../types/curriculum';

interface DashboardViewProps {
  masteredIds: Set<string>;
  bookmarkedIds: Set<string>;
  examRecords: Partial<Record<BookId, BookExamRecord>>;
  onSelectChapter: (id: string) => void;
  onSwitchTab: (tab: 'home' | 'pitfalls' | 'labs' | 'exam') => void;
  onOpenBookExam: (bookId: BookId) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  masteredIds,
  bookmarkedIds,
  examRecords,
  onSelectChapter,
  onSwitchTab,
  onOpenBookExam,
}) => {
  const totalChapters = CHAPTERS.length;
  const totalPitfalls = CHAPTERS.reduce((sum, c) => sum + c.pitfalls.length, 0);
  const totalChapterQuizzes = CHAPTERS.reduce((sum, c) => sum + c.quiz.length, 0);
  const progressPct = Math.round((masteredIds.size / totalChapters) * 100);
  const completedExamsCount = Object.keys(examRecords).length;

  const highFreqChapters = CHAPTERS.filter((c) => c.examWeight === 3);

  return (
    <div>
      {/* Hero Banner */}
      <div className="hero-banner">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ maxWidth: 640 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.16)', padding: '4px 12px', borderRadius: 99, fontSize: 12, fontWeight: 600, marginBottom: 12 }}>
              <Sparkles size={14} /> 人教版初中数学 · 七上至九下全六册可视化精讲与诊断系统
            </div>
            <h1 style={{ margin: '0 0 10px', fontSize: 28, fontWeight: 800, lineHeight: 1.25 }}>
              动态图形看懂定理，分层刷题精准诊断
            </h1>
            <p style={{ margin: 0, fontSize: 14.5, opacity: 0.9, lineHeight: 1.6 }}>
              覆盖 6 册 29 章核心精讲、29 个交互式图形实验室、{totalChapterQuizzes} 道中高级随堂微测，以及 6 套整册验收测验（交卷自动输出各章掌握度诊断报告）。
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              <button
                onClick={() => onSelectChapter('ch22')}
                style={{
                  padding: '9px 16px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#fff',
                  color: '#1e3a8a',
                  fontWeight: 700,
                  fontSize: 13.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <FlaskConical size={16} /> 热门：二次函数实验室
              </button>
              <button
                onClick={() => onSwitchTab('exam')}
                style={{
                  padding: '9px 16px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.45)',
                  background: 'rgba(255,255,255,0.18)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 13.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <ClipboardCheck size={16} /> 分册验收测验与诊断
              </button>
              <button
                onClick={() => onSwitchTab('pitfalls')}
                style={{
                  padding: '9px 16px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.3)',
                  background: 'rgba(255,255,255,0.1)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 13.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <AlertTriangle size={16} /> {totalPitfalls} 个高频易错点
              </button>
            </div>
          </div>

          {/* Progress Stats */}
          <div
            style={{
              background: 'rgba(255,255,255,0.14)',
              border: '1px solid rgba(255,255,255,0.24)',
              borderRadius: 16,
              padding: '16px 20px',
              minWidth: 225,
              backdropFilter: 'blur(6px)',
            }}
          >
            <div style={{ fontSize: 12, opacity: 0.85 }}>我的学习掌握进度</div>
            <div style={{ fontSize: 30, fontWeight: 800, margin: '4px 0' }}>
              {masteredIds.size} <span style={{ fontSize: 15, fontWeight: 500, opacity: 0.8 }}>/ {totalChapters} 章</span>
            </div>
            <div style={{ height: 7, background: 'rgba(255,255,255,0.22)', borderRadius: 99, overflow: 'hidden', marginBottom: 10 }}>
              <div style={{ height: '100%', width: `${progressPct}%`, background: '#34d399', borderRadius: 99, transition: 'width 0.3s' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, opacity: 0.92 }}>
              <span>已测验 {completedExamsCount}/6 册</span>
              <span>已收藏 {bookmarkedIds.size} 章</span>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Textbooks Grid */}
      <h2 className="section-heading" style={{ marginTop: 8 }}>
        <Compass size={20} color="#2563eb" />
        人教版全六册知识导航与验收测验
      </h2>
      <div className="books-grid">
        {BOOKS.map((book) => {
          const chapters = getChaptersByBook(book.id);
          const doneCount = chapters.filter((c) => masteredIds.has(c.id)).length;
          const rec = examRecords[book.id];
          const examQCount = BOOK_EXAMS[book.id].questions.length;

          return (
            <div
              className="book-card"
              key={book.id}
              style={{
                borderTop: `4px solid ${book.accentColor}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: '#0f172a' }}>{book.title}</div>
                  <span className="badge" style={{ background: book.bgLight, color: book.accentColor }}>
                    {doneCount}/{chapters.length} 已掌握
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: '#64748b', marginBottom: 12 }}>{book.subtitle}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {chapters.map((ch) => {
                    const done = masteredIds.has(ch.id);
                    const fav = bookmarkedIds.has(ch.id);
                    return (
                      <button
                        key={ch.id}
                        onClick={() => onSelectChapter(ch.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          borderRadius: 9,
                          border: '1px solid #f1f5f9',
                          background: '#f8fafc',
                          fontSize: 13,
                          color: '#1e293b',
                          textAlign: 'left',
                        }}
                      >
                        <span>
                          <strong style={{ color: book.accentColor, marginRight: 6 }}>第{ch.number}章</strong>
                          {ch.title}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {ch.examWeight === 3 && (
                            <span style={{ fontSize: 10, padding: '1px 5px', borderRadius: 4, background: '#fff7ed', color: '#c2410c', fontWeight: 700 }}>
                              高频
                            </span>
                          )}
                          {fav && <Bookmark size={13} color="#d97706" fill="#d97706" />}
                          {done && <CheckCircle2 size={14} color="#059669" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Book End Comprehensive Exam Entry */}
              <button
                onClick={() => onOpenBookExam(book.id)}
                style={{
                  marginTop: 12,
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: `1px dashed ${book.accentColor}`,
                  background: book.bgLight,
                  color: book.accentColor,
                  fontSize: 13,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <ClipboardCheck size={15} />
                  {book.shortTitle}综合验收测验 ({examQCount}题)
                </span>
                {rec ? (
                  <span
                    style={{
                      fontSize: 11.5,
                      padding: '1px 7px',
                      borderRadius: 99,
                      background: '#fff',
                      color: rec.scorePct >= 80 ? '#059669' : rec.scorePct >= 60 ? '#d97706' : '#e11d48',
                    }}
                  >
                    上次 {rec.scorePct}%
                  </span>
                ) : (
                  <span style={{ fontSize: 12 }}>去测验 →</span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* High-frequency Zhongkao Focus Strip */}
      <h2 className="section-heading">
        <AlertTriangle size={20} color="#d97706" />
        中考核心高频章节直达（★★★）
      </h2>
      <div className="card" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {highFreqChapters.map((ch) => (
          <button
            key={ch.id}
            className="lab-btn"
            style={{ padding: '7px 12px', fontSize: 13 }}
            onClick={() => onSelectChapter(ch.id)}
          >
            第{ch.number}章 {ch.title}
          </button>
        ))}
      </div>
    </div>
  );
};
