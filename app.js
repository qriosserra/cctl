/* Entraînement QCM : écrans, état et stockage local. Aucune dépendance. */
(function () {
  'use strict';

  const LETTERS = 'ABCDEFGH';
  const STATUS_LABEL = { ok: 'Juste', partial: 'Partielle', ko: 'Fausse', skipped: 'Sans réponse' };
  const MODE_LABEL = { training: 'Entraînement', exam: 'Examen' };

  const { quizzes } = window.QCM_DATA;
  const { scoreQuestion, summarize, scale } = window.Scoring;

  const app = document.getElementById('app');
  const live = document.getElementById('live');

  /* ---------- Données ---------- */
  const ALL = [];
  quizzes.forEach((z) => {
    z.questions.forEach((q, i) => {
      ALL.push({
        id: z.prefix + '-' + (i + 1),
        quizId: z.id,
        quizTitle: z.title,
        num: i + 1,
        text: q.text,
        options: q.options,
        answer: q.answer,
        multiple: q.multiple === true || q.answer.length > 1,
        note: q.note || ''
      });
    });
  });

  const SUBJECTS = quizzes
    .map((z) => ({ id: z.id, title: z.title, source: z.source }))
    .concat([{ id: 'tout', title: 'Les deux sujets mélangés', source: 'Tous les sujets réunis' }]);
  const subjectTitle = (id) => SUBJECTS.find((s) => s.id === id).title;
  const poolFor = (id) => (id === 'tout' ? ALL : ALL.filter((q) => q.quizId === id));

  /* ---------- Utilitaires ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 2 });
  const plural = (n, word) => n + ' ' + word + (n > 1 ? 's' : '');
  const pad2 = (n) => String(n).padStart(2, '0');

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ---------- Stockage local (facultatif) ---------- */
  const KEY = 'cctl-qcm:v1';

  function loadStore() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && d.v === 1) return { v: 1, stats: d.stats || {}, history: d.history || {}, config: d.config || {} };
    } catch (e) { /* stockage indisponible : l’app fonctionne sans */ }
    return { v: 1, stats: {}, history: {}, config: {} };
  }
  function saveStore() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignoré */ }
  }

  const store = loadStore();

  function record(qid, status) {
    const st = store.stats[qid] || (store.stats[qid] = { n: 0, ok: 0, last: null });
    st.n++;
    if (status === 'ok') st.ok++;
    st.last = status;
  }
  const isToReview = (q) => {
    const st = store.stats[q.id];
    return !!st && st.last !== 'ok';
  };

  /* ---------- État ---------- */
  const state = {
    screen: 'home',
    config: Object.assign({ quiz: 'securite', mode: 'training', count: 'all', shuffleQ: true, shuffleA: true }, store.config),
    session: null,
    confirmQuit: false,
    confirmFinish: false,
    confirmReset: false,
    onlyErrors: true
  };
  if (!SUBJECTS.some((s) => s.id === state.config.quiz)) state.config.quiz = SUBJECTS[0].id;

  /* ---------- Sessions ---------- */
  function selectQuestions(c) {
    let pool = poolFor(c.quiz);
    if (c.count === 'errors') pool = pool.filter(isToReview);
    if (c.shuffleQ || typeof c.count === 'number') pool = shuffle(pool);
    if (typeof c.count === 'number') pool = pool.slice(0, c.count);
    if (!c.shuffleQ) pool = pool.slice().sort((a, b) => ALL.indexOf(a) - ALL.indexOf(b));
    return pool;
  }

  function startSession(questions, meta, shuffleAnswers) {
    const scope = meta.count === 'errors' ? ' · mes erreurs' : typeof meta.count === 'number' ? ' · ' + meta.count + ' au hasard' : '';
    state.session = {
      mode: meta.mode,
      quiz: meta.quiz,
      count: meta.count,
      full: meta.count === 'all',
      label: subjectTitle(meta.quiz) + scope,
      shuffleA: shuffleAnswers,
      shuffleQ: meta.shuffleQ,
      i: 0,
      summary: null,
      items: questions.map((q) => {
        const order = q.options.map((_, k) => k);
        return { q, order: shuffleAnswers ? shuffle(order) : order, selected: [], validated: false, result: null };
      })
    };
    state.onlyErrors = true;
    go('quiz');
  }

  const currentItem = () => state.session.items[state.session.i];
  const letterOf = (it, oi) => LETTERS[it.order.indexOf(oi)];
  const expectedLetters = (it) => it.q.answer.map((oi) => letterOf(it, oi)).sort().join(', ');

  function validate() {
    const it = currentItem();
    if (it.validated || !it.selected.length) return;
    it.result = scoreQuestion(it.q.answer, it.selected);
    it.validated = true;
    record(it.q.id, it.result.status);
    saveStore();
    announce(verdictTitle(it));
    render();
    focusEl('primary');
  }

  function next() {
    const s = state.session;
    if (s.i >= s.items.length - 1) return;
    s.i++;
    state.confirmQuit = state.confirmFinish = false;
    render();
    focusEl('q-title');
    window.scrollTo(0, 0);
  }

  function prev() {
    const s = state.session;
    if (s.i === 0) return;
    s.i--;
    state.confirmQuit = state.confirmFinish = false;
    render();
    focusEl('q-title');
    window.scrollTo(0, 0);
  }

  function finishSession() {
    const s = state.session;
    s.items.forEach((it) => {
      if (!it.result) {
        it.result = scoreQuestion(it.q.answer, it.selected);
        record(it.q.id, it.result.status);
      }
      it.validated = true;
    });
    s.summary = summarize(s.items.map((it) => it.result));
    if (s.full) {
      const h = store.history[s.quiz] || (store.history[s.quiz] = []);
      h.push({ t: Date.now(), pct: s.summary.pct, mode: s.mode });
      if (h.length > 50) h.splice(0, h.length - 50);
    }
    saveStore();
    go('results');
  }

  function go(screen) {
    state.screen = screen;
    state.confirmQuit = state.confirmFinish = state.confirmReset = false;
    render();
    focusEl(screen === 'quiz' ? 'q-title' : screen === 'results' ? 'results-title' : 'home-title');
    window.scrollTo(0, 0);
  }

  /* ---------- Rendu ---------- */
  function render() {
    const active = document.activeElement;
    const fid = active && active.id && app.contains(active) ? active.id : null;
    app.innerHTML = state.screen === 'home' ? homeHtml() : state.screen === 'quiz' ? quizHtml() : resultsHtml();
    if (fid) focusEl(fid);
  }

  function focusEl(id) {
    const el = document.getElementById(id);
    if (el && !el.disabled) el.focus({ preventScroll: true });
  }

  function announce(msg) {
    live.textContent = '';
    setTimeout(() => { live.textContent = msg; }, 40);
  }

  /* --- Accueil --- */
  function sessionSize(c, pool, nErr) {
    return c.count === 'all' ? pool.length : c.count === 'errors' ? nErr : Math.min(c.count, pool.length);
  }

  function subjectHtml(s) {
    const pool = poolFor(s.id);
    const mastered = pool.filter((q) => (store.stats[q.id] || {}).last === 'ok').length;
    const review = pool.filter(isToReview).length;
    const multi = pool.filter((q) => q.multiple).length;
    const hist = store.history[s.id] || [];
    const last = hist.length ? hist[hist.length - 1].pct : null;
    const best = hist.length ? Math.max.apply(null, hist.map((h) => h.pct)) : null;
    const sel = state.config.quiz === s.id;
    const id = 'cfg-quiz-' + s.id;

    const meta = pool.length + ' questions' + (multi ? ' · dont ' + multi + ' à réponses multiples' : ' · réponse unique');
    const progress = mastered + ' / ' + pool.length + ' maîtrisées' + (review ? ' · ' + review + ' à revoir' : '');
    const scores = last === null ? 'Aucun passage complet' : 'Dernier passage ' + Math.round(last) + ' % · meilleur ' + Math.round(best) + ' %';

    return '<label class="subject' + (sel ? ' is-sel' : '') + '" for="' + id + '">' +
      '<input type="radio" id="' + id + '" name="quiz" value="' + esc(s.id) + '" data-cfg="quiz"' + (sel ? ' checked' : '') + '>' +
      '<span class="subject-mark" aria-hidden="true"></span>' +
      '<span class="subject-title">' + esc(s.title) + '</span>' +
      '<span class="subject-meta">' + esc(meta) + '</span>' +
      '<span class="subject-stats"><span class="mastery" aria-hidden="true"><span style="width:' + Math.round((mastered / pool.length) * 100) + '%"></span></span>' +
      '<span>' + esc(progress) + '</span><span>' + esc(scores) + '</span></span>' +
      '</label>';
  }

  function segHtml(name, value, label, desc, checked, disabled) {
    const id = 'cfg-' + name + '-' + value;
    return '<label class="' + (checked ? 'is-sel' : '') + (disabled ? ' is-off' : '') + '" for="' + id + '">' +
      '<input type="radio" id="' + id + '" name="' + name + '" value="' + value + '" data-cfg="' + name + '"' + (checked ? ' checked' : '') + (disabled ? ' disabled' : '') + '>' +
      '<span class="seg-name">' + esc(label) + '</span>' + (desc ? '<span class="seg-desc">' + esc(desc) + '</span>' : '') + '</label>';
  }

  function toggleHtml(key, label) {
    const id = 'cfg-' + key;
    return '<label class="toggle" for="' + id + '"><input type="checkbox" id="' + id + '" data-cfg="' + key + '"' + (state.config[key] ? ' checked' : '') + '>' + esc(label) + '</label>';
  }

  function homeHtml() {
    const c = state.config;
    const pool = poolFor(c.quiz);
    const nErr = pool.filter(isToReview).length;
    if (c.count === 'errors' && nErr === 0) c.count = 'all';
    if (typeof c.count === 'number' && c.count >= pool.length) c.count = 'all';
    const n = sessionSize(c, pool, nErr);

    const counts = [['all', 'Toutes (' + pool.length + ')', false]];
    if (pool.length > 10) counts.push([10, '10 au hasard', false]);
    if (pool.length > 20) counts.push([20, '20 au hasard', false]);
    counts.push(['errors', 'Mes erreurs (' + nErr + ')', nErr === 0]);

    const total = ALL.length;
    return '<header class="masthead">' +
      '<p class="eyebrow">CCTL 2025 · FISA INFO</p>' +
      '<h1 class="hero" id="home-title" tabindex="-1">Entraînement QCM</h1>' +
      '<p class="lead">' + total + ' questions tirées des deux sujets corrigés. Choisis un sujet et un mode, puis lance-toi. Tes résultats restent dans ce navigateur.</p>' +
      '</header>' +

      '<fieldset class="step"><legend><span class="step-title"><span class="step-no">01</span><span class="step-name">Sujet</span></span></legend>' +
      '<div class="subjects">' + SUBJECTS.map(subjectHtml).join('') + '</div></fieldset>' +

      '<fieldset class="step"><legend><span class="step-title"><span class="step-no">02</span><span class="step-name">Mode</span></span></legend>' +
      '<div class="seg wide">' +
      segHtml('mode', 'training', 'Entraînement', 'Correction après chaque question', c.mode === 'training', false) +
      segHtml('mode', 'exam', 'Examen', 'Correction à la fin, retour en arrière possible', c.mode === 'exam', false) +
      '</div></fieldset>' +

      '<fieldset class="step"><legend><span class="step-title"><span class="step-no">03</span><span class="step-name">Questions</span></span></legend>' +
      '<div class="seg">' + counts.map((x) => segHtml('count', x[0], x[1], '', String(c.count) === String(x[0]), x[2])).join('') + '</div></fieldset>' +

      '<fieldset class="step"><legend><span class="step-title"><span class="step-no">04</span><span class="step-name">Mélange</span></span></legend>' +
      '<div class="toggles">' + toggleHtml('shuffleQ', 'Mélanger les questions') + toggleHtml('shuffleA', 'Mélanger les réponses') + '</div></fieldset>' +

      '<div class="start-row"><button class="btn primary" id="start" data-action="start"' + (n === 0 ? ' disabled' : '') + '>Commencer · ' + plural(n, 'question') + '</button></div>' +

      '<div class="footnote">' +
      '<p>Pour les questions à réponses multiples, chaque discordance retire une part de point. Le détail du barème est rappelé avec les résultats.</p>' +
      (state.confirmReset
        ? '<div class="reset-row"><span>Effacer tous tes résultats sur cet appareil ?</span><button class="btn danger" style="min-height:38px" data-action="reset-yes">Oui, effacer</button><button class="btn ghost" data-action="reset-no">Annuler</button></div>'
        : '<button class="link" data-action="reset">Effacer ma progression</button>') +
      '</div>';
  }

  /* --- Options (jeu, correction, relecture) --- */
  function optionsHtml(it, mode, uid) {
    const q = it.q;
    return it.order.map((oi, pos) => {
      const isExp = q.answer.indexOf(oi) !== -1;
      const isSel = it.selected.indexOf(oi) !== -1;
      let cls = 'opt';
      let tag = '';
      if (mode === 'play') {
        if (isSel) cls += ' is-sel';
      } else {
        cls += ' is-locked';
        if (isExp && isSel) { cls += ' is-ok'; tag = '✓ Juste'; }
        else if (isExp) { cls += ' is-missed'; tag = '✓ ' + (q.multiple ? 'Oubliée' : 'Attendue'); }
        else if (isSel) { cls += ' is-bad'; tag = '✗ Erreur'; }
      }
      const inner = '<span class="opt-tile" aria-hidden="true">' + LETTERS[pos] + '</span>' +
        '<span class="opt-text">' + esc(q.options[oi]) + '</span>' +
        (tag ? '<span class="opt-tag">' + tag + '</span>' : '');
      if (mode === 'review') return '<li class="' + cls + '">' + inner + '</li>';
      const id = uid + '-' + pos;
      return '<label class="' + cls + '" for="' + id + '"><input class="opt-input" id="' + id + '" type="' + (q.multiple ? 'checkbox' : 'radio') + '" name="' + uid + '" value="' + oi + '"' +
        (isSel ? ' checked' : '') + (mode === 'reveal' ? ' disabled' : '') + ' data-opt>' + inner + '</label>';
    }).join('');
  }

  function verdictTitle(it) {
    const r = it.result;
    if (r.status === 'ok') return it.q.multiple ? 'Toutes les bonnes réponses' : 'Bonne réponse';
    if (r.status === 'partial') return 'Réponse partielle';
    return 'Réponse fausse';
  }

  function verdictHtml(it) {
    const r = it.result;
    const good = (it.q.answer.length > 1 ? 'Bonnes réponses : ' : 'Bonne réponse : ') + expectedLetters(it) + '.';
    let cls, icon, detail;
    if (r.status === 'ok') { cls = 'ok'; icon = '✓'; detail = ''; }
    else if (r.status === 'partial') { cls = 'partial'; icon = '~'; detail = plural(r.disc, 'discordance') + ', ' + fmt(r.score) + ' point sur 1. ' + good; }
    else { cls = 'ko'; icon = '✗'; detail = good; }
    return '<div class="verdict ' + cls + '"><span class="v-icon" aria-hidden="true">' + icon + '</span>' +
      '<span class="v-title">' + esc(verdictTitle(it)) + '</span>' +
      (detail ? '<span class="v-detail">' + esc(detail) + '</span>' : '<span></span>') + '</div>';
  }

  const noteHtml = (q) => q.note
    ? '<div class="note"><span class="eyebrow">Commentaire de correction</span><p>' + esc(q.note) + '</p></div>'
    : '';

  /* --- Question --- */
  function quizHtml() {
    const s = state.session;
    const it = currentItem();
    const q = it.q;
    const exam = s.mode === 'exam';
    const total = s.items.length;
    const last = s.i === total - 1;
    const reveal = it.validated && !exam;
    const unanswered = s.items.filter((x) => !x.selected.length).length;

    const ticks = s.items.map((x, k) => {
      let c = 'tick';
      if (x.validated && x.result) c += ' is-' + x.result.status;
      else if (exam && x.selected.length) c += ' is-done';
      if (k === s.i) c += ' is-cur';
      return '<span class="' + c + '"></span>';
    }).join('');

    let primary;
    if (exam) {
      primary = last
        ? '<button class="btn primary" id="primary" data-action="finish">Terminer l’examen</button>'
        : '<button class="btn primary" id="primary" data-action="next">Suivante</button>';
    } else if (!it.validated) {
      primary = '<button class="btn primary" id="primary" data-action="validate"' + (it.selected.length ? '' : ' disabled') + '>Valider</button>';
    } else {
      primary = last
        ? '<button class="btn primary" id="primary" data-action="finish">Voir les résultats</button>'
        : '<button class="btn primary" id="primary" data-action="next">Question suivante</button>';
    }
    const back = exam && s.i > 0 ? '<button class="btn" data-action="prev">Précédente</button>' : '';

    return '<div class="topbar"><button class="btn ghost" data-action="quit">← Quitter</button><span class="chip">' + MODE_LABEL[s.mode] + '</span></div>' +
      (state.confirmQuit
        ? '<div class="banner" role="alert"><span>Quitter cette session ? ' + (exam ? 'Tes réponses ne seront pas corrigées.' : 'Les questions déjà corrigées sont comptées.') + '</span><span class="actions"><button class="btn danger" data-action="quit-yes">Quitter</button><button class="btn" data-action="quit-no">Continuer</button></span></div>'
        : '') +
      (state.confirmFinish
        ? '<div class="banner" role="alert"><span>' + plural(unanswered, 'question') + ' sans réponse. Terminer quand même ?</span><span class="actions"><button class="btn primary" data-action="finish-yes">Terminer</button><button class="btn" data-action="finish-no">Revenir</button></span></div>'
        : '') +
      '<div class="ticks" role="progressbar" aria-label="Progression" aria-valuemin="1" aria-valuemax="' + total + '" aria-valuenow="' + (s.i + 1) + '">' + ticks + '</div>' +
      '<section class="sheet' + (q.multiple ? ' is-multi' : '') + '">' +
      '<div class="titleblock">' +
      '<div class="tb-cell tb-grow"><span class="tb-label">Sujet</span><span class="tb-value">' + esc(q.quizTitle) + ' <span class="mono">· n° ' + q.num + '</span></span></div>' +
      '<div class="tb-cell"><span class="tb-label">Question</span><span class="tb-value">' + pad2(s.i + 1) + ' / ' + pad2(total) + '</span></div>' +
      '<div class="tb-cell"><span class="tb-label">Type</span><span class="tb-value">' + (q.multiple ? 'Plusieurs réponses' : 'Réponse unique') + '</span></div>' +
      '</div>' +
      '<div class="sheet-body">' +
      '<h2 class="question" id="q-title" tabindex="-1">' + esc(q.text) + '</h2>' +
      (q.multiple ? '<p class="hint">Coche toutes les bonnes réponses.</p>' : '') +
      '<div class="opts" role="group" aria-labelledby="q-title">' + optionsHtml(it, reveal ? 'reveal' : 'play', 'o' + s.i) + '</div>' +
      (reveal ? verdictHtml(it) + noteHtml(q) : '') +
      '</div>' +
      '<div class="sheet-foot"><span class="muted" style="font-size:var(--fs-sm)">' + (exam ? 'Réponses corrigées à la fin' : '') + '</span><span class="grow">' + back + primary + '</span></div>' +
      '</section>' +
      '<p class="kbd-hint">Touches A–E pour choisir · Entrée pour ' + (exam ? 'continuer' : 'valider puis continuer') + '</p>';
  }

  /* --- Résultats --- */
  function resultsHtml() {
    const s = state.session;
    const sm = s.summary;
    const sc = scale(sm.pct);
    const wrong = s.items.filter((it) => it.result.status !== 'ok');
    const shown = state.onlyErrors && wrong.length ? wrong : s.items;

    const chips = [
      '<span class="pill ok">' + plural(sm.ok, 'juste') + '</span>',
      sm.partial ? '<span class="pill partial">' + plural(sm.partial, 'partielle') + '</span>' : '',
      sm.ko ? '<span class="pill ko">' + plural(sm.ko, 'fausse') + '</span>' : '',
      sm.skipped ? '<span class="pill skipped">' + sm.skipped + ' sans réponse</span>' : ''
    ].join('');

    const rows = shown.map((it) => {
      const q = it.q;
      const r = it.result;
      const exp = q.answer.map((oi) => '<b>' + esc(q.options[oi]) + '</b>').join(' · ');
      return '<li><details class="rv"' + (r.status !== 'ok' && shown.length <= 3 ? ' open' : '') + '><summary>' +
        '<span class="pill ' + r.status + '">' + STATUS_LABEL[r.status] + '</span>' +
        '<span class="rv-main"><span class="rv-num">' + esc(q.quizTitle) + ' · n° ' + q.num + '</span>' +
        '<span class="rv-text">' + esc(q.text) + '</span>' +
        '<span class="rv-exp">Attendu : ' + exp + '</span></span></summary>' +
        '<div class="rv-body"><ul class="opts' + (q.multiple ? ' is-multi' : '') + '">' + optionsHtml(it, 'review') + '</ul>' + noteHtml(q) + '</div>' +
        '</details></li>';
    }).join('');

    return '<div class="topbar"><button class="btn ghost" data-action="home">← Accueil</button><span class="chip">' + MODE_LABEL[s.mode] + '</span></div>' +
      '<section class="sheet"><div class="titleblock">' +
      '<div class="tb-cell tb-grow"><span class="tb-label">Résultat</span><span class="tb-value" id="results-title" tabindex="-1">' + esc(s.label) + '</span></div>' +
      '<div class="tb-cell"><span class="tb-label">Score</span><span class="tb-value big">' + fmt(sm.total) + ' <small>/ ' + sm.max + '</small></span></div>' +
      '<div class="tb-cell"><span class="tb-label">Réussite</span><span class="tb-value big">' + Math.round(sm.pct) + ' <small>%</small></span></div>' +
      '<div class="tb-cell"><span class="tb-label">Échelle</span><span class="tb-value big">' + sc.letter + '</span></div>' +
      '</div>' +
      '<p class="result-line">' + (sc.letter === '–' ? 'Moins de 50 % de réussite : reprends les questions ratées avant de rejouer.' : 'Échelle ' + sc.letter + ' : ' + sc.label + '.') + '</p>' +
      '<div class="chips">' + chips + '</div>' +
      '<div class="result-actions">' +
      (wrong.length ? '<button class="btn primary" data-action="retry-errors">Refaire les ' + wrong.length + ' à revoir</button>' : '') +
      '<button class="btn' + (wrong.length ? '' : ' primary') + '" data-action="replay">Rejouer</button>' +
      '<button class="btn" data-action="home">Changer de sujet</button></div>' +
      '<p class="scoring-note">Barème : 1 point par question. Pour les réponses multiples, chaque discordance (option attendue non cochée ou cochée à tort) retire 1 divisé par le nombre de bonnes réponses.' + '</p>' +
      '</section>' +

      '<div class="review-head"><h2>Correction</h2>' +
      (wrong.length ? '<label class="toggle" for="ui-only-errors"><input type="checkbox" id="ui-only-errors" data-ui="onlyErrors"' + (state.onlyErrors ? ' checked' : '') + '>Seulement les ' + wrong.length + ' à revoir</label>' : '') +
      '</div>' +
      '<ol class="review">' + rows + '</ol>';
  }

  /* ---------- Événements ---------- */
  const actions = {
    start() {
      const c = state.config;
      const qs = selectQuestions(c);
      if (!qs.length) return;
      store.config = { quiz: c.quiz, mode: c.mode, count: c.count, shuffleQ: c.shuffleQ, shuffleA: c.shuffleA };
      saveStore();
      startSession(qs, { mode: c.mode, quiz: c.quiz, count: c.count, shuffleQ: c.shuffleQ }, c.shuffleA);
    },
    validate,
    next,
    prev,
    finish() {
      const s = state.session;
      const unanswered = s.items.filter((x) => !x.selected.length).length;
      if (s.mode === 'exam' && unanswered > 0 && !state.confirmFinish) {
        state.confirmFinish = true;
        render();
        window.scrollTo(0, 0);
        return;
      }
      finishSession();
    },
    'finish-yes': finishSession,
    'finish-no'() { state.confirmFinish = false; render(); focusEl('primary'); },
    quit() { state.confirmQuit = true; render(); },
    'quit-yes'() { go('home'); },
    'quit-no'() { state.confirmQuit = false; render(); focusEl('primary'); },
    home() { go('home'); },
    replay() {
      const s = state.session;
      let count = s.count;
      let qs = selectQuestions({ quiz: s.quiz, count, shuffleQ: s.shuffleQ });
      if (!qs.length) {
        count = 'all';
        qs = selectQuestions({ quiz: s.quiz, count, shuffleQ: s.shuffleQ });
      }
      startSession(qs, { mode: s.mode, quiz: s.quiz, count, shuffleQ: s.shuffleQ }, s.shuffleA);
    },
    'retry-errors'() {
      const s = state.session;
      let qs = s.items.filter((it) => it.result.status !== 'ok').map((it) => it.q);
      if (s.shuffleQ) qs = shuffle(qs);
      startSession(qs, { mode: s.mode, quiz: s.quiz, count: 'errors', shuffleQ: s.shuffleQ }, s.shuffleA);
    },
    reset() { state.confirmReset = true; render(); },
    'reset-no'() { state.confirmReset = false; render(); },
    'reset-yes'() {
      store.stats = {};
      store.history = {};
      saveStore();
      state.confirmReset = false;
      if (state.config.count === 'errors') state.config.count = 'all';
      render();
    }
  };

  app.addEventListener('click', (e) => {
    const t = e.target.closest('[data-action]');
    if (!t || t.disabled) return;
    const fn = actions[t.dataset.action];
    if (fn) fn();
  });

  app.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-opt]')) {
      const it = currentItem();
      const v = Number(t.value);
      if (it.q.multiple) {
        const k = it.selected.indexOf(v);
        if (t.checked && k === -1) it.selected.push(v);
        if (!t.checked && k !== -1) it.selected.splice(k, 1);
      } else {
        it.selected = [v];
      }
      app.querySelectorAll('.opt').forEach((l) => l.classList.toggle('is-sel', l.querySelector('input').checked));
      const p = document.getElementById('primary');
      if (p && state.session.mode === 'training' && !it.validated) p.disabled = it.selected.length === 0;
      if (state.session.mode === 'exam') {
        const ticks = app.querySelectorAll('.tick');
        if (ticks[state.session.i]) ticks[state.session.i].classList.toggle('is-done', it.selected.length > 0);
      }
    } else if (t.matches('[data-cfg]')) {
      const k = t.dataset.cfg;
      if (t.type === 'checkbox') state.config[k] = t.checked;
      else if (k === 'count') state.config.count = t.value === 'all' || t.value === 'errors' ? t.value : Number(t.value);
      else state.config[k] = t.value;
      if (k === 'quiz') state.config.count = 'all';
      render();
    } else if (t.matches('[data-ui]')) {
      state[t.dataset.ui] = t.checked;
      render();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (state.screen !== 'quiz' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') {
      if (e.repeat || (e.target.closest && e.target.closest('button, a, summary'))) return;
      const p = document.getElementById('primary');
      if (p && !p.disabled) { e.preventDefault(); p.click(); }
      return;
    }
    const idx = /^[1-8]$/.test(e.key) ? Number(e.key) - 1 : /^[a-hA-H]$/.test(e.key) ? LETTERS.indexOf(e.key.toUpperCase()) : -1;
    if (idx < 0) return;
    const inputs = app.querySelectorAll('.opt-input');
    const input = inputs[idx];
    if (input && !input.disabled) {
      e.preventDefault();
      input.focus({ preventScroll: true });
      input.click();
    }
  });

  render();
})();
