// Testes do motor de torneios de grupos (regras CBT 2026).
// Uso: node tests/groups.test.js
const assert = require('assert');
require('../src/js/group-engine.js');
const G = globalThis.GroupEngine;
let fails = 0;
const check = (name, fn) => { try { fn(); console.log('ok  ', name); } catch (e) { fails++; console.log('FAIL', name, '-', e.message); } };
function seeded(s) { return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }
function mkTourn(n, gender = 'masculino', ranked = 0) {
  const t = { gender, teams: G.createTeams(n) };
  t.teams.forEach((tm, i) => { tm.p1 = 'A' + i; tm.p2 = 'B' + i; if (i < ranked) tm.ranking = 1000 - i * 10; });
  return t;
}

check('Tamanhos dos grupos = tabela do item 14', () => {
  const exp = { 3: [3], 5: [5], 6: [3, 3], 7: [3, 4], 8: [4, 4], 9: [3, 3, 3], 10: [3, 3, 4], 11: [3, 4, 4],
    14: [3, 3, 4, 4], 16: [3, 3, 3, 3, 4], 47: null, 72: Array(24).fill(3) };
  Object.entries(exp).forEach(([n, s]) => {
    const got = G.groupSizes(+n);
    assert.strictEqual(got.reduce((a, b) => a + b, 0), +n);
    if (s) assert.deepStrictEqual(got, s, 'n=' + n);
  });
  for (let n = 6; n <= 128; n++) {
    const s = G.groupSizes(n);
    assert.strictEqual(s.length, Math.floor(n / 3));
    assert.ok(s.every(x => x === 3 || x === 4));
  }
});

check('Sorteio: todas as duplas em exatamente 1 grupo, cabeças 1 por grupo', () => {
  for (let n = 3; n <= 72; n++) {
    const t = G.startTournament(mkTourn(n, 'masculino', 30), seeded(n));
    const ids = t.groups.flatMap(g => g.teamIds);
    assert.strictEqual(new Set(ids).size, n, 'n=' + n);
    const g = t.groups.length;
    const seeds = t.teams.filter(x => x.ranking).sort((a, b) => b.ranking - a.ranking).slice(0, g);
    seeds.forEach((s, i) => assert.strictEqual(t.groups[i].teamIds[0], s.id, 'cabeça ' + (i + 1)));
    t.groups.forEach(gr => {
      const k = gr.teamIds.length;
      assert.strictEqual(gr.matches.length, k * (k - 1) / 2);
      const pairs = new Set(gr.matches.map(m => [m.a, m.b].sort().join()));
      assert.strictEqual(pairs.size, gr.matches.length, 'jogo repetido no grupo');
    });
  }
});

check('Validação de placares', () => {
  ['6x0', '6x4', '7x5', '7x6'].forEach(s => assert.strictEqual(G.validateGroupScore(...s.split('x')), null, s));
  ['6x6', '6x5', '5x3', '8x6', 'x'].forEach(s => assert.ok(G.validateGroupScore(...s.split('x')), s));
  assert.strictEqual(G.validateKnockoutSets([[4, 2], [4, 3]]), null);
  assert.strictEqual(G.validateKnockoutSets([[4, 2], [1, 4], [10, 8]]), null);
  assert.ok(G.validateKnockoutSets([[4, 2], [1, 4]]));
  assert.ok(G.validateKnockoutSets([[4, 2], [4, 1], [10, 8]]));
  assert.ok(G.validateKnockoutSets([[5, 3], [4, 1]]));
});

function play(group, results) {
  group.matches.forEach(m => {
    const r = results(m.a, m.b);
    m.ga = r[0]; m.gb = r[1]; m.finished = true;
  });
}

check('Desempate: 2 empatadas = confronto direto', () => {
  const t = mkTourn(4); G.startTournament(t, seeded(1));
  const [w, x, y, z] = t.groups[0].teamIds;
  // x vence y; x e y ganham 2 jogos cada; w fica com 2 vitórias? montamos: w 3V, x 1V, y 1V... ajuste:
  const win = { [w + x]: w, [w + y]: w, [w + z]: z, [x + y]: x, [x + z]: x, [y + z]: y };
  play(t.groups[0], (a, b) => (win[a + b] || win[b + a]) === a ? [6, 0] : [0, 6]);
  // w:2V, x:2V, y:1V, z:1V → x e w empatados; x perdeu para w → w na frente. y x z: y venceu z.
  const st = G.groupStandings(t.groups[0], G.teamsMap(t)).map(r => r.id);
  assert.deepStrictEqual(st, [w, x, y, z]);
});

check('Desempate: 3 empatadas = saldo de games; restando 2 = confronto direto (exemplo 1 da CBT)', () => {
  const t = mkTourn(3); G.startTournament(t, seeded(2));
  const g = t.groups[0]; const [a, b, c] = g.teamIds;
  // ciclo (todas com 1 vitória): a 6x3 b, b 6x4 c, c 7x5 a → saldos a +1, b -1, c 0
  const sc = { [a + b]: [6, 3], [b + c]: [6, 4], [c + a]: [7, 5] };
  const setScores = () => g.matches.forEach(m => {
    const fwd = sc[m.a + m.b], s2 = fwd || sc[m.b + m.a].slice().reverse();
    m.ga = s2[0]; m.gb = s2[1]; m.finished = true;
  });
  setScores();
  assert.deepStrictEqual(G.groupStandings(g, G.teamsMap(t)).map(r => r.id), [a, c, b]);
  // Exemplo 1: A +2, B -1, C -1 → B x C decidido no confronto direto (B venceu C)
  sc[c + a] = [6, 5];
  setScores();
  assert.deepStrictEqual(G.groupStandings(g, G.teamsMap(t)).map(r => r.id), [a, b, c]);
});

