// Valida as grades de jogos de todos os formatos suportados.
// Uso: node tests/schedule.test.js
const assert = require('assert');
const { analyze, pairStats, mk, key } = require('./analyze.js');
const E = global.window.RoundRobinEngine;
let fails = 0;
const check = (name, fn) => { try { fn(); console.log('ok  ', name); } catch (e) { fails++; console.log('FAIL', name, '-', e.message); } };

for (let n = 5; n <= 12; n++) {
  check(`Individual Super ${n}`, () => {
    const pl = mk(n), ids = pl.map(p => p.id);
    const res = analyze(E.generateTournamentMatches(pl, 'individual'), ids, '');
    assert.deepStrictEqual(res.issues, [], 'atleta repetido/ausente na rodada');
    const part = pairStats(res.partner, ids), opp = pairStats(res.opp, ids);
    assert.ok(!Object.keys(part).some(v => +v > 1), 'dupla repetida: ' + JSON.stringify(part));
    if ([5, 8, 9, 12].includes(n)) assert.ok(!part[0], 'nem todos fizeram dupla entre si');
    assert.ok(!opp[0], 'há atletas que nunca se enfrentam');
    assert.ok(!Object.keys(opp).some(v => +v > 2), 'confronto repetido demais: ' + JSON.stringify(opp));
    const g = Object.values(res.games); assert.ok(Math.max(...g) - Math.min(...g) <= 1, 'jogos desbalanceados');
  });
}
for (let n = 5; n <= 12; n++) {
  check(`Duplas fixas Super ${n}`, () => {
    const pl = mk(n, 't'), ids = pl.map(p => p.id);
    const res = analyze(E.generateTournamentMatches(pl, 'duplas'), ids, '');
    assert.deepStrictEqual(res.issues, []);
    assert.deepStrictEqual(pairStats(res.opp, ids), { 1: n * (n - 1) / 2 });
  });
}
check('Super 8 Mistas', () => {
  const men = mk(8, 'm', 'm'), women = mk(8, 'f', 'f');
  const mi = men.map(p => p.id), wi = women.map(p => p.id);
  const res = analyze(E.generateTournamentMatches([...men, ...women], 'mistas'), [...mi, ...wi], '');
  assert.deepStrictEqual(res.issues, []);
  assert.deepStrictEqual(pairStats(res.opp, mi), { 1: 28 }, 'H x H');
  assert.deepStrictEqual(pairStats(res.opp, wi), { 1: 28 }, 'M x M');
  mi.forEach(a => wi.forEach(b => {
    assert.ok((res.partner[key(a, b)] || 0) <= 1, 'dupla mista repetida');
    assert.ok((res.opp[key(a, b)] || 0) <= 2, 'confronto H x M repetido demais');
  }));
});
// Demais formatos Mistas: N Homens + N Mulheres
// Máximo de parcerias mistas repetidas tolerado por tamanho (9, 11 e 12 têm 1 repetição)
const MIXED_MAX_PARTNER_REPEATS = { 9: 1, 11: 1, 12: 1 };
for (const n of [4, 5, 6, 7, 9, 10, 11, 12]) {
  check(`Super ${n} Mistas`, () => {
    const men = mk(n, 'm', 'm'), women = mk(n, 'f', 'f');
    const mi = men.map(p => p.id), wi = women.map(p => p.id);
    const rounds = E.generateTournamentMatches([...men, ...women], 'mistas');
    assert.strictEqual(rounds.length, n % 2 === 0 ? n - 1 : n, 'número de rodadas');
    // Folgas viram "partida de folga" como no app, para o analisador contar todo mundo
    rounds.forEach(r => { if (r.byePlayers.length) r.matches.push({ isByeMatch: true, teamA: r.byePlayers }); });
    const res = analyze(rounds, [...mi, ...wi], '');
    assert.deepStrictEqual(res.issues, [], 'atleta repetido/ausente na rodada');
    assert.deepStrictEqual(pairStats(res.opp, mi), { 1: n * (n - 1) / 2 }, 'H x H');
    assert.deepStrictEqual(pairStats(res.opp, wi), { 1: n * (n - 1) / 2 }, 'M x M');
    let repeats = 0, maxCross = 0;
    mi.forEach(a => wi.forEach(b => {
      repeats += Math.max(0, (res.partner[key(a, b)] || 0) - 1);
      maxCross = Math.max(maxCross, res.opp[key(a, b)] || 0);
    }));
    assert.ok(repeats <= (MIXED_MAX_PARTNER_REPEATS[n] || 0), 'duplas mistas repetidas: ' + repeats);
    assert.ok(maxCross <= 4, 'confronto H x M repetido demais: ' + maxCross);
    const g = Object.values(res.games); assert.ok(Math.max(...g) === Math.min(...g), 'jogos desbalanceados');
    if (n % 2) assert.ok(Object.values(res.byes).every(v => v === 1), 'cada atleta deve folgar exatamente 1x');
  });
}
if (fails) { console.log(`\n${fails} falha(s)`); process.exit(1); }
console.log('\nTodas as grades OK');
