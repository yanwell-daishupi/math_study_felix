import React, { useState } from 'react';

/* ========== Ch11: 动态三角形三边关系、外角与高线实验室 ========== */
export const Ch11Lab: React.FC = () => {
  const [ax, setAx] = useState(210);
  const [ay, setAy] = useState(52);
  const bx = 120;
  const by = 185;
  const cx = 310;
  const cy = 185;

  const dist = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x2 - x1, y2 - y1);
  const aLen = dist(bx, by, cx, cy); // BC
  const bLen = dist(ax, ay, cx, cy); // AC
  const cLen = dist(ax, ay, bx, by); // AB

  const angleDeg = (opp: number, s1: number, s2: number) => {
    const cosVal = Math.max(-1, Math.min(1, (s1 * s1 + s2 * s2 - opp * opp) / (2 * s1 * s2)));
    return (Math.acos(cosVal) * 180) / Math.PI;
  };
  const angA = angleDeg(aLen, bLen, cLen);
  const angB = angleDeg(bLen, aLen, cLen);
  const angC = 180 - angA - angB;
  const isObtuse = angA > 90.5 || angB > 90.5 || angC > 90.5;
  const isRight = !isObtuse && (Math.abs(angA - 90) <= 1.2 || Math.abs(angB - 90) <= 1.2 || Math.abs(angC - 90) <= 1.2);
  const triType = isObtuse ? '钝角三角形（高线落到外部！）' : isRight ? '直角三角形' : '锐角三角形';

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 230">
          {/* Extended base BC line for obtuse altitude */}
          <line x1="25" y1={by} x2="415" y2={by} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5,4" />
          {/* Triangle */}
          <polygon points={`${ax},${ay} ${bx},${by} ${cx},${cy}`} fill="rgba(124,58,237,0.12)" stroke="#7c3aed" strokeWidth="2.5" />
          {/* Altitude from A to line BC */}
          <line x1={ax} y1={ay} x2={ax} y2={by} stroke="#e11d48" strokeWidth="2" strokeDasharray="5,3" />
          <rect x={ax} y={by - 10} width="10" height="10" fill="none" stroke="#e11d48" strokeWidth="1.5" />
          <text x={ax + 8} y={(ay + by) / 2} fontSize="11" fontWeight="700" fill="#e11d48">
            高 h {(ax < bx || ax > cx) ? '(在外部!)' : '(在内部)'}
          </text>
          {/* Exterior angle at C */}
          <path d={`M ${cx + 28} ${cy} A 28 28 0 0 0 ${cx + 28 * ((ax - cx) / bLen)} ${cy + 28 * ((ay - cy) / bLen)}`} fill="none" stroke="#059669" strokeWidth="2.4" />
          <text x={cx + 34} y={cy - 14} fontSize="11" fontWeight="700" fill="#059669">
            外角={(angA + angB).toFixed(0)}°
          </text>
          {/* Vertices */}
          <circle cx={ax} cy={ay} r="6.5" fill="#2563eb" />
          <text x={ax} y={ay - 12} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d4ed8">A</text>
          <circle cx={bx} cy={by} r="5" fill="#334155" />
          <text x={bx - 12} y={by + 16} fontSize="13" fontWeight="700">B ({angB.toFixed(0)}°)</text>
          <circle cx={cx} cy={by} r="5" fill="#334155" />
          <text x={cx - 10} y={by + 16} fontSize="13" fontWeight="700">C ({angC.toFixed(0)}°)</text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>左右移动顶点 A（试试拉过 B 或 C！）</span><span className="control-value">x = {ax}</span></div>
          <input type="range" min="45" max="395" value={ax} onChange={(e) => setAx(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>上下调整顶点 A 高度</span><span className="control-value">h = {by - ay}</span></div>
          <input type="range" min="35" max="145" value={ay} onChange={(e) => setAy(+e.target.value)} />
        </div>
        <div className="lab-btn-row">
          <button className="lab-btn" onClick={() => { setAx(215); setAy(55); }}>锐角三角形</button>
          <button className="lab-btn" onClick={() => { setAx(120); setAy(55); }}>直角三角形</button>
          <button className="lab-btn" onClick={() => { setAx(60); setAy(75); }}>钝角三角形(高在外)</button>
        </div>
        <div className="lab-readout">
          <div><strong>类型：</strong>{triType}</div>
          <div><strong>内角和：</strong>{angA.toFixed(1)}° + {angB.toFixed(1)}° + {angC.toFixed(1)}° = <strong>180°</strong></div>
          <div style={{ color: '#047857' }}><strong>外角定理：</strong>C处外角 = ∠A + ∠B = {(angA + angB).toFixed(1)}°</div>
          <div><strong>三边检验：</strong>AB+AC = {((cLen + bLen) / 25).toFixed(1)} &gt; BC = {(aLen / 25).toFixed(1)} ✓</div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch12: 全等判定与 SSA 反例演示仪 ========== */
export const Ch12Lab: React.FC = () => {
  const [angleB, setAngleB] = useState(32);
  const [sideAC, setSideAC] = useState(110); // opposite to B
  const sideAB = 165;
  const bx = 65;
  const by = 185;
  const rad = (angleB * Math.PI) / 180;
  const ax = bx + sideAB * Math.cos(rad);
  const ay = by - sideAB * Math.sin(rad);

  // Intersections of circle (A, sideAC) with horizontal ray y = by
  const dy = by - ay;
  const disc = sideAC * sideAC - dy * dy;
  const dx = disc >= 0 ? Math.sqrt(disc) : null;
  const c1x = dx !== null ? ax + dx : null;
  const c2x = dx !== null && ax - dx > bx + 10 ? ax - dx : null;
  const isTwoSolutions = c1x !== null && c2x !== null && Math.abs(c1x - c2x) > 12;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 225">
          {/* Ray BC */}
          <line x1={bx} y1={by} x2="410" y2={by} stroke="#334155" strokeWidth="2.2" />
          {/* Fixed side AB */}
          <line x1={bx} y1={by} x2={ax} y2={ay} stroke="#2563eb" strokeWidth="3" />
          <text x={(bx + ax) / 2 - 22} y={(by + ay) / 2 - 4} fontSize="12" fontWeight="700" fill="#2563eb">已知边 AB</text>
          {/* Circle arc centered at A with radius AC */}
          <circle cx={ax} cy={ay} r={sideAC} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5,4" />
          {/* Triangle 1 (obtuse/acute) */}
          {c1x !== null && (
            <>
              <polygon points={`${bx},${by} ${ax},${ay} ${c1x},${by}`} fill="rgba(37,99,235,0.1)" />
              <line x1={ax} y1={ay} x2={c1x} y2={by} stroke="#059669" strokeWidth="2.6" />
              <circle cx={c1x} cy={by} r="5.5" fill="#059669" />
              <text x={c1x + 4} y={by + 18} fontSize="12" fontWeight="700" fill="#059669">C₁</text>
            </>
          )}
          {/* Second triangle proving SSA fails! */}
          {c2x !== null && (
            <>
              <polygon points={`${bx},${by} ${ax},${ay} ${c2x},${by}`} fill="rgba(225,29,72,0.12)" />
              <line x1={ax} y1={ay} x2={c2x} y2={by} stroke="#e11d48" strokeWidth="2.6" />
              <circle cx={c2x} cy={by} r="5.5" fill="#e11d48" />
              <text x={c2x - 8} y={by + 18} fontSize="12" fontWeight="700" fill="#e11d48">C₂</text>
            </>
          )}
          <circle cx={ax} cy={ay} r="5.5" fill="#2563eb" />
          <text x={ax} y={ay - 10} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d4ed8">A</text>
          <circle cx={bx} cy={by} r="5" fill="#0f172a" />
          <text x={bx - 16} y={by + 16} fontSize="13" fontWeight="700">B({angleB}°)</text>
          <rect x="14" y="12" width="235" height="28" rx="7" fill={isTwoSolutions ? '#fff1f2' : '#ecfdf5'} stroke={isTwoSolutions ? '#fecdd3' : '#a7f3d0'} />
          <text x="131" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill={isTwoSolutions ? '#be123c' : '#047857'}>
            {isTwoSolutions ? '⚠ 交出两个不同三角形 → SSA 不能判全等！' : disc < 0 ? '圆弧够不到底边，无法成三角形' : '仅有一解（恰为直角 HL 或 AC ≥ AB）'}
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>已知边 AC 长度（以 A 为圆心画弧）</span><span className="control-value">{sideAC}</span></div>
          <input type="range" min="75" max="175" value={sideAC} onChange={(e) => setSideAC(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>已知角 ∠B 大小</span><span className="control-value">{angleB}°</span></div>
          <input type="range" min="20" max="55" value={angleB} onChange={(e) => setAngleB(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div><strong>为何 SSA 是大坑？</strong></div>
          <div style={{ color: '#475569' }}>
            图中 △ABC₁（绿边）与 △ABC₂（红边）拥有完全相同的 <strong>AB、AC 和 ∠B</strong>，但形状大小截然不同！所以“边边角”绝不能用来证明全等（只有 ∠C = 90° 的 <strong>HL</strong> 例外）。
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch13: “将军饮马”最短路径动态实验室 ========== */
export const Ch13Lab: React.FC = () => {
  const [px, setPx] = useState(145);
  const [showMirror, setShowMirror] = useState(true);
  const riverY = 148;
  const A = { x: 85, y: 65 };
  const B = { x: 355, y: 42 };
  const Aprime = { x: A.x, y: 2 * riverY - A.y }; // Mirror across y = riverY

  // Optimal P where line A'B intersects y = riverY
  const tOpt = (riverY - Aprime.y) / (B.y - Aprime.y);
  const optX = Aprime.x + tOpt * (B.x - Aprime.x);

  const pa = Math.hypot(px - A.x, riverY - A.y);
  const pb = Math.hypot(px - B.x, riverY - B.y);
  const total = pa + pb;
  const minTotal = Math.hypot(B.x - Aprime.x, B.y - Aprime.y);
  const isOptimal = Math.abs(px - optX) < 5;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 250">
          {/* River line l */}
          <rect x="20" y={riverY - 4} width="400" height="8" rx="4" fill="#dbeafe" />
          <line x1="20" y1={riverY} x2="420" y2={riverY} stroke="#2563eb" strokeWidth="2" />
          <text x="415" y={riverY - 10} textAnchor="end" fontSize="12" fontWeight="700" fill="#1d4ed8">河岸直线 l</text>

          {/* Mirror helper */}
          {showMirror && (
            <>
              <line x1={A.x} y1={A.y} x2={Aprime.x} y2={Aprime.y} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4,3" />
              <line x1={Aprime.x} y1={Aprime.y} x2={B.x} y2={B.y} stroke="#059669" strokeWidth="2.2" strokeDasharray="6,4" />
              <line x1={Aprime.x} y1={Aprime.y} x2={px} y2={riverY} stroke="#7c3aed" strokeWidth="1.8" strokeDasharray="4,3" />
              <circle cx={Aprime.x} cy={Aprime.y} r="6" fill="#059669" />
              <text x={Aprime.x - 10} y={Aprime.y + 16} fontSize="12" fontWeight="700" fill="#047857">A&apos; (A的对称点)</text>
              <circle cx={optX} cy={riverY} r="4.5" fill="#059669" />
            </>
          )}
          {/* Actual path PA + PB */}
          <line x1={A.x} y1={A.y} x2={px} y2={riverY} stroke="#e11d48" strokeWidth="2.8" />
          <line x1={px} y1={riverY} x2={B.x} y2={B.y} stroke="#e11d48" strokeWidth="2.8" />
          {/* Points A, B, P */}
          <circle cx={A.x} cy={A.y} r="6" fill="#0f172a" />
          <text x={A.x - 14} y={A.y - 8} fontSize="13" fontWeight="800">A(军营)</text>
          <circle cx={B.x} cy={B.y} r="6" fill="#0f172a" />
          <text x={B.x - 24} y={B.y - 10} fontSize="13" fontWeight="800">B(目的地)</text>
          <circle cx={px} cy={riverY} r="7" fill={isOptimal ? '#059669' : '#e11d48'} stroke="#fff" strokeWidth="2" />
          <text x={px} y={riverY + 20} textAnchor="middle" fontSize="13" fontWeight="800" fill={isOptimal ? '#059669' : '#e11d48'}>
            P(饮马点)
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>沿河拖动饮马点 P</span><span className="control-value">x = {Math.round(px)}</span></div>
          <input type="range" min="45" max="395" value={px} onChange={(e) => setPx(+e.target.value)} />
        </div>
        <div className="lab-btn-row">
          <button className={`lab-btn ${showMirror ? 'active' : ''}`} onClick={() => setShowMirror(!showMirror)}>
            {showMirror ? '隐藏对称辅助线' : '作对称点 A\''}
          </button>
          <button className="lab-btn" onClick={() => setPx(Math.round(optX))}>一键移到最短位置</button>
        </div>
        <div className="lab-readout">
          <div><strong>当前路程 PA + PB：</strong><span style={{ color: isOptimal ? '#059669' : '#e11d48', fontWeight: 700 }}>{(total / 10).toFixed(2)}</span></div>
          <div><strong>理论最短 A&apos;B：</strong><strong style={{ color: '#059669' }}>{(minTotal / 10).toFixed(2)}</strong></div>
          <div style={{ color: '#475569' }}>
            因为 PA = PA&apos;，所以 PA + PB = PA&apos; + PB ≥ A&apos;B；当 <strong>A&apos;、P、B 三点共线</strong>时取等号！
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch14: 乘法公式几何面积证明器 ========== */
export const Ch14Lab: React.FC = () => {
  const [mode, setMode] = useState<'square' | 'diff'>('square');
  const [a, setA] = useState(5);
  const [b, setB] = useState(2);
  const s = 22;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 230">
          {mode === 'square' ? (
            <g transform="translate(115, 22)">
              {/* a^2 */}
              <rect x="0" y="0" width={a * s} height={a * s} fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
              <text x={(a * s) / 2} y={(a * s) / 2 + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill="#1e40af">a² ({a * a})</text>
              {/* ab top-right */}
              <rect x={a * s} y="0" width={b * s} height={a * s} fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x={a * s + (b * s) / 2} y={(a * s) / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#b45309">ab</text>
              {/* ab bottom-left */}
              <rect x="0" y={a * s} width={a * s} height={b * s} fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x={(a * s) / 2} y={a * s + (b * s) / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#b45309">ab</text>
              {/* b^2 */}
              <rect x={a * s} y={a * s} width={b * s} height={b * s} fill="#d1fae5" stroke="#059669" strokeWidth="2" />
              <text x={a * s + (b * s) / 2} y={a * s + (b * s) / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#065f46">b²</text>
              <text x={(a * s) / 2} y="-6" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e40af">a={a}</text>
              <text x={a * s + (b * s) / 2} y="-6" textAnchor="middle" fontSize="12" fontWeight="700" fill="#059669">b={b}</text>
            </g>
          ) : (
            <g transform="translate(30, 32)">
              {/* Left: a^2 - b^2 */}
              <rect x="0" y="0" width={a * s} height={a * s} fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
              <rect x={(a - b) * s} y={(a - b) * s} width={b * s} height={b * s} fill="#fff1f2" stroke="#e11d48" strokeWidth="2" strokeDasharray="4,3" />
              <text x={(a - b) * s + (b * s) / 2} y={(a - b) * s + (b * s) / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#e11d48">-b²</text>
              <text x={(a * s) / 2} y={a * s + 18} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e3a8a">a² - b² = {a * a - b * b}</text>
              {/* Arrow */}
              <text x={a * s + 28} y={(a * s) / 2} fontSize="22" fontWeight="800" fill="#059669">=</text>
              {/* Right: (a+b)(a-b) */}
              <rect x={a * s + 60} y="15" width={(a + b) * s * 0.85} height={(a - b) * s} fill="#d1fae5" stroke="#059669" strokeWidth="2" />
              <text x={a * s + 60 + ((a + b) * s * 0.85) / 2} y={15 + ((a - b) * s) / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#065f46">
                (a+b)(a-b) = {a + b}×{a - b}
              </text>
            </g>
          )}
        </svg>
      </div>
      <div className="lab-controls">
        <div className="lab-btn-row">
          <button className={`lab-btn ${mode === 'square' ? 'active' : ''}`} onClick={() => setMode('square')}>完全平方 (a+b)²</button>
          <button className={`lab-btn ${mode === 'diff' ? 'active' : ''}`} onClick={() => setMode('diff')}>平方差 a²-b²</button>
        </div>
        <div className="control-group">
          <div className="control-label"><span>边长 a</span><span className="control-value">{a}</span></div>
          <input type="range" min="3" max="6" value={a} onChange={(e) => setA(Math.max(+e.target.value, b + 1))} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>边长 b</span><span className="control-value">{b}</span></div>
          <input type="range" min="1" max={a - 1} value={b} onChange={(e) => setB(+e.target.value)} />
        </div>
        <div className="lab-readout">
          {mode === 'square' ? (
            <>
              <div><strong>大正方形总面积：</strong>({a} + {b})² = <strong>{(a + b) ** 2}</strong></div>
              <div><strong>四块之和：</strong>a²({a * a}) + <strong>2ab({2 * a * b})</strong> + b²({b * b}) = {(a + b) ** 2}</div>
              <div style={{ color: '#b45309' }}>两块黄色长方形 ab 清楚说明为何不能丢掉中间项 2ab！</div>
            </>
          ) : (
            <>
              <div><strong>裁剪前面积差：</strong>{a}² - {b}² = {a * a} - {b * b} = <strong>{a * a - b * b}</strong></div>
              <div><strong>拼接成矩形：</strong>({a}+{b})({a}-{b}) = {a + b} × {a - b} = <strong>{(a + b) * (a - b)}</strong></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ========== Ch15: 分式方程“增根”透视仪 ========== */
export const Ch15Lab: React.FC = () => {
  const [m, setM] = useState(2);
  // Equation: x / (x - 2) - m / (x - 2) = 1  ==> x - m = x - 2? Let's use (x - 1)/(x - 2) + 1 = m/(x - 2)
  // Multiply by (x-2): (x - 1) + (x - 2) = m ==> 2x - 3 = m ==> x = (m + 3) / 2
  // When m = 1, x = 2 which makes denominator (x - 2) = 0 -> Extraneous root!
  const root = (m + 3) / 2;
  const isExtraneous = Math.abs(root - 2) < 0.001;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 210">
          {/* Step 1 */}
          <rect x="25" y="16" width="390" height="44" rx="10" fill="#eff6ff" stroke="#bfdbfe" />
          <text x="220" y="43" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1e3a8a">
            分式方程：(x - 1)/(x - 2) + 1 = {m}/(x - 2)　[禁区：x ≠ 2]
          </text>
          {/* Arrow */}
          <text x="220" y="77" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">↓ 两边同乘最简公分母 (x - 2) ↓</text>
          {/* Step 2 */}
          <rect x="45" y="88" width="350" height="40" rx="10" fill="#f8fafc" stroke="#cbd5e1" />
          <text x="220" y="113" textAnchor="middle" fontSize="14" fontWeight="700" fill="#334155">
            整式方程：(x - 1) + (x - 2) = {m}  ⇒  x = {root}
          </text>
          {/* Step 3: Verification */}
          <rect
            x="25"
            y="144"
            width="390"
            height="50"
            rx="10"
            fill={isExtraneous ? '#fff1f2' : '#ecfdf5'}
            stroke={isExtraneous ? '#f43f5e' : '#10b981'}
            strokeWidth="2"
          />
          <text x="220" y="166" textAnchor="middle" fontSize="14" fontWeight="800" fill={isExtraneous ? '#be123c' : '#047857'}>
            {isExtraneous ? '⚠ 警报：x = 2 使分母 (x - 2) = 0！这是增根！' : `✓ 检验通过：x - 2 = ${(root - 2).toFixed(1)} ≠ 0`}
          </text>
          <text x="220" y="185" textAnchor="middle" fontSize="12" fill={isExtraneous ? '#e11d48' : '#059669'}>
            {isExtraneous ? '结论：x = 2 必须舍去，原分式方程无解！' : `结论：x = ${root} 是原分式方程的真正解。`}
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>调节参数 m（调到 m = 1 触发增根！）</span><span className="control-value">m = {m}</span></div>
          <input type="range" min="-3" max="5" step="1" value={m} onChange={(e) => setM(+e.target.value)} />
        </div>
        <div className="lab-btn-row">
          <button className="lab-btn" onClick={() => setM(1)}>一键触发增根 (m = 1)</button>
          <button className="lab-btn" onClick={() => setM(3)}>正常有解 (m = 3)</button>
        </div>
        <div className="lab-readout">
          <strong>为何会产生增根？</strong>
          <div style={{ color: '#475569' }}>
            去分母时两边乘了含未知数的 (x - 2)，相当于偷偷假设了 x ≠ 2；若解出的根恰好等于 2，就把两边乘了 0，所以必须回代分母检验！
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch16: √(a²) = |a| 与 (√a)² = a 动态对比仪 ========== */
export const Ch16Lab: React.FC = () => {
  const [a, setA] = useState(-3);
  const cx = 220;
  const cy = 175;
  const s = 26;
  const sx = (x: number) => cx + x * s;
  const sy = (y: number) => cy - y * s;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 215">
          {/* Axes */}
          <line x1="35" y1={cy} x2="405" y2={cy} stroke="#334155" strokeWidth="2" />
          <line x1={cx} y1="200" x2={cx} y2="18" stroke="#334155" strokeWidth="2" />
          <text x="410" y={cy + 4} fontSize="12" fontWeight="700">a</text>
          <text x={cx + 8} y="24" fontSize="12" fontWeight="700">y</text>
          {/* Curve 1: y = √(a²) = |a| (V-shape across all real a) */}
          <polyline points={`${sx(-5)},${sy(5)} ${sx(0)},${sy(0)} ${sx(5)},${sy(5)}`} fill="none" stroke="#2563eb" strokeWidth="3" />
          {/* Curve 2: y = (√a)² = a (only a >= 0) */}
          <line x1={sx(0)} y1={sy(0)} x2={sx(5)} y2={sy(5)} stroke="#059669" strokeWidth="2.5" strokeDasharray="6,4" />
          {/* Current point */}
          <line x1={sx(a)} y1={cy} x2={sx(a)} y2={sy(Math.abs(a))} stroke="#e11d48" strokeWidth="1.5" strokeDasharray="3,3" />
          <circle cx={sx(a)} cy={sy(Math.abs(a))} r="6.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
          <text x={sx(a) + (a < 0 ? -10 : 10)} y={sy(Math.abs(a)) - 10} textAnchor={a < 0 ? 'end' : 'start'} fontSize="12" fontWeight="800" fill="#1d4ed8">
            √(a²) = {Math.abs(a)}
          </text>
          {a < 0 && (
            <text x="115" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#e11d48">
              左侧 (a &lt; 0)：(√a)² 无意义，但 √(a²) = -a &gt; 0！
            </text>
          )}
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>拖动实数 a（左右跨过 0）</span><span className="control-value">a = {a}</span></div>
          <input type="range" min="-5" max="5" step="0.5" value={a} onChange={(e) => setA(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div><strong>√(a²) = |a| = </strong><span style={{ color: '#1d4ed8', fontWeight: 700 }}>{Math.abs(a)}</span>（定义域：全体实数）</div>
          <div>
            <strong>(√a)² = </strong>
            {a < 0 ? <span style={{ color: '#e11d48', fontWeight: 700 }}>无意义！（被开方数不能小于 0）</span> : <span style={{ color: '#059669', fontWeight: 700 }}>{a}</span>}
          </div>
          <div style={{ color: '#b45309' }}>记忆技巧：根号套平方（先平方后开方）总是非负 |a|！</div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch17: 勾股定理与赵爽弦图动态面积实验室 ========== */
export const Ch17Lab: React.FC = () => {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [view, setView] = useState<'squares' | 'zhaoshuang'>('squares');
  const c = Math.hypot(a, b);
  const s = 16;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 245">
          {view === 'squares' ? (
            <g transform="translate(155, 130)">
              {/* Right triangle vertices: (0,0), (b*s, 0), (0, -a*s) */}
              {/* Square on a (left) */}
              <rect x={-a * s} y={-a * s} width={a * s} height={a * s} fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
              <text x={(-a * s) / 2} y={(-a * s) / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e40af">a²={a * a}</text>
              {/* Square on b (bottom) */}
              <rect x="0" y="0" width={b * s} height={b * s} fill="#d1fae5" stroke="#059669" strokeWidth="2" />
              <text x={(b * s) / 2} y={(b * s) / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#065f46">b²={b * b}</text>
              {/* Square on c (hypotenuse) */}
              <polygon
                points={`0,${-a * s} ${b * s},0 ${b * s + a * s},${-b * s} ${a * s},${-(a + b) * s}`}
                fill="#fef3c7"
                stroke="#d97706"
                strokeWidth="2"
              />
              <text x={(b * s + a * s) / 2} y={(-(a + b) * s) / 2 + 4} textAnchor="middle" fontSize="13" fontWeight="800" fill="#b45309">
                c²={a * a + b * b}
              </text>
              {/* Right triangle */}
              <polygon points={`0,0 ${b * s},0 0,${-a * s}`} fill="#fff" stroke="#0f172a" strokeWidth="2.4" />
              <rect x="0" y="-10" width="10" height="10" fill="none" stroke="#0f172a" strokeWidth="1.5" />
            </g>
          ) : (
            /* Zhao Shuang's Xuan Tu: Outer square side c, 4 congruent right triangles + inner square (b-a)^2 */
            (() => {
              const sc = 22;
              const ox = 155;
              const oy = 32;
              const A = Math.min(a, b) * sc;
              const B = Math.max(a, b) * sc;
              const side = Math.hypot(A, B);
              return (
                <g transform={`translate(${ox}, ${oy})`}>
                  {/* Rotate so outer square is upright (side c = hypot(a,b)) */}
                  <rect x="0" y="0" width={side} height={side} fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
                  {/* Inner square side |b-a| */}
                  <rect
                    x={(side - Math.abs(B - A)) / 2}
                    y={(side - Math.abs(B - A)) / 2}
                    width={Math.abs(B - A)}
                    height={Math.abs(B - A)}
                    fill="#fff"
                    stroke="#7c3aed"
                    strokeWidth="2"
                  />
                  {/* 4 right-triangle hypotenuse chords illustration */}
                  <line x1="0" y1="0" x2={(side + Math.abs(B - A)) / 2} y2={(side - Math.abs(B - A)) / 2} stroke="#2563eb" strokeWidth="2" />
                  <line x1={side} y1="0" x2={(side + Math.abs(B - A)) / 2} y2={(side + Math.abs(B - A)) / 2} stroke="#2563eb" strokeWidth="2" />
                  <line x1={side} y1={side} x2={(side - Math.abs(B - A)) / 2} y2={(side + Math.abs(B - A)) / 2} stroke="#2563eb" strokeWidth="2" />
                  <line x1="0" y1={side} x2={(side - Math.abs(B - A)) / 2} y2={(side - Math.abs(B - A)) / 2} stroke="#2563eb" strokeWidth="2" />
                  <text x={side / 2} y={side / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#6d28d9">(b-a)²</text>
                  <text x={side / 2} y={side + 22} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                    赵爽弦图：c² = 4×(½ab) + (b-a)² = a² + b²
                  </text>
                </g>
              );
            })()
          )}
        </svg>
      </div>
      <div className="lab-controls">
        <div className="lab-btn-row">
          <button className={`lab-btn ${view === 'squares' ? 'active' : ''}`} onClick={() => setView('squares')}>三正方形面积</button>
          <button className={`lab-btn ${view === 'zhaoshuang' ? 'active' : ''}`} onClick={() => setView('zhaoshuang')}>赵爽弦图证明</button>
        </div>
        <div className="control-group">
          <div className="control-label"><span>直角边 a</span><span className="control-value">{a}</span></div>
          <input type="range" min="2" max="5" step="0.5" value={a} onChange={(e) => setA(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>直角边 b</span><span className="control-value">{b}</span></div>
          <input type="range" min="2" max="6" step="0.5" value={b} onChange={(e) => setB(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div><strong>面积验算：</strong>a² + b² = {(a * a).toFixed(2).replace(/\.00$/, '')} + {(b * b).toFixed(2).replace(/\.00$/, '')} = <strong>{(a * a + b * b).toFixed(2).replace(/\.00$/, '')}</strong></div>
          <div><strong>斜边长 c = </strong><strong>{c.toFixed(3).replace(/\.?0+$/, '')}</strong> {Math.abs(c - Math.round(c)) < 0.001 ? '（整数勾股数！）' : ''}</div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch18: 特殊平行四边形演变实验室 ========== */
export const Ch18Lab: React.FC = () => {
  const [angle, setAngle] = useState(65); // 90 -> rectangle
  const [ratio, setRatio] = useState(1.5); // 1 -> rhombus
  const base = 110;
  const side = base * ratio;
  const rad = (angle * Math.PI) / 180;
  const dx = base * Math.cos(rad);
  const dy = base * Math.sin(rad);

  const isRect = angle === 90;
  const isRhombus = Math.abs(ratio - 1) < 0.01;
  const shapeName = isRect && isRhombus ? '正方形' : isRect ? '矩形' : isRhombus ? '菱形' : '一般平行四边形';

  // Vertices centered nicely
  const x0 = 220 - (side + dx) / 2;
  const y0 = 118 + dy / 2;
  const A = { x: x0, y: y0 };
  const B = { x: x0 + side, y: y0 };
  const C = { x: x0 + side + dx, y: y0 - dy };
  const D = { x: x0 + dx, y: y0 - dy };
  const d1 = Math.hypot(C.x - A.x, C.y - A.y);
  const d2 = Math.hypot(D.x - B.x, D.y - B.y);

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 230">
          <polygon
            points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y} ${D.x},${D.y}`}
            fill={isRect && isRhombus ? 'rgba(217,119,6,0.16)' : isRect ? 'rgba(37,99,235,0.14)' : isRhombus ? 'rgba(124,58,237,0.14)' : 'rgba(5,150,105,0.12)'}
            stroke={isRect && isRhombus ? '#d97706' : isRect ? '#2563eb' : isRhombus ? '#7c3aed' : '#059669'}
            strokeWidth="2.8"
          />
          {/* Diagonals */}
          <line x1={A.x} y1={A.y} x2={C.x} y2={C.y} stroke="#e11d48" strokeWidth="1.8" strokeDasharray="5,3" />
          <line x1={B.x} y1={B.y} x2={D.x} y2={D.y} stroke="#0284c7" strokeWidth="1.8" strokeDasharray="5,3" />
          <circle cx={(A.x + C.x) / 2} cy={(A.y + C.y) / 2} r="4" fill="#0f172a" />
          <text x="220" y="26" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
            当前图形：{shapeName}
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="lab-btn-row">
          <button className="lab-btn" onClick={() => { setAngle(65); setRatio(1.5); }}>平行四边形</button>
          <button className="lab-btn" onClick={() => { setAngle(90); setRatio(1.5); }}>矩形</button>
          <button className="lab-btn" onClick={() => { setAngle(65); setRatio(1); }}>菱形</button>
          <button className="lab-btn" onClick={() => { setAngle(90); setRatio(1); }}>正方形</button>
        </div>
        <div className="control-group">
          <div className="control-label"><span>内角 θ（调至 90° 变矩形）</span><span className="control-value">{angle}°</span></div>
          <input type="range" min="45" max="90" step="5" value={angle} onChange={(e) => setAngle(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>邻边比（调至 1.0 变菱形）</span><span className="control-value">{ratio.toFixed(1)} : 1</span></div>
          <input type="range" min="1" max="1.8" step="0.1" value={ratio} onChange={(e) => setRatio(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div><strong>对角线长度：</strong>AC = {(d1 / 10).toFixed(1)}，BD = {(d2 / 10).toFixed(1)} → {isRect ? '相等 ✓' : '不相等'}</div>
          <div><strong>对角线夹角：</strong>{isRhombus ? '互相垂直 (90°) ✓' : '不垂直'}</div>
          <div><strong>公共性质：</strong>对角线始终互相平分！</div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch19: 一次函数 y = kx + b 动态实验室 ========== */
export const Ch19Lab: React.FC = () => {
  const [k, setK] = useState(1.5);
  const [b, setB] = useState(1);
  const cx = 220;
  const cy = 135;
  const s = 24;
  const sx = (x: number) => cx + x * s;
  const sy = (y: number) => cy - y * s;

  const xZero = k !== 0 ? -b / k : null;
  const quadrants: string[] = [];
  if (k > 0) {
    quadrants.push('一', '三');
    if (b > 0) quadrants.push('二');
    if (b < 0) quadrants.push('四');
  } else if (k < 0) {
    quadrants.push('二', '四');
    if (b > 0) quadrants.push('一');
    if (b < 0) quadrants.push('三');
  }

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 270">
          {/* Grid */}
          {Array.from({ length: 15 }, (_, i) => i - 7).map((g) => (
            <line key={`x${g}`} x1={sx(g)} y1="15" x2={sx(g)} y2="255" stroke="#f1f5f9" strokeWidth="1" />
          ))}
          {Array.from({ length: 11 }, (_, i) => i - 5).map((g) => (
            <line key={`y${g}`} x1="35" y1={sy(g)} x2="405" y2={sy(g)} stroke="#f1f5f9" strokeWidth="1" />
          ))}
          {/* Highlight x region where kx + b > 0 */}
          {xZero !== null && (
            <rect
              x={k > 0 ? Math.max(35, sx(xZero)) : 35}
              y={cy - 10}
              width={k > 0 ? Math.max(0, 405 - Math.max(35, sx(xZero))) : Math.max(0, Math.min(405, sx(xZero)) - 35)}
              height="20"
              fill="rgba(5,150,105,0.22)"
            />
          )}
          {/* Axes */}
          <line x1="35" y1={cy} x2="405" y2={cy} stroke="#334155" strokeWidth="2" />
          <line x1={cx} y1="255" x2={cx} y2="15" stroke="#334155" strokeWidth="2" />
          {/* Line y = kx + b */}
          <line x1={sx(-8)} y1={sy(k * -8 + b)} x2={sx(8)} y2={sy(k * 8 + b)} stroke="#2563eb" strokeWidth="3" />
          {/* Intercepts */}
          <circle cx={cx} cy={sy(b)} r="5.5" fill="#e11d48" />
          <text x={cx + 8} y={sy(b) - 6} fontSize="11" fontWeight="700" fill="#e11d48">(0, {b})</text>
          {xZero !== null && Math.abs(xZero) <= 7.5 && (
            <>
              <circle cx={sx(xZero)} cy={cy} r="5.5" fill="#059669" />
              <text x={sx(xZero)} y={cy + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">
                ({xZero.toFixed(1)}, 0)
              </text>
            </>
          )}
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>斜率 k（决定增减性）</span><span className="control-value">k = {k}</span></div>
          <input type="range" min="-3" max="3" step="0.5" value={k} onChange={(e) => setK(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>截距 b（与 y 轴交点，试试 b = 0）</span><span className="control-value">b = {b}</span></div>
          <input type="range" min="-4" max="4" step="0.5" value={b} onChange={(e) => setB(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div><strong>解析式：</strong>y = {k === 0 ? `${b}（注意：k=0 不是一次函数！）` : `${k}x ${b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`}`}</div>
          <div><strong>经过象限：</strong>{k === 0 ? '平行于 x 轴的常函数' : `第 ${quadrants.join('、')} 象限`}</div>
          <div><strong>增减性：</strong>{k > 0 ? 'y 随 x 增大而增大 ↗' : k < 0 ? 'y 随 x 增大而减小 ↘' : '恒定不变'}</div>
          {xZero !== null && (
            <div style={{ color: '#047857' }}>
              <strong>绿色高亮 kx+b &gt; 0 解集：</strong>x {k > 0 ? '>' : '<'} {xZero.toFixed(2)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ========== Ch20: 统计量与方差敏感度实验室 ========== */
export const Ch20Lab: React.FC = () => {
  const [outlier, setOutlier] = useState(84);
  const baseData = [76, 78, 80, 82, outlier];
  const sorted = [...baseData].sort((a, b) => a - b);
  const mean = baseData.reduce((s, v) => s + v, 0) / baseData.length;
  const median = sorted[2];
  const variance = baseData.reduce((s, v) => s + (v - mean) ** 2, 0) / baseData.length;
  const toX = (v: number) => 40 + ((v - 60) / 80) * 360;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 200">
          {/* Axis 60..140 */}
          <line x1="35" y1="135" x2="405" y2="135" stroke="#334155" strokeWidth="2" />
          {[60, 80, 100, 120, 140].map((t) => (
            <g key={t}>
              <line x1={toX(t)} y1="130" x2={toX(t)} y2="140" stroke="#64748b" strokeWidth="1.5" />
              <text x={toX(t)} y="156" textAnchor="middle" fontSize="11" fill="#475569">{t}</text>
            </g>
          ))}
          {/* Mean vertical bar */}
          <line x1={toX(mean)} y1="35" x2={toX(mean)} y2="135" stroke="#e11d48" strokeWidth="2.5" strokeDasharray="5,3" />
          <text x={toX(mean)} y="26" textAnchor="middle" fontSize="12" fontWeight="800" fill="#e11d48">
            平均数 {mean.toFixed(1)}
          </text>
          {/* Median vertical bar */}
          <line x1={toX(median)} y1="58" x2={toX(median)} y2="135" stroke="#059669" strokeWidth="2.5" />
          <text x={toX(median)} y="50" textAnchor="middle" fontSize="12" fontWeight="800" fill="#059669">
            中位数 {median}
          </text>
          {/* Data points */}
          {baseData.map((v, i) => (
            <circle
              key={i}
              cx={toX(v)}
              cy="135"
              r={i === 4 ? 8 : 6}
              fill={i === 4 ? '#f59e0b' : '#2563eb'}
              stroke="#fff"
              strokeWidth="2"
            />
          ))}
          <text x={toX(outlier)} y="182" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b45309">
            可拖动第5个数据({outlier})
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>拖动第 5 个数（试试拉成极端值 135！）</span><span className="control-value">{outlier}</span></div>
          <input type="range" min="65" max="135" step="1" value={outlier} onChange={(e) => setOutlier(+e.target.value)} />
        </div>
        <div className="lab-btn-row">
          <button className="lab-btn" onClick={() => setOutlier(80)}>高度集中 (80)</button>
          <button className="lab-btn" onClick={() => setOutlier(135)}>拉出极端异常值 (135)</button>
        </div>
        <div className="lab-readout">
          <div><strong>排序后数据：</strong>{sorted.join(', ')}</div>
          <div style={{ color: '#e11d48' }}><strong>平均数：</strong>{mean.toFixed(2)}（极易被极端值拉跑！）</div>
          <div style={{ color: '#059669' }}><strong>中位数：</strong>{median}（稳如泰山，几乎不受极端值影响！）</div>
          <div><strong>方差 s²：</strong><strong>{variance.toFixed(2)}</strong>（越大说明波动越剧烈、越不稳定）</div>
        </div>
      </div>
    </div>
  );
};
