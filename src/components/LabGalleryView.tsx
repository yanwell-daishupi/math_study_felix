import React, { useState } from 'react';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { CHAPTERS, getBookMeta } from '../data';
import { DomainType } from '../types/curriculum';

interface LabGalleryViewProps {
  onSelectChapter: (id: string) => void;
}

export const LabGalleryView: React.FC<LabGalleryViewProps> = ({ onSelectChapter }) => {
  const [domain, setDomain] = useState<'all' | DomainType>('all');
  const filtered = CHAPTERS.filter((c) => domain === 'all' || c.domain === domain);

  return (
    <div>
      <div className="card" style={{ padding: '22px 24px', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <FlaskConical size={24} color="#2563eb" />
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800 }}>动态交互图形实验室大全（29 个）</h1>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: 14, color: '#475569' }}>
          把抽象的公式和定理变成能亲手拖动的图形！选择一个实验室，立刻开始探索。
        </p>
        <div className="lab-btn-row">
          {(['all', '数与代数', '图形与几何', '统计与概率'] as const).map((d) => (
            <button key={d} className={`lab-btn ${domain === d ? 'active' : ''}`} onClick={() => setDomain(d)}>
              {d === 'all' ? `全部 (${CHAPTERS.length})` : `${d} (${CHAPTERS.filter((c) => c.domain === d).length})`}
            </button>
          ))}
        </div>
      </div>

      <div className="books-grid">
        {filtered.map((ch) => {
          const book = getBookMeta(ch.bookId);
          return (
            <div
              key={ch.id}
              className="book-card"
              onClick={() => onSelectChapter(ch.id)}
              style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span className="badge" style={{ background: book.bgLight, color: book.accentColor }}>
                    {book.shortTitle} · 第{ch.number}章
                  </span>
                  <span className={`badge ${ch.domain === '数与代数' ? 'badge-algebra' : ch.domain === '图形与几何' ? 'badge-geometry' : 'badge-stats'}`}>
                    {ch.domain}
                  </span>
                </div>
                <div style={{ fontSize: 15.5, fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>
                  {ch.labTitle}
                </div>
                <div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
                  {ch.labSubtitle}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid #f1f5f9', fontSize: 12.5, fontWeight: 700, color: '#2563eb' }}>
                <span>对应章节：{ch.title}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>进入交互 <ArrowRight size={14} /></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
