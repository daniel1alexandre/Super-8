// Analisa todas as grades geradas: parcerias, confrontos, folgas e duplicidades.
const path = require('path');
global.window = {};
require(path.join(__dirname, '../src/js/round-robin-engine.js'));
const E = window.RoundRobinEngine;
const mk = (n, pre='p', g) => Array.from({length:n}, (_, i) => ({id: pre+i, name: pre+i, gender: g}));
const key = (a,b) => [a,b].sort().join('|');

function analyze(rounds, ids, label) {
  const partner = {}, opp = {}, games = {}, byes = {};
  ids.forEach(i => { games[i]=0; byes[i]=0; });
  const issues = [];
  rounds.forEach(r => {
    const seen = new Set();
    r.matches.forEach(m => {
      if (m.isByeMatch) { m.teamA.forEach(p => { byes[p.id]++; if (seen.has(p.id)) issues.push(`R${r.round}: ${p.id} em 2 lugares`); seen.add(p.id);}); return; }
      const A = m.teamA.map(p=>p.id), B = m.teamB.map(p=>p.id);
      [...A,...B].forEach(p => { if (p===undefined) issues.push(`R${r.round}: atleta indefinido`); if (seen.has(p)) issues.push(`R${r.round}: ${p} em 2 lugares na rodada`); seen.add(p); games[p]++; });
      if (A.length===2) partner[key(...A)] = (partner[key(...A)]||0)+1;
      if (B.length===2) partner[key(...B)] = (partner[key(...B)]||0)+1;
      A.forEach(a => B.forEach(b => opp[key(a,b)] = (opp[key(a,b)]||0)+1));
    });
    ids.forEach(i => { if (!seen.has(i)) issues.push(`R${r.round}: ${i} ausente`); });
  });
  return { label, partner, opp, games, byes, issues };
}
function pairStats(map, ids) {
  const vals = [];
  for (let i=0;i<ids.length;i++) for (let j=i+1;j<ids.length;j++) vals.push(map[key(ids[i],ids[j])]||0);
  const hist = {}; vals.forEach(v => hist[v]=(hist[v]||0)+1);
  return hist;
}
function report(res, ids, partnerSet = ids) {
  const p = pairStats(res.partner, ids), o = pairStats(res.opp, ids);
  console.log(`\n== ${res.label}`);
  console.log(' parcerias (vezes:qtd pares):', JSON.stringify(p));
  console.log(' confrontos (vezes:qtd pares):', JSON.stringify(o));
  console.log(' jogos por atleta:', JSON.stringify([...new Set(Object.values(res.games))]), ' folgas:', JSON.stringify([...new Set(Object.values(res.byes))]));
  if (res.issues.length) console.log(' PROBLEMAS:', res.issues.slice(0,10));
}
module.exports = { analyze, pairStats, mk, key };
if (require.main === module) {
  for (let n=4; n<=16; n++) {
    const pl = mk(n); const ids = pl.map(p=>p.id);
    report(analyze(E.generateTournamentMatches(pl,'individual'), ids, `Individual ${n}`), ids);
  }
  for (let n=5; n<=12; n++) {
    const pl = mk(n,'t'); const ids = pl.map(p=>p.id);
    const res = analyze(E.generateTournamentMatches(pl,'duplas'), ids, `Duplas fixas ${n}`);
    console.log(`\n== ${res.label}\n confrontos:`, JSON.stringify(pairStats(res.opp, ids)), 'problemas:', res.issues.slice(0,5));
  }
  const men = mk(8,'m','m'), women = mk(8,'f','f');
  const ids = [...men,...women].map(p=>p.id);
  const res = analyze(E.generateTournamentMatches([...men,...women],'mistas'), ids, 'Mistas 8+8');
  const mi = men.map(p=>p.id), wi = women.map(p=>p.id);
  console.log(`\n== Mistas\n H x H:`, JSON.stringify(pairStats(res.opp, mi)), ' M x M:', JSON.stringify(pairStats(res.opp, wi)));
  const hm = {}; mi.forEach(a=>wi.forEach(b=>{const v=res.opp[key(a,b)]||0; hm[v]=(hm[v]||0)+1;}));
  const pm = {}; mi.forEach(a=>wi.forEach(b=>{const v=res.partner[key(a,b)]||0; pm[v]=(pm[v]||0)+1;}));
  console.log(' H x M confrontos:', JSON.stringify(hm), ' parcerias H+M:', JSON.stringify(pm), ' problemas:', res.issues.slice(0,5));
}
