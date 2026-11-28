import React, { useState } from 'react';

/* ========== Ch21: 判别式 Δ 与一元二次方程实根实验室 ========== */
export const Ch21Lab: React.FC = () => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);
  const delta = b * b - 4 * a * c;
  const r1 = delta >= 0 ? (-b - Math.sqrt(delta)) / (2 * a) : null;
  const r2 = delta >= 0 ? (-b + Math.sqrt(delta)) / (2 * a) : null;

  const cx = 220;
  const cy = 140;
  const sx = (x: number) => cx + x * 32;
  const sy = (y: number) => cy - y * 20;

  const pts: string[] = [];
  for (let x = -6; x <= 6; x += 0.2) {
    const y = a * x * x + b * x + c;
    if (y >= -7 && y <= 8) pts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
  }

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 255">
          <line x1="25" y1={cy} x2="415" y2={cy} stroke="#334155" strokeWidth="2" />
          <line x1={cx} y1="240" x2={cx} y2="15" stroke="#334155" strokeWidth="2" />
          <polyline points={pts.join(' ')} fill="none" stroke="#2563eb" strokeWidth="3" />
          {r1 !== null && r2 !== null && (
            <>
              <circle cx={sx(r1)} cy={cy} r="6" fill="#059669" />
              <circle cx={sx(r2)} cy={cy} r="6" fill="#059669" />
              <text x={sx(r1)} y={cy + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
                x₁={r1.toFixed(1)}
              </text>
              {delta > 0.001 && (
                <text x={sx(r2)} y={cy + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
                  x₂={r2.toFixed(1)}
                </text>
              )}
            </>
          )}
          <rect x="16" y="12" width="195" height="28" rx="7" fill={delta > 0 ? '#ecfdf5' : delta === 0 ? '#fffbeb' : '#fff1f2'} stroke={delta > 0 ? '#6ee7b7' : delta === 0 ? '#fde68a' : '#fecdd3'} />
          <text x="113" y="30" textAnchor="middle" fontSize="12" fontWeight="800" fill={delta > 0 ? '#047857' : delta === 0 ? '#b45309' : '#be123c'}>
            Δ = {delta.toFixed(1)} → {delta > 0 ? '2 个不等实根' : delta === 0 ? '2 个相等实根' : '无实数根'}
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>系数 a (a ≠ 0)</span><span className="control-value">{a}</span></div>
          <input type="range" min="-2" max="2" step="0.5" value={a} onChange={(e) => setA(+e.target.value || 0.5)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>系数 b</span><span className="control-value">{b}</span></div>
          <input type="range" min="-5" max="5" step="0.5" value={b} onChange={(e) => setB(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>常数项 c（上下平移看交点变化）</span><span className="control-value">{c}</span></div>
          <input type="range" min="-5" max="5" step="0.5" value={c} onChange={(e) => setC(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div><strong>判别式 Δ = b² - 4ac = </strong><strong>{delta.toFixed(2)}</strong></div>
          {delta >= 0 ? (
            <>
              <div><strong>实根：</strong>x₁ = {r1!.toFixed(2)}，x₂ = {r2!.toFixed(2)}</div>
              <div style={{ color: '#1d4ed8' }}>
                <strong>韦达定理：</strong>x₁ + x₂ = {(-b / a).toFixed(2)}，x₁·x₂ = {(c / a).toFixed(2)}
              </div>
            </>
          ) : (
            <div style={{ color: '#be123c' }}>图像与 x 轴无交点，此时<strong>不能</strong>直接套用韦达定理！</div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ========== Ch22: 二次函数抛物线与区间最值实验室 ========== */
export const Ch22Lab: React.FC = () => {
  const [a, setA] = useState(1);
  const [h, setH] = useState(1);
  const [k, setK] = useState(-2);
  const [lo, setLo] = useState(-1);
  const [hi, setHi] = useState(3);

  const f = (x: number) => a * (x - h) * (x - h) + k;
  const cx = 220;
  const cy = 145;
  const sx = (x: number) => cx + x * 32;
  const sy = (y: number) => cy - y * 20;

  const fullPts: string[] = [];
  const segPts: string[] = [];
  for (let x = -6; x <= 6; x += 0.15) {
    const y = f(x);
    if (y >= -7 && y <= 8) {
      fullPts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
      if (x >= lo && x <= hi) segPts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
    }
  }

  const candidates = [lo, hi];
  if (h >= lo && h <= hi) candidates.push(h);
  const vals = candidates.map((x) => ({ x, y: f(x) }));
  const minPt = vals.reduce((p, c) => (c.y < p.y ? c : p));
  const maxPt = vals.reduce((p, c) => (c.y > p.y ? c : p));
  const vertexInRange = h >= lo && h <= hi;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 265">
          {/* Closed interval background */}
          <rect x={sx(lo)} y="14" width={Math.max(4, sx(hi) - sx(lo))} height="236" fill="rgba(245,158,11,0.12)" />
          {/* Axes */}
          <line x1="25" y1={cy} x2="415" y2={cy} stroke="#334155" strokeWidth="1.8" />
          <line x1={cx} y1="250" x2={cx} y2="14" stroke="#334155" strokeWidth="1.8" />
          {/* Symmetry axis */}
          <line x1={sx(h)} y1="14" x2={sx(h)} y2="250" stroke="#7c3aed" strokeWidth="1.8" strokeDasharray="5,4" />
          <text x={sx(h) + 5} y="28" fontSize="11" fontWeight="700" fill="#7c3aed">对称轴 x={h}</text>
          {/* Full parabola */}
          <polyline points={fullPts.join(' ')} fill="none" stroke="#93c5fd" strokeWidth="2.5" />
          {/* Active interval arc */}
          <polyline points={segPts.join(' ')} fill="none" stroke="#2563eb" strokeWidth="4" />
          {/* Vertex */}
          <circle cx={sx(h)} cy={sy(k)} r="5.5" fill="#7c3aed" />
          {/* Min / Max in [lo, hi] */}
          <circle cx={sx(maxPt.x)} cy={sy(maxPt.y)} r="6" fill="#e11d48" stroke="#fff" strokeWidth="2" />
          <circle cx={sx(minPt.x)} cy={sy(minPt.y)} r="6" fill="#059669" stroke="#fff" strokeWidth="2" />
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>顶点式 y = {a}(x {h >= 0 ? `- ${h}` : `+ ${Math.abs(h)}`})² {k >= 0 ? `+ ${k}` : `- ${Math.abs(k)}`}</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
            <label style={{ fontSize: 11 }}>a={a}<input type="range" min="-2" max="2" step="0.5" value={a} onChange={(e) => setA(+e.target.value || 0.5)} /></label>
            <label style={{ fontSize: 11 }}>h={h}<input type="range" min="-3" max="3" step="0.5" value={h} onChange={(e) => setH(+e.target.value)} /></label>
            <label style={{ fontSize: 11 }}>k={k}<input type="range" min="-3" max="3" step="0.5" value={k} onChange={(e) => setK(+e.target.value)} /></label>
          </div>
        </div>
        <div className="control-group">
          <div className="control-label"><span>限定自变量闭区间 [{lo}, {hi}]</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <input type="range" min="-4" max={hi - 0.5} step="0.5" value={lo} onChange={(e) => setLo(+e.target.value)} />
            <input type="range" min={lo + 0.5} max="4" step="0.5" value={hi} onChange={(e) => setHi(+e.target.value)} />
          </div>
        </div>
        <div className="lab-readout">
          <div><strong>顶点 ({h}, {k}) 是否在区间内？</strong>{vertexInRange ? <span style={{ color: '#059669' }}>在区间内 ✓</span> : <span style={{ color: '#e11d48' }}>不在区间内！(不可直接取顶点)</span>}</div>
          <div style={{ color: '#e11d48' }}><strong>区间最大值 (红点)：</strong>y = {maxPt.y.toFixed(2)}（在 x = {maxPt.x} 处）</div>
          <div style={{ color: '#059669' }}><strong>区间最小值 (绿点)：</strong>y = {minPt.y.toFixed(2)}（在 x = {minPt.x} 处）</div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch23: 旋转与“手拉手”双等边全等模型实验室 ========== */
export const Ch23Lab: React.FC = () => {
  const [theta, setTheta] = useState(40);
  const O = { x: 220, y: 125 };
  const r1 = 88;
  const r2 = 58;
  const pt = (angDeg: number, r: number) => ({
    x: O.x + r * Math.cos((angDeg * Math.PI) / 180),
    y: O.y - r * Math.sin((angDeg * Math.PI) / 180),
  });

  // Big equilateral triangle OAB (fixed at 150° and 210°)
  const A = pt(150, r1);
  const B = pt(210, r1);
  // Small equilateral triangle OCD rotated by theta (base at theta and theta+60)
  const C = pt(theta, r2);
  const D = pt(theta + 60, r2);

  const ac = Math.hypot(A.x - C.x, A.y - C.y);
  const bd = Math.hypot(B.x - D.x, B.y - D.y);

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 245">
          {/* Orbit circle for C & D */}
          <circle cx={O.x} cy={O.y} r={r2} fill="none" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="4,4" />
          {/* Big equilateral OAB */}
          <polygon points={`${O.x},${O.y} ${A.x},${A.y} ${B.x},${B.y}`} fill="rgba(37,99,235,0.12)" stroke="#2563eb" strokeWidth="2.2" />
          {/* Small equilateral OCD */}
          <polygon points={`${O.x},${O.y} ${C.x},${C.y} ${D.x},${D.y}`} fill="rgba(245,158,11,0.18)" stroke="#d97706" strokeWidth="2.2" />
          {/* Hand-in-hand congruent segments AC and BD! */}
          <line x1={A.x} y1={A.y} x2={C.x} y2={C.y} stroke="#e11d48" strokeWidth="2.8" />
          <line x1={B.x} y1={B.y} x2={D.x} y2={D.y} stroke="#059669" strokeWidth="2.8" />
          {/* Labels */}
          <circle cx={O.x} cy={O.y} r="4.5" fill="#0f172a" />
          <text x={O.x} y={O.y - 10} textAnchor="middle" fontSize="12" fontWeight="800">O</text>
          <text x={A.x - 14} y={A.y - 6} fontSize="12" fontWeight="700" fill="#1d4ed8">A</text>
          <text x={B.x - 14} y={B.y + 14} fontSize="12" fontWeight="700" fill="#1d4ed8">B</text>
          <text x={C.x + 8} y={C.y} fontSize="12" fontWeight="700" fill="#b45309">C</text>
          <text x={D.x + 8} y={D.y} fontSize="12" fontWeight="700" fill="#b45309">D</text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>绕点 O 旋转小等边 △OCD</span><span className="control-value">{theta}°</span></div>
          <input type="range" min="0" max="360" value={theta} onChange={(e) => setTheta(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div><strong>“手拉手”全等守恒：</strong>△OAC ≅ △OBD（SAS！）</div>
          <div style={{ color: '#e11d48' }}><strong>左手拉左手 AC = </strong>{(ac / 10).toFixed(2)}</div>
          <div style={{ color: '#059669' }}><strong>右手拉右手 BD = </strong>{(bd / 10).toFixed(2)}</div>
          <div style={{ color: '#475569' }}>无论旋转角 θ 如何转动，红线 AC 与绿线 BD <strong>始终严格相等</strong>且夹角恒为 60°！</div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch24: 圆周角定理与垂径定理实验室 ========== */
export const Ch24Lab: React.FC = () => {
  const [centralDeg, setCentralDeg] = useState(110);
  const [pAngle, setPAngle] = useState(115); // point P on circle
  const cx = 220;
  const cy = 122;
  const r = 92;

  const aDeg = 270 - centralDeg / 2;
  const bDeg = 270 + centralDeg / 2;
  const pt = (deg: number) => ({
    x: cx + r * Math.cos((deg * Math.PI) / 180),
    y: cy - r * Math.sin((deg * Math.PI) / 180),
  });
  const A = pt(aDeg);
  const B = pt(bDeg);
  const P = pt(pAngle);

  // Check if P is on minor arc (between aDeg and bDeg) or major arc
  const normP = ((pAngle % 360) + 360) % 360;
  const onMinorArc = normP > aDeg && normP < bDeg;
  const inscribed = onMinorArc ? 180 - centralDeg / 2 : centralDeg / 2;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 245">
          <circle cx={cx} cy={cy} r={r} fill="#f8fbff" stroke="#334155" strokeWidth="2.4" />
          {/* Chord AB & Perpendicular from O */}
          <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="#475569" strokeWidth="2.2" />
          <line x1={cx} y1={cy} x2={cx} y2={A.y} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4,3" />
          {/* Central angle AOB */}
          <line x1={cx} y1={cy} x2={A.x} y2={A.y} stroke="#d97706" strokeWidth="2.2" />
          <line x1={cx} y1={cy} x2={B.x} y2={B.y} stroke="#d97706" strokeWidth="2.2" />
          {/* Inscribed angle APB */}
          <line x1={P.x} y1={P.y} x2={A.x} y2={A.y} stroke={onMinorArc ? '#e11d48' : '#2563eb'} strokeWidth="2.5" />
          <line x1={P.x} y1={P.y} x2={B.x} y2={B.y} stroke={onMinorArc ? '#e11d48' : '#2563eb'} strokeWidth="2.5" />
          {/* Points */}
          <circle cx={cx} cy={cy} r="4.5" fill="#0f172a" />
          <text x={cx + 8} y={cy - 4} fontSize="12" fontWeight="700">O ({centralDeg}°)</text>
          <circle cx={A.x} cy={A.y} r="5" fill="#334155" />
          <text x={A.x - 16} y={A.y + 12} fontSize="12" fontWeight="700">A</text>
          <circle cx={B.x} cy={B.y} r="5" fill="#334155" />
          <text x={B.x + 8} y={B.y + 12} fontSize="12" fontWeight="700">B</text>
          <circle cx={P.x} cy={P.y} r="6.5" fill={onMinorArc ? '#e11d48' : '#2563eb'} stroke="#fff" strokeWidth="2" />
          <text x={P.x + 10} y={P.y - 6} fontSize="13" fontWeight="800" fill={onMinorArc ? '#be123c' : '#1d4ed8'}>
            P ({inscribed.toFixed(1)}°)
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>圆心角 ∠AOB（调至 180° 看直径！）</span><span className="control-value">{centralDeg}°</span></div>
          <input type="range" min="40" max="180" step="10" value={centralDeg} onChange={(e) => setCentralDeg(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>沿圆周拖动点 P（试着拖到下方劣弧！）</span><span className="control-value">{pAngle}°</span></div>
          <input type="range" min="0" max="355" step="5" value={pAngle} onChange={(e) => setPAngle(+e.target.value)} />
        </div>
        <div className="lab-btn-row">
          <button className="lab-btn" onClick={() => setCentralDeg(180)}>直径对 90°</button>
          <button className="lab-btn" onClick={() => { setCentralDeg(100); setPAngle(90); }}>优弧 P</button>
          <button className="lab-btn" onClick={() => { setCentralDeg(100); setPAngle(270); }}>劣弧 P(易错互补!)</button>
        </div>
        <div className="lab-readout">
          <div><strong>点 P 所在位置：</strong>{onMinorArc ? <span style={{ color: '#e11d48' }}>下方劣弧（互补！）</span> : <span style={{ color: '#1d4ed8' }}>上方优弧</span>}</div>
          <div><strong>圆周角 ∠APB = </strong><strong>{inscribed.toFixed(1)}°</strong>（圆心角 = {centralDeg}°）</div>
          <div style={{ color: '#475569' }}>一条弦 AB 对应优、劣两段弧，圆周角有 <strong>{centralDeg / 2}°</strong> 和 <strong>{180 - centralDeg / 2}°</strong> 两个互补解！</div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch25: 频率估计概率随机模拟器 ========== */
export const Ch25Lab: React.FC = () => {
  const [mode, setMode] = useState<'coin' | 'dice'>('coin');
  const [history, setHistory] = useState<{ n: number; freq: number }[]>([
    { n: 10, freq: 0.6 },
    { n: 50, freq: 0.46 },
    { n: 100, freq: 0.52 },
  ]);
  const [total, setTotal] = useState(100);
  const [hits, setHits] = useState(52);

  const theory = mode === 'coin' ? 0.5 : 1 / 6;

  const runTrials = (count: number) => {
    let curTotal = total;
    let curHits = hits;
    const nextHist = [...history];
    const step = Math.max(1, Math.floor(count / 12));
    for (let i = 1; i <= count; i++) {
      curTotal += 1;
      if (Math.random() < theory) curHits += 1;
      if (i % step === 0 || i === count) {
        nextHist.push({ n: curTotal, freq: curHits / curTotal });
      }
    }
    setTotal(curTotal);
    setHits(curHits);
    setHistory(nextHist.slice(-40));
  };

  const reset = (nextMode: 'coin' | 'dice') => {
    setMode(nextMode);
    setTotal(0);
    setHits(0);
    setHistory([]);
  };

  const yMap = (f: number) => 185 - f * 155;
  const poly = history
    .map((pt, i) => `${(45 + (i / Math.max(history.length - 1, 1)) * 355).toFixed(1)},${yMap(pt.freq).toFixed(1)}`)
    .join(' ');

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 215">
          {/* Axes */}
          <line x1="40" y1="185" x2="410" y2="185" stroke="#334155" strokeWidth="2" />
          <line x1="40" y1="185" x2="40" y2="20" stroke="#334155" strokeWidth="2" />
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <g key={v}>
              <line x1="36" y1={yMap(v)} x2="405" y2={yMap(v)} stroke="#f1f5f9" strokeWidth="1" />
              <text x="32" y={yMap(v) + 4} textAnchor="end" fontSize="10" fill="#64748b">{v}</text>
            </g>
          ))}
          {/* Theoretical probability line */}
          <line x1="40" y1={yMap(theory)} x2="405" y2={yMap(theory)} stroke="#059669" strokeWidth="2" strokeDasharray="6,4" />
          <text x="402" y={yMap(theory) - 6} textAnchor="end" fontSize="11" fontWeight="700" fill="#059669">
            理论概率 P = {mode === 'coin' ? '0.500' : '1/6 ≈ 0.167'}
          </text>
          {/* Frequency polyline */}
          {history.length > 1 && <polyline points={poly} fill="none" stroke="#2563eb" strokeWidth="2.6" />}
          {history.length === 0 && (
            <text x="225" y="105" textAnchor="middle" fontSize="13" fill="#64748b">点击右侧按钮开始随机模拟！</text>
          )}
          <text x="225" y="204" textAnchor="middle" fontSize="11" fill="#475569">累计试验次数 n = {total}</text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="lab-btn-row">
          <button className={`lab-btn ${mode === 'coin' ? 'active' : ''}`} onClick={() => reset('coin')}>抛硬币 (正面 1/2)</button>
          <button className={`lab-btn ${mode === 'dice' ? 'active' : ''}`} onClick={() => reset('dice')}>掷骰子 (6点 1/6)</button>
        </div>
        <div className="lab-btn-row">
          <button className="lab-btn" onClick={() => runTrials(10)}>+ 模拟 10 次</button>
          <button className="lab-btn" onClick={() => runTrials(100)}>+ 模拟 100 次</button>
          <button className="lab-btn" onClick={() => runTrials(1000)}>+ 模拟 1000 次</button>
          <button className="lab-btn" onClick={() => reset(mode)}>清零</button>
        </div>
        <div className="lab-readout">
          <div><strong>总次数：</strong>{total} 次，<strong>命中：</strong>{hits} 次</div>
          <div><strong>当前频率：</strong><strong style={{ color: '#2563eb' }}>{total > 0 ? (hits / total).toFixed(4) : '-'}</strong></div>
          <div><strong>理论概率：</strong><strong style={{ color: '#059669' }}>{theory.toFixed(4)}</strong></div>
          <div style={{ color: '#475569' }}>次数少时波动大，模拟上千次后频率迅速逼近绿色虚线！</div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch26: 反比例函数与 k 几何面积实验室 ========== */
export const Ch26Lab: React.FC = () => {
  const [k, setK] = useState(6);
  const [px, setPx] = useState(2);
  const py = k / px;

  const cx = 220;
  const cy = 135;
  const s = 26;
  const sx = (x: number) => cx + x * s;
  const sy = (y: number) => cy - y * s;

  const buildBranch = (sign: 1 | -1) => {
    const pts: string[] = [];
    for (let x = 0.25; x <= 6.5; x += 0.15) {
      const xv = sign * x;
      const yv = k / xv;
      if (Math.abs(yv) <= 5) pts.push(`${sx(xv).toFixed(1)},${sy(yv).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 270">
          <line x1="30" y1={cy} x2="410" y2={cy} stroke="#334155" strokeWidth="1.8" />
          <line x1={cx} y1="255" x2={cx} y2="15" stroke="#334155" strokeWidth="1.8" />
          {/* Hyperbola branches */}
          <polyline points={buildBranch(1)} fill="none" stroke="#2563eb" strokeWidth="2.8" />
          <polyline points={buildBranch(-1)} fill="none" stroke="#2563eb" strokeWidth="2.8" />
          {/* Area rectangle S = |k| */}
          {Math.abs(py) <= 5 && (
            <>
              <rect
                x={Math.min(cx, sx(px))}
                y={Math.min(cy, sy(py))}
                width={Math.abs(sx(px) - cx)}
                height={Math.abs(sy(py) - cy)}
                fill="rgba(5,150,105,0.18)"
                stroke="#059669"
                strokeWidth="2"
              />
              {/* Triangle half */}
              <polygon points={`${cx},${cy} ${sx(px)},${cy} ${sx(px)},${sy(py)}`} fill="rgba(245,158,11,0.22)" stroke="#d97706" strokeWidth="1.5" strokeDasharray="4,3" />
              <circle cx={sx(px)} cy={sy(py)} r="6.5" fill="#e11d48" stroke="#fff" strokeWidth="2" />
              <text x={sx(px) + (px > 0 ? 8 : -8)} y={sy(py) - 8} textAnchor={px > 0 ? 'start' : 'end'} fontSize="11" fontWeight="800" fill="#be123c">
                P({px.toFixed(1)}, {py.toFixed(1)})
              </text>
            </>
          )}
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>比例系数 k（切换正负看象限）</span><span className="control-value">k = {k}</span></div>
          <input type="range" min="-8" max="8" step="2" value={k} onChange={(e) => setK(+e.target.value || 2)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>沿双曲线拖动点 P 的横坐标 x</span><span className="control-value">x = {px}</span></div>
          <input type="range" min="-5" max="5" step="0.5" value={px} onChange={(e) => setPx(+e.target.value || 0.5)} />
        </div>
        <div className="lab-readout">
          <div><strong>矩形面积 = |x|·|y| = |k| = </strong><strong style={{ color: '#059669' }}>{Math.abs(k)}</strong>（拖动 P 永远不变！）</div>
          <div><strong>阴影三角形面积 = ½|k| = </strong><strong style={{ color: '#b45309' }}>{(Math.abs(k) / 2).toFixed(1)}</strong></div>
          <div style={{ color: '#be123c' }}>
            <strong>跨象限易错警报：</strong>y = {k}/x 在{k > 0 ? '一、三' : '二、四'}象限，增减性只在<strong>同一象限内</strong>成立！
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch27: 相似三角形与面积比平方规律实验室 ========== */
export const Ch27Lab: React.FC = () => {
  const [ratio, setRatio] = useState(0.5); // AD / AB = k
  const [model, setModel] = useState<'A' | '8'>('A');
  const A = { x: 220, y: 32 };
  const B = { x: 85, y: 205 };
  const C = { x: 355, y: 205 };

  const D = { x: A.x + (B.x - A.x) * ratio, y: A.y + (B.y - A.y) * ratio };
  const E = { x: A.x + (C.x - A.x) * ratio, y: A.y + (C.y - A.y) * ratio };

  // For 8-type centered at O(220, 125)
  const O = { x: 220, y: 122 };
  const b8 = { x: 110, y: 205 };
  const c8 = { x: 330, y: 205 };
  const d8 = { x: O.x - (b8.x - O.x) * ratio, y: O.y - (b8.y - O.y) * ratio };
  const e8 = { x: O.x - (c8.x - O.x) * ratio, y: O.y - (c8.y - O.y) * ratio };

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 235">
          {model === 'A' ? (
            <>
              <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`} fill="rgba(37,99,235,0.08)" stroke="#2563eb" strokeWidth="2.4" />
              <polygon points={`${A.x},${A.y} ${D.x},${D.y} ${E.x},${E.y}`} fill="rgba(5,150,105,0.25)" stroke="#059669" strokeWidth="2.6" />
              <text x={A.x} y={A.y - 10} textAnchor="middle" fontSize="13" fontWeight="700">A</text>
              <text x={B.x - 14} y={B.y + 8} fontSize="13" fontWeight="700">B</text>
              <text x={C.x + 8} y={C.y + 8} fontSize="13" fontWeight="700">C</text>
              <text x={D.x - 16} y={D.y} fontSize="12" fontWeight="700" fill="#047857">D</text>
              <text x={E.x + 8} y={E.y} fontSize="12" fontWeight="700" fill="#047857">E</text>
              <text x="220" y={D.y - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">DE ∥ BC (A字型)</text>
            </>
          ) : (
            <>
              <polygon points={`${O.x},${O.y} ${b8.x},${b8.y} ${c8.x},${c8.y}`} fill="rgba(37,99,235,0.1)" stroke="#2563eb" strokeWidth="2.4" />
              <polygon points={`${O.x},${O.y} ${d8.x},${d8.y} ${e8.x},${e8.y}`} fill="rgba(225,29,72,0.22)" stroke="#e11d48" strokeWidth="2.4" />
              <text x={O.x + 10} y={O.y + 4} fontSize="12" fontWeight="800">O</text>
              <text x={b8.x - 14} y={b8.y + 8} fontSize="12" fontWeight="700">B</text>
              <text x={c8.x + 8} y={c8.y + 8} fontSize="12" fontWeight="700">C</text>
              <text x={d8.x + 8} y={d8.y - 4} fontSize="12" fontWeight="700" fill="#be123c">D</text>
              <text x={e8.x - 16} y={e8.y - 4} fontSize="12" fontWeight="700" fill="#be123c">E</text>
              <text x="220" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="#be123c">DE ∥ BC (8字型相似)</text>
            </>
          )}
        </svg>
      </div>
      <div className="lab-controls">
        <div className="lab-btn-row">
          <button className={`lab-btn ${model === 'A' ? 'active' : ''}`} onClick={() => setModel('A')}>A 字型模型</button>
          <button className={`lab-btn ${model === '8' ? 'active' : ''}`} onClick={() => setModel('8')}>8 字型模型</button>
        </div>
        <div className="control-group">
          <div className="control-label"><span>相似比 k（小三角形 / 大三角形）</span><span className="control-value">k = {ratio.toFixed(2)}</span></div>
          <input type="range" min="0.25" max="0.9" step="0.05" value={ratio} onChange={(e) => setRatio(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div><strong>边长比 &amp; 周长比 = k = </strong><strong style={{ color: '#2563eb' }}>{ratio.toFixed(2)}</strong></div>
          <div><strong>面积比 = k² = </strong><strong style={{ color: '#e11d48' }}>{(ratio * ratio).toFixed(4)}</strong>（绝不是 k！）</div>
          {model === 'A' && (
            <div style={{ color: '#047857' }}>
              <strong>上方小△ : 下方梯形 = </strong>{(ratio * ratio).toFixed(2)} : {(1 - ratio * ratio).toFixed(2)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ========== Ch28: 锐角三角函数动态直角三角形仪 ========== */
export const Ch28Lab: React.FC = () => {
  const [deg, setDeg] = useState(30);
  const rad = (deg * Math.PI) / 180;
  const hyp = 175;
  const ax = 95;
  const ay = 188;
  const adj = hyp * Math.cos(rad);
  const opp = hyp * Math.sin(rad);
  const cx = ax + adj;
  const cy = ay;
  const bx = cx;
  const by = ay - opp;

  const sinV = Math.sin(rad);
  const cosV = Math.cos(rad);
  const tanV = Math.tan(rad);

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 225">
          {/* Triangle */}
          <polygon points={`${ax},${ay} ${cx},${cy} ${bx},${by}`} fill="rgba(37,99,235,0.08)" />
          {/* Hypotenuse */}
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#334155" strokeWidth="2.8" />
          {/* Adjacent */}
          <line x1={ax} y1={ay} x2={cx} y2={cy} stroke="#2563eb" strokeWidth="3.2" />
          {/* Opposite */}
          <line x1={cx} y1={cy} x2={bx} y2={by} stroke="#e11d48" strokeWidth="3.2" />
          {/* Right angle mark */}
          <rect x={cx - 12} y={cy - 12} width="12" height="12" fill="none" stroke="#334155" strokeWidth="1.5" />
          {/* Labels */}
          <text x={(ax + cx) / 2} y={ay + 18} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d4ed8">
            邻边 = {cosV.toFixed(2)}
          </text>
          <text x={cx + 10} y={(cy + by) / 2 + 4} fontSize="12" fontWeight="700" fill="#be123c">
            对边 = {sinV.toFixed(2)}
          </text>
          <text x={(ax + bx) / 2 - 28} y={(ay + by) / 2 - 6} fontSize="12" fontWeight="700" fill="#334155">
            斜边 = 1
          </text>
          <text x={ax - 18} y={ay + 5} fontSize="13" fontWeight="800">A({deg}°)</text>
          <text x={cx + 6} y={cy + 15} fontSize="12" fontWeight="700">C(90°)</text>
          <text x={bx + 6} y={by - 4} fontSize="12" fontWeight="700">B</text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>拖动锐角 ∠A</span><span className="control-value">{deg}°</span></div>
          <input type="range" min="10" max="80" step="1" value={deg} onChange={(e) => setDeg(+e.target.value)} />
        </div>
        <div className="lab-btn-row">
          {[30, 45, 60].map((sp) => (
            <button key={sp} className={`lab-btn ${deg === sp ? 'active' : ''}`} onClick={() => setDeg(sp)}>特殊角 {sp}°</button>
          ))}
        </div>
        <div className="lab-readout">
          <div style={{ color: '#be123c' }}><strong>sin {deg}° = 对/斜 = </strong>{sinV.toFixed(3)}（随角增大而增大 ↗）</div>
          <div style={{ color: '#1d4ed8' }}><strong>cos {deg}° = 邻/斜 = </strong>{cosV.toFixed(3)}（随角增大而<strong>减小 ↘</strong>）</div>
          <div style={{ color: '#047857' }}><strong>tan {deg}° = 对/邻 = </strong>{tanV.toFixed(3)}（即坡比 i，随角增大 ↗）</div>
          <div><strong>恒等验算：</strong>sin²A + cos²A = {(sinV * sinV + cosV * cosV).toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch29: 三视图投影交互实验室 ========== */
export const Ch29Lab: React.FC = () => {
  const [solid, setSolid] = useState<'blocks' | 'cone' | 'hollow'>('blocks');

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 235">
          {/* Dashed alignment guides: 长对正, 高平齐 */}
          <line x1="70" y1="32" x2="365" y2="32" stroke="#cbd5e1" strokeDasharray="4,4" />
          <line x1="70" y1="108" x2="365" y2="108" stroke="#cbd5e1" strokeDasharray="4,4" />
          <line x1="70" y1="32" x2="70" y2="205" stroke="#cbd5e1" strokeDasharray="4,4" />
          <line x1="160" y1="32" x2="160" y2="205" stroke="#cbd5e1" strokeDasharray="4,4" />

          {/* Titles */}
          <text x="115" y="20" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d4ed8">主视图 (正面)</text>
          <text x="305" y="20" textAnchor="middle" fontSize="12" fontWeight="800" fill="#059669">左视图 (左面)</text>
          <text x="115" y="226" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c3aed">俯视图 (上面)</text>

          {/* Alignment labels */}
          <text x="212" y="74" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">← 高平齐 →</text>
          <text x="28" y="130" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7c3aed">长对正</text>

          {solid === 'blocks' && (
            <>
              {/* L-shaped 3-cube + 1 top cube: 俯视图 heights [[2,1,1],[1,0,0]] */}
              {/* Front view: 3 cols with heights 2, 1, 1 */}
              <rect x="70" y="32" width="30" height="38" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
              <rect x="70" y="70" width="30" height="38" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
              <rect x="100" y="70" width="30" height="38" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
              <rect x="130" y="70" width="30" height="38" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
              {/* Left view: 2 cols with heights 2, 1 */}
              <rect x="275" y="32" width="30" height="38" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
              <rect x="275" y="70" width="30" height="38" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
              <rect x="305" y="70" width="30" height="38" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
              {/* Top view with layer numbers */}
              <rect x="70" y="140" width="30" height="30" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
              <text x="85" y="160" textAnchor="middle" fontSize="12" fontWeight="800" fill="#5b21b6">2</text>
              <rect x="100" y="140" width="30" height="30" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
              <text x="115" y="160" textAnchor="middle" fontSize="12" fontWeight="800" fill="#5b21b6">1</text>
              <rect x="130" y="140" width="30" height="30" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
              <text x="145" y="160" textAnchor="middle" fontSize="12" fontWeight="800" fill="#5b21b6">1</text>
              <rect x="70" y="170" width="30" height="30" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
              <text x="85" y="190" textAnchor="middle" fontSize="12" fontWeight="800" fill="#5b21b6">1</text>
            </>
          )}

          {solid === 'cone' && (
            <>
              {/* Front: isosceles triangle */}
              <polygon points="115,32 70,108 160,108" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.2" />
              {/* Left: identical isosceles triangle */}
              <polygon points="305,32 260,108 350,108" fill="#d1fae5" stroke="#059669" strokeWidth="2.2" />
              {/* Top: Circle WITH CENTER DOT! */}
              <circle cx="115" cy="172" r="42" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.2" />
              <circle cx="115" cy="172" r="4" fill="#e11d48" />
              <text x="175" y="176" fontSize="11" fontWeight="700" fill="#be123c">← 必画圆心(顶点)!</text>
            </>
          )}

          {solid === 'hollow' && (
            <>
              {/* Hollow cylinder: outer solid rect + inner DASHED lines */}
              <rect x="70" y="32" width="90" height="76" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.2" />
              <line x1="92" y1="32" x2="92" y2="108" stroke="#e11d48" strokeWidth="2" strokeDasharray="5,4" />
              <line x1="138" y1="32" x2="138" y2="108" stroke="#e11d48" strokeWidth="2" strokeDasharray="5,4" />

              <rect x="260" y="32" width="90" height="76" fill="#d1fae5" stroke="#059669" strokeWidth="2.2" />
              <line x1="282" y1="32" x2="282" y2="108" stroke="#e11d48" strokeWidth="2" strokeDasharray="5,4" />
              <line x1="328" y1="32" x2="328" y2="108" stroke="#e11d48" strokeWidth="2" strokeDasharray="5,4" />

              {/* Top view: Concentric circles */}
              <circle cx="115" cy="172" r="42" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.2" />
              <circle cx="115" cy="172" r="22" fill="#fff" stroke="#7c3aed" strokeWidth="2.2" />
              <text x="215" y="176" fontSize="11" fontWeight="700" fill="#be123c">红虚线 = 被遮挡的内壁轮廓!</text>
            </>
          )}
        </svg>
      </div>
      <div className="lab-controls">
        <div className="lab-btn-row">
          <button className={`lab-btn ${solid === 'blocks' ? 'active' : ''}`} onClick={() => setSolid('blocks')}>小正方体组合</button>
          <button className={`lab-btn ${solid === 'cone' ? 'active' : ''}`} onClick={() => setSolid('cone')}>圆锥 (易错圆心)</button>
          <button className={`lab-btn ${solid === 'hollow' ? 'active' : ''}`} onClick={() => setSolid('hollow')}>空心圆柱 (易错虚线)</button>
        </div>
        <div className="lab-readout">
          {solid === 'blocks' && (
            <>
              <div><strong>俯视图标数法：</strong>方格内数字 = 该位置叠放的层数（共 2+1+1+1 = <strong>5 块</strong>）。</div>
              <div>主视图取每列最大值，左视图取每行最大值！</div>
            </>
          )}
          {solid === 'cone' && (
            <div><strong>高频陷阱：</strong>圆锥俯视图绝不能只画一个空圆，正中间必须点出代表顶点的<strong>圆心</strong>！</div>
          )}
          {solid === 'hollow' && (
            <div><strong>虚实线规则：</strong>空心圆柱的内壁从正面和左面看不见，但真实存在，必须用<strong>虚线</strong>画出！</div>
          )}
        </div>
      </div>
    </div>
  );
};
