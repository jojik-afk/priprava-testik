// @title Geometrická optika — kompletní příprava na hodinovou práci
// @subject Physics
// @topic Šíření světla · Rychlost světla · Index lomu · Zákon odrazu · Snellův zákon · Zobrazovací rovnice · Příčné zvětšení · Zrcadla · Čočky · Optické přístroje
// @template study-app

import { useState, useCallback, useMemo, useEffect } from 'react';

/* ═══════════════════════════════════════════════════════════════════
   KONSTANTY A POMOCNÉ FUNKCE
   ═══════════════════════════════════════════════════════════════════ */
const CY = '#5ac8fa', YL = '#ffd166', PK = '#ff7eb6', GR = '#7ee787', OK = '#4ade80', BAD = '#f87171';
const DEG = Math.PI / 180;
const fN = n => n.toFixed(2).replace('.', ',');

function fmt(x, d = 2) {
  if (x === Infinity || x === -Infinity) return '∞';
  if (!isFinite(x)) return '—';
  let s = x.toFixed(d);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  if (s === '-0') s = '0';
  return s.replace('.', ',').replace('-', '−');
}
function parseNum(s) {
  if (s == null) return NaN;
  let t = String(s).trim().replace(/\s/g, '').replace(/−/g, '-').replace(',', '.');
  if (!t) return NaN;
  const fr = t.match(/^([-+]?\d*\.?\d+)\/([-+]?\d*\.?\d+)$/);
  if (fr) return parseFloat(fr[1]) / parseFloat(fr[2]);
  const m = t.match(/^([-+]?\d*\.?\d+)(?:(?:[eE]|[x×*·]10\^?)([-+]?\d+))?$/);
  if (!m) return NaN;
  return parseFloat(m[1]) * (m[2] ? Math.pow(10, parseInt(m[2], 10)) : 1);
}
function close(v, ans, absMode) {
  if (!isFinite(v)) return false;
  const a = absMode ? Math.abs(v) : v, b = absMode ? Math.abs(ans) : ans;
  return Math.abs(a - b) <= Math.max(0.06, Math.abs(b) * 0.02);
}
function imaging(a, f) {
  if (Math.abs(a - f) < 1e-9) return { ap: Infinity, Z: Infinity };
  const ap = (a * f) / (a - f);
  return { ap, Z: -ap / a };
}
function describe(ap, Z) {
  if (!isFinite(ap)) return ['obraz v nekonečnu (nevznikne)'];
  const size = Math.abs(Math.abs(Z) - 1) < 0.005 ? 'stejně velký' : Math.abs(Z) > 1 ? 'zvětšený' : 'zmenšený';
  return [ap > 0 ? 'skutečný' : 'zdánlivý', Z < 0 ? 'převrácený' : 'přímý', size];
}

/* drobné sazební komponenty */
const Fr = ({ n, d }) => <span className="fr"><span>{n}</span><span>{d}</span></span>;
function Q({ s, v, u }) {
  return <span className="qty"><span className="qs">{s}</span>{v != null && <> = <span className="qv">{v}</span></>}{u && <span className="qu"> {u}</span>}</span>;
}
const F = ({ children, sm }) => <div className={'formula' + (sm ? ' sm' : '')}>{children}</div>;
const Warn = ({ children }) => <div className="warn">⚠️ {children}</div>;
const Note = ({ children }) => <div className="note">{children}</div>;