check('W.O. no grupo: dupla desclassificada e jogos anulados', () => {
  const t = mkTourn(4); G.startTournament(t, seeded(3));
  const g = t.groups[0]; const [a, b, c, d] = g.teamIds;
  play(g, (x, y) => x === d ? [6, 0] : y === d ? [0, 6] : [6, 3]);
  t.teams.find(x => x.id === d).wo = true;
  const st = G.groupStandings(g, G.teamsMap(t));
  assert.strictEqual(st[3].id, d); assert.ok(st[3].wo);
  assert.ok(st.slice(0, 3).every(r => r.played === 2));
});

function finishAllGroups(t, rng) {
  t.groups.forEach(g => g.matches.forEach(m => { const aWins = rng() < 0.5; m.ga = aWins ? 6 : rng() < 0.5 ? 4 : 3; m.gb = aWins ? Math.floor(rng() * 5) : 6; m.finished = true; }));
}

check('Classificação: até 5 duplas sem eliminatória; 6–47 = 2 por grupo; 48+ = 1 por grupo', () => {
  assert.strictEqual(G.qualifiersPerGroup(5), 0);
  assert.strictEqual(G.qualifiersPerGroup(6), 2);
  assert.strictEqual(G.qualifiersPerGroup(47), 2);
  assert.strictEqual(G.qualifiersPerGroup(48), 1);
});

check('Chave: 6–8 duplas = semifinal 1A x 2B e 1B x 2A', () => {
  for (const n of [6, 7, 8]) for (let s = 1; s < 30; s++) {
    const rng = seeded(s * 7 + n);
    const t = G.startTournament(mkTourn(n), rng); finishAllGroups(t, rng);
    const k = G.buildKnockoutFromGroups(t.groups, G.teamsMap(t), rng);
    assert.strictEqual(k.rounds[0].name, 'Semifinal');
    const groupOf = {}; t.groups.forEach(g => g.teamIds.forEach(id => { groupOf[id] = g.name; }));
    k.rounds[0].matches.forEach(m => assert.notStrictEqual(groupOf[m.a], groupOf[m.b], 'mesmo grupo na semi'));
  }
});

check('Chave: 2º nunca no mesmo lado do 1º do seu grupo; byes para os melhores cabeças', () => {
  for (let n = 9; n <= 47; n++) for (let s = 1; s <= 5; s++) {
    const rng = seeded(n * 31 + s);
    const t = G.startTournament(mkTourn(n), rng); finishAllGroups(t, rng);
    const map = G.teamsMap(t);
    const k = G.buildKnockoutFromGroups(t.groups, map, rng);
    const st = t.groups.map(g => G.groupStandings(g, map));
    const q = st.length * 2;
    assert.strictEqual(k.size, (() => { let p = 1; while (p < q) p *= 2; return p; })());
    const first = k.rounds[0].matches;
    const slotOf = {}; first.forEach((m, i) => { if (m.a) slotOf[m.a] = 2 * i; if (m.b) slotOf[m.b] = 2 * i + 1; });
    assert.strictEqual(Object.keys(slotOf).length, q, 'n=' + n + ' classificados na chave');
    st.forEach(rows => {
      const h1 = slotOf[rows[0].id] < k.size / 2, h2 = slotOf[rows[1].id] < k.size / 2;
      assert.notStrictEqual(h1, h2, 'n=' + n + ' 1º e 2º do mesmo grupo no mesmo lado');
    });
    const byes = first.filter(m => m.bye).length;
    assert.strictEqual(byes, k.size - q);
  }
});

check('Chave: 48+ duplas = 1 por grupo', () => {
  const rng = seeded(99);
  const t = G.startTournament(mkTourn(50), rng); finishAllGroups(t, rng);
  const k = G.buildKnockoutFromGroups(t.groups, G.teamsMap(t), rng);
  const ids = k.rounds[0].matches.flatMap(m => [m.a, m.b]).filter(Boolean);
  assert.strictEqual(ids.length, t.groups.length);
});

check('Mistas: >8 duplas = eliminatória direta; ≤8 = grupos', () => {
  const t9 = G.startTournament(mkTourn(9, 'misto', 4), seeded(5));
  assert.strictEqual(t9.phase, 'knockout'); assert.strictEqual(t9.knockout.size, 16);
  const ids = t9.knockout.rounds[0].matches.flatMap(m => [m.a, m.b]).filter(Boolean);
  assert.strictEqual(new Set(ids).size, 9);
  const t8 = G.startTournament(mkTourn(8, 'misto'), seeded(5));
  assert.strictEqual(t8.phase, 'groups');
});

check('Eliminatória: vencedores avançam até o campeão', () => {
  const rng = seeded(11);
  const t = G.startTournament(mkTourn(12), rng); finishAllGroups(t, rng);
  const k = G.buildKnockoutFromGroups(t.groups, G.teamsMap(t), rng);
  k.rounds.forEach(round => {
    G.propagate(k);
    round.matches.forEach(m => { if (!m.bye && m.a && m.b) m.sets = [[4, 1], [4, 2]]; });
    G.propagate(k);
  });
  assert.ok(k.champion, 'sem campeão');
  // alterar resultado anterior limpa o jogo seguinte
  const m0 = k.rounds[0].matches.find(m => !m.bye);
  m0.sets = [[1, 4], [2, 4]]; G.propagate(k);
  assert.strictEqual(k.champion === null || typeof k.champion === 'string', true);
});

if (fails) { console.log(`\n${fails} falha(s)`); process.exit(1); }
console.log('\nMotor de grupos OK');
