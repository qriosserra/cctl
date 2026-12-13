/*
 * Barème.
 *
 * Comme sur le sujet, on compte les « discordances » : une option attendue
 * mais non cochée, ou cochée mais non attendue.
 *
 *   points d’une question = max(0, 1 − discordances / nombre de bonnes réponses)
 *
 * Une question à réponse unique vaut donc 1 ou 0. Une question à réponses
 * multiples peut valoir une fraction de point.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Scoring = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  /**
   * @param {number[]} expected indices des bonnes réponses
   * @param {number[]} selected indices cochés
   * @returns {{disc:number, score:number, status:'ok'|'partial'|'ko'|'skipped'}}
   */
  function scoreQuestion(expected, selected) {
    var exp = new Set(expected);
    var sel = new Set(selected);
    var disc = 0;
    exp.forEach(function (i) { if (!sel.has(i)) disc++; });
    sel.forEach(function (i) { if (!exp.has(i)) disc++; });

    var score = Math.max(0, 1 - disc / exp.size);
    var status;
    if (disc === 0) status = 'ok';
    else if (sel.size === 0) status = 'skipped';
    else if (score > 0) status = 'partial';
    else status = 'ko';
    return { disc: disc, score: score, status: status };
  }

  /** @param {{score:number,status:string}[]} results */
  function summarize(results) {
    var out = { total: 0, max: results.length, pct: 0, ok: 0, partial: 0, ko: 0, skipped: 0 };
    results.forEach(function (r) {
      out.total += r.score;
      out[r.status]++;
    });
    out.pct = out.max ? (out.total / out.max) * 100 : 0;
    return out;
  }

  /**
   * Échelle d’évaluation du sujet : A au-dessus de 75 %, B entre 50 et 75 %.
   * Le sujet ne détaille pas ce qui se trouve sous 50 %.
   */
  function scale(pct) {
    if (pct > 75) return { letter: 'A', label: 'plus de 75 % de réussite' };
    if (pct >= 50) return { letter: 'B', label: 'entre 50 et 75 % de réussite' };
    return { letter: '–', label: 'moins de 50 % de réussite' };
  }

  return { scoreQuestion: scoreQuestion, summarize: summarize, scale: scale };
});
