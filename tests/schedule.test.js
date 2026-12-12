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
if (fails) { console.log(`\n${fails} falha(s)`); process.exit(1); }
console.log('\nTodas as grades OK');
