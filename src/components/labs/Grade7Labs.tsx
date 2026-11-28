import React, { useState } from 'react';

/* ========== Ch01: 动态数轴与绝对值距离实验室 ========== */
export const Ch01Lab: React.FC = () => {
  const [a, setA] = useState(-3);
  const [b, setB] = useState(2);
  const toX = (v: number) => 220 + v * 30;
  const dist = Math.abs(a - b);

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 190">
          {/* Axis line */}
          <line x1="25" y1="115" x2="415" y2="115" stroke="#334155" strokeWidth="2.2" />
          <polygon points="415,115 405,110 405,120" fill="#334155" />
          {/* Ticks */}
          {Array.from({ length: 13 }, (_, i) => i - 6).map((n) => (
            <g key={n}>
              <line
                x1={toX(n)}
                y1={n === 0 ? 105 : 110}
                x2={toX(n)}
                y2={n === 0 ? 125 : 120}
                stroke={n === 0 ? '#0f172a' : '#64748b'}
                strokeWidth={n === 0 ? 2.5 : 1.4}
              />
              <text
                x={toX(n)}
                y="140"
                textAnchor="middle"
                fontSize="11"
                fontWeight={n === 0 ? 700 : 500}
                fill={n === 0 ? '#0f172a' : '#64748b'}
              >
                {n}
              </text>
            </g>
          ))}
          {/* Distance arc |a| from 0 */}
          {a !== 0 && (
            <path
              d={`M ${toX(0)} 115 Q ${(toX(0) + toX(a)) / 2} 168 ${toX(a)} 115`}
              fill="none"
              stroke="#7c3aed"
              strokeWidth="2"
              strokeDasharray="4,3"
            />
          )}
          <text
            x={(toX(0) + toX(a)) / 2}
            y="174"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#7c3aed"
          >
            |a| = {Math.abs(a).toFixed(1)}
          </text>
          {/* Distance bracket |a - b| */}
          <path
            d={`M ${toX(a)} 102 L ${toX(a)} 62 L ${toX(b)} 62 L ${toX(b)} 102`}
            fill="none"
            stroke="#059669"
            strokeWidth="2.2"
          />
          <rect
            x={(toX(a) + toX(b)) / 2 - 48}
            y="36"
            width="96"
            height="22"
            rx="6"
            fill="#ecfdf5"
            stroke="#6ee7b7"
          />
          <text
            x={(toX(a) + toX(b)) / 2}
            y="51"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#047857"
          >
            |a - b| = {dist.toFixed(1)}
          </text>
          {/* Opposite of a */}
          <circle cx={toX(-a)} cy="115" r="5" fill="#fff" stroke="#2563eb" strokeWidth="2" strokeDasharray="2,2" />
          <text x={toX(-a)} y="98" textAnchor="middle" fontSize="11" fill="#2563eb">
            -a ({(-a).toFixed(1)})
          </text>
          {/* Points a and b */}
          <circle cx={toX(a)} cy="115" r="7" fill="#2563eb" />
          <text x={toX(a)} y="84" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">
            a={a}
          </text>
          <circle cx={toX(b)} cy="115" r="7" fill="#e11d48" />
          <text x={toX(b)} y="84" textAnchor="middle" fontSize="13" fontWeight="700" fill="#be123c">
            b={b}
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label">
            <span>蓝色点 a 的位置</span>
            <span className="control-value">{a}</span>
          </div>
          <input type="range" min="-6" max="6" step="0.5" value={a} onChange={(e) => setA(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label">
            <span>红色点 b 的位置</span>
            <span className="control-value">{b}</span>
          </div>
          <input type="range" min="-6" max="6" step="0.5" value={b} onChange={(e) => setB(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div>
            <strong>大小比较：</strong>
            {a < b ? `${a} < ${b}（右大左小）` : a > b ? `${a} > ${b}（右大左小）` : `${a} = ${b}`}
          </div>
          <div>
            <strong>几何距离：</strong>|a| = {Math.abs(a)}，|a - b| = {dist}
          </div>
          <div style={{ color: '#b45309' }}>
            <strong>观察易错点：</strong>当 a ≤ 0 时（含 0），都有 |a| = -a！当前 a = {a}，|a| = {Math.abs(a)}，-a = {-a}。
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch02: 整式去括号与同类项合并 ========== */
export const Ch02Lab: React.FC = () => {
  const [outerCoeff, setOuterCoeff] = useState(-2);
  const [innerX, setInnerX] = useState(2);
  const [innerC, setInnerC] = useState(-3);
  const [baseX, setBaseX] = useState(5);

  const expandedX = outerCoeff * innerX;
  const expandedC = outerCoeff * innerC;
  const finalX = baseX + expandedX;
  const fmt = (n: number, unit = '') => (n >= 0 ? `+ ${n}${unit}` : `- ${Math.abs(n)}${unit}`);

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 220">
          {/* Original expression */}
          <rect x="20" y="16" width="400" height="44" rx="10" fill="#eff6ff" stroke="#bfdbfe" />
          <text x="220" y="44" textAnchor="middle" fontSize="17" fontWeight="700" fill="#1e3a8a">
            原式：{baseX}x {outerCoeff >= 0 ? `+ ${outerCoeff}` : `- ${Math.abs(outerCoeff)}`}(
            {innerX}x {fmt(innerC)})
          </text>
          {/* Arrows showing distribution */}
          <path d="M 195 62 C 195 82, 165 82, 165 96" fill="none" stroke={outerCoeff < 0 ? '#e11d48' : '#2563eb'} strokeWidth="2" />
          <path d="M 195 62 C 195 82, 295 82, 295 96" fill="none" stroke={outerCoeff < 0 ? '#e11d48' : '#2563eb'} strokeWidth="2" />
          <text x="220" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill={outerCoeff < 0 ? '#e11d48' : '#2563eb'}>
            {outerCoeff < 0 ? '负因数乘遍每一项，括号内全变号！' : '正因数分配乘入，符号不变'}
          </text>
          {/* Expanded terms */}
          <rect x="30" y="100" width="90" height="40" rx="8" fill="#dbeafe" stroke="#60a5fa" />
          <text x="75" y="125" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1d4ed8">
            {baseX}x
          </text>
          <rect x="135" y="100" width="110" height="40" rx="8" fill="#dbeafe" stroke="#60a5fa" />
          <text x="190" y="125" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1d4ed8">
            {fmt(expandedX, 'x')}
          </text>
          <rect x="260" y="100" width="145" height="40" rx="8" fill="#fef3c7" stroke="#fbbf24" />
          <text x="332" y="125" textAnchor="middle" fontSize="15" fontWeight="700" fill="#b45309">
            {fmt(expandedC)}（常数项）
          </text>
          {/* Merge bracket */}
          <path d="M 75 142 L 75 156 L 190 156 L 190 142" fill="none" stroke="#2563eb" strokeWidth="2" />
          <line x1="132" y1="156" x2="132" y2="168" stroke="#2563eb" strokeWidth="2" />
          {/* Final result */}
          <rect x="45" y="170" width="350" height="38" rx="10" fill="#ecfdf5" stroke="#34d399" />
          <text x="220" y="194" textAnchor="middle" fontSize="16" fontWeight="800" fill="#065f46">
            合并同类项 = {finalX === 0 ? '' : `${finalX}x `}{expandedC >= 0 ? (finalX === 0 ? expandedC : `+ ${expandedC}`) : `- ${Math.abs(expandedC)}`}
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label">
            <span>括号外系数（试试调成负数！）</span>
            <span className="control-value">{outerCoeff}</span>
          </div>
          <input type="range" min="-4" max="4" step="1" value={outerCoeff} onChange={(e) => setOuterCoeff(+e.target.value || -1)} />
        </div>
        <div className="control-group">
          <div className="control-label">
            <span>括号内常数项</span>
            <span className="control-value">{innerC}</span>
          </div>
          <input type="range" min="-5" max="5" step="1" value={innerC} onChange={(e) => setInnerC(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label">
            <span>前面同类项系数 ({baseX}x)</span>
            <span className="control-value">{baseX}</span>
          </div>
          <input type="range" min="1" max="8" step="1" value={baseX} onChange={(e) => setBaseX(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div>
            <strong>易错警报：</strong>括号外系数 ({outerCoeff}) × 括号内常数 ({innerC}) = <strong>{expandedC}</strong>
          </div>
          <div style={{ color: '#475569' }}>蓝色块是同类项（都含 x），系数直接相加；黄色块是常数项，不能与 x 项合并。</div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch03: 天平平衡与一元一次方程 ========== */
export const Ch03Lab: React.FC = () => {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);
  const [d, setD] = useState(8);
  const [step, setStep] = useState(0); // 0: 原方程, 1: 移项, 2: 合并, 3: 系数化1

  const coeffX = a - c;
  const constR = d - b;
  const sol = coeffX !== 0 ? (constR / coeffX).toFixed(2).replace(/\.00$/, '') : '无唯一解';

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 220">
          {/* Fulcrum */}
          <polygon points="220,140 198,185 242,185" fill="#475569" />
          <line x1="170" y1="185" x2="270" y2="185" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          {/* Beam */}
          <line x1="60" y1="140" x2="380" y2="140" stroke="#2563eb" strokeWidth="5" strokeLinecap="round" />
          <circle cx="220" cy="140" r="6" fill="#1e3a8a" />
          {/* Left Pan */}
          <rect x="55" y="102" width="130" height="34" rx="8" fill="#dbeafe" stroke="#3b82f6" strokeWidth="2" />
          <text x="120" y="124" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1e3a8a">
            {step === 0 && `${a}x + ${b}`}
            {step === 1 && `${a}x - ${c}x`}
            {step === 2 && `${coeffX}x`}
            {step === 3 && `x`}
          </text>
          {/* Right Pan */}
          <rect x="255" y="102" width="130" height="34" rx="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
          <text x="320" y="124" textAnchor="middle" fontSize="15" fontWeight="700" fill="#92400e">
            {step === 0 && `${c}x + ${d}`}
            {step === 1 && `${d} - ${b}`}
            {step === 2 && `${constR}`}
            {step === 3 && `${sol}`}
          </text>
          {/* Step label */}
          <rect x="65" y="20" width="310" height="50" rx="10" fill="#f8fafc" stroke="#cbd5e1" />
          <text x="220" y="42" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
            {step === 0 && '初始天平平衡：左边 = 右边'}
            {step === 1 && `第 1 步（移项变号）：两边同减 ${c}x 且同减 ${b}`}
            {step === 2 && `第 2 步（合并同类项）：化为 ${coeffX}x = ${constR}`}
            {step === 3 && `第 3 步（系数化为 1）：两边同除以 ${coeffX}`}
          </text>
          <text x="220" y="61" textAnchor="middle" fontSize="12" fill="#059669" fontWeight="600">
            等式两边同步做相同操作，天平始终保持水平！
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="lab-btn-row">
          {['0. 原方程', '1. 移项变号', '2. 合并', '3. 系数化1'].map((lbl, idx) => (
            <button key={idx} className={`lab-btn ${step === idx ? 'active' : ''}`} onClick={() => setStep(idx)}>
              {lbl}
            </button>
          ))}
        </div>
        <div className="control-group">
          <div className="control-label">
            <span>左边系数 a（{a}x + {b}）</span>
            <span className="control-value">a = {a}, b = {b}</span>
          </div>
          <input type="range" min="2" max="7" value={a} onChange={(e) => { setA(+e.target.value); setStep(0); }} />
          <input type="range" min="1" max="9" value={b} onChange={(e) => { setB(+e.target.value); setStep(0); }} />
        </div>
        <div className="control-group">
          <div className="control-label">
            <span>右边系数 c, d（{c}x + {d}）</span>
            <span className="control-value">c = {c}, d = {d}</span>
          </div>
          <input type="range" min="1" max="5" value={c} onChange={(e) => { setC(+e.target.value); setStep(0); }} />
          <input type="range" min="2" max="15" value={d} onChange={(e) => { setD(+e.target.value); setStep(0); }} />
        </div>
        <div className="lab-readout">
          <strong>方程解：</strong>
          {coeffX === 0 ? 'a = c，未知数被消去！' : `x = ${constR} / ${coeffX} = ${sol}`}
        </div>
      </div>
    </div>
  );
};

/* ========== Ch04: 动态角度、余补角与双角平分线 ========== */
export const Ch04Lab: React.FC = () => {
  const [alpha, setAlpha] = useState(55);
  const [showBisectors, setShowBisectors] = useState(true);
  const cx = 220;
  const cy = 180;
  const r = 135;
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const pt = (deg: number, len = r) => ({
    x: cx + len * Math.cos(rad(deg)),
    y: cy - len * Math.sin(rad(deg)),
  });

  const cPt = pt(alpha);
  const mPt = pt(alpha / 2, r * 0.9);
  const nPt = pt(alpha + (180 - alpha) / 2, r * 0.9);

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 215">
          {/* Straight angle base AOB */}
          <line x1={cx - r - 20} y1={cy} x2={cx + r + 20} y2={cy} stroke="#0f172a" strokeWidth="2.5" />
          <text x={cx + r + 25} y={cy + 5} fontSize="13" fontWeight="700">A</text>
          <text x={cx - r - 30} y={cy + 5} fontSize="13" fontWeight="700">B</text>
          <text x={cx} y={cy + 18} textAnchor="middle" fontSize="13" fontWeight="700">O</text>
          {/* 90 degree reference */}
          <line x1={cx} y1={cy} x2={cx} y2={cy - r} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5,4" />
          {/* Angle arcs */}
          <path
            d={`M ${cx + 42} ${cy} A 42 42 0 0 0 ${pt(alpha, 42).x} ${pt(alpha, 42).y} L ${cx} ${cy} Z`}
            fill="rgba(37,99,235,0.18)"
          />
          <path
            d={`M ${pt(alpha, 34).x} ${pt(alpha, 34).y} A 34 34 0 0 0 ${cx - 34} ${cy} L ${cx} ${cy} Z`}
            fill="rgba(225,29,72,0.14)"
          />
          {/* Ray OC */}
          <line x1={cx} y1={cy} x2={cPt.x} y2={cPt.y} stroke="#2563eb" strokeWidth="3" />
          <circle cx={cPt.x} cy={cPt.y} r="5" fill="#2563eb" />
          <text x={cPt.x + 8} y={cPt.y - 6} fontSize="13" fontWeight="700" fill="#1d4ed8">C</text>
          {/* Bisectors OM & ON */}
          {showBisectors && (
            <>
              <line x1={cx} y1={cy} x2={mPt.x} y2={mPt.y} stroke="#059669" strokeWidth="2.2" strokeDasharray="6,3" />
              <text x={mPt.x + 6} y={mPt.y - 4} fontSize="12" fontWeight="700" fill="#059669">M(平分线)</text>
              <line x1={cx} y1={cy} x2={nPt.x} y2={nPt.y} stroke="#059669" strokeWidth="2.2" strokeDasharray="6,3" />
              <text x={nPt.x - 54} y={nPt.y - 6} fontSize="12" fontWeight="700" fill="#059669">N(平分线)</text>
              {/* Right angle arc between OM and ON */}
              <path
                d={`M ${pt(alpha / 2, 65).x} ${pt(alpha / 2, 65).y} A 65 65 0 0 0 ${pt(alpha / 2 + 90, 65).x} ${pt(alpha / 2 + 90, 65).y}`}
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
              />
              <text x={pt(alpha / 2 + 45, 82).x} y={pt(alpha / 2 + 45, 82).y} textAnchor="middle" fontSize="12" fontWeight="800" fill="#059669">
                ∠MON = 90°
              </text>
            </>
          )}
          <circle cx={cx} cy={cy} r="4" fill="#0f172a" />
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label">
            <span>拖动射线 OC 改变 ∠AOC (α)</span>
            <span className="control-value">{alpha}°</span>
          </div>
          <input type="range" min="10" max="170" value={alpha} onChange={(e) => setAlpha(+e.target.value)} />
        </div>
        <div className="lab-btn-row">
          <button className={`lab-btn ${showBisectors ? 'active' : ''}`} onClick={() => setShowBisectors(!showBisectors)}>
            {showBisectors ? '隐藏双角平分线' : '显示双角平分线'}
          </button>
          <button className="lab-btn" onClick={() => setAlpha(30)}>30°</button>
          <button className="lab-btn" onClick={() => setAlpha(60)}>60°</button>
          <button className="lab-btn" onClick={() => setAlpha(120)}>120°</button>
        </div>
        <div className="lab-readout">
          <div><strong>∠AOC = </strong>{alpha}°</div>
          <div><strong>补角 ∠BOC = </strong>{180 - alpha}°（和恒为 180°）</div>
          <div><strong>余角 = </strong>{alpha < 90 ? `${90 - alpha}°` : '无（钝角/直角没有余角）'}</div>
          <div style={{ color: '#047857' }}>
            <strong>神奇结论：</strong>无论 α 怎么变，两邻补角平分线的夹角 ∠MON = α/2 + (180°-α)/2 恒为 <strong>90°</strong>！
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch05: 三线八角与平行线动态演示仪 ========== */
export const Ch05Lab: React.FC = () => {
  const [transAngle, setTransAngle] = useState(65);
  const [tilt, setTilt] = useState(0); // 0 means parallel!
  const [highlight, setHighlight] = useState<'corresponding' | 'alternate' | 'interior'>('corresponding');

  const isParallel = tilt === 0;
  const angle1 = transAngle;
  const angle2 = Math.round(transAngle - tilt);
  const rad = (d: number) => (d * Math.PI) / 180;
  const dx = 110 / Math.tan(rad(transAngle));
  const dyTilt = Math.tan(rad(tilt)) * 180;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 230">
          {/* Upper line a */}
          <line x1="40" y1="75" x2="400" y2="75" stroke="#0f172a" strokeWidth="2.5" />
          <text x="408" y="80" fontSize="14" fontWeight="700">a</text>
          {/* Lower line b (tilted by tilt) */}
          <line x1="40" y1={165 + dyTilt} x2="400" y2={165 - dyTilt} stroke={isParallel ? '#059669' : '#e11d48'} strokeWidth="2.5" />
          <text x="408" y={170 - dyTilt} fontSize="14" fontWeight="700" fill={isParallel ? '#059669' : '#e11d48'}>b</text>
          {/* Transversal c */}
          <line x1={220 + dx} y1="15" x2={220 - dx} y2="220" stroke="#2563eb" strokeWidth="2.4" />
          <text x={225 + dx} y="24" fontSize="14" fontWeight="700" fill="#2563eb">c</text>

          {/* Highlight markers at upper (x1, 75) and lower (x2, 165) */}
          {(() => {
            const x1 = 220 + (115 - 75) / Math.tan(rad(transAngle));
            const x2 = 220 + (115 - 165) / Math.tan(rad(transAngle));
            return (
              <>
                {highlight === 'corresponding' && (
                  <>
                    <circle cx={x1 + 22} cy={75 - 14} r="13" fill="rgba(37,99,235,0.22)" stroke="#2563eb" strokeWidth="2" />
                    <text x={x1 + 22} y={75 - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">∠1</text>
                    <circle cx={x2 + 22} cy={165 - 14} r="13" fill="rgba(37,99,235,0.22)" stroke="#2563eb" strokeWidth="2" />
                    <text x={x2 + 22} y={165 - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">∠2</text>
                  </>
                )}
                {highlight === 'alternate' && (
                  <>
                    <circle cx={x1 - 24} cy={75 + 16} r="13" fill="rgba(124,58,237,0.22)" stroke="#7c3aed" strokeWidth="2" />
                    <text x={x1 - 24} y={75 + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill="#6d28d9">∠3</text>
                    <circle cx={x2 + 24} cy={165 - 16} r="13" fill="rgba(124,58,237,0.22)" stroke="#7c3aed" strokeWidth="2" />
                    <text x={x2 + 24} y={165 - 12} textAnchor="middle" fontSize="11" fontWeight="700" fill="#6d28d9">∠2</text>
                  </>
                )}
                {highlight === 'interior' && (
                  <>
                    <circle cx={x1 + 22} cy={75 + 16} r="13" fill="rgba(217,119,6,0.22)" stroke="#d97706" strokeWidth="2" />
                    <text x={x1 + 22} y={75 + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill="#b45309">∠4</text>
                    <circle cx={x2 + 22} cy={165 - 16} r="13" fill="rgba(217,119,6,0.22)" stroke="#d97706" strokeWidth="2" />
                    <text x={x2 + 22} y={165 - 12} textAnchor="middle" fontSize="11" fontWeight="700" fill="#b45309">∠2</text>
                  </>
                )}
              </>
            );
          })()}
          <rect x="14" y="12" width="150" height="28" rx="7" fill={isParallel ? '#ecfdf5' : '#fff1f2'} stroke={isParallel ? '#6ee7b7' : '#fecdd3'} />
          <text x="89" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill={isParallel ? '#047857' : '#be123c'}>
            {isParallel ? '✓ 两直线严格平行 (a ∥ b)' : '✗ 两直线不平行'}
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="lab-btn-row">
          <button className={`lab-btn ${highlight === 'corresponding' ? 'active' : ''}`} onClick={() => setHighlight('corresponding')}>
            同位角 (F字)
          </button>
          <button className={`lab-btn ${highlight === 'alternate' ? 'active' : ''}`} onClick={() => setHighlight('alternate')}>
            内错角 (Z字)
          </button>
          <button className={`lab-btn ${highlight === 'interior' ? 'active' : ''}`} onClick={() => setHighlight('interior')}>
            同旁内角 (U字)
          </button>
        </div>
        <div className="control-group">
          <div className="control-label">
            <span>截线倾斜角</span>
            <span className="control-value">{transAngle}°</span>
          </div>
          <input type="range" min="40" max="135" value={transAngle} onChange={(e) => setTransAngle(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label">
            <span>直线 b 偏转角（0° 时平行）</span>
            <span className="control-value">{tilt}°</span>
          </div>
          <input type="range" min="-15" max="15" value={tilt} onChange={(e) => setTilt(+e.target.value)} />
        </div>
        <div className="lab-btn-row">
          <button className="lab-btn" onClick={() => setTilt(0)}>一键恢复平行 (a ∥ b)</button>
        </div>
        <div className="lab-readout">
          {highlight === 'corresponding' && (
            <div>同位角：∠1 = {angle1}°，∠2 = {angle2}° → {angle1 === angle2 ? '相等，故 a ∥ b！' : '不相等，故不平行'}</div>
          )}
          {highlight === 'alternate' && (
            <div>内错角：∠3 = {angle1}°，∠2 = {angle2}° → {angle1 === angle2 ? '相等，故 a ∥ b！' : '不相等，故不平行'}</div>
          )}
          {highlight === 'interior' && (
            <div>同旁内角：∠4 = {180 - angle1}°，∠2 = {angle2}°，之和 = {180 - angle1 + angle2}° → {180 - angle1 + angle2 === 180 ? '互补 (180°)，故 a ∥ b！' : '不互补，故不平行'}</div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ========== Ch06: √2 几何构造与平方根辨析仪 ========== */
export const Ch06Lab: React.FC = () => {
  const [val, setVal] = useState(9);
  const [arcProgress, setArcProgress] = useState(100);
  const scale = 95;
  const ox = 85;
  const oy = 170;
  const diag = Math.SQRT2 * scale;
  const angleRad = ((1 - arcProgress / 100) * Math.PI) / 4;
  const px = ox + diag * Math.cos(angleRad);
  const py = oy - diag * Math.sin(angleRad);

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 215">
          {/* Number line */}
          <line x1="35" y1={oy} x2="415" y2={oy} stroke="#334155" strokeWidth="2.2" />
          {[0, 1, 2, 3].map((n) => (
            <g key={n}>
              <line x1={ox + n * scale} y1={oy - 6} x2={ox + n * scale} y2={oy + 6} stroke="#334155" strokeWidth="2" />
              <text x={ox + n * scale} y={oy + 22} textAnchor="middle" fontSize="13" fontWeight="700">{n}</text>
            </g>
          ))}
          {/* Unit square */}
          <rect x={ox} y={oy - scale} width={scale} height={scale} fill="rgba(37,99,235,0.1)" stroke="#2563eb" strokeWidth="2" />
          <text x={ox + scale / 2} y={oy - scale - 8} textAnchor="middle" fontSize="12" fill="#2563eb">边长 = 1</text>
          {/* Diagonal */}
          <line x1={ox} y1={oy} x2={ox + scale} y2={oy - scale} stroke="#7c3aed" strokeWidth="2" strokeDasharray="4,3" />
          {/* Compass arc */}
          <path
            d={`M ${ox + scale} ${oy - scale} A ${diag} ${diag} 0 0 1 ${ox + diag} ${oy}`}
            fill="none"
            stroke="#e11d48"
            strokeWidth="2.2"
            strokeDasharray="5,3"
          />
          {/* Rotating radius */}
          <line x1={ox} y1={oy} x2={px} y2={py} stroke="#e11d48" strokeWidth="2.5" />
          <circle cx={px} cy={py} r="5.5" fill="#e11d48" />
          {/* √2 label */}
          <circle cx={ox + diag} cy={oy} r="5" fill="#059669" />
          <text x={ox + diag + 6} y={oy - 10} fontSize="13" fontWeight="800" fill="#059669">√2 ≈ 1.414</text>
          <text x="220" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="#334155">
            无理数 √2 也能精准对应数轴上的一个确定点！
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label">
            <span>圆规旋转落点动画</span>
            <span className="control-value">{arcProgress}%</span>
          </div>
          <input type="range" min="0" max="100" value={arcProgress} onChange={(e) => setArcProgress(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label">
            <span>平方根/立方根测试数 a</span>
            <span className="control-value">a = {val}</span>
          </div>
          <input type="range" min="-8" max="16" step="1" value={val} onChange={(e) => setVal(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <div>
            <strong>算术平方根 √a：</strong>
            {val < 0 ? <span style={{ color: '#e11d48' }}>不存在（负数不能开平方）</span> : Math.sqrt(val).toFixed(3).replace(/\.?0+$/, '')}
          </div>
          <div>
            <strong>平方根 ±√a：</strong>
            {val < 0 ? <span style={{ color: '#e11d48' }}>不存在</span> : val === 0 ? '0（唯一）' : `±${Math.sqrt(val).toFixed(3).replace(/\.?0+$/, '')}（两个互为相反数）`}
          </div>
          <div>
            <strong>立方根 ∛a：</strong>
            {Math.cbrt(val).toFixed(3).replace(/\.?0+$/, '')}（任意实数都有唯一立方根！）
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========== Ch07: 平面直角坐标系对称与平移实验室 ========== */
export const Ch07Lab: React.FC = () => {
  const [px, setPx] = useState(3);
  const [py, setPy] = useState(2);
  const [symMode, setSymMode] = useState<'none' | 'x' | 'y' | 'o'>('x');
  const cx = 220;
  const cy = 135;
  const s = 22;
  const sx = (x: number) => cx + x * s;
  const sy = (y: number) => cy - y * s;

  const symPt =
    symMode === 'x' ? { x: px, y: -py, label: `关于x轴(${px},${-py})` } :
    symMode === 'y' ? { x: -px, y: py, label: `关于y轴(${-px},${py})` } :
    symMode === 'o' ? { x: -px, y: -py, label: `关于原点(${-px},${-py})` } : null;

  const quadrant =
    px === 0 && py === 0 ? '原点（不属于任何象限）' :
    px === 0 ? 'y 轴上（不属于任何象限）' :
    py === 0 ? 'x 轴上（不属于任何象限）' :
    px > 0 && py > 0 ? '第一象限 (+, +)' :
    px < 0 && py > 0 ? '第二象限 (-, +)' :
    px < 0 && py < 0 ? '第三象限 (-, -)' : '第四象限 (+, -)';

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 270">
          {/* Grid */}
          {Array.from({ length: 15 }, (_, i) => i - 7).map((g) => (
            <line key={`gx${g}`} x1={sx(g)} y1="15" x2={sx(g)} y2="255" stroke="#f1f5f9" strokeWidth="1" />
          ))}
          {Array.from({ length: 11 }, (_, i) => i - 5).map((g) => (
            <line key={`gy${g}`} x1="40" y1={sy(g)} x2="400" y2={sy(g)} stroke="#f1f5f9" strokeWidth="1" />
          ))}
          {/* Axes */}
          <line x1="35" y1={cy} x2="405" y2={cy} stroke="#334155" strokeWidth="2" />
          <line x1={cx} y1="258" x2={cx} y2="12" stroke="#334155" strokeWidth="2" />
          <text x="410" y={cy + 4} fontSize="13" fontWeight="700">x</text>
          <text x={cx + 8} y="18" fontSize="13" fontWeight="700">y</text>
          {/* Quadrant watermarks */}
          <text x="345" y="45" fontSize="12" fill="#94a3b8" fontWeight="700">一 (+,+)</text>
          <text x="65" y="45" fontSize="12" fill="#94a3b8" fontWeight="700">二 (-,+)</text>
          <text x="65" y="235" fontSize="12" fill="#94a3b8" fontWeight="700">三 (-,-)</text>
          <text x="345" y="235" fontSize="12" fill="#94a3b8" fontWeight="700">四 (+,-)</text>
          {/* Distance dashed lines */}
          <line x1={sx(px)} y1={sy(py)} x2={sx(px)} y2={cy} stroke="#e11d48" strokeWidth="2" strokeDasharray="4,3" />
          <line x1={sx(px)} y1={sy(py)} x2={cx} y2={sy(py)} stroke="#059669" strokeWidth="2" strokeDasharray="4,3" />
          <text x={sx(px) + 6} y={(sy(py) + cy) / 2 + 4} fontSize="11" fontWeight="700" fill="#e11d48">
            |y|={Math.abs(py)}
          </text>
          <text x={(sx(px) + cx) / 2} y={sy(py) - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">
            |x|={Math.abs(px)}
          </text>
          {/* Symmetric point */}
          {symPt && (
            <>
              <line x1={sx(px)} y1={sy(py)} x2={sx(symPt.x)} y2={sy(symPt.y)} stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="3,3" />
              <circle cx={sx(symPt.x)} cy={sy(symPt.y)} r="6" fill="#7c3aed" />
              <text x={sx(symPt.x) + 8} y={sy(symPt.y) + 4} fontSize="11" fontWeight="700" fill="#6d28d9">
                P&apos;({symPt.x},{symPt.y})
              </text>
            </>
          )}
          {/* Main point P */}
          <circle cx={sx(px)} cy={sy(py)} r="7" fill="#2563eb" />
          <text x={sx(px) + 9} y={sy(py) - 8} fontSize="13" fontWeight="800" fill="#1d4ed8">
            P({px}, {py})
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>横坐标 x</span><span className="control-value">{px}</span></div>
          <input type="range" min="-6" max="6" step="1" value={px} onChange={(e) => setPx(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>纵坐标 y</span><span className="control-value">{py}</span></div>
          <input type="range" min="-4" max="4" step="1" value={py} onChange={(e) => setPy(+e.target.value)} />
        </div>
        <div className="lab-btn-row">
          <button className={`lab-btn ${symMode === 'x' ? 'active' : ''}`} onClick={() => setSymMode('x')}>关于 x 轴对称</button>
          <button className={`lab-btn ${symMode === 'y' ? 'active' : ''}`} onClick={() => setSymMode('y')}>关于 y 轴对称</button>
          <button className={`lab-btn ${symMode === 'o' ? 'active' : ''}`} onClick={() => setSymMode('o')}>关于原点对称</button>
        </div>
        <div className="lab-readout">
          <div><strong>当前位置：</strong>{quadrant}</div>
          <div style={{ color: '#e11d48' }}><strong>到 x 轴距离：</strong>|y| = {Math.abs(py)}（看竖直红线！）</div>
          <div style={{ color: '#059669' }}><strong>到 y 轴距离：</strong>|x| = {Math.abs(px)}（看水平绿线！）</div>
          {symPt && <div style={{ color: '#6d28d9' }}><strong>对称点：</strong>{symPt.label}</div>}
        </div>
      </div>
    </div>
  );
};

/* ========== Ch08: 二元一次方程组与两直线交点实验室 ========== */
export const Ch08Lab: React.FC = () => {
  const [k1, setK1] = useState(1);
  const [b1, setB1] = useState(1);
  const [k2, setK2] = useState(-1);
  const [b2, setB2] = useState(3);

  const cx = 220;
  const cy = 135;
  const s = 22;
  const sx = (x: number) => cx + x * s;
  const sy = (y: number) => cy - y * s;

  const sameSlope = Math.abs(k1 - k2) < 0.001;
  const sameIntercept = Math.abs(b1 - b2) < 0.001;
  const ix = sameSlope ? null : (b2 - b1) / (k1 - k2);
  const iy = ix !== null ? k1 * ix + b1 : null;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 270">
          <line x1="30" y1={cy} x2="410" y2={cy} stroke="#94a3b8" strokeWidth="1.5" />
          <line x1={cx} y1="255" x2={cx} y2="15" stroke="#94a3b8" strokeWidth="1.5" />
          {/* Line 1 */}
          <line x1={sx(-8)} y1={sy(k1 * -8 + b1)} x2={sx(8)} y2={sy(k1 * 8 + b1)} stroke="#2563eb" strokeWidth="2.8" />
          {/* Line 2 */}
          <line
            x1={sx(-8)}
            y1={sy(k2 * -8 + b2)}
            x2={sx(8)}
            y2={sy(k2 * 8 + b2)}
            stroke="#e11d48"
            strokeWidth="2.8"
            strokeDasharray={sameSlope && sameIntercept ? '8,5' : undefined}
          />
          {ix !== null && iy !== null && (
            <>
              <circle cx={sx(ix)} cy={sy(iy)} r="6.5" fill="#059669" stroke="#fff" strokeWidth="2" />
              <rect x={sx(ix) + 8} y={sy(iy) - 24} width="106" height="22" rx="6" fill="#ecfdf5" stroke="#6ee7b7" />
              <text x={sx(ix) + 61} y={sy(iy) - 9} textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
                交点 ({ix.toFixed(1)}, {iy.toFixed(1)})
              </text>
            </>
          )}
        </svg>
      </div>
      <div className="lab-controls">
        <div className="lab-btn-row">
          <button className="lab-btn" onClick={() => { setK1(1); setB1(1); setK2(-1); setB2(3); }}>唯一解(相交)</button>
          <button className="lab-btn" onClick={() => { setK1(1); setB1(2); setK2(1); setB2(-1); }}>无解(平行)</button>
          <button className="lab-btn" onClick={() => { setK1(1); setB1(1); setK2(1); setB2(1); }}>无数解(重合)</button>
        </div>
        <div className="control-group">
          <div className="control-label"><span>蓝线 y = {k1}x + {b1}</span><span className="control-value">k₁={k1}, b₁={b1}</span></div>
          <input type="range" min="-2" max="2" step="0.5" value={k1} onChange={(e) => setK1(+e.target.value)} />
          <input type="range" min="-3" max="3" step="1" value={b1} onChange={(e) => setB1(+e.target.value)} />
        </div>
        <div className="control-group">
          <div className="control-label"><span>红线 y = {k2}x + {b2}</span><span className="control-value">k₂={k2}, b₂={b2}</span></div>
          <input type="range" min="-2" max="2" step="0.5" value={k2} onChange={(e) => setK2(+e.target.value)} />
          <input type="range" min="-3" max="3" step="1" value={b2} onChange={(e) => setB2(+e.target.value)} />
        </div>
        <div className="lab-readout">
          <strong>方程组解的状态：</strong>
          {sameSlope
            ? sameIntercept
              ? '两直线重合 → 有无数组解！'
              : '两直线平行无交点 → 方程组无解！'
            : `两直线相交于 (${ix!.toFixed(2)}, ${iy!.toFixed(2)}) → 唯一解！`}
        </div>
      </div>
    </div>
  );
};

/* ========== Ch09: 不等式组数轴解集实验室 ========== */
export const Ch09Lab: React.FC = () => {
  const [a, setA] = useState(-2);
  const [b, setB] = useState(3);
  const [dirA, setDirA] = useState<'>' | '>=' | '<' | '<='>('>=');
  const [dirB, setDirB] = useState<'>' | '>=' | '<' | '<='>('<');

  const toX = (v: number) => 220 + v * 30;
  const isRightA = dirA.startsWith('>');
  const isRightB = dirB.startsWith('>');
  const solidA = dirA.includes('=');
  const solidB = dirB.includes('=');

  // Calculate intersection interval
  let lower = -Infinity;
  let lowerInc = false;
  let upper = Infinity;
  let upperInc = false;

  const apply = (val: number, dir: string) => {
    if (dir === '>') {
      if (val > lower || (val === lower && lowerInc)) { lower = val; lowerInc = false; }
    } else if (dir === '>=') {
      if (val > lower) { lower = val; lowerInc = true; }
    } else if (dir === '<') {
      if (val < upper || (val === upper && upperInc)) { upper = val; upperInc = false; }
    } else if (dir === '<=') {
      if (val < upper) { upper = val; upperInc = true; }
    }
  };
  apply(a, dirA);
  apply(b, dirB);

  const hasSol = lower < upper || (lower === upper && lowerInc && upperInc);
  const solText = !hasSol
    ? '无解（公共部分为空集 ∅）'
    : lower === upper
    ? `x = ${lower}（仅唯一一点！）`
    : lower === -Infinity
    ? `x ${upperInc ? '≤' : '<'} ${upper}`
    : upper === Infinity
    ? `x ${lowerInc ? '≥' : '>'} ${lower}`
    : `${lower} ${lowerInc ? '≤' : '<'} x ${upperInc ? '≤' : '<'} ${upper}`;

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 195">
          {/* Overlap highlight */}
          {hasSol && (
            <rect
              x={lower === -Infinity ? 28 : toX(lower)}
              y="72"
              width={(upper === Infinity ? 412 : toX(upper)) - (lower === -Infinity ? 28 : toX(lower))}
              height="68"
              fill="rgba(5,150,105,0.16)"
            />
          )}
          {/* Axis */}
          <line x1="25" y1="140" x2="415" y2="140" stroke="#334155" strokeWidth="2.2" />
          <polygon points="415,140 405,135 405,145" fill="#334155" />
          {Array.from({ length: 13 }, (_, i) => i - 6).map((n) => (
            <g key={n}>
              <line x1={toX(n)} y1="135" x2={toX(n)} y2="145" stroke="#64748b" strokeWidth="1.5" />
              <text x={toX(n)} y="162" textAnchor="middle" fontSize="11" fill="#475569">{n}</text>
            </g>
          ))}
          {/* Inequality A (blue) */}
          <path
            d={`M ${toX(a)} 140 L ${toX(a)} 95 L ${isRightA ? 408 : 30} 95`}
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
          />
          <circle cx={toX(a)} cy="140" r="5.5" fill={solidA ? '#2563eb' : '#fff'} stroke="#2563eb" strokeWidth="2.2" />
          {/* Inequality B (rose) */}
          <path
            d={`M ${toX(b)} 140 L ${toX(b)} 68 L ${isRightB ? 408 : 30} 68`}
            fill="none"
            stroke="#e11d48"
            strokeWidth="2.5"
          />
          <circle cx={toX(b)} cy="140" r="5.5" fill={solidB ? '#e11d48' : '#fff'} stroke="#e11d48" strokeWidth="2.2" />
          <text x="220" y="34" textAnchor="middle" fontSize="14" fontWeight="800" fill={hasSol ? '#047857' : '#e11d48'}>
            公共解集：{solText}
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>条件①（蓝）：x {dirA} {a}</span></div>
          <input type="range" min="-5" max="5" value={a} onChange={(e) => setA(+e.target.value)} />
          <div className="lab-btn-row" style={{ marginTop: 6 }}>
            {(['>', '>=', '<', '<='] as const).map((d) => (
              <button key={d} className={`lab-btn ${dirA === d ? 'active' : ''}`} onClick={() => setDirA(d)}>{d}</button>
            ))}
          </div>
        </div>
        <div className="control-group">
          <div className="control-label"><span>条件②（红）：x {dirB} {b}</span></div>
          <input type="range" min="-5" max="5" value={b} onChange={(e) => setB(+e.target.value)} />
          <div className="lab-btn-row" style={{ marginTop: 6 }}>
            {(['>', '>=', '<', '<='] as const).map((d) => (
              <button key={d} className={`lab-btn ${dirB === d ? 'active' : ''}`} onClick={() => setDirB(d)}>{d}</button>
            ))}
          </div>
        </div>
        <div className="lab-readout">
          <strong>实心 vs 空心：</strong>含等号画实心点，不含画空心圈。试着把 a 和 b 调成相等，验证临界端点能否取等！
        </div>
      </div>
    </div>
  );
};

/* ========== Ch10: 频数分布直方图与扇形圆心角调节器 ========== */
export const Ch10Lab: React.FC = () => {
  const [scores] = useState([62, 65, 68, 71, 73, 75, 76, 78, 79, 81, 82, 84, 85, 86, 88, 91, 93, 95, 96, 98]);
  const [binWidth, setBinWidth] = useState(10);

  const bins: { label: string; count: number }[] = [];
  for (let start = 60; start < 100; start += binWidth) {
    const end = Math.min(100, start + binWidth);
    const count = scores.filter((s) => (end === 100 ? s >= start && s <= end : s >= start && s < end)).length;
    bins.push({ label: `${start}-${end}`, count });
  }
  const maxC = Math.max(...bins.map((b) => b.count), 1);
  const colors = ['#3b82f6', '#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f97316'];

  // Pie slices
  let cumAngle = 0;
  const pieSlices = bins.map((b, i) => {
    const pct = b.count / scores.length;
    const sweep = pct * 360;
    const startRad = ((cumAngle - 90) * Math.PI) / 180;
    const endRad = ((cumAngle + sweep - 90) * Math.PI) / 180;
    cumAngle += sweep;
    const cx = 360;
    const cy = 115;
    const r = 62;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    const largeArc = sweep > 180 ? 1 : 0;
    return {
      d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`,
      color: colors[i % colors.length],
      deg: Math.round(sweep),
      pct: Math.round(pct * 100),
      label: b.label,
      count: b.count,
    };
  });

  return (
    <div className="lab-grid">
      <div className="lab-svg-wrap">
        <svg viewBox="0 0 440 210">
          {/* Histogram axes */}
          <line x1="35" y1="175" x2="275" y2="175" stroke="#334155" strokeWidth="2" />
          <line x1="35" y1="175" x2="35" y2="25" stroke="#334155" strokeWidth="2" />
          <text x="155" y="198" textAnchor="middle" fontSize="11" fill="#64748b">成绩分组（组距 = {binWidth}）</text>
          {bins.map((b, i) => {
            const bw = 220 / bins.length;
            const bh = (b.count / maxC) * 125;
            const x = 42 + i * bw;
            return (
              <g key={b.label}>
                <rect x={x + 2} y={175 - bh} width={bw - 4} height={bh} rx="3" fill={colors[i % colors.length]} opacity="0.85" />
                <text x={x + bw / 2} y={170 - bh} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                  {b.count}
                </text>
                <text x={x + bw / 2} y="187" textAnchor="middle" fontSize="9" fill="#475569">
                  {b.label}
                </text>
              </g>
            );
          })}
          {/* Pie chart */}
          {pieSlices.map((s) => (
            <path key={s.label} d={s.d} fill={s.color} stroke="#fff" strokeWidth="1.5" />
          ))}
          <text x="360" y="195" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
            扇形图（总容量 n = {scores.length}）
          </text>
        </svg>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <div className="control-label"><span>切换分组组距</span><span className="control-value">{binWidth} 分</span></div>
          <div className="lab-btn-row">
            {[5, 10, 20].map((w) => (
              <button key={w} className={`lab-btn ${binWidth === w ? 'active' : ''}`} onClick={() => setBinWidth(w)}>
                组距 {w}（{Math.ceil(40 / w)} 组）
              </button>
            ))}
          </div>
        </div>
        <div className="lab-readout">
          <strong>各组圆心角 (360° × 频率)：</strong>
          {pieSlices.map((s) => (
            <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span>
                <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: s.color, marginRight: 6 }} />
                {s.label} 分（{s.count}人）
              </span>
              <span>{s.pct}% → <strong>{s.deg}°</strong></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
