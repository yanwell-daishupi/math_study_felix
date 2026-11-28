import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, Lightbulb, XCircle } from 'lucide-react';
import { BOOKS, CHAPTERS, getBookMeta } from '../data';
import { BookId, DomainType } from '../types/curriculum';
import { MathText } from './MathText';

interface PitfallBankViewProps {
  onSelectChapter: (id: string) => void;
}

export const PitfallBankView: React.FC<PitfallBankViewProps> = ({ onSelectChapter }) => {
  const [bookFilter, setBookFilter] = useState<'all' | BookId>('all');
  const [domainFilter, setDomainFilter] = useState<'all' | DomainType>('all');
  const [onlyHigh, setOnlyHigh] = useState(false);

  const items = CHAPTERS.flatMap((ch) =>
    ch.pitfalls.map((pf) => ({
      ...pf,
      chapter: ch,
      book: getBookMeta(ch.bookId),
    }))
  ).filter((item) => {
    if (bookFilter !== 'all' && item.chapter.bookId !== bookFilter) return false;
    if (domainFilter !== 'all' && item.chapter.domain !== domainFilter) return false;
    if (onlyHigh && item.severity !== 'high') return false;
    return true;
  });

  return (
    <div>
      <div className="card" style={{ padding: '22px 24px', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <AlertTriangle size={24} color="#e11d48" />
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800 }}>全初中高频易错避坑专题库</h1>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: 14, color: '#475569' }}>
          汇总人教版初中数学 6 册共 <strong>{items.length}</strong> 条筛选后的易错点，考前速览正误对比与避坑口诀，稳稳把不该丢的分全拿回来！
        </p>

        {/* Filters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="lab-btn-row">
            <button className={`lab-btn ${bookFilter === 'all' ? 'active' : ''}`} onClick={() => setBookFilter('all')}>全部六册</button>
            {BOOKS.map((b) => (
              <button key={b.id} className={`lab-btn ${bookFilter === b.id ? 'active' : ''}`} onClick={() => setBookFilter(b.id)}>
                {b.shortTitle}
              </button>
            ))}
          </div>
          <div className="lab-btn-row">
            {(['all', '数与代数', '图形与几何', '统计与概率'] as const).map((d) => (
              <button key={d} className={`lab-btn ${domainFilter === d ? 'active' : ''}`} onClick={() => setDomainFilter(d)}>
                {d === 'all' ? '全部模块' : d}
              </button>
            ))}
            <button className={`lab-btn ${onlyHigh ? 'active' : ''}`} onClick={() => setOnlyHigh(!onlyHigh)}>
              仅看极高频红榜
            </button>
          </div>
        </div>
      </div>

      {items.map((item) => (
        <div className="pitfall-card" key={item.id}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge" style={{ background: item.book.bgLight, color: item.book.accentColor }}>
                {item.book.shortTitle} · 第{item.chapter.number}章 {item.chapter.title}
              </span>
              <span style={{ fontSize: 15.5, fontWeight: 800, color: '#9f1239' }}>{item.title}</span>
            </div>
            <button className="lab-btn" onClick={() => onSelectChapter(item.chapter.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              进入本章精讲 <ExternalLink size={13} />
            </button>
          </div>

          <div className="pitfall-compare">
            <div className="pitfall-wrong">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#be123c', marginBottom: 4 }}>
                <XCircle size={15} /> 常见错解
              </div>
              <MathText text={item.wrongExample} />
            </div>
            <div className="pitfall-right">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#047857', marginBottom: 4 }}>
                <CheckCircle2 size={15} /> 正确做法
              </div>
              <MathText text={item.rightExample} />
            </div>
          </div>

          <div className="pitfall-tip">
            <Lightbulb size={16} color="#d97706" style={{ flexShrink: 0 }} />
            <span>
              避坑口诀：<MathText text={item.tip} />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