function Reveal({ label = '🔍 Kontrolní otázka', q, children }) {
  const [o, setO] = useState(false);
  return (
    <div className="reveal">
      <div className="revQ"><span className="mono cy small">{label}</span><div>{q}</div></div>
      <button className="btn btnS" onClick={() => setO(!o)}>{o ? 'Skrýt odpověď' : 'Ukázat odpověď'}</button>
      {o && <div className="revA">{children}</div>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SIMULÁTOR ZOBRAZENÍ — zrcadla a čočky
   ═══════════════════════════════════════════════════════════════════ */
const ELEMS = {
  dute: { name: 'Duté zrcadlo', short: 'duté', mirror: true, sign: 1, icon: '🥄' },
  vypukle: { name: 'Vypuklé zrcadlo', short: 'vypuklé', mirror: true, sign: -1, icon: '🚗' },
  spojka: { name: 'Spojka', short: 'spojka', mirror: false, sign: 1, icon: '🔍' },
  rozptylka: { name: 'Rozptylka', short: 'rozptylka', mirror: false, sign: -1, icon: '👓' },
};

function RaySim({ allowed = ['dute', 'vypukle', 'spojka', 'rozptylka'], init }) {
  const [el, setEl] = useState(init || allowed[0]);
  const [a, setA] = useState(30);
  const [fAbs, setFAbs] = useState(20);
  const [y, setY] = useState(3);
  const E = ELEMS[el];
  const f = E.sign * fAbs;
  const { ap, Z } = imaging(a, f);
  const inf = !isFinite(ap);

  const W = 800, H = 380, AY = 190;
  const X0 = E.mirror ? 560 : 400;
  const base = Math.max(a, 2 * fAbs);
  const capI = inf ? 0 : Math.min(Math.abs(ap), 2.6 * base);
  let needL, needR;
  if (E.mirror) {
    needL = Math.max(a, f > 0 ? 2 * fAbs : 0, !inf && ap > 0 ? capI : 0) * 1.06;
    needR = Math.max(f < 0 ? 2 * fAbs : 0, !inf && ap < 0 ? capI : 0, 1) * 1.06;
  } else {
    needL = Math.max(a, 2 * fAbs, !inf && ap < 0 ? capI : 0) * 1.06;
    needR = Math.max(2 * fAbs, !inf && ap > 0 ? capI : 0) * 1.06;
  }
  const s = Math.min((X0 - 24) / needL, (W - X0 - 24) / needR);
  const hObj = inf ? 70 : Math.max(24, Math.min(70, 140 / Math.max(1, Math.abs(Z))));
  const X = x => X0 + s * x;
  const Y = yy => AY - hObj * yy;

  const Ix = inf ? 0 : (E.mirror ? -ap : ap);
  const P = [-a, 1];
  const farX = E.mirror ? -X0 / s - 5 : (W - X0) / s + 5;

  const rays = [];
  const mk = (h, color, special) => {
    if (!isFinite(h) || Math.abs(h) > 60) return;
    let dx, dy;
    if (inf) { dx = E.mirror ? -a : a; dy = -1; }
    else { const sg = Math.sign(ap); dx = sg * (Ix - 0); dy = sg * (Z - h); }
    const t = (farX - 0) / dx;
    const out = [farX, h + dy * t];
    const helpers = [];
    if (special) {
      const [qx, qy] = special;
      const tt = (qx - P[0]) / (0 - P[0]);
      if (tt < 0) helpers.push([[qx, qy], P]);
      else if (tt > 1) helpers.push([[0, h], [qx, qy]]);
    }
    if (!inf && ap < 0) helpers.push([[0, h], [Ix, Z]]);
    rays.push({ h, color, out, helpers });
  };
  mk(1, CY, null);
  if (Math.abs(a - f) > 1e-9) mk(f / (f - a), YL, [-f, 0]);
  if (E.mirror) {
    if (Math.abs(a - 2 * f) > 1e-9) mk((2 * f) / (2 * f - a), PK, [-2 * f, 0]);
    else mk(0, PK, null);
  } else mk(0, PK, null);

  const marks = [];
  if (E.mirror) {
    marks.push(['F', -f], ['C', -2 * f]);
  } else {
    marks.push(['F', -f], ["F′", f], ['2F', -2 * f], ["2F′", 2 * f]);
  }
  const desc = describe(ap, Z);
  const yp = inf ? Infinity : Z * y;
  const imgVis = !inf && Math.abs(X(Ix) - X0) < 900;

  const dimA = (x1, x2, yy, label, col) => {
    const xa = Math.max(4, Math.min(W - 4, X(x1))), xb = Math.max(4, Math.min(W - 4, X(x2)));
    const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
    return (
      <g className="dim">
        <line x1={lo} y1={yy} x2={hi} y2={yy} stroke={col} strokeWidth="1" markerStart="url(#arS)" markerEnd="url(#arE)" />
        <line x1={xa} y1={yy - 6} x2={xa} y2={yy + 6} stroke={col} /><line x1={xb} y1={yy - 6} x2={xb} y2={yy + 6} stroke={col} />
        <text x={(lo + hi) / 2} y={yy - 6} textAnchor="middle" className="svgMono" fill={col}>{label}</text>
      </g>
    );
  };

  return (
    <div className="box tk sim">
      <div className="simHead">
        <div className="mono label" style={{ margin: 0 }}>SIMULÁTOR ZOBRAZENÍ · {E.name.toUpperCase()}</div>
        <div className="seg segSm">
          {allowed.map(k => <button key={k} className={'segB' + (el === k ? ' on' : '')} onClick={() => setEl(k)}>{ELEMS[k].icon} {ELEMS[k].name}</button>)}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="simSvg" key={el}>
        <defs>
          <marker id="arE" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="currentColor" /></marker>
          <marker id="arS" markerWidth="8" markerHeight="8" refX="1" refY="4" orient="auto"><path d="M7,1 L0,4 L7,7" fill="none" stroke="currentColor" /></marker>
          <marker id="rayA" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="M1,2 L6,5 L1,8" fill="none" stroke="#e3eef8" strokeWidth="1.2" /></marker>
          <clipPath id="clipSim"><rect x="0" y="0" width={W} height={H} /></clipPath>
        </defs>
        <g clipPath="url(#clipSim)">
          <line x1="0" y1={AY} x2={W} y2={AY} stroke="#2f6f9f" strokeDasharray="10 4 2 4" />
          {/* prvek */}
          {E.mirror ? (
            <g>
              <path d={E.sign > 0 ? `M${X0 - 14} ${AY - 160} Q${X0 + 14} ${AY} ${X0 - 14} ${AY + 160}` : `M${X0 + 14} ${AY - 160} Q${X0 - 14} ${AY} ${X0 + 14} ${AY + 160}`} fill="none" stroke="#e3eef8" strokeWidth="3" />
              {Array.from({ length: 16 }).map((_, i) => {
                const yy = AY - 150 + i * 20;
                const t = (yy - AY + 160) / 320, bulge = 56 * t * (1 - t);
                const xm = E.sign > 0 ? X0 - 14 + bulge : X0 + 14 - bulge;
                return <line key={i} x1={xm + 2} y1={yy} x2={xm + 12} y2={yy - 9} stroke="#2f6f9f" />;
              })}
              <text x={X0 + 6} y={AY + 16} className="svgMono" fill="#9fb6cc">V</text>
            </g>
          ) : (
            <g>
              <line x1={X0} y1={AY - 160} x2={X0} y2={AY + 160} stroke="#e3eef8" strokeWidth="2.5" />
              {E.sign > 0 ? (
                <>
                  <path d={`M${X0 - 9} ${AY - 148} L${X0} ${AY - 162} L${X0 + 9} ${AY - 148}`} fill="none" stroke="#e3eef8" strokeWidth="2.5" />
                  <path d={`M${X0 - 9} ${AY + 148} L${X0} ${AY + 162} L${X0 + 9} ${AY + 148}`} fill="none" stroke="#e3eef8" strokeWidth="2.5" />
                </>
              ) : (
                <>
                  <path d={`M${X0 - 9} ${AY - 170} L${X0} ${AY - 158} L${X0 + 9} ${AY - 170}`} fill="none" stroke="#e3eef8" strokeWidth="2.5" />
                  <path d={`M${X0 - 9} ${AY + 170} L${X0} ${AY + 158} L${X0 + 9} ${AY + 170}`} fill="none" stroke="#e3eef8" strokeWidth="2.5" />
                </>
              )}
              <text x={X0 + 6} y={AY + 16} className="svgMono" fill="#9fb6cc">O</text>
            </g>
          )}
          {/* význačné body */}
          {marks.map(([l, x]) => (
            <g key={l}>
              <circle cx={X(x)} cy={AY} r="3.5" fill="#0d1b2a" stroke={l.startsWith('C') || l.startsWith('2') ? '#9fb6cc' : YL} strokeWidth="1.5" />
              <text x={X(x)} y={AY + 18} textAnchor="middle" className="svgMono" fill={l.startsWith('C') || l.startsWith('2') ? '#9fb6cc' : YL}>{l}</text>
            </g>
          ))}
          {/* paprsky */}
          {rays.map((r, i) => (
            <g key={i}>
              {r.helpers.map(([p1, p2], k) => <line key={k} x1={X(p1[0])} y1={Y(p1[1])} x2={X(p2[0])} y2={Y(p2[1])} stroke={r.color} strokeOpacity=".55" strokeDasharray="5 5" strokeWidth="1.3" />)}
              <line x1={X(P[0])} y1={Y(P[1])} x2={X0} y2={Y(r.h)} stroke={r.color} strokeWidth="1.8" markerEnd="url(#rayA)" className="ray" />
              <line x1={X0} y1={Y(r.h)} x2={X(r.out[0])} y2={Y(r.out[1])} stroke={r.color} strokeWidth="1.8" className="ray ray2" />
            </g>
          ))}
          {/* předmět */}
          <line x1={X(-a)} y1={AY} x2={X(-a)} y2={Y(1)} stroke="#fff" strokeWidth="3.5" />
          <path d={`M${X(-a) - 7} ${Y(1) + 10} L${X(-a)} ${Y(1)} L${X(-a) + 7} ${Y(1) + 10}`} fill="none" stroke="#fff" strokeWidth="3" />
          <text x={X(-a) - 8} y={Y(1) - 6} textAnchor="end" className="svgMono" fill="#fff">y</text>
          {/* obraz */}
          {imgVis && (
            <g className="fadeIn">
              <line x1={X(Ix)} y1={AY} x2={X(Ix)} y2={Y(Z)} stroke={GR} strokeWidth="3.5" strokeDasharray={ap < 0 ? '6 4' : 'none'} />
              <path d={Z > 0 ? `M${X(Ix) - 7} ${Y(Z) + 10} L${X(Ix)} ${Y(Z)} L${X(Ix) + 7} ${Y(Z) + 10}` : `M${X(Ix) - 7} ${Y(Z) - 10} L${X(Ix)} ${Y(Z)} L${X(Ix) + 7} ${Y(Z) - 10}`} fill="none" stroke={GR} strokeWidth="3" />
              <text x={X(Ix) + 8} y={Z > 0 ? Y(Z) - 6 : Y(Z) + 16} className="svgMono" fill={GR}>y′</text>
            </g>
          )}
          {/* kóty */}
          {dimA(-a, 0, H - 40, `a = ${fmt(a, 1)} cm`, '#e3eef8')}
          {!inf && imgVis && dimA(Ix, 0, H - 14, `a′ = ${fmt(ap, 1)} cm`, GR)}
        </g>
      </svg>
      <div className="sliders">
        <label className="sl"><span className="mono"><span className="cy">a</span> = <span className="yl">{a}</span> cm</span>
          <input type="range" min="2" max="100" value={a} onChange={e => setA(+e.target.value)} /></label>
        <label className="sl"><span className="mono"><span className="cy">|f|</span> = <span className="yl">{fAbs}</span> cm {E.mirror && <span className="dim">(r = {2 * fAbs} cm)</span>}</span>
          <input type="range" min="5" max="40" value={fAbs} onChange={e => setFAbs(+e.target.value)} /></label>
        <label className="sl"><span className="mono"><span className="cy">y</span> = <span className="yl">{y}</span> cm</span>
          <input type="range" min="1" max="6" value={y} onChange={e => setY(+e.target.value)} /></label>
      </div>
      <div className="readout2">
        <Q s="f" v={fmt(f, 1)} u="cm" />
        {!E.mirror && <Q s="φ" v={fmt(100 / f, 2)} u="D" />}
        <Q s="a′" v={fmt(ap, 2)} u="cm" />
        <Q s="Z" v={fmt(Z, 3)} />
        <Q s="y′" v={fmt(yp, 2)} u="cm" />
      </div>
      <div className="calcLine mono">
        <Fr n="1" d="a′" /> = <Fr n="1" d="f" /> − <Fr n="1" d="a" /> = <Fr n="1" d={fmt(f, 1)} /> − <Fr n="1" d={fmt(a, 1)} />
        &nbsp;⇒&nbsp; <span className="yl">a′ = {fmt(ap, 2)} cm</span>
        &nbsp;&nbsp;|&nbsp;&nbsp; Z = −<Fr n="a′" d="a" /> = <span className="yl">{fmt(Z, 3)}</span>
      </div>
      <div className="chips" style={{ marginTop: 10 }}>
        {desc.map((d, i) => <span key={i} className="chip chipImg">{d}</span>)}
        {inf && <span className="chip">předmět je přesně v ohnisku → paprsky jdou rovnoběžně</span>}
      </div>
      <div className="small dim" style={{ marginTop: 10 }}>
        <span style={{ color: CY }}>━ rovnoběžný s osou</span> &nbsp; <span style={{ color: YL }}>━ ohniskový</span> &nbsp; <span style={{ color: PK }}>━ {E.mirror ? 'středem křivosti C' : 'optickým středem O'}</span> &nbsp; <span>╍ prodloužení (zdánlivé)</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SIMULÁTOR LOMU — Snellův zákon, totální odraz
   ═══════════════════════════════════════════════════════════════════ */
const MEDIA = [['vakuum / vzduch', 1.0], ['voda', 1.33], ['ethanol', 1.36], ['glycerol', 1.47], ['sklo', 1.5], ['korunové sklo', 1.52], ['sirouhlík', 1.63], ['diamant', 2.42]];

function SnellSim() {
  const [i1, setI1] = useState(0), [i2, setI2] = useState(4), [al, setAl] = useState(40);
  const n1 = MEDIA[i1][1], n2 = MEDIA[i2][1];
  const sb = (n1 * Math.sin(al * DEG)) / n2;
  const tir = sb > 1;
  const be = tir ? NaN : Math.asin(sb) / DEG;
  const crit = n1 > n2 ? Math.asin(n2 / n1) / DEG : null;
  const cx = 300, cy = 200, R = 170;
  const pt = (ang, up, sideLeft, r = R) => [cx + (sideLeft ? -1 : 1) * r * Math.sin(ang * DEG), cy + (up ? -1 : 1) * r * Math.cos(ang * DEG)];
  const pin = pt(al, true, true), pre = pt(al, true, false), pout = tir ? null : pt(be, false, false);
  const arc = (ang, up, left, r, sweep) => { const [x, yy] = pt(ang, up, left, r); return `M${cx} ${cy + (up ? -r : r)} A${r} ${r} 0 0 ${sweep} ${x} ${yy}`; };
  const shade1 = Math.min(0.28, (n1 - 1) * 0.35 + 0.02), shade2 = Math.min(0.28, (n2 - 1) * 0.35 + 0.02);
  return (
    <div className="box tk sim">
      <div className="mono label">SIMULÁTOR LOMU · n₁ · sin α = n₂ · sin β</div>
      <div className="snellGrid">
        <svg viewBox="0 0 600 400" className="simSvg" style={{ maxWidth: 560 }}>
          <rect x="0" y="0" width="600" height="200" fill={`rgba(90,200,250,${shade1})`} />
          <rect x="0" y="200" width="600" height="200" fill={`rgba(90,200,250,${shade2})`} />
          <line x1="0" y1={cy} x2="600" y2={cy} stroke="#e3eef8" strokeWidth="1.5" />
          <line x1={cx} y1="10" x2={cx} y2="390" stroke="#9fb6cc" strokeDasharray="6 5" />
          <text x="12" y="24" className="svgMono" fill="#e3eef8">n₁ = {fN(n1)} · {MEDIA[i1][0]}</text>
          <text x="12" y="386" className="svgMono" fill="#e3eef8">n₂ = {fN(n2)} · {MEDIA[i2][0]}</text>
          <text x={cx + 6} y="22" className="svgMono" fill="#9fb6cc">kolmice</text>
          <line x1={pin[0]} y1={pin[1]} x2={cx} y2={cy} stroke={CY} strokeWidth="2.5" />
          <line x1={cx} y1={cy} x2={pre[0]} y2={pre[1]} stroke={CY} strokeWidth={tir ? 2.5 : 1.2} strokeOpacity={tir ? 1 : 0.35} />
          {pout && <line x1={cx} y1={cy} x2={pout[0]} y2={pout[1]} stroke={YL} strokeWidth="2.5" />}
          <path d={arc(al, true, true, 50, 0)} fill="none" stroke={CY} />
          <text x={pt(al / 2, true, true, 66)[0]} y={pt(al / 2, true, true, 66)[1] + 4} textAnchor="middle" className="svgMono" fill={CY}>α</text>
          {tir && <><path d={arc(al, true, false, 50, 1)} fill="none" stroke={CY} /><text x={pt(al / 2, true, false, 66)[0]} y={pt(al / 2, true, false, 66)[1] + 4} textAnchor="middle" className="svgMono" fill={CY}>α′</text></>}
          {pout && <><path d={arc(be, false, false, 50, 0)} fill="none" stroke={YL} /><text x={pt(be / 2, false, false, 68)[0]} y={pt(be / 2, false, false, 68)[1] + 4} textAnchor="middle" className="svgMono" fill={YL}>β</text></>}
          {tir && <text x="420" y="300" textAnchor="middle" className="svgMono" fill={BAD} style={{ fontSize: 17 }}>ÚPLNÝ ODRAZ</text>}
        </svg>
        <div>
          <div className="small dim mono">PROSTŘEDÍ 1 (odkud světlo jde)</div>
          <div className="mediaBtns">{MEDIA.map((m, i) => <button key={i} className={'mb' + (i === i1 ? ' on' : '')} onClick={() => setI1(i)}>{m[0]} <span className="mono">{fN(m[1])}</span></button>)}</div>
          <div className="small dim mono" style={{ marginTop: 10 }}>PROSTŘEDÍ 2 (kam světlo jde)</div>
          <div className="mediaBtns">{MEDIA.map((m, i) => <button key={i} className={'mb' + (i === i2 ? ' on' : '')} onClick={() => setI2(i)}>{m[0]} <span className="mono">{fN(m[1])}</span></button>)}</div>
          <label className="sl" style={{ marginTop: 12 }}><span className="mono"><span className="cy">α</span> = <span className="yl">{al}°</span></span>
            <input type="range" min="0" max="89" value={al} onChange={e => setAl(+e.target.value)} /></label>
        </div>
      </div>
      <div className="readout2">
        <Q s="α" v={al + '°'} />
        <Q s="sin β" v={fmt(sb, 4)} />
        <Q s="β" v={tir ? '—' : fmt(be, 1) + '°'} />
        <Q s="δ = |α − β|" v={tir ? '—' : fmt(Math.abs(al - be), 1) + '°'} />
        <Q s="αₘ" v={crit ? fmt(crit, 1) + '°' : 'neexistuje'} />
        <Q s="v₂" v={fmt(3 / n2, 3) + '·10⁸'} u="m/s" />
      </div>
      <div className="small" style={{ marginTop: 8 }}>
        {n1 < n2 && <>Řidší → hustší: lom <b>ke kolmici</b> (β &lt; α). Úplný odraz tu nastat nemůže.</>}
        {n1 > n2 && !tir && <>Hustší → řidší: lom <b>od kolmice</b> (β &gt; α). Zvyš α nad mezní úhel {fmt(crit, 1)}° a uvidíš úplný odraz.</>}
        {tir && <>α &gt; αₘ = {fmt(crit, 1)}°: sin β by vyšel větší než 1, lom nenastane, <b>všechno světlo se odrazí</b>.</>}
        {n1 === n2 && <>Stejný index lomu: paprsek jde rovně, rozhraní „není vidět“.</>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   STATICKÉ DIAGRAMY
   ═══════════════════════════════════════════════════════════════════ */
function ReflectFig() {
  return (
    <svg viewBox="0 0 420 210" className="fig">
      <line x1="20" y1="170" x2="400" y2="170" stroke="#e3eef8" strokeWidth="3" />
      {Array.from({ length: 19 }).map((_, i) => <line key={i} x1={28 + i * 20} y1="172" x2={18 + i * 20} y2="186" stroke="#2f6f9f" />)}
      <line x1="210" y1="20" x2="210" y2="170" stroke="#9fb6cc" strokeDasharray="6 5" />
      <line x1="90" y1="50" x2="210" y2="170" stroke={CY} strokeWidth="2.2" className="ray" />
      <line x1="210" y1="170" x2="330" y2="50" stroke={YL} strokeWidth="2.2" className="ray ray2" />
      <path d="M210 115 A55 55 0 0 0 171 131" fill="none" stroke={CY} /><path d="M210 115 A55 55 0 0 1 249 131" fill="none" stroke={YL} />
      <text x="186" y="108" className="svgMono" fill={CY}>α</text><text x="222" y="108" className="svgMono" fill={YL}>α′</text>
      <text x="84" y="44" className="svgMono" fill={CY}>dopadající</text><text x="290" y="44" className="svgMono" fill={YL}>odražený</text>
      <text x="216" y="32" className="svgMono" fill="#9fb6cc">kolmice dopadu</text>
      <text x="330" y="162" className="svgMono" fill="#9fb6cc">rozhraní</text>
    </svg>
  );
}
function MirrorGeomFig() {
  return (
    <svg viewBox="0 0 460 230" className="fig">
      <path d="M392 30 Q420 115 392 200" fill="none" stroke="#e3eef8" strokeWidth="3" />
      <line x1="20" y1="115" x2="440" y2="115" stroke="#2f6f9f" strokeDasharray="10 4 2 4" />
      {[['C (S)', 106, '#9fb6cc'], ['F', 256, YL], ['V', 406, '#e3eef8']].map(([l, x, c]) => (
        <g key={l}><circle cx={x} cy="115" r="4" fill="#0d1b2a" stroke={c} strokeWidth="1.5" /><text x={x} y="138" textAnchor="middle" className="svgMono" fill={c}>{l}</text></g>
      ))}
      <line x1="106" y1="180" x2="406" y2="180" stroke="#e3eef8" markerStart="url(#fa1)" markerEnd="url(#fa2)" />
      <text x="256" y="174" textAnchor="middle" className="svgMono" fill="#e3eef8">r (poloměr křivosti)</text>
      <line x1="256" y1="205" x2="406" y2="205" stroke={YL} markerStart="url(#fa1)" markerEnd="url(#fa2)" />
      <text x="331" y="222" textAnchor="middle" className="svgMono" fill={YL}>f = r/2</text>
      <text x="30" y="106" className="svgMono" fill="#9fb6cc">optická osa</text>
      <defs>
        <marker id="fa2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="#9fb6cc" /></marker>
        <marker id="fa1" markerWidth="8" markerHeight="8" refX="1" refY="4" orient="auto"><path d="M7,1 L0,4 L7,7" fill="none" stroke="#9fb6cc" /></marker>
      </defs>
    </svg>
  );
}
/* obrázek k úloze B3 (paprsky A–D za čočkou) */
function LensChoiceFig({ type }) {
  const conv = type === 'spojka';
  const X0 = 200, AY = 150;
  const hit = [X0, conv ? 70 : 110];
  const start = conv ? [40, 230] : [40, 30];
  const ends = conv
    ? { A: [330, 200], B: [370, 115], C: [380, 70], D: [370, 20] }
    : { A: [380, 200], B: [380, 160], C: [380, 110], D: [380, 60] };
  return (
    <svg viewBox="0 0 400 260" className="fig figSm">
      <line x1="10" y1={AY} x2="390" y2={AY} stroke="#2f6f9f" strokeDasharray="10 4 2 4" />
      <line x1={X0} y1="20" x2={X0} y2="245" stroke="#e3eef8" strokeWidth="2.5" />
      {conv
        ? <><path d={`M${X0 - 8} 32 L${X0} 18 L${X0 + 8} 32`} fill="none" stroke="#e3eef8" strokeWidth="2.5" /><path d={`M${X0 - 8} 233 L${X0} 247 L${X0 + 8} 233`} fill="none" stroke="#e3eef8" strokeWidth="2.5" /></>
        : <><path d={`M${X0 - 8} 12 L${X0} 24 L${X0 + 8} 12`} fill="none" stroke="#e3eef8" strokeWidth="2.5" /><path d={`M${X0 - 8} 253 L${X0} 241 L${X0 + 8} 253`} fill="none" stroke="#e3eef8" strokeWidth="2.5" /></>}
      {(conv ? [['F', 120], ["F′", 280]] : [["F′", 120], ['F', 280]]).map(([l, x]) => (
        <g key={l}><circle cx={x} cy={AY} r="4" fill="#0d1b2a" stroke={YL} strokeWidth="1.5" /><text x={x} y={AY + 20} textAnchor="middle" className="svgMono" fill={YL}>{l}</text></g>
      ))}
      <line x1={start[0]} y1={start[1]} x2={hit[0]} y2={hit[1]} stroke={CY} strokeWidth="2" />
      <text x={start[0] + 6} y={start[1] + (conv ? -8 : 18)} className="svgMono" fill={CY}>X</text>
      {!conv && <line x1={hit[0]} y1={hit[1]} x2="280" y2={AY} stroke={CY} strokeOpacity=".4" strokeDasharray="4 4" />}
      {Object.entries(ends).map(([k, [x, yy]]) => (
        <g key={k}><line x1={hit[0]} y1={hit[1]} x2={x} y2={yy} stroke="#e3eef8" strokeWidth="1.4" /><text x={x + 4} y={yy + 4} className="svgMono" fill="#e3eef8">{k}</text></g>
      ))}
    </svg>
  );
}
function AxisPointsFig() {
  return (
    <svg viewBox="0 0 460 110" className="fig figSm">
      <path d="M420 10 Q444 55 420 100" fill="none" stroke="#e3eef8" strokeWidth="3" />
      <line x1="10" y1="55" x2="440" y2="55" stroke="#2f6f9f" strokeDasharray="10 4 2 4" />
      {[['A', 50, '#e3eef8'], ['C', 130, '#9fb6cc'], ['B', 200, '#e3eef8'], ['F', 280, YL], ['D', 350, '#e3eef8'], ['V', 432, '#9fb6cc']].map(([l, x, c]) => (
        <g key={l}><circle cx={x} cy="55" r="4" fill="#0d1b2a" stroke={c} strokeWidth="1.5" /><text x={x} y="80" textAnchor="middle" className="svgMono" fill={c}>{l}</text></g>
      ))}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   TEORIE — 10 kapitol podle seznamu pojmů k testu
   ═══════════════════════════════════════════════════════════════════ */
const IMG_TABLE = (
  <table className="tbl">
    <thead><tr><th>Poloha předmětu</th><th>Poloha obrazu</th><th>Obraz</th><th>Využití</th></tr></thead>
    <tbody>
      <tr><td className="mono">a &gt; 2f (za C / 2F)</td><td>mezi F a 2f</td><td>skutečný, převrácený, <b>zmenšený</b></td><td>fotoaparát, oko</td></tr>
      <tr><td className="mono">a = 2f (v C / 2F)</td><td>v 2f (C)</td><td>skutečný, převrácený, <b>stejně velký</b></td><td>kopírování 1 : 1</td></tr>
      <tr><td className="mono">f &lt; a &lt; 2f</td><td>za 2f</td><td>skutečný, převrácený, <b>zvětšený</b></td><td>projektor, objektiv mikroskopu</td></tr>
      <tr><td className="mono">a = f (v ohnisku)</td><td>v nekonečnu</td><td>obraz nevznikne (rovnoběžný svazek)</td><td>reflektor, baterka</td></tr>
      <tr><td className="mono">a &lt; f</td><td>na straně předmětu (u zrcadla za ním)</td><td><b>zdánlivý, přímý, zvětšený</b></td><td>lupa, kosmetické zrcátko</td></tr>
    </tbody>
  </table>
);

const THEORY = [
  {
    id: 'sireni', title: 'Základní principy šíření světla', body: (
      <>
        <p><b>Světlo</b> je elektromagnetické vlnění. Viditelné světlo je jen úzká část spektra: vlnové délky <span className="mono yl">380 nm</span> (fialová) až <span className="mono yl">740 nm</span> (červená), uprostřed zelená kolem 550 nm. Světlo se šíří jako vlnění, ale energii předává po kvantech, tedy <b>fotonech</b> (E = h · f). Tomu se říká dualita vln a částic.</p>
        <div className="spectrum"><span>380 nm</span><span>550 nm</span><span>740 nm</span></div>
        <p>Optika má <b>tři pilíře</b>:</p>
        <table className="tbl">
          <tbody>
            <tr><td><b>Geometrická (paprsková)</b></td><td>světlo = <b>paprsky</b>, vlnovou povahu zanedbává (λ → 0). Zkoumá odraz, lom a zobrazování. <span className="cy">To je náš test.</span></td></tr>
            <tr><td><b>Vlnová (fyzikální)</b></td><td>světlo = příčné EM vlnění; vysvětluje interferenci, ohyb (difrakci), polarizaci.</td></tr>
            <tr><td><b>Kvantová (fotonová)</b></td><td>světlo = tok fotonů; vysvětluje fotoelektrický jev a laser.</td></tr>
          </tbody>
        </table>
        <p><b>Světelný paprsek</b> je myšlená čára, po které se šíří energie světla. <b>Optické prostředí</b> je <i>homogenní</i> (všude stejné vlastnosti) a <i>izotropní</i> (ve všech směrech stejné).</p>
        <div className="mono label" style={{ marginTop: 16 }}>ČTYŘI PRINCIPY ŠÍŘENÍ SVĚTLA</div>
        <div className="princ">
          {[
            ['Přímočaré šíření', 'V homogenním a izotropním prostředí se světlo šíří po přímkách. Důsledek: stín, polostín, zatmění Slunce a Měsíce, camera obscura.'],
            ['Nezávislost paprsků', 'Protínající se paprsky se navzájem neovlivňují a pokračují dál v původním směru (dva reflektory se „nesrazí“).'],
            ['Záměnnost chodu', 'Dráha paprsku je vratná. Když prohodíme zdroj a pozorovatele, trajektorie zůstane stejná. Používá se v úlohách (předmět v B ↔ obraz v A).'],
            ['Fermatův princip', 'Světlo si ze všech možných drah mezi dvěma body vybírá tu, která trvá nejkratší čas. Z něj plyne zákon odrazu i lomu.'],
          ].map(([t, d], i) => (
            <div key={i} className="princI"><span className="pnum mono">{i + 1}</span><div><b>{t}</b><div className="small">{d}</div></div></div>
          ))}
        </div>
        <div className="mono label" style={{ marginTop: 18 }}>HISTORICKÉ MILNÍKY</div>
        <div className="tl">
          {[['300 př. n. l.', 'Eukleides a Ptolemaios', 'přímkové šíření, první tabulky úhlů lomu'],
            ['750 př. n. l.', 'Nimrudská čočka', 'broušený křišťál z Asýrie, nejstarší známá čočka'],
            ['~1000–1021', 'Alhazen (Ibn al-Hajtham)', '„otec optiky“: světlo vniká do oka, camera obscura, Kniha o optice'],
            ['1286', 'První brýle (Itálie)', 'spojky pro dalekozraké'],
            ['1608–1609', 'Lippershey, Galilei, Kepler', 'dalekohled a teorie zobrazení'],
            ['1621–1637', 'Snell a Descartes', 'zákon lomu zapsaný pomocí sinu'],
            ['1657', 'Pierre de Fermat', 'princip nejkratšího času'],
          ].map(([d, w, t], i) => <div key={i} className="tlI"><span className="mono yl">{d}</span><span><b>{w}</b>: {t}</span></div>)}
        </div>
        <Reveal q="Proč se dva křížící se paprsky z baterek navzájem neodkloní?">Platí <b>princip nezávislosti chodu paprsků</b>: paprsky se protnou a pokračují dál, jako by ten druhý neexistoval.</Reveal>
      </>
    ),
  },
  {
    id: 'rychlost', title: 'Rychlost světla', body: (
      <>
        <F>c = 299 792 458 m·s⁻¹ ≈ 3,0 · 10⁸ m·s⁻¹</F>
        <ul>
          <li><b>c</b> je rychlost světla <b>ve vakuu</b>. Je to největší možná rychlost (ve vzduchu skoro stejná).</li>
          <li>V látce se světlo zpomalí: <span className="mono yl">v = c / n</span>, kde n ≥ 1 je index lomu.</li>
          <li>Platí <span className="mono yl">c = λ · f</span> (ve vakuu), v látce <span className="mono yl">v = λ · f</span>.</li>
        </ul>
        <div className="mono label" style={{ marginTop: 14 }}>CO SE DĚJE PŘI PŘECHODU DO JINÉHO PROSTŘEDÍ (např. vzduch → sklo)</div>
        <table className="tbl">
          <thead><tr><th>Veličina</th><th>Změna</th><th>Proč</th></tr></thead>
          <tbody>
            <tr><td>rychlost v</td><td className="yl">zmenší se (n×)</td><td>sklo je opticky hustší, v = c/n = 2,0 · 10⁸ m/s</td></tr>
            <tr><td>frekvence f</td><td className="cy">nezmění se</td><td>je dána <b>zdrojem</b>; barva světla zůstává</td></tr>
            <tr><td>vlnová délka λ</td><td className="yl">zmenší se (n×)</td><td>λ = v / f, v kleslo a f je stejné ⇒ <span className="mono">λ = λ₀ / n</span></td></tr>
          </tbody>
        </table>
        <Note>Doplněk: první odhad rychlosti světla provedl <b>Ole Rømer (1676)</b> ze zpoždění zatmění Jupiterova měsíce Io; v laboratoři ji změřil <b>Fizeau (1849)</b> pomocí ozubeného kola. Světlo ze Slunce k nám letí asi 8,3 minuty.</Note>
        <Reveal q="Červený laser má ve vakuu λ₀ = 650 nm. Jaká je jeho vlnová délka v diamantu (n = 2,42)? Změní se jeho barva?">λ = λ₀/n = 650/2,42 ≈ <b>268,6 nm</b>. Barva se nezmění: barvu určuje frekvence a ta zůstává stejná.</Reveal>
      </>
    ),
  },
  {
    id: 'index', title: 'Index lomu', body: (
      <>
        <F>n = c / v &nbsp;&nbsp;(absolutní index lomu, bez jednotky)</F>
        <ul>
          <li>Udává, <b>kolikrát je světlo v látce pomalejší</b> než ve vakuu.</li>
          <li>Vždy <b>n ≥ 1</b> (vakuum n = 1, vzduch n ≈ 1,0003 ≈ 1).</li>
          <li><b>Opticky hustší</b> prostředí = větší n = pomalejší světlo. Nesouvisí to s hustotou v kg/m³!</li>
          <li><b>Relativní index lomu</b> prostředí 2 vůči 1: <span className="mono yl">n₂₁ = n₂ / n₁ = v₁ / v₂</span>.</li>
        </ul>
        <table className="tbl">
          <thead><tr><th>Látka</th><th>n</th><th>v [m/s]</th></tr></thead>
          <tbody>
            {[['vzduch', '1,0003', '≈ 3,00 · 10⁸'], ['voda (20 °C)', '1,33', '2,26 · 10⁸'], ['ethanol', '1,36', '2,21 · 10⁸'], ['glycerol', '1,47', '2,04 · 10⁸'], ['sklo / korunové sklo', '1,50 / 1,52', '2,0 · 10⁸'], ['sirouhlík', '1,63', '1,84 · 10⁸'], ['diamant', '2,42', '1,24 · 10⁸']].map((r, i) => (
              <tr key={i}><td>{r[0]}</td><td className="mono yl">{r[1]}</td><td className="mono">{r[2]}</td></tr>
            ))}
          </tbody>
        </table>
        <Note>Zajímavost: v diamantu se světlo zpomalí víc než 2,4× na asi 124 000 km/s. Vysoké n způsobuje i jeho třpyt díky totálnímu odrazu.</Note>
        <Reveal q="Může mít nějaká látka index lomu 0,8?">Ne. To by znamenalo v &gt; c, světlo nemůže být v látce rychlejší než ve vakuu. Proto <b>n ≥ 1</b>.</Reveal>
      </>
    ),
  },
  {
    id: 'odraz', title: 'Zákon odrazu', body: (
      <>
        <ReflectFig />
        <F>α′ = α</F>
        <ul>
          <li>Úhel odrazu α′ se rovná úhlu dopadu α.</li>
          <li>Odražený paprsek leží v <b>rovině dopadu</b> (tu tvoří dopadající paprsek a kolmice).</li>
          <li>Úhly se měří <b>vždy od kolmice dopadu</b>, ne od plochy zrcadla!</li>
          <li>Zákon odrazu <b>nezávisí na prostředí</b> (index lomu v něm není), proto zrcadlo ve vodě má stejné f.</li>
        </ul>
        <div className="mono label" style={{ marginTop: 14 }}>ROVINNÉ ZRCADLO: VLASTNOSTI OBRAZU</div>
        <ol>
          <li><b>Zdánlivý</b> (virtuální): leží za zrcadlem, nelze ho zachytit na stínítko.</li>
          <li><b>Stejně velký</b> (Z = 1) a <b>přímý</b>.</li>
          <li><b>Stranově převrácený</b> (pravá ↔ levá).</li>
          <li>Obraz je stejně daleko za zrcadlem jako předmět před ním (|a′| = a).</li>
        </ol>
        <div className="grid2">
          <div className="mini"><div className="mono cy small">PŘÍKLAD · ROTACE ZRCADLA</div>Otočíme-li zrcadlo o θ, kolmice se otočí o θ, úhel dopadu i odrazu se změní o θ, takže odražený paprsek se otočí o <b className="yl">2θ</b>. Pro θ = 15° je to 30°.</div>
          <div className="mini"><div className="mono cy small">PŘÍKLAD · VÝŠKA ZRCADLA</div>Abys viděl celou postavu (180 cm), stačí zrcadlo <b className="yl">poloviční výšky = 90 cm</b>. Nezáleží na tom, jak daleko od zrcadla stojíš!</div>
        </div>
        <Reveal q="Paprsek svírá s rovinou zrcadla úhel 25°. Jaký je úhel odrazu?">Úhel dopadu se měří od kolmice: α = 90° − 25° = 65°, tedy i <b>α′ = 65°</b>. (Častý chyták!)</Reveal>
      </>
    ),
  },
  {
    id: 'lom', title: 'Zákon lomu (Snellův zákon)', body: (
      <>
        <F>n₁ · sin α = n₂ · sin β &nbsp;&nbsp;⇔&nbsp;&nbsp; sin α / sin β = n₂ / n₁ = v₁ / v₂</F>
        <ul>
          <li>α = úhel dopadu, β = úhel lomu, oba <b>od kolmice</b>. Lomený paprsek leží v rovině dopadu.</li>
          <li><b>Řidší → hustší</b> (n₁ &lt; n₂, např. vzduch → sklo): lom <b className="cy">ke kolmici</b>, α &gt; β.</li>
          <li><b>Hustší → řidší</b> (n₁ &gt; n₂, např. sklo → vzduch): lom <b className="yl">od kolmice</b>, α &lt; β.</li>
          <li>Kolmý dopad (α = 0°): paprsek se neláme.</li>
          <li><b>Úhel odchylky</b> δ = |α − β|: o kolik se paprsek odklonil od původního směru.</li>
        </ul>
        <SnellSim />
        <div className="mono label" style={{ marginTop: 18 }}>ÚPLNÝ (TOTÁLNÍ) ODRAZ</div>
        <p>Jen při přechodu z <b>hustšího do řidšího</b> prostředí. Při <b>mezním úhlu αₘ</b> je β = 90° (paprsek klouže po rozhraní). Pro α &gt; αₘ se světlo neláme vůbec a <b>100 %</b> se odrazí zpět.</p>
        <F>sin αₘ = n₂ / n₁ &nbsp;&nbsp;(n₁ &gt; n₂)</F>
        <p className="small">Sklo/vzduch: αₘ ≈ 41,8° · voda/vzduch: αₘ ≈ 48,8° · diamant/vzduch: αₘ ≈ 24,4°. Využití: <b>optická vlákna</b> (internet), <b>endoskopie</b>, <b>odrazné hranoly</b> v dalekohledech a fotoaparátech, třpyt diamantu.</p>
        <div className="grid2">
          <div className="mini"><div className="mono cy small">MINCE V HRNKU</div>Paprsek od mince se na hladině (voda → vzduch) láme <b>od kolmice</b>, „ohne se“ přes okraj hrnku do oka. Mince se zdá výš, než ve skutečnosti je. Ze stejného důvodu se bazén zdá mělčí.</div>
          <div className="mini"><div className="mono cy small">PLANPARALELNÍ DESKA</div>Za deskou s rovnoběžnými stěnami má paprsek <b>stejný směr</b> jako by deska nebyla (jen se posune do strany). Z n₁ sin α₁ = n₂ sin β₁ = n₃ sin β₂ plyne n₁ sin α₁ = n₃ sin β₂, sklo se vykrátí.</div>
        </div>
        <Note>Doplněk: index lomu závisí na vlnové délce (<b>disperze</b>). Fialová se láme víc než červená, proto hranol rozloží bílé světlo do spektra a vzniká duha.</Note>
        <Reveal q="Experimentátor změřil, že paprsek svírá s hladinou úhel 35°. Jaký je úhel dopadu?">Úhel s <i>hladinou</i> ≠ úhel dopadu. α = 90° − 35° = <b>55°</b>.</Reveal>
      </>
    ),
  },
  {
    id: 'rovnice', title: 'Zobrazovací rovnice', body: (
      <>
        <div className="mono label">POJMY: KULOVÉ ZRCADLO</div>
        <MirrorGeomFig />
        <ul>
          <li><b>C (někdy S)</b>: střed křivosti (střed koule), <b>r</b> = poloměr křivosti.</li>
          <li><b>V</b>: vrchol zrcadla. Přímka CV = <b>optická osa</b>.</li>
          <li><b>F</b>: ohnisko, leží v polovině mezi C a V: <span className="mono yl">f = r / 2</span>.</li>
        </ul>
        <div className="mono label">POJMY: TENKÁ ČOČKA</div>
        <ul>
          <li><b>O</b>: optický střed. <b>F</b>: předmětové ohnisko (před čočkou), <b>F′</b>: obrazové ohnisko (za čočkou), obě ve vzdálenosti |f|.</li>
          <li><b>Optická mohutnost</b> <span className="mono yl">φ = 1 / f</span>, jednotka <b>dioptrie D = m⁻¹</b>. <b>f musí být v metrech!</b></li>
        </ul>
        <F><Fr n="1" d="a" /> + <Fr n="1" d="a′" /> = <Fr n="1" d="f" /> &nbsp;&nbsp;( = <Fr n="2" d="r" /> u zrcadla )</F>
        <p>Platí <b>stejně pro zrcadla i čočky</b>. a = předmětová vzdálenost, a′ = obrazová vzdálenost, f = ohnisková vzdálenost.</p>
        <div className="mono label">ZNAMÉNKOVÁ KONVENCE (jak ji používá p. profesorka)</div>
        <table className="tbl">
          <thead><tr><th>Veličina</th><th className="cy">+ (kladná)</th><th className="yl">− (záporná)</th></tr></thead>
          <tbody>
            <tr><td className="mono">f, r</td><td>duté zrcadlo, spojka</td><td>vypuklé zrcadlo, rozptylka</td></tr>
            <tr><td className="mono">a</td><td>skutečný předmět (vždy u nás)</td><td>—</td></tr>
            <tr><td className="mono">a′</td><td><b>skutečný</b> obraz: u zrcadla před ním, u čočky za ní</td><td><b>zdánlivý</b> obraz: u zrcadla za ním, u čočky před ní</td></tr>
            <tr><td className="mono">Z</td><td>přímý obraz</td><td>převrácený obraz</td></tr>
          </tbody>
        </table>
        <div className="mono label">POSTUP ŘEŠENÍ ÚLOHY</div>
        <ol>
          <li><b>Zápis</b> veličin a <b>znaménko f</b> (vypuklé / rozptylka ⇒ f &lt; 0). Je-li dáno r ⇒ f = r/2, je-li φ ⇒ f = 1/φ (v metrech).</li>
          <li>Vyjádři neznámou: <span className="mono">1/a′ = 1/f − 1/a</span>, nebo <span className="mono">1/a = 1/f − 1/a′</span>.</li>
          <li>Společný jmenovatel, obrať zlomek (pozor na znaménko!).</li>
          <li><span className="mono">Z = −a′/a</span>, <span className="mono">y′ = Z · y</span>.</li>
          <li>Slovní <b>závěr</b>: kde obraz je + skutečný/zdánlivý + přímý/převrácený + zvětšený/zmenšený.</li>
        </ol>
        <Warn>Nejčastější chyba: zapomenout na <b>mínus u f</b> rozptylky nebo vypuklého zrcadla, a na konci nepřevrátit zlomek (1/a′ = 1/60 ⇒ a′ = 60, ne 1/60).</Warn>
        <Reveal q="Rozptylka má φ = −4 D. Jaká je její ohnisková vzdálenost?">f = 1/φ = 1/(−4) m = −0,25 m = <b>−25 cm</b>.</Reveal>
      </>
    ),
  },
  {
    id: 'zvetseni', title: 'Příčné zvětšení', body: (
      <>
        <F>Z = <Fr n="y′" d="y" /> = −<Fr n="a′" d="a" /></F>
        <p>y = výška předmětu, y′ = výška obrazu (záporná = obraz je dolů hlavou).</p>
        <table className="tbl">
          <thead><tr><th>Podmínka</th><th>Význam</th></tr></thead>
          <tbody>
            <tr><td className="mono">Z &gt; 0</td><td>obraz <b>přímý</b> (vzpřímený), vždy zdánlivý</td></tr>
            <tr><td className="mono">Z &lt; 0</td><td>obraz <b>převrácený</b>, vždy skutečný</td></tr>
            <tr><td className="mono">|Z| &gt; 1</td><td>obraz <b>zvětšený</b></td></tr>
            <tr><td className="mono">|Z| &lt; 1</td><td>obraz <b>zmenšený</b></td></tr>
            <tr><td className="mono">|Z| = 1</td><td>obraz <b>stejně velký</b></td></tr>
          </tbody>
        </table>
        <Note>U jednoho zrcadla nebo čočky platí: <b>skutečný ⇔ převrácený</b> a <b>zdánlivý ⇔ přímý</b>. Proto když zadání řekne „na stínítku 3× zvětšený obraz“, víš hned, že Z = <b>−3</b>, tedy a′ = 3a.</Note>
        <div className="mini"><div className="mono cy small">TYPICKÝ TRIK: ZADANÉ ZVĚTŠENÍ</div>
          Je-li dáno Z, vyjádři a′ pomocí a: <span className="mono">a′ = −Z · a</span> a dosaď do zobrazovací rovnice. Např. Z = −3: <span className="mono">1/a + 1/(3a) = 1/f ⇒ 4/(3a) = 1/f</span>.
          Když je dáno jen |Z| = 2 (bez určení typu obrazu), u dutého zrcadla nebo spojky existují <b>dvě řešení</b>: skutečný (Z = −2) a zdánlivý (Z = +2).</div>
        <Reveal q="Vyšlo Z = +0,25. Popiš obraz.">Z &gt; 0 ⇒ <b>přímý</b> (a tedy zdánlivý); |Z| = 0,25 &lt; 1 ⇒ <b>4× zmenšený</b>.</Reveal>
      </>
    ),
  },
  {
    id: 'zrcadla', title: 'Zrcadla', body: (
      <>
        <div className="grid2">
          <div className="mini"><div className="mono cy small">DUTÉ (KONKÁVNÍ) · f &gt; 0</div>Odrazná plocha je <b>uvnitř</b> koule. Rovnoběžné paprsky odrazí <b>do ohniska</b> (skutečné ohnisko). Využití: reflektor, baterka (žárovka v F), kosmetické zrcátko, sluneční pec, zrcadlový dalekohled.</div>
          <div className="mini"><div className="mono cy small">VYPUKLÉ (KONVEXNÍ) · f &lt; 0</div>Odrazná plocha je <b>vně</b> koule. Rovnoběžné paprsky rozptýlí, jako by vycházely z ohniska <b>za zrcadlem</b> (zdánlivé ohnisko). Obraz <b>vždy zdánlivý, přímý, zmenšený</b>. Využití: zpětná zrcátka, zrcadla na křižovatkách a v obchodech (velké zorné pole).</div>
        </div>
        <div className="mono label" style={{ marginTop: 16 }}>VÝZNAČNÉ PAPRSKY (ke konstrukci obrazu)</div>
        <ol>
          <li><span style={{ color: CY }}>Rovnoběžný s osou</span> → odrazí se <b>do ohniska F</b> (u vypuklého: jako by vycházel z F za zrcadlem).</li>
          <li><span style={{ color: YL }}>Procházející ohniskem F</span> (u vypuklého: mířící do F) → odrazí se <b>rovnoběžně s osou</b>.</li>
          <li><span style={{ color: PK }}>Procházející středem křivosti C</span> (u vypuklého: mířící do C) → dopadá kolmo, <b>odrazí se zpět po stejné přímce</b>.</li>
          <li>Paprsek do vrcholu V → odrazí se souměrně podle osy.</li>
        </ol>
        <p className="small">Obraz bodu je tam, kde se protnou odražené paprsky (skutečný obraz), nebo jejich <b>prodloužení za zrcadlem</b> (zdánlivý obraz). Stačí dva paprsky.</p>
        <RaySim allowed={['dute', 'vypukle']} />
        <div className="mono label" style={{ marginTop: 16 }}>DUTÉ ZRCADLO: OBRAZ PODLE POLOHY PŘEDMĚTU (2f = r = C)</div>
        {IMG_TABLE}
        <Note>Mnemotechnika: <b>„Čím blíž k F, tím větší a dál.“</b> Když předmět jede od nekonečna k F, obraz jede od F do nekonečna a roste. Za F (blíž k zrcadlu) se obraz „přehoupne“ za zrcadlo a je zdánlivý.</Note>
        <div className="mono label" style={{ marginTop: 14 }}>ÚLOHA Z TESTU: BODY NA OSE</div>
        <AxisPointsFig />
        <p className="small">Předmět v A (za C) → obraz mezi C a F = <b>B</b>. Předmět v C → obraz v <b>C</b>. Předmět v B → obraz za C = <b>A</b> (záměnnost chodu paprsků!).</p>
        <Reveal q="Studentovi vznikl na stínítku převrácený, stejně velký obraz svíčky. Zakryje horní polovinu zrcadla. Co se stane s obrazem?">Obraz zůstane <b>celý, stejně velký a na stejném místě</b>, jen <b>ztmavne</b> (na polovinu jasu). Z každého bodu svíčky dál dopadají paprsky na nezakrytou část zrcadla a sejdou se v tomtéž bodě obrazu.</Reveal>
      </>
    ),
  },
  {
    id: 'cocky', title: 'Čočky', body: (
      <>
        <p><b>Čočka</b> je průhledné těleso ohraničené dvěma kulovými plochami (jedna může být rovinná). <b>Tenká čočka</b> má tloušťku zanedbatelnou proti poloměrům křivosti.</p>
        <div className="grid2">
          <div className="mini"><div className="mono cy small">SPOJKA (spojná) · f &gt; 0, φ &gt; 0</div>Uprostřed <b>tlustší</b> než na okrajích (dvojvypuklá, ploskovypuklá, dutovypuklá). Rovnoběžný svazek <b>sbíhá do F′</b> (skutečné ohnisko). Značka: svislá úsečka se šipkami ven ↕.</div>
          <div className="mini"><div className="mono cy small">ROZPTYLKA (rozptylná) · f &lt; 0, φ &lt; 0</div>Uprostřed <b>tenčí</b> než na okrajích (dvojdutá, ploskodutá, vypuklodutá). Rovnoběžný svazek <b>rozptýlí</b>, jako by vycházel z F′ před čočkou (zdánlivé ohnisko). Obraz <b>vždy zdánlivý, přímý, zmenšený</b>.</div>
        </div>
        <div className="mono label" style={{ marginTop: 16 }}>TŘI VÝZNAČNÉ PAPRSKY</div>
        <ol>
          <li><span style={{ color: CY }}>Rovnoběžný s osou</span> → láme se <b>do obrazového ohniska F′</b> (rozptylka: jako by vycházel z F′).</li>
          <li><span style={{ color: PK }}>Optickým středem O</span> → prochází <b>bez změny směru</b>.</li>
          <li><span style={{ color: YL }}>Předmětovým ohniskem F</span> (rozptylka: mířící do F za čočkou) → láme se <b>rovnoběžně s osou</b>.</li>
        </ol>
        <div className="grid2">
          <div><div className="small mono dim">ÚLOHA B3a · spojka: paprsek X prošel F</div><LensChoiceFig type="spojka" /></div>
          <div><div className="small mono dim">ÚLOHA B3b · rozptylka: paprsek X míří do F</div><LensChoiceFig type="rozptylka" /></div>
        </div>
        <p className="small">V obou případech je správně <b>C</b>: paprsek se za čočkou láme <b>rovnoběžně s optickou osou</b>.</p>
        <RaySim allowed={['spojka', 'rozptylka']} />
        <div className="mono label" style={{ marginTop: 16 }}>SPOJKA: OBRAZ PODLE POLOHY PŘEDMĚTU (stejné jako u dutého zrcadla)</div>
        {IMG_TABLE}
        <p className="small">Rozptylka: pro <b>každé</b> a je obraz zdánlivý, přímý, zmenšený a leží mezi F′ a čočkou.</p>
        <div className="mono label" style={{ marginTop: 14 }}>KONCEPTUÁLNÍ OTÁZKY Z PREZENTACE A TESTU</div>
        <ul>
          <li><b>Zakrytá polovina čočky:</b> obraz zůstane celý a ostrý, jen klesne jas.</li>
          <li><b>Skleněná spojka pod vodou:</b> rozdíl indexů lomu sklo–voda je menší než sklo–vzduch, paprsky se lámou méně ⇒ <b>f vzroste</b>, φ klesne. (Zrcadlo se nezmění, odraz na prostředí nezávisí.)</li>
          <li><b>Obraz rozptylky na stínítku?</b> Nelze, rozbíhavé paprsky se skutečně neprotnou, obraz je jen zdánlivý.</li>
          <li><b>Zdánlivý a zmenšený obraz</b> umí jen <b>vypuklé zrcadlo</b> a <b>rozptylka</b>.</li>
        </ul>
        <Note>Doplněk (pro pochopení „čočky pod vodou“): <span className="mono">φ = (n/n₀ − 1)·(1/r₁ + 1/r₂)</span>, kde n je index čočky a n₀ prostředí. Když n₀ roste ze 1 na 1,33, závorka (n/n₀ − 1) se zmenší ⇒ φ klesá ⇒ f roste.</Note>
        <div className="mono label" style={{ marginTop: 14 }}>ZAJÍMAVOSTI</div>
        <p className="small">Lidské oko = pružná spojka s proměnnou ohniskovou vzdáleností · Fresnelova čočka (majáky) má stupňovitý profil a šetří hmotnost · gravitační čočka: hmotné galaxie ohýbají světlo vzdálených hvězd · kapka vody = přirozená spojka.</p>
      </>
    ),
  },
  {
    id: 'pristroje', title: 'Optické přístroje', body: (
      <>
        <div className="mono label">LIDSKÉ OKO</div>
        <ul>
          <li>Optická soustava oka (rohovka ≈ 43 D + čočka ≈ 16–20 D) má v klidu celkem asi <b>+59 D</b>. Na sítnici vzniká <b>skutečný, převrácený, zmenšený</b> obraz (jako ve fotoaparátu).</li>
          <li><b>Akomodace</b>: čočka mění zakřivení, a tedy f, aby byl obraz ostrý pro různé vzdálenosti.</li>
          <li><b>Konvenční zraková vzdálenost d = 25 cm</b>: vzdálenost, na kterou se pohodlně čte.</li>
        </ul>
        <table className="tbl">
          <thead><tr><th>Vada</th><th>Kde vznikne obraz</th><th>Co nevidí</th><th>Korekce</th></tr></thead>
          <tbody>
            <tr><td><b>Krátkozrakost</b> (myopie)</td><td>před sítnicí</td><td>do dálky</td><td className="yl"><b>rozptylka (−)</b></td></tr>
            <tr><td><b>Dalekozrakost</b> (hypermetropie)</td><td>za sítnicí</td><td>na blízko</td><td className="cy"><b>spojka (+)</b></td></tr>
            <tr><td>Vetchozrakost (věkem)</td><td>čočka méně pružná</td><td>na blízko</td><td className="cy">spojka (+)</td></tr>
          </tbody>
        </table>
        <Note>Mnemotechnika: <b>„KRÁTkozraký = mínus, DALekozraký = plus“</b>. Krátkozrakému oko láme moc silně, rozptylka to „zředí“.</Note>
        <div className="mono label" style={{ marginTop: 14 }}>ÚHLOVÉ ZVĚTŠENÍ</div>
        <p>U přístrojů pro oko se místo příčného zvětšení používá <b>úhlové zvětšení γ = τ′ / τ</b>: kolikrát větší úhel předmět zabírá při pohledu přístrojem než pouhým okem.</p>
        <div className="instr">
          {[
            ['🔍 Lupa', 'Jedna spojka, předmět mezi F a čočkou (a < f). Obraz zdánlivý, přímý, zvětšený.', 'γ = d / f   (d = 25 cm)'],
            ['🔬 Mikroskop', 'Dvě spojky: objektiv (malé f₁) vytvoří skutečný převrácený zvětšený obraz, okulár ho zvětší jako lupa. Výsledný obraz převrácený, velmi zvětšený.', 'Z = Z_obj · Z_ok   (≈ Δ·d / (f₁·f₂))'],
            ['🔭 Keplerův dalekohled', 'Astronomický. Dvě spojky; objektiv má velké f₁, okulár malé f₂. Obraz převrácený. Délka ≈ f₁ + f₂.', 'γ = f_obj / f_ok'],
            ['🎭 Galileův dalekohled', 'Pozemní (divadelní kukátko). Objektiv spojka, okulár rozptylka. Obraz přímý. Délka ≈ f₁ − |f₂|.', 'γ = f_obj / |f_ok|'],
            ['📷 Fotoaparát, projektor', 'Fotoaparát: a > 2f, obraz skutečný zmenšený na čipu. Projektor: f < a < 2f, obraz skutečný zvětšený na plátně (proto se diapozitiv vkládá vzhůru nohama).', '1/a + 1/a′ = 1/f'],
          ].map(([t, d, f], i) => (
            <div key={i} className="box instrI"><b>{t}</b><div className="small">{d}</div><div className="mono yl small" style={{ marginTop: 6 }}>{f}</div></div>
          ))}
        </div>
        <Reveal q="Lupa má f = 5 cm. Jaké je její úhlové zvětšení?">γ = d/f = 25/5 = <b>5×</b>.</Reveal>
      </>
    ),
  },
];

/* ═══════════════════════════════════════════════════════════════════
   ŘEŠENÉ PŘÍKLADY
   ═══════════════════════════════════════════════════════════════════ */
const SOURCES = [
  ['test', '⭐ Příprava na test'],
  ['zrc', '🥄 PL Kulová zrcadla'],
  ['snell', '🌊 PL Snellův zákon'],
  ['prez', '📽️ Z prezentací'],
  ['navic', '➕ Navíc'],
];
const E1 = ['Easy ✨', GR], E2 = ['Medium ⚡', YL], E3 = ['Hard 🔥', '#fb923c'];

const PROBLEMS = [
  /* ── Příprava na test: část A ── */
  { src: 'test', t: 'A1 · Duté zrcadlo', d: E2,
    task: 'Před dutým kulovým zrcadlem o poloměru křivosti 40 cm je ve vzdálenosti 30 cm umístěn předmět vysoký 3 cm. Určete polohu, výšku a vlastnosti obrazu.',
    given: [['r', '40', 'cm'], ['a', '30', 'cm'], ['y', '3', 'cm'], ['a′, y′', '?', '']],
    formula: ['f = r/2', '1/a + 1/a′ = 1/f', 'Z = −a′/a = y′/y'],
    steps: ['f = +r/2 = +40/2 = +20 cm (duté ⇒ f > 0)', '1/a′ = 1/f − 1/a = 1/20 − 1/30', '1/a′ = (3 − 2)/60 = 1/60 ⇒ a′ = +60 cm', 'Z = −a′/a = −60/30 = −2', 'y′ = Z · y = −2 · 3 = −6 cm ⇒ obraz vysoký 6 cm'],
    result: 'Obraz 60 cm před zrcadlem; skutečný (a′ > 0), převrácený (Z < 0), 2× zvětšený, vysoký 6 cm.',
    checks: [['a′', 60, 'cm'], ['|y′|', 6, 'cm', true]] },
  { src: 'test', t: 'A2 · Vypuklé zrcadlo', d: E1,
    task: 'Vypuklé zrcadlo s ohniskovou vzdáleností 25 cm vytváří obraz předmětu vzdáleného 75 cm od vrcholu zrcadla. Určete vzdálenost obrazu od zrcadla a příčné zvětšení.',
    given: [['f', '−25', 'cm'], ['a', '75', 'cm'], ['a′, Z', '?', '']],
    formula: ['1/a′ = 1/f − 1/a', 'Z = −a′/a'],
    steps: ['vypuklé ⇒ f = −25 cm (mínus!)', '1/a′ = 1/(−25) − 1/75 = (−3 − 1)/75 = −4/75', 'a′ = −75/4 = −18,75 cm', 'Z = −(−18,75)/75 = +0,25'],
    result: 'Obraz 18,75 cm za zrcadlem; zdánlivý, přímý, 4× zmenšený (Z = +1/4).',
    checks: [['a′', -18.75, 'cm'], ['Z', 0.25, '']] },
  { src: 'test', t: 'A3 · Spojka: obraz na stínítku', d: E3,
    task: 'Spojná čočka má optickou mohutnost +5 D. Kam musíte umístit předmět, abyste na stínítku zachytili obraz 3× zvětšený? V jaké vzdálenosti za čočkou musí být stínítko?',
    given: [['φ', '+5', 'D'], ['Z', '−3', '(na stínítku ⇒ skutečný ⇒ převrácený)'], ['a, a′', '?', '']],
    formula: ['f = 1/φ', 'Z = −a′/a ⇒ a′ = 3a', '1/a + 1/a′ = 1/f'],
    steps: ['f = 1/φ = 1/5 m = 0,2 m = +20 cm', 'obraz na stínítku = skutečný ⇒ u spojky převrácený ⇒ Z = −3', '−a′/a = −3 ⇒ a′ = 3a', '1/a + 1/(3a) = 1/20 ⇒ (3 + 1)/(3a) = 1/20', '4/(3a) = 1/20 ⇒ 3a = 80 ⇒ a = 80/3 ≈ 26,67 cm', 'a′ = 3a = 80 cm'],
    result: 'Předmět 26,67 cm před čočkou, stínítko 80 cm za čočkou.',
    checks: [['a', 26.67, 'cm'], ['a′', 80, 'cm']] },
  { src: 'test', t: 'A4 · Spojka jako lupa', d: E2,
    task: 'Předmět vysoký 1,5 cm pozorujeme spojnou čočkou s ohniskovou vzdáleností 12 cm ze vzdálenosti 8 cm. Určete polohu, výšku a vlastnosti obrazu.',
    given: [['f', '+12', 'cm'], ['a', '8', 'cm'], ['y', '1,5', 'cm']],
    formula: ['1/a′ = 1/f − 1/a', 'Z = −a′/a', 'y′ = Z · y'],
    steps: ['1/a′ = 1/12 − 1/8 = (2 − 3)/24 = −1/24', 'a′ = −24 cm (záporné ⇒ zdánlivý, před čočkou)', 'Z = −(−24)/8 = +3', 'y′ = 3 · 1,5 = 4,5 cm'],
    result: 'Obraz 24 cm před čočkou (na straně předmětu); zdánlivý, přímý, 3× zvětšený, vysoký 4,5 cm.',
    checks: [['a′', -24, 'cm'], ['y′', 4.5, 'cm']] },
  { src: 'test', t: 'A5 · Rozptylka', d: E3,
    task: 'Rozptylka s optickou mohutností −4 D zobrazuje předmět vysoký 10 cm do vzdálenosti 15 cm od čočky. Jak daleko od čočky je předmět a jak vysoký bude jeho obraz?',
    given: [['φ', '−4', 'D'], ['|a′|', '15', 'cm'], ['y', '10', 'cm'], ['a, y′', '?', '']],
    formula: ['f = 1/φ', '1/a = 1/f − 1/a′', 'Z = −a′/a'],
    steps: ['f = 1/(−4) = −0,25 m = −25 cm', 'rozptylka ⇒ obraz vždy zdánlivý ⇒ a′ = −15 cm', '1/a = 1/f − 1/a′ = −1/25 + 1/15 = (−3 + 5)/75 = 2/75', 'a = 75/2 = 37,5 cm', 'Z = −(−15)/37,5 = +0,4', 'y′ = 0,4 · 10 = 4 cm'],
    result: 'Předmět 37,5 cm před rozptylkou; obraz přímý, zmenšený, vysoký 4 cm.',
    checks: [['a', 37.5, 'cm'], ['y′', 4, 'cm']] },
  /* ── Příprava na test: část B ── */
  { src: 'test', t: 'B1 · Body na optické ose dutého zrcadla', d: E2, fig: 'axis',
    task: 'Na ose dutého zrcadla leží body v pořadí: A (za C), C, B (mezi C a F), F, D (mezi F a V). Kde se zobrazí předmět v bodě a) A, b) C, c) B?',
    given: [['pořadí', 'A · C · B · F · D · V', '']],
    formula: ['a > 2f ⇒ f < a′ < 2f', 'a = 2f ⇒ a′ = 2f', 'f < a < 2f ⇒ a′ > 2f'],
    steps: ['a) A je za C (a > 2f) ⇒ obraz mezi F a C ⇒ bod B', 'b) C (a = 2f = r) ⇒ obraz vzniká ve stejném místě ⇒ bod C', 'c) B je mezi C a F ⇒ obraz za C ⇒ bod A (záměnnost chodu paprsků: A ↔ B)'],
    result: 'a) B, b) C, c) A' },
  { src: 'test', t: 'B2 · Vlastnosti obrazu dutého zrcadla', d: E2,
    task: 'Duté zrcadlo má poloměr křivosti 25 cm a zobrazuje plamen svíčky. Určete, zda je obraz skutečný/zdánlivý a zvětšený/zmenšený, je-li plamen ve vzdálenosti a) 30 cm, b) 20 cm, c) 10 cm.',
    given: [['r', '25', 'cm'], ['f', '12,5', 'cm'], ['2f', '25', 'cm']],
    formula: ['porovnej a s f a 2f'],
    steps: ['a) 30 cm > 2f ⇒ skutečný, zmenšený (a′ ≈ 21,4 cm, Z ≈ −0,71)', 'b) f < 20 cm < 2f ⇒ skutečný, zvětšený (a′ ≈ 33,3 cm, Z ≈ −1,67)', 'c) 10 cm < f ⇒ zdánlivý, zvětšený (a′ = −50 cm, Z = +5)'],
    result: 'a) skutečný zmenšený · b) skutečný zvětšený · c) zdánlivý zvětšený' },
  { src: 'test', t: 'B3 · Chod paprsků tenkými čočkami', d: E1, fig: 'lens',
    task: 'a) Na spojku dopadá paprsek, který prošel předmětovým ohniskem F. Jakým směrem se láme? b) Na rozptylku dopadá paprsek mířící do (zadního) ohniska F. Jakým směrem se láme?',
    given: [['volby', 'A, B, C, D', '']],
    formula: ['paprsek přes F (resp. do F) → rovnoběžně s osou'],
    steps: ['a) spojka: paprsek předmětovým ohniskem F se láme rovnoběžně s osou ⇒ C', 'b) rozptylka: paprsek mířící do F za čočkou se láme rovnoběžně s osou ⇒ C', 'pozor: A u rozptylky by byl paprsek, který se vůbec nelomí'],
    result: 'V obou případech paprsek C (vodorovný, rovnoběžný s osou).' },
  { src: 'test', t: 'B4 · Vlastnosti obrazu spojky', d: E2,
    task: 'Spojka f = 25 cm. Z vzdáleností 60, 50, 30, 20 cm vyber tu, kam dát předmět, aby obraz byl: a) skutečný, převrácený, zmenšený; b) skutečný, převrácený, zvětšený; c) skutečný, převrácený, stejně velký; d) zdánlivý, vzpřímený, zvětšený.',
    given: [['f', '25', 'cm'], ['2f', '50', 'cm']],
    formula: ['a > 2f · a = 2f · f < a < 2f · a < f'],
    steps: ['a) a > 2f ⇒ 60 cm', 'b) f < a < 2f ⇒ 30 cm', 'c) a = 2f ⇒ 50 cm', 'd) a < f ⇒ 20 cm (lupa)'],
    result: 'a) 60 cm · b) 30 cm · c) 50 cm · d) 20 cm' },
  { src: 'test', t: 'B5 · Doplňující konceptuální otázky', d: E2,
    task: 'a) Co se stane s obrazem spojky na stínítku, zakryjeme-li horní polovinu čočky? b) Změní se f skleněné čočky a kulového zrcadla ve vodě? c) Které prvky (duté z., vypuklé z., spojka, rozptylka) vytvoří obraz zdánlivý a zmenšený?',
    given: [],
    formula: ['n₁ sin α = n₂ sin β (lom závisí na prostředí)', 'α = α′ (odraz nezávisí)'],
    steps: ['a) obraz zůstane celý a ostrý, jen ztmavne: každým bodem nezakryté poloviny dál procházejí paprsky ze všech bodů předmětu', 'b) čočka: rozdíl n skla a vody je menší než skla a vzduchu ⇒ lom slabší ⇒ f se zvětší (φ klesne)', 'b) zrcadlo: f se nezmění, zákon odrazu na prostředí nezávisí', 'c) jen vypuklé zrcadlo a rozptylka'],
    result: 'a) celý, tmavší · b) čočka f↑, zrcadlo beze změny · c) vypuklé zrcadlo, rozptylka' },

  /* ── PL Kulová zrcadla ── */
  { src: 'zrc', t: '1 · Kosmetické zrcátko', d: E2,
    task: 'Duté zrcadlo má poloměr křivosti 40 cm. Svislý předmět výšky 2 cm je 12 cm od vrcholu. Vypočítejte obrazovou vzdálenost, výšku obrazu a určete jeho vlastnosti. (Konstrukci si vyzkoušej v simulátoru: a = 12, |f| = 20.)',
    given: [['r', '40', 'cm'], ['a', '12', 'cm'], ['y', '2', 'cm']],
    formula: ['f = r/2', '1/a′ = 1/f − 1/a', 'Z = −a′/a'],
    steps: ['f = 40/2 = +20 cm', '1/a′ = 1/20 − 1/12 = (3 − 5)/60 = −2/60 = −1/30', 'a′ = −30 cm (za zrcadlem)', 'Z = −(−30)/12 = +2,5', 'y′ = 2,5 · 2 = 5 cm', 'konstrukce: předmět je mezi F a V ⇒ odražené paprsky se rozbíhají, protínají se jejich prodloužení za zrcadlem'],
    result: 'Obraz 30 cm za zrcadlem, zdánlivý, přímý, 2,5× zvětšený, 5 cm vysoký. Proto kosmetické zrcátko zvětšuje.',
    checks: [['a′', -30, 'cm'], ['y′', 5, 'cm']] },
  { src: 'zrc', t: '2 · Zpětné zrcátko', d: E1,
    task: 'Vypuklé zrcadlo má |f| = 30 cm. Ve vzdálenosti 60 cm stojí objekt vysoký 15 cm. Vypočítejte a′, Z a y′ a popište obraz.',
    given: [['f', '−30', 'cm'], ['a', '60', 'cm'], ['y', '15', 'cm']],
    formula: ['1/a′ = 1/f − 1/a', 'Z = −a′/a'],
    steps: ['vypuklé ⇒ f = −30 cm', '1/a′ = −1/30 − 1/60 = (−2 − 1)/60 = −3/60 = −1/20', 'a′ = −20 cm', 'Z = −(−20)/60 = +1/3 ≈ 0,33', 'y′ = 15/3 = 5 cm'],
    result: 'Obraz 20 cm za zrcadlem; zdánlivý, přímý, 3× zmenšený, vysoký 5 cm.',
    checks: [['a′', -20, 'cm'], ['Z', 1 / 3, ''], ['y′', 5, 'cm']] },
  { src: 'zrc', t: '3 · Projekční reflektor', d: E3,
    task: 'Kulovým zrcadlem chceme na stínítko promítnout skutečný, 3× zvětšený obraz vlákna žárovky. Stínítko je 1,2 m od vrcholu. a) Jaký typ zrcadla? b) Kde je vlákno a jaký je poloměr křivosti?',
    given: [['a′', '+120', 'cm (skutečný)'], ['Z', '−3', ''], ['a, r', '?', '']],
    formula: ['Z = −a′/a', '1/f = 1/a + 1/a′', 'r = 2f'],
    steps: ['a) skutečný obraz skutečného předmětu umí jen DUTÉ zrcadlo (vypuklé dává vždy zdánlivý)', 'skutečný ⇒ převrácený ⇒ Z = −3 ⇒ a = a′/3 = 120/3 = 40 cm', '1/f = 1/40 + 1/120 = (3 + 1)/120 = 4/120 ⇒ f = 30 cm', 'r = 2f = 60 cm'],
    result: 'Duté zrcadlo; vlákno 40 cm (0,4 m) od vrcholu, r = 60 cm (0,6 m).',
    checks: [['a', 40, 'cm'], ['r', 60, 'cm']] },
  { src: 'zrc', t: '4 · Kouzlo se svíčkou', d: E2,
    task: 'Svíčka před dutým zrcadlem dává na stínítku ostrý, převrácený, stejně velký obraz. a) Student zakryje horní polovinu zrcadla. Co se stane s obrazem (velikost, poloha, úplnost, jas)? b) Co když místo toho posune svíčku blíže k zrcadlu (stále za ohniskem)?',
    given: [['výchozí stav', 'a = 2f (svíčka v C)', '']],
    formula: ['f < a < 2f ⇒ a′ > 2f, |Z| > 1'],
    steps: ['stejně velký převrácený obraz ⇒ svíčka je ve středu křivosti C (a = 2f)', 'a) každý bod plamene vysílá paprsky na celé zrcadlo; nezakrytá polovina je dál soustředí do téhož bodu obrazu', 'a) velikost i poloha stejná, obraz celý, jen má poloviční jas', 'b) svíčka mezi C a F ⇒ obraz se vzdálí za C (a′ > 2f) a zvětší se', 'b) stínítko je nutné posunout dál od zrcadla; obraz zůstane skutečný a převrácený'],
    result: 'a) beze změny kromě jasu (tmavší) · b) obraz větší a dál, stínítko posunout dozadu' },
  { src: 'zrc', t: '5 · Dvě zobrazení jedním zrcadlem', d: E3,
    task: 'Duté zrcadlo s f = 20 cm vytváří obraz 2× větší než předmět. Určete všechny možné vzdálenosti předmětu a příslušné obrazové vzdálenosti.',
    given: [['f', '20', 'cm'], ['|Z|', '2', ''], ['a, a′', '?', '(dvě řešení)']],
    formula: ['a′ = −Z·a', '1/a + 1/a′ = 1/f'],
    steps: ['případ 1, skutečný obraz: Z = −2 ⇒ a′ = 2a', '1/a + 1/(2a) = 3/(2a) = 1/20 ⇒ a₁ = 30 cm, a′₁ = 60 cm', 'případ 2, zdánlivý obraz: Z = +2 ⇒ a′ = −2a', '1/a − 1/(2a) = 1/(2a) = 1/20 ⇒ a₂ = 10 cm, a′₂ = −20 cm'],
    result: 'a₁ = 30 cm (a′ = 60 cm, skutečný převrácený) a a₂ = 10 cm (a′ = −20 cm, zdánlivý přímý).',
    checks: [['a₁', 30, 'cm'], ['a₂', 10, 'cm']] },

  /* ── PL Snellův zákon ── */
  { src: 'snell', t: '1 · Doplň pojmy', d: E1,
    task: 'n je podíl rychlosti světla ve ____ a rychlosti v prostředí: n = __/__. Hodnota n je vždy ____ než 1. Při přechodu z řidšího do hustšího prostředí se paprsek láme ____ a platí α __ β.',
    given: [], formula: ['n = c/v'],
    steps: ['ve vakuu: n = c / v', 'větší (nebo rovno) než 1', 'ke kolmici, α > β'],
    result: 'vakuu · c/v · větší · ke kolmici · α > β' },
  { src: 'snell', t: '2 · Změna veličin při lomu', d: E1,
    task: 'Monochromatický paprsek přechází ze vzduchu (n = 1,00) do skla (n = 1,50). Jak se změní rychlost v, frekvence f a vlnová délka λ?',
    given: [['n₁', '1,00', ''], ['n₂', '1,50', '']], formula: ['v = c/n', 'v = λ·f'],
    steps: ['v: zmenší se 1,5× (na 2,0 · 10⁸ m/s), sklo je opticky hustší', 'f: nezmění se, je dána zdrojem', 'λ: zmenší se 1,5×, protože λ = v/f a v kleslo při stejném f'],
    result: 'v ↓ · f = konst. · λ ↓' },
  { src: 'snell', t: '3 · Optický klam s mincí', d: E2,
    task: 'Na dně hrnku leží mince, pozorovatel ji těsně nevidí (brání okraj). Po nalití vody se mince objeví. Vysvětlete pomocí Snellova zákona.',
    given: [], formula: ['n₁ sin α = n₂ sin β, n_voda > n_vzduch'],
    steps: ['paprsek od mince jde z vody do vzduchu = z hustšího do řidšího', 'na hladině se láme od kolmice (β > α)', 'tím se „ohne“ přes okraj hrnku do oka', 'oko vidí minci v prodloužení paprsku, tedy výš, než skutečně leží'],
    result: 'Lom od kolmice na hladině ⇒ paprsek míjí okraj hrnku a mince se zdá výš.' },
  { src: 'snell', t: '4 · Světlo v diamantu', d: E1,
    task: 'Diamant má n = 2,42. a) Vypočítejte rychlost světla v diamantu. b) Jaká je vlnová délka červeného laseru v diamantu, je-li λ₀ = 650 nm?',
    given: [['n', '2,42', ''], ['c', '3,0·10⁸', 'm/s'], ['λ₀', '650', 'nm']], formula: ['v = c/n', 'λ = λ₀/n'],
    steps: ['v = 3,0·10⁸ / 2,42 ≈ 1,24·10⁸ m/s', 'λ = 650 / 2,42 ≈ 268,6 nm'],
    result: 'v ≈ 1,24·10⁸ m/s, λ ≈ 268,6 nm',
    checks: [['v [·10⁸ m/s]', 1.24, ''], ['λ', 268.6, 'nm']] },
  { src: 'snell', t: '5 · Lom voda → sklo', d: E2,
    task: 'Paprsek dopadá z vody (n₁ = 1,33) na rozhraní se sklem (n₂ = 1,52) pod úhlem α = 40°. a) Úhel lomu β? b) Úhel odchylky δ?',
    given: [['n₁', '1,33', ''], ['n₂', '1,52', ''], ['α', '40', '°']], formula: ['n₁ sin α = n₂ sin β', 'δ = α − β'],
    steps: ['sin β = 1,33 · sin 40° / 1,52 = 1,33 · 0,6428 / 1,52 ≈ 0,5624', 'β = arcsin 0,5624 ≈ 34,2°', 'δ = 40° − 34,2° = 5,8°'],
    result: 'β ≈ 34,2°, δ ≈ 5,8° (lom ke kolmici)',
    checks: [['β', 34.2, '°'], ['δ', 5.8, '°']] },
  { src: 'snell', t: '6 · Neznámá kapalina (chyták!)', d: E2,
    task: 'Laser ze vzduchu (n = 1,00) svírá s hladinou úhel 35°. Lomený paprsek svírá s kolmicí 37,5°. a) Skutečný úhel dopadu? b) Index lomu kapaliny a o jakou kapalinu jde (voda 1,33; ethanol 1,36; glycerol 1,47; sirouhlík 1,63)?',
    given: [['úhel s hladinou', '35', '°'], ['β', '37,5', '°']], formula: ['α = 90° − úhel s hladinou', 'n₂ = n₁ sin α / sin β'],
    steps: ['úhel dopadu se měří od kolmice: α = 90° − 35° = 55°', 'n₂ = 1,00 · sin 55° / sin 37,5° = 0,8192 / 0,6088', 'n₂ ≈ 1,35 ⇒ nejblíž ethanol (1,36)'],
    result: 'α = 55°, n ≈ 1,35, ethanol',
    checks: [['α', 55, '°'], ['n', 1.35, '']] },
  { src: 'snell', t: '7 · Paprsek v akváriu', d: E3,
    task: 'Paprsek ze vzduchu (n₁ = 1,00) dopadá na skleněnou stěnu akvária (n₂ = 1,50) pod α₁ = 50°. Za stěnou je voda (n₃ = 1,33). a) β₁ ve skle a β₂ ve vodě? b) Závisí β₂ na tloušťce stěny?',
    given: [['n₁', '1,00', ''], ['n₂', '1,50', ''], ['n₃', '1,33', ''], ['α₁', '50', '°']], formula: ['n₁ sin α₁ = n₂ sin β₁ = n₃ sin β₂'],
    steps: ['sin β₁ = sin 50° / 1,50 = 0,7660 / 1,50 ≈ 0,5107 ⇒ β₁ ≈ 30,7°', 'stěny rovnoběžné ⇒ úhel dopadu na rozhraní sklo–voda je β₁', 'sin β₂ = 1,50 · sin β₁ / 1,33 = sin 50° / 1,33 ≈ 0,5760 ⇒ β₂ ≈ 35,2°', 'b) n₁ sin α₁ = n₂ sin β₁ a n₂ sin β₁ = n₃ sin β₂ ⇒ n₁ sin α₁ = n₃ sin β₂', 'b) sklo (n₂ i tloušťka) se vykrátí; tloušťka způsobí jen boční posun'],
    result: 'β₁ ≈ 30,7°, β₂ ≈ 35,2°; na tloušťce stěny nezávisí.',
    checks: [['β₁', 30.7, '°'], ['β₂', 35.2, '°']] },

  /* ── Z prezentací ── */
  { src: 'prez', t: 'Rotace rovinného zrcadla', d: E2,
    task: 'O kolik stupňů se otočí odražený paprsek, pootočíme-li rovinné zrcadlo o θ = 15°?',
    given: [['θ', '15', '°']], formula: ['α′ = α', 'otočení paprsku = 2θ'],
    steps: ['kolmice se otočí s zrcadlem o θ', 'úhel dopadu se změní o θ, úhel odrazu také o θ', 'úhel mezi dopadajícím a odraženým (2α) se změní o 2θ', '2 · 15° = 30°'],
    result: 'Odražený paprsek se otočí o 30°.', checks: [['úhel', 30, '°']] },
  { src: 'prez', t: 'Jak velké zrcadlo potřebuješ?', d: E2,
    task: 'Člověk vysoký 180 cm stojí 1 m od rovinného zrcadla. Jaká je minimální výška zrcadla, aby viděl celou postavu?',
    given: [['h', '180', 'cm'], ['d', '1', 'm (nepotřebujeme!)']], formula: ['α = α′ ⇒ podobné trojúhelníky'],
    steps: ['paprsek od nohou se odráží v bodě v polovině výšky mezi očima a nohama', 'paprsek od temene se odráží v polovině mezi očima a temenem', 'zrcadlo musí sahat mezi tyto body: (výška)/2', '180 / 2 = 90 cm, nezávisle na vzdálenosti'],
    result: '90 cm (polovina výšky), nezávisí na vzdálenosti od zrcadla.', checks: [['výška', 90, 'cm']] },
  { src: 'prez', t: 'Duté zrcadlo r = 4 cm', d: E1,
    task: 'Předmět y = 1 cm stojí a = 6 cm od vrcholu dutého zrcadla o poloměru křivosti r = 4 cm. Určete polohu obrazu a jeho vlastnosti.',
    given: [['r', '4', 'cm'], ['a', '6', 'cm'], ['y', '1', 'cm']], formula: ['f = r/2', '1/a′ = 1/f − 1/a', 'Z = −a′/a'],
    steps: ['f = 4/2 = 2 cm', '1/a′ = 1/2 − 1/6 = 2/6 ⇒ a′ = 3 cm', 'Z = −3/6 = −0,5', 'y′ = −0,5 · 1 = −0,5 cm'],
    result: 'Obraz skutečný, převrácený, zmenšený na polovinu, 3 cm před zrcadlem.',
    checks: [['a′', 3, 'cm'], ['Z', -0.5, '']] },
  { src: 'prez', t: 'Lom vzduch → voda', d: E1,
    task: 'Paprsek dopadá ze vzduchu (n₁ = 1,00) do vody (n₂ = 1,33) pod úhlem α = 35°. Určete úhel lomu β.',
    given: [['n₁', '1,00', ''], ['n₂', '1,33', ''], ['α', '35', '°']], formula: ['n₁ sin α = n₂ sin β'],
    steps: ['1,00 · sin 35° = 1,33 · sin β', 'sin β = 0,5736 / 1,33 ≈ 0,431', 'β = arcsin 0,431 ≈ 25,5°'],
    result: 'β ≈ 25,5° (lom ke kolmici)', checks: [['β', 25.5, '°']] },
  { src: 'prez', t: 'Spojka s Φ = +13,3 D', d: E2,
    task: 'Svíčka je od spojky s optickou mohutností Φ = +13,3 D vzdálena a = 30 cm. Určete vzdálenost obrazu a zvětšení.',
    given: [['Φ', '13,3', 'D'], ['a', '30', 'cm']], formula: ['f = 1/Φ', '1/a′ = 1/f − 1/a', 'Z = −a′/a'],
    steps: ['f = 1/13,3 ≈ 0,075 m = 7,5 cm', '1/a′ = 1/7,5 − 1/30 = 4/30 − 1/30 = 3/30', 'a′ = 10 cm (skutečný, za čočkou)', 'Z = −10/30 = −1/3'],
    result: 'a′ = 10 cm; obraz skutečný, převrácený, 3× zmenšený.',
    checks: [['a′', 10, 'cm'], ['Z', -1 / 3, '']] },
  { src: 'prez', t: 'Spojka: předmět 4 cm', d: E1,
    task: 'Předmět výšky 4 cm stojí 30 cm před spojkou s ohniskovou vzdáleností 20 cm. Určete polohu a výšku obrazu.',
    given: [['y', '4', 'cm'], ['a', '30', 'cm'], ['f', '+20', 'cm']], formula: ['1/a′ = 1/f − 1/a', 'y′ = Z·y'],
    steps: ['1/a′ = 1/20 − 1/30 = 1/60 ⇒ a′ = +60 cm', 'Z = −60/30 = −2', 'y′ = −2 · 4 = −8 cm'],
    result: 'Obraz 60 cm za čočkou, skutečný, převrácený, 2× zvětšený (8 cm).',
    checks: [['a′', 60, 'cm'], ['y′', -8, 'cm']] },
  { src: 'prez', t: 'Rozptylka φ = −5 D', d: E1,
    task: 'Předmět je 20 cm před rozptylkou (φ = −5 D). Určete polohu obrazu a zvětšení.',
    given: [['φ', '−5', 'D'], ['a', '20', 'cm']], formula: ['f = 1/φ', '1/a′ = 1/f − 1/a'],
    steps: ['f = 1/(−5) = −0,2 m = −20 cm', '1/a′ = −1/20 − 1/20 = −2/20 ⇒ a′ = −10 cm', 'Z = −(−10)/20 = +0,5'],
    result: 'Obraz 10 cm před čočkou; zdánlivý, vzpřímený, poloviční.',
    checks: [['a′', -10, 'cm'], ['Z', 0.5, '']] },

  /* ── Navíc ── */
  { src: 'navic', t: 'Mezní úhel sklo → vzduch', d: E1,
    task: 'Určete mezní úhel pro rozhraní sklo (n = 1,50) → vzduch. Nastane úplný odraz pro α = 45°?',
    given: [['n₁', '1,50', ''], ['n₂', '1,00', '']], formula: ['sin αₘ = n₂/n₁'],
    steps: ['sin αₘ = 1,00/1,50 = 0,667', 'αₘ = arcsin 0,667 ≈ 41,8°', '45° > 41,8° ⇒ ANO, nastane úplný odraz'],
    result: 'αₘ ≈ 41,8°; pro 45° nastane úplný odraz (využití v hranolech).', checks: [['αₘ', 41.8, '°']] },
  { src: 'navic', t: 'Rychlost a vlnová délka ve vodě', d: E1,
    task: 'Žluté světlo má ve vakuu λ₀ = 589 nm. Určete jeho rychlost a vlnovou délku ve vodě (n = 1,33).',
    given: [['λ₀', '589', 'nm'], ['n', '1,33', '']], formula: ['v = c/n', 'λ = λ₀/n'],
    steps: ['v = 3,0·10⁸ / 1,33 ≈ 2,26·10⁸ m/s', 'λ = 589 / 1,33 ≈ 443 nm'],
    result: 'v ≈ 2,26·10⁸ m/s, λ ≈ 443 nm (frekvence i barva stejné).', checks: [['v [·10⁸ m/s]', 2.26, ''], ['λ', 443, 'nm']] },
  { src: 'navic', t: 'Světlo ze Slunce', d: E1,
    task: 'Vzdálenost Země–Slunce je 1,5·10¹¹ m. Za jak dlouho k nám dorazí světlo?',
    given: [['s', '1,5·10¹¹', 'm'], ['c', '3·10⁸', 'm/s']], formula: ['t = s/c'],
    steps: ['t = 1,5·10¹¹ / 3·10⁸ = 500 s', '500 s ≈ 8,3 min'],
    result: 't = 500 s ≈ 8,3 minuty', checks: [['t', 500, 's']] },
  { src: 'navic', t: 'Lupa', d: E1,
    task: 'Spojka má optickou mohutnost +10 D. Jaké úhlové zvětšení má jako lupa?',
    given: [['φ', '10', 'D'], ['d', '25', 'cm']], formula: ['f = 1/φ', 'γ = d/f'],
    steps: ['f = 1/10 m = 10 cm', 'γ = 25/10 = 2,5'],
    result: 'γ = 2,5×', checks: [['γ', 2.5, '']] },
  { src: 'navic', t: 'Keplerův dalekohled', d: E2,
    task: 'Objektiv dalekohledu má f₁ = 100 cm, okulár f₂ = 4 cm. Určete úhlové zvětšení a přibližnou délku tubusu. Jaký je obraz?',
    given: [['f₁', '100', 'cm'], ['f₂', '4', 'cm']], formula: ['γ = f₁/f₂', 'L ≈ f₁ + f₂'],
    steps: ['γ = 100 / 4 = 25', 'L ≈ 100 + 4 = 104 cm', 'dvě spojky ⇒ obraz převrácený'],
    result: 'γ = 25×, délka ≈ 104 cm, obraz převrácený.', checks: [['γ', 25, ''], ['L', 104, 'cm']] },
  { src: 'navic', t: 'Brýle pro krátkozrakého', d: E2,
    task: 'Krátkozraký člověk vidí ostře nejdál do 50 cm. Jakou optickou mohutnost musí mít brýle, aby viděl ostře do nekonečna?',
    given: [['daleký bod', '50', 'cm']], formula: ['φ = 1/f'],
    steps: ['brýle musí z předmětu v nekonečnu udělat zdánlivý obraz ve vzdálenosti 50 cm před okem', 'a = ∞ ⇒ a′ = f ⇒ f = −50 cm = −0,5 m', 'φ = 1/(−0,5) = −2 D (rozptylka)'],
    result: 'φ = −2 D (rozptylka)', checks: [['φ', -2, 'D']] },
];

function Problem({ p, n }) {
  const [show, setShow] = useState(false);
  const [vals, setVals] = useState({});
  const [res, setRes] = useState({});
  const check = () => {
    const r = {};
    (p.checks || []).forEach(([l, ans, , abs], i) => { r[i] = close(parseNum(vals[i]), ans, abs); });
    setRes(r);
  };
  return (
    <div className="box tk prob">
      <div className="probHead">
        <span className="mono pnum">{String(n).padStart(2, '0')}</span>
        <span className="probT">{p.t}</span>
        <span className="badge" style={{ color: p.d[1], borderColor: p.d[1] }}>{p.d[0]}</span>
      </div>
      <div className="probTask">{p.task}</div>
      {p.fig === 'axis' && <AxisPointsFig />}
      {p.fig === 'lens' && <div className="grid2"><LensChoiceFig type="spojka" /><LensChoiceFig type="rozptylka" /></div>}
      {p.checks && (
        <div className="chks">
          <div className="mono small dim">ZKONTROLUJ SVŮJ VÝSLEDEK (desetinná čárka i tečka OK, zlomek 1/3 taky)</div>
          {p.checks.map(([l, , u], i) => (
            <div key={i} className="chk">
              <span className="mono chkL">{l} =</span>
              <input className="inp" value={vals[i] || ''} onChange={e => setVals(v => ({ ...v, [i]: e.target.value }))} onKeyDown={e => e.key === 'Enter' && check()} />
              <span className="mono dim">{u}</span>
              {res[i] !== undefined && <span style={{ color: res[i] ? OK : BAD }}>{res[i] ? '✔ správně' : '✘ zkus znovu'}</span>}
            </div>
          ))}
          <button className="btn btnS" style={{ marginTop: 10 }} onClick={check}>Zkontrolovat</button>
        </div>
      )}
      <button className={'btn' + (show ? '' : ' btnA')} onClick={() => setShow(!show)}>{show ? 'Skrýt řešení' : '📐 Zobrazit řešení'}</button>
      {show && (
        <div className="sol">
          {p.given.length > 0 && <div className="solSec"><div className="mono solL">1 · ZADÁNO</div><div className="given">{p.given.map(([s, v, u], i) => <span key={i} className="gv"><Q s={s} v={v} u={u} /></span>)}</div></div>}
          <div className="solSec"><div className="mono solL">2 · VZORCE</div>{p.formula.map((f, i) => <F key={i} sm>{f}</F>)}</div>
          <div className="solSec"><div className="mono solL">3 · POSTUP</div><ol className="steps">{p.steps.map((s, i) => <li key={i} style={{ animationDelay: `${i * 0.12}s` }}>{s}</li>)}</ol></div>
          <div className="solSec"><div className="mono solL">4 · VÝSLEDEK</div><div className="result">{p.result}</div></div>
        </div>
      )}
    </div>
  );
}

function ProblemsTab() {
  const [src, setSrc] = useState('test');
  const list = PROBLEMS.filter(p => p.src === src);
  return (
    <>
      <div className="seg">
        {SOURCES.map(([k, l]) => <button key={k} className={'segB' + (src === k ? ' on' : '')} onClick={() => setSrc(k)}>{l} <span className="mono dim small">{PROBLEMS.filter(p => p.src === k).length}</span></button>)}
      </div>
      {src === 'test' && <Note>Tohle je list „Příprava na test – Paprsková optika“ od p. profesorky. <b>Nejdůležitější sekce</b>: test bude podle všeho vypadat podobně. Nejdřív to zkus sám, pak si otevři řešení.</Note>}
      <div key={src}>{list.map((p, i) => <Problem key={p.t} p={p} n={i + 1} />)}</div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   TRENAŽÉR — náhodné příklady
   ═══════════════════════════════════════════════════════════════════ */
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function genImaging() {
  const el = pick(['dute', 'vypukle', 'spojka', 'rozptylka']);
  const E = ELEMS[el];
  let fAbs, given;
  if (!E.mirror && Math.random() < 0.45) {
    fAbs = pick([10, 20, 25, 40, 50]);
    given = { kind: 'phi', text: `φ = ${E.sign > 0 ? '+' : '−'}${fmt(100 / fAbs, 1)} D` };
  } else if (E.mirror && Math.random() < 0.5) {
    fAbs = pick([10, 12, 15, 20, 25, 30]);
    given = { kind: 'r', text: `r = ${2 * fAbs} cm` };
  } else {
    fAbs = pick([10, 12, 15, 20, 24, 25, 30, 40]);
    given = { kind: 'f', text: `|f| = ${fAbs} cm` };
  }
  let a;
  do { a = pick([5, 6, 8, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 50, 60, 75, 80, 90, 100]); } while (a === fAbs);
  const y = pick([1, 2, 3, 4, 5]);
  const f = E.sign * fAbs;
  const { ap, Z } = imaging(a, f);
  return { el, E, fAbs, f, a, y, ap, Z, given };
}
function genSnell() {
  if (Math.random() < 0.3) {
    let i1, i2;
    do { i1 = 1 + Math.floor(Math.random() * 7); i2 = Math.floor(Math.random() * i1); } while (MEDIA[i1][1] <= MEDIA[i2][1]);
    return { kind: 'crit', i1, i2, ans: Math.asin(MEDIA[i2][1] / MEDIA[i1][1]) / DEG };
  }
  const i1 = Math.floor(Math.random() * MEDIA.length);
  let i2; do { i2 = Math.floor(Math.random() * MEDIA.length); } while (i2 === i1);
  const al = pick([15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70]);
  const sb = MEDIA[i1][1] * Math.sin(al * DEG) / MEDIA[i2][1];
  return { kind: 'lom', i1, i2, al, sb, tir: sb > 1, ans: sb > 1 ? NaN : Math.asin(sb) / DEG };
}

function Trainer() {
  const [mode, setMode] = useState('zob');
  const [score, setScore] = useState({ ok: 0, all: 0 });
  return (
    <>
      <div className="seg">
        <button className={'segB' + (mode === 'zob' ? ' on' : '')} onClick={() => setMode('zob')}>🪞 Zobrazovací rovnice</button>
        <button className={'segB' + (mode === 'lom' ? ' on' : '')} onClick={() => setMode('lom')}>🌊 Lom a mezní úhel</button>
      </div>
      <div className="box tk pad scoreBar">
        <span className="mono label" style={{ margin: 0 }}>SKÓRE</span>
        <span className="mono"><span className="yl huge2">{score.ok}</span> / {score.all}</span>
        <div className="bar"><div style={{ width: score.all ? `${(score.ok / score.all) * 100}%` : 0 }} /></div>
      </div>
      {mode === 'zob' ? <TrainImaging onScore={ok => setScore(s => ({ ok: s.ok + (ok ? 1 : 0), all: s.all + 1 }))} />
        : <TrainSnell onScore={ok => setScore(s => ({ ok: s.ok + (ok ? 1 : 0), all: s.all + 1 }))} />}
    </>
  );
}

function TrainImaging({ onScore }) {
  const [p, setP] = useState(genImaging);
  const [inA, setInA] = useState(''), [inZ, setInZ] = useState('');
  const [pr, setPr] = useState({ real: null, inv: null, size: null });
  const [done, setDone] = useState(null);
  const [sol, setSol] = useState(false);
  const truth = describe(p.ap, p.Z);
  const next = () => { setP(genImaging()); setInA(''); setInZ(''); setPr({ real: null, inv: null, size: null }); setDone(null); setSol(false); };
  const check = () => {
    const okA = close(parseNum(inA), p.ap), okZ = close(parseNum(inZ), p.Z);
    const okP = pr.real === truth[0] && pr.inv === truth[1] && pr.size === truth[2];
    setDone({ okA, okZ, okP });
    onScore(okA && okZ && okP);
  };
  const fLine = p.given.kind === 'phi' ? `f = 1/φ = ${fmt(p.f / 100, 2)} m = ${fmt(p.f, 1)} cm` : p.given.kind === 'r' ? `f = r/2 = ${fmt(p.f, 1)} cm${p.f < 0 ? ' (vypuklé ⇒ minus)' : ''}` : `f = ${fmt(p.f, 1)} cm${p.f < 0 ? ' (záporné!)' : ''}`;
  const Opt = ({ k, v }) => <button className={'mb' + (pr[k] === v ? ' on' : '')} onClick={() => !done && setPr(o => ({ ...o, [k]: v }))}>{v}</button>;
  return (
    <div className="box tk prob">
      <div className="probHead"><span className="probT">{p.E.icon} {p.E.name}</span><span className="badge" style={{ color: CY, borderColor: CY }}>náhodný příklad</span></div>
      <div className="probTask">{p.E.name} má <span className="mono yl">{p.given.text}</span>. Předmět vysoký <span className="mono yl">{p.y} cm</span> je ve vzdálenosti <span className="mono yl">a = {p.a} cm</span>. Urči obrazovou vzdálenost a′, příčné zvětšení Z a vlastnosti obrazu.</div>
      <div className="chks">
        <div className="chk"><span className="mono chkL">a′ =</span><input className="inp" value={inA} onChange={e => setInA(e.target.value)} /><span className="mono dim">cm</span>{done && <span style={{ color: done.okA ? OK : BAD }}>{done.okA ? '✔' : `✘ ${fmt(p.ap, 2)}`}</span>}</div>
        <div className="chk"><span className="mono chkL">Z =</span><input className="inp" value={inZ} onChange={e => setInZ(e.target.value)} />{done && <span style={{ color: done.okZ ? OK : BAD }}>{done.okZ ? '✔' : `✘ ${fmt(p.Z, 3)}`}</span>}</div>
        <div className="propRow"><Opt k="real" v="skutečný" /><Opt k="real" v="zdánlivý" /></div>
        <div className="propRow"><Opt k="inv" v="převrácený" /><Opt k="inv" v="přímý" /></div>
        <div className="propRow"><Opt k="size" v="zvětšený" /><Opt k="size" v="zmenšený" /><Opt k="size" v="stejně velký" /></div>
        {done && <div style={{ color: done.okP ? OK : BAD, marginTop: 6 }}>{done.okP ? '✔ vlastnosti správně' : `✘ správně: ${truth.join(', ')}`}</div>}
      </div>
      <div className="btnRow">
        {!done && <button className="btn btnA" onClick={check}>Zkontrolovat</button>}
        <button className="btn" onClick={() => setSol(!sol)}>{sol ? 'Skrýt postup' : '📐 Postup'}</button>
        <button className="btn" onClick={next}>🎲 Další příklad</button>
      </div>
      {sol && (
        <div className="sol">
          <ol className="steps">
            {[fLine, `1/a′ = 1/f − 1/a = 1/${fmt(p.f, 1)} − 1/${p.a}`, `a′ = a·f/(a − f) = ${p.a}·${p.f < 0 ? '(' + fmt(p.f, 1) + ')' : fmt(p.f, 1)}/(${p.a} ${p.f < 0 ? '+ ' + fmt(-p.f, 1) : '− ' + fmt(p.f, 1)}) = ${fmt(p.ap, 2)} cm`, `Z = −a′/a = −(${fmt(p.ap, 2)})/${p.a} = ${fmt(p.Z, 3)}`, `y′ = Z·y = ${fmt(p.Z * p.y, 2)} cm`, `⇒ ${truth.join(', ')}`].map((s, i) => <li key={i} style={{ animationDelay: `${i * 0.12}s` }}>{s}</li>)}
          </ol>
          <div className="small dim">Tip: a′ = a·f/(a − f) je jen přepsaná zobrazovací rovnice, rychlá kontrola na kalkulačce.</div>
        </div>
      )}
    </div>
  );
}

function TrainSnell({ onScore }) {
  const [p, setP] = useState(genSnell);
  const [inp, setInp] = useState(''), [tirSel, setTirSel] = useState(false);
  const [done, setDone] = useState(null), [sol, setSol] = useState(false);
  const n1 = MEDIA[p.i1], n2 = MEDIA[p.i2];
  const next = () => { setP(genSnell()); setInp(''); setTirSel(false); setDone(null); setSol(false); };
  const check = () => {
    let ok;
    if (p.kind === 'lom' && p.tir) ok = tirSel;
    else ok = !tirSel && close(parseNum(inp), p.ans);
    setDone(ok); onScore(ok);
  };
  return (
    <div className="box tk prob">
      <div className="probHead"><span className="probT">{p.kind === 'crit' ? '🔁 Mezní úhel' : '🌊 Úhel lomu'}</span><span className="badge" style={{ color: CY, borderColor: CY }}>náhodný příklad</span></div>
      <div className="probTask">
        {p.kind === 'crit'
          ? <>Světlo přechází z prostředí <b>{n1[0]}</b> (n₁ = {fN(n1[1])}) do prostředí <b>{n2[0]}</b> (n₂ = {fN(n2[1])}). Urči <b>mezní úhel αₘ</b>.</>
          : <>Paprsek dopadá z prostředí <b>{n1[0]}</b> (n₁ = {fN(n1[1])}) na rozhraní s prostředím <b>{n2[0]}</b> (n₂ = {fN(n2[1])}) pod úhlem <span className="mono yl">α = {p.al}°</span>. Urči úhel lomu β (nebo označ úplný odraz).</>}
      </div>
      <div className="chks">
        <div className="chk"><span className="mono chkL">{p.kind === 'crit' ? 'αₘ' : 'β'} =</span><input className="inp" value={inp} onChange={e => setInp(e.target.value)} disabled={tirSel} /><span className="mono dim">°</span></div>
        {p.kind === 'lom' && <div className="propRow"><button className={'mb' + (tirSel ? ' on' : '')} onClick={() => !done && setTirSel(!tirSel)}>nastane úplný odraz</button></div>}
        {done !== null && <div style={{ color: done ? OK : BAD, marginTop: 6 }}>{done ? '✔ správně' : `✘ správně: ${p.kind === 'lom' && p.tir ? 'úplný odraz' : fmt(p.ans, 1) + '°'}`}</div>}
      </div>
      <div className="btnRow">
        {done === null && <button className="btn btnA" onClick={check}>Zkontrolovat</button>}
        <button className="btn" onClick={() => setSol(!sol)}>{sol ? 'Skrýt postup' : '📐 Postup'}</button>
        <button className="btn" onClick={next}>🎲 Další příklad</button>
      </div>
      {sol && (
        <div className="sol"><ol className="steps">
          {(p.kind === 'crit'
            ? [`n₁ > n₂ ⇒ úplný odraz je možný`, `sin αₘ = n₂/n₁ = ${fN(n2[1])}/${fN(n1[1])} = ${fmt(n2[1] / n1[1], 4)}`, `αₘ = arcsin(${fmt(n2[1] / n1[1], 4)}) ≈ ${fmt(p.ans, 1)}°`]
            : [`n₁ · sin α = n₂ · sin β`, `sin β = n₁ · sin α / n₂ = ${fN(n1[1])} · ${fmt(Math.sin(p.al * DEG), 4)} / ${fN(n2[1])} = ${fmt(p.sb, 4)}`, p.tir ? 'sin β > 1 ⇒ nemá řešení ⇒ ÚPLNÝ ODRAZ' : `β = arcsin(${fmt(p.sb, 4)}) ≈ ${fmt(p.ans, 1)}° (${n1[1] < n2[1] ? 'ke kolmici' : 'od kolmice'})`]
          ).map((s, i) => <li key={i} style={{ animationDelay: `${i * 0.12}s` }}>{s}</li>)}
        </ol></div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   KVÍZ — Quiz Engine (logika ze šablony, vzhled Blueprint)
   ═══════════════════════════════════════════════════════════════════ */
const QUESTIONS = [
  { question: 'Jaká je přibližná rychlost světla ve vakuu?', type: 'single', options: ['3 · 10⁸ m/s', '3 · 10⁵ m/s', '3 · 10⁸ km/s', '340 m/s'], correct: [0], explanation: 'c = 299 792 458 m/s ≈ 3 · 10⁸ m/s (= 300 000 km/s). 340 m/s je rychlost zvuku.' },
  { question: 'Které veličiny se při přechodu světla ze vzduchu do skla ZMENŠÍ?', type: 'multi', options: ['rychlost', 'vlnová délka', 'frekvence', 'barva'], correct: [0, 1], explanation: 'v = c/n klesne, λ = v/f klesne. Frekvence je dána zdrojem a nemění se, proto se nemění ani barva.' },
  { question: 'Absolutní index lomu je definován jako:', type: 'single', options: ['n = c / v', 'n = v / c', 'n = sin β / sin α', 'n = λ · f'], correct: [0], explanation: 'n = c/v: kolikrát je světlo v látce pomalejší než ve vakuu. Proto n ≥ 1.', tip: 'Velké c nahoře: n je vždy aspoň 1.' },
  { question: 'Látka má n = 2. Jakou rychlostí se v ní šíří světlo?', type: 'single', options: ['1,5 · 10⁸ m/s', '6 · 10⁸ m/s', '3 · 10⁸ m/s', '2 · 10⁸ m/s'], correct: [0], explanation: 'v = c/n = 3·10⁸ / 2 = 1,5·10⁸ m/s.' },
  { question: 'Který princip říká, že dráha paprsku je vratná (prohodíme zdroj a pozorovatele)?', type: 'single', options: ['záměnnost chodu paprsků', 'nezávislost chodu paprsků', 'Fermatův princip', 'přímočaré šíření'], correct: [0], explanation: 'Princip záměnnosti chodu paprsků. Využívá se v úloze s body A a B na ose dutého zrcadla.' },
  { question: 'Fermatův princip říká, že světlo se mezi dvěma body šíří po dráze:', type: 'single', options: ['která trvá nejkratší čas', 'která je geometricky nejkratší', 'která má nejmenší úhel lomu', 'kolmé k rozhraní'], correct: [0], explanation: 'Rozhoduje ČAS, ne délka. Proto se paprsek láme: v pomalejším prostředí jde kratší cestou.' },
  { question: 'Paprsek svírá s plochou rovinného zrcadla úhel 30°. Jaký je úhel odrazu?', type: 'single', options: ['60°', '30°', '120°', '90°'], correct: [0], explanation: 'Úhly se měří od kolmice: α = 90° − 30° = 60° = α′.', tip: 'Vždy si nakresli kolmici!' },
  { question: 'Které vlastnosti má obraz v rovinném zrcadle?', type: 'multi', options: ['zdánlivý', 'stejně velký', 'stranově převrácený', 'převrácený vzhůru nohama', 'skutečný'], correct: [0, 1, 2], explanation: 'Rovinné zrcadlo: zdánlivý, přímý, stejně velký, stranově (pravolevě) převrácený, stejně daleko za zrcadlem.' },
  { question: 'Rovinné zrcadlo pootočíme o 10°. O kolik se otočí odražený paprsek?', type: 'single', options: ['20°', '10°', '5°', '40°'], correct: [0], explanation: 'Odražený paprsek se otočí o 2θ = 20°.' },
  { question: 'Světlo přechází ze skla do vzduchu. Jak se láme?', type: 'single', options: ['od kolmice, β > α', 'ke kolmici, β < α', 'neláme se', 'vždy nastane úplný odraz'], correct: [0], explanation: 'Z hustšího do řidšího ⇒ od kolmice. Úplný odraz nastane jen pro α > αₘ.' },
  { question: 'Snellův zákon lomu správně zapsaný:', type: 'single', options: ['n₁ · sin α = n₂ · sin β', 'n₁ · sin β = n₂ · sin α', 'n₁ · α = n₂ · β', 'sin α / sin β = n₁ / n₂'], correct: [0], explanation: 'n₁ sin α = n₂ sin β, tedy sin α / sin β = n₂ / n₁ (pozor na obrácený poměr!).' },
  { question: 'Kdy může nastat úplný (totální) odraz?', type: 'multi', options: ['světlo jde z opticky hustšího do řidšího prostředí', 'úhel dopadu je větší než mezní úhel', 'světlo jde ze vzduchu do vody', 'úhel dopadu je 0°'], correct: [0, 1], explanation: 'Obě podmínky současně: n₁ > n₂ a α > αₘ, kde sin αₘ = n₂/n₁.' },
  { question: 'Co NEVYUŽÍVÁ úplný odraz?', type: 'single', options: ['lupa', 'optické vlákno', 'endoskop', 'odrazný hranol v dalekohledu'], correct: [0], explanation: 'Lupa funguje na lomu světla spojkou. Ostatní využívají totální odraz.' },
  { question: 'Proč se mince na dně hrnku po nalití vody „objeví“?', type: 'single', options: ['paprsek se na hladině láme od kolmice a ohne se přes okraj', 'voda světlo zesílí', 'paprsek se láme ke kolmici', 'nastane úplný odraz na hladině'], correct: [0], explanation: 'Voda → vzduch = hustší → řidší ⇒ lom od kolmice; paprsek se dostane přes okraj hrnku do oka.' },
  { question: 'Jaký je vztah mezi ohniskovou vzdáleností a poloměrem křivosti kulového zrcadla?', type: 'single', options: ['f = r/2', 'f = 2r', 'f = r', 'f = 1/r'], correct: [0], explanation: 'Ohnisko leží v polovině mezi středem křivosti C a vrcholem V.' },
  { question: 'Zobrazovací rovnice kulového zrcadla i tenké čočky:', type: 'single', options: ['1/a + 1/a′ = 1/f', 'a + a′ = f', '1/a − 1/a′ = 1/f', 'a · a′ = f'], correct: [0], explanation: '1/a + 1/a′ = 1/f (u zrcadla navíc = 2/r).' },
  { question: 'Vyšlo a′ = −20 cm. Co to znamená?', type: 'single', options: ['obraz je zdánlivý', 'obraz je skutečný', 'obraz je převrácený', 'výpočet je chybný'], correct: [0], explanation: 'a′ < 0 ⇒ zdánlivý obraz (u zrcadla za ním, u čočky před ní na straně předmětu).' },
  { question: 'Příčné zvětšení vyšlo Z = −2. Obraz je:', type: 'single', options: ['převrácený, 2× zvětšený', 'přímý, 2× zvětšený', 'převrácený, 2× zmenšený', 'zdánlivý, 2× zvětšený'], correct: [0], explanation: 'Z < 0 ⇒ převrácený (a tedy skutečný), |Z| = 2 > 1 ⇒ zvětšený.' },
  { question: 'Které prvky mají zápornou ohniskovou vzdálenost?', type: 'multi', options: ['vypuklé zrcadlo', 'rozptylka', 'duté zrcadlo', 'spojka'], correct: [0, 1], explanation: 'Vypuklé zrcadlo a rozptylka mají zdánlivé ohnisko ⇒ f < 0, φ < 0.' },
  { question: 'Předmět je před dutým zrcadlem ve vzdálenosti větší než 2f. Obraz je:', type: 'single', options: ['skutečný, převrácený, zmenšený', 'skutečný, převrácený, zvětšený', 'zdánlivý, přímý, zvětšený', 'zdánlivý, přímý, zmenšený'], correct: [0], explanation: 'a > 2f ⇒ obraz mezi F a C, skutečný, převrácený, zmenšený (jako fotoaparát).' },
  { question: 'Kam musíš dát předmět před spojku, aby vznikl zdánlivý zvětšený obraz (lupa)?', type: 'single', options: ['mezi ohnisko a čočku (a < f)', 'mezi f a 2f', 'do 2f', 'za 2f'], correct: [0], explanation: 'a < f ⇒ zdánlivý, přímý, zvětšený obraz. Tak funguje lupa.' },
  { question: 'Které prvky dokážou vytvořit zdánlivý a zmenšený obraz?', type: 'multi', options: ['vypuklé zrcadlo', 'rozptylka', 'duté zrcadlo', 'spojka'], correct: [0, 1], explanation: 'Jen vypuklé zrcadlo a rozptylka. Duté zrcadlo a spojka dávají zdánlivý obraz jen zvětšený (a < f).' },
  { question: 'Obraz vytvořený vypuklým zrcadlem je vždy:', type: 'single', options: ['zdánlivý, přímý, zmenšený', 'skutečný, převrácený, zmenšený', 'zdánlivý, přímý, zvětšený', 'záleží na poloze předmětu'], correct: [0], explanation: 'Vypuklé zrcadlo (stejně jako rozptylka) dává pro každou polohu předmětu zdánlivý, přímý, zmenšený obraz.' },
  { question: 'Paprsek procházející předmětovým ohniskem F spojky se za čočkou láme:', type: 'single', options: ['rovnoběžně s optickou osou', 'do obrazového ohniska F′', 'bez změny směru', 'zpět do F'], correct: [0], explanation: 'Paprsek přes F → rovnoběžně s osou. Rovnoběžný s osou → do F′. Optickým středem → beze změny.' },
  { question: 'Paprsek procházející středem křivosti C dutého zrcadla se odrazí:', type: 'single', options: ['zpět po stejné přímce', 'do ohniska', 'rovnoběžně s osou', 'souměrně podle osy'], correct: [0], explanation: 'Paprsek přes C dopadá kolmo na plochu zrcadla (je to poloměr), proto se vrací stejnou cestou.' },
  { question: 'Optická mohutnost čočky s f = 25 cm je:', type: 'single', options: ['+4 D', '+0,04 D', '+25 D', '+2,5 D'], correct: [0], explanation: 'φ = 1/f = 1/0,25 m = 4 D. Ohnisková vzdálenost musí být v metrech!' },
  { question: 'Zakryjeme horní polovinu spojky, která promítá obraz na stínítko. Co se stane?', type: 'single', options: ['obraz zůstane celý, jen ztmavne', 'zmizí horní polovina obrazu', 'zmizí dolní polovina obrazu', 'obraz se rozmaže'], correct: [0], explanation: 'Každým bodem nezakryté části prochází světlo ze všech bodů předmětu, obraz je celý, jen má méně světla.' },
  { question: 'Skleněnou spojku a duté zrcadlo ponoříme do vody. Co se stane s ohniskovými vzdálenostmi?', type: 'single', options: ['f čočky vzroste, f zrcadla se nezmění', 'obě vzrostou', 'f čočky klesne, f zrcadla vzroste', 'nic se nezmění'], correct: [0], explanation: 'Menší rozdíl indexů lomu sklo–voda ⇒ slabší lom ⇒ delší f čočky. Odraz na prostředí nezávisí.' },
  { question: 'Lze obraz vytvořený rozptylkou zachytit na stínítko?', type: 'single', options: ['ne, je vždy zdánlivý', 'ano, pokud je předmět za 2f', 'ano, vždy', 'jen pokud je předmět v ohnisku'], correct: [0], explanation: 'Za rozptylkou se paprsky rozbíhají a skutečně se neprotnou; obraz je zdánlivý.' },
  { question: 'Krátkozrakost se koriguje:', type: 'single', options: ['rozptylkou', 'spojkou', 'vypuklým zrcadlem', 'není možné ji korigovat'], correct: [0], explanation: 'Krátkozraké oko láme moc ⇒ obraz před sítnicí ⇒ rozptylka (−). Dalekozrakost ⇒ spojka (+).' },
  { question: 'Který dalekohled dává PŘÍMÝ obraz?', type: 'single', options: ['Galileův (okulár rozptylka)', 'Keplerův (dvě spojky)', 'oba', 'žádný'], correct: [0], explanation: 'Galileův (divadelní kukátko) má okulár rozptylku ⇒ přímý obraz. Keplerův ⇒ převrácený.' },
  { question: 'Úhlové zvětšení Keplerova dalekohledu je:', type: 'single', options: ['γ = f_obj / f_ok', 'γ = f_ok / f_obj', 'γ = d / f', 'γ = f_obj · f_ok'], correct: [0], explanation: 'γ = f₁/f₂: dlouhý objektiv, krátký okulár. Lupa má γ = d/f.' },
  { question: 'Kde vzniká obraz na sítnici a jaký je?', type: 'single', options: ['skutečný, převrácený, zmenšený', 'zdánlivý, přímý, zmenšený', 'skutečný, přímý, zvětšený', 'zdánlivý, převrácený'], correct: [0], explanation: 'Oko funguje jako spojka s předmětem daleko za 2f ⇒ skutečný, převrácený, zmenšený obraz; mozek ho „otočí“.' },
  { question: 'Duté zrcadlo f = 20 cm, předmět 30 cm. Kde vznikne obraz?', type: 'single', options: ['60 cm před zrcadlem', '12 cm před zrcadlem', '60 cm za zrcadlem', '10 cm před zrcadlem'], correct: [0], explanation: '1/a′ = 1/20 − 1/30 = 1/60 ⇒ a′ = +60 cm, skutečný obraz před zrcadlem.' },
];

function QuizEngine({ questions, accentColor = CY }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState({});
  const [pendingMulti, setPendingMulti] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [shuffleKey, setShuffleKey] = useState(0);
  const shuffledQuestions = useMemo(() => shuffleQuestions(questions), [questions, shuffleKey]);
  const q = shuffledQuestions[idx];
  const isMulti = q.type === 'multi';
  const isRevealed = !!revealed[idx];
  const myAnswer = answers[idx] || [];
  const isCorrect = isRevealed && arrEqual(myAnswer, q.correct);
  const score = shuffledQuestions.filter((q, i) => revealed[i] && arrEqual(answers[i] || [], q.correct)).length;
  const pct = Math.round((score / shuffledQuestions.length) * 100);
  const goTo = useCallback((i) => { setIdx(i); setPendingMulti(shuffledQuestions[i].type === 'multi' ? (answers[i] || []) : []); }, [answers, shuffledQuestions]);
  const handleSingleSelect = useCallback((optionIdx) => { if (isRevealed) return; setAnswers(prev => ({ ...prev, [idx]: [optionIdx] })); setRevealed(prev => ({ ...prev, [idx]: true })); }, [idx, isRevealed]);
  const toggleMulti = useCallback((optionIdx) => { if (isRevealed) return; setPendingMulti(prev => prev.includes(optionIdx) ? prev.filter(i => i !== optionIdx) : [...prev, optionIdx]); }, [isRevealed]);
  const submitMulti = useCallback(() => { if (pendingMulti.length === 0) return; setAnswers(prev => ({ ...prev, [idx]: [...pendingMulti] })); setRevealed(prev => ({ ...prev, [idx]: true })); }, [idx, pendingMulti]);
  const restart = useCallback(() => { setIdx(0); setAnswers({}); setRevealed({}); setPendingMulti([]); setShowResults(false); setShuffleKey(k => k + 1); }, []);

  if (showResults) {
    const msg = pct >= 90 ? 'Výborně! Máš to perfektně zvládnuté!' : pct >= 70 ? 'Dobře! Téměř máš vše zvládnuté.' : pct >= 50 ? 'Mohlo by to být lepší, ale jdeš správným směrem.' : 'Potřebuješ více přípravy. Opakuj a bude to!';
    return (
      <div style={S.resultsWrap}>
        <div className="box tk" style={S.resultsCard}>
          <div className="mono label">VÝSLEDEK</div>
          <div style={S.resultsScore}>{score} / {shuffledQuestions.length}</div>
          <div style={S.resultsPct}>{pct} %</div>
          <div style={S.resultsMsg}>{msg}</div>
          <button style={{ ...S.btn, background: accentColor + '22', border: `1px solid ${accentColor}`, color: accentColor }} onClick={restart}>Začít znovu</button>
        </div>
      </div>
    );
  }
  const activeSet = isMulti ? (isRevealed ? myAnswer : pendingMulti) : myAnswer;
  return (
    <div style={S.wrap}>
      <div style={S.dotBar}>
        {shuffledQuestions.map((_, i) => {
          let bg = '#2a3f55';
          if (i === idx) bg = accentColor;
          else if (revealed[i]) bg = arrEqual(answers[i] || [], shuffledQuestions[i].correct) ? '#22c55e' : '#ef4444';
          return <div key={i} onClick={() => goTo(i)} title={`Otázka ${i + 1}`} style={{ ...S.dot, background: bg }} />;
        })}
      </div>
      <div className="box tk" style={S.card}>
        <div style={S.qNum}>OTÁZKA {idx + 1} / {shuffledQuestions.length}{isMulti ? ' · více správných odpovědí' : ''}</div>
        <div style={S.qText}>{q.question}</div>
        <div style={S.optionsList}>
          {q.options.map((opt, i) => {
            let border = '1px solid #2f6f9f', bg = 'rgba(13,27,42,.6)';
            if (isRevealed) {
              if (q.correct.includes(i)) { bg = 'rgba(34,197,94,0.15)'; border = '1px solid #22c55e'; }
              else if (activeSet.includes(i)) { bg = 'rgba(239,68,68,0.15)'; border = '1px solid #ef4444'; }
            } else if (activeSet.includes(i)) { bg = accentColor + '18'; border = `1px solid ${accentColor}`; }
            return (
              <div key={i} style={{ ...S.option, background: bg, border }} onClick={() => isMulti ? toggleMulti(i) : handleSingleSelect(i)}>
                {isMulti && <span style={S.checkbox}>{activeSet.includes(i) ? '☑' : '☐'}</span>}
                <span>{opt}</span>
              </div>
            );
          })}
        </div>
        {isMulti && !isRevealed && <button style={{ ...S.btn, opacity: pendingMulti.length === 0 ? 0.4 : 1 }} onClick={submitMulti} disabled={pendingMulti.length === 0}>Potvrdit</button>}
        {isRevealed && (
          <div style={{ ...S.feedback, borderColor: isCorrect ? '#22c55e' : '#ef4444' }}>
            <div style={S.feedbackHeader}>{isCorrect ? '✔ Správně!' : '✘ Špatně'}</div>
            {!isCorrect && <div style={S.feedbackCorrect}>Správná odpověď: {q.correct.map(i => q.options[i]).join(', ')}</div>}
            <div style={S.feedbackExplanation}>{q.explanation}</div>
            {q.tip && <div style={S.feedbackTip}>Tip: {q.tip}</div>}
          </div>
        )}
      </div>
      <div style={S.navRow}>
        <button style={{ ...S.btn, opacity: idx === 0 ? 0.4 : 1 }} onClick={() => goTo(idx - 1)} disabled={idx === 0}>← Předchozí</button>
        {idx < shuffledQuestions.length - 1
          ? <button style={S.btn} onClick={() => goTo(idx + 1)}>Další →</button>
          : <button style={{ ...S.btn, background: accentColor + '22', border: `1px solid ${accentColor}`, color: accentColor }} onClick={() => setShowResults(true)}>Výsledky →</button>}
      </div>
    </div>
  );
}
function shuffleArray(array) { const s = [...array]; for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s; }
function shuffleQuestions(questions) {
  return questions.map(q => { const ind = shuffleArray(q.options.map((_, i) => i)); return { ...q, options: ind.map(i => q.options[i]), correct: q.correct.map(o => ind.indexOf(o)) }; });
}
function arrEqual(a, b) { if (!a || !b) return false; const sa = [...a].sort((x, y) => x - y), sb = [...b].sort((x, y) => x - y); return sa.length === sb.length && sa.every((v, i) => v === sb[i]); }
const S = {
  wrap: { display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '720px', margin: '0 auto' },
  dotBar: { display: 'flex', gap: '7px', justifyContent: 'center', flexWrap: 'wrap' },
  dot: { width: '20px', height: '20px', cursor: 'pointer', transition: 'background 0.4s linear', border: '1px solid #0d1b2a' },
  card: { padding: '24px', transition: 'all 0.4s linear' },
  qNum: { color: '#9fb6cc', fontSize: '13px', marginBottom: '8px', fontFamily: "'IBM Plex Mono',monospace", letterSpacing: '.05em' },
  qText: { color: '#fff', fontSize: '19px', fontWeight: 600, lineHeight: 1.5, marginBottom: '20px' },
  optionsList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  option: { padding: '12px 16px', minHeight: '46px', color: '#e3eef8', cursor: 'pointer', transition: 'all 0.4s linear', display: 'flex', alignItems: 'center', gap: '10px', userSelect: 'none', fontSize: '16px' },
  checkbox: { fontSize: '18px', minWidth: '20px', color: '#5ac8fa' },
  btn: { marginTop: '12px', padding: '10px 22px', minHeight: '44px', background: 'transparent', border: '1px solid #2f6f9f', color: '#e3eef8', cursor: 'pointer', fontSize: '15px', transition: 'all 0.4s linear', fontFamily: 'inherit' },
  feedback: { marginTop: '20px', padding: '16px', border: '1px solid', borderLeftWidth: '4px', background: 'rgba(0,0,0,.2)' },
  feedbackHeader: { color: '#fff', fontWeight: 700, fontSize: '17px', marginBottom: '8px' },
  feedbackCorrect: { color: '#86efac', fontSize: '15px', marginBottom: '6px' },
  feedbackExplanation: { color: '#cfe0ef', fontSize: '16px', lineHeight: 1.6 },
  feedbackTip: { color: '#ffd166', fontSize: '15px', marginTop: '8px', fontStyle: 'italic' },
  navRow: { display: 'flex', justifyContent: 'space-between' },
  resultsWrap: { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '280px' },
  resultsCard: { textAlign: 'center', padding: '40px 48px' },
  resultsScore: { color: '#ffd166', fontSize: '52px', fontWeight: 700, lineHeight: 1.1, fontFamily: "'IBM Plex Mono',monospace" },
  resultsPct: { color: '#9fb6cc', fontSize: '22px', marginBottom: '16px', fontFamily: "'IBM Plex Mono',monospace" },
  resultsMsg: { color: '#e3eef8', fontSize: '17px', lineHeight: 1.5, maxWidth: '340px', margin: '0 auto 24px' },
};

/* ═══════════════════════════════════════════════════════════════════
   KARTIČKY
   ═══════════════════════════════════════════════════════════════════ */
const CARDS = [
  ['Rychlost světla ve vakuu', 'c = 299 792 458 m/s ≈ 3 · 10⁸ m/s'],
  ['Rozsah vlnových délek viditelného světla', '380 nm (fialová) až 740 nm (červená)'],
  ['Tři části optiky', 'geometrická (paprsky), vlnová (interference, ohyb, polarizace), kvantová (fotony)'],
  ['Čtyři principy šíření světla', 'přímočaré šíření · nezávislost paprsků · záměnnost chodu · Fermatův princip'],
  ['Fermatův princip', 'světlo se šíří po dráze, která trvá nejkratší čas'],
  ['Absolutní index lomu', 'n = c / v, vždy n ≥ 1, bez jednotky'],
  ['Co se nemění při lomu?', 'frekvence f (a tedy barva); v a λ se mění: λ = λ₀ / n'],
  ['Zákon odrazu', 'α′ = α, úhly od kolmice, odražený paprsek v rovině dopadu'],
  ['Obraz v rovinném zrcadle', 'zdánlivý, přímý, stejně velký, stranově převrácený, |a′| = a'],
  ['Snellův zákon', 'n₁ · sin α = n₂ · sin β'],
  ['Řidší → hustší', 'lom KE kolmici, β < α (např. vzduch → sklo)'],
  ['Hustší → řidší', 'lom OD kolmice, β > α; může nastat úplný odraz'],
  ['Mezní úhel', 'sin αₘ = n₂ / n₁ (n₁ > n₂); pro α > αₘ úplný odraz'],
  ['Využití úplného odrazu', 'optická vlákna, endoskopie, odrazné hranoly, třpyt diamantu'],
  ['Ohnisková vzdálenost kulového zrcadla', 'f = r / 2 (F leží v půlce mezi C a V)'],
  ['Zobrazovací rovnice', '1/a + 1/a′ = 1/f'],
  ['Příčné zvětšení', 'Z = y′/y = −a′/a'],
  ['a′ > 0 / a′ < 0', 'skutečný obraz / zdánlivý obraz'],
  ['Z > 0 / Z < 0', 'přímý obraz / převrácený obraz'],
  ['Znaménko f', '+ duté zrcadlo, spojka · − vypuklé zrcadlo, rozptylka'],
  ['Optická mohutnost', 'φ = 1/f, jednotka dioptrie D = m⁻¹ (f v metrech!)'],
  ['Duté zrcadlo / spojka, a > 2f', 'skutečný, převrácený, zmenšený (fotoaparát)'],
  ['Duté zrcadlo / spojka, a = 2f', 'skutečný, převrácený, stejně velký, a′ = 2f'],
  ['Duté zrcadlo / spojka, f < a < 2f', 'skutečný, převrácený, zvětšený (projektor)'],
  ['Duté zrcadlo / spojka, a < f', 'zdánlivý, přímý, zvětšený (lupa, kosmetické zrcátko)'],
  ['Vypuklé zrcadlo / rozptylka', 'vždy zdánlivý, přímý, zmenšený'],
  ['3 význačné paprsky čočky', 'rovnoběžný → F′ · středem O → beze změny · přes F → rovnoběžně'],
  ['3 význačné paprsky dutého zrcadla', 'rovnoběžný → F · přes F → rovnoběžně · přes C → zpět sám do sebe'],
  ['Krátkozrakost', 'obraz před sítnicí, nevidí do dálky ⇒ rozptylka (−)'],
  ['Dalekozrakost', 'obraz za sítnicí, nevidí na blízko ⇒ spojka (+)'],
  ['Lupa', 'spojka, a < f; γ = d/f, d = 25 cm'],
  ['Keplerův vs. Galileův dalekohled', 'Kepler: 2 spojky, převrácený · Galileo: spojka + rozptylka, přímý · γ = f₁/f₂'],
];

function Flashcards() {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const go = d => { setFlip(false); setTimeout(() => setI(x => (x + d + CARDS.length) % CARDS.length), flip ? 200 : 0); };
  useEffect(() => {
    const h = e => { if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === ' ') { e.preventDefault(); setFlip(f => !f); } };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  });
  return (
    <div className="fcWrap">
      <div className="mono dim small" style={{ textAlign: 'center' }}>KARTA {i + 1} / {CARDS.length} · klikni pro otočení (mezerník, šipky)</div>
      <div className="fc" onClick={() => setFlip(!flip)}>
        <div className={'fcIn' + (flip ? ' fl' : '')}>
          <div className="fcF box tk"><span className="mono label">POJEM</span><div className="fcT">{CARDS[i][0]}</div></div>
          <div className="fcB box tk"><span className="mono label" style={{ color: YL }}>ODPOVĚĎ</span><div className="fcT mono yl">{CARDS[i][1]}</div></div>
        </div>
      </div>
      <div className="btnRow" style={{ justifyContent: 'center' }}>
        <button className="btn" onClick={() => go(-1)}>← Předchozí</button>
        <button className="btn btnA" onClick={() => setFlip(!flip)}>Otočit</button>
        <button className="btn" onClick={() => go(1)}>Další →</button>
      </div>
      <div className="fcDots">{CARDS.map((_, k) => <span key={k} onClick={() => { setFlip(false); setI(k); }} className={'fcDot' + (k === i ? ' on' : '')} />)}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   VZORCE
   ═══════════════════════════════════════════════════════════════════ */
const SHEET = [
  { h: 'Světlo a rychlost', rows: [['c ≈ 3,0 · 10⁸ m/s', 'rychlost světla ve vakuu (přesně 299 792 458 m/s)'], ['v = c / n', 'rychlost v látce'], ['c = λ · f,  v = λ · f', 'vlnová délka a frekvence'], ['λ = λ₀ / n', 'vlnová délka v látce (f se nemění)'], ['380 – 740 nm', 'viditelné světlo']] },
  { h: 'Index lomu a lom', rows: [['n = c / v ≥ 1', 'absolutní index lomu'], ['n₂₁ = n₂ / n₁ = v₁ / v₂', 'relativní index lomu'], ['n₁ · sin α = n₂ · sin β', 'Snellův zákon'], ['δ = |α − β|', 'úhel odchylky'], ['sin αₘ = n₂ / n₁', 'mezní úhel (jen n₁ > n₂)']] },
  { h: 'Odraz', rows: [['α′ = α', 'zákon odrazu (od kolmice!)'], ['otočení zrcadla o θ ⇒ paprsek o 2θ', 'rotace rovinného zrcadla'], ['h_zrcadla = h / 2', 'zrcadlo na celou postavu']] },
  { h: 'Zobrazování', rows: [['f = r / 2', 'kulové zrcadlo'], ['1/a + 1/a′ = 1/f', 'zobrazovací rovnice'], ['a′ = a·f / (a − f)', 'rychlý tvar pro a′'], ['Z = y′/y = −a′/a', 'příčné zvětšení'], ['φ = 1 / f   [D = m⁻¹]', 'optická mohutnost (f v metrech)']] },
  { h: 'Znaménka', rows: [['f > 0 / f < 0', 'duté, spojka / vypuklé, rozptylka'], ['a′ > 0 / a′ < 0', 'skutečný / zdánlivý obraz'], ['Z > 0 / Z < 0', 'přímý / převrácený'], ['|Z| > 1 / |Z| < 1', 'zvětšený / zmenšený']] },
  { h: 'Optické přístroje', rows: [['d = 25 cm', 'konvenční zraková vzdálenost'], ['γ = d / f', 'lupa'], ['Z = Z_obj · Z_ok', 'mikroskop'], ['γ = f_obj / f_ok', 'dalekohled'], ['oko ≈ +59 D', 'krátkozrakost −, dalekozrakost +']] },
];
const NTAB = [['vzduch', '1,00'], ['voda', '1,33'], ['ethanol', '1,36'], ['glycerol', '1,47'], ['sklo', '1,50'], ['korunové sklo', '1,52'], ['sirouhlík', '1,63'], ['diamant', '2,42']];

/* ═══════════════════════════════════════════════════════════════════
   PŘEHLED
   ═══════════════════════════════════════════════════════════════════ */
function Overview({ goChapter, setTab }) {
  const [done, setDone] = useState(() => { try { return JSON.parse(localStorage.getItem('geoopt-done') || '{}'); } catch { return {}; } });
  const toggle = id => setDone(d => { const n = { ...d, [id]: !d[id] }; try { localStorage.setItem('geoopt-done', JSON.stringify(n)); } catch { } return n; });
  const cnt = THEORY.filter(t => done[t.id]).length;
  return (
    <>
      <div className="box tk pad">
        <div className="mono label">CO TĚ ČEKÁ · HODINOVÁ PRÁCE Z GEOMETRICKÉ OPTIKY</div>
        <p>Podle přípravného listu od p. profesorky bude test mít <b>dvě části</b>:</p>
        <div className="grid2">
          <div className="mini"><div className="mono cy small">ČÁST A · POČETNÍ</div>Zobrazovací rovnice a příčné zvětšení pro <b>duté a vypuklé zrcadlo, spojku a rozptylku</b> (zadáno r, f nebo φ). K tomu lom světla: Snellův zákon, index lomu, rychlost a vlnová délka.</div>
          <div className="mini"><div className="mono cy small">ČÁST B · KONCEPTUÁLNÍ</div>Kde vznikne obraz (body A, B, C, D na ose), vlastnosti obrazu podle polohy předmětu, chod význačných paprsků, zakrytá polovina čočky, čočka pod vodou, kdo umí zdánlivý zmenšený obraz.</div>
        </div>
        <div className="btnRow">
          <button className="btn btnA" onClick={() => setTab('priklady')}>⭐ Příprava na test vyřešená →</button>
          <button className="btn" onClick={() => setTab('sim')}>🔦 Pohraj si se simulátorem →</button>
          <button className="btn" onClick={() => setTab('trenazer')}>🎯 Trénuj náhodné příklady →</button>
        </div>
      </div>
      <div className="box tk pad">
        <div className="mono label">ZÁKLADNÍ POJMY · ODŠKRTNI, CO UMÍŠ · {cnt} / {THEORY.length}</div>
        <div className="bar" style={{ marginBottom: 14 }}><div style={{ width: `${(cnt / THEORY.length) * 100}%` }} /></div>
        <div className="checklist">
          {THEORY.map((t, i) => (
            <div key={t.id} className={'clI' + (done[t.id] ? ' ok' : '')}>
              <button className="clBox" onClick={() => toggle(t.id)} aria-label="umím">{done[t.id] ? '✔' : ''}</button>
              <span className="mono pnum">{String(i + 1).padStart(2, '0')}</span>
              <button className="clT" onClick={() => goChapter(i)}>{t.title} <span className="cy">→</span></button>
            </div>
          ))}
        </div>
      </div>
      <div className="box tk pad">
        <div className="mono label">DOPORUČENÝ POSTUP UČENÍ (cca 2 hodiny)</div>
        <ol>
          <li><b>Teorie</b>: projdi kapitoly 01–10, u každé si otevři kontrolní otázku.</li>
          <li><b>Vzorce</b>: přečti si tahák a zkus ho napsat zpaměti.</li>
          <li><b>Příklady → Příprava na test</b>: vyřeš A1–A5 sám, pak porovnej s řešením. B1–B5 si řekni nahlas.</li>
          <li><b>Pracovní listy</b> (zrcadla, Snell): stejný typ úloh, jiná čísla.</li>
          <li><b>Trenažér</b>: aspoň 10 náhodných příkladů bez chyby, hlavně znaménka u vypuklého zrcadla a rozptylky.</li>
          <li><b>Kvíz a kartičky</b> na závěr (a ráno před testem).</li>
        </ol>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   APLIKACE
   ═══════════════════════════════════════════════════════════════════ */
const TABS = [
  ['prehled', '🧭', 'Přehled'], ['teorie', '📐', 'Teorie'], ['sim', '🔦', 'Simulátor'], ['priklady', '🧮', 'Příklady'],
  ['trenazer', '🎯', 'Trenažér'], ['kviz', '❓', 'Kvíz'], ['karticky', '🃏', 'Kartičky'], ['vzorce', '📋', 'Vzorce'],
];

export default function App() {
  const [tab, setTab] = useState('prehled');
  const [ch, setCh] = useState(0);
  const go = t => { setTab(t); window.scrollTo(0, 0); };
  const goChapter = i => { setCh(i); setTab('teorie'); window.scrollTo(0, 0); };
  const C = THEORY[ch];
  return (
    <div className="bp">
      <style>{CSS}</style>
      <div className="shell">
        <aside className="side">
          <div className="sideTitle">
            <div className="mono dim small">FYZIKA · HODINOVÁ PRÁCE</div>
            <h1>Geometrická <br />optika</h1>
            <div className="lensLogo">
              <svg viewBox="0 0 200 60"><line x1="0" y1="30" x2="200" y2="30" stroke="#2f6f9f" strokeDasharray="6 3 2 3" /><line x1="100" y1="4" x2="100" y2="56" stroke="#e3eef8" strokeWidth="2" /><path d="M94 12 L100 4 L106 12 M94 48 L100 56 L106 48" fill="none" stroke="#e3eef8" strokeWidth="2" /><path d="M0 14 L100 14 L160 30 L200 40.7" fill="none" stroke={CY} strokeWidth="1.6" className="ray" /><path d="M0 46 L100 46 L160 30 L200 19.3" fill="none" stroke={YL} strokeWidth="1.6" className="ray ray2" /><circle cx="160" cy="30" r="3" fill="#0d1b2a" stroke={YL} /></svg>
            </div>
          </div>
          <nav className="nav">
            {TABS.map(([id, ic, l]) => (
              <button key={id} className={'navB' + (tab === id ? ' on' : '')} onClick={() => go(id)}><span className="navI">{ic}</span>{l}</button>
            ))}
          </nav>
          <div className="stamp mono">
            <div><span className="dim">VÝKRES</span> GO-01</div>
            <div><span className="dim">MĚŘÍTKO</span> paraxiální</div>
            <div><span className="dim">ZDROJ</span> materiály p. prof.</div>
          </div>
        </aside>

        <main className="main" key={tab + (tab === 'teorie' ? ch : '')}>
          {tab === 'prehled' && <Overview goChapter={goChapter} setTab={go} />}
          {tab === 'teorie' && (
            <>
              <div className="chapNav">
                {THEORY.map((t, i) => (
                  <button key={t.id} className={'chapB' + (i === ch ? ' on' : '')} onClick={() => goChapter(i)} title={t.title}>
                    <span className="mono">{String(i + 1).padStart(2, '0')}</span><span className="chapL">{t.title}</span>
                  </button>
                ))}
              </div>
              <article className="box tk pad chapter">
                <div className="chapHead">
                  <span className="mono chapNum">{String(ch + 1).padStart(2, '0')}</span>
                  <h2>{C.title}</h2>
                </div>
                {C.body}
              </article>
              <div className="btnRow" style={{ justifyContent: 'space-between' }}>
                <button className="btn" disabled={ch === 0} style={{ opacity: ch === 0 ? 0.4 : 1 }} onClick={() => goChapter(ch - 1)}>← {ch > 0 ? THEORY[ch - 1].title : ''}</button>
                <button className="btn btnA" disabled={ch === THEORY.length - 1} style={{ opacity: ch === THEORY.length - 1 ? 0.4 : 1 }} onClick={() => goChapter(ch + 1)}>{ch < THEORY.length - 1 ? THEORY[ch + 1].title : ''} →</button>
              </div>
            </>
          )}
          {tab === 'sim' && (
            <>
              <Note>Hýbej posuvníky a sleduj, jak se mění obraz. Zkus si v něm „přehrát“ úlohy z testu: např. A1 = duté zrcadlo, a = 30, |f| = 20, y = 3.</Note>
              <RaySim />
              <SnellSim />
            </>
          )}
          {tab === 'priklady' && <ProblemsTab />}
          {tab === 'trenazer' && <Trainer />}
          {tab === 'kviz' && <QuizEngine questions={QUESTIONS} accentColor={CY} />}
          {tab === 'karticky' && <Flashcards />}
          {tab === 'vzorce' && (
            <div className="sheet">
              {SHEET.map(g => (
                <div key={g.h} className="box tk pad">
                  <div className="mono label">{g.h.toUpperCase()}</div>
                  {g.rows.map(([f, n], k) => <div key={k} className="srow"><span className="mono sf">{f}</span><span className="sn">{n}</span></div>)}
                </div>
              ))}
              <div className="box tk pad">
                <div className="mono label">TABULKA INDEXŮ LOMU</div>
                {NTAB.map(([l, n]) => <div key={l} className="srow"><span className="mono sf">n = {n}</span><span className="sn">{l}</span></div>)}
              </div>
              <div className="box tk pad sheetWide">
                <div className="mono label">DUTÉ ZRCADLO A SPOJKA: OBRAZ PODLE POLOHY PŘEDMĚTU</div>
                {IMG_TABLE}
                <div className="small">Vypuklé zrcadlo a rozptylka: <b>vždy zdánlivý, přímý, zmenšený</b>.</div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   STYL — „Blueprint“ (varianta s bočním panelem)
   ═══════════════════════════════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
:root{--bg:#0d1b2a;--line:#2f6f9f;--cy:${CY};--yl:${YL};--tx:#e3eef8;--mut:#9fb6cc}
html,body{background:var(--bg)}
.bp{min-height:100vh;color:var(--tx);font-family:'IBM Plex Sans',sans-serif;font-size:16px;line-height:1.65;
  background-color:var(--bg);
  background-image:linear-gradient(rgba(120,180,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(120,180,255,.12) 1px,transparent 1px),
  linear-gradient(rgba(120,180,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(120,180,255,.07) 1px,transparent 1px);
  background-size:200px 200px,200px 200px,40px 40px,40px 40px;background-attachment:fixed}
.bp *{box-sizing:border-box}
.bp p{margin:10px 0}
.bp ul{list-style:disc;padding-left:22px;margin:10px 0}
.bp ol{list-style:decimal;padding-left:24px;margin:10px 0}
.bp li{margin:5px 0}
.bp b{color:#fff;font-weight:600}
.bp h1,.bp h2{margin:0}
.bp button{font-family:inherit;color:inherit;background:transparent;border:0}
.mono{font-family:'IBM Plex Mono',monospace}
.dim{color:var(--mut)} .small{font-size:14px} .yl{color:var(--yl)} .cy{color:var(--cy)}

.box{border:1px solid var(--line);position:relative;background-color:rgba(13,27,42,.78)}
.tk{background-image:
  linear-gradient(var(--cy),var(--cy)),linear-gradient(var(--cy),var(--cy)),linear-gradient(var(--cy),var(--cy)),linear-gradient(var(--cy),var(--cy)),
  linear-gradient(var(--cy),var(--cy)),linear-gradient(var(--cy),var(--cy)),linear-gradient(var(--cy),var(--cy)),linear-gradient(var(--cy),var(--cy));
  background-repeat:no-repeat;
  background-size:12px 2px,2px 12px,12px 2px,2px 12px,12px 2px,2px 12px,12px 2px,2px 12px;
  background-position:-1px -1px,-1px -1px,calc(100% + 1px) -1px,calc(100% + 1px) -1px,-1px calc(100% + 1px),-1px calc(100% + 1px),calc(100% + 1px) calc(100% + 1px),calc(100% + 1px) calc(100% + 1px)}
.pad{padding:22px;margin-bottom:18px}
.label{color:var(--cy);font-size:13px;letter-spacing:.06em;margin-bottom:12px;display:block}

/* rozvržení: boční panel */
.shell{display:grid;grid-template-columns:250px minmax(0,1fr);min-height:100vh}
.side{position:sticky;top:0;height:100vh;border-right:1px solid var(--line);background:rgba(10,22,35,.94);display:flex;flex-direction:column;overflow-y:auto}
.sideTitle{padding:20px 18px 12px;border-bottom:1px solid var(--line)}
.sideTitle h1{font-size:27px;line-height:1.15;font-weight:700;color:#fff;margin-top:4px}
.lensLogo svg{width:100%;height:auto;margin-top:10px}
.nav{display:flex;flex-direction:column;padding:8px 0}
.navB{display:flex;align-items:center;gap:12px;text-align:left;padding:11px 18px;min-height:46px;font-size:16px;color:var(--mut);cursor:pointer;border-left:3px solid transparent!important;transition:background .4s linear,color .4s linear}
.navB:hover{color:#fff;background:rgba(90,200,250,.06)}
.navB.on{color:var(--cy);background:rgba(90,200,250,.12);border-left-color:var(--cy)!important}
.navI{width:22px;text-align:center}
.stamp{margin-top:auto;border-top:1px solid var(--line);font-size:12px;color:var(--yl)}
.stamp div{padding:6px 18px;border-bottom:1px solid rgba(47,111,159,.5);display:flex;justify-content:space-between;gap:8px}
.main{padding:26px 26px 50px;max-width:1060px;width:100%;animation:fade .4s linear;min-width:0}
@keyframes fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}

/* teorie */
.chapNav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-bottom:16px}
.chapB{border:1px solid var(--line)!important;padding:8px 10px;min-height:48px;cursor:pointer;text-align:left;display:flex;gap:8px;align-items:center;font-size:13px;color:var(--mut);transition:background .4s linear,color .4s linear;line-height:1.25}
.chapB .mono{color:var(--yl);font-size:13px}
.chapB:hover{color:#fff}
.chapB.on{background:rgba(90,200,250,.14);color:#fff;border-color:var(--cy)!important}
.chapHead{display:flex;align-items:baseline;gap:16px;border-bottom:1px dashed var(--line);padding-bottom:12px;margin-bottom:14px}
.chapNum{font-size:40px;color:var(--yl);line-height:1}
.chapHead h2{font-size:26px;font-weight:700;color:#fff}
.pnum{color:var(--yl);font-size:13px;border:1px solid var(--yl);padding:1px 6px;flex:0 0 auto}
.formula{font-family:'IBM Plex Mono',monospace;color:var(--yl);font-size:19px;border:1px solid var(--yl);border-left-width:4px;padding:12px 16px;margin:12px 0;background:rgba(255,209,102,.05);overflow-x:auto}
.formula.sm{font-size:15px;margin:5px 0;padding:7px 12px}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 3px;font-size:.88em;line-height:1.2}
.fr>span:first-child{border-bottom:1px solid currentColor;padding:0 3px}
.warn{border:1px solid #fb923c;border-left-width:4px;padding:10px 14px;margin:12px 0;background:rgba(251,146,60,.07);font-size:15px}
.note{border-left:3px solid var(--line);padding:8px 14px;color:#cfe0ef;font-size:15px;margin:12px 0;background:rgba(47,111,159,.1)}
.tbl{width:100%;border-collapse:collapse;margin:12px 0;font-size:15px;display:block;overflow-x:auto}
.tbl th{font-family:'IBM Plex Mono',monospace;font-weight:500;color:var(--cy);text-align:left;font-size:13px;letter-spacing:.04em}
.tbl th,.tbl td{border:1px solid rgba(47,111,159,.7);padding:7px 10px;vertical-align:top}
.grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}
.mini{border:1px dashed var(--line);padding:12px 14px;font-size:15px}
.mini .small{margin-bottom:4px}
.reveal{border:1px solid rgba(90,200,250,.45);border-left-width:4px;padding:12px 14px;margin-top:18px;background:rgba(90,200,250,.04)}
.revQ{margin-bottom:8px}
.revA{margin-top:10px;padding-top:10px;border-top:1px dashed var(--line);animation:fade .4s linear}
.spectrum{height:18px;margin:8px 0 4px;background:linear-gradient(90deg,#7b2ff7,#3b5bff,#00b3ff,#00d27a,#c8e000,#ffb000,#ff4b2b,#c3001a);display:flex;justify-content:space-between;align-items:center;font-family:'IBM Plex Mono',monospace;font-size:11px;color:#000;padding:0 6px;font-weight:600}
.princ{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.princI{display:flex;gap:12px;border:1px solid var(--line);padding:10px 12px}
.tl{border-left:2px solid var(--line);margin-left:6px}
.tlI{display:grid;grid-template-columns:130px 1fr;gap:10px;padding:5px 0 5px 14px;position:relative;font-size:15px}
.tlI::before{content:'';position:absolute;left:-6px;top:13px;width:10px;height:10px;background:var(--bg);border:2px solid var(--cy)}
.instr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}
.instrI{padding:12px 14px}
.fig{width:100%;max-width:520px;height:auto;display:block;margin:10px auto}
.figSm{max-width:400px}
.svgMono{font-family:'IBM Plex Mono',monospace;font-size:13px}
.dim text{paint-order:stroke;stroke:#050e18;stroke-width:5px;stroke-linejoin:round}
.ray{stroke-dasharray:1200;stroke-dashoffset:1200;animation:draw 1.2s linear forwards}
.ray2{animation-delay:.5s}
@keyframes draw{to{stroke-dashoffset:0}}
.fadeIn{animation:fade .4s linear}

/* simulátory */
.sim{padding:18px;margin:16px 0}
.simHead{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:10px}
.simSvg{width:100%;height:auto;display:block;border:1px solid rgba(47,111,159,.6);background:rgba(5,14,24,.55)}
.sliders{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:12px}
.sl{display:flex;flex-direction:column;gap:4px;font-size:15px}
.sl input{width:100%;accent-color:var(--cy);height:30px}
.readout2{display:flex;flex-wrap:wrap;gap:8px 4px;border-top:1px dashed var(--line);margin-top:12px;padding-top:12px;font-size:16px}
.calcLine{margin-top:10px;font-size:15px;overflow-x:auto;white-space:nowrap;padding:6px 0}
.qty{font-family:'IBM Plex Mono',monospace;margin-right:16px;white-space:nowrap}
.qs{color:var(--cy)} .qv{color:var(--yl)} .qu{color:var(--mut)}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{border:1px solid var(--line);padding:5px 12px;font-size:15px}
.chipImg{border-color:${GR};color:${GR};font-family:'IBM Plex Mono',monospace}
.snellGrid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px;align-items:start}
.mediaBtns{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
.mb{border:1px solid var(--line)!important;padding:6px 10px;min-height:40px;font-size:14px;cursor:pointer;color:var(--mut);transition:background .4s linear,color .4s linear}
.mb.on{background:rgba(90,200,250,.16);color:#fff;border-color:var(--cy)!important}
.mb .mono{color:var(--yl);font-size:12px}

/* příklady */
.seg{display:flex;flex-wrap:wrap;border:1px solid var(--line);margin-bottom:18px}
.segSm{margin:0}
.segB{flex:1 1 auto;padding:10px 14px;min-height:46px;cursor:pointer;border-right:1px solid var(--line)!important;font-size:15px;color:var(--mut);transition:background .4s linear,color .4s linear}
.segB:last-child{border-right:0!important}
.segB.on{background:rgba(90,200,250,.14);color:var(--cy)}
.prob{padding:20px;margin-bottom:16px}
.probHead{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:8px}
.probT{flex:1;font-weight:600;font-size:18px;color:#fff;min-width:180px}
.badge{border:1px solid;padding:2px 8px;font-size:13px;font-family:'IBM Plex Mono',monospace}
.probTask{margin-bottom:12px}
.btn{border:1px solid var(--line)!important;padding:10px 18px;min-height:44px;cursor:pointer;font-size:15px;transition:background .4s linear,border-color .4s linear}
.btn:hover{background:rgba(90,200,250,.1)!important;border-color:var(--cy)!important}
.btnA{border-color:var(--cy)!important;color:var(--cy)!important;background:rgba(90,200,250,.12)!important}
.btnS{padding:6px 14px;min-height:40px;font-size:14px}
.btnRow{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
.chks{border:1px dashed var(--line);padding:10px 12px;margin-bottom:12px}
.chk{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px}
.chkL{color:var(--cy);min-width:56px}
.inp{background:rgba(0,0,0,.25);border:1px solid var(--line);color:#fff;font-family:'IBM Plex Mono',monospace;font-size:16px;padding:8px 10px;min-height:44px;width:150px;outline:none;transition:border-color .4s linear}
.inp:focus{border-color:var(--cy)}
.propRow{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.sol{margin-top:14px;border-top:1px dashed var(--line);padding-top:6px;animation:fade .4s linear}
.solSec{margin:12px 0}
.solL{color:var(--cy);font-size:12px;letter-spacing:.08em;margin-bottom:4px}
.given{display:flex;flex-wrap:wrap;gap:6px 6px;font-size:15px}
.steps li{font-family:'IBM Plex Mono',monospace;font-size:15px;margin:6px 0;animation:fade .4s linear both}
.steps li::marker{color:var(--yl)}
.result{display:inline-block;border:2px solid var(--yl);padding:8px 14px;color:var(--yl);font-weight:600;background:rgba(255,209,102,.06)}
.scoreBar{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:12px 18px}
.huge2{font-size:26px}
.bar{flex:1;min-width:120px;height:8px;border:1px solid var(--line);position:relative}
.bar>div{height:100%;background:var(--cy);transition:width .8s linear}

/* přehled */
.checklist{display:flex;flex-direction:column;gap:6px}
.clI{display:flex;align-items:center;gap:12px;border:1px solid rgba(47,111,159,.6);padding:4px 10px;transition:background .4s linear}
.clI.ok{background:rgba(74,222,128,.07);border-color:rgba(74,222,128,.5)}
.clBox{width:30px;height:30px;min-width:30px;border:1px solid var(--cy)!important;color:${OK}!important;cursor:pointer;font-size:16px}
.clT{flex:1;text-align:left;padding:8px 0;min-height:44px;cursor:pointer;font-size:16px}

/* kartičky */
.fcWrap{max-width:640px;margin:0 auto}
.fc{perspective:1200px;height:260px;margin-top:10px;cursor:pointer}
.fcIn{position:relative;width:100%;height:100%;transition:transform .4s linear;transform-style:preserve-3d}
.fcIn.fl{transform:rotateY(180deg)}
.fcF,.fcB{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center}
.fcB{transform:rotateY(180deg);border-color:var(--yl)}
.fcT{font-size:22px;font-weight:600;line-height:1.45}
.fcB .fcT{font-size:19px;font-weight:500}
.fcDots{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:16px}
.fcDot{width:12px;height:12px;border:1px solid var(--line);cursor:pointer}
.fcDot.on{background:var(--cy);border-color:var(--cy)}

/* vzorce */
.sheet{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.sheet .pad{margin:0}
.sheetWide{grid-column:1/-1}
.srow{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:12px;padding:7px 0;border-bottom:1px dashed rgba(47,111,159,.55);align-items:center}
.sf{color:var(--yl);font-size:15px}
.sn{font-size:14px;color:#cfe0ef}

@media (max-width:900px){
  .chapNav{grid-template-columns:repeat(2,minmax(0,1fr))}
  .snellGrid{grid-template-columns:minmax(0,1fr)}
}
@media (max-width:760px){
  .shell{display:block}
  .side{position:sticky;top:0;z-index:10;height:auto;border-right:0;border-bottom:1px solid var(--line);overflow:visible}
  .sideTitle{padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px}
  .sideTitle h1{font-size:20px}
  .sideTitle h1 br{display:none}
  .sideTitle>div:first-child{display:none}
  .sideTitle h1{flex:1;min-width:0}
  .lensLogo{width:90px;flex:0 0 auto}
  .nav{scrollbar-width:none}
  .simSvg .svgMono{font-size:20px}
  .lensLogo svg{margin:0}
  .nav{flex-direction:row;overflow-x:auto;padding:0;border-top:0}
  .navB{flex:0 0 auto;border-left:0!important;border-bottom:3px solid transparent!important;padding:10px 14px;white-space:nowrap}
  .navB.on{border-bottom-color:var(--cy)!important}
  .stamp{display:none}
  .main{padding:16px 12px 40px}
}
@media (max-width:640px){
  .grid2,.princ,.instr,.sheet,.sliders{grid-template-columns:minmax(0,1fr)}
  .chapNav{grid-template-columns:repeat(5,minmax(0,1fr))}
  .chapL{display:none}
  .chapB{justify-content:center}
  .chapNum{font-size:30px}
  .chapHead h2{font-size:21px}
  .tlI{grid-template-columns:1fr;gap:0}
  .srow{grid-template-columns:minmax(0,1fr)}
  .fc{height:300px}
  .pad{padding:16px}
  .formula{font-size:16px}
}
`;
