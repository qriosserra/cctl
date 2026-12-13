#!/usr/bin/env node
/*
 * Vérifie le format de data.js et le barème de scoring.js.
 * Usage : node scripts/check.js
 */
'use strict';
const assert = require('assert');
const path = require('path');
const data = require(path.join(__dirname, '..', 'data.js'));
const { scoreQuestion, summarize, scale } = require(path.join(__dirname, '..', 'scoring.js'));

const errors = [];
const infos = [];
const err = (m) => errors.push(m);

const ids = new Set();
let total = 0;
for (const quiz of data.quizzes) {
  if (!quiz.id || !quiz.prefix || !quiz.title) err(`sujet incomplet : ${JSON.stringify(quiz.id)}`);
  if (ids.has(quiz.id)) err(`id de sujet en double : ${quiz.id}`);
  ids.add(quiz.id);

  quiz.questions.forEach((q, i) => {
    const where = `${quiz.id} Q${i + 1}`;
    total++;
    if (!q.text || !q.text.trim()) err(`${where} : énoncé vide`);
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 8) err(`${where} : il faut de 2 à 8 options`);
    if (!Array.isArray(q.answer) || q.answer.length < 1) { err(`${where} : aucune bonne réponse`); return; }
    if (new Set(q.answer).size !== q.answer.length) err(`${where} : bonne réponse en double`);
    q.answer.forEach((a) => {
      if (!Number.isInteger(a) || a < 0 || a >= q.options.length) err(`${where} : indice de réponse hors limites (${a})`);
    });
    if (q.answer.length > 1 && q.multiple !== true) err(`${where} : plusieurs bonnes réponses mais "multiple" n’est pas true`);
    if (q.multiple === true && q.answer.length < 2) infos.push(`${where} : "multiple" avec une seule bonne réponse`);
    q.options.forEach((o, k) => { if (!o || !o.trim()) err(`${where} : option ${k + 1} vide`); });

    const seen = new Map();
    q.options.forEach((o, k) => {
      if (seen.has(o)) {
        const okDup = q.answer.includes(k) || q.answer.includes(seen.get(o));
        if (okDup) err(`${where} : la bonne réponse est dupliquée, c’est ambigu`);
        else infos.push(`${where} : option dupliquée « ${o} »${q.note ? ' (commentée dans le sujet)' : ''}`);
      } else seen.set(o, k);
    });
  });
}

/* Barème */
assert.deepStrictEqual(scoreQuestion([1], [1]), { disc: 0, score: 1, status: 'ok' });
assert.deepStrictEqual(scoreQuestion([1], [0]), { disc: 2, score: 0, status: 'ko' });
assert.deepStrictEqual(scoreQuestion([1], []), { disc: 1, score: 0, status: 'skipped' });
// Sujet Administration Q1 : attendu A,B ; saisi A,B,E → 1 discordance
assert.deepStrictEqual(scoreQuestion([0, 1], [0, 1, 4]), { disc: 1, score: 0.5, status: 'partial' });
// Sujet Administration Q6 : attendu A,B,C,E ; saisi A,B,C → 1 discordance
assert.deepStrictEqual(scoreQuestion([0, 1, 2, 4], [0, 1, 2]), { disc: 1, score: 0.75, status: 'partial' });
assert.strictEqual(scoreQuestion([0, 1], [2, 3]).status, 'ko');
assert.strictEqual(scoreQuestion([0, 1], [1, 0]).status, 'ok');
const s = summarize([{ score: 1, status: 'ok' }, { score: 0.5, status: 'partial' }, { score: 0, status: 'ko' }, { score: 0, status: 'skipped' }]);
assert.strictEqual(s.total, 1.5);
assert.strictEqual(s.pct, 37.5);
assert.deepStrictEqual([s.ok, s.partial, s.ko, s.skipped], [1, 1, 1, 1]);
assert.strictEqual(scale(75.01).letter, 'A');
assert.strictEqual(scale(75).letter, 'B');
assert.strictEqual(scale(50).letter, 'B');
assert.strictEqual(scale(49.9).letter, '–');

if (infos.length) console.log('Infos :\n  - ' + infos.join('\n  - '));
if (errors.length) {
  console.error('\nErreurs :\n  - ' + errors.join('\n  - '));
  process.exit(1);
}
console.log(`\nOK : ${data.quizzes.length} sujets, ${total} questions, barème vérifié.`);
