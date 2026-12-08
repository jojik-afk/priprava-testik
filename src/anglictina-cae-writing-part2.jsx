// @title CAE Writing Part 2 — Proposal, Formal & Informal Letter
// @subject Languages
// @topic English — C1 Advanced Writing Part 2
// @template practice

import { useState, useMemo, useCallback, useEffect } from "react";

// ════════════════════════════════════════════════════════════════
// BARVY — každý typ textu má v celém artefaktu svou barvu
// ════════════════════════════════════════════════════════════════
const BLEU = "#1b3a8f";
const ROUGE = "#c8102e";
const VERT = "#1f6b45";
const INK = "#1d1d24";

const TYPES = {
  proposal: { key: "proposal", name: "Proposal", cz: "Návrh", color: BLEU, emoji: "📊" },
  formal: { key: "formal", name: "Formal letter / email", cz: "Formální dopis", color: ROUGE, emoji: "✉️" },
  informal: { key: "informal", name: "Informal letter / email", cz: "Neformální dopis", color: VERT, emoji: "💬" },
};
const TYPE_KEYS = ["proposal", "formal", "informal"];

function countWords(text) {
  const m = text.trim().match(/[A-Za-zÀ-ž0-9’'\-]+/g);
  return m ? m.length : 0;
}

// ════════════════════════════════════════════════════════════════
// QUIZ ENGINE (kopie z assets/quiz-engine.jsx, přestylováno na „Affiche“)
// ════════════════════════════════════════════════════════════════
function shuffleArray(array) {
  const s = [...array];
  for (let i = s.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [s[i], s[j]] = [s[j], s[i]];
  }
  return s;
}
function shuffleQuestions(questions) {
  return questions.map(q => {
    const ind = shuffleArray(q.options.map((_, i) => i));
    return { ...q, options: ind.map(i => q.options[i]), correct: q.correct.map(o => ind.indexOf(o)) };
  });
}
function arrEqual(a, b) {
  if (!a || !b) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.length === sb.length && sa.every((v, i) => v === sb[i]);
}

function QuizEngine({ questions, accentColor = BLEU }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState({});
  const [pendingMulti, setPendingMulti] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [shuffleKey, setShuffleKey] = useState(0);

  const shuffled = useMemo(() => shuffleQuestions(questions), [questions, shuffleKey]);
  const q = shuffled[idx];
  const isMulti = q.type === "multi";
  const isRevealed = !!revealed[idx];
  const myAnswer = answers[idx] || [];
  const isCorrect = isRevealed && arrEqual(myAnswer, q.correct);
  const score = shuffled.filter((qq, i) => revealed[i] && arrEqual(answers[i] || [], qq.correct)).length;
  const pct = Math.round((score / shuffled.length) * 100);

  const goTo = useCallback(i => {
    setIdx(i);
    setPendingMulti(shuffled[i].type === "multi" ? (answers[i] || []) : []);
  }, [answers, shuffled]);

  const handleSingle = useCallback(o => {
    if (isRevealed) return;
    setAnswers(p => ({ ...p, [idx]: [o] }));
    setRevealed(p => ({ ...p, [idx]: true }));
  }, [idx, isRevealed]);

  const toggleMulti = useCallback(o => {
    if (isRevealed) return;
    setPendingMulti(p => p.includes(o) ? p.filter(i => i !== o) : [...p, o]);
  }, [isRevealed]);

  const submitMulti = useCallback(() => {
    if (pendingMulti.length === 0) return;
    setAnswers(p => ({ ...p, [idx]: [...pendingMulti] }));
    setRevealed(p => ({ ...p, [idx]: true }));
  }, [idx, pendingMulti]);

  const restart = useCallback(() => {
    setIdx(0); setAnswers({}); setRevealed({}); setPendingMulti([]); setShowResults(false);
    setShuffleKey(k => k + 1);
  }, []);

  if (showResults) {
    const msg =
      pct >= 90 ? "Výborně! Máš to perfektně zvládnuté!"
      : pct >= 70 ? "Dobře! Téměř máš vše zvládnuté."
      : pct >= 50 ? "Mohlo by to být lepší, ale jdeš správným směrem."
      : "Potřebuješ více přípravy. Opakuj a bude to!";
    return (
      <div style={Q.resultsWrap}>
        <div style={Q.resultsCard}>
          <div style={Q.resultsScore}>{score} / {shuffled.length}</div>
          <div style={Q.resultsPct}>{pct} %</div>
          <div style={Q.resultsMsg}>{msg}</div>
          <button style={{ ...Q.btn, background: accentColor, color: "#fff", border: `1px solid ${accentColor}` }} onClick={restart}>Začít znovu</button>
        </div>
      </div>
    );
  }

  const activeSet = isMulti ? (isRevealed ? myAnswer : pendingMulti) : myAnswer;

  return (
    <div style={Q.wrap}>
      <div style={Q.dotBar}>
        {shuffled.map((_, i) => {
          let bg = "#d4cfc4";
          if (i === idx) bg = accentColor;
          else if (revealed[i]) bg = arrEqual(answers[i] || [], shuffled[i].correct) ? "#1f9d55" : ROUGE;
          return <div key={i} onClick={() => goTo(i)} title={`Otázka ${i + 1}`} style={{ ...Q.dot, background: bg }} />;
        })}
      </div>
      <div style={Q.card}>
        <div style={Q.qNum}>Otázka {idx + 1} / {shuffled.length}{isMulti ? " · více správných odpovědí" : ""}</div>
        <div style={Q.qText}>{q.question}</div>
        <div style={Q.optionsList}>
          {q.options.map((opt, i) => {
            let border = "1px solid #cfc8b8", bg = "#fff";
            if (isRevealed) {
              if (q.correct.includes(i)) { bg = "#e5f5eb"; border = "1px solid #1f9d55"; }
              else if (activeSet.includes(i)) { bg = "#fbe7ea"; border = `1px solid ${ROUGE}`; }
            } else if (activeSet.includes(i)) { bg = accentColor + "14"; border = `1px solid ${accentColor}`; }
            return (
              <div key={i} style={{ ...Q.option, background: bg, border }} onClick={() => isMulti ? toggleMulti(i) : handleSingle(i)}>
                {isMulti && <span style={Q.checkbox}>{activeSet.includes(i) ? "☑" : "☐"}</span>}
                <span>{opt}</span>
              </div>
            );
          })}
        </div>
        {isMulti && !isRevealed && (
          <button style={{ ...Q.btn, opacity: pendingMulti.length === 0 ? 0.4 : 1 }} onClick={submitMulti} disabled={pendingMulti.length === 0}>Potvrdit</button>
        )}
        {isRevealed && (
          <div style={{ ...Q.feedback, borderColor: isCorrect ? "#1f9d55" : ROUGE }}>
            <div style={{ ...Q.feedbackHeader, color: isCorrect ? "#1f9d55" : ROUGE }}>{isCorrect ? "Správně!" : "Špatně"}</div>
            {!isCorrect && <div style={Q.feedbackCorrect}>Správná odpověď: {q.correct.map(i => q.options[i]).join(" · ")}</div>}
            <div style={Q.feedbackExplanation}>{q.explanation}</div>
            {q.tip && <div style={Q.feedbackTip}>💡 Tip: {q.tip}</div>}
          </div>
        )}
      </div>
      <div style={Q.navRow}>
        <button style={{ ...Q.btn, opacity: idx === 0 ? 0.4 : 1 }} onClick={() => goTo(idx - 1)} disabled={idx === 0}>← Předchozí</button>
        {idx < shuffled.length - 1
          ? <button style={Q.btn} onClick={() => goTo(idx + 1)}>Další →</button>
          : <button style={{ ...Q.btn, background: accentColor, color: "#fff", border: `1px solid ${accentColor}` }} onClick={() => setShowResults(true)}>Výsledky →</button>}
      </div>
    </div>
  );
}

const Q = {
  wrap: { display: "flex", flexDirection: "column", gap: "16px", maxWidth: "720px", margin: "0 auto" },
  dotBar: { display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" },
  dot: { width: "22px", height: "22px", borderRadius: "50%", cursor: "pointer", transition: "background 0.45s ease" },
  card: { background: "#fff", border: `3px double ${BLEU}`, padding: "24px", transition: "all 0.45s ease" },
  qNum: { color: "#6b6556", fontSize: "13px", marginBottom: "6px", letterSpacing: "0.04em", textTransform: "uppercase", fontWeight: 600 },
  qText: { color: INK, fontSize: "19px", fontWeight: 600, lineHeight: 1.5, marginBottom: "20px", fontFamily: "'Playfair Display', serif" },
  optionsList: { display: "flex", flexDirection: "column", gap: "10px" },
  option: { padding: "12px 16px", minHeight: "44px", color: INK, cursor: "pointer", transition: "all 0.45s ease", display: "flex", alignItems: "center", gap: "10px", userSelect: "none", fontSize: "16px", lineHeight: 1.5 },
  checkbox: { fontSize: "18px", minWidth: "20px" },
  btn: { marginTop: "12px", padding: "10px 22px", minHeight: "44px", background: "#fff", border: `1px solid ${INK}`, color: INK, cursor: "pointer", fontSize: "15px", fontWeight: 600, transition: "all 0.45s ease", fontFamily: "Montserrat, sans-serif" },
  feedback: { marginTop: "20px", padding: "16px", border: "2px solid", background: "#fbf7f0" },
  feedbackHeader: { fontWeight: 700, fontSize: "17px", marginBottom: "8px" },
  feedbackCorrect: { color: "#1f7a45", fontSize: "15px", marginBottom: "6px", fontWeight: 600 },
  feedbackExplanation: { color: "#3a3a44", fontSize: "15px", lineHeight: 1.6 },
  feedbackTip: { color: "#8a5a00", fontSize: "15px", marginTop: "8px", fontStyle: "italic" },
  navRow: { display: "flex", justifyContent: "space-between" },
  resultsWrap: { display: "flex", alignItems: "center", justifyContent: "center", minHeight: "280px" },
  resultsCard: { textAlign: "center", background: "#fff", border: `3px double ${BLEU}`, padding: "40px 48px" },
  resultsScore: { color: INK, fontSize: "52px", fontWeight: 800, lineHeight: 1.1, fontFamily: "'Playfair Display', serif" },
  resultsPct: { color: "#6b6556", fontSize: "22px", marginBottom: "16px" },
  resultsMsg: { color: "#3a3a44", fontSize: "17px", lineHeight: 1.5, maxWidth: "340px", margin: "0 auto 24px" },
};

// ════════════════════════════════════════════════════════════════
// OBSAH — STRUKTURA (z prezentací)
// ════════════════════════════════════════════════════════════════
const STRUCTURE = {
  proposal: {
    reader: "Lidé, kteří rozhodují: městská rada, ředitel školy, manažer, výbor klubu.",
    purpose: "Popsat současnou situaci, navrhnout konkrétní kroky a PŘESVĚDČIT čtenáře, aby je uskutečnil.",
    register: "Formální nebo poloformální, neosobní. Má NÁZEV a NADPISY oddílů.",
    tense: "Přítomnost a hlavně BUDOUCNOST: future forms, modální slovesa (would, could), podmínky.",
    blocks: [
      { n: 1, title: "Title", text: "Formální a jasný název.", ex: "Proposal to improve the school library · Sports facilities: a proposal" },
      { n: 2, title: "Introduction", text: "Účel návrhu + zopakuj téma + předznamenej hlavní body (všechny body ze zadání).", ex: "The aim of this proposal is to…" },
      { n: 3, title: "Headed sections (2–3)", text: "Jeden NADPIS pro každý bod zadání: situace, důkazy (vymyšlený průzkum!), návrh. Každý bod rozveď s detailem a daty.", ex: "Current situation · Possible improvements · Benefits" },
      { n: 4, title: "Recommendations / Conclusion", text: "Konkrétní doporučení, přesvědč ve 2–3 větách, zakonči shrnutím a výzvou k akci.", ex: "It is strongly recommended that…" },
    ],
    dos: ["Budoucí časy, modální slovesa, podmínky", "Trpný rod pro zdvořilá doporučení", "Nadpis pro KAŽDÝ bod zadání", "Rozveď každý bod detailem a (vymyšlenými) daty", "Delší, ale čtivé věty, dobré spojovací výrazy", "recommendation — jedno c, dvě m"],
    donts: ["Minulé časy všude (zní to jako report)", "Panovačné „should“ a rozkazovací způsob („You must build…“)", "Vynechat některý bod ze zadání", "Méně než 220 slov nebo nevyvážené oddíly", "Neformální tón, jen jednoduché věty", "Řečnické otázky („Have you ever…?“) — patří do článku, ne do proposalu"],
  },
  formal: {
    reader: "Neznámý nebo nadřízený čtenář: redaktor novin, manažer firmy, organizace, úřad.",
    purpose: "Stížnost, žádost (o práci/dobrovolnictví), dotaz, doporučení, dopis do novin, nesouhlas s plánem.",
    register: "Formální. Žádné stažené tvary, slang ani frázová slovesa. BEZ nadpisů a odrážek.",
    tense: "Podle situace — zdvořilá modální slovesa would / could, trpný rod, formální slovesa.",
    blocks: [
      { n: 1, title: "Salutation", text: "Dear Sir or Madam, (jméno neznáš) · Dear Mrs/Mr Jenkins, (jméno znáš; Ms, pokud nevíš, zda je žena vdaná).", ex: "Dear Sir or Madam," },
      { n: 2, title: "Opening paragraph", text: "Proč píšeš (stížnost, žádost, dotaz, doporučení) + téma + stručně body, které pokryješ.", ex: "I am writing in response to… / with reference to…" },
      { n: 3, title: "Main paragraphs (2–3)", text: "Každý bod zadání = vlastní odstavec. Podstatné detaily jasně a logicky, spojovací výrazy, zdvořilá modální slovesa.", ex: "Furthermore, … · With regard to…" },
      { n: 4, title: "Closing + sign-off", text: "Uveď, jakou akci očekáváš (call to action) + zdvořilá věta. Yours faithfully (Sir or Madam) / Yours sincerely (jméno). Pod to CELÉ jméno.", ex: "I look forward to hearing from you. Yours faithfully, Jan Novák" },
    ],
    dos: ["Abstraktní podstatná jména: make a complaint", "Formální slovesa: enquire, opt for, require", "Modální slovesa: would, could, should", "Spojky: Furthermore, Moreover, Given that", "Jasné, stručné, správné věty", "Celé jméno pod podpisem"],
    donts: ["Stažené tvary (I’m, it’s)", "Slang, idiomy, frázová slovesa", "Emotivní slova: terrible, fantastic", "Vágní slova: nice, good, get", "Nadpisy a odrážky", "Míchat Yours faithfully s Dear Mr X"],
  },
  informal: {
    reader: "Kamarád, známý, kolega — někdo, koho znáš (často anglicky mluvící přítel).",
    purpose: "Odpovědět na jeho dopis: reagovat na novinky, poradit, navrhnout plány, vysvětlit, pozvat.",
    register: "Neformální, přátelský a „povídavý“ — ale stále ROZSAHEM C1: idiomy, frázová slovesa, bohatá slovní zásoba.",
    tense: "Cokoli přirozeného; stažené tvary, otázky na čtenáře, vykřičníky jsou OK.",
    blocks: [
      { n: 1, title: "Salutation", text: "Dear Sam, (bezpečné) · Hi Sam, (přátelské, moderní) · Hey Sam, (jen blízcí přátelé). Bez titulů (Mr/Ms) a celých jmen. Čárka za jménem, text na novém řádku.", ex: "Hi Sam," },
      { n: 2, title: "Opening paragraph", text: "1) Pozdrav + důvod psaní, 2) téma dopisu, 3) krátký odkaz na hlavní body, které pokryješ.", ex: "Thanks for your letter – it’s great to hear from you!" },
      { n: 3, title: "Main content (2–3 odstavce)", text: "Každý klíčový bod ze zadání = samostatný odstavec. Reaguj na všechny body.", ex: "First off, … · As for … · Anyway, …" },
      { n: 4, title: "Closing + sign-off", text: "Krátce shrň záměr dopisu, přátelská poznámka (těším se na odpověď). Když navrhuješ plány, zopakuj nadšení. Pod to jen KŘESTNÍ jméno.", ex: "Can’t wait to hear what you think! Best wishes, Jonas" },
    ],
    dos: ["Poutavý, osobní a povídavý jazyk", "Stručně, k věci, ale vřele", "Otázky na čtenáře (Don’t you think?)", "Frázová slovesa a idiomy (catch up, smash it, up for it)", "Neformální spojky: Plus, Anyway, As for, Either way", "Pod dopis jen křestní jméno"],
    donts: ["Strnulá formální slova (furthermore, I would be grateful)", "Tituly a celá jména v oslovení", "Zapomenout na některý bod zadání", "Psát jen jednoduché věty — pořád je to C1!", "Přehnané emoji/zkratky (u, gonna)", "Míchat registry — drž se jednoho"],
  },
};

// ════════════════════════════════════════════════════════════════
// FRÁZE
// ════════════════════════════════════════════════════════════════
const PHRASES = {
  proposal: [
    { g: "Účel návrhu (Introduction)", items: ["The purpose of this proposal is to examine / evaluate / present…", "The principal objectives of this proposal are to…", "This proposal aims to…", "The aim of this proposal is to…"] },
    { g: "Pozadí a důkazy", items: ["At the present moment, …", "Following a survey among students, …", "Comments made in the questionnaires suggest that…", "A number of concerns with regard to … were expressed by…", "The following areas for improvement can be highlighted:", "Over 70% of those surveyed expressed…", "According to the majority of students, …"] },
    { g: "První bod", items: ["To begin with, …", "In the first place, …", "The first thing to consider is…", "One thing to consider is…"] },
    { g: "Další body", items: ["Another consideration is…", "Yet another consideration is…", "In addition to this, …", "Added to that, …", "Apart from that, …"] },
    { g: "Kontrast a výsledek", items: ["However, / Nevertheless, …", "Admittedly, … ; even so, …", "Consequently, …", "As a result, …", "This would, in turn, …"] },
    { g: "Doporučování", items: ["It is recommended that…", "It is strongly recommended that a new gym be built.", "It would be advantageous to…", "A working group should be set up to…", "There should be an enquiry into…", "I recommend that a larger survey be conducted before a final decision is reached."] },
    { g: "Uzavření", items: ["Implementation of the above ideas would result in…", "The following actions ought to be taken with a view to improving…", "In view of the above, …"] },
  ],
  formal: [
    { g: "Důvod psaní", items: ["I am writing with reference to…", "I am writing in response to the article…", "I am writing to express my concern about…", "I would like to draw your attention to…", "Thank you for your letter of…", "I am writing in reference to the advertisement posted in…"] },
    { g: "Odkazování a přidávání", items: ["As you stated in your letter, …", "With regard to… / Regarding…", "I should also like to point out that…", "Furthermore, … / Moreover, …", "As far as … is concerned, …", "Given that…"] },
    { g: "Žádosti a závěr", items: ["I would be grateful if you would…", "I look forward to receiving…", "I look forward to hearing from you.", "Unless you…, I am afraid I will have to take this matter further.", "Should you require any further information, do not hesitate to contact me.", "Please contact me to discuss how I can get involved."] },
    { g: "Stížnost (complaint)", items: ["I am writing to complain about…", "I was horrified to find that…", "I am sure you will appreciate that…"] },
    { g: "Nesouhlas s plánem", items: ["I feel I really must object to…", "I am extremely concerned at the thought that…", "Would it not be possible to…?"] },
    { g: "Dopis do novin (to the editor)", items: ["I am writing about the article on…", "I am afraid I totally disagree.", "I am sure readers will agree that…"] },
    { g: "Doporučení (recommendation)", items: ["I am writing on behalf of…", "I have known X for … years.", "I have no hesitation in recommending X as…"] },
  ],
  informal: [
    { g: "Oslovení", items: ["Dear Jim,", "Hello Jim,", "Hi Jim,", "Hey Jim, (jen blízcí)"] },
    { g: "Začátek", items: ["Thanks for your letter, it’s great to hear from you!", "Long time, no see! What a surprise to receive your email!", "It was great to receive your email.", "Thanks for the email, it seems to me that…", "I’m glad that… What I think / reckon is (that)…", "Sorry I haven’t written for ages."] },
    { g: "Reakce na dobrou zprávu", items: ["Glad to hear about…", "I’m really glad to hear about…", "I’m very happy to hear about…", "I was very happy to read about…"] },
    { g: "Reakce na špatnou zprávu", items: ["I’m extremely sorry to hear about…", "I’m very sorry to hear about…", "Sorry to read about…", "It’s very sad to hear about you…", "I can’t tell you how sad I am that…"] },
    { g: "Prosba", items: ["I’m writing to ask for your help / you (if you could do me) a favour.", "I wonder if / I was wondering if you could help me / do me a favour.", "I hope you don’t mind me asking but could you (possibly)…?", "I’d be very / really / terribly grateful if you could…"] },
    { g: "Uvádění bodů", items: ["By the way, …", "Did you hear about…?", "Did you see…?", "Have you seen…?", "Tell me about…", "Oh, another thing…", "First off, …", "As for…, …", "Anyway, …", "Plus, …", "Either way, …"] },
    { g: "Novinky", items: ["Listen, did I tell you about…? You’ll never believe what…", "Oh, and another thing… This is just to let you know that…", "I thought you might be interested to hear about / know that…", "By the way, have you heard about / did you know that…?"] },
    { g: "Návrhy a doporučení", items: ["Why don’t you…? Maybe you could…? How about…?", "You can’t leave New York without doing…", "I’m sure you will enjoy doing… If you like, we can…", "Do visit (somewhere). Don’t forget to… (rozkaz = silné doporučení)", "I’m told that… / People say that…", "Or if you’re up for it, we could…"] },
    { g: "Závěr", items: ["I look forward to hearing from you soon.", "I hope to hear from you soon.", "Can’t wait to hear what you think!", "Let me know soon.", "Well, it’s time to go. / Well, got to go.", "I’ve got to leave off now.", "Make sure you write soon."] },
    { g: "Rozloučení", items: ["Best wishes, (pro přátele)", "Lots of love, (blízcí přátelé/rodina)", "Love, / All my love,", "Take care of yourself / Look after yourself", "All the best,"] },
  ],
};

// ════════════════════════════════════════════════════════════════
// VZOROVÉ TEXTY (zadání z prezentací) — [[…]] = užitečný jazyk
// ════════════════════════════════════════════════════════════════
const MODELS = {
  proposal: {
    task: "An old, unused building in your town is going to be demolished. Write a proposal for the town council explaining why it should be preserved, suggesting how it could be modernised and describing how local people would benefit.",
    points: ["why it should be preserved", "how it could be modernised", "how local people would benefit"],
    reader: "town council → formální, přesvědčivý",
    parts: [
      { kind: "title", text: "The Old Brewery: A Proposal for Its Preservation", note: "Název — formální a jasný" },
      { kind: "heading", text: "Introduction" },
      { text: "[[The aim of this proposal is to]] explain why the old brewery on River Street should be preserved rather than demolished, to suggest how it could be modernised and to outline the benefits this would bring to local residents.", note: "Účel + všechny 3 body ze zadání" },
      { kind: "heading", text: "A unique opportunity" },
      { text: "[[Although]] the building has been empty for over a decade, it is located only a few minutes from the town centre. [[Moreover]], its red-brick façade is one of the last examples of nineteenth-century industrial architecture in the region. [[Following a survey of]] local residents, [[over 70% of those questioned expressed]] a wish to see the building saved.", note: "Bod 1 — proč zachovat (+ vymyšlená data z průzkumu)" },
      { kind: "heading", text: "Modernisation" },
      { text: "[[It is suggested that the main hall be converted]] into a co-working space and a small café, while the upper floors [[could be used]] as studios for local artists. [[Should the council approve this plan]], experienced architects [[could be consulted]] to ensure that the original character of the building is respected. The costs [[could be partly covered]] by renting out the studios.", note: "Bod 2 — jak modernizovat (trpný rod, inverze, modální slovesa)" },
      { kind: "heading", text: "Benefits for the community" },
      { text: "[[If the brewery were given]] a new purpose, it [[would become]] a meeting place for people of all ages. [[Not only would it]] attract young creative professionals, [[but it would also]] generate income for the town.", note: "Bod 3 — přínosy (podmínka 2. typu, inverze Not only)" },
      { kind: "heading", text: "Recommendations" },
      { text: "[[In view of the above]], [[it is strongly recommended that]] the demolition be cancelled and that [[a working group be set up]] to develop the project further. [[Implementation of these ideas would result in]] a lively and valuable asset for the whole town.", note: "Doporučení + shrnutí + výzva k akci" },
    ],
  },
  formal: {
    task: "You read an article in a local newspaper about a new community project in your area and want to offer your support and ideas. Write a letter to the editor expressing your interest in the project, explaining why you support it and suggesting ways to contribute.",
    points: ["express your interest in the project", "explain why you support it", "suggest ways to contribute"],
    reader: "editor (neznámý) → Dear Sir or Madam / Yours faithfully",
    parts: [
      { kind: "salut", text: "Dear Sir or Madam," , note: "Jméno neznáš → Sir or Madam" },
      { text: "[[I am writing in response to]] the article published in last week’s edition of your newspaper concerning the new project to revitalise our local parks. [[I would like to express]] my wholehearted support for the initiative and suggest several ways in which residents could contribute to its success.", note: "Důvod psaní + téma + body" },
      { text: "[[As a long-term resident of the area]], I was delighted to read about the plans, as our parks have been neglected for years. [[At present]], many of the paths are damaged and the playgrounds are in urgent need of repair, which discourages families from spending time outdoors.", note: "Bod 1 — zájem o projekt" },
      { text: "[[I support this project because]] I am convinced it would strengthen community ties. Well-maintained green spaces [[would not only]] provide safe recreational areas for young people, [[but would also]] reduce the stress of urban life. [[Furthermore]], planting native trees and flowers [[could significantly boost]] local biodiversity.", note: "Bod 2 — proč podporuješ" },
      { text: "[[With regard to]] contributions, [[I would propose]] organising monthly volunteer clean-up days in which local schools and businesses could take part. [[In addition]], residents with gardening experience [[might]] run workshops on sustainable gardening. [[I would also be more than willing to]] assist in coordinating fundraising events, such as a charity run.", note: "Bod 3 — jak přispět" },
      { text: "I am confident that, with the support of local residents, the project will prove a great success. [[Should you require any further information, please do not hesitate to contact me.]] [[I look forward to]] reading about the progress of the initiative.", note: "Call to action + zdvořilý závěr" },
      { kind: "sign", text: "Yours faithfully,\nTomáš Novák", note: "Sir or Madam → Yours faithfully + CELÉ jméno" },
    ],
  },
  informal: {
    task: "You have received a letter from an English friend: “My new job is great, and next month I have some free time. Would you like to do something together?” Write a letter to your friend saying what you think of your friend’s new job, suggesting what you could do in the free time and explaining why it would be good to meet up.",
    points: ["what you think of your friend’s new job", "suggesting what you could do in the free time", "explaining why it would be good to meet up"],
    reader: "kamarád → Hi Sam / Best wishes + křestní jméno",
    parts: [
      { kind: "salut", text: "Hi Sam,", note: "Kamarád → Hi + křestní jméno, čárka" },
      { text: "[[Thanks so much for your letter – it’s great to hear from you!]] I’m really glad things are going so well, and I’d love to meet up while you’ve got some time off. Here are a few thoughts.", note: "Pozdrav + důvod + předznamenání bodů" },
      { text: "[[First off]], your new job sounds amazing! [[I bet]] it’s exciting working with creative people every day. [[You’ve always been great at that sort of thing]], so I’m sure you’ll [[smash it]]. From what you say, your boss sounds really supportive too, which makes all the difference. [[Anyway]], congrats!", note: "Bod 1 — názor na novou práci" },
      { text: "[[As for]] your free time next month, [[how about]] we go hiking in the mountains? We could pack a picnic, find a nice spot by the lake and [[catch up]] properly. [[Or if you’re up for it]], we could try that new escape room in town – I’ve heard it’s brilliant, although apparently most people don’t make it out in time! [[Either way]], it’d be fun.", note: "Bod 2 — návrhy (2 možnosti)" },
      { text: "[[Anyway]], it’d be great to meet up because we haven’t seen each other [[in ages]] and I really miss our chats. [[Plus]], it’s always good to [[unwind]] with friends after starting something new – you’ve been working so hard that you deserve a proper break. [[Don’t you think?]]", note: "Bod 3 — proč se sejít" },
      { text: "Let me know which idea you prefer and when you’re free, and I’ll [[sort out]] the details. [[Can’t wait to hear what you think!]]", note: "Shrnutí záměru + nadšení + výzva" },
      { kind: "sign", text: "Best wishes,\nJonas", note: "Jen křestní jméno" },
    ],
  },
};

// ════════════════════════════════════════════════════════════════
// TRÉNINK — zadání k procvičení s plánem a ukázkou
// ════════════════════════════════════════════════════════════════
const PRACTICE = [
  {
    type: "proposal", level: "⚡",
    task: "Your college has received some money to improve the facilities for students. The principal has asked students to send in proposals. Write a proposal describing the current facilities, suggesting ONE improvement that should be made and explaining how students would benefit from it.",
    plan: ["Title: Improving Student Facilities: A Proposal", "Introduction: The aim of this proposal is to… + 3 body", "Current facilities: co funguje / co ne + vymyšlený průzkum (65 % studentů…)", "Proposed improvement: např. modernizovat studovnu → It is suggested that the library be extended…", "Benefits: If the library were modernised, students would… / Not only would it…, but…", "Recommendation: It is strongly recommended that… + shrnutí"],
    opening: "The aim of this proposal is to assess the facilities currently available to students at our college, to recommend one improvement which ought to be made and to explain how students would benefit from it.",
  },
  {
    type: "proposal", level: "🔥",
    task: "The town council wants to organise a festival celebrating the culture of your area and is asking local young people for ideas. Write a proposal outlining which aspects of local culture the festival should focus on, suggesting activities that would attract young people and explaining how the event could be promoted.",
    plan: ["Title: A Festival of Local Culture: A Proposal", "Introduction: účel + 3 body", "Aspects of local culture: tradiční řemesla, hudba, jídlo (+ proč)", "Activities for young people: workshopy, koncert místních kapel, food stalls → could/would", "Promotion: sociální sítě, školy, místní rádio → passive: should be advertised…", "Recommendations: It would be advantageous to… + výzva radě"],
    opening: "The purpose of this proposal is to suggest which aspects of our local culture the planned festival should celebrate, to recommend activities which would appeal to young people and to outline how the event could be promoted effectively.",
  },
  {
    type: "formal", level: "✨",
    task: "You recently attended a two-week English language course abroad, but you were disappointed with it. Write a letter to the director of the language school explaining what was wrong with the course, describing how this affected you and saying what action you would like the school to take.",
    plan: ["Dear Sir or Madam,", "Úvod: I am writing to express my dissatisfaction with… (kurz, termín)", "Co bylo špatně: classes were overcrowded, teacher frequently absent… (I was horrified to find that…)", "Dopad na tebe: did not make the progress I had expected, wasted money…", "Požadovaná akce: partial refund / free course → I would be grateful if you would… / Unless you…, I am afraid I will have to take this matter further.", "I look forward to hearing from you. Yours faithfully, + celé jméno"],
    opening: "I am writing to express my dissatisfaction with the two-week General English course which I attended at your school in July.",
  },
  {
    type: "formal", level: "⚡",
    task: "You have seen an advertisement asking for volunteers to help at an international sports event in your city. Write a letter of application to the organisers explaining why you are interested, describing relevant skills and experience and saying how you could contribute to the event.",
    plan: ["Dear Sir or Madam,", "Úvod: I am writing in reference to your advertisement… + would like to apply", "Proč tě to zajímá: passion for sport, chance to meet people…", "Dovednosti a zkušenosti: languages (fluent in English and German), organised school events…", "Jak přispěješ: guiding visitors, interpreting, helping at the information desk", "Závěr: I would welcome the opportunity to… Should you require any further information… Yours faithfully,"],
    opening: "I am writing in reference to your advertisement for volunteers to assist at the forthcoming European Athletics Championships, and I would like to apply for a position.",
  },
  {
    type: "formal", level: "🔥",
    task: "Your local newspaper has reported that the town library is going to close and the building will be sold. Write a letter to the editor explaining why the library is important to the community, objecting to the plan and suggesting an alternative way of saving money.",
    plan: ["Dear Sir or Madam,", "Úvod: I am writing about the article on… / I feel I really must object to…", "Proč je knihovna důležitá: studenti, senioři, internet, akce pro děti", "Nesouhlas: I am extremely concerned at the thought that… / I am sure readers will agree that…", "Alternativa: Would it not be possible to… share the building with a café / reduce opening hours?", "Závěr: I sincerely hope the council will reconsider… Yours faithfully,"],
    opening: "I am writing about the article in yesterday’s edition concerning the proposed closure of the town library, as I feel I really must object to this plan.",
  },
  {
    type: "informal", level: "✨",
    task: "You have received an email from your English-speaking friend: “I’m thinking of spending a few months in your country next year to learn the language. What do you think? Where should I stay, and what’s the best way to learn?” Write an email to your friend giving your opinion of the plan, recommending where to stay and suggesting how to learn the language effectively.",
    plan: ["Hi Alex,", "Úvod: Thanks for your email – what a brilliant idea! + předznamenání", "Názor na plán: I reckon it’s a great idea because…", "Kde bydlet: You can’t come here without spending time in Brno… / host family", "Jak se učit: Why don’t you…? Don’t forget to… (language exchange, Czech series)", "Závěr: Let me know when you’ve decided! + Best wishes, + křestní jméno"],
    opening: "Thanks for your email – what a brilliant idea! I’m so excited you might come over, and of course I’m happy to give you a few tips.",
  },
  {
    type: "informal", level: "⚡",
    task: "An English friend has written to you: “I’ve been offered a place at university, but I’m also thinking of taking a gap year to travel first. I can’t decide! What would you do?” Write a letter to your friend giving advice, explaining the advantages and disadvantages of each option and saying what you would do in their situation.",
    plan: ["Dear Kim,", "Úvod: Congratulations on your university place! + I know it’s a tough decision", "University now: advantages / disadvantages", "Gap year: advantages / disadvantages (Admittedly…, even so…)", "Co bych udělal já: If I were you, I’d…", "Závěr: Whatever you decide, I’m sure… Let me know! Lots of love,"],
    opening: "Congratulations on your university place – that’s fantastic news! I can see why you’re torn, though, so here’s my two cents’ worth.",
  },
];

// Analýza zadání — klikni na části, které jsou KLÍČOVÉ BODY
const ANALYSIS_TASKS = [
  {
    type: "formal",
    segs: [
      { t: "You have seen the following advertisement in a newspaper. " },
      { t: "We are looking for volunteers to work with children at a summer camp for diabetic children. ", topic: true },
      { t: "Your responsibilities will include " },
      { t: "teaching children about diabetes", key: true },
      { t: " and " },
      { t: "playing games with them", key: true },
      { t: ". Also, " },
      { t: "you should speak several languages", key: true },
      { t: " because it’s an international camp. Write a " },
      { t: "letter applying to become a volunteer", reason: true },
      { t: "." },
    ],
    explain: "Důvod: žádost o místo dobrovolníka. Téma: tábor pro děti s cukrovkou. Klíčové body: (1) učit děti o cukrovce, (2) hrát s nimi hry, (3) znalost jazyků. Příjemce neznáš → Dear Sir or Madam / Yours faithfully. (Zadání z prezentace o formálním dopise.)",
  },
  {
    type: "informal",
    segs: [
      { t: "You have received a letter from an English friend: “My new job is great, and next month I have some free time. Would you like to do something together?” ", topic: true },
      { t: "Write a letter to your friend saying " },
      { t: "what you think of your friend’s new job", key: true },
      { t: ", " },
      { t: "suggesting what you could do in the free time", key: true },
      { t: " and " },
      { t: "explaining why it would be good to meet up", key: true },
      { t: "." },
    ],
    explain: "Téma: přítelova nová práce a plány. Tři klíčové body = tři odstavce hlavní části. (Zadání z prezentace o neformálním dopise.)",
  },
  {
    type: "proposal",
    segs: [
      { t: "An old, unused building in your town is going to be demolished. ", topic: true },
      { t: "Write a proposal for the town council explaining " },
      { t: "why it should be preserved", key: true },
      { t: ", suggesting " },
      { t: "how it could be modernised", key: true },
      { t: " and describing " },
      { t: "how local people would benefit", key: true },
      { t: "." },
    ],
    explain: "Čtenář: městská rada → formální, přesvědčivý tón. Každý ze 3 bodů dostane vlastní NADPIS. (Vzorové zadání z prezentace o proposalu.)",
  },
];

// Převod registru
const REGISTER = [
  { from: "I’m really sorry but I can’t come to the meeting.", dir: "→ formální", ans: "I regret to inform you that I will be unable to attend the meeting." },
  { from: "Can you send me some more info about the course?", dir: "→ formální", ans: "I would be grateful if you could send me further information about the course." },
  { from: "The food was terrible and the room was really dirty.", dir: "→ formální", ans: "The quality of the food was unacceptable and the room was far from clean." },
  { from: "You must build a new gym.", dir: "→ proposal (C1)", ans: "It is recommended that a new gym be built." },
  { from: "I want my money back.", dir: "→ formální", ans: "I would therefore request a full refund of the course fee." },
  { from: "Lots of students said the library is too small.", dir: "→ proposal", ans: "A considerable number of those surveyed expressed concern that the library lacks sufficient space." },
  { from: "If you need more information, call me.", dir: "→ formální", ans: "Should you require any further information, please do not hesitate to contact me." },
  { from: "I look forward to receiving your reply at your earliest convenience.", dir: "→ neformální", ans: "Can’t wait to hear from you – write soon!" },
  { from: "I would be delighted to accept your kind invitation.", dir: "→ neformální", ans: "I’d love to come – thanks so much for asking!" },
  { from: "I was most distressed to learn of your accident.", dir: "→ neformální", ans: "I’m so sorry to hear about your accident – how are you feeling?" },
  { from: "This would make the town better and also make money.", dir: "→ proposal (inverze)", ans: "Not only would this improve the town, but it would also generate income." },
  { from: "If the council agrees, we can start in spring.", dir: "→ formální (inverze)", ans: "Should the council approve the plan, work could begin in spring." },
];

// Který typ? — třídička vět
const SORTER = [
  { s: "It is strongly recommended that a working group be set up.", a: "proposal" },
  { s: "Yours faithfully,", a: "formal" },
  { s: "Anyway, it’d be great to catch up – we haven’t seen each other in ages!", a: "informal" },
  { s: "Following a survey among students, the following areas for improvement can be highlighted:", a: "proposal" },
  { s: "I am writing to complain about the service I received at your hotel.", a: "formal" },
  { s: "Or if you’re up for it, we could try that new escape room.", a: "informal" },
  { s: "Current situation", a: "proposal" },
  { s: "I have no hesitation in recommending Ms Dvořáková for the position.", a: "formal" },
  { s: "Lots of love,", a: "informal" },
  { s: "The aim of this proposal is to evaluate the current sports facilities.", a: "proposal" },
  { s: "Unless you refund the full amount, I am afraid I will have to take this matter further.", a: "formal" },
  { s: "Sorry I haven’t written for ages – things have been crazy!", a: "informal" },
  { s: "Implementation of the above ideas would result in higher attendance.", a: "proposal" },
  { s: "I am sure readers will agree that the plan is short-sighted.", a: "formal" },
  { s: "You can’t leave Prague without trying trdelník!", a: "informal" },
];

// ════════════════════════════════════════════════════════════════
// KVÍZ
// ════════════════════════════════════════════════════════════════
const QUESTIONS = [
  { question: "Kolik slov musí mít text v CAE Writing Part 2?", type: "single", options: ["220–260", "140–190", "180–220", "250–300"], correct: [0], explanation: "C1 Advanced: 220–260 slov v obou částech. 140–190 je B2 First (FCE). Pod 220 = srážka bodů; výrazně nad 260 riskuješ zbytečné chyby a nerelevantní obsah.", tip: "C1 = 220–260, B2 = 140–190." },
  { question: "Kolik času máš na celý Writing paper (Part 1 + Part 2)?", type: "single", options: ["1 h 30 min", "1 h 20 min", "1 h", "2 h"], correct: [0], explanation: "CAE: 1 h 30 min na obě úlohy → zhruba 45 minut na jednu. FCE má 1 h 20 min." },
  { question: "Které typy textů se mohou v CAE Part 2 objevit?", type: "multi", options: ["Proposal", "Letter / email", "Report", "Review", "Article", "Story"], correct: [0, 1, 2, 3], explanation: "CAE Part 2: letter/email, proposal, report, review — vybíráš 1 ze 3. Article a story jsou ve FCE, ne v CAE." },
  { question: "Jaká jsou čtyři hodnoticí kritéria?", type: "multi", options: ["Content", "Communicative Achievement", "Organisation", "Language", "Handwriting", "Creativity"], correct: [0, 1, 2, 3], explanation: "Content (splněné všechny body), Communicative Achievement (vhodný registr a forma textu pro daného čtenáře), Organisation (struktura, odstavce, spojovací výrazy), Language (rozsah a přesnost gramatiky a slovní zásoby). Každé 0–5 bodů." },
  { question: "Kdo je typický čtenář proposalu?", type: "single", options: ["Lidé, kteří rozhodují (rada, ředitel, manažer)", "Kamarád", "Čtenáři časopisu", "Učitel literatury"], correct: [0], explanation: "Proposal se píše pro lidi ve vedení (town council, principal, manager, committee) — chceš je přesvědčit, aby něco udělali." },
  { question: "Čím se proposal liší od reportu?", type: "single", options: ["Proposal se dívá do budoucnosti a přesvědčuje; report hodnotí, co se stalo", "Proposal nemá nadpisy, report ano", "Proposal je neformální", "Žádný rozdíl"], correct: [0], explanation: "Report: minulost (past simple, present perfect), hodnotí a informuje. Proposal: budoucnost (future forms, modals, conditionals), navrhuje a přesvědčuje. Oba mají název, nadpisy a formální registr." },
  { question: "Co patří do úvodu proposalu?", type: "multi", options: ["Účel návrhu", "Zopakování tématu", "Předznamenání hlavních bodů", "Řečnická otázka na čtenáře", "Osobní pozdrav"], correct: [0, 1, 2], explanation: "Úvod: The aim of this proposal is to… + téma + body, které pokryješ. Řečnické otázky patří do článku, ne do formálního proposalu." },
  { question: "Která věta je nejvhodnější doporučení v proposalu na úrovni C1?", type: "single", options: ["It is recommended that a new gym be built.", "You must build a new gym.", "Build a new gym!", "I think you should maybe build a gym."], correct: [0], explanation: "Trpný rod + konjunktiv (that … be built) zní zdvořile a neosobně. „You must“ a rozkazovací způsob jsou příliš přímé (panovačné)." },
  { question: "Jak oslovíš adresáta formálního dopisu, když neznáš jeho jméno, a jak se rozloučíš?", type: "single", options: ["Dear Sir or Madam, … Yours faithfully,", "Dear Sir or Madam, … Yours sincerely,", "Dear Mr Manager, … Best wishes,", "To whom it may concern, … Love,"], correct: [0], explanation: "Jméno neznáš → Dear Sir or Madam + Yours faithfully. Jméno znáš (Dear Mrs Jenkins) → Yours sincerely.", tip: "Sir or Madam = Faithfully (obě S/F nesouvisí — prostě si zapamatuj: neznám → faithfully)." },
  { question: "Píšeš formální dopis paní Jenkins. Jak ho zakončíš?", type: "single", options: ["Yours sincerely, + celé jméno", "Yours faithfully, + křestní jméno", "Best wishes, + křestní jméno", "Lots of love,"], correct: [0], explanation: "Známé jméno → Yours sincerely. Pod formální dopis vždy celé jméno (José Smith)." },
  { question: "Čemu se ve formálním dopise vyhnout?", type: "multi", options: ["Staženým tvarům (I’m, it’s)", "Slangu a frázovým slovesům", "Emotivním slovům (terrible, fantastic)", "Nadpisům a odrážkám", "Modálním slovesům would/could", "Spojkám Furthermore, Moreover"], correct: [0, 1, 2, 3], explanation: "Vyhni se: stažené tvary, slang, idiomy, frázová slovesa, emotivní a vágní slova (nice, good, get), nadpisy a odrážky. Modální slovesa a formální spojky naopak POUŽÍVEJ." },
  { question: "Které oslovení je v neformálním dopise NEVHODNÉ?", type: "single", options: ["Dear Mr Smith,", "Dear Sam,", "Hi Sam,", "Hey Sam,"], correct: [0], explanation: "V neformálním dopise nepoužívej tituly (Mr., Ms.) ani celá jména. Dear Sam = bezpečné, Hi Sam = přátelské, Hey Sam = jen blízcí přátelé." },
  { question: "Co napíšeš pod neformální dopis?", type: "single", options: ["Jen křestní jméno", "Celé jméno a příjmení", "Titul a příjmení", "Nic"], correct: [0], explanation: "Neformální: jen křestní jméno (Best wishes, Jonas). Formální: celé jméno." },
  { question: "Jaký je nejdůležitější první krok po přečtení zadání?", type: "single", options: ["Najít téma, čtenáře, důvod a VŠECHNY klíčové body", "Hned začít psát úvod", "Vymyslet chytlavý název", "Spočítat čas"], correct: [0], explanation: "Podtrhni téma, čtenáře (→ registr), důvod psaní a klíčové body. Každý klíčový bod = jeden odstavec / jeden nadpis. Vynechaný bod = ztráta v Content." },
  { question: "Zadání obsahuje 3 klíčové body. Jak to promítneš do hlavní části?", type: "single", options: ["Každý bod do samostatného odstavce (u proposalu s nadpisem)", "Všechny body do jednoho dlouhého odstavce", "Vyberu si 2 nejzajímavější", "Body zmíním jen v závěru"], correct: [0], explanation: "Prezentace: „each is placed in a separate section/paragraph“. Proposal: nadpis pro každý bod." },
  { question: "Které spojovací výrazy patří do NEformálního dopisu?", type: "multi", options: ["Anyway,", "Plus,", "As for…,", "Either way,", "Furthermore,", "Notwithstanding,"], correct: [0, 1, 2, 3], explanation: "Anyway, Plus, As for, Either way, By the way — neformální. Furthermore / Notwithstanding jsou formální a v dopise kamarádovi zní strnule." },
  { question: "Která struktura je INVERZE vhodná pro proposal?", type: "multi", options: ["Not only would this reduce costs, but it would also…", "Should the council approve this, …", "If the council approves this, …", "This would reduce costs and also…"], correct: [0, 1], explanation: "Inverze: Not only would…, Should the council… (= If the council should…). Ostatní věty jsou gramaticky správně, ale nejsou inverze." },
  { question: "Proč se v proposalu používají vymyšlená data z průzkumu?", type: "single", options: ["Dodávají argumentům váhu a přesvědčivost", "Jsou povinná, jinak 0 bodů", "Zvyšují počet slov", "Nepoužívají se, je to chyba"], correct: [0], explanation: "„Over 70% of those surveyed expressed…“ — data podpoří tvoje argumenty. Klidně si je vymysli, zkoušející to očekává." },
  { question: "Co patří do posledního odstavce formálního dopisu?", type: "multi", options: ["Jakou akci od adresáta očekáváš (call to action)", "Zdvořilá věta, např. I look forward to hearing from you.", "Nový bod, který ses zapomněl zmínit", "Přátelský vtip"], correct: [0, 1], explanation: "Závěr = call to action + zdvořilá formule (Should you require any further information…). Nové body do závěru nepatří." },
  { question: "Píšeš proposal. Kterých chyb se máš vyvarovat?", type: "multi", options: ["Psát všechno v minulém čase", "Vynechat některý bod zadání", "Méně než 220 slov", "Napsat „reccomendation“", "Použít nadpisy", "Použít trpný rod"], correct: [0, 1, 2, 3], explanation: "Chyby: minulé časy (zní jako report), vynechaný bod, málo slov, překlep recommendation (jedno c, dvě m). Nadpisy a trpný rod jsou naopak žádoucí." },
  { question: "Podle čeho poznáš, jaký registr máš použít?", type: "single", options: ["Podle čtenáře (target reader) uvedeného v zadání", "Podle toho, co mi jde líp", "Podle délky zadání", "Registr je vždy formální"], correct: [0], explanation: "Zadání vždy uvádí kontext, účel a cílového čtenáře. Kamarád → neformální; redaktor, ředitel, firma → formální. Ať zvolíš cokoli, drž registr konzistentně celým textem." },
  { question: "Jak má vypadat závěr neformálního dopisu, kde navrhuješ plány?", type: "single", options: ["Krátce shrnout záměr, zopakovat nadšení, přátelská poznámka", "Yours faithfully a celé jméno", "Shrnutí s nadpisem Conclusion", "Žádný závěr není potřeba"], correct: [0], explanation: "„Can’t wait to hear what you think! Let me know soon.“ → přátelský jazyk + záměr dopisu + nadšení. Pak Best wishes, + křestní jméno." },
];

// ════════════════════════════════════════════════════════════════
// KARTIČKY — neformální ↔ formální + pojmy
// ════════════════════════════════════════════════════════════════
const CARDS = [
  { f: "get (informace)", b: "receive / obtain", t: "formal" },
  { f: "ask about", b: "enquire about", t: "formal" },
  { f: "need", b: "require", t: "formal" },
  { f: "choose", b: "opt for", t: "formal" },
  { f: "complain", b: "make a complaint", t: "formal" },
  { f: "tell me", b: "inform me", t: "formal" },
  { f: "a lot of", b: "a considerable number of / a great deal of", t: "formal" },
  { f: "but", b: "however / nevertheless", t: "formal" },
  { f: "also / and", b: "furthermore / moreover / in addition", t: "formal" },
  { f: "so", b: "consequently / as a result / therefore", t: "formal" },
  { f: "about (= ohledně)", b: "with regard to / regarding / concerning", t: "formal" },
  { f: "Can you…?", b: "I would be grateful if you could…", t: "formal" },
  { f: "Write back soon.", b: "I look forward to hearing from you.", t: "formal" },
  { f: "If you need more info…", b: "Should you require any further information…", t: "formal" },
  { f: "You should do X.", b: "It is recommended that X be done.", t: "proposal" },
  { f: "If the council agrees…", b: "Should the council approve this, …", t: "proposal" },
  { f: "Most students said…", b: "The majority of those surveyed expressed…", t: "proposal" },
  { f: "This will help and make money.", b: "Not only would this help, but it would also generate income.", t: "proposal" },
  { f: "Úvodní věta proposalu", b: "The aim / purpose of this proposal is to…", t: "proposal" },
  { f: "Proposal × Report — čas", b: "Proposal = budoucnost (would, could, conditionals) · Report = minulost (past simple, present perfect)", t: "proposal" },
  { f: "Neznám jméno adresáta", b: "Dear Sir or Madam, … Yours faithfully, + celé jméno", t: "formal" },
  { f: "Znám jméno adresáta", b: "Dear Mrs Jenkins, … Yours sincerely, + celé jméno", t: "formal" },
  { f: "Hi / Dear / Hey Sam — kdy co?", b: "Dear = bezpečné · Hi = přátelské · Hey = jen blízcí přátelé", t: "informal" },
  { f: "relax (neformálně)", b: "unwind / chill out", t: "informal" },
  { f: "talk properly after a long time", b: "catch up", t: "informal" },
  { f: "do something very well", b: "smash it / nail it", t: "informal" },
  { f: "Do you want to…?", b: "If you’re up for it, we could… / How about…?", t: "informal" },
  { f: "for a long time", b: "in ages / for ages", t: "informal" },
  { f: "I think", b: "I reckon / What I reckon is…", t: "informal" },
  { f: "Neformální rozloučení", b: "Best wishes, / Lots of love, / Take care, + křestní jméno", t: "informal" },
];

// ════════════════════════════════════════════════════════════════
// UI POMOCNÍCI
// ════════════════════════════════════════════════════════════════
function Collapsible({ title, color = BLEU, children, defaultOpen = false, badge }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="coll" style={{ borderLeftColor: color }}>
      <button className="coll-head" onClick={() => setOpen(o => !o)}>
        <span className="coll-title">{title}</span>
        {badge && <span className="badge" style={{ background: color }}>{badge}</span>}
        <span className="coll-arrow" style={{ transform: open ? "rotate(90deg)" : "none" }}>▸</span>
      </button>
      <div className={"coll-body" + (open ? " open" : "")}>{open && children}</div>
    </div>
  );
}

function TypeSwitch({ value, onChange }) {
  return (
    <div className="type-switch">
      {TYPE_KEYS.map(k => {
        const t = TYPES[k];
        const on = value === k;
        return (
          <button key={k} className="type-btn" onClick={() => onChange(k)}
            style={{ borderColor: t.color, background: on ? t.color : "#fff", color: on ? "#fff" : t.color }}>
            <span>{t.emoji}</span> {t.name}
          </button>
        );
      })}
    </div>
  );
}

function Highlighted({ text, color, show }) {
  const parts = text.split(/(\[\[.*?\]\])/g);
  return (
    <>
      {parts.map((p, i) => p.startsWith("[[")
        ? <span key={i} className={show ? "hl" : ""} style={show ? { background: color + "1f", borderBottom: `2px solid ${color}` } : {}}>{p.slice(2, -2)}</span>
        : <span key={i}>{p}</span>)}
    </>
  );
}

function stripMarks(s) { return s.replace(/\[\[|\]\]/g, ""); }

// ════════════════════════════════════════════════════════════════
// SEKCE: START
// ════════════════════════════════════════════════════════════════
function StartTab({ goType }) {
  return (
    <div className="stack">
      <div className="hero card">
        <div className="eyebrow">C1 Advanced · Writing · Part 2</div>
        <h2>Zítra si vybereš 1 ze 3 textů. Tady je všechno, co potřebuješ.</h2>
        <div className="facts">
          <div className="fact"><div className="fact-n">1 h 30</div><div>na celý Writing (Part 1 essay + Part 2)</div></div>
          <div className="fact"><div className="fact-n">≈ 45 min</div><div>na jeden text</div></div>
          <div className="fact"><div className="fact-n">220–260</div><div>slov (pod 220 = srážka)</div></div>
          <div className="fact"><div className="fact-n">4 × 5</div><div>bodů: 4 kritéria po 0–5</div></div>
        </div>
        <p>V zadání vždy dostaneš <b>kontext</b>, <b>téma</b>, <b>účel</b> a <b>cílového čtenáře</b>. Ty určují registr a strukturu. Barvy v celém artefaktu:</p>
        <div className="type-cards">
          {TYPE_KEYS.map(k => (
            <button key={k} className="type-card" style={{ borderColor: TYPES[k].color }} onClick={() => goType(k)}>
              <div className="tc-emoji">{TYPES[k].emoji}</div>
              <div className="tc-name" style={{ color: TYPES[k].color }}>{TYPES[k].name}</div>
              <div className="tc-cz">{TYPES[k].cz}</div>
              <div className="tc-reader">{STRUCTURE[k].reader}</div>
              <div className="tc-go" style={{ color: TYPES[k].color }}>Struktura →</div>
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>⏱️ Postup u zkoušky — 45 minut</h3>
        <ol className="steps">
          <li><b>Analýza zadání (3–5 min).</b> Podtrhni: <i>téma</i>, <i>čtenáře</i> (→ registr), <i>důvod psaní</i> a <b>všechny klíčové body</b> (slovesa jako explaining, suggesting, describing). Každý bod = jeden odstavec / nadpis.</li>
          <li><b>Plán (5–7 min).</b> Načrtni odstavce: úvod · bod 1 · bod 2 · bod 3 · závěr. Ke každému 1–2 nápady + 1 „C1 struktura“ (inverze, trpný rod, podmínka).</li>
          <li><b>Psaní (25–30 min).</b> Drž strukturu z tabu Struktura, používej fráze z Fráze. ~40–60 slov na odstavec.</li>
          <li><b>Kontrola (5 min).</b> Všechny body? Registr všude stejný? Počet slov 220–260? Pravopis (recommendation, faithfully, sincerely), členy, časy.</li>
        </ol>
      </div>

      <div className="card">
        <h3>🎯 Podle čeho tě hodnotí</h3>
        <div className="crit-grid">
          <div className="crit"><b>Content</b><span>Splnil jsi úkol? Pokryl a ROZVEDL jsi všechny body? Je vše relevantní?</span></div>
          <div className="crit"><b>Communicative Achievement</b><span>Odpovídá registr a forma textu čtenáři a typu textu? Plní text svůj účel (přesvědčit, stěžovat si, poradit)?</span></div>
          <div className="crit"><b>Organisation</b><span>Logická struktura, odstavce (nadpisy u proposalu), různorodé spojovací výrazy.</span></div>
          <div className="crit"><b>Language</b><span>Rozsah a přesnost gramatiky a slovní zásoby — C1 struktury, přesná slova, málo chyb.</span></div>
        </div>
      </div>

      <div className="card">
        <h3>🤔 Který text si zítra vybrat?</h3>
        <ul>
          <li><b style={{ color: VERT }}>Informal letter</b> — nejjednodušší registr, kratší věty; ale musíš ukázat C1 slovní zásobu (idiomy, frázová slovesa), jinak spadneš na B2.</li>
          <li><b style={{ color: ROUGE }}>Formal letter</b> — když máš naučené ustálené fráze (I am writing with reference to…, Should you require…). Pevná kostra, malé riziko.</li>
          <li><b style={{ color: BLEU }}>Proposal</b> — když tě téma baví a umíš trpný rod + inverzi. Nadpisy ti hlídají strukturu; vymyšlená data přidají přesvědčivost.</li>
          <li>Rozhoduj podle <b>tématu</b>: vyber zadání, ke kterému máš nápady na VŠECHNY body.</li>
        </ul>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// SEKCE: STRUKTURA
// ════════════════════════════════════════════════════════════════
function StructureTab({ type, setType }) {
  const s = STRUCTURE[type];
  const c = TYPES[type].color;
  return (
    <div className="stack">
      <TypeSwitch value={type} onChange={setType} />
      <div className="card" style={{ borderColor: c }}>
        <h2 style={{ color: c }}>{TYPES[type].emoji} {TYPES[type].name}</h2>
        <div className="meta-grid">
          <div><div className="lbl">Čtenář</div>{s.reader}</div>
          <div><div className="lbl">Účel</div>{s.purpose}</div>
          <div><div className="lbl">Registr</div>{s.register}</div>
          <div><div className="lbl">Časy a gramatika</div>{s.tense}</div>
        </div>
      </div>

      <div className="blocks">
        {s.blocks.map((b, i) => (
          <div key={b.n} className="block card" style={{ borderColor: c, animationDelay: `${i * 0.08}s` }}>
            <div className="block-n" style={{ background: c }}>{b.n}</div>
            <div>
              <div className="block-title" style={{ color: c }}>{b.title}</div>
              <div>{b.text}</div>
              <div className="ex">{b.ex}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="card do-card">
          <h3 style={{ color: "#1f7a45" }}>✅ Dělej</h3>
          <ul>{s.dos.map(d => <li key={d}>{d}</li>)}</ul>
        </div>
        <div className="card dont-card">
          <h3 style={{ color: ROUGE }}>❌ Vyhni se</h3>
          <ul>{s.donts.map(d => <li key={d}>{d}</li>)}</ul>
        </div>
      </div>

      {type === "proposal" && (
        <Collapsible title="📐 Proposal vs. Report — nepleť si je" color={BLEU}>
          <table className="tbl">
            <thead><tr><th></th><th>Report</th><th>Proposal</th></tr></thead>
            <tbody>
              <tr><td>Dívá se na</td><td>co se stalo (minulost)</td><td>co by se mělo stát (budoucnost)</td></tr>
              <tr><td>Časy</td><td>past simple, present perfect</td><td>future forms, modals, conditionals</td></tr>
              <tr><td>Úkol</td><td>hodnotit a informovat</td><td>navrhnout a přesvědčit</td></tr>
              <tr><td>Konec</td><td>doporučení na základě zjištění</td><td>přesvědčivá doporučení, výzva k akci</td></tr>
            </tbody>
          </table>
          <p>Společné: formální registr, název, nadpisy a (vymyšlená) data z průzkumu.</p>
        </Collapsible>
      )}
      {type === "formal" && (
        <Collapsible title="📮 Druhy formálních dopisů a jejich účel" color={ROUGE}>
          <ul>
            <li><b>Complaint</b> (stížnost) — co se stalo, jak tě to ovlivnilo, co požaduješ (refund, omluva).</li>
            <li><b>Application</b> (žádost o místo / dobrovolnictví) — proč máš zájem, zkušenosti a dovednosti, čím přispěješ.</li>
            <li><b>Letter to the editor</b> — reakce na článek: souhlas/nesouhlas, argumenty, návrh.</li>
            <li><b>Objecting to plans</b> — proč je plán špatný, dopady, alternativa (Would it not be possible to…?).</li>
            <li><b>Recommendation</b> — koho doporučuješ, jak dlouho ho znáš, jeho kvality.</li>
            <li><b>Request / enquiry</b> — co potřebuješ vědět, zdvořilé otázky (I would be grateful if you could…).</li>
          </ul>
        </Collapsible>
      )}
      {type === "informal" && (
        <Collapsible title="🧩 FCE vs. CAE — co se mění u neformálního dopisu" color={VERT}>
          <table className="tbl">
            <thead><tr><th></th><th>B2 First</th><th>C1 Advanced</th></tr></thead>
            <tbody>
              <tr><td>Délka</td><td>140–190 slov</td><td>220–260 slov</td></tr>
              <tr><td>Úvod</td><td>pozdrav + téma</td><td>pozdrav + důvod + téma + odkaz na všechny body</td></tr>
              <tr><td>Hlavní část</td><td>body ze zadání</td><td>každý klíčový bod v samostatném odstavci, rozvinutý</td></tr>
              <tr><td>Jazyk</td><td>Plus, As for, And</td><td>idiomy, frázová slovesa, otázky na čtenáře, širší rozsah</td></tr>
            </tbody>
          </table>
        </Collapsible>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// SEKCE: FRÁZE
// ════════════════════════════════════════════════════════════════
function PhrasesTab({ type, setType }) {
  const [q, setQ] = useState("");
  const c = TYPES[type].color;
  const groups = PHRASES[type]
    .map(g => ({ ...g, items: g.items.filter(it => it.toLowerCase().includes(q.toLowerCase())) }))
    .filter(g => g.items.length);
  return (
    <div className="stack">
      <TypeSwitch value={type} onChange={setType} />
      <input className="search" placeholder="🔎 Hledat frázi…" value={q} onChange={e => setQ(e.target.value)} />
      <div className="phrase-grid">
        {groups.map((g, gi) => (
          <div key={g.g} className="card phrase-card" style={{ borderColor: c, animationDelay: `${gi * 0.08}s` }}>
            <h3 style={{ color: c }}>{g.g}</h3>
            <ul className="phr">
              {g.items.map(it => <li key={it}>{it}</li>)}
            </ul>
          </div>
        ))}
        {groups.length === 0 && <p>Nic nenalezeno.</p>}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// SEKCE: VZOROVÉ TEXTY
// ════════════════════════════════════════════════════════════════
function ModelsTab({ type, setType }) {
  const [anno, setAnno] = useState(true);
  const [showModel, setShowModel] = useState({});
  const m = MODELS[type];
  const c = TYPES[type].color;
  const words = countWords(m.parts.map(p => stripMarks(p.text)).join(" "));
  const open = !!showModel[type];
  return (
    <div className="stack">
      <TypeSwitch value={type} onChange={setType} />
      <div className="card" style={{ borderColor: c }}>
        <div className="lbl">Zadání (z prezentace)</div>
        <p className="task">{m.task}</p>
        <div className="lbl">Klíčové body</div>
        <ol>{m.points.map(p => <li key={p}>{p}</li>)}</ol>
        <div className="lbl">Čtenář → registr</div>
        <p>{m.reader}</p>
        <p className="hint">Zkus si nejdřív sám rozvrhnout odstavce, pak si otevři vzor.</p>
        <button className="btn" style={{ background: c, color: "#fff", borderColor: c }} onClick={() => setShowModel(s => ({ ...s, [type]: !open }))}>
          {open ? "Skrýt vzorový text" : "📄 Zobrazit vzorový text"}
        </button>
      </div>

      {open && (
        <div className="card letter fade" style={{ borderColor: c }}>
          <div className="letter-top">
            <span className="wc" style={{ color: c }}>{words} slov</span>
            <label className="toggle">
              <input type="checkbox" checked={anno} onChange={e => setAnno(e.target.checked)} /> Zvýraznit užitečný jazyk a funkce odstavců
            </label>
          </div>
          {m.parts.map((p, i) => {
            if (p.kind === "title") return <div key={i}><h2 className="l-title">{p.text}</h2>{anno && p.note && <div className="note" style={{ color: c }}>↳ {p.note}</div>}</div>;
            if (p.kind === "heading") return <h4 key={i} className="l-head" style={{ color: c }}>{p.text}</h4>;
            return (
              <div key={i} className="l-par">
                <p style={{ whiteSpace: "pre-line" }}><Highlighted text={p.text} color={c} show={anno} /></p>
                {anno && p.note && <div className="note" style={{ color: c }}>↳ {p.note}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// SEKCE: TRÉNINK
// ════════════════════════════════════════════════════════════════
function AnalysisExercise() {
  const [i, setI] = useState(0);
  const [sel, setSel] = useState({});
  const [checked, setChecked] = useState(false);
  const t = ANALYSIS_TASKS[i];
  const c = TYPES[t.type].color;
  const keyIdx = t.segs.map((s, k) => s.key ? k : -1).filter(k => k >= 0);
  const selIdx = Object.keys(sel).filter(k => sel[k]).map(Number);
  const hits = selIdx.filter(k => t.segs[k].key).length;
  const next = () => { setI((i + 1) % ANALYSIS_TASKS.length); setSel({}); setChecked(false); };
  return (
    <div>
      <p className="hint">Klikni na části zadání, které jsou <b>klíčové body</b> (každý = jeden odstavec). Pak zkontroluj.</p>
      <div className="card" style={{ borderColor: c }}>
        <div className="lbl" style={{ color: c }}>{TYPES[t.type].emoji} {TYPES[t.type].name} · zadání {i + 1}/{ANALYSIS_TASKS.length}</div>
        <p className="task analysis">
          {t.segs.map((s, k) => {
            const on = !!sel[k];
            let style = {};
            if (checked) {
              if (s.key) style = { background: on ? "#d8f0e0" : "#fff3c4", borderBottom: "2px solid #1f9d55" };
              else if (on) style = { background: "#fbe7ea", textDecoration: "line-through" };
              else if (s.topic) style = { background: c + "12" };
            } else if (on) style = { background: c + "22", borderBottom: `2px solid ${c}` };
            return <span key={k} className="seg" style={style} onClick={() => !checked && setSel(p => ({ ...p, [k]: !p[k] }))}>{s.t}</span>;
          })}
        </p>
        {!checked
          ? <button className="btn" onClick={() => setChecked(true)}>Zkontrolovat</button>
          : (
            <div className="fade">
              <p><b>Trefil jsi {hits} / {keyIdx.length} klíčových bodů{selIdx.length > hits ? ` (+ ${selIdx.length - hits} navíc)` : ""}.</b> Zeleně = klíčové body, žlutě = body, které jsi přehlédl.</p>
              <p>{t.explain}</p>
              <button className="btn" onClick={next}>Další zadání →</button>
            </div>
          )}
      </div>
    </div>
  );
}

function RegisterExercise() {
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [show, setShow] = useState(false);
  const r = REGISTER[i];
  const go = d => { setI((i + d + REGISTER.length) % REGISTER.length); setVal(""); setShow(false); };
  return (
    <div>
      <p className="hint">Přepiš větu do požadovaného registru. Pak porovnej se vzorem (je to jedna z možností).</p>
      <div className="card">
        <div className="lbl">{i + 1} / {REGISTER.length} · {r.dir}</div>
        <p className="task">„{r.from}“</p>
        <textarea className="ta small" rows={2} value={val} onChange={e => setVal(e.target.value)} placeholder="Tvoje verze…" />
        <div className="row">
          <button className="btn" onClick={() => setShow(s => !s)}>{show ? "Skrýt vzor" : "Ukázat vzor"}</button>
          <button className="btn" onClick={() => go(-1)}>←</button>
          <button className="btn" onClick={() => go(1)}>→</button>
        </div>
        {show && <div className="answer fade">✔ {r.ans}</div>}
      </div>
    </div>
  );
}

function SorterExercise() {
  const [order, setOrder] = useState(() => shuffleArray(SORTER.map((_, i) => i)));
  const [pos, setPos] = useState(0);
  const [res, setRes] = useState([]);
  const [last, setLast] = useState(null);
  const done = pos >= order.length;
  const item = !done ? SORTER[order[pos]] : null;
  const pick = k => {
    const ok = k === item.a;
    setRes(r => [...r, ok]);
    setLast({ ok, a: item.a, s: item.s });
    setPos(p => p + 1);
  };
  const reset = () => { setOrder(shuffleArray(SORTER.map((_, i) => i))); setPos(0); setRes([]); setLast(null); };
  return (
    <div>
      <p className="hint">Do jakého textu věta patří? Rychlá třídička.</p>
      <div className="card">
        <div className="progress"><div className="progress-in" style={{ width: `${(pos / order.length) * 100}%` }} /></div>
        {!done ? (
          <>
            <p className="task big">„{item.s}“</p>
            <div className="row wrap">
              {TYPE_KEYS.map(k => (
                <button key={k} className="btn" style={{ borderColor: TYPES[k].color, color: TYPES[k].color }} onClick={() => pick(k)}>{TYPES[k].emoji} {TYPES[k].name}</button>
              ))}
            </div>
          </>
        ) : (
          <div className="fade">
            <p className="task big">Hotovo: {res.filter(Boolean).length} / {res.length}</p>
            <button className="btn" onClick={reset}>Znovu</button>
          </div>
        )}
        {last && (
          <div className="answer fade" style={{ borderColor: last.ok ? "#1f9d55" : ROUGE, background: last.ok ? "#eef8f1" : "#fdf0f2" }}>
            {last.ok ? "✔ Správně" : "✘ Ne"} — „{last.s}“ → <b style={{ color: TYPES[last.a].color }}>{TYPES[last.a].name}</b>
          </div>
        )}
      </div>
    </div>
  );
}

const CHECKS = {
  proposal: ["Název (Title)", "Úvod: The aim of this proposal is to…", "Nadpis pro každý bod zadání", "Vymyšlená data / průzkum", "Trpný rod (It is recommended that… be…)", "Inverze nebo podmínka 2. typu", "Recommendations / závěr s výzvou k akci", "Žádné stažené tvary"],
  formal: ["Dear Sir or Madam, / Dear Mr X,", "Úvod: důvod psaní (I am writing…)", "Každý bod zadání = vlastní odstavec", "Formální spojky (Furthermore, With regard to…)", "Žádné stažené tvary, slang, frázová slovesa", "Call to action v závěru", "Yours faithfully / sincerely správně", "Celé jméno pod dopisem"],
  informal: ["Hi / Dear + křestní jméno, čárka", "Úvod: pozdrav + důvod + body", "Každý bod zadání = vlastní odstavec", "Idiomy / frázová slovesa (C1 rozsah)", "Otázka na čtenáře", "Neformální spojky (Anyway, Plus, As for)", "Přátelský závěr + nadšení", "Best wishes, + křestní jméno"],
};

function WriterExercise() {
  const [ti, setTi] = useState(0);
  const [texts, setTexts] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cae-w2-drafts") || "{}"); } catch (e) { return {}; }
  });
  const [showPlan, setShowPlan] = useState(false);
  const [showOpen, setShowOpen] = useState(false);
  const [ticks, setTicks] = useState({});
  const t = PRACTICE[ti];
  const c = TYPES[t.type].color;
  const text = texts[ti] || "";
  const wc = countWords(text);
  useEffect(() => {
    try { localStorage.setItem("cae-w2-drafts", JSON.stringify(texts)); } catch (e) { /* sandbox */ }
  }, [texts]);
  const gaugeColor = wc < 220 ? (wc < 180 ? ROUGE : "#c98a00") : wc <= 260 ? "#1f9d55" : wc <= 280 ? "#c98a00" : ROUGE;
  const pick = i => { setTi(i); setShowPlan(false); setShowOpen(false); setTicks({}); };
  return (
    <div>
      <p className="hint">Vyber zadání, naplánuj, napiš text (ukládá se v prohlížeči) a odškrtej kontrolní seznam. Plán a úvodní věta jsou skryté — otevři je až po vlastním pokusu.</p>
      <div className="task-list">
        {PRACTICE.map((p, i) => (
          <button key={i} className="task-pill" onClick={() => pick(i)}
            style={{ borderColor: TYPES[p.type].color, background: i === ti ? TYPES[p.type].color : "#fff", color: i === ti ? "#fff" : TYPES[p.type].color }}>
            {TYPES[p.type].emoji} {i + 1} {p.level}
          </button>
        ))}
      </div>
      <div className="card" style={{ borderColor: c }}>
        <div className="lbl" style={{ color: c }}>{TYPES[t.type].name} · obtížnost {t.level}</div>
        <p className="task">{t.task}</p>
        <div className="row wrap">
          <button className="btn" onClick={() => setShowPlan(s => !s)}>{showPlan ? "Skrýt plán" : "🗺️ Ukázat vzorový plán"}</button>
          <button className="btn" onClick={() => setShowOpen(s => !s)}>{showOpen ? "Skrýt úvod" : "✍️ Ukázat vzorovou úvodní větu"}</button>
        </div>
        {showPlan && <ol className="answer fade plan">{t.plan.map(p => <li key={p}>{p}</li>)}</ol>}
        {showOpen && <div className="answer fade"><i>{t.opening}</i></div>}
      </div>
      <div className="writer">
        <div className="card">
          <div className="gauge-top">
            <span>Počet slov</span>
            <b style={{ color: gaugeColor }}>{wc}</b>
          </div>
          <div className="gauge">
            <div className="gauge-zone" />
            <div className="gauge-in" style={{ width: `${Math.min(wc / 300, 1) * 100}%`, background: gaugeColor }} />
          </div>
          <div className="gauge-scale"><span>0</span><span>220</span><span>260</span><span>300</span></div>
          <textarea className="ta" rows={16} value={text} onChange={e => setTexts(s => ({ ...s, [ti]: e.target.value }))} placeholder="Piš sem svůj text…" />
        </div>
        <div className="card">
          <h3 style={{ color: c }}>☑ Kontrola před odevzdáním</h3>
          {CHECKS[t.type].map((ch, i) => (
            <label key={ch} className="check">
              <input type="checkbox" checked={!!ticks[i]} onChange={() => setTicks(s => ({ ...s, [i]: !s[i] }))} />
              <span style={{ textDecoration: ticks[i] ? "line-through" : "none", opacity: ticks[i] ? 0.6 : 1 }}>{ch}</span>
            </label>
          ))}
          <label className="check"><input type="checkbox" checked={wc >= 220 && wc <= 260} readOnly /><span>220–260 slov</span></label>
        </div>
      </div>
    </div>
  );
}

function PracticeTab() {
  const [sub, setSub] = useState("analysis");
  const subs = [
    ["analysis", "🔍 Analýza zadání"],
    ["register", "🔄 Převod registru"],
    ["sorter", "🗂️ Který typ?"],
    ["writer", "✍️ Napiš text"],
  ];
  return (
    <div className="stack">
      <div className="subtabs">
        {subs.map(([k, l]) => <button key={k} className={"subtab" + (sub === k ? " on" : "")} onClick={() => setSub(k)}>{l}</button>)}
      </div>
      {sub === "analysis" && <AnalysisExercise />}
      {sub === "register" && <RegisterExercise />}
      {sub === "sorter" && <SorterExercise />}
      {sub === "writer" && <WriterExercise />}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// SEKCE: KARTIČKY
// ════════════════════════════════════════════════════════════════
function CardsTab() {
  const [filter, setFilter] = useState("all");
  const deck = useMemo(() => CARDS.filter(c => filter === "all" || c.t === filter), [filter]);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const card = deck[Math.min(i, deck.length - 1)];
  const go = d => { setFlip(false); setTimeout(() => setI(x => (x + d + deck.length) % deck.length), 180); };
  const c = TYPES[card.t].color;
  return (
    <div className="stack">
      <div className="type-switch">
        <button className="type-btn" onClick={() => { setFilter("all"); setI(0); setFlip(false); }} style={{ borderColor: INK, background: filter === "all" ? INK : "#fff", color: filter === "all" ? "#fff" : INK }}>Vše</button>
        {TYPE_KEYS.map(k => (
          <button key={k} className="type-btn" onClick={() => { setFilter(k); setI(0); setFlip(false); }}
            style={{ borderColor: TYPES[k].color, background: filter === k ? TYPES[k].color : "#fff", color: filter === k ? "#fff" : TYPES[k].color }}>
            {TYPES[k].emoji} {TYPES[k].name}
          </button>
        ))}
      </div>
      <div className="flip-wrap" onClick={() => setFlip(f => !f)}>
        <div className={"flip" + (flip ? " flipped" : "")}>
          <div className="face front" style={{ borderColor: c }}>
            <div className="lbl" style={{ color: c }}>{card.t === "informal" ? "Jak to říct neformálně?" : card.t === "proposal" ? "Proposal / C1" : "Formálně"}</div>
            <div className="face-text">{card.f}</div>
            <div className="hint">klikni pro otočení</div>
          </div>
          <div className="face back" style={{ background: c }}>
            <div className="face-text">{card.b}</div>
          </div>
        </div>
      </div>
      <div className="row center">
        <button className="btn" onClick={() => go(-1)}>← Předchozí</button>
        <span className="counter">{Math.min(i, deck.length - 1) + 1} / {deck.length}</span>
        <button className="btn" onClick={() => go(1)}>Další →</button>
      </div>
      <div className="dots">
        {deck.map((d, k) => <span key={k} className="cdot" onClick={() => { setFlip(false); setI(k); }} style={{ background: k === i ? TYPES[d.t].color : "#d4cfc4" }} />)}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// SEKCE: TAHÁK
// ════════════════════════════════════════════════════════════════
function CheatTab() {
  return (
    <div className="stack">
      <div className="card">
        <h3>📌 Tři texty na jedné stránce</h3>
        <div className="tbl-wrap">
          <table className="tbl cheat">
            <thead><tr><th></th><th style={{ color: BLEU }}>📊 Proposal</th><th style={{ color: ROUGE }}>✉️ Formal letter</th><th style={{ color: VERT }}>💬 Informal letter</th></tr></thead>
            <tbody>
              <tr><td>Čtenář</td><td>rada, ředitel, manažer</td><td>neznámý / nadřízený</td><td>kamarád</td></tr>
              <tr><td>Začátek</td><td><code>Title</code> + <code>Introduction</code></td><td><code>Dear Sir or Madam,</code> / <code>Dear Mrs X,</code></td><td><code>Hi / Dear Sam,</code></td></tr>
              <tr><td>1. věta</td><td><code>The aim of this proposal is to…</code></td><td><code>I am writing with reference to…</code></td><td><code>Thanks for your letter – great to hear from you!</code></td></tr>
              <tr><td>Hlavní část</td><td>nadpis pro každý bod</td><td>odstavec pro každý bod</td><td>odstavec pro každý bod</td></tr>
              <tr><td>Konec</td><td><code>It is strongly recommended that…</code></td><td><code>I look forward to hearing from you.</code></td><td><code>Can’t wait to hear what you think!</code></td></tr>
              <tr><td>Podpis</td><td>— (bez podpisu)</td><td><code>Yours faithfully / sincerely,</code> + celé jméno</td><td><code>Best wishes,</code> + křestní jméno</td></tr>
              <tr><td>Stažené tvary</td><td>❌</td><td>❌</td><td>✅</td></tr>
              <tr><td>Nadpisy</td><td>✅</td><td>❌</td><td>❌</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <h3 style={{ color: ROUGE }}>✉️ Oslovení ↔ rozloučení</h3>
          <div className="mono-list">
            <div>Dear Sir or Madam, → <b>Yours faithfully,</b></div>
            <div>Dear Mrs Jenkins, → <b>Yours sincerely,</b></div>
            <div>(Ms = nevíš, zda je vdaná)</div>
            <div>Dear / Hi Sam, → <b>Best wishes,</b></div>
            <div>Hey Sam, → <b>Lots of love,</b></div>
          </div>
        </div>
        <div className="card">
          <h3 style={{ color: BLEU }}>🧠 Gramatika, která zní C1</h3>
          <div className="mono-list">
            <div><b>Passive:</b> These ideas should be taken into consideration.</div>
            <div><b>Modals:</b> A café could attract younger visitors.</div>
            <div><b>Conditional:</b> If the building were converted, it would…</div>
            <div><b>Inversion:</b> Not only would this…, but it would also…</div>
            <div><b>Inversion:</b> Should the council approve this, …</div>
            <div><b>Subjunctive:</b> It is recommended that it be built.</div>
            <div><b>Data:</b> Over 70% of those surveyed expressed…</div>
          </div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <h3 style={{ color: ROUGE }}>🎩 Formální registr</h3>
          <div className="mono-list">
            <div>get → receive / obtain</div>
            <div>ask → enquire</div>
            <div>need → require</div>
            <div>choose → opt for</div>
            <div>complain → make a complaint</div>
            <div>but → however / nevertheless</div>
            <div>also → furthermore / moreover</div>
            <div>so → consequently / therefore</div>
          </div>
        </div>
        <div className="card">
          <h3 style={{ color: VERT }}>😎 Neformální C1 výrazy</h3>
          <div className="mono-list">
            <div>catch up · unwind · smash it</div>
            <div>if you’re up for it · in ages</div>
            <div>I bet… · I reckon…</div>
            <div>First off · As for · Anyway</div>
            <div>Plus · Either way · By the way</div>
            <div>Don’t you think? · Let me know!</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>✅ Poslední kontrola (2 minuty)</h3>
        <ol className="steps">
          <li>Pokryl jsem <b>všechny</b> body ze zadání? (Content)</li>
          <li>Je registr <b>stejný od začátku do konce</b>? (Communicative Achievement)</li>
          <li>Odstavce / nadpisy, úvod a závěr, různé spojovací výrazy? (Organisation)</li>
          <li>Aspoň 2–3 C1 struktury + přesná slovní zásoba? (Language)</li>
          <li><b>220–260 slov</b>, pravopis: recommendation, faithfully, sincerely, accommodation.</li>
        </ol>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// APP
// ════════════════════════════════════════════════════════════════
const TABS = [
  ["start", "🧭 Start"],
  ["structure", "📐 Struktura"],
  ["phrases", "💬 Fráze"],
  ["models", "📄 Vzorové texty"],
  ["practice", "✍️ Trénink"],
  ["quiz", "🧠 Kvíz"],
  ["cards", "🃏 Kartičky"],
  ["cheat", "📌 Tahák"],
];

export default function App() {
  const [tab, setTab] = useState(() => { const h = (typeof location !== "undefined" ? location.hash : "").slice(1); return TABS.some(t => t[0] === h) ? h : "start"; });
  const [type, setType] = useState("proposal");
  const goType = k => { setType(k); setTab("structure"); };
  return (
    <div className="root">
      <style>{CSS}</style>
      <div className="stripe" />
      <header className="header">
        <div className="eyebrow">English · C1 Advanced (CAE)</div>
        <h1>Writing Part 2</h1>
        <div className="sub">
          <span style={{ color: BLEU }}>Proposal</span> · <span style={{ color: ROUGE }}>Formal letter</span> · <span style={{ color: VERT }}>Informal letter</span>
        </div>
      </header>
      <nav className="tabs">
        {TABS.map(([k, l]) => <button key={k} className={"tab" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>{l}</button>)}
      </nav>
      <main className="main" key={tab}>
        {tab === "start" && <StartTab goType={goType} />}
        {tab === "structure" && <StructureTab type={type} setType={setType} />}
        {tab === "phrases" && <PhrasesTab type={type} setType={setType} />}
        {tab === "models" && <ModelsTab type={type} setType={setType} />}
        {tab === "practice" && <PracticeTab />}
        {tab === "quiz" && <QuizEngine questions={QUESTIONS} accentColor={BLEU} />}
        {tab === "cards" && <CardsTab />}
        {tab === "cheat" && <CheatTab />}
      </main>
    </div>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Montserrat:wght@400;500;600;700&display=swap');
body { margin: 0; background: #fbf7f0; }
.root { min-height: 100vh; background: #fbf7f0; color: ${INK}; font-family: Montserrat, sans-serif; font-size: 16px; line-height: 1.65; padding-left: 6px; position: relative; }
.root * { box-sizing: border-box; }
.root ul { list-style: disc; padding-left: 22px; margin: 10px 0; }
.root ol { list-style: decimal; padding-left: 24px; margin: 10px 0; }
.root li { margin: 4px 0; }
.root p { margin: 10px 0; }
.root h1, .root h2, .root h3, .root h4 { font-family: 'Playfair Display', serif; margin: 0 0 10px; line-height: 1.25; }
.root h2 { font-size: 26px; }
.root h3 { font-size: 20px; }
.root code { font-family: Montserrat, sans-serif; font-weight: 600; font-size: 14px; }
.stripe { position: fixed; left: 0; top: 0; bottom: 0; width: 6px; background: linear-gradient(${BLEU} 0 33.3%, #fff 33.3% 66.6%, ${ROUGE} 66.6%); border-right: 1px solid #e6dfd0; z-index: 10; }
.header { text-align: center; padding: 34px 16px 18px; border-bottom: 3px double ${BLEU}; margin: 0 16px; }
.header h1 { font-size: clamp(36px, 7vw, 60px); font-weight: 800; margin: 2px 0 4px; letter-spacing: -0.01em; }
.eyebrow { text-transform: uppercase; letter-spacing: 0.16em; font-size: 12px; font-weight: 700; color: #6b6556; }
.sub { font-family: 'Playfair Display', serif; font-size: 19px; font-style: italic; font-weight: 600; }
.tabs { scrollbar-width: none; display: flex; gap: 0; overflow-x: auto; justify-content: safe center; position: sticky; top: 0; background: #fbf7f0; z-index: 5; border-bottom: 1px solid #ddd4c2; padding: 0 16px; }
.tab { padding: 14px 16px; min-height: 48px; background: none; border: none; border-bottom: 3px solid transparent; font-family: Montserrat, sans-serif; font-weight: 600; font-size: 15px; color: #5d5747; cursor: pointer; white-space: nowrap; transition: all 0.45s ease; }
.tab:hover { color: ${BLEU}; }
.tab.on { color: ${BLEU}; border-bottom-color: ${ROUGE}; }
.main { max-width: 1060px; margin: 0 auto; padding: 24px 16px 60px; animation: fadeUp 0.5s ease both; }
.stack { display: flex; flex-direction: column; gap: 18px; }
.card { background: #fff; border: 3px double ${BLEU}; padding: 22px; min-width: 0; animation: fadeUp 0.5s ease both; }
.fade { animation: fadeUp 0.45s ease both; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.btn { margin-top: 10px; padding: 10px 18px; min-height: 44px; background: #fff; border: 1px solid ${INK}; color: ${INK}; cursor: pointer; font-family: Montserrat, sans-serif; font-size: 15px; font-weight: 600; transition: all 0.45s ease; }
.btn:hover { box-shadow: 3px 3px 0 ${INK}; }
.row { display: flex; gap: 10px; align-items: center; }
.row.wrap { flex-wrap: wrap; }
.row.center { justify-content: center; }
.lbl { text-transform: uppercase; letter-spacing: 0.1em; font-size: 12px; font-weight: 700; color: #6b6556; margin-top: 6px; }
.hint { color: #6b6556; font-size: 15px; }
.task { font-family: 'Playfair Display', serif; font-size: 18px; line-height: 1.6; font-style: italic; }
.task.big { font-size: 21px; }
.hero h2 { font-size: clamp(22px, 3.4vw, 30px); }
.facts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 16px 0; }
.fact { border-top: 3px solid ${ROUGE}; padding-top: 8px; font-size: 14px; }
.fact-n { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 800; color: ${BLEU}; }
.type-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.type-card { text-align: left; background: #fff; border: 3px double; padding: 16px; cursor: pointer; font-family: Montserrat, sans-serif; font-size: 15px; color: ${INK}; transition: all 0.45s ease; }
.type-card:hover { transform: translateY(-3px); box-shadow: 4px 4px 0 rgba(0,0,0,0.12); }
.tc-emoji { font-size: 28px; }
.tc-name { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 20px; }
.tc-cz { font-size: 13px; color: #6b6556; margin-bottom: 6px; }
.tc-go { font-weight: 700; margin-top: 8px; }
.steps li { margin: 8px 0; }
.crit-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.crit { border-left: 4px solid ${BLEU}; padding: 6px 12px; display: flex; flex-direction: column; }
.crit b { font-family: 'Playfair Display', serif; font-size: 18px; }
.type-switch { display: flex; gap: 8px; flex-wrap: wrap; }
.type-btn { padding: 10px 16px; min-height: 44px; border: 2px solid; cursor: pointer; font-family: Montserrat, sans-serif; font-weight: 700; font-size: 15px; transition: all 0.45s ease; }
.meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
.blocks { display: flex; flex-direction: column; gap: 12px; }
.block { display: flex; gap: 16px; align-items: flex-start; }
.block-n { min-width: 40px; height: 40px; color: #fff; font-family: 'Playfair Display', serif; font-weight: 800; font-size: 20px; display: flex; align-items: center; justify-content: center; }
.block-title { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 20px; }
.ex { margin-top: 6px; font-style: italic; color: #4a4a55; border-left: 3px solid #ddd4c2; padding-left: 10px; }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.do-card { border-color: #1f7a45; }
.dont-card { border-color: ${ROUGE}; }
.coll { background: #fff; border: 1px solid #ddd4c2; border-left: 6px solid; }
.coll-head { width: 100%; display: flex; align-items: center; gap: 10px; padding: 14px 16px; min-height: 48px; background: none; border: none; cursor: pointer; text-align: left; font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 700; color: ${INK}; }
.coll-title { flex: 1; }
.coll-arrow { transition: transform 0.45s ease; font-size: 18px; }
.coll-body { padding: 0 18px; }
.coll-body.open { padding: 0 18px 16px; animation: fadeUp 0.45s ease both; }
.badge { color: #fff; font-size: 12px; padding: 2px 8px; font-family: Montserrat, sans-serif; }
.tbl-wrap { overflow-x: auto; }
.tbl { width: 100%; border-collapse: collapse; font-size: 15px; }
.tbl th, .tbl td { border: 1px solid #ddd4c2; padding: 8px 10px; text-align: left; vertical-align: top; }
.tbl th { font-family: 'Playfair Display', serif; font-size: 16px; background: #fbf7f0; }
.tbl td:first-child { font-weight: 700; white-space: nowrap; }
.cheat { min-width: 640px; }
.search { width: 100%; padding: 12px 14px; min-height: 48px; border: 2px solid ${INK}; font-family: Montserrat, sans-serif; font-size: 16px; background: #fff; }
.phrase-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
.phr li { font-style: italic; }
.letter { font-size: 16.5px; }
.letter-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; border-bottom: 1px solid #ddd4c2; padding-bottom: 10px; margin-bottom: 12px; }
.wc { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 800; }
.toggle { display: flex; align-items: center; gap: 8px; font-size: 14px; cursor: pointer; min-height: 44px; }
.toggle input { width: 20px; height: 20px; }
.l-title { font-size: 24px; }
.l-head { font-size: 18px; margin: 16px 0 0; }
.l-par p { margin: 6px 0; }
.hl { padding: 0 2px; transition: all 0.45s ease; }
.note { font-size: 13px; font-weight: 700; letter-spacing: 0.02em; margin-bottom: 8px; }
.seg { cursor: pointer; padding: 1px 0; transition: all 0.45s ease; }
.analysis { font-size: 19px; line-height: 1.9; }
.ta { width: 100%; padding: 12px; border: 1px solid #cfc8b8; font-family: Montserrat, sans-serif; font-size: 16px; line-height: 1.6; resize: vertical; background: #fffdf9; margin-top: 10px; }
.ta.small { min-height: 70px; }
.answer { margin-top: 12px; padding: 12px 14px; border: 2px solid #1f9d55; background: #eef8f1; }
.answer.plan { padding-left: 34px; }
.subtabs { display: flex; gap: 8px; flex-wrap: wrap; }
.subtab { padding: 10px 16px; min-height: 44px; border: 1px solid ${INK}; background: #fff; cursor: pointer; font-family: Montserrat, sans-serif; font-weight: 600; font-size: 15px; transition: all 0.45s ease; }
.subtab.on { background: ${INK}; color: #fff; }
.progress { height: 6px; background: #eee7d8; margin-bottom: 8px; }
.progress-in { height: 100%; background: ${BLEU}; transition: width 0.8s ease; }
.task-list { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
.task-pill { padding: 8px 14px; min-height: 44px; border: 2px solid; cursor: pointer; font-family: Montserrat, sans-serif; font-weight: 700; transition: all 0.45s ease; }
.writer { display: grid; grid-template-columns: 2fr 1fr; gap: 18px; margin-top: 18px; }
.gauge-top { display: flex; justify-content: space-between; align-items: baseline; }
.gauge-top b { font-family: 'Playfair Display', serif; font-size: 28px; transition: color 0.45s ease; }
.gauge { position: relative; height: 12px; background: #eee7d8; }
.gauge-zone { position: absolute; left: 73.33%; width: 13.33%; top: 0; bottom: 0; background: rgba(31,157,85,0.25); }
.gauge-in { position: absolute; left: 0; top: 4px; height: 4px; transition: width 0.8s ease, background 0.45s ease; }
.gauge-scale { position: relative; height: 18px; font-size: 12px; color: #6b6556; }
.gauge-scale span { position: absolute; transform: translateX(-50%); }
.gauge-scale span:nth-child(1) { left: 0; transform: none; }
.gauge-scale span:nth-child(2) { left: 73.33%; }
.gauge-scale span:nth-child(3) { left: 86.67%; }
.gauge-scale span:nth-child(4) { right: 0; transform: none; }
.check { display: flex; gap: 10px; align-items: center; min-height: 40px; cursor: pointer; font-size: 15px; }
.check input { width: 20px; height: 20px; flex-shrink: 0; }
.flip-wrap { perspective: 1200px; max-width: 620px; width: 100%; margin: 0 auto; height: 260px; cursor: pointer; }
.flip { position: relative; width: 100%; height: 100%; transition: transform 0.45s ease; transform-style: preserve-3d; }
.flip.flipped { transform: rotateY(180deg); }
.face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; text-align: center; border: 3px double; }
.front { background: #fff; }
.back { transform: rotateY(180deg); color: #fff; border-color: #fff; }
.face-text { font-family: 'Playfair Display', serif; font-size: 24px; font-weight: 700; line-height: 1.35; margin: 10px 0; }
.counter { font-weight: 700; min-width: 70px; text-align: center; margin-top: 10px; }
.dots { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; }
.cdot { width: 14px; height: 14px; border-radius: 50%; cursor: pointer; transition: background 0.45s ease; }
.mono-list div { padding: 6px 0; border-bottom: 1px dotted #ddd4c2; font-size: 15px; }
@media (max-width: 760px) {
  .facts, .crit-grid, .meta-grid { grid-template-columns: 1fr 1fr; }
  .type-cards, .two-col, .writer { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .tabs { justify-content: flex-start; }
  .facts { grid-template-columns: 1fr 1fr; }
  .crit-grid, .meta-grid { grid-template-columns: 1fr; }
  .card { padding: 16px; }
  .face-text { font-size: 20px; }
  .header { padding-top: 22px; }
}
`;
