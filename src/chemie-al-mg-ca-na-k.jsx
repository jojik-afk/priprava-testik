// @title Chemie – Al, Mg, Ca, Na, K a jejich sloučeniny (příprava na test)
// @subject Chemistry
// @topic Hliník, hořčík, vápník, sodík, draslík a jejich sloučeniny
// @template mixed

import { useState, useCallback, useMemo } from "react";

/* ═══════════════════════════════════════════════════════════════════
   QUIZ ENGINE (z assets/quiz-engine.jsx, restylováno do tématu Laborka)
   ═══════════════════════════════════════════════════════════════════ */
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function shuffleQuestions(questions) {
  return questions.map(q => {
    const indices = q.options.map((_, i) => i);
    const shuffledIndices = shuffleArray(indices);
    const shuffledOptions = shuffledIndices.map(i => q.options[i]);
    const newCorrect = q.correct.map(oldIdx => shuffledIndices.indexOf(oldIdx));
    return { ...q, options: shuffledOptions, correct: newCorrect };
  });
}

function arrEqual(a, b) {
  if (!a || !b) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.length === sb.length && sa.every((v, i) => v === sb[i]);
}

function QuizEngine({ questions, accentColor = "#2ee6a8" }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState({});
  const [pendingMulti, setPendingMulti] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [shuffleKey, setShuffleKey] = useState(0);

  const shuffledQuestions = useMemo(() => shuffleQuestions(questions), [questions, shuffleKey]);

  const q = shuffledQuestions[idx];
  const isMulti = q.type === "multi";
  const isRevealed = !!revealed[idx];
  const myAnswer = answers[idx] || [];
  const isCorrect = isRevealed && arrEqual(myAnswer, q.correct);

  const score = shuffledQuestions.filter((qq, i) => revealed[i] && arrEqual(answers[i] || [], qq.correct)).length;
  const pct = Math.round((score / shuffledQuestions.length) * 100);

  const goTo = useCallback((i) => {
    setIdx(i);
    setPendingMulti(shuffledQuestions[i].type === "multi" ? (answers[i] || []) : []);
  }, [answers, shuffledQuestions]);

  const handleSingleSelect = useCallback((optionIdx) => {
    if (isRevealed) return;
    setAnswers(prev => ({ ...prev, [idx]: [optionIdx] }));
    setRevealed(prev => ({ ...prev, [idx]: true }));
  }, [idx, isRevealed]);

  const toggleMulti = useCallback((optionIdx) => {
    if (isRevealed) return;
    setPendingMulti(prev => prev.includes(optionIdx) ? prev.filter(i => i !== optionIdx) : [...prev, optionIdx]);
  }, [isRevealed]);

  const submitMulti = useCallback(() => {
    if (pendingMulti.length === 0) return;
    setAnswers(prev => ({ ...prev, [idx]: [...pendingMulti] }));
    setRevealed(prev => ({ ...prev, [idx]: true }));
  }, [idx, pendingMulti]);

  const restart = useCallback(() => {
    setIdx(0); setAnswers({}); setRevealed({}); setPendingMulti([]); setShowResults(false);
    setShuffleKey(k => k + 1);
  }, []);

  if (showResults) {
    const msg =
      pct >= 90 ? "Výborně. Lehké kovy máš zvládnuté – jdi spát, zítra to dáš."
      : pct >= 70 ? "Dobré. Projdi si ještě Tahák a rovnice, které ti nesedly."
      : pct >= 50 ? "Základ držíš, ale rovnice a názvosloví chtějí ještě kolo."
      : "Vrať se k teorii a kartičkám. Pak zkus kvíz znovu – půjde to líp.";
    return (
      <div className="qz-results">
        <Box>
          <div className="qz-score">{score} / {shuffledQuestions.length}</div>
          <div className="qz-pct">{pct} %</div>
          <div className="qz-msg">{msg}</div>
          <button className="btn btn-accent" onClick={restart}>Začít znovu</button>
        </Box>
      </div>
    );
  }

  const activeSet = isMulti ? (isRevealed ? myAnswer : pendingMulti) : myAnswer;

  return (
    <div className="qz">
      <div className="qz-dots">
        {shuffledQuestions.map((_, i) => {
          let cls = "qz-dot";
          if (i === idx) cls += " is-current";
          else if (revealed[i]) cls += arrEqual(answers[i] || [], shuffledQuestions[i].correct) ? " is-ok" : " is-bad";
          return <button key={i} className={cls} onClick={() => goTo(i)} title={`Otázka ${i + 1}`} />;
        })}
      </div>

      <Box>
        <div className="qz-num">Otázka {idx + 1} / {shuffledQuestions.length}{isMulti ? " · více správných" : ""}</div>
        <div className="qz-q">{q.question}</div>

        <div className="qz-opts">
          {q.options.map((opt, i) => {
            let cls = "qz-opt";
            if (isRevealed) {
              if (q.correct.includes(i)) cls += " is-ok";
              else if (activeSet.includes(i)) cls += " is-bad";
            } else if (activeSet.includes(i)) cls += " is-sel";
            return (
              <div key={i} className={cls} onClick={() => isMulti ? toggleMulti(i) : handleSingleSelect(i)}>
                {isMulti && <span className="qz-cb">{activeSet.includes(i) ? "☑" : "☐"}</span>}
                <span>{opt}</span>
              </div>
            );
          })}
        </div>

        {isMulti && !isRevealed && (
          <button className="btn" onClick={submitMulti} disabled={pendingMulti.length === 0}>Potvrdit</button>
        )}

        {isRevealed && (
          <div className={"qz-fb " + (isCorrect ? "is-ok" : "is-bad")}>
            <div className="qz-fb-h">{isCorrect ? "Správně" : "Špatně"}</div>
            {!isCorrect && (
              <div className="qz-fb-c">Správná odpověď: {q.correct.map(i => q.options[i]).join(" · ")}</div>
            )}
            <div className="qz-fb-e">{q.explanation}</div>
            {q.tip && <div className="qz-fb-t">💡 {q.tip}</div>}
          </div>
        )}
      </Box>

      <div className="qz-nav">
        <button className="btn" onClick={() => goTo(idx - 1)} disabled={idx === 0}>← Předchozí</button>
        {idx < shuffledQuestions.length - 1
          ? <button className="btn" onClick={() => goTo(idx + 1)}>Další →</button>
          : <button className="btn btn-accent" onClick={() => setShowResults(true)}>Výsledky →</button>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SDÍLENÉ KOMPONENTY — téma "Laborka"
   ═══════════════════════════════════════════════════════════════════ */

/** Zkosený (chamfer) box: vnější vrstva dělá 1px rámeček, vnitřní výplň. */
function Box({ children, className = "", tone = "" }) {
  return (
    <div className={"chamfer " + (tone ? "chamfer--" + tone + " " : "") + className}>
      <div className="chamfer-in">{children}</div>
    </div>
  );
}

/** Signature prvku tématu: rovnice na vlastním tmavém pruhu přes celou šířku.
 *  Reaktanty smaragdově, produkty fialově, podmínky nad/pod šipkou. */
function Eq({ left, right, above, below, note, rev = false, hidden = false }) {
  const [shown, setShown] = useState(!hidden);
  return (
    <div className="eq">
      <div className="eq-row">
        <span className="eq-l">{left}</span>
        <span className="eq-arrow" aria-hidden="true">
          <span className="eq-cond">{above || "\u00a0"}</span>
          <span className="eq-line"><span className="eq-head">{rev ? "⇄" : "→"}</span></span>
          <span className="eq-cond">{below || "\u00a0"}</span>
        </span>
        {shown
          ? <span className="eq-r">{right}</span>
          : <button className="eq-hide" onClick={() => setShown(true)}>? odhalit pravou stranu</button>}
      </div>
      {note && shown && <div className="eq-note">{note}</div>}
    </div>
  );
}

/** Rozbalovací sekce. */
function Fold({ title, badge, children, open = false }) {
  const [isOpen, setIsOpen] = useState(open);
  return (
    <div className={"fold " + (isOpen ? "is-open" : "")}>
      <button className="fold-h" onClick={() => setIsOpen(o => !o)}>
        <span className="fold-t">{title}</span>
        {badge && <span className="fold-b">{badge}</span>}
        <span className="fold-x">{isOpen ? "−" : "+"}</span>
      </button>
      {isOpen && <div className="fold-c">{children}</div>}
    </div>
  );
}

/** Skryté řešení – nikdy se nezobrazuje inline. */
function Reveal({ label = "Zobrazit řešení", children }) {
  const [on, setOn] = useState(false);
  if (!on) return <button className="btn btn-reveal" onClick={() => setOn(true)}>🔒 {label}</button>;
  return (
    <div className="reveal">
      {children}
      <button className="btn btn-mini" onClick={() => setOn(false)}>Skrýt</button>
    </div>
  );
}

const DIF = {
  easy:   { label: "Lehké ✨",  cls: "d-easy" },
  medium: { label: "Střední ⚡", cls: "d-med" },
  hard:   { label: "Těžké 🔥",   cls: "d-hard" },
};

/** Řešený příklad: Zadání → (skryto) Co víme / Vztah / Postup / Výsledek. */
function Problem({ n, dif, title, zadani, given, vztah, kroky, vysledek, extra }) {
  const d = DIF[dif] || DIF.medium;
  return (
    <Box className="prob">
      <div className="prob-h">
        <span className="prob-n">{n}</span>
        <span className="prob-t">{title}</span>
        <span className={"prob-d " + d.cls}>{d.label}</span>
      </div>
      <div className="prob-z">{zadani}</div>
      {extra}
      <Reveal>
        <div className="sol">
          {given && (<><div className="sol-h">Co víme</div><div className="sol-b">{given}</div></>)}
          {vztah && (<><div className="sol-h">Který vztah / pravidlo použít</div><div className="sol-b">{vztah}</div></>)}
          {kroky && (<>
            <div className="sol-h">Postup krok za krokem</div>
            <ol className="sol-steps">{kroky.map((k, i) => <li key={i}>{k}</li>)}</ol>
          </>)}
          <div className="sol-res"><span className="sol-res-l">Výsledek</span><span className="sol-res-v">{vysledek}</span></div>
        </div>
      </Reveal>
    </Box>
  );
}

/** Kontrola číselné odpovědi. */
function NumCheck({ answer, tol = 0.02, unit = "", hint }) {
  const [val, setVal] = useState("");
  const [state, setState] = useState(null);
  const check = () => {
    const x = parseFloat(val.replace(",", ".").replace(/\s/g, ""));
    if (Number.isNaN(x)) { setState("empty"); return; }
    setState(Math.abs(x - answer) <= Math.abs(answer * tol) ? "ok" : "bad");
  };
  return (
    <div className="numchk">
      <label className="numchk-l">Zkus si spočítat výsledek:</label>
      <div className="numchk-row">
        <input className="numchk-i" value={val} inputMode="decimal"
               placeholder="např. 1234,5"
               onChange={e => { setVal(e.target.value); setState(null); }}
               onKeyDown={e => { if (e.key === "Enter") check(); }} />
        <span className="numchk-u">{unit}</span>
        <button className="btn btn-mini" onClick={check}>Zkontrolovat</button>
      </div>
      {state === "ok"    && <div className="numchk-fb is-ok">Sedí! {hint}</div>}
      {state === "bad"   && <div className="numchk-fb is-bad">Ještě ne. Zkus to znovu, nebo si otevři řešení.</div>}
      {state === "empty" && <div className="numchk-fb is-bad">Zadej číslo.</div>}
    </div>
  );
}

/** Kartičky s překlápěním. */
function Flashcards({ cards }) {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [order, setOrder] = useState(() => cards.map((_, k) => k));
  const go = (k) => { setFlip(false); setI(k); };
  const card = cards[order[i]];
  return (
    <div className="fc-wrap">
      <div className="fc-meta">
        <span>{i + 1} / {cards.length}</span>
        <button className="btn btn-mini" onClick={() => { setOrder(shuffleArray(order)); go(0); }}>🔀 Zamíchat</button>
      </div>
      <div className={"fc " + (flip ? "is-flip" : "")} onClick={() => setFlip(f => !f)}>
        <div className="fc-in">
          <div className="fc-face fc-front">
            <span className="fc-tag">{card.tag}</span>
            <div className="fc-text">{card.front}</div>
            <span className="fc-hint">klikni pro otočení</span>
          </div>
          <div className="fc-face fc-back">
            <div className="fc-text">{card.back}</div>
          </div>
        </div>
      </div>
      <div className="fc-nav">
        <button className="btn" onClick={() => go((i - 1 + cards.length) % cards.length)}>← Předchozí</button>
        <button className="btn" onClick={() => go((i + 1) % cards.length)}>Další →</button>
      </div>
      <div className="fc-dots">
        {cards.map((_, k) => <button key={k} className={"fc-dot " + (k === i ? "is-on" : "")} onClick={() => go(k)} />)}
      </div>
    </div>
  );
}

/** Jednoduchá tabulka. */
function Tab({ head, rows, mono = false }) {
  return (
    <div className="tw">
      <table className={"tbl " + (mono ? "tbl--mono" : "")}>
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const K = ({ children }) => <span className="k">{children}</span>;      // klíčový pojem
const M = ({ children }) => <span className="m">{children}</span>;      // vzorec / mono
const W = ({ children }) => <div className="warn">⚠️ {children}</div>;  // častá chyba

/* ═══════════════════════════════════════════════════════════════════
   STYL — téma "Laborka" (chemie)
   ═══════════════════════════════════════════════════════════════════ */
const HEX = "url(\"data:image/svg+xml,%3Csvg width='28' height='49' viewBox='0 0 28 49' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%232ee6a8' fill-rule='evenodd'%3E%3Cpath d='M13.99 9.25l13 7.5v15l-13 7.5L1 31.75v-15l12.99-7.5zM3 17.9v12.7l10.99 6.34 11-6.35V17.9l-11-6.34L3 17.9zM0 15l12.98-7.5V0h-2v6.35L0 12.69v2.3zm0 18.5L12.98 41v8h-2v-6.85L0 35.81V33.5zM15 0v7.5L27.99 15H28v-2.31h-.01L17 6.35V0h-2zm0 49v-8l12.99-7.5H28v2.31h-.01L17 42.15V49h-2z'/%3E%3C/g%3E%3C/svg%3E\")";

const CSS = `
:root{
  --bg:#101318; --surf:#171b22; --surf2:#12161c; --line:#2a3340;
  --ink:#e7ecf2; --ink2:#a6b2c2; --ink3:#778393;
  --acc:#2ee6a8; --acc2:#b06cf0; --warn:#ffcc66; --bad:#ff6b6b; --ok:#2ee6a8;
  --chamf: polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px);
  --t: 0.45s cubic-bezier(.22,.8,.3,1);
}
*{box-sizing:border-box}
/* Template načítá Tailwind CDN, jehož Preflight ruší odrážky, čísla a odsazení seznamů. */
.root ul{list-style:disc; padding-left:20px; margin:10px 0}
.root ol{list-style:decimal; padding-left:22px; margin:10px 0}
.root li{margin:5px 0; padding-left:2px}
.root li::marker{color:var(--acc)}
.root p{margin:10px 0}
.root h3{margin:0}
.root{
  min-height:100vh; background:var(--bg); color:var(--ink);
  font-family:'Inter',system-ui,sans-serif; font-size:16px; line-height:1.65;
  position:relative;
}
.hexbg{position:fixed; inset:0; background-image:${HEX}; opacity:.06; pointer-events:none; z-index:0}
.glow{position:fixed; top:-160px; left:0; right:0; height:420px;
  background:radial-gradient(ellipse 380px 210px at 50% 50%, rgba(46,230,168,.16), transparent 68%); filter:blur(30px); pointer-events:none; z-index:0}

/* ── Hlavička ───────────────────────────────────────── */
.hdr{position:relative; z-index:1; border-bottom:1px solid var(--line); background:linear-gradient(180deg,rgba(46,230,168,.05),transparent)}
.hdr-in{max-width:1180px; margin:0 auto; padding:26px 20px 22px; display:flex; gap:20px; align-items:center; flex-wrap:wrap}
.tiles{display:flex; gap:10px}
.tile{width:74px; height:82px; background:var(--surf); border:1px solid var(--line); clip-path:var(--chamf);
  display:flex; flex-direction:column; justify-content:center; align-items:center; gap:1px; flex:none}
.tile b{font-family:'Space Grotesk',sans-serif; font-size:30px; line-height:1; font-weight:700}
.tile small{font-size:10px; color:var(--ink3); font-family:'JetBrains Mono',monospace; letter-spacing:.02em}
.tile .z{font-family:'JetBrains Mono',monospace; font-size:11px; color:var(--ink3)}
.tile--s b{color:var(--warn)} .tile--cl b{color:var(--acc)}
.hdr-txt{flex:1 1 320px; min-width:0}
h1{font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:clamp(23px,4.2vw,34px); margin:0 0 6px; letter-spacing:-.01em}
h1 .sep{color:var(--acc)}
.sub{color:var(--ink2); font-size:15px; margin:0}
.sub b{color:var(--acc)}

/* ── Rozložení: boční lišta + obsah ─────────────────── */
.shell{position:relative; z-index:1; max-width:1180px; margin:0 auto; padding:24px 20px 80px; display:flex; gap:28px; align-items:flex-start}
.rail{width:228px; flex:none; position:sticky; top:16px; display:flex; flex-direction:column; gap:4px}
.rail-h{font-family:'JetBrains Mono',monospace; font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:var(--ink3); padding:0 12px 8px}
.nav{display:flex; align-items:center; gap:11px; min-height:46px; padding:10px 12px; cursor:pointer; width:100%;
  background:transparent; border:1px solid transparent; color:var(--ink2); font:inherit; font-size:14.5px; text-align:left;
  transition:all var(--t); clip-path:var(--chamf)}
.nav:hover{background:rgba(46,230,168,.07); color:var(--ink)}
.nav.is-on{background:rgba(46,230,168,.12); border-color:var(--acc); color:var(--ink); font-weight:600}
.nav-n{font-family:'JetBrains Mono',monospace; font-size:11px; color:var(--acc); min-width:18px}
.main{flex:1; min-width:0; display:flex; flex-direction:column; gap:16px; animation:slidein .5s cubic-bezier(.22,.8,.3,1)}
@keyframes slidein{from{opacity:0; transform:translateY(12px)} to{opacity:1; transform:none}}
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important}
}

h2{font-family:'Space Grotesk',sans-serif; font-size:23px; font-weight:700; margin:6px 0 2px; letter-spacing:-.01em}
h2 .hash{color:var(--acc); font-family:'JetBrains Mono',monospace; font-size:16px; margin-right:8px}
.lead{color:var(--ink2); font-size:15px; margin:0 0 6px; max-width:70ch}

/* ── Zkosené boxy ───────────────────────────────────── */
.chamfer{background:var(--line); clip-path:var(--chamf); padding:1px; transition:all var(--t)}
.chamfer-in{background:var(--surf); clip-path:var(--chamf); padding:18px 20px}
.chamfer--acc{background:var(--acc)} .chamfer--acc .chamfer-in{background:linear-gradient(135deg,rgba(46,230,168,.10),rgba(46,230,168,.02)),var(--surf)}
.chamfer--v{background:var(--acc2)} .chamfer--v .chamfer-in{background:linear-gradient(135deg,rgba(176,108,240,.10),rgba(176,108,240,.02)),var(--surf)}
.chamfer--warn{background:var(--warn)} .chamfer--warn .chamfer-in{background:linear-gradient(135deg,rgba(255,204,102,.10),rgba(255,204,102,.02)),var(--surf)}
.chamfer p:first-child{margin-top:0} .chamfer p:last-child{margin-bottom:0}
.grid2{display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:14px; align-items:start}
.bx-h{font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:16px; margin:0 0 8px; color:var(--acc)}
.bx-h--v{color:var(--acc2)} .bx-h--w{color:var(--warn)}

/* ── Rovnice (signature) ────────────────────────────── */
.eq{background:#0a0d11; border-left:3px solid var(--acc); margin:14px 0; padding:12px 18px;
  font-family:'JetBrains Mono',monospace; font-size:15px; overflow-x:auto; overflow-y:hidden; scrollbar-width:thin}
.eq-row{display:flex; align-items:center; gap:14px; min-width:max-content}
.eq-l{color:var(--acc)} .eq-r{color:var(--acc2)}
.eq-arrow{display:inline-flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; min-width:74px; padding:0 10px; flex:none}
.eq-line{display:block; height:2px; width:64px; background:linear-gradient(90deg,var(--acc),var(--acc2));
  position:relative; transform-origin:left; animation:draw .45s cubic-bezier(.22,.8,.3,1) both}
@keyframes draw{from{transform:scaleX(0)} to{transform:scaleX(1)}}
.eq-head{position:absolute; right:-9px; top:-12px; color:var(--acc2); font-size:17px; line-height:1}
.eq-cond{font-size:11px; color:var(--ink3); white-space:nowrap; line-height:1.3; text-align:center}
.eq-hide{background:rgba(176,108,240,.12); border:1px dashed var(--acc2); color:var(--acc2); font:inherit; font-size:13px;
  padding:6px 12px; cursor:pointer; transition:all var(--t); min-height:34px}
.eq-hide:hover{background:rgba(176,108,240,.24)}
.eq-note{margin-top:10px; font-family:'Inter',sans-serif; font-size:13.5px; color:var(--ink3); line-height:1.6}

/* ── Rozbalovací sekce ──────────────────────────────── */
.fold{background:var(--line); clip-path:var(--chamf); padding:1px; transition:all var(--t)}
.fold.is-open{background:linear-gradient(135deg,var(--acc),var(--line) 60%)}
.fold-h{width:100%; display:flex; align-items:center; gap:12px; background:var(--surf); border:0; color:var(--ink);
  font:inherit; font-family:'Space Grotesk',sans-serif; font-weight:600; font-size:16.5px; text-align:left;
  padding:15px 18px; cursor:pointer; min-height:52px; clip-path:var(--chamf); transition:background var(--t)}
.fold-h:hover{background:#1c212a}
.fold.is-open .fold-h{clip-path:polygon(16px 0,100% 0,100% 100%,0 100%,0 16px)}
.fold-t{flex:1; min-width:0}
.fold-b{font-family:'JetBrains Mono',monospace; font-size:10.5px; letter-spacing:.06em; color:var(--acc);
  border:1px solid rgba(46,230,168,.4); padding:3px 8px; white-space:nowrap; flex:none}
.fold-x{font-family:'JetBrains Mono',monospace; color:var(--acc); font-size:20px; width:18px; text-align:center}
.fold-c{background:var(--surf2); padding:4px 18px 18px; clip-path:polygon(0 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%)}
.fold-c ul,.fold-c ol{padding-left:20px; margin:10px 0}
.fold-c li{margin:5px 0}
.fold-c p{margin:10px 0}

/* ── Zvýraznění v textu ─────────────────────────────── */
.k{color:var(--acc); font-weight:600}
.m{font-family:'JetBrains Mono',monospace; font-size:.94em; color:var(--ink); background:rgba(255,255,255,.05); padding:1px 5px}
.warn{background:rgba(255,204,102,.08); border-left:3px solid var(--warn); padding:10px 14px; margin:12px 0; font-size:14.5px; color:#f3e2bd}

/* ── Tabulky ────────────────────────────────────────── */
.tw{overflow-x:auto; margin:12px 0}
.tbl{border-collapse:collapse; width:100%; min-width:460px; font-size:14.5px}
.tbl th{font-family:'Space Grotesk',sans-serif; text-align:left; padding:10px 12px; border-bottom:2px solid var(--acc);
  color:var(--ink); font-size:13.5px; white-space:nowrap}
.tbl td{padding:9px 12px; border-bottom:1px solid var(--line); color:var(--ink2); vertical-align:top}
.tbl tr:hover td{background:rgba(46,230,168,.04)}
.tbl--mono td:first-child,.tbl--mono td:nth-child(2){font-family:'JetBrains Mono',monospace; color:var(--ink)}

/* ── Tlačítka ───────────────────────────────────────── */
.btn{background:rgba(255,255,255,.05); border:1px solid var(--line); color:var(--ink); font:inherit; font-size:14.5px;
  padding:10px 18px; min-height:44px; cursor:pointer; transition:all var(--t); clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
.btn:hover:not(:disabled){background:rgba(46,230,168,.12); border-color:var(--acc)}
.btn:disabled{opacity:.35; cursor:not-allowed}
.btn-accent{background:rgba(46,230,168,.16); border-color:var(--acc); color:var(--acc); font-weight:600}
.btn-mini{padding:7px 12px; min-height:36px; font-size:13px}
.btn-reveal{margin-top:12px; border-style:dashed; border-color:var(--acc2); color:var(--acc2); background:rgba(176,108,240,.07)}
.btn-reveal:hover:not(:disabled){background:rgba(176,108,240,.18); border-color:var(--acc2)}

/* ── Řešené příklady ────────────────────────────────── */
.prob{margin:0}
.prob-h{display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px}
.prob-n{font-family:'JetBrains Mono',monospace; font-size:12px; color:#0d1117; background:var(--acc); padding:3px 8px; font-weight:700}
.prob-t{font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:16.5px; flex:1; min-width:180px}
.prob-d{font-size:11.5px; font-family:'JetBrains Mono',monospace; padding:3px 9px; border:1px solid; white-space:nowrap}
.d-easy{color:var(--acc); border-color:rgba(46,230,168,.45)}
.d-med{color:var(--warn); border-color:rgba(255,204,102,.45)}
.d-hard{color:var(--bad); border-color:rgba(255,107,107,.45)}
.prob-z{color:var(--ink2); font-size:15px}
.prob-z ul{padding-left:20px; margin:8px 0}
.reveal{margin-top:14px; animation:slidein .45s cubic-bezier(.22,.8,.3,1)}
.sol{background:var(--surf2); border-left:3px solid var(--acc2); padding:14px 16px}
.sol-h{font-family:'JetBrains Mono',monospace; font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--acc2); margin:14px 0 6px}
.sol-h:first-child{margin-top:0}
.sol-b{color:var(--ink2); font-size:14.5px}
.sol-steps{padding-left:22px; margin:6px 0; color:var(--ink2); font-size:14.5px}
.sol-steps li{margin:8px 0; animation:slidein .45s cubic-bezier(.22,.8,.3,1) both}
.sol-steps li:nth-child(2){animation-delay:.08s} .sol-steps li:nth-child(3){animation-delay:.16s}
.sol-steps li:nth-child(4){animation-delay:.24s} .sol-steps li:nth-child(5){animation-delay:.32s}
.sol-steps li:nth-child(6){animation-delay:.4s}
.sol-res{margin-top:16px; display:flex; align-items:center; gap:12px; flex-wrap:wrap;
  background:rgba(46,230,168,.10); border:1px solid var(--acc); padding:12px 16px}
.sol-res-l{font-family:'JetBrains Mono',monospace; font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--acc)}
.sol-res-v{font-family:'JetBrains Mono',monospace; font-size:16px; color:var(--ink); font-weight:600}

/* ── Kontrola výsledku ──────────────────────────────── */
.numchk{margin-top:14px; background:var(--surf2); border:1px dashed var(--line); padding:12px 14px}
.numchk-l{display:block; font-size:13px; color:var(--ink3); margin-bottom:8px}
.numchk-row{display:flex; gap:8px; align-items:center; flex-wrap:wrap}
.numchk-i{background:#0a0d11; border:1px solid var(--line); color:var(--ink); font-family:'JetBrains Mono',monospace;
  font-size:15px; padding:10px 12px; min-height:44px; width:170px; transition:border-color var(--t)}
.numchk-i:focus{outline:none; border-color:var(--acc)}
.numchk-u{font-family:'JetBrains Mono',monospace; color:var(--ink3); font-size:14px}
.numchk-fb{margin-top:10px; font-size:14px}
.numchk-fb.is-ok{color:var(--ok)} .numchk-fb.is-bad{color:var(--bad)}

/* ── Kartičky ───────────────────────────────────────── */
.fc-wrap{max-width:620px; margin:0 auto; width:100%}
.fc-meta{display:flex; justify-content:space-between; align-items:center; color:var(--ink3);
  font-family:'JetBrains Mono',monospace; font-size:13px; margin-bottom:12px}
.fc{perspective:1400px; cursor:pointer; margin-bottom:16px}
.fc-in{position:relative; width:100%; min-height:250px; transform-style:preserve-3d; transition:transform .4s cubic-bezier(.22,.8,.3,1)}
.fc.is-flip .fc-in{transform:rotateY(180deg)}
.fc-face{position:absolute; inset:0; backface-visibility:hidden; display:flex; flex-direction:column;
  align-items:center; justify-content:center; gap:14px; padding:28px 26px; text-align:center;
  border:1px solid var(--line); clip-path:var(--chamf)}
.fc-front{background:var(--surf)}
.fc-back{background:linear-gradient(135deg,rgba(176,108,240,.13),rgba(46,230,168,.05)),var(--surf); border-color:var(--acc2); transform:rotateY(180deg)}
.fc-tag{font-family:'JetBrains Mono',monospace; font-size:10.5px; letter-spacing:.12em; text-transform:uppercase; color:var(--acc)}
.fc-text{font-size:19px; line-height:1.55; font-family:'Space Grotesk',sans-serif; font-weight:600}
.fc-back .fc-text{font-size:16.5px; font-family:'Inter',sans-serif; font-weight:400; color:var(--ink)}
.fc-hint{font-size:12px; color:var(--ink3)}
.fc-nav{display:flex; justify-content:space-between; gap:10px}
.fc-dots{display:flex; gap:0; flex-wrap:wrap; justify-content:center; margin-top:8px}
.fc-dot{width:24px; height:24px; border:0; padding:7px; background:var(--line); background-clip:content-box; cursor:pointer; transition:all var(--t)}
.fc-dot.is-on{background:var(--acc); transform:scale(1.35)}

/* ── Vzorový test ───────────────────────────────────── */
.ti{margin:0}
.ti-h{display:flex; align-items:flex-start; gap:12px; flex-wrap:wrap}
.ti-n{font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:700; color:var(--acc);
  border:1px solid rgba(46,230,168,.45); min-width:30px; height:30px; display:flex; align-items:center;
  justify-content:center; flex:none; transition:all var(--t)}
.ti-n.is-ok{background:var(--ok); border-color:var(--ok); color:#0d1117}
.ti-n.is-bad{background:var(--bad); border-color:var(--bad); color:#0d1117}
.ti-q{flex:1; min-width:200px; font-family:'Space Grotesk',sans-serif; font-weight:600; font-size:16.5px; line-height:1.5}
.ti-tag{font-family:'JetBrains Mono',monospace; font-size:10.5px; letter-spacing:.06em; color:var(--acc2);
  border:1px solid rgba(176,108,240,.45); padding:3px 8px; white-space:nowrap; flex:none; align-self:center}
.ti-ans{margin-bottom:12px}
.ti-ans .eq{margin:10px 0}
.ti-score{position:sticky; top:8px; z-index:4}
.ti-score-row{display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap}
.ti-bar{margin-top:12px; height:6px; background:rgba(255,255,255,.07)}
.ti-bar-fill{height:100%; background:linear-gradient(90deg,var(--acc),var(--acc2)); transition:width .8s cubic-bezier(.22,.8,.3,1)}

/* ── Kvíz ───────────────────────────────────────────── */
.qz{display:flex; flex-direction:column; gap:16px; max-width:700px; margin:0 auto; width:100%}
.qz-dots{display:flex; gap:7px; justify-content:center; flex-wrap:wrap}
.qz-dot{width:20px; height:20px; border:1px solid var(--line); background:#1b212a; padding:0; cursor:pointer;
  transition:all var(--t); clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
.qz-dot.is-current{background:var(--acc); border-color:var(--acc); transform:scale(1.25)}
.qz-dot.is-ok{background:var(--ok); border-color:var(--ok)}
.qz-dot.is-bad{background:var(--bad); border-color:var(--bad)}
.qz-num{font-family:'JetBrains Mono',monospace; font-size:12px; color:var(--ink3); margin-bottom:8px}
.qz-q{font-family:'Space Grotesk',sans-serif; font-size:18px; font-weight:600; line-height:1.5; margin-bottom:18px}
.qz-opts{display:flex; flex-direction:column; gap:9px}
.qz-opt{display:flex; align-items:center; gap:11px; padding:13px 16px; min-height:48px; cursor:pointer; user-select:none;
  background:rgba(255,255,255,.035); border:1px solid var(--line); font-size:15px; transition:all var(--t);
  clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
.qz-opt:hover{background:rgba(46,230,168,.07)}
.qz-opt.is-sel{background:rgba(46,230,168,.12); border-color:var(--acc)}
.qz-opt.is-ok{background:rgba(46,230,168,.15); border-color:var(--ok)}
.qz-opt.is-bad{background:rgba(255,107,107,.13); border-color:var(--bad)}
.qz-cb{font-size:17px; color:var(--ink2); min-width:19px}
.qz-fb{margin-top:18px; padding:15px 16px; background:var(--surf2); border-left:3px solid}
.qz-fb.is-ok{border-color:var(--ok)} .qz-fb.is-bad{border-color:var(--bad)}
.qz-fb-h{font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:16px; margin-bottom:8px}
.qz-fb.is-ok .qz-fb-h{color:var(--ok)} .qz-fb.is-bad .qz-fb-h{color:var(--bad)}
.qz-fb-c{color:var(--acc); font-size:14px; margin-bottom:6px; font-family:'JetBrains Mono',monospace}
.qz-fb-e{color:var(--ink2); font-size:14.5px; line-height:1.6}
.qz-fb-t{color:var(--warn); font-size:13.5px; margin-top:10px; font-style:italic}
.qz-nav{display:flex; justify-content:space-between; gap:10px}
.qz-results{display:flex; justify-content:center; padding:24px 0}
.qz-results .chamfer{max-width:420px; width:100%}
.qz-results .chamfer-in{text-align:center; padding:38px 32px}
.qz-score{font-family:'Space Grotesk',sans-serif; font-size:50px; font-weight:700; line-height:1.1; color:var(--acc)}
.qz-pct{font-family:'JetBrains Mono',monospace; font-size:20px; color:var(--ink3); margin-bottom:16px}
.qz-msg{color:var(--ink2); font-size:16px; margin-bottom:24px}

/* ── Mobil ──────────────────────────────────────────── */
@media (max-width:900px){
  .shell{flex-direction:column; align-items:stretch; gap:18px; padding:18px 14px 70px}
  .rail{width:auto; min-width:0; max-width:100%; flex-direction:row; overflow-x:auto; gap:6px; top:0; padding:10px 0;
    background:var(--bg); border-bottom:1px solid var(--line); z-index:5; -webkit-overflow-scrolling:touch}
  .rail-h{display:none}
  .nav{white-space:nowrap; flex:none; min-height:44px}
  .hdr-in{padding:20px 14px 18px}
  .tile{width:62px; height:70px} .tile b{font-size:25px}
  .fc-in{min-height:280px}
  .fold-b{display:none}
  .ti-score{position:static}
  .ti-tag{display:none}
}
@media (max-width:420px){ .tiles{display:none} }
`;

/* ═══ Rozložení 2: horní záložky místo boční lišty ═══ */
const CSS2 = `
.hd2{position:relative; z-index:1; border-bottom:1px solid var(--line);
  background:linear-gradient(120deg,rgba(46,230,168,.07),transparent 45%,rgba(176,108,240,.07))}
.hd2-in{max-width:1080px; margin:0 auto; padding:30px 20px 24px}
.hd2-kick{font-family:'JetBrains Mono',monospace; font-size:12px; letter-spacing:.16em; text-transform:uppercase; color:var(--acc); margin-bottom:8px}
.pstrip{display:flex; gap:8px; margin-top:18px; flex-wrap:wrap}
.ptile{position:relative; width:76px; height:84px; background:var(--surf); border:1px solid var(--line); clip-path:var(--chamf);
  display:flex; flex-direction:column; align-items:center; justify-content:center; transition:transform var(--t)}
.ptile:hover{transform:translateY(-3px)}
.ptile b{font-family:'Space Grotesk',sans-serif; font-size:28px; line-height:1.05}
.ptile small{font-family:'JetBrains Mono',monospace; font-size:10px; color:var(--ink3)}
.ptile-z{position:absolute; top:5px; left:22px; font-family:'JetBrains Mono',monospace; font-size:10.5px; color:var(--ink3)}
.ptile-g{position:absolute; top:5px; right:8px; font-family:'JetBrains Mono',monospace; font-size:9.5px; color:var(--ink3)}
.ptile--IA b{color:#ffcc66} .ptile--IIA b{color:var(--acc)} .ptile--IIIA b{color:var(--acc2)}
.ptile--IA{border-bottom:3px solid #ffcc66} .ptile--IIA{border-bottom:3px solid var(--acc)} .ptile--IIIA{border-bottom:3px solid var(--acc2)}

.tabs{position:sticky; top:0; z-index:8; display:flex; gap:4px; overflow-x:auto; padding:10px max(20px, calc((100% - 1040px)/2));
  background:rgba(16,19,24,.94); backdrop-filter:blur(10px); border-bottom:1px solid var(--line); scrollbar-width:thin}
.tabb{flex:none; display:flex; align-items:center; gap:6px; min-height:44px; padding:8px 10px; background:transparent; border:1px solid transparent;
  color:var(--ink2); font:inherit; font-size:14px; cursor:pointer; white-space:nowrap; transition:all var(--t);
  clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
.tabb:hover{background:rgba(46,230,168,.07); color:var(--ink)}
.tabb.is-on{background:rgba(46,230,168,.13); border-color:var(--acc); color:var(--ink); font-weight:600}
.tabb-n{font-family:'JetBrains Mono',monospace; font-size:11px; color:var(--acc)}
.main2{position:relative; z-index:1; max-width:1080px; margin:0 auto; padding:26px 20px 90px; display:flex; flex-direction:column; gap:16px;
  animation:slidein .5s cubic-bezier(.22,.8,.3,1)}
.main2 > *{min-width:0}
@media (min-width:900px){ .tabs{flex-wrap:wrap; justify-content:center} }
.grid3{display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:14px}
.grid2 > *, .grid3 > *{min-width:0}

/* konfigurace v rámečcích */
.cfg-grid{display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:14px; margin:10px 0}
.cfg-wrap{background:#0a0d11; border-left:3px solid var(--acc); padding:12px 16px; margin:8px 0; overflow-x:auto}
.cfg-t{font-family:'Space Grotesk',sans-serif; font-weight:600; font-size:15px; margin-bottom:10px}
.cfg{display:flex; flex-wrap:wrap; gap:10px 12px; align-items:flex-start}
.cfg-core{font-family:'JetBrains Mono',monospace; color:var(--ink2); font-size:15px; padding-top:7px}
.orb{display:flex; flex-direction:column; align-items:center; gap:4px}
.orb-boxes{display:flex}
.ob{width:32px; height:34px; border:1px solid var(--acc); margin-left:-1px; display:flex; align-items:center; justify-content:center;
  font-family:'JetBrains Mono',monospace; font-size:15px; color:var(--ink); letter-spacing:-2px}
.ob:first-child{margin-left:0}
.ob.is-ex{border-color:var(--acc2); background:rgba(176,108,240,.13); color:#e6d2ff}
.orb-l{font-family:'JetBrains Mono',monospace; font-size:12px; color:var(--ink3)}
.cfg-n{margin-top:8px; font-family:'JetBrains Mono',monospace; font-size:13px; color:var(--ink2)}

/* pravda / nepravda */
.tf{display:flex; flex-direction:column}
.tf-row{display:flex; flex-wrap:wrap; align-items:center; gap:10px; padding:9px 6px; border-bottom:1px solid var(--line); transition:background var(--t)}
.tf-s{flex:1; min-width:180px; font-size:15.5px}
.tf-btns{display:flex; gap:6px}
.tf-b{min-width:46px; min-height:42px; background:rgba(255,255,255,.04); border:1px solid var(--line); color:var(--ink2); font:inherit;
  font-family:'JetBrains Mono',monospace; font-weight:600; cursor:pointer; transition:all var(--t)}
.tf-b:hover:not(:disabled){border-color:var(--acc)}
.tf-b.is-on{background:rgba(46,230,168,.18); border-color:var(--acc); color:var(--acc)}
.tf-b--n.is-on{background:rgba(255,107,107,.16); border-color:var(--bad); color:var(--bad)}
.tf-b:disabled{cursor:default}
.tf-row.is-ok{background:rgba(46,230,168,.07)} .tf-row.is-ok .tf-s{color:var(--ok)}
.tf-row.is-bad{background:rgba(255,107,107,.08)} .tf-row.is-bad .tf-s{color:var(--bad)}
.tf-fix{flex-basis:100%; font-size:14px; color:var(--warn); padding-left:4px}
.tf-why{flex-basis:100%; font-size:13.5px; color:var(--ink3); padding-left:4px}
.tf-foot{display:flex; align-items:center; gap:14px; margin-top:14px; flex-wrap:wrap}
.tf-score{font-family:'JetBrains Mono',monospace; color:var(--acc); font-size:15px}

/* segmentový přepínač */
.seg{display:flex; flex-wrap:wrap; gap:6px; margin:4px 0 12px}
.seg-b{min-height:42px; padding:8px 14px; background:rgba(255,255,255,.04); border:1px solid var(--line); color:var(--ink2); font:inherit; font-size:14px;
  cursor:pointer; transition:all var(--t)}
.seg-b:hover{border-color:var(--acc); color:var(--ink)}
.seg-b.is-on{background:rgba(46,230,168,.14); border-color:var(--acc); color:var(--ink); font-weight:600}

/* elektrolýza */
.ely{width:100%; max-width:520px; display:block; margin:6px auto}
.ely-wire{stroke:var(--ink3); stroke-width:2; fill:none}
.ely-src{fill:var(--surf2); stroke:var(--ink2)}
.ely-pm{fill:var(--ink); font-family:'JetBrains Mono',monospace; font-size:15px}
.ely-beaker{fill:none; stroke:var(--ink2); stroke-width:2}
.ely-liq{fill:rgba(46,230,168,.09); transition:fill var(--t)} .ely-liq.is-melt{fill:rgba(255,140,60,.16)}
.ely-el{fill:#3a4452; stroke:var(--ink3)}
.ely-ion{font-family:'JetBrains Mono',monospace; font-size:15px}
.ely-ion--c{fill:var(--acc)} .ely-ion--a{fill:var(--acc2)}
.ely-lab{fill:var(--warn); font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:13px}

/* vápenný cyklus */
.cy{width:100%; max-width:480px; display:block; margin:6px auto 10px}
.cy-node rect{fill:#0a0d11; stroke:var(--acc)}
.cy-node text{fill:var(--ink); font-family:'JetBrains Mono',monospace; font-size:17px}
.cy-ar{stroke:var(--line); stroke-width:4; cursor:pointer; transition:stroke var(--t)}
.cy-ar:hover{stroke:#5a4a7a}
.cy-ar.is-on{stroke:var(--acc2)}
.cy-lab{fill:var(--acc2); font-family:'Space Grotesk',sans-serif; font-size:14px; font-weight:600; cursor:pointer}
.cy-sub{fill:var(--ink3); font-family:'Inter',sans-serif; font-size:11.5px}

/* plameny */
.flames{display:grid; grid-template-columns:repeat(auto-fill,minmax(130px,1fr)); gap:10px}
.fl{background:#0a0d11; border:1px solid var(--line); padding:12px 8px 10px; text-align:center}
.fl-f{width:44px; height:64px; margin:0 auto 6px; border-radius:50% 50% 45% 45% / 62% 62% 38% 38%;
  animation:flick 1.8s ease-in-out infinite alternate; filter:blur(1px)}
@keyframes flick{from{transform:scaleY(1) skewX(0)} to{transform:scaleY(1.08) skewX(-3deg)}}
.fl-el{font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:20px}
.fl-n{font-size:13px; color:var(--ink2); line-height:1.4}

/* drill */
.dr-stat{font-family:'JetBrains Mono',monospace; font-size:13px; color:var(--ink3); margin-bottom:10px}
.dr-stat b{color:var(--acc)}
.dr-ask{font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:700; margin:6px 0 16px}
.dr-ask.is-f{font-family:'JetBrains Mono',monospace; color:var(--acc); font-size:26px}
.qz-opt.is-mono{font-family:'JetBrains Mono',monospace}

/* tabulka úlohy 6 */
.u6{min-width:520px}
.u6 td{vertical-align:middle}
.cell{display:inline-flex; align-items:center; gap:6px}
.cell input{width:112px; min-height:40px; background:#0a0d11; border:1px solid var(--line); color:var(--ink); padding:6px 9px;
  font-family:'JetBrains Mono',monospace; font-size:14.5px; transition:border-color var(--t), background var(--t)}
.cell input:focus{outline:none; border-color:var(--acc)}
.cell.is-ok input{border-color:var(--ok); background:rgba(46,230,168,.1)}
.cell.is-bad input{border-color:var(--bad); background:rgba(255,107,107,.1)}
.cell-u{font-family:'JetBrains Mono',monospace; font-size:12.5px; color:var(--ink3)}
.cell-g{font-family:'JetBrains Mono',monospace; color:var(--warn); font-weight:600}

.fc-back .fc-text{white-space:pre-line}
.formula{font-family:'JetBrains Mono',monospace; background:#0a0d11; border-left:3px solid var(--acc2); padding:8px 12px; margin:6px 0; font-size:14.5px}
.tahak-eq .eq{margin:8px 0}

@media (max-width:640px){
  .hd2-in{padding:22px 14px 18px}
  .ptile{width:60px; height:68px} .ptile b{font-size:22px} .ptile-z{top:3px; left:6px; font-size:9px} .ptile-g{display:none}
  .main2{padding:20px 14px 70px}
  .cfg-grid{grid-template-columns:1fr}
  .chamfer-in{padding:16px 14px}
  .dr-ask{font-size:19px} .dr-ask.is-f{font-size:22px}
  .fold-c{padding:4px 12px 16px}
}
`;

/* ═══════════════════════════════════════════════════════════════════
   NOVÉ KOMPONENTY — konfigurace v rámečcích, pravda/nepravda, schémata
   ═══════════════════════════════════════════════════════════════════ */

/** Elektronová konfigurace v rámečcích.
 *  orbs: [{ l:"3s", e:[2] }, { l:"3p", e:[1,0,0], ex:true }]  — e = počet elektronů v každém rámečku */
function Cfg({ title, orbs, note, core }) {
  return (
    <div className="cfg-wrap">
      {title && <div className="cfg-t">{title}</div>}
      <div className="cfg">
        {core && <div className="cfg-core">{core}</div>}
        {orbs.map((o, i) => (
          <div key={i} className="orb">
            <div className="orb-boxes">
              {o.e.map((n, j) => (
                <span key={j} className={"ob" + (o.ex ? " is-ex" : "")}>
                  {n === 2 ? "↑↓" : n === 1 ? "↑" : ""}
                </span>
              ))}
            </div>
            <span className="orb-l">{o.l}</span>
          </div>
        ))}
      </div>
      {note && <div className="cfg-n">{note}</div>}
    </div>
  );
}

/** Pravda / nepravda se zobrazením opravy (formát otázky č. 3 z minulého testu). */
function TF({ items, onDone }) {
  const [marks, setMarks] = useState({});
  const [checked, setChecked] = useState(false);
  const all = items.every((_, i) => marks[i] !== undefined);
  const check = () => {
    setChecked(true);
    if (onDone) onDone(items.every((it, i) => marks[i] === it.ok));
  };
  const reset = () => { setMarks({}); setChecked(false); };
  const good = items.filter((it, i) => marks[i] === it.ok).length;
  return (
    <div className="tf">
      {items.map((it, i) => {
        let cls = "tf-row";
        if (checked) cls += marks[i] === it.ok ? " is-ok" : " is-bad";
        return (
          <div key={i} className={cls}>
            <span className="tf-s">{it.s}</span>
            <span className="tf-btns">
              <button className={"tf-b" + (marks[i] === true ? " is-on" : "")} disabled={checked}
                      onClick={() => setMarks(m => ({ ...m, [i]: true }))}>P</button>
              <button className={"tf-b tf-b--n" + (marks[i] === false ? " is-on" : "")} disabled={checked}
                      onClick={() => setMarks(m => ({ ...m, [i]: false }))}>N</button>
            </span>
            {checked && !it.ok && <div className="tf-fix">✎ Oprava: {it.fix}</div>}
            {checked && it.ok && it.why && <div className="tf-why">{it.why}</div>}
          </div>
        );
      })}
      <div className="tf-foot">
        {!checked
          ? <button className="btn btn-accent" onClick={check} disabled={!all}>Vyhodnotit {all ? "" : `(označ ještě ${items.length - Object.keys(marks).length})`}</button>
          : <>
              <span className="tf-score">{good} / {items.length} správně</span>
              <button className="btn btn-mini" onClick={reset}>Zkusit znovu</button>
            </>}
      </div>
    </div>
  );
}

/** Převod zápisu čísla: „2,01·10^23“, „2,01e23“, „2,01×10²³“, „407,8“. */
const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
function parseNum(s) {
  let t = (s || "").trim().replace(/\s/g, "").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, c => SUP[c]).replace(/,/g, ".");
  t = t.replace(/[·*×x]10\^?/i, "e");
  const x = parseFloat(t);
  return Number.isNaN(x) ? null : x;
}

/** Políčko tabulky s kontrolou. */
function Cell({ answer, unit, tol = 0.025 }) {
  const [v, setV] = useState("");
  const [st, setSt] = useState(null);
  const check = () => {
    const x = parseNum(v);
    if (x === null) { setSt(null); return; }
    setSt(Math.abs(x - answer) <= Math.abs(answer * tol) ? "ok" : "bad");
  };
  return (
    <span className={"cell" + (st ? " is-" + st : "")}>
      <input value={v} inputMode="decimal" placeholder="?"
             onChange={e => { setV(e.target.value); setSt(null); }}
             onBlur={check}
             onKeyDown={e => { if (e.key === "Enter") check(); }} />
      <span className="cell-u">{unit}</span>
    </span>
  );
}

/** Interaktivní tabulka k úloze 6 z pracovního listu. */
function Uloha6() {
  const [show, setShow] = useState(false);
  const G = ({ children }) => <span className="cell-g">{children}</span>;
  return (
    <Box tone="acc">
      <div className="bx-h">PL úloha 6 · 4 Al + 3 O₂ → 2 Al₂O₃ — doplň chybějící údaje</div>
      <p className="lead" style={{ fontSize: 14 }}>
        Piš číslo, potvrď Enterem nebo kliknutím jinam. Zelená = sedí (tolerance ±2,5 %, takže zaokrouhlené molární hmotnosti nevadí).
        Počet kusů piš jako <M>2,01e23</M> nebo <M>2,01·10^23</M>.
      </p>
      <div className="tw">
        <table className="tbl u6">
          <thead><tr><th>4 Al</th><th>3 O₂</th><th>2 Al₂O₃</th></tr></thead>
          <tbody>
            <tr><td><G>8 mol</G></td><td><Cell answer={6} unit="mol" /></td><td><Cell answer={407.8} unit="g" /></td></tr>
            <tr><td><Cell answer={323.8} unit="g" /></td><td><Cell answer={201.7} unit="dm³" /></td><td><G>6 mol</G></td></tr>
            <tr><td><Cell answer={0.06545} unit="mol" /></td><td><G>1,1 dm³</G></td><td><Cell answer={3.337} unit="g" /></td></tr>
            <tr><td><Cell answer={2.007e23} unit="ks" /></td><td><G>8 g</G></td><td><Cell answer={16.99} unit="g" /></td></tr>
          </tbody>
        </table>
      </div>
      {!show
        ? <button className="btn btn-reveal" onClick={() => setShow(true)}>🔒 Zobrazit řešení celé tabulky</button>
        : (
          <div className="reveal">
            <div className="sol">
              <div className="sol-h">Klíč: poměr látkových množství</div>
              <div className="sol-b">
                Koeficienty říkají poměr <M>n(Al) : n(O₂) : n(Al₂O₃) = 4 : 3 : 2</M>. Každý řádek: nejdřív převeď zadaný údaj na
                <b> mol</b>, pak přes poměr na moly ostatních látek, a nakonec na g / dm³ / kusy.
                <br />M(Al) = 26,98 g/mol · M(O₂) = 32,00 g/mol · M(Al₂O₃) = 101,96 g/mol · V<sub>m</sub> = 22,41 dm³/mol · N<sub>A</sub> = 6,022·10²³ mol⁻¹
              </div>
              <div className="sol-h">Postup po řádcích</div>
              <ol className="sol-steps">
                <li><b>8 mol Al</b> → n(O₂) = 8 · 3/4 = <b>6 mol</b>; n(Al₂O₃) = 8 · 2/4 = 4 mol → m = 4 · 101,96 = <b>407,8 g</b></li>
                <li><b>6 mol Al₂O₃</b> → n(Al) = 6 · 4/2 = 12 mol → m = 12 · 26,98 = <b>323,8 g</b>; n(O₂) = 6 · 3/2 = 9 mol → V = 9 · 22,41 = <b>201,7 dm³</b></li>
                <li><b>1,1 dm³ O₂</b> → n = 1,1 / 22,41 = 0,0491 mol → n(Al) = 0,0491 · 4/3 = <b>0,0655 mol</b>; n(Al₂O₃) = 0,0491 · 2/3 = 0,0327 mol → m = <b>3,34 g</b></li>
                <li><b>8 g O₂</b> → n = 8 / 32 = 0,25 mol → n(Al) = 0,25 · 4/3 = 0,333 mol → N = 0,333 · 6,022·10²³ = <b>2,01·10²³ atomů</b>; n(Al₂O₃) = 0,25 · 2/3 = 0,1667 mol → m = <b>17,0 g</b></li>
              </ol>
              <div className="sol-res"><span className="sol-res-l">Kontrola</span>
                <span className="sol-res-v">4. řádek: m(Al) + m(O₂) = 8,99 + 8 = 17,0 g = m(Al₂O₃) ✓ (zákon zachování hmotnosti)</span></div>
            </div>
            <button className="btn btn-mini" style={{ marginTop: 10 }} onClick={() => setShow(false)}>Skrýt</button>
          </div>
        )}
    </Box>
  );
}

/** Schéma elektrolýzy — roztok AlCl₃ (PL úloha 3) vs. tavenina Al₂O₃ (výroba hliníku). */
function Elektrolyza() {
  const [mode, setMode] = useState("roztok");
  const [lab, setLab] = useState(false);
  const isR = mode === "roztok";
  return (
    <Box>
      <div className="seg">
        <button className={"seg-b" + (isR ? " is-on" : "")} onClick={() => { setMode("roztok"); setLab(false); }}>Roztok AlCl₃ (PL úloha 3)</button>
        <button className={"seg-b" + (!isR ? " is-on" : "")} onClick={() => { setMode("tavenina"); setLab(false); }}>Tavenina Al₂O₃ v kryolitu (výroba Al)</button>
      </div>
      <svg viewBox="0 0 400 230" className="ely" role="img" aria-label="Schéma elektrolýzy">
        <line x1="95" y1="18" x2="305" y2="18" className="ely-wire" />
        <line x1="95" y1="18" x2="95" y2="60" className="ely-wire" />
        <line x1="305" y1="18" x2="305" y2="60" className="ely-wire" />
        <rect x="180" y="6" width="40" height="24" className="ely-src" />
        <text x="188" y="23" className="ely-pm">−</text>
        <text x="206" y="23" className="ely-pm">+</text>
        <path d="M40 70 V205 H360 V70" className="ely-beaker" />
        <rect x="42" y="100" width="316" height="103" className={"ely-liq" + (isR ? "" : " is-melt")} />
        <rect x="86" y="60" width="18" height="125" className="ely-el ely-el--k" />
        <rect x="296" y="60" width="18" height="125" className="ely-el ely-el--a" />
        <text x="140" y="150" className="ely-ion ely-ion--c">Al³⁺ ←</text>
        <text x="215" y="150" className="ely-ion ely-ion--a">→ {isR ? "Cl⁻" : "O²⁻"}</text>
        <text x="95" y="222" textAnchor="middle" className="ely-lab">{lab ? "KATODA (−)" : "? (−)"}</text>
        <text x="305" y="222" textAnchor="middle" className="ely-lab">{lab ? "ANODA (+)" : "? (+)"}</text>
      </svg>
      {!lab
        ? <button className="btn btn-reveal" onClick={() => setLab(true)}>🔒 Ukázat označení elektrod a děje</button>
        : (
          <div className="reveal">
            {isR ? (
              <>
                <Eq left="KATODA (−):  2 H₂O + 2 e⁻" right="H₂ + 2 OH⁻" above="redukce" note="Al je neušlechtilý (v Beketovově řadě před vodíkem), proto se z VODNÉHO roztoku na katodě nevylučuje hliník, ale vodík. Pokud by učitelka chtěla jen „školní“ iontový zápis: Al³⁺ + 3 e⁻ → Al (to ale platí pro taveninu)." />
                <Eq left="ANODA (+):  2 Cl⁻ − 2 e⁻" right="Cl₂" above="oxidace" note="Na anodě se oxidují chloridové anionty na plynný chlor." />
              </>
            ) : (
              <>
                <Eq left="KATODA (−):  Al³⁺ + 3 e⁻" right="Al" above="redukce" note="Kapalný hliník se hromadí na dně elektrolyzéru (katodou je uhlíková vana)." />
                <Eq left="ANODA (+):  2 O²⁻ − 4 e⁻" right="O₂" above="oxidace" note="Kyslík ihned reaguje s uhlíkovými anodami: C + O₂ → CO₂ — anody postupně ubývají a musí se vyměňovat." />
                <Eq left="celkově:  2 Al₂O₃" right="4 Al + 3 O₂" above="elektrolýza, ≈ 950 °C" below="kryolit Na₃AlF₆" />
              </>
            )}
            <W>Pamatuj: <b>K</b>atoda = <b>K</b>ationty = redukce (přijímají e⁻). <b>A</b>noda = <b>A</b>nionty = oxidace (odevzdávají e⁻).</W>
            <button className="btn btn-mini" onClick={() => setLab(false)}>Skrýt</button>
          </div>
        )}
    </Box>
  );
}

/** Vápenný cyklus — klikací schéma. */
const CYKLUS = [
  { n: 1, name: "Pálení vápence", left: "CaCO₃", right: "CaO + CO₂", above: "t ≈ 1000 °C", below: "vápenka",
    note: "Tepelný rozklad uhličitanu vápenatého → oxid vápenatý (pálené / nehašené vápno) + oxid uhličitý. Endotermní děj." },
  { n: 2, name: "Hašení vápna", left: "CaO + H₂O", right: "Ca(OH)₂", above: "silně exotermní",
    note: "Oxid vápenatý + voda → hydroxid vápenatý (hašené vápno). Při hašení se uvolňuje hodně tepla, směs syčí." },
  { n: 3, name: "Tuhnutí malty", left: "Ca(OH)₂ + CO₂", right: "CaCO₃ + H₂O", above: "CO₂ ze vzduchu",
    note: "Malta = hašené vápno + písek + voda. Na vzduchu pohlcuje CO₂ a mění se zpět na pevný CaCO₃. Stejná reakce = DŮKAZ CO₂: vápenná voda se zakalí (vzniká bílá sraženina CaCO₃)." },
];
function VapennyCyklus() {
  const [step, setStep] = useState(0);
  const s = step ? CYKLUS[step - 1] : null;
  const cls = (k) => "cy-ar" + (step === k ? " is-on" : "");
  return (
    <Box tone="acc">
      <div className="bx-h">Vápenný cyklus — klikni na krok</div>
      <svg viewBox="0 0 400 250" className="cy" role="img" aria-label="Vápenný cyklus">
        <defs>
          <marker id="cyh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#b06cf0" />
          </marker>
        </defs>
        <line x1="240" y1="62" x2="302" y2="180" className={cls(1)} markerEnd="url(#cyh)" onClick={() => setStep(1)} />
        <line x1="268" y1="208" x2="134" y2="208" className={cls(2)} markerEnd="url(#cyh)" onClick={() => setStep(2)} />
        <line x1="98" y1="180" x2="160" y2="62" className={cls(3)} markerEnd="url(#cyh)" onClick={() => setStep(3)} />
        <g className="cy-node"><rect x="145" y="20" width="110" height="40" /><text x="200" y="46" textAnchor="middle">CaCO₃</text></g>
        <g className="cy-node"><rect x="275" y="188" width="110" height="40" /><text x="330" y="214" textAnchor="middle">CaO</text></g>
        <g className="cy-node"><rect x="15" y="188" width="118" height="40" /><text x="74" y="214" textAnchor="middle">Ca(OH)₂</text></g>
        <text x="298" y="112" className="cy-lab" onClick={() => setStep(1)}>1 · pálení</text>
        <text x="200" y="244" textAnchor="middle" className="cy-lab" onClick={() => setStep(2)}>2 · hašení</text>
        <text x="20" y="112" className="cy-lab" onClick={() => setStep(3)}>3 · tuhnutí</text>
        <text x="200" y="92" textAnchor="middle" className="cy-sub">vápenec</text>
        <text x="330" y="180" textAnchor="middle" className="cy-sub">pálené vápno</text>
        <text x="74" y="180" textAnchor="middle" className="cy-sub">hašené vápno</text>
      </svg>
      <div className="seg">
        {CYKLUS.map(c => (
          <button key={c.n} className={"seg-b" + (step === c.n ? " is-on" : "")} onClick={() => setStep(c.n)}>{c.n} · {c.name}</button>
        ))}
      </div>
      {s && <div key={step} className="reveal"><Eq left={s.left} right={s.right} above={s.above} below={s.below} note={s.note} /></div>}
    </Box>
  );
}

/** Plamenové zkoušky. */
const FLAMES = [
  { el: "Li", c1: "#ff2d55", c2: "#ff8aa0", name: "karmínově červená" },
  { el: "Na", c1: "#ffb300", c2: "#ffe680", name: "žlutá (oranžovožlutá)" },
  { el: "K",  c1: "#9b5cff", c2: "#d7b8ff", name: "fialová" },
  { el: "Ca", c1: "#ff5a1f", c2: "#ffad7a", name: "cihlově červená" },
  { el: "Sr", c1: "#e0102f", c2: "#ff7a8c", name: "karmínová (jasně červená)" },
  { el: "Ba", c1: "#5fd35a", c2: "#c4f5b0", name: "zelená (žlutozelená)" },
];
function Plameny() {
  const [hide, setHide] = useState(true);
  return (
    <Box>
      <div className="bx-h">Barvení plamene — zkus si nejdřív tipnout</div>
      <div className="flames">
        {FLAMES.map(f => (
          <div key={f.el} className="fl">
            <div className="fl-f" style={{ background: `radial-gradient(ellipse at 50% 75%, ${f.c2} 0%, ${f.c1} 45%, transparent 72%)` }} />
            <div className="fl-el">{hide ? "?" : f.el}</div>
            <div className="fl-n">{f.name}</div>
          </div>
        ))}
      </div>
      <button className="btn btn-mini" onClick={() => setHide(h => !h)} style={{ marginTop: 12 }}>{hide ? "Ukázat prvky" : "Skrýt prvky"}</button>
      <W><b>Mg ani Al plamen nebarví.</b> Hořčík ale sám hoří oslnivě <b>bílým</b> světlem — to není plamenová zkouška.</W>
    </Box>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Pomocné funkce pro drill a test
   ═══════════════════════════════════════════════════════════════════ */
function norm(s) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[.,;:!?()"'–—-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* ═══════════════════════════════════════════════════════════════════
   DATA — názvosloví a triviální názvy
   ═══════════════════════════════════════════════════════════════════ */
const SYST = [
  ["Al₂O₃", "oxid hlinitý"], ["Al(OH)₃", "hydroxid hlinitý"], ["AlCl₃", "chlorid hlinitý"], ["AlBr₃", "bromid hlinitý"],
  ["Al₂(SO₄)₃", "síran hlinitý"], ["Al₂S₃", "sulfid hlinitý"], ["AlN", "nitrid hlinitý"], ["Na[Al(OH)₄]", "tetrahydroxohlinitan sodný"],
  ["Na₃AlF₆", "hexafluorohlinitan sodný"], ["Al(NO₃)₃", "dusičnan hlinitý"],
  ["MgO", "oxid hořečnatý"], ["Mg(OH)₂", "hydroxid hořečnatý"], ["MgCO₃", "uhličitan hořečnatý"], ["MgCl₂", "chlorid hořečnatý"],
  ["Mg₃N₂", "nitrid hořečnatý"], ["MgSO₄", "síran hořečnatý"], ["Mg(HCO₃)₂", "hydrogenuhličitan hořečnatý"],
  ["CaO", "oxid vápenatý"], ["Ca(OH)₂", "hydroxid vápenatý"], ["CaCO₃", "uhličitan vápenatý"], ["Ca(HCO₃)₂", "hydrogenuhličitan vápenatý"],
  ["CaSO₄", "síran vápenatý"], ["CaCl₂", "chlorid vápenatý"], ["CaF₂", "fluorid vápenatý"], ["CaC₂", "karbid (acetylid) vápenatý"], ["CaH₂", "hydrid vápenatý"],
  ["Na₂O₂", "peroxid sodný"], ["NaOH", "hydroxid sodný"], ["Na₂CO₃", "uhličitan sodný"], ["NaHCO₃", "hydrogenuhličitan sodný"],
  ["NaH", "hydrid sodný"], ["Na₂SO₄", "síran sodný"], ["NaNO₃", "dusičnan sodný"],
  ["KO₂", "hyperoxid draselný"], ["KOH", "hydroxid draselný"], ["K₂CO₃", "uhličitan draselný"], ["KNO₃", "dusičnan draselný"], ["KCl", "chlorid draselný"],
];
const TRIV = [
  ["CaO", "pálené (nehašené) vápno"], ["Ca(OH)₂", "hašené vápno"], ["CaCO₃", "vápenec (kalcit, mramor, křída)"],
  ["CaSO₄ · 2 H₂O", "sádrovec"], ["CaSO₄ · ½ H₂O", "pálená sádra"], ["CaF₂", "fluorit (kazivec)"],
  ["CaCO₃ · MgCO₃", "dolomit"], ["MgCO₃", "magnezit"], ["MgSO₄ · 7 H₂O", "hořká (epsomská) sůl"],
  ["Al₂O₃ · n H₂O", "bauxit"], ["Na₃AlF₆", "kryolit"], ["Al₂O₃", "korund"],
  ["KAl(SO₄)₂ · 12 H₂O", "kamenec (draselno-hlinitý)"],
  ["NaCl", "halit (kamenná sůl)"], ["KCl", "sylvín"], ["KCl · MgCl₂ · 6 H₂O", "karnalit"],
  ["Na₂CO₃", "soda (kalcinovaná)"], ["Na₂CO₃ · 10 H₂O", "krystalová soda"], ["NaHCO₃", "jedlá (zažívací) soda"],
  ["Na₂SO₄ · 10 H₂O", "Glauberova sůl"], ["NaNO₃", "chilský ledek"], ["KNO₃", "draselný ledek"],
  ["K₂CO₃", "potaš"], ["NaOH", "louh sodný (žíravý natron)"], ["KOH", "louh draselný"],
];

function pickN(arr, n, exclude) {
  const pool = shuffleArray(arr.filter(x => !exclude.includes(x)));
  return pool.slice(0, n);
}

function NazvyDrill() {
  const [pool, setPool] = useState("syst");
  const [dir, setDir] = useState("f2n");
  const [seed, setSeed] = useState(0);
  const [ans, setAns] = useState(null);
  const [score, setScore] = useState({ ok: 0, all: 0, streak: 0 });

  const data = pool === "syst" ? SYST : TRIV;
  const task = useMemo(() => {
    const item = data[Math.floor(Math.random() * data.length)];
    const keyIdx = dir === "f2n" ? 1 : 0;
    const askIdx = dir === "f2n" ? 0 : 1;
    // distraktory: s jiným textem odpovědi
    const others = pickN(data.filter(d => d[keyIdx] !== item[keyIdx]), 3, []);
    const opts = shuffleArray([item, ...others]).map(d => d[keyIdx]);
    return { ask: item[askIdx], correct: item[keyIdx], opts };
  // eslint-disable-next-line
  }, [pool, dir, seed]);

  const choose = (o) => {
    if (ans) return;
    setAns(o);
    const good = o === task.correct;
    setScore(s => ({ ok: s.ok + (good ? 1 : 0), all: s.all + 1, streak: good ? s.streak + 1 : 0 }));
  };
  const next = () => { setAns(null); setSeed(x => x + 1); };

  return (
    <Box>
      <div className="seg">
        <button className={"seg-b" + (pool === "syst" ? " is-on" : "")} onClick={() => { setPool("syst"); next(); }}>Systematické názvy</button>
        <button className={"seg-b" + (pool === "triv" ? " is-on" : "")} onClick={() => { setPool("triv"); next(); }}>Triviální názvy a minerály</button>
      </div>
      <div className="seg">
        <button className={"seg-b" + (dir === "f2n" ? " is-on" : "")} onClick={() => { setDir("f2n"); next(); }}>vzorec → název</button>
        <button className={"seg-b" + (dir === "n2f" ? " is-on" : "")} onClick={() => { setDir("n2f"); next(); }}>název → vzorec</button>
      </div>
      <div className="dr-stat">
        správně <b>{score.ok}</b> / {score.all} · série <b>{score.streak}</b> {score.streak >= 5 ? "🔥" : ""}
      </div>
      <div className={"dr-ask" + (dir === "f2n" ? " is-f" : "")}>{task.ask}</div>
      <div className="qz-opts">
        {task.opts.map((o, i) => {
          let cls = "qz-opt" + (dir === "n2f" ? " is-mono" : "");
          if (ans) {
            if (o === task.correct) cls += " is-ok";
            else if (o === ans) cls += " is-bad";
          }
          return <div key={i} className={cls} onClick={() => choose(o)}>{o}</div>;
        })}
      </div>
      {ans && <button className="btn btn-accent" style={{ marginTop: 14 }} onClick={next}>Další →</button>}
    </Box>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   DATA — kvíz
   ═══════════════════════════════════════════════════════════════════ */
const QUESTIONS = [
  {
    question: "Jaká je elektronová konfigurace hliníku (Z = 13) v základním stavu?",
    type: "single",
    options: ["1s² 2s² 2p⁶ 3s² 3p¹", "1s² 2s² 2p⁶ 3s¹ 3p²", "1s² 2s² 2p⁶ 3s² 3p³", "1s² 2s² 2p⁶ 3p³"],
    correct: [0],
    explanation: "13 elektronů: 2 + 2 + 6 = 10 ([Ne]), zbývají 3 → 3s² 3p¹. Varianta 3s¹ 3p² je EXCITOVANÝ stav.",
    tip: "III.A skupina = 3 valenční elektrony = ns² np¹.",
  },
  {
    question: "Proč je hliník ve sloučeninách trojvazný, i když má v základním stavu jen jeden nespárovaný elektron?",
    type: "single",
    options: [
      "Jeden elektron z 3s se excituje do prázdného 3p orbitalu → 3s¹ 3p² = tři nespárované elektrony",
      "Hliník přijme tři elektrony od jiných atomů",
      "Hliník má v základním stavu tři nespárované elektrony",
      "Elektron přeskočí z 2p do 3d",
    ],
    correct: [0],
    explanation: "Excitace: 3s² 3p¹ → 3s¹ 3p². Tři nespárované elektrony = vaznost III (AlCl₃, Al₂O₃). Energie na excitaci se vrátí při vzniku vazeb.",
    tip: "Počet nespárovaných elektronů = vaznost.",
  },
  {
    question: "Kolik protonů, elektronů a neutronů má kation Al³⁺ (²⁷₁₃Al)?",
    type: "single",
    options: ["13 p⁺, 10 e⁻, 14 n⁰", "13 p⁺, 13 e⁻, 14 n⁰", "13 p⁺, 16 e⁻, 14 n⁰", "10 p⁺, 13 e⁻, 14 n⁰"],
    correct: [0],
    explanation: "Protony = Z = 13. Kation Al³⁺ ODEVZDAL 3 elektrony → 13 − 3 = 10 e⁻. Neutrony = A − Z = 27 − 13 = 14.",
    tip: "Kation = ztratil elektrony (+), anion = získal (−). Protony se při vzniku iontu nemění.",
  },
  {
    question: "Jakou konfiguraci má kation Al³⁺?",
    type: "single",
    options: ["1s² 2s² 2p⁶ (jako Ne)", "1s² 2s² 2p⁶ 3s²", "1s² 2s² 2p⁶ 3s² 3p⁴", "1s² 2s² 2p³"],
    correct: [0],
    explanation: "Al³⁺ má 10 elektronů → stejná konfigurace jako neon. Odejdou valenční elektrony 3s² 3p¹.",
  },
  {
    question: "Hořčík (Z = 12) a vápník (Z = 20) jsou ve sloučeninách dvojvazné. Jak vypadá excitovaný stav hořčíku?",
    type: "single",
    options: ["[Ne] 3s¹ 3p¹", "[Ne] 3s² 3p¹", "[Ne] 3s¹", "[Ne] 3p²"],
    correct: [0],
    explanation: "Základní stav Mg: [Ne] 3s² — žádný nespárovaný elektron. Excitací 3s → 3p vzniknou dva nespárované: 3s¹ 3p¹ → vaznost II. U vápníku analogicky [Ar] 4s¹ 4p¹.",
  },
  {
    question: "Který vzorec je bauxit?",
    type: "single",
    options: ["Al₂O₃ · n H₂O", "Na₃AlF₆", "Al₂O₃", "KAl(SO₄)₂ · 12 H₂O"],
    correct: [0],
    explanation: "Bauxit = hydratovaný oxid hlinitý Al₂O₃ · n H₂O (hlavní ruda pro výrobu Al). Na₃AlF₆ = kryolit, Al₂O₃ = korund, KAl(SO₄)₂·12H₂O = kamenec.",
    tip: "Bauxit má vodu („n H₂O“), korund je bezvodý a tvrdý.",
  },
  {
    question: "Čistý hliník se vyrábí elektrolýzou…",
    type: "single",
    options: ["taveniny bauxitu (Al₂O₃) rozpuštěného v kryolitu", "vodného roztoku bauxitu", "vodného roztoku kryolitu", "taveniny korundu bez přísad"],
    correct: [0],
    explanation: "Al₂O₃ taje až při ≈ 2050 °C. Kryolit Na₃AlF₆ sníží teplotu tání na ≈ 950 °C. Z vodného roztoku Al vyrobit nelze — na katodě by se vylučoval vodík.",
    tip: "Kryolit = „rozpouštědlo“, které šetří energii.",
  },
  {
    question: "V které kyselině se hliník pasivuje (nereaguje, pokryje se ochrannou vrstvou)?",
    type: "multi",
    options: ["koncentrovaná HNO₃", "koncentrovaná H₂SO₄ (za studena)", "zředěná HCl", "zředěná H₂SO₄"],
    correct: [0, 1],
    explanation: "Koncentrované oxidující kyseliny (HNO₃, za studena i H₂SO₄) vytvoří na povrchu vrstvu Al₂O₃ a reakce se zastaví → pasivace. Proto se konc. HNO₃ převáží v hliníkových cisternách. Zředěné kyseliny Al rozpouštějí za vzniku H₂.",
  },
  {
    question: "Al₂O₃ reaguje s:",
    type: "single",
    options: ["kyselinami i zásadami (je amfoterní)", "jen s kyselinami", "jen se zásadami", "nereaguje s ničím"],
    correct: [0],
    explanation: "Al₂O₃ + 6 HCl → 2 AlCl₃ + 3 H₂O a zároveň Al₂O₃ + 2 NaOH + 3 H₂O → 2 Na[Al(OH)₄]. Amfoterní je i Al a Al(OH)₃.",
    tip: "AMFOterní = AMbos = „obojí“.",
  },
  {
    question: "Co je aluminotermie?",
    type: "single",
    options: [
      "Redukce oxidů kovů hliníkem za vzniku kovu a Al₂O₃ (silně exotermní)",
      "Elektrolytická oxidace povrchu hliníku",
      "Výroba hliníku z bauxitu",
      "Tepelný rozklad hydroxidu hlinitého",
    ],
    correct: [0],
    explanation: "Např. Fe₂O₃ + 2 Al → Al₂O₃ + 2 Fe (termit, sváření kolejnic) nebo Cr₂O₃ + 2 Al → Al₂O₃ + 2 Cr. Hliník má velkou afinitu ke kyslíku, uvolní se obrovské teplo (až 2500 °C).",
  },
  {
    question: "Co je eloxování?",
    type: "single",
    options: [
      "Elektrolytická (anodická) oxidace hliníku — zesílení ochranné vrstvy Al₂O₃",
      "Pokovení hliníku zinkem",
      "Redukce oxidů hliníkem",
      "Odlévání slitin hliníku",
    ],
    correct: [0],
    explanation: "ELOX = ELektrolytická OXidace (ALuminia). Hliníkový předmět je ANODOU, na povrchu vznikne silnější vrstva Al₂O₃, která chrání a dá se barvit.",
  },
  {
    question: "Které využití patří k jednotlivým látkám? Označ SPRÁVNÉ dvojice.",
    type: "multi",
    options: [
      "korund — brusivo, ložiska hodinek, drahokamy (rubín, safír)",
      "dural — lehká pevná slitina pro letadla a auta",
      "kamenec — stavění drobného krvácení (po holení)",
      "kryolit — výroba sádry",
    ],
    correct: [0, 1, 2],
    explanation: "Korund (Al₂O₃) je druhý nejtvrdší přírodní minerál po diamantu. Dural = Al + Cu + Mg + Mn. Kamenec působí stahujícím účinkem. Kryolit se používá jako tavidlo při výrobě Al, ne sádry.",
  },
  {
    question: "Jak se uchovávají sodík a draslík?",
    type: "single",
    options: ["pod petrolejem (parafinovým olejem)", "pod vodou", "na vzduchu v otevřené nádobě", "v roztoku NaCl"],
    correct: [0],
    explanation: "Alkalické kovy prudce reagují se vzdušným kyslíkem i vlhkostí a s vodou bouřlivě. Pod petrolejem jsou izolované. (Pod vodou se uchovává bílý fosfor — nepleť si to!)",
  },
  {
    question: "Co vzniká reakcí sodíku s vodou?",
    type: "single",
    options: ["NaOH + H₂", "Na₂O + H₂", "NaOH + O₂", "NaH + O₂"],
    correct: [0],
    explanation: "2 Na + 2 H₂O → 2 NaOH + H₂↑. Roztok je zásaditý (fenolftalein zfialoví), sodík běhá po hladině (menší hustota), u draslíku se vodík vznítí.",
  },
  {
    question: "Jakou barvou barví plamen draslík a sodík?",
    type: "single",
    options: ["K fialově, Na žlutě", "K žlutě, Na fialově", "K zeleně, Na červeně", "K cihlově červeně, Na zeleně"],
    correct: [0],
    explanation: "Draslík = fialová, sodík = výrazně žlutá (pouliční sodíkové výbojky). Cihlově červená = Ca, zelená = Ba, karmínová = Li a Sr.",
    tip: "K — fialka (Kvetoucí fialka), Na — žluté sodíkové lampy.",
  },
  {
    question: "Jaký oxid vzniká hořením sodíku na vzduchu (v nadbytku kyslíku)?",
    type: "single",
    options: ["peroxid sodný Na₂O₂", "oxid sodný Na₂O", "hyperoxid sodný NaO₂", "hydroxid sodný NaOH"],
    correct: [0],
    explanation: "2 Na + O₂ → Na₂O₂ (peroxid, O je v ox. čísle −I). Draslík hoří na hyperoxid KO₂, lithium na oxid Li₂O.",
  },
  {
    question: "Jak se vyrábí sodík?",
    type: "single",
    options: ["elektrolýzou taveniny NaCl", "elektrolýzou vodného roztoku NaCl", "redukcí NaCl uhlíkem", "rozkladem Na₂CO₃ teplem"],
    correct: [0],
    explanation: "2 NaCl → 2 Na + Cl₂ (elektrolýza TAVENINY). Elektrolýzou ROZTOKU NaCl vzniká NaOH, H₂ a Cl₂ — tak se vyrábí hydroxid sodný.",
  },
  {
    question: "Která rovnice popisuje tepelný rozklad jedlé sody (kypření těsta)?",
    type: "single",
    options: ["2 NaHCO₃ → Na₂CO₃ + CO₂ + H₂O", "NaHCO₃ → NaOH + CO₂", "Na₂CO₃ → Na₂O + CO₂", "2 NaHCO₃ → 2 Na + 2 CO₂ + H₂"],
    correct: [0],
    explanation: "Hydrogenuhličitan sodný se zahřátím rozkládá na uhličitan sodný, oxid uhličitý (ten kypří těsto) a vodu. Stejný krok je na konci Solvayovy výroby sody.",
  },
  {
    question: "Které tvrzení o hořčíku je NEPRAVDIVÉ?",
    type: "single",
    options: [
      "Hořící hořčík se dá uhasit oxidem uhličitým",
      "Hořčík hoří oslnivě bílým světlem",
      "Hořčík je součástí chlorofylu",
      "Hořčík je lehčí než hliník",
    ],
    correct: [0],
    explanation: "Mg hoří i v CO₂: 2 Mg + CO₂ → 2 MgO + C. Hasí se suchým pískem. Ostatní tvrzení platí (ρ(Mg) = 1,74 g/cm³ < ρ(Al) = 2,70 g/cm³).",
  },
  {
    question: "Jak se nazývá CaO a jak vzniká?",
    type: "single",
    options: [
      "pálené vápno — tepelným rozkladem vápence",
      "hašené vápno — reakcí CaO s vodou",
      "sádra — zahřátím sádrovce",
      "vápenec — reakcí Ca(OH)₂ s CO₂",
    ],
    correct: [0],
    explanation: "CaCO₃ → CaO + CO₂ (pálení vápence ve vápenkách). CaO = oxid vápenatý = pálené (nehašené) vápno.",
  },
  {
    question: "Čím se dokazuje oxid uhličitý?",
    type: "single",
    options: ["vápennou vodou — zakalí se (vznikne CaCO₃)", "fenolftaleinem — zfialoví", "doutnající špejlí — vzplane", "škrobem — zmodrá"],
    correct: [0],
    explanation: "Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O. Nerozpustný bílý CaCO₃ způsobí zákal. (Doutnající špejle se vznítí v kyslíku.)",
  },
  {
    question: "Za PŘECHODNOU (dočasnou) tvrdost vody odpovídá:",
    type: "multi",
    options: ["Ca(HCO₃)₂", "Mg(HCO₃)₂", "CaSO₄", "Na₂CO₃"],
    correct: [0, 1],
    explanation: "Přechodná tvrdost = rozpuštěné HYDROGENUHLIČITANY vápenatý a hořečnatý. Odstraní se varem: Ca(HCO₃)₂ → CaCO₃ + CO₂ + H₂O (vzniká kotelní kámen). CaSO₄ způsobuje trvalou tvrdost, Na₂CO₃ tvrdost naopak odstraňuje.",
    tip: "HYDROGENuhličitany → přechodná, sírany → trvalá.",
  },
  {
    question: "Jak se odstraňuje TRVALÁ tvrdost vody (CaSO₄, MgSO₄)?",
    type: "multi",
    options: ["přidáním sody Na₂CO₃", "ionexy (měniči iontů)", "destilací", "pouhým varem"],
    correct: [0, 1, 2],
    explanation: "CaSO₄ + Na₂CO₃ → CaCO₃↓ + Na₂SO₄. Varem se trvalá tvrdost NEodstraní — sírany se teplem nerozkládají.",
  },
  {
    question: "Která rovnice vysvětluje vznik krasových jeskyní a krápníků?",
    type: "single",
    options: ["CaCO₃ + CO₂ + H₂O ⇄ Ca(HCO₃)₂", "CaO + H₂O → Ca(OH)₂", "CaCO₃ → CaO + CO₂", "CaSO₄ + Na₂CO₃ → CaCO₃ + Na₂SO₄"],
    correct: [0],
    explanation: "Voda s CO₂ rozpouští vápenec na rozpustný hydrogenuhličitan (vznik jeskyní). Zpětnou reakcí — když CO₂ unikne — se CaCO₃ znovu vyloučí (krápníky).",
  },
  {
    question: "Co je sádrovec a co pálená sádra?",
    type: "single",
    options: ["CaSO₄ · 2 H₂O a CaSO₄ · ½ H₂O", "CaCO₃ a CaO", "CaSO₄ a CaSO₄ · 2 H₂O", "MgSO₄ · 7 H₂O a MgSO₄"],
    correct: [0],
    explanation: "Zahřátím sádrovce (dihydrát) vznikne pálená sádra (hemihydrát). Po smíchání s vodou zase přijme vodu a ztuhne zpět na sádrovec.",
  },
  {
    question: "Které z látek jsou AMFOTERNÍ (reagují s kyselinou i s hydroxidem)?",
    type: "multi",
    options: ["Al", "Al(OH)₃", "Al₂O₃", "MgO", "CaO"],
    correct: [0, 1, 2],
    explanation: "Hliník a jeho oxid i hydroxid jsou amfoterní. MgO a CaO jsou zásadité oxidy — reagují jen s kyselinami.",
  },
  {
    question: "Co vznikne rozpouštěním hliníku v roztoku NaOH?",
    type: "single",
    options: ["Na[Al(OH)₄] + H₂", "Al(OH)₃ + Na", "Al₂O₃ + NaH", "nic, Al s hydroxidy nereaguje"],
    correct: [0],
    explanation: "2 Al + 2 NaOH + 6 H₂O → 2 Na[Al(OH)₄] + 3 H₂ — tetrahydroxohlinitan sodný a vodík. Důkaz amfoterity.",
  },
  {
    question: "Které ionty mají v těle zásadní roli při přenosu nervového vzruchu (sodno-draselná pumpa)?",
    type: "single",
    options: ["Na⁺ a K⁺", "Ca²⁺ a Mg²⁺", "Al³⁺ a Na⁺", "Cl⁻ a Al³⁺"],
    correct: [0],
    explanation: "Na⁺ převládá vně buněk, K⁺ uvnitř. Rozdíl koncentrací (udržovaný Na⁺/K⁺ pumpou) umožňuje nervový vzruch. Ca²⁺ je v kostech a zubech a řídí stah svalů, Mg²⁺ je v chlorofylu.",
  },
  {
    question: "Jak se vyrábí hydroxid sodný?",
    type: "single",
    options: ["elektrolýzou vodného roztoku NaCl", "elektrolýzou taveniny NaCl", "rozkladem Na₂CO₃", "reakcí NaCl s vodou za studena"],
    correct: [0],
    explanation: "2 NaCl + 2 H₂O → 2 NaOH + H₂ + Cl₂. Současně se tak vyrábí chlor a vodík.",
  },
  {
    question: "Z čeho se skládá dural?",
    type: "single",
    options: ["hliník + měď + hořčík (+ mangan)", "hliník + železo + uhlík", "hořčík + zinek", "měď + cín"],
    correct: [0],
    explanation: "Dural je slitina hliníku s cca 4 % Cu, 0,5–1,5 % Mg a Mn. Je lehký a pevný jako ocel → letectví. Měď + cín = bronz, Fe + C = ocel.",
  },
  {
    question: "Co vznikne reakcí karbidu vápenatého s vodou?",
    type: "single",
    options: ["acetylen (ethyn) C₂H₂ a Ca(OH)₂", "methan CH₄ a CaO", "CO₂ a Ca", "CaCO₃ a H₂"],
    correct: [0],
    explanation: "CaC₂ + 2 H₂O → C₂H₂ + Ca(OH)₂. Karbidové lampy horníků, sváření acetylenem.",
  },
];

/* ═══════════════════════════════════════════════════════════════════
   DATA — kartičky
   ═══════════════════════════════════════════════════════════════════ */
const CARDS = [
  { tag: "Al", front: "Konfigurace Al v základním a excitovaném stavu", back: "základní: [Ne] 3s² 3p¹ (1 nespárovaný e⁻)\nexcitovaný: [Ne] 3s¹ 3p² → 3 nespárované → vaznost III" },
  { tag: "Al", front: "Al³⁺ — počet p⁺, e⁻, n⁰", back: "13 protonů · 10 elektronů · 14 neutronů\nkonfigurace 1s² 2s² 2p⁶ (jako Ne)" },
  { tag: "Al", front: "Bauxit · kryolit · korund", back: "bauxit Al₂O₃ · n H₂O (ruda)\nkryolit Na₃AlF₆ (tavidlo)\nkorund Al₂O₃ (brusivo, rubín, safír)" },
  { tag: "Al", front: "Výroba hliníku", back: "elektrolýza TAVENINY Al₂O₃ v kryolitu (≈ 950 °C)\nkatoda: Al³⁺ + 3e⁻ → Al\nanoda: 2O²⁻ − 4e⁻ → O₂ (+ C → CO₂)" },
  { tag: "Al", front: "Pasivace hliníku", back: "v konc. HNO₃ (a konc. H₂SO₄ za studena) se Al pokryje vrstvou Al₂O₃ a dál nereaguje" },
  { tag: "Al", front: "Aluminotermie (příprava Cr)", back: "Cr₂O₃ + 2 Al → Al₂O₃ + 2 Cr\n(Fe₂O₃ + 2 Al → Al₂O₃ + 2 Fe — termit)" },
  { tag: "Al", front: "Eloxování", back: "ELektrolytická OXidace — Al jako anoda, zesílí se ochranná vrstva Al₂O₃ (lze barvit)" },
  { tag: "Al", front: "Al + NaOH + H₂O", back: "2 Al + 2 NaOH + 6 H₂O → 2 Na[Al(OH)₄] + 3 H₂\ntetrahydroxohlinitan sodný" },
  { tag: "Al", front: "Al + zředěná HNO₃", back: "Al + 4 HNO₃ → Al(NO₃)₃ + NO + 2 H₂O" },
  { tag: "Al", front: "Al + zředěná H₂SO₄", back: "2 Al + 3 H₂SO₄ → Al₂(SO₄)₃ + 3 H₂" },
  { tag: "Al", front: "Dural", back: "slitina Al + Cu + Mg + Mn — lehká a pevná → letadla, auta" },
  { tag: "Al", front: "Kamenec", back: "KAl(SO₄)₂ · 12 H₂O — stavění krve, moření látek, vydělávání kůží" },
  { tag: "Na · K", front: "Konfigurace Na a K", back: "Na: [Ne] 3s¹\nK: [Ar] 4s¹\n1 valenční e⁻ → vaznost I, ox. č. +I" },
  { tag: "Na · K", front: "Na + H₂O", back: "2 Na + 2 H₂O → 2 NaOH + H₂\n(K reaguje ještě prudčeji — H₂ se vznítí)" },
  { tag: "Na · K", front: "Hoření Na a K", back: "2 Na + O₂ → Na₂O₂ (peroxid sodný)\nK + O₂ → KO₂ (hyperoxid draselný)" },
  { tag: "Na · K", front: "Proč se Na a K uchovávají pod petrolejem?", back: "prudce reagují s kyslíkem a vlhkostí vzduchu, s vodou bouřlivě" },
  { tag: "Na · K", front: "Výroba Na vs. výroba NaOH", back: "Na: elektrolýza TAVENINY NaCl → 2 Na + Cl₂\nNaOH: elektrolýza ROZTOKU NaCl → 2 NaOH + H₂ + Cl₂" },
  { tag: "Na · K", front: "Soda · jedlá soda · potaš", back: "soda Na₂CO₃\njedlá soda NaHCO₃\npotaš K₂CO₃" },
  { tag: "Na · K", front: "Chilský × draselný ledek", back: "chilský NaNO₃ · draselný KNO₃ (střelný prach, hnojivo)" },
  { tag: "Na · K", front: "Minerály Na a K", back: "halit NaCl · sylvín KCl · karnalit KCl·MgCl₂·6H₂O · Glauberova sůl Na₂SO₄·10H₂O" },
  { tag: "Mg · Ca", front: "Konfigurace Mg a Ca + excitace", back: "Mg: [Ne] 3s² → 3s¹ 3p¹\nCa: [Ar] 4s² → 4s¹ 4p¹\nvaznost II" },
  { tag: "Mg · Ca", front: "Hořčík a CO₂", back: "2 Mg + CO₂ → 2 MgO + C\nhořící Mg nehasit CO₂ ani vodou — pískem" },
  { tag: "Mg · Ca", front: "Vápenný cyklus", back: "CaCO₃ → CaO + CO₂ (pálení)\nCaO + H₂O → Ca(OH)₂ (hašení)\nCa(OH)₂ + CO₂ → CaCO₃ + H₂O (tuhnutí malty)" },
  { tag: "Mg · Ca", front: "Přechodná tvrdost vody", back: "Ca(HCO₃)₂, Mg(HCO₃)₂ → varem:\nCa(HCO₃)₂ → CaCO₃ + CO₂ + H₂O" },
  { tag: "Mg · Ca", front: "Trvalá tvrdost vody", back: "CaSO₄, MgSO₄ → sodou:\nCaSO₄ + Na₂CO₃ → CaCO₃ + Na₂SO₄\n(ionexy, destilace)" },
  { tag: "Mg · Ca", front: "Krasové jevy", back: "CaCO₃ + CO₂ + H₂O ⇄ Ca(HCO₃)₂\n→ vznik jeskyní, ← krápníky" },
  { tag: "Mg · Ca", front: "Sádrovec × pálená sádra", back: "sádrovec CaSO₄ · 2 H₂O\npálená sádra CaSO₄ · ½ H₂O" },
  { tag: "Mg · Ca", front: "Dolomit · magnezit · hořká sůl", back: "dolomit CaCO₃·MgCO₃\nmagnezit MgCO₃\nhořká sůl MgSO₄·7H₂O" },
  { tag: "Mg · Ca", front: "Barvení plamene", back: "Li karmínová · Na žlutá · K fialová\nCa cihlově červená · Sr karmínová · Ba zelená\nMg, Al nebarví" },
  { tag: "Mg · Ca", front: "Karbid vápenatý", back: "CaO + 3 C → CaC₂ + CO\nCaC₂ + 2 H₂O → C₂H₂ + Ca(OH)₂" },
];

/* ═══════════════════════════════════════════════════════════════════
   DATA — vzorový test ve formátu minulého testu
   ═══════════════════════════════════════════════════════════════════ */
const TF_AL = [
  { s: "je stříbrolesklý lehký kov", ok: true },
  { s: "je nejrozšířenějším kovem zemské kůry", ok: true, why: "≈ 8 % hmotnosti zemské kůry (po O a Si třetí prvek)." },
  { s: "v přírodě se vyskytuje ryzí", ok: false, fix: "jen ve sloučeninách — bauxit, kryolit, korund, živce, jíly" },
  { s: "na vzduchu koroduje a rozpadá se", ok: false, fix: "pokryje se tenkou vrstvou Al₂O₃, která ho chrání před další korozí" },
  { s: "reaguje pouze s kyselinami", ok: false, fix: "je amfoterní — reaguje s kyselinami i s hydroxidy" },
  { s: "v koncentrované HNO₃ se rozpouští", ok: false, fix: "pasivuje se (proto se HNO₃ převáží v hliníkových cisternách)" },
  { s: "vyrábí se elektrolýzou taveniny bauxitu v kryolitu", ok: true },
  { s: "je ušlechtilý kov", ok: false, fix: "je neušlechtilý — v Beketovově řadě je před vodíkem, ze zředěných kyselin vytěsňuje H₂" },
  { s: "dobře vede elektrický proud a teplo", ok: true },
  { s: "ve sloučeninách má oxidační číslo III", ok: true },
];
const TF_NA = [
  { s: "je měkký, dá se krájet nožem", ok: true },
  { s: "má větší hustotu než voda", ok: false, fix: "menší (0,97 g/cm³) — plave na hladině" },
  { s: "uchovává se pod vodou", ok: false, fix: "pod petrolejem; s vodou bouřlivě reaguje" },
  { s: "reakcí s vodou vzniká NaOH a vodík", ok: true },
  { s: "barví plamen fialově", ok: false, fix: "žlutě; fialově barví draslík" },
  { s: "vyrábí se elektrolýzou taveniny NaCl", ok: true },
  { s: "hořením na vzduchu vzniká hlavně peroxid Na₂O₂", ok: true },
  { s: "má dva valenční elektrony", ok: false, fix: "jeden — konfigurace [Ne] 3s¹" },
];
const TF_MG = [
  { s: "hoří oslnivě bílým světlem", ok: true },
  { s: "hořící Mg lze uhasit CO₂", ok: false, fix: "Mg hoří i v CO₂ (2 Mg + CO₂ → 2 MgO + C); hasí se pískem" },
  { s: "je součástí chlorofylu", ok: true },
  { s: "je těžší než hliník", ok: false, fix: "lehčí — 1,74 g/cm³ vs. 2,70 g/cm³" },
  { s: "barví plamen cihlově červeně", ok: false, fix: "plamen nebarví; cihlově červeně barví vápník" },
  { s: "hořká sůl je MgSO₄ · 7 H₂O", ok: true },
  { s: "s horkou vodou tvoří Mg(OH)₂ a H₂", ok: true },
];

const SAMPLE = [
  {
    n: 1, type: "open", q: "Napište elektronovou konfiguraci základního i excitovaného stavu atomu hliníku a vysvětlete jeho vaznost. Z = 13.",
    answer: (
      <>
        <Cfg title="Al — základní stav" core="[Ne]" orbs={[{ l: "3s", e: [2] }, { l: "3p", e: [1, 0, 0] }]} />
        <Cfg title="Al* — excitovaný stav" core="[Ne]" orbs={[{ l: "3s", e: [1], ex: true }, { l: "3p", e: [1, 1, 0], ex: true }]} />
      </>
    ),
    exp: "Plný zápis: 1s² 2s² 2p⁶ 3s² 3p¹. Po excitaci jednoho elektronu z 3s do 3p: 1s² 2s² 2p⁶ 3s¹ 3p² → 3 nespárované elektrony → hliník je TROJVAZNÝ (AlCl₃, Al₂O₃).",
  },
  {
    n: 2, type: "open", q: "Doplňte rovnice a uveďte, co popisují, vyčíslete, všechny látky pojmenujte:  CaCO₃ → …… + ……  ·  CaO + H₂O → ……",
    answer: (
      <>
        <Eq left="CaCO₃" right="CaO + CO₂" above="t" note="Tepelný rozklad (pálení) vápence. Uhličitan vápenatý → oxid vápenatý (pálené vápno) + oxid uhličitý." />
        <Eq left="CaO + H₂O" right="Ca(OH)₂" note="Hašení vápna. Oxid vápenatý + voda → hydroxid vápenatý (hašené vápno)." />
      </>
    ),
    exp: "Oba kroky vápenného cyklu. Třetí krok (tuhnutí malty) je v další úloze.",
  },
  {
    n: 3, type: "open", q: "Doplňte, vyčíslete, pojmenujte:  Ca(OH)₂ + CO₂ → …… + ……  ·  Na + H₂O → …… + ……",
    answer: (
      <>
        <Eq left="Ca(OH)₂ + CO₂" right="CaCO₃ + H₂O" note="Tuhnutí malty / důkaz CO₂ vápennou vodou. Hydroxid vápenatý + oxid uhličitý → uhličitan vápenatý + voda." />
        <Eq left="2 Na + 2 H₂O" right="2 NaOH + H₂" note="Reakce alkalického kovu s vodou. Sodík + voda → hydroxid sodný + vodík." />
      </>
    ),
    exp: "U sodíku nezapomeň na koeficienty 2 — vodík je dvouatomová molekula H₂.",
  },
  {
    n: 4, type: "tf", q: "Která z následujících tvrzení jsou pravdivá pro HLINÍK? Chybná tvrzení opravte.", items: TF_AL,
    exp: "Klíčová slova: lehký, amfoterní, pasivace, neušlechtilý, výroba elektrolýzou taveniny.",
  },
  {
    n: 5, type: "single", q: "Za TRVALOU tvrdost vody je zodpovědný:",
    options: ["a) CaSO₄", "b) Ca(HCO₃)₂", "c) NaCl", "d) KNO₃"], correct: [0],
    exp: "Názvy: a) síran vápenatý, b) hydrogenuhličitan vápenatý, c) chlorid sodný, d) dusičnan draselný. Odstranění trvalé tvrdosti sodou: CaSO₄ + Na₂CO₃ → CaCO₃ + Na₂SO₄. (Ca(HCO₃)₂ = PŘECHODNÁ tvrdost, odstraní se varem: Ca(HCO₃)₂ → CaCO₃ + CO₂ + H₂O.)",
    tip: "V minulém testu chtěli: vybrat, POJMENOVAT VŠECHNY a napsat rovnici odstranění. Uč se obě varianty.",
  },
  {
    n: 6, type: "single", q: "Za PŘECHODNOU tvrdost vody je zodpovědný:",
    options: ["a) Mg(HCO₃)₂", "b) MgSO₄", "c) Na₂CO₃", "d) Al₂(SO₄)₃"], correct: [0],
    exp: "a) hydrogenuhličitan hořečnatý — přechodná tvrdost. Odstranění varem: Mg(HCO₃)₂ → MgCO₃ + CO₂ + H₂O. b) síran hořečnatý (trvalá), c) uhličitan sodný (soda — tvrdost odstraňuje), d) síran hlinitý.",
  },
  {
    n: 7, type: "tf", q: "Která tvrzení jsou pravdivá pro SODÍK? Chybná opravte.", items: TF_NA,
    exp: "Alkalické kovy: měkké, lehké, velmi reaktivní, ox. číslo +I, uchovávají se pod petrolejem.",
  },
  {
    n: 8, type: "open", q: "Doplňte označení elektrod při elektrolýze roztoku AlCl₃ a zapište děje na elektrodách.",
    answer: (
      <>
        <Eq left="KATODA (−):  2 H₂O + 2 e⁻" right="H₂ + 2 OH⁻" above="redukce" note="K záporné katodě putují kationty Al³⁺, ale z vodného roztoku se vylučuje vodík (Al je neušlechtilý). Zjednodušený „školní“ zápis: Al³⁺ + 3 e⁻ → Al." />
        <Eq left="ANODA (+):  2 Cl⁻ − 2 e⁻" right="Cl₂" above="oxidace" />
      </>
    ),
    exp: "Cl⁻ → k ANODĚ (+), Al³⁺ → ke KATODĚ (−). Kationty ke katodě, anionty k anodě.",
  },
  {
    n: 9, type: "single", q: "Čistý hliník se vyrábí elektrolýzou:",
    options: ["taveniny bauxitu", "roztoku bauxitu", "roztoku kryolitu", "taveniny korundu"], correct: [0],
    exp: "Bauxit (Al₂O₃) se rozpustí v roztaveném kryolitu (Na₃AlF₆), který sníží teplotu tání z ≈ 2050 °C na ≈ 950 °C.",
  },
  {
    n: 10, type: "single", q: "Al₂O₃ bude reagovat s:",
    options: ["a) kyselinami", "b) zásadami", "c) obojím"], correct: [2],
    exp: "Je amfoterní: Al₂O₃ + 6 HCl → 2 AlCl₃ + 3 H₂O a Al₂O₃ + 2 NaOH + 3 H₂O → 2 Na[Al(OH)₄].",
  },
  {
    n: 11, type: "open", q: "Zapište vyčíslenou rovnicí aluminotermickou přípravu chromu. Co je aluminotermie?",
    answer: <Eq left="Cr₂O₃ + 2 Al" right="Al₂O₃ + 2 Cr" above="t, prudce exotermní" />,
    exp: "Aluminotermie = redukce oxidů kovů hliníkem. Al má velkou afinitu ke kyslíku, reakce uvolní tolik tepla, že vzniklý kov je roztavený.",
  },
  {
    n: 12, type: "open", q: "Zapište pro každou reakci všechny produkty:  a) Al + HNO₃(aq)  b) Al + HNO₃ konc.  c) Al + H₂SO₄(aq)  d) Al + H₂SO₄ konc.",
    answer: (
      <>
        <Eq left="a)  Al + 4 HNO₃ (zřeď.)" right="Al(NO₃)₃ + NO + 2 H₂O" />
        <Eq left="b)  Al + HNO₃ (konc.)" right="nereaguje — pasivace" note="Na povrchu vznikne ochranná vrstva Al₂O₃." />
        <Eq left="c)  2 Al + 3 H₂SO₄ (zřeď.)" right="Al₂(SO₄)₃ + 3 H₂" />
        <Eq left="d)  2 Al + 6 H₂SO₄ (konc.)" right="Al₂(SO₄)₃ + 3 SO₂ + 6 H₂O" above="za horka" note="Za studena se v konc. H₂SO₄ Al pasivuje; za horka reaguje a místo H₂ vzniká SO₂." />
      </>
    ),
    exp: "Zředěná H₂SO₄ (neoxidující) → vodík. Kyselina dusičná (oxidující) → nikdy ne vodík, ale NO (zředěná) nebo pasivace (koncentrovaná).",
  },
  {
    n: 13, type: "tf", q: "Která tvrzení jsou pravdivá pro HOŘČÍK? Chybná opravte.", items: TF_MG,
    exp: "Hořčík: lehký kov, hoří bílým světlem, v chlorofylu, nehasit CO₂.",
  },
  {
    n: 14, type: "num", q: "Vypočítejte, kolik g hliníku je ve 20 g chloridu hlinitého.", answer: 4.05, unit: "g",
    exp: "M(AlCl₃) = 26,98 + 3 · 35,45 = 133,33 g/mol. w(Al) = 26,98 / 133,33 = 0,2024. m(Al) = 0,2024 · 20 = 4,05 g.",
  },
  {
    n: 15, type: "num", q: "Vypočtěte hmotnost 5 molů oxidu hlinitého.", answer: 509.8, unit: "g",
    exp: "M(Al₂O₃) = 2 · 26,98 + 3 · 16,00 = 101,96 g/mol. m = n · M = 5 · 101,96 = 509,8 g.",
  },
  {
    n: 16, type: "num", q: "Vypočtěte látkové množství 200 g bromidu hlinitého.", answer: 0.75, unit: "mol",
    exp: "M(AlBr₃) = 26,98 + 3 · 79,90 = 266,68 g/mol. n = m / M = 200 / 266,68 = 0,750 mol.",
  },
  {
    n: 17, type: "multi", q: "Které látky jsou amfoterní? (více správných)",
    options: ["Al(OH)₃", "Al₂O₃", "Ca(OH)₂", "MgO", "Al"], correct: [0, 1, 4],
    exp: "Hliník, oxid i hydroxid hlinitý reagují s kyselinami i hydroxidy. Ca(OH)₂ je zásada, MgO zásaditý oxid.",
  },
  {
    n: 18, type: "fill", q: "Jak se triviálně jmenuje Ca(OH)₂?", accept: ["hasene vapno", "hasene"], answer: "hašené vápno",
    hint: "jedno nebo dvě slova",
    exp: "CaO = pálené (nehašené) vápno, Ca(OH)₂ = hašené vápno, CaCO₃ = vápenec.",
  },
  {
    n: 19, type: "open", q: "Dopište do tabulky využití: korund, dural (+ kamenec, kryolit).",
    answer: (
      <Tab head={["sloučenina", "využití"]} rows={[
        ["korund Al₂O₃", "brusivo (smirek, brusné papíry), ložiska v hodinkách, drahokamy rubín (Cr) a safír (Fe, Ti), žáruvzdorné materiály"],
        ["dural (Al + Cu + Mg + Mn)", "letectví, automobily, konstrukce — lehký a pevný"],
        ["kamenec KAl(SO₄)₂·12H₂O", "stavění krvácení, moření látek, vydělávání kůží"],
        ["kryolit Na₃AlF₆", "tavidlo při výrobě hliníku"],
      ]} />
    ),
    exp: "Dural NENÍ sloučenina, ale slitina — ale v pracovním listu je v tabulce, tak se ho uč.",
  },
  {
    n: 20, type: "num", q: "Kolik dm³ vodíku (za normálních podmínek) vznikne reakcí 4,6 g sodíku s vodou?", answer: 2.24, unit: "dm³",
    exp: "2 Na + 2 H₂O → 2 NaOH + H₂. n(Na) = 4,6 / 22,99 = 0,200 mol → n(H₂) = 0,100 mol → V = 0,100 · 22,41 = 2,24 dm³.",
  },
];

/** Jedna položka testu. */
function TestItem({ item, onResult }) {
  const [sel, setSel] = useState([]);
  const [txt, setTxt] = useState("");
  const [done, setDone] = useState(false);
  const [ok, setOk] = useState(false);
  const [round, setRound] = useState(0);

  const isChoice = item.type === "single" || item.type === "multi";
  const isMulti = item.type === "multi";
  const finish = (good) => { setDone(true); setOk(good); onResult(item.n, good); };

  const pick = (i) => {
    if (done) return;
    if (isMulti) { setSel(s => s.includes(i) ? s.filter(x => x !== i) : [...s, i]); return; }
    setSel([i]); finish(arrEqual([i], item.correct));
  };
  const submitFill = () => {
    const v = norm(txt);
    if (!v) return;
    finish(item.accept.some(a => v.includes(norm(a))));
  };
  const submitNum = () => {
    const x = parseNum(txt);
    if (x === null) return;
    finish(Math.abs(x - item.answer) <= Math.abs(item.answer * 0.02));
  };
  const again = () => { setDone(false); setSel([]); setTxt(""); setRound(r => r + 1); };

  return (
    <Box className="ti">
      <div className="ti-h">
        <span className={"ti-n" + (done ? (ok ? " is-ok" : " is-bad") : "")}>{item.n}</span>
        <span className="ti-q">{item.q}</span>
        {isMulti && <span className="ti-tag">více správných</span>}
        {item.type === "tf" && <span className="ti-tag">pravda / nepravda</span>}
      </div>

      {isChoice && (
        <div className="qz-opts" style={{ marginTop: 14 }}>
          {item.options.map((o, i) => {
            let cls = "qz-opt";
            if (done) {
              if (item.correct.includes(i)) cls += " is-ok";
              else if (sel.includes(i)) cls += " is-bad";
            } else if (sel.includes(i)) cls += " is-sel";
            return (
              <div key={i} className={cls} onClick={() => pick(i)}>
                {isMulti && <span className="qz-cb">{sel.includes(i) ? "☑" : "☐"}</span>}
                <span>{o}</span>
              </div>
            );
          })}
        </div>
      )}
      {isMulti && !done && <button className="btn" style={{ marginTop: 12 }} onClick={() => sel.length && finish(arrEqual(sel, item.correct))} disabled={!sel.length}>Potvrdit</button>}

      {item.type === "tf" && (
        <div style={{ marginTop: 12 }}>
          <TF key={round} items={item.items} onDone={(g) => { setOk(g); onResult(item.n, g); }} />
          <div className="qz-fb-e" style={{ marginTop: 10 }}>{item.exp}</div>
        </div>
      )}

      {(item.type === "fill" || item.type === "num") && !done && (
        <div className="numchk" style={{ marginTop: 14 }}>
          {item.hint && <label className="numchk-l">{item.hint}</label>}
          <div className="numchk-row">
            <input className="numchk-i" style={{ width: item.type === "fill" ? 240 : 150 }} value={txt}
                   inputMode={item.type === "num" ? "decimal" : "text"}
                   placeholder={item.type === "num" ? "číslo" : "tvoje odpověď"}
                   onChange={e => setTxt(e.target.value)}
                   onKeyDown={e => { if (e.key === "Enter") (item.type === "num" ? submitNum() : submitFill()); }} />
            {item.unit && <span className="numchk-u">{item.unit}</span>}
            <button className="btn btn-mini" onClick={item.type === "num" ? submitNum : submitFill}>Zkontrolovat</button>
            <button className="btn btn-mini" onClick={() => finish(false)}>Nevím, ukaž</button>
          </div>
        </div>
      )}

      {item.type === "open" && !done && (
        <button className="btn btn-reveal" onClick={() => finish(true)}>🔒 Napiš si odpověď na papír, pak klikni pro vzorové řešení</button>
      )}

      {done && item.type !== "tf" && (
        <div className={"qz-fb " + (ok ? "is-ok" : "is-bad")} style={{ marginTop: 16 }}>
          {isChoice && <div className="qz-fb-h">{ok ? "Správně" : "Špatně"}</div>}
          {(item.type === "fill" || item.type === "num") && (
            <>
              <div className="qz-fb-h">{ok ? "Správně" : "Správná odpověď"}</div>
              <div className="qz-fb-c">{item.type === "num" ? String(item.answer).replace(".", ",") + " " + item.unit : item.answer}</div>
            </>
          )}
          {item.type === "open" && <div className="ti-ans">{item.answer}</div>}
          {!ok && isChoice && <div className="qz-fb-c">Správně je: {item.correct.map(i => item.options[i]).join(" · ")}</div>}
          <div className="qz-fb-e">{item.exp}</div>
          {item.tip && <div className="qz-fb-t">💡 {item.tip}</div>}
          <button className="btn btn-mini" style={{ marginTop: 12 }} onClick={again}>Zkusit znovu</button>
        </div>
      )}
    </Box>
  );
}

function VzorovyTest() {
  const [res, setRes] = useState({});
  const onResult = useCallback((n, good) => setRes(r => ({ ...r, [n]: good })), []);
  const answered = Object.keys(res).length;
  const good = Object.values(res).filter(Boolean).length;
  const pct = answered ? Math.round((good / answered) * 100) : 0;
  return (
    <>
      <Box tone="acc" className="ti-score">
        <div className="ti-score-row">
          <div>
            <div className="bx-h" style={{ marginBottom: 4 }}>Postup testem</div>
            <div style={{ color: "#a6b2c2", fontSize: 14.5 }}>
              Vyřešeno <b style={{ color: "#e7ecf2" }}>{answered}</b> z {SAMPLE.length}
              {answered > 0 && <> · úspěšnost <b style={{ color: pct >= 70 ? "#2ee6a8" : "#ffcc66" }}>{pct} %</b></>}
            </div>
          </div>
          <button className="btn btn-mini" onClick={() => setRes({})}>Vynulovat počítadlo</button>
        </div>
        <div className="ti-bar"><div className="ti-bar-fill" style={{ width: `${(answered / SAMPLE.length) * 100}%` }} /></div>
      </Box>
      {SAMPLE.map(it => <TestItem key={it.n} item={it} onResult={onResult} />)}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   APLIKACE
   ═══════════════════════════════════════════════════════════════════ */
const SECTIONS = [
  { id: "prehled",  label: "Přehled" },
  { id: "test",     label: "Vzorový test" },
  { id: "al",       label: "Hliník" },
  { id: "nak",      label: "Na · K" },
  { id: "mgca",     label: "Mg · Ca" },
  { id: "rovnice",  label: "Rovnice" },
  { id: "vypocty",  label: "Výpočty" },
  { id: "nazvy",    label: "Názvy" },
  { id: "kviz",     label: "Kvíz" },
  { id: "karticky", label: "Kartičky" },
  { id: "tahak",    label: "Tahák" },
];

const EL = [
  { s: "Na", z: 11, m: "22,99", g: "I.A" },
  { s: "K",  z: 19, m: "39,10", g: "I.A" },
  { s: "Mg", z: 12, m: "24,31", g: "II.A" },
  { s: "Ca", z: 20, m: "40,08", g: "II.A" },
  { s: "Al", z: 13, m: "26,98", g: "III.A" },
];

/** Skupina rovnic s volitelným skrytím pravé strany. */
function EqSet({ title, list, drill }) {
  return (
    <Fold title={title} badge={`${list.length} rovnic`} open>
      {list.map((e, i) => <Eq key={(drill ? "d" : "s") + i} {...e} hidden={drill} />)}
    </Fold>
  );
}

const EQ_AL = [
  { left: "4 Al + 3 O₂", right: "2 Al₂O₃", note: "Oxidace (hoření) hliníku → oxid hlinitý." },
  { left: "2 Al + N₂", right: "2 AlN", above: "t", note: "Syntéza s dusíkem → nitrid hlinitý." },
  { left: "2 Al + 3 Cl₂", right: "2 AlCl₃", note: "Syntéza s chlorem → chlorid hlinitý." },
  { left: "2 Al + 3 S", right: "Al₂S₃", above: "t", note: "Syntéza se sírou → sulfid hlinitý." },
  { left: "Al₂S₃", right: "2 Al + 3 S", note: "Rozklad sulfidu hlinitého na prvky (PL úloha 2d)." },
  { left: "Al(OH)₃", right: "Al³⁺ + 3 OH⁻", rev: true, note: "Disociace hydroxidu hlinitého." },
  { left: "2 Al + 6 HCl", right: "2 AlCl₃ + 3 H₂", note: "Neušlechtilý kov vytěsní vodík z kyseliny." },
  { left: "2 Al + 3 H₂SO₄ (zřeď.)", right: "Al₂(SO₄)₃ + 3 H₂" },
  { left: "Al + 4 HNO₃ (zřeď.)", right: "Al(NO₃)₃ + NO + 2 H₂O", note: "Oxidující kyselina → NO, ne vodík." },
  { left: "2 Al + 2 NaOH + 6 H₂O", right: "2 Na[Al(OH)₄] + 3 H₂", note: "Amfoterita: Al se rozpouští i v hydroxidu → tetrahydroxohlinitan sodný." },
  { left: "Al(OH)₃ + 3 HCl", right: "AlCl₃ + 3 H₂O" },
  { left: "Al(OH)₃ + NaOH", right: "Na[Al(OH)₄]" },
  { left: "Al₂O₃ + 6 HCl", right: "2 AlCl₃ + 3 H₂O" },
  { left: "Al₂O₃ + 2 NaOH + 3 H₂O", right: "2 Na[Al(OH)₄]" },
  { left: "2 Al(OH)₃", right: "Al₂O₃ + 3 H₂O", above: "t", note: "Žíhání hydroxidu → oxid (Bayerův proces při čištění bauxitu)." },
  { left: "2 Al₂O₃", right: "4 Al + 3 O₂", above: "elektrolýza", below: "kryolit, ≈ 950 °C", note: "Výroba hliníku." },
  { left: "Fe₂O₃ + 2 Al", right: "Al₂O₃ + 2 Fe", above: "t", note: "Aluminotermie — termit, sváření kolejnic." },
  { left: "Cr₂O₃ + 2 Al", right: "Al₂O₃ + 2 Cr", above: "t", note: "Aluminotermická příprava chromu." },
  { left: "3 MnO₂ + 4 Al", right: "2 Al₂O₃ + 3 Mn", above: "t", note: "Aluminotermická příprava manganu." },
];
const EQ_NAK = [
  { left: "2 Na + 2 H₂O", right: "2 NaOH + H₂", note: "Sodík s vodou. Draslík analogicky: 2 K + 2 H₂O → 2 KOH + H₂." },
  { left: "2 Na + O₂", right: "Na₂O₂", note: "Hoření sodíku → peroxid sodný." },
  { left: "K + O₂", right: "KO₂", note: "Hoření draslíku → hyperoxid draselný." },
  { left: "4 Na + O₂", right: "2 Na₂O", note: "Oxid sodný (při omezeném přístupu kyslíku)." },
  { left: "2 Na + Cl₂", right: "2 NaCl", note: "Syntéza chloridu sodného." },
  { left: "2 Na + H₂", right: "2 NaH", above: "t", note: "Hydrid sodný (iontový hydrid, H má ox. č. −I)." },
  { left: "NaH + H₂O", right: "NaOH + H₂" },
  { left: "2 NaCl", right: "2 Na + Cl₂", above: "elektrolýza", below: "tavenina", note: "Výroba sodíku." },
  { left: "2 NaCl + 2 H₂O", right: "2 NaOH + H₂ + Cl₂", above: "elektrolýza", below: "roztok", note: "Výroba NaOH (a zároveň Cl₂ a H₂)." },
  { left: "NaOH + HCl", right: "NaCl + H₂O", note: "Neutralizace." },
  { left: "2 NaOH + CO₂", right: "Na₂CO₃ + H₂O", note: "Proto se NaOH skladuje dobře uzavřený — pohlcuje CO₂ ze vzduchu." },
  { left: "NaCl + NH₃ + CO₂ + H₂O", right: "NaHCO₃ + NH₄Cl", note: "Solvayova metoda výroby sody — 1. krok." },
  { left: "2 NaHCO₃", right: "Na₂CO₃ + CO₂ + H₂O", above: "t", note: "Tepelný rozklad jedlé sody (kypření, 2. krok Solvayovy metody)." },
  { left: "NaHCO₃ + HCl", right: "NaCl + CO₂ + H₂O", note: "Jedlá soda neutralizuje žaludeční kyselinu (pálení žáhy)." },
];
const EQ_MGCA = [
  { left: "2 Mg + O₂", right: "2 MgO", note: "Hoření hořčíku — oslnivě bílé světlo." },
  { left: "2 Mg + CO₂", right: "2 MgO + C", note: "Mg hoří i v CO₂ → nehasit CO₂!" },
  { left: "3 Mg + N₂", right: "Mg₃N₂", above: "t", note: "Nitrid hořečnatý." },
  { left: "Mg + 2 H₂O", right: "Mg(OH)₂ + H₂", above: "horká voda" },
  { left: "Mg + 2 HCl", right: "MgCl₂ + H₂" },
  { left: "Ca + 2 H₂O", right: "Ca(OH)₂ + H₂", note: "Vápník reaguje s vodou už za studena." },
  { left: "CaCO₃", right: "CaO + CO₂", above: "t", note: "Pálení vápence." },
  { left: "CaO + H₂O", right: "Ca(OH)₂", note: "Hašení vápna." },
  { left: "Ca(OH)₂ + CO₂", right: "CaCO₃ + H₂O", note: "Tuhnutí malty, důkaz CO₂." },
  { left: "CaCO₃ + 2 HCl", right: "CaCl₂ + CO₂ + H₂O", note: "Vápenec šumí s kyselinou — důkaz uhličitanů." },
  { left: "CaCO₃ + CO₂ + H₂O", right: "Ca(HCO₃)₂", rev: true, note: "Krasové jevy: → rozpouštění vápence (jeskyně), ← krápníky." },
  { left: "Ca(HCO₃)₂", right: "CaCO₃ + CO₂ + H₂O", above: "var", note: "Odstranění PŘECHODNÉ tvrdosti vody (vzniká kotelní kámen)." },
  { left: "Mg(HCO₃)₂", right: "MgCO₃ + CO₂ + H₂O", above: "var" },
  { left: "CaSO₄ + Na₂CO₃", right: "CaCO₃ + Na₂SO₄", note: "Odstranění TRVALÉ tvrdosti sodou." },
  { left: "MgSO₄ + Na₂CO₃", right: "MgCO₃ + Na₂SO₄" },
  { left: "2 CaSO₄ · 2 H₂O", right: "2 CaSO₄ · ½ H₂O + 3 H₂O", above: "t ≈ 150 °C", note: "Pálení sádry. Opačná reakce = tuhnutí sádry." },
  { left: "CaO + 3 C", right: "CaC₂ + CO", above: "t", note: "Výroba karbidu vápenatého." },
  { left: "CaC₂ + 2 H₂O", right: "C₂H₂ + Ca(OH)₂", note: "Vznik acetylenu (ethynu)." },
  { left: "MgCO₃", right: "MgO + CO₂", above: "t" },
];

export default function App() {
  const [sec, setSec] = useState("prehled");
  const [drill, setDrill] = useState(false);
  const go = (id, el) => { setSec(id); window.scrollTo({ top: 0, behavior: "smooth" }); if (el) el.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); };

  return (
    <div className="root">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet" />
      <style>{CSS + CSS2}</style>

      <div className="hexbg" />
      <div className="glow" />

      <header className="hd2">
        <div className="hd2-in">
          <div className="hd2-kick">Chemie · 3.C · test zítra</div>
          <h1>Lehké kovy <span className="sep">/</span> Al, Mg, Ca, Na, K a jejich sloučeniny</h1>
          <p className="sub">Postaveno podle <b>pracovního listu Hliník</b> (3. 9. 2025) a podle formátu <b>minulého testu</b>: konfigurace, doplňování rovnic, pravda / nepravda, tvrdost vody.</p>
          <div className="pstrip">
            {EL.map(e => (
              <div key={e.s} className={"ptile ptile--" + e.g.replace(".", "")}>
                <span className="ptile-z">{e.z}</span>
                <b>{e.s}</b>
                <small>{e.m}</small>
                <span className="ptile-g">{e.g}</span>
              </div>
            ))}
          </div>
        </div>
      </header>

      <nav className="tabs">
        {SECTIONS.map((s, i) => (
          <button key={s.id} className={"tabb" + (sec === s.id ? " is-on" : "")} onClick={(e) => go(s.id, e.currentTarget)}>
            <span className="tabb-n">{String(i + 1).padStart(2, "0")}</span>{s.label}
          </button>
        ))}
      </nav>

      <main className="main2" key={sec}>

        {/* ═══════════ PŘEHLED ═══════════ */}
        {sec === "prehled" && (
          <>
            <h2><span className="hash">01</span>Co tě zítra čeká</h2>
            <p className="lead">
              Minulý test (uhlík a křemík) měl čtyři typy úloh. Zítra budou skoro jistě stejné — jen s jinými prvky.
              Na každý typ tu máš trénink:
            </p>
            <div className="grid2">
              <Box tone="acc">
                <div className="bx-h">Typy úloh z minulého testu</div>
                <ol>
                  <li><b>Elektronová konfigurace</b> základního i excitovaného stavu + vaznost → oddíl <b>Hliník</b> a <b>Mg · Ca</b>.</li>
                  <li><b>Doplň rovnice, řekni co popisují, vyčísli, pojmenuj</b> → oddíl <b>Rovnice</b> (režim procvičování).</li>
                  <li><b>Pravda / nepravda, chybná tvrzení oprav</b> → <b>Vzorový test</b> úlohy 4, 7, 13.</li>
                  <li><b>Tvrdost vody</b> — výběr, pojmenování, rovnice odstranění → <b>Mg · Ca</b>.</li>
                </ol>
              </Box>
              <Box tone="v">
                <div className="bx-h bx-h--v">Plán na dnešek (≈ 2 hodiny)</div>
                <ol>
                  <li><b>30 min</b> — <b>Hliník</b>. Je na něj celý pracovní list, takže bude v testu nejvíc.</li>
                  <li><b>20 min</b> — <b>Mg · Ca</b>: vápenný cyklus a tvrdost vody.</li>
                  <li><b>15 min</b> — <b>Na · K</b>.</li>
                  <li><b>20 min</b> — <b>Rovnice</b> v režimu „schovat pravé strany“.</li>
                  <li><b>15 min</b> — <b>Výpočty</b> (tabulka z PL úlohy 6).</li>
                  <li><b>20 min</b> — <b>Vzorový test</b> celý nanečisto.</li>
                  <li>Ráno: <b>Tahák</b> + <b>Kartičky</b>.</li>
                </ol>
              </Box>
            </div>
            <Box tone="warn">
              <div className="bx-h bx-h--w">Nejčastější chytáky</div>
              <ul>
                <li>Al je <b>amfoterní</b> — reaguje s kyselinami <b>i</b> s hydroxidy. Stejně tak Al₂O₃ a Al(OH)₃.</li>
                <li>V <b>koncentrované HNO₃</b> se Al <b>pasivuje</b>; zředěná HNO₃ nikdy nedává vodík (vzniká NO).</li>
                <li>Al se vyrábí elektrolýzou <b>TAVENINY</b> bauxitu v kryolitu, ne roztoku.</li>
                <li>Al³⁺ má <b>10 elektronů</b>, ne 13.</li>
                <li><b>Přechodná</b> tvrdost = hydrogenuhličitany (var), <b>trvalá</b> = sírany (soda).</li>
                <li>Hořící <b>Mg</b> se nehasí CO₂. <b>Na, K</b> se uchovávají pod petrolejem, ne pod vodou.</li>
                <li>Plamen: Na <b>žlutá</b>, K <b>fialová</b>, Ca <b>cihlově červená</b>.</li>
              </ul>
            </Box>
            <div className="grid3">
              <Box><div className="bx-h">I.A · alkalické kovy</div><p>Na, K — <M>ns¹</M>, ox. č. <b>+I</b>, měkké, lehké, velmi reaktivní, pod petrolejem.</p></Box>
              <Box><div className="bx-h">II.A · kovy alk. zemin</div><p>Mg, Ca — <M>ns²</M>, ox. č. <b>+II</b>, vápenec, sádra, tvrdost vody.</p></Box>
              <Box><div className="bx-h">III.A · hliník</div><p>Al — <M>ns² np¹</M>, ox. č. <b>+III</b>, amfoterní, pasivace, elektrolýza, aluminotermie.</p></Box>
            </div>
          </>
        )}

        {/* ═══════════ VZOROVÝ TEST ═══════════ */}
        {sec === "test" && (
          <>
            <h2><span className="hash">02</span>Vzorový test — Al, Ca, Mg, Na, K</h2>
            <p className="lead">
              Sestaveno ve stylu minulého testu a úloh z pracovního listu. Otevřené úlohy si nejdřív napiš na papír, teprve potom si odkryj řešení.
            </p>
            <VzorovyTest />
          </>
        )}

        {/* ═══════════ HLINÍK ═══════════ */}
        {sec === "al" && (
          <>
            <h2><span className="hash">03</span>Hliník — Al, III.A</h2>
            <p className="lead">Z = 13 · A<sub>r</sub> = 26,98 · ρ = 2,70 g/cm³ · t<sub>t</sub> = 660 °C · ox. č. ve sloučeninách <b>+III</b></p>

            <Fold title="Elektronová konfigurace v rámečcích (PL úloha 1)" badge="TEST 1" open>
              <div className="cfg-grid">
                <Cfg title="a) Al — základní stav" orbs={[{ l: "1s", e: [2] }, { l: "2s", e: [2] }, { l: "2p", e: [2, 2, 2] }, { l: "3s", e: [2] }, { l: "3p", e: [1, 0, 0] }]}
                     note="1s² 2s² 2p⁶ 3s² 3p¹ — jeden nespárovaný elektron" />
                <Cfg title="b) kation Al³⁺" orbs={[{ l: "1s", e: [2] }, { l: "2s", e: [2] }, { l: "2p", e: [2, 2, 2] }, { l: "3s", e: [0] }, { l: "3p", e: [0, 0, 0] }]}
                     note="1s² 2s² 2p⁶ — 10 e⁻, konfigurace neonu" />
                <Cfg title="c) Al* — po excitaci" orbs={[{ l: "1s", e: [2] }, { l: "2s", e: [2] }, { l: "2p", e: [2, 2, 2] }, { l: "3s", e: [1], ex: true }, { l: "3p", e: [1, 1, 0], ex: true }]}
                     note="1s² 2s² 2p⁶ 3s¹ 3p² — 3 nespárované → vaznost III" />
              </div>
              <Box tone="v">
                <div className="bx-h bx-h--v">PL úloha 8 — částicové složení Al³⁺ (²⁷₁₃Al)</div>
                <Reveal label="Zobrazit odpověď">
                  <Tab head={["částice", "počet", "proč"]} rows={[
                    ["protony", "13", "= protonové číslo Z"],
                    ["elektrony", "10", "13 − 3 (kation odevzdal 3 e⁻)"],
                    ["neutrony", "14", "A − Z = 27 − 13"],
                  ]} />
                </Reveal>
              </Box>
            </Fold>

            <Fold title="Vlastnosti a výskyt (PL úloha 4)" open>
              <div className="grid2">
                <div>
                  <ul>
                    <li><K>stříbrolesklý, lehký</K>, měkký, kujný a tažný (alobal)</li>
                    <li>velmi dobrý <K>vodič</K> elektřiny a tepla (vedení VN)</li>
                    <li><K>neušlechtilý</K>, ale na vzduchu se pokryje tenkou vrstvou <M>Al₂O₃</M> → chrání ho (<K>pasivace</K>)</li>
                    <li><K>amfoterní</K> — reaguje s kyselinami i hydroxidy</li>
                    <li>nejrozšířenější kov zemské kůry (≈ 8 %), ryzí se nevyskytuje</li>
                  </ul>
                </div>
                <div>
                  <Tab mono head={["vzorec", "název", "poznámka"]} rows={[
                    ["Al₂O₃ · n H₂O", "bauxit", "hlavní ruda"],
                    ["Na₃AlF₆", "kryolit", "tavidlo při výrobě"],
                    ["Al₂O₃", "korund", "rubín (+Cr), safír (+Fe, Ti)"],
                    ["—", "živce, slídy, jíly", "hlinitokřemičitany"],
                  ]} />
                </div>
              </div>
              <W>PL úloha 4: <M>Al₂O₃ · n H₂O</M> = <b>bauxit</b>, <M>Na₃AlF₆</M> = <b>kryolit</b>. Fluorit je CaF₂ a rubín je korund s příměsí Cr.</W>
            </Fold>

            <Fold title="Výroba hliníku a elektrolýza (PL úlohy 3 a 5)" badge="TEST" open>
              <ol>
                <li><b>Čištění bauxitu</b> (Bayerův proces): bauxit + NaOH → Na[Al(OH)₄] → Al(OH)₃ → žíháním čistý Al₂O₃.</li>
                <li><b>Elektrolýza taveniny</b> Al₂O₃ rozpuštěného v roztaveném <K>kryolitu</K> (sníží t<sub>t</sub> z ≈ 2050 °C na ≈ 950 °C).</li>
                <li>Katoda = uhlíková vana, anody = uhlíkové bloky, které vzniklým kyslíkem shoří na CO₂.</li>
                <li>Je to energeticky velmi náročné → <K>recyklace</K> hliníku spotřebuje jen ≈ 5 % energie.</li>
              </ol>
              <Elektrolyza />
              <Box tone="acc">
                <div className="bx-h">PL úloha 5 — správné možnosti</div>
                <Reveal label="Zobrazit odpovědi">
                  <p>Čistý hliník se vyrábí elektrolýzou <b>taveniny bauxitu</b> (v kryolitu).</p>
                  <p>Hliník se pasivuje v kyselině <b>dusičné koncentrované</b> (za studena i v koncentrované sírové).</p>
                </Reveal>
              </Box>
            </Fold>

            <Fold title="Chemické vlastnosti a rovnice (PL úlohy 2, 11, 12)" badge="TEST 2" open>
              <p><b>PL úloha 2</b> — zapiš si nejdřív sám, pak odkryj:</p>
              <Eq left="a) 4 Al + 3 O₂" right="2 Al₂O₃  (oxid hlinitý)" hidden />
              <Eq left="b) 2 Al + N₂" right="2 AlN  (nitrid hlinitý)" above="t" hidden />
              <Eq left="c) Al(OH)₃" right="Al³⁺ + 3 OH⁻" rev hidden />
              <Eq left="d) Al₂S₃" right="2 Al + 3 S" hidden />
              <p style={{ marginTop: 18 }}><b>PL úloha 11 — amfoterita</b> (Al₂O₃ reaguje s <b>obojím</b>):</p>
              <Eq left="Al₂O₃ + 6 HCl" right="2 AlCl₃ + 3 H₂O" note="jako zásaditý oxid — s kyselinou → sůl + voda" />
              <Eq left="Al₂O₃ + 2 NaOH + 3 H₂O" right="2 Na[Al(OH)₄]" note="jako kyselý oxid — s hydroxidem → tetrahydroxohlinitan sodný" />
              <Eq left="2 Al + 2 NaOH + 6 H₂O" right="2 Na[Al(OH)₄] + 3 H₂" note="i samotný kov se v hydroxidu rozpouští" />
              <p style={{ marginTop: 18 }}><b>PL úloha 12 — reakce s kyselinami:</b></p>
              <Tab head={["reakce", "produkty", "proč"]} rows={[
                ["Al + HNO₃ (aq) zřeď.", "Al(NO₃)₃ + NO + H₂O", "oxidující kyselina → NO, ne H₂"],
                ["Al + HNO₃ konc.", "nereaguje — pasivace", "vrstva Al₂O₃"],
                ["Al + H₂SO₄ (aq) zřeď.", "Al₂(SO₄)₃ + H₂", "neoxidující → vytěsní vodík"],
                ["Al + H₂SO₄ konc.", "za studena pasivace; za horka Al₂(SO₄)₃ + SO₂ + H₂O", "oxidující → SO₂"],
              ]} />
              <Reveal label="Zobrazit vyčíslené rovnice k úloze 12">
                <Eq left="Al + 4 HNO₃" right="Al(NO₃)₃ + NO + 2 H₂O" />
                <Eq left="2 Al + 3 H₂SO₄" right="Al₂(SO₄)₃ + 3 H₂" />
                <Eq left="2 Al + 6 H₂SO₄ (konc.)" right="Al₂(SO₄)₃ + 3 SO₂ + 6 H₂O" above="t" />
              </Reveal>
            </Fold>

            <Fold title="Aluminotermie a eloxování (PL úlohy 7 a 10)" badge="TEST" open>
              <div className="grid2">
                <Box tone="acc">
                  <div className="bx-h">Aluminotermie</div>
                  <p>Redukce oxidů kovů <b>hliníkem</b>. Al má k O velkou afinitu, reakce je extrémně <b>exotermní</b> (až 2500 °C), vzniklý kov je roztavený. Využití: sváření kolejnic (termit), výroba Cr, Mn, V.</p>
                </Box>
                <Box tone="v">
                  <div className="bx-h bx-h--v">Eloxování</div>
                  <p><b>EL</b>ektrolytická <b>OX</b>idace hliníku. Předmět je <b>anodou</b> v elektrolytu (H₂SO₄), na povrchu naroste silnější vrstva Al₂O₃ → lepší ochrana, dá se barvit (barevné kliky, karabiny).</p>
                </Box>
              </div>
              <Eq left="Fe₂O₃ + 2 Al" right="Al₂O₃ + 2 Fe" above="t" note="termitová reakce" />
              <Eq left="Cr₂O₃ + 2 Al" right="Al₂O₃ + 2 Cr" above="t" note="PL úloha 10 — aluminotermická příprava chromu" hidden />
              <Eq left="2 Al + 3 H₂O" right="Al₂O₃ + 6 H⁺ + 6 e⁻" above="anoda" note="Děj na anodě při eloxování (zjednodušeně stačí 4 Al + 3 O₂ → 2 Al₂O₃)." />
            </Fold>

            <Fold title="Sloučeniny a využití (PL úloha 13)" open>
              <Tab mono head={["vzorec", "název", "využití / vlastnost"]} rows={[
                ["Al₂O₃", "oxid hlinitý · korund", "brusivo, ložiska hodinek, rubín, safír, žáruvzdorné materiály"],
                ["Al(OH)₃", "hydroxid hlinitý", "amfoterní, bílá sraženina; antacidum (léky na žaludek)"],
                ["AlCl₃", "chlorid hlinitý", "katalyzátor v organické chemii"],
                ["Al₂(SO₄)₃", "síran hlinitý", "čiření vody, papírenství"],
                ["KAl(SO₄)₂·12H₂O", "kamenec", "stavění krve, moření, vydělávání kůží"],
                ["Na₃AlF₆", "kryolit", "tavidlo při výrobě Al"],
                ["dural", "slitina Al+Cu+Mg+Mn", "letadla, auta — lehký a pevný"],
                ["Al (kov)", "hliník", "alobal, plechovky, kabely, okna, nádobí"],
              ]} />
            </Fold>
          </>
        )}

        {/* ═══════════ NA · K ═══════════ */}
        {sec === "nak" && (
          <>
            <h2><span className="hash">04</span>Sodík a draslík — alkalické kovy (I.A)</h2>
            <p className="lead">Skupina Li, Na, K, Rb, Cs, Fr · valenční vrstva <M>ns¹</M> · jeden elektron snadno odevzdají → kation M⁺, ox. č. <b>+I</b>, vaznost I.</p>

            <Fold title="Konfigurace a postavení" badge="TEST 1" open>
              <div className="cfg-grid">
                <Cfg title="₁₁Na" core="[Ne]" orbs={[{ l: "3s", e: [1] }]} note="1s² 2s² 2p⁶ 3s¹" />
                <Cfg title="₁₉K" core="[Ar]" orbs={[{ l: "4s", e: [1] }]} note="1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹" />
                <Cfg title="Na⁺" core="" orbs={[{ l: "1s", e: [2] }, { l: "2s", e: [2] }, { l: "2p", e: [2, 2, 2] }]} note="10 e⁻ — jako Ne" />
              </div>
              <W>Alkalické kovy <b>excitovaný stav nepotřebují</b> — mají jediný valenční elektron, který je už nespárovaný → vaznost I.</W>
            </Fold>

            <Fold title="Vlastnosti" open>
              <div className="grid2">
                <ul>
                  <li><K>měkké</K> — krájí se nožem, na řezu stříbrolesklé, rychle matní</li>
                  <li><K>lehké</K> — Na 0,97 g/cm³, K 0,86 g/cm³ → plavou na vodě</li>
                  <li>nízká teplota tání (Na 98 °C, K 63 °C)</li>
                  <li><K>nejreaktivnější kovy</K>, silná redukční činidla, reaktivita roste dolů ve skupině (K &gt; Na)</li>
                  <li>uchovávají se pod <K>petrolejem</K></li>
                  <li>v přírodě jen ve sloučeninách</li>
                </ul>
                <Tab mono head={["minerál", "vzorec"]} rows={[
                  ["halit (kamenná sůl)", "NaCl"],
                  ["sylvín", "KCl"],
                  ["karnalit", "KCl · MgCl₂ · 6 H₂O"],
                  ["chilský ledek", "NaNO₃"],
                  ["Glauberova sůl", "Na₂SO₄ · 10 H₂O"],
                ]} />
              </div>
              <Plameny />
            </Fold>

            <Fold title="Reakce sodíku a draslíku" badge="TEST 2" open>
              {EQ_NAK.slice(0, 9).map((e, i) => <Eq key={i} {...e} />)}
              <W>S vodou vzniká <b>hydroxid + vodík</b>, ne oxid. Roztok je zásaditý → fenolftalein zfialoví.</W>
            </Fold>

            <Fold title="Důležité sloučeniny" open>
              <Tab mono head={["vzorec", "název", "triviálně", "využití"]} rows={[
                ["NaCl", "chlorid sodný", "kuchyňská sůl", "potraviny, konzervace, výroba Na, NaOH, Cl₂; fyziologický roztok 0,9 %"],
                ["NaOH", "hydroxid sodný", "louh sodný", "silná zásada, hygroskopický, žíravý; mýdla, papír, čisticí prostředky"],
                ["KOH", "hydroxid draselný", "louh draselný", "mazlavá mýdla, alkalické baterie"],
                ["Na₂CO₃", "uhličitan sodný", "soda", "sklo, mýdla, změkčování vody (Solvayova metoda)"],
                ["NaHCO₃", "hydrogenuhličitan sodný", "jedlá soda", "kypřicí prášek, antacidum, hasicí přístroje"],
                ["K₂CO₃", "uhličitan draselný", "potaš", "draselné sklo, mýdla"],
                ["KNO₃", "dusičnan draselný", "draselný ledek", "střelný prach (KNO₃ + S + C), hnojivo"],
                ["NaNO₃", "dusičnan sodný", "chilský ledek", "hnojivo"],
                ["Na₂O₂", "peroxid sodný", "—", "bělení, regenerace vzduchu"],
                ["KCl", "chlorid draselný", "sylvín", "draselná hnojiva"],
              ]} />
              {EQ_NAK.slice(9).map((e, i) => <Eq key={i} {...e} />)}
            </Fold>

            <Fold title="Biologický význam">
              <ul>
                <li><b>Na⁺</b> převládá vně buněk, <b>K⁺</b> uvnitř buněk → <K>sodno-draselná pumpa</K>, přenos nervového vzruchu, osmotický tlak.</li>
                <li>Draslík je důležitý pro rostliny (hnojiva NPK), sodík v nadbytku (sůl) zvyšuje krevní tlak.</li>
              </ul>
            </Fold>
          </>
        )}

        {/* ═══════════ MG · CA ═══════════ */}
        {sec === "mgca" && (
          <>
            <h2><span className="hash">05</span>Hořčík a vápník — kovy alkalických zemin (II.A)</h2>
            <p className="lead">Be, Mg, Ca, Sr, Ba, Ra · valenční vrstva <M>ns²</M> · ox. č. <b>+II</b>. Ca, Sr, Ba, Ra = „kovy alkalických zemin“ v užším smyslu.</p>

            <Fold title="Konfigurace — základní i excitovaný stav" badge="TEST 1" open>
              <div className="cfg-grid">
                <Cfg title="₁₂Mg — základní" core="[Ne]" orbs={[{ l: "3s", e: [2] }, { l: "3p", e: [0, 0, 0] }]} note="0 nespárovaných e⁻" />
                <Cfg title="Mg* — excitovaný" core="[Ne]" orbs={[{ l: "3s", e: [1], ex: true }, { l: "3p", e: [1, 0, 0], ex: true }]} note="2 nespárované → vaznost II" />
                <Cfg title="₂₀Ca — základní" core="[Ar]" orbs={[{ l: "4s", e: [2] }, { l: "4p", e: [0, 0, 0] }]} note="1s² 2s² 2p⁶ 3s² 3p⁶ 4s²" />
                <Cfg title="Ca* — excitovaný" core="[Ar]" orbs={[{ l: "4s", e: [1], ex: true }, { l: "4p", e: [1, 0, 0], ex: true }]} note="2 nespárované → vaznost II" />
              </div>
            </Fold>

            <Fold title="Hořčík" open>
              <div className="grid2">
                <ul>
                  <li>stříbrolesklý, velmi <K>lehký</K> (1,74 g/cm³) — lehčí než Al</li>
                  <li>hoří <K>oslnivě bílým světlem</K> (fotografický blesk, světlice, prskavky)</li>
                  <li>hoří i v CO₂ → hasí se <b>pískem</b></li>
                  <li>součást <K>chlorofylu</K>; v těle nervy a svaly</li>
                  <li>slitiny s Al (elektron, dural) — letectví, ráfky</li>
                  <li>výroba: elektrolýza taveniny MgCl₂</li>
                </ul>
                <Tab mono head={["vzorec", "název"]} rows={[
                  ["MgCO₃", "magnezit"],
                  ["CaCO₃ · MgCO₃", "dolomit"],
                  ["KCl · MgCl₂ · 6 H₂O", "karnalit"],
                  ["MgO", "pálená magnezie — žáruvzdorný"],
                  ["Mg(OH)₂", "antacidum, projímadlo"],
                  ["MgSO₄ · 7 H₂O", "hořká (epsomská) sůl"],
                ]} />
              </div>
              {EQ_MGCA.slice(0, 5).map((e, i) => <Eq key={i} {...e} />)}
            </Fold>

            <Fold title="Vápník a vápenný cyklus" badge="TEST 2" open>
              <ul>
                <li>stříbrolesklý, měkčí než Mg, s vodou reaguje už za studena</li>
                <li>barví plamen <K>cihlově červeně</K></li>
                <li>v kostech a zubech (Ca₃(PO₄)₂, apatit), stah svalů, srážení krve</li>
                <li>výskyt: vápenec, mramor, křída (CaCO₃), sádrovec, anhydrit (CaSO₄), fluorit (CaF₂), apatit, dolomit</li>
              </ul>
              <Eq {...EQ_MGCA[5]} />
              <VapennyCyklus />
              <Tab mono head={["vzorec", "triviální název", "využití"]} rows={[
                ["CaCO₃", "vápenec, mramor, křída", "stavebnictví, výroba vápna a cementu"],
                ["CaO", "pálené (nehašené) vápno", "výroba hašeného vápna, malty"],
                ["Ca(OH)₂", "hašené vápno; vápenná voda (roztok), vápenné mléko (suspenze)", "malta, omítky, bílení, důkaz CO₂"],
                ["CaSO₄ · 2 H₂O", "sádrovec", "výroba sádry, cementu"],
                ["CaSO₄ · ½ H₂O", "pálená sádra", "sádrové odlitky, obvazy, stavebnictví"],
                ["CaCl₂", "chlorid vápenatý", "sušidlo, posyp silnic"],
                ["CaC₂", "karbid (acetylid) vápenatý", "výroba acetylenu"],
              ]} />
              {EQ_MGCA.slice(15).map((e, i) => <Eq key={i} {...e} />)}
            </Fold>

            <Fold title="Krasové jevy a TVRDOST VODY" badge="TEST 4" open>
              <Eq {...EQ_MGCA[10]} />
              <p><K>Tvrdost vody</K> = obsah rozpuštěných solí <b>Ca²⁺ a Mg²⁺</b>. Tvrdá voda dělá kotelní kámen a s mýdlem nepění.</p>
              <div className="grid2">
                <Box tone="acc">
                  <div className="bx-h">Přechodná (dočasná) tvrdost</div>
                  <p>způsobují <b>hydrogenuhličitany</b>: <M>Ca(HCO₃)₂</M> hydrogenuhličitan vápenatý, <M>Mg(HCO₃)₂</M> hydrogenuhličitan hořečnatý</p>
                  <p>odstraní se <b>varem</b>:</p>
                  <Eq left="Ca(HCO₃)₂" right="CaCO₃ + CO₂ + H₂O" above="var" />
                </Box>
                <Box tone="v">
                  <div className="bx-h bx-h--v">Trvalá tvrdost</div>
                  <p>způsobují <b>sírany</b> (a chloridy): <M>CaSO₄</M> síran vápenatý, <M>MgSO₄</M> síran hořečnatý</p>
                  <p>odstraní se <b>sodou</b>, ionexy, destilací:</p>
                  <Eq left="CaSO₄ + Na₂CO₃" right="CaCO₃ + Na₂SO₄" />
                </Box>
              </div>
              <W>Minulý test: „Za přechodnou tvrdost je zodpovědný: a) Ca(HCO₃)₂ b) Na₂CO₃ c) MgCO₃ d) Al₂(CO₃)₃. Sloučeniny pojmenujte. Vyčíslenou rovnicí zapište odstranění.“ — Odpověď: <b>a)</b>. Názvy: a) hydrogenuhličitan vápenatý, b) uhličitan sodný, c) uhličitan hořečnatý, d) uhličitan hlinitý. Rovnice viz výše (var).</W>
            </Fold>
          </>
        )}

        {/* ═══════════ ROVNICE ═══════════ */}
        {sec === "rovnice" && (
          <>
            <h2><span className="hash">06</span>Všechny rovnice</h2>
            <p className="lead">V testu bude „doplňte, vyčíslete, pojmenujte“. Zapni režim procvičování: pravé strany se schovají, napiš si je na papír a pak je odkryj.</p>
            <div className="seg">
              <button className={"seg-b" + (!drill ? " is-on" : "")} onClick={() => setDrill(false)}>📖 Zobrazit vše</button>
              <button className={"seg-b" + (drill ? " is-on" : "")} onClick={() => setDrill(true)}>✍️ Procvičování: schovat pravé strany</button>
            </div>
            <EqSet key={"al" + drill} title="Hliník" list={EQ_AL} drill={drill} />
            <EqSet key={"nak" + drill} title="Sodík a draslík" list={EQ_NAK} drill={drill} />
            <EqSet key={"mgca" + drill} title="Hořčík a vápník" list={EQ_MGCA} drill={drill} />
          </>
        )}

        {/* ═══════════ VÝPOČTY ═══════════ */}
        {sec === "vypocty" && (
          <>
            <h2><span className="hash">07</span>Výpočty</h2>
            <p className="lead">
              Tři vzorce, které stačí: <M>n = m / M</M> · <M>n = V / V<sub>m</sub></M> (V<sub>m</sub> = 22,41 dm³/mol) · <M>N = n · N<sub>A</sub></M>.
              A hmotnostní zlomek <M>w(X) = (počet X · A<sub>r</sub>(X)) / M<sub>r</sub>(sloučeniny)</M>.
            </p>
            <Uloha6 />
            <Problem n="PL 9" dif="easy" title="Hliník v chloridu hlinitém" zadani="Vypočítejte, kolik g hliníku je ve 20 g chloridu hlinitého AlCl₃."
              extra={<NumCheck answer={4.047} unit="g" hint="w(Al) ≈ 20,2 %." />}
              given="m(AlCl₃) = 20 g; A_r(Al) = 26,98; A_r(Cl) = 35,45"
              vztah="m(Al) = w(Al) · m(AlCl₃), kde w(Al) = A_r(Al) / M_r(AlCl₃)"
              kroky={["M(AlCl₃) = 26,98 + 3 · 35,45 = 133,33 g/mol", "w(Al) = 26,98 / 133,33 = 0,2024", "m(Al) = 0,2024 · 20 g = 4,05 g"]}
              vysledek="m(Al) ≈ 4,05 g" />
            <Problem n="PL 14a" dif="easy" title="Hmotnost 5 mol Al₂O₃" zadani="Vypočtěte hmotnost 5 molů oxidu hlinitého."
              extra={<NumCheck answer={509.8} unit="g" />}
              given="n = 5 mol"
              vztah="m = n · M"
              kroky={["M(Al₂O₃) = 2 · 26,98 + 3 · 16,00 = 101,96 g/mol", "m = 5 · 101,96 = 509,8 g"]}
              vysledek="m ≈ 509,8 g" />
            <Problem n="PL 14b" dif="easy" title="Látkové množství 200 g AlBr₃" zadani="Vypočtěte látkové množství 200 g bromidu hlinitého."
              extra={<NumCheck answer={0.75} unit="mol" />}
              given="m = 200 g"
              vztah="n = m / M"
              kroky={["M(AlBr₃) = 26,98 + 3 · 79,90 = 266,68 g/mol", "n = 200 / 266,68 = 0,750 mol"]}
              vysledek="n = 0,75 mol" />
            <Problem n="4" dif="medium" title="Pálení vápence" zadani="Kolik gramů páleného vápna a kolik dm³ CO₂ (n. p.) vznikne tepelným rozkladem 250 g vápence?"
              extra={<NumCheck answer={140.1} unit="g CaO" />}
              given="m(CaCO₃) = 250 g; M(CaCO₃) = 100,09 g/mol; M(CaO) = 56,08 g/mol"
              vztah="CaCO₃ → CaO + CO₂ — poměr 1 : 1 : 1"
              kroky={["n(CaCO₃) = 250 / 100,09 = 2,498 mol", "n(CaO) = n(CO₂) = 2,498 mol", "m(CaO) = 2,498 · 56,08 = 140,1 g", "V(CO₂) = 2,498 · 22,41 = 56,0 dm³"]}
              vysledek="140,1 g CaO a 56,0 dm³ CO₂" />
            <Problem n="5" dif="medium" title="Sodík s vodou" zadani="Kolik dm³ vodíku (n. p.) vznikne reakcí 4,6 g sodíku s vodou?"
              extra={<NumCheck answer={2.24} unit="dm³" />}
              given="m(Na) = 4,6 g; M(Na) = 22,99 g/mol"
              vztah="2 Na + 2 H₂O → 2 NaOH + H₂ — n(H₂) = n(Na) / 2"
              kroky={["n(Na) = 4,6 / 22,99 = 0,200 mol", "n(H₂) = 0,200 / 2 = 0,100 mol", "V = 0,100 · 22,41 = 2,24 dm³"]}
              vysledek="V(H₂) ≈ 2,24 dm³" />
            <Problem n="6" dif="easy" title="Hořčík v magnezitu" zadani="Jaký je hmotnostní zlomek hořčíku v magnezitu MgCO₃ (v %)?"
              extra={<NumCheck answer={28.83} unit="%" />}
              given="A_r(Mg) = 24,31; A_r(C) = 12,01; A_r(O) = 16,00"
              vztah="w(Mg) = A_r(Mg) / M_r(MgCO₃)"
              kroky={["M_r(MgCO₃) = 24,31 + 12,01 + 3 · 16,00 = 84,32", "w(Mg) = 24,31 / 84,32 = 0,2883"]}
              vysledek="w(Mg) ≈ 28,8 %" />
            <Problem n="7" dif="hard" title="Jedlá soda na kypření" zadani="Kolik gramů NaHCO₃ je třeba tepelně rozložit, aby vznikl 1 dm³ CO₂ (n. p.)?"
              extra={<NumCheck answer={7.5} unit="g" />}
              given="V(CO₂) = 1 dm³; M(NaHCO₃) = 84,01 g/mol"
              vztah="2 NaHCO₃ → Na₂CO₃ + CO₂ + H₂O — n(NaHCO₃) = 2 · n(CO₂)"
              kroky={["n(CO₂) = 1 / 22,41 = 0,0446 mol", "n(NaHCO₃) = 2 · 0,0446 = 0,0892 mol", "m = 0,0892 · 84,01 = 7,50 g"]}
              vysledek="m(NaHCO₃) ≈ 7,5 g" />
            <Problem n="8" dif="hard" title="Aluminotermie" zadani="Kolik gramů hliníku je potřeba k aluminotermické přípravě 100 g chromu z Cr₂O₃?"
              extra={<NumCheck answer={51.89} unit="g" />}
              given="m(Cr) = 100 g; M(Cr) = 52,00 g/mol; M(Al) = 26,98 g/mol"
              vztah="Cr₂O₃ + 2 Al → Al₂O₃ + 2 Cr — n(Al) = n(Cr)"
              kroky={["n(Cr) = 100 / 52,00 = 1,923 mol", "n(Al) = n(Cr) = 1,923 mol (poměr 2 : 2)", "m(Al) = 1,923 · 26,98 = 51,9 g"]}
              vysledek="m(Al) ≈ 51,9 g" />
          </>
        )}

        {/* ═══════════ NÁZVY ═══════════ */}
        {sec === "nazvy" && (
          <>
            <h2><span className="hash">08</span>Názvosloví a triviální názvy</h2>
            <p className="lead">V minulém testu bylo „všechny látky pojmenujte“ hned u dvou úloh. Klikej, dokud nemáš sérii aspoň 10.</p>
            <NazvyDrill />
            <W>Koncovky podle ox. čísla kationtu: Na, K → <b>-ný</b> (sodný, draselný) · Mg, Ca → <b>-natý</b> (hořečnatý, vápenatý) · Al → <b>-itý</b> (hlinitý).</W>
          </>
        )}

        {/* ═══════════ KVÍZ ═══════════ */}
        {sec === "kviz" && (
          <>
            <h2><span className="hash">09</span>Kvíz</h2>
            <p className="lead">{QUESTIONS.length} otázek, možnosti se pokaždé zamíchají. U otázek s více správnými odpověďmi označ všechny a potvrď.</p>
            <QuizEngine questions={QUESTIONS} accentColor="#2ee6a8" />
          </>
        )}

        {/* ═══════════ KARTIČKY ═══════════ */}
        {sec === "karticky" && (
          <>
            <h2><span className="hash">10</span>Kartičky</h2>
            <p className="lead">Klikni na kartičku a otoč ji. Nejdřív odpověz nahlas, teprve pak otáčej.</p>
            <Flashcards cards={CARDS} />
          </>
        )}

        {/* ═══════════ TAHÁK ═══════════ */}
        {sec === "tahak" && (
          <>
            <h2><span className="hash">11</span>Tahák — co musíš umět nazpaměť</h2>
            <div className="grid2">
              <Box tone="acc">
                <div className="bx-h">Konfigurace a vaznost</div>
                <Tab mono head={["prvek", "základní", "excitovaný", "vaznost"]} rows={[
                  ["₁₁Na", "[Ne] 3s¹", "—", "I"],
                  ["₁₉K", "[Ar] 4s¹", "—", "I"],
                  ["₁₂Mg", "[Ne] 3s²", "[Ne] 3s¹ 3p¹", "II"],
                  ["₂₀Ca", "[Ar] 4s²", "[Ar] 4s¹ 4p¹", "II"],
                  ["₁₃Al", "[Ne] 3s² 3p¹", "[Ne] 3s¹ 3p²", "III"],
                  ["Al³⁺", "1s² 2s² 2p⁶", "13 p⁺ · 10 e⁻ · 14 n⁰", "—"],
                ]} />
              </Box>
              <Box tone="v">
                <div className="bx-h bx-h--v">Výpočty</div>
                <div className="formula">n = m / M</div>
                <div className="formula">n = V / V<sub>m</sub> · V<sub>m</sub> = 22,41 dm³/mol</div>
                <div className="formula">N = n · N<sub>A</sub> · N<sub>A</sub> = 6,022·10²³ mol⁻¹</div>
                <div className="formula">w(X) = x · A<sub>r</sub>(X) / M<sub>r</sub></div>
                <div className="formula">A<sub>r</sub>: Al 26,98 · Mg 24,31 · Ca 40,08 · Na 22,99 · K 39,10</div>
                <div className="formula">O 16,00 · Cl 35,45 · Br 79,90 · C 12,01 · H 1,008</div>
              </Box>
            </div>
            <Box>
              <div className="bx-h">Klíčové rovnice</div>
              <div className="tahak-eq">
                <Eq left="4 Al + 3 O₂" right="2 Al₂O₃" />
                <Eq left="2 Al + 2 NaOH + 6 H₂O" right="2 Na[Al(OH)₄] + 3 H₂" />
                <Eq left="Cr₂O₃ + 2 Al" right="Al₂O₃ + 2 Cr" above="aluminotermie" />
                <Eq left="2 Al₂O₃" right="4 Al + 3 O₂" above="elektrolýza taveniny" below="kryolit" />
                <Eq left="2 Na + 2 H₂O" right="2 NaOH + H₂" />
                <Eq left="2 Mg + CO₂" right="2 MgO + C" />
                <Eq left="CaCO₃" right="CaO + CO₂" above="t" />
                <Eq left="CaO + H₂O" right="Ca(OH)₂" />
                <Eq left="Ca(OH)₂ + CO₂" right="CaCO₃ + H₂O" />
                <Eq left="CaCO₃ + CO₂ + H₂O" right="Ca(HCO₃)₂" rev />
                <Eq left="Ca(HCO₃)₂" right="CaCO₃ + CO₂ + H₂O" above="var" below="přechodná tvrdost" />
                <Eq left="CaSO₄ + Na₂CO₃" right="CaCO₃ + Na₂SO₄" below="trvalá tvrdost" />
              </div>
            </Box>
            <div className="grid2">
              <Box>
                <div className="bx-h">Triviální názvy</div>
                <Tab mono head={["vzorec", "název"]} rows={TRIV.map(t => [t[0], t[1]])} />
              </Box>
              <Box tone="warn">
                <div className="bx-h bx-h--w">Zapamatuj si</div>
                <ul>
                  <li><b>Amfoterní:</b> Al, Al₂O₃, Al(OH)₃</li>
                  <li><b>Pasivace Al:</b> konc. HNO₃ (konc. H₂SO₄ za studena)</li>
                  <li><b>Výroba:</b> Na — tavenina NaCl · NaOH — roztok NaCl · Al — tavenina Al₂O₃ v kryolitu · Mg — tavenina MgCl₂</li>
                  <li><b>Plamen:</b> Li karmín · Na žlutá · K fialová · Ca cihlová · Sr karmín · Ba zelená</li>
                  <li><b>Pod petrolejem:</b> Na, K</li>
                  <li><b>Hoření:</b> Na → Na₂O₂ · K → KO₂ · Mg → MgO (bílé světlo)</li>
                  <li><b>Tvrdost:</b> přechodná = HCO₃⁻ (var) · trvalá = SO₄²⁻ (soda, ionexy)</li>
                  <li><b>Katoda</b> (−) = kationty, redukce · <b>Anoda</b> (+) = anionty, oxidace</li>
                  <li><b>Dural</b> = Al + Cu + Mg + Mn · <b>kamenec</b> = KAl(SO₄)₂·12H₂O</li>
                </ul>
              </Box>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
