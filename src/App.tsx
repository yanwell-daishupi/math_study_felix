import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FlaskConical,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { BOOKS, CHAPTER_MAP, CHAPTERS, getChaptersByBook } from './data';
import { BookExamRecord, BookId } from './types/curriculum';
import { DashboardView } from './components/DashboardView';
import { ChapterView } from './components/ChapterView';
import { PitfallBankView } from './components/PitfallBankView';
import { LabGalleryView } from './components/LabGalleryView';
import { BookExamView } from './components/BookExamView';

type ViewMode = 'home' | 'chapter' | 'pitfalls' | 'labs' | 'exam';

const STORAGE_MASTERED = 'pep_math_mastered_v1';
const STORAGE_BOOKMARKED = 'pep_math_bookmarked_v1';
const STORAGE_EXAMS = 'pep_math_exams_v1';

function loadSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw));
  } catch {
    return new Set();
  }
}

function loadExamRecords(): Partial<Record<BookId, BookExamRecord>> {
  try {
    const raw = localStorage.getItem(STORAGE_EXAMS);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [activeChapterId, setActiveChapterId] = useState<string>('ch01');
  const [activeExamBookId, setActiveExamBookId] = useState<BookId>('7a');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedBooks, setExpandedBooks] = useState<Record<BookId, boolean>>({
    '7a': true,
    '7b': true,
    '8a': true,
    '8b': true,
    '9a': true,
    '9b': true,
  });
  const [masteredIds, setMasteredIds] = useState<Set<string>>(() => loadSet(STORAGE_MASTERED));
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => loadSet(STORAGE_BOOKMARKED));
  const [examRecords, setExamRecords] = useState<Partial<Record<BookId, BookExamRecord>>>(() => loadExamRecords());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MASTERED, JSON.stringify([...masteredIds]));
    } catch {
      // ignore
    }
  }, [masteredIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKMARKED, JSON.stringify([...bookmarkedIds]));
    } catch {
      // ignore
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EXAMS, JSON.stringify(examRecords));
    } catch {
      // ignore
    }
  }, [examRecords]);

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleBookmarked = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSaveExamRecord = (record: BookExamRecord) => {
    setExamRecords((prev) => ({ ...prev, [record.bookId]: record }));
  };

  const handleSelectChapter = (id: string) => {
    setActiveChapterId(id);
    setViewMode('chapter');
    setMobileMenuOpen(false);
    const ch = CHAPTER_MAP[id];
    if (ch) {
      setExpandedBooks((prev) => ({ ...prev, [ch.bookId]: true }));
    }
  };

  const handleOpenBookExam = (bookId: BookId) => {
    setActiveExamBookId(bookId);
    setViewMode('exam');
    setMobileMenuOpen(false);
  };

  const handleSwitchTab = (tab: 'home' | 'pitfalls' | 'labs' | 'exam') => {
    setViewMode(tab);
    setMobileMenuOpen(false);
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredIds = useMemo(() => {
    if (!trimmedQuery) return null;
    const matched = new Set<string>();
    for (const ch of CHAPTERS) {
      const haystack = [
        ch.title,
        `第${ch.number}章`,
        ch.domain,
        ch.tldr,
        ch.labTitle,
        ...ch.points.map((p) => `${p.title} ${p.summary}`),
        ...ch.pitfalls.map((pf) => `${pf.title} ${pf.tip}`),
      ]
        .join(' ')
        .toLowerCase();
      if (haystack.includes(trimmedQuery)) matched.add(ch.id);
    }
    return matched;
  }, [trimmedQuery]);

  const activeChapter = CHAPTER_MAP[activeChapterId] || CHAPTERS[0];

  return (
    <div className="app-shell">
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.45)',
            zIndex: 25,
          }}
        />
      )}

      {/* Left Sidebar */}
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="brand-row" onClick={() => handleSwitchTab('home')}>
              <div className="brand-logo">数</div>
              <div>
                <div className="brand-title">数理图鉴</div>
                <div className="brand-sub">人教版初中数学可视化精讲</div>
              </div>
            </div>
            {mobileMenuOpen && (
              <button
                onClick={() => setMobileMenuOpen(false)}
                style={{ border: 'none', background: 'transparent', color: '#64748b', padding: 4 }}
              >
                <X size={20} />
              </button>
            )}
          </div>

          {/* Search */}
          <div className="search-box">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              placeholder="搜知识点 / 易错点（如 勾股、增根）"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Top Navigation Pills (2x2 Grid) */}
          <div className="nav-pills nav-pills-4">
            <button
              className={`nav-pill ${viewMode === 'home' ? 'active' : ''}`}
              onClick={() => handleSwitchTab('home')}
            >
              <Compass size={13} /> 总览
            </button>
            <button
              className={`nav-pill ${viewMode === 'exam' ? 'active' : ''}`}
              onClick={() => handleSwitchTab('exam')}
            >
              <ClipboardCheck size={13} /> 分册测验
            </button>
            <button
              className={`nav-pill ${viewMode === 'pitfalls' ? 'active' : ''}`}
              onClick={() => handleSwitchTab('pitfalls')}
            >
              <AlertTriangle size={13} /> 易错库
            </button>
            <button
              className={`nav-pill ${viewMode === 'labs' ? 'active' : ''}`}
              onClick={() => handleSwitchTab('labs')}
            >
              <FlaskConical size={13} /> 实验室
            </button>
          </div>
        </div>

        {/* 6 Books & 29 Chapters + Book Exams Tree */}
        <div className="sidebar-scroll">
          {BOOKS.map((book) => {
            const allBookChapters = getChaptersByBook(book.id);
            const chapters = filteredIds
              ? allBookChapters.filter((c) => filteredIds.has(c.id))
              : allBookChapters;

            if (filteredIds && chapters.length === 0) return null;

            const isOpen = filteredIds ? true : expandedBooks[book.id];
            const doneCount = allBookChapters.filter((c) => masteredIds.has(c.id)).length;
            const rec = examRecords[book.id];
            const isExamActive = viewMode === 'exam' && activeExamBookId === book.id;

            return (
              <div className="book-group" key={book.id}>
                <button
                  className="book-toggle"
                  onClick={() =>
                    setExpandedBooks((prev) => ({ ...prev, [book.id]: !prev[book.id] }))
                  }
                >
                  <span className="book-badge">
                    {isOpen ? <ChevronDown size={14} color="#64748b" /> : <ChevronRight size={14} color="#64748b" />}
                    <span className="book-dot" style={{ background: book.accentColor }} />
                    <span>{book.title}</span>
                  </span>
                  <span className="book-progress-mini">
                    {doneCount}/{allBookChapters.length}
                  </span>
                </button>

                {isOpen && (
                  <div className="chapter-list">
                    {chapters.map((ch) => {
                      const isActive = viewMode === 'chapter' && activeChapterId === ch.id;
                      const done = masteredIds.has(ch.id);
                      const fav = bookmarkedIds.has(ch.id);
                      return (
                        <button
                          key={ch.id}
                          className={`chapter-item ${isActive ? 'active' : ''}`}
                          onClick={() => handleSelectChapter(ch.id)}
                        >
                          <span className="chapter-item-left">
                            <span className="chapter-num">{String(ch.number).padStart(2, '0')}</span>
                            <span className="chapter-name">{ch.title}</span>
                          </span>
                          <span className="chapter-icons">
                            {fav && <Bookmark size={12} color="#d97706" fill="#d97706" />}
                            {done && <CheckCircle2 size={13} color="#059669" />}
                          </span>
                        </button>
                      );
                    })}

                    {/* Book End Exam Shortcut */}
                    {!filteredIds && (
                      <button
                        className={`chapter-item sidebar-exam-item ${isExamActive ? 'active' : ''}`}
                        onClick={() => handleOpenBookExam(book.id)}
                      >
                        <span className="chapter-item-left">
                          <ClipboardCheck size={13} color={book.accentColor} />
                          <span className="chapter-name" style={{ fontWeight: 700 }}>
                            本册验收测验
                          </span>
                        </span>
                        {rec && (
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 800,
                              color: rec.scorePct >= 80 ? '#059669' : rec.scorePct >= 60 ? '#d97706' : '#e11d48',
                            }}
                          >
                            {rec.scorePct}%
                          </span>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {filteredIds && filteredIds.size === 0 && (
            <div style={{ textAlign: 'center', padding: '24px 12px', fontSize: 13, color: '#94a3b8' }}>
              未找到匹配“{searchQuery}”的章节
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="main-area">
        <div className="mobile-topbar">
          <button
            onClick={() => setMobileMenuOpen(true)}
            style={{
              border: '1px solid #e2e8f0',
              background: '#fff',
              borderRadius: 8,
              padding: '6px 10px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <Menu size={16} /> 目录
          </button>
          <span style={{ fontWeight: 700, fontSize: 15 }}>数理图鉴 · 人教版初中数学</span>
          <span style={{ fontSize: 12, color: '#64748b' }}>
            {masteredIds.size}/{CHAPTERS.length}
          </span>
        </div>

        <div className="main-container">
          {viewMode === 'home' && (
            <DashboardView
              masteredIds={masteredIds}
              bookmarkedIds={bookmarkedIds}
              examRecords={examRecords}
              onSelectChapter={handleSelectChapter}
              onSwitchTab={handleSwitchTab}
              onOpenBookExam={handleOpenBookExam}
            />
          )}

          {viewMode === 'chapter' && (
            <ChapterView
              chapter={activeChapter}
              isMastered={masteredIds.has(activeChapter.id)}
              isBookmarked={bookmarkedIds.has(activeChapter.id)}
              onToggleMastered={toggleMastered}
              onToggleBookmarked={toggleBookmarked}
              onSelectChapter={handleSelectChapter}
              onOpenBookExam={handleOpenBookExam}
            />
          )}

          {viewMode === 'pitfalls' && (
            <PitfallBankView onSelectChapter={handleSelectChapter} />
          )}

          {viewMode === 'labs' && (
            <LabGalleryView onSelectChapter={handleSelectChapter} />
          )}

          {viewMode === 'exam' && (
            <BookExamView
              bookId={activeExamBookId}
              examRecords={examRecords}
              onSelectBook={setActiveExamBookId}
              onSaveRecord={handleSaveExamRecord}
              onSelectChapter={handleSelectChapter}
            />
          )}
        </div>
      </main>
    </div>
  );
}
