/**
 * SUPER BEACH TENNIS - MOTOR DE TORNEIOS DE GRUPOS (Regulamento CBT Beach Tennis 2026)
 *
 * Regras aplicadas (itens do regulamento):
 *  - 13.2  Fase de grupos: 1 set até 6 games (tie-break a 7 em 6x6).
 *          Fase eliminatória: melhor de 3 short sets (até 4 games), match tie-break a 10 no 3º set.
 *          Mistas com mais de 8 duplas: eliminatória simples; até 8 duplas: grupos.
 *  - 14    Composição: 3 a 5 duplas = todos contra todos; 6+ duplas = grupos de 3,
 *          com grupos de 4 absorvendo o resto (ex.: 7 = 3+4, 8 = 4+4, 10 = 3+3+4).
 *  - 15    Cabeças de chave da eliminatória: 1º colocados ordenados por vitórias, saldo de sets,
 *          saldo de games, ranking (grupos iguais) ou sets average, games average, ranking
 *          (grupos diferentes); sorteio se persistir. 2º colocados sorteados, nunca no mesmo
 *          lado da chave do 1º do seu grupo.
 *  - 16    Desempate no grupo: 2 duplas = confronto direto; 3+ duplas = saldo de sets, saldo de
 *          games, game average, sorteio. Restando 2 empatadas, confronto direto.
 *          Classificação: até 5 duplas = campeã quem vencer mais; 6 a 47 = 2 por grupo;
 *          48+ = 1 por grupo.
 *  - 25    W.O. na fase de grupos: dupla desclassificada e seus jogos anulados.
 */
(function (root) {
  'use strict';

  const GROUP_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const CATEGORIES = [
    { id: 'pro', label: 'Profissional' },
    { id: 'a', label: 'Amadora A' },
    { id: 'b', label: 'Amadora B' },
    { id: 'c', label: 'Amadora C' },
    { id: '40', label: 'Amadora 40+' },
    { id: '50', label: 'Amadora 50+' },
    { id: '60', label: 'Amadora 60+' }
  ];

  const GENDERS = [
    { id: 'masculino', label: 'Masculino', icon: '👨' },
    { id: 'feminino', label: 'Feminino', icon: '👩' },
    { id: 'misto', label: 'Misto', icon: '🔀' }
  ];

  const MIN_TEAMS = 3;
  const MAX_TEAMS = 128;

  /* ─── Aleatoriedade (injetável para testes) ─────────────────────── */
  function shuffle(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ─── Formato da disputa ────────────────────────────────────────── */
  /** Mistas com mais de 8 duplas vão direto para a eliminatória simples (item 13.2). */
  function isDirectKnockout(numTeams, gender) {
    return gender === 'misto' && numTeams > 8;
  }

  /** Tamanhos dos grupos conforme a tabela do item 14. */
  function groupSizes(n) {
    if (n < MIN_TEAMS) return [];
    if (n <= 5) return [n];
    const g = Math.floor(n / 3);
    const fours = n % 3;
    return Array.from({ length: g }, (_, i) => (i >= g - fours ? 4 : 3));
  }

  /** Quantas duplas por grupo avançam (item 16). 0 = sem eliminatória. */
  function qualifiersPerGroup(n) {
    if (n <= 5) return 0;
    if (n >= 48) return 1;
    return 2;
  }

  /* ─── Sorteio dos grupos ────────────────────────────────────────── */
  /**
   * Cabeças de chave (maior ranking) ficam 1 por grupo: o 1º no Grupo A, o 2º no B...
   * As demais duplas são sorteadas nas vagas restantes.
   */
  function drawGroups(teams, rng = Math.random) {
    const sizes = groupSizes(teams.length);
    const g = sizes.length;
    const ranked = teams.filter(t => (+t.ranking || 0) > 0)
      .sort((a, b) => (+b.ranking) - (+a.ranking) || (a.drawKey - b.drawKey));
    const seeds = ranked.slice(0, g);
    const seedIds = new Set(seeds.map(t => t.id));
    const rest = shuffle(teams.filter(t => !seedIds.has(t.id)), rng);

    const groups = sizes.map((size, i) => ({ name: GROUP_LETTERS[i] || String(i + 1), size, teamIds: [] }));
    seeds.forEach((t, i) => groups[i].teamIds.push(t.id));
    let k = 0;
    // Distribui o restante em "potes": cada volta coloca 1 dupla em cada grupo com vaga
    while (k < rest.length) {
      for (const grp of groups) {
        if (k >= rest.length) break;
        if (grp.teamIds.length < grp.size) grp.teamIds.push(rest[k++].id);
      }
    }
    groups.forEach(grp => { grp.matches = groupMatches(grp); delete grp.size; });
    return groups;
  }

  /** Ordem dos jogos dentro do grupo (todos contra todos). */
  const RR_ORDER = {
    2: [[0, 1]],
    3: [[1, 2], [0, 2], [0, 1]],
    4: [[0, 3], [1, 2], [0, 2], [1, 3], [0, 1], [2, 3]],
    5: [[1, 4], [2, 3], [0, 4], [1, 2], [0, 3], [2, 4], [0, 2], [1, 3], [0, 1], [3, 4]]
  };

  function groupMatches(group) {
    const ids = group.teamIds;
    const order = RR_ORDER[ids.length] || [];
    return order.map(([i, j], idx) => ({
      id: 'G' + group.name + '-' + (idx + 1),
      a: ids[i], b: ids[j],
      ga: null, gb: null,
      finished: false
    }));
  }

  /* ─── Classificação do grupo ────────────────────────────────────── */
  function emptyStats(id) {
    return { id, played: 0, wins: 0, losses: 0, setsWon: 0, setsLost: 0, gamesWon: 0, gamesLost: 0, ratioSum: 0 };
  }

  /** Jogos válidos: finalizados e sem dupla desclassificada por W.O. (item 25). */
  function validMatches(group, teamsById) {
    return (group.matches || []).filter(m => m.finished &&
      !(teamsById[m.a] && teamsById[m.a].wo) && !(teamsById[m.b] && teamsById[m.b].wo));
  }

  function computeStats(group, teamsById) {
    const stats = {};
    group.teamIds.forEach(id => { stats[id] = emptyStats(id); });
    validMatches(group, teamsById).forEach(m => {
      const ga = +m.ga || 0, gb = +m.gb || 0;
      const A = stats[m.a], B = stats[m.b];
      if (!A || !B) return;
      A.played++; B.played++;
      A.gamesWon += ga; A.gamesLost += gb;
      B.gamesWon += gb; B.gamesLost += ga;
      const tot = ga + gb;
      if (tot > 0) { A.ratioSum += ga / tot; B.ratioSum += gb / tot; }
      if (ga > gb) { A.wins++; B.losses++; A.setsWon++; B.setsLost++; }
      else if (gb > ga) { B.wins++; A.losses++; B.setsWon++; A.setsLost++; }
    });
    Object.values(stats).forEach(s => {
      s.setDiff = s.setsWon - s.setsLost;
      s.gameDiff = s.gamesWon - s.gamesLost;
      s.gameAvg = s.played ? s.ratioSum / s.played : 0;
      const totalSets = s.setsWon + s.setsLost;
      const totalGames = s.gamesWon + s.gamesLost;
      s.setAvgTotal = totalSets ? s.setsWon / totalSets : 0;
      s.gameAvgTotal = totalGames ? s.gamesWon / totalGames : 0;
    });
    return stats;
  }

  function headToHead(group, teamsById, x, y) {
    const m = validMatches(group, teamsById).find(mm =>
      (mm.a === x && mm.b === y) || (mm.a === y && mm.b === x));
    if (!m || +m.ga === +m.gb) return 0;
    const winner = (+m.ga > +m.gb) ? m.a : m.b;
    return winner === x ? -1 : 1;
  }

  /** Separa uma lista em blocos por valor (maior primeiro). */
  function bucketBy(ids, valueOf) {
    const sorted = ids.slice().sort((a, b) => valueOf(b) - valueOf(a));
    const buckets = [];
    sorted.forEach(id => {
      const last = buckets[buckets.length - 1];
      if (last && Math.abs(valueOf(last[0]) - valueOf(id)) < 1e-9) last.push(id);
      else buckets.push([id]);
    });
    return buckets;
  }

  /** Desempate CBT item 16, aplicado recursivamente. */
  function breakTie(ids, group, teamsById, stats, criteria) {
    if (ids.length <= 1) return ids;
    if (ids.length === 2) {
      const h = headToHead(group, teamsById, ids[0], ids[1]);
      if (h !== 0) return h < 0 ? ids : [ids[1], ids[0]];
    }
    for (let c = 0; c < criteria.length; c++) {
      const buckets = bucketBy(ids, criteria[c]);
      if (buckets.length > 1) {
        return [].concat(...buckets.map(b => breakTie(b, group, teamsById, stats, criteria.slice(c + 1))));
      }
    }
    // Sorteio: chave aleatória fixada no momento do sorteio dos grupos
    return ids.slice().sort((a, b) => (teamsById[a].drawKey || 0) - (teamsById[b].drawKey || 0));
  }

  /**
   * Retorna as linhas da classificação ordenadas, com posição.
   * Duplas desclassificadas por W.O. ficam no fim, marcadas.
   */
  function groupStandings(group, teamsById) {
    const stats = computeStats(group, teamsById);
    const active = group.teamIds.filter(id => !(teamsById[id] && teamsById[id].wo));
    const out = group.teamIds.filter(id => teamsById[id] && teamsById[id].wo);
    const criteria = [id => stats[id].setDiff, id => stats[id].gameDiff, id => stats[id].gameAvg];
    const anyPlayed = active.some(id => stats[id].played > 0);
    const ordered = !anyPlayed ? active : [].concat(...bucketBy(active, id => stats[id].wins)
      .map(b => breakTie(b, group, teamsById, stats, criteria)));
    return [...ordered, ...out].map((id, i) => ({ ...stats[id], position: i + 1, wo: !!(teamsById[id] && teamsById[id].wo) }));
  }

  function isGroupComplete(group, teamsById) {
    return (group.matches || []).every(m => m.finished ||
      (teamsById[m.a] && teamsById[m.a].wo) || (teamsById[m.b] && teamsById[m.b].wo));
  }

  /* ─── Eliminatória ──────────────────────────────────────────────── */
  /** Posições padrão dos cabeças numa chave de tamanho `size` (seed nº -> slot). */
  function seedSlots(size) {
    let order = [1];
    while (order.length < size) {
      const n = order.length * 2;
      order = [].concat(...order.map(s => [s, n + 1 - s]));
    }
    return order; // order[slot] = número do cabeça
  }

  function nextPow2(n) { let p = 1; while (p < n) p *= 2; return p; }

  function roundName(teamsInRound) {
    switch (teamsInRound) {
      case 2: return 'Final';
      case 4: return 'Semifinal';
      case 8: return 'Quartas de Final';
      case 16: return 'Oitavas de Final';
      default: return teamsInRound + 'ª de Final';
    }
  }

  /** Ordena duplas pelos critérios do item 15. */
  function rankForSeeding(rows, teamsById, equalGroups) {
    const key = equalGroups
      ? [r => r.wins, r => r.setDiff, r => r.gameDiff, r => +(teamsById[r.id].ranking || 0)]
      : [r => r.setAvgTotal, r => r.gameAvgTotal, r => +(teamsById[r.id].ranking || 0)];
    return rows.slice().sort((x, y) => {
      for (const k of key) { const d = k(y) - k(x); if (Math.abs(d) > 1e-9) return d; }
      return (teamsById[x.id].drawKey || 0) - (teamsById[y.id].drawKey || 0);
    });
  }

  /**
   * Monta a chave a partir dos grupos encerrados.
   * firsts: 1º colocados já ordenados como cabeças; seconds: 2º colocados com o grupo de origem.
   */
  function buildKnockoutFromGroups(groups, teamsById, rng = Math.random) {
    const n = Object.values(teamsById).length;
    const q = qualifiersPerGroup(n);
    const sizes = groups.map(g => g.teamIds.length);
    const equalGroups = sizes.every(s => s === sizes[0]);
    const standings = groups.map(g => ({ g, rows: groupStandings(g, teamsById).filter(r => !r.wo) }));

    const firsts = rankForSeeding(standings.map(s => s.rows[0]).filter(Boolean), teamsById, equalGroups)
      .map(r => ({ id: r.id, group: standings.find(s => s.rows[0] && s.rows[0].id === r.id).g.name }));
    const seconds = q >= 2
      ? standings.filter(s => s.rows[1]).map(s => ({ id: s.rows[1].id, group: s.g.name }))
      : [];

    return placeInBracket(firsts, seconds, rng);
  }

  /**
   * Coloca cabeças nas posições padrão, byes contra os melhores cabeças e
   * sorteia os demais respeitando o lado oposto ao do 1º do mesmo grupo.
   */
  function placeInBracket(seeds, others, rng) {
    const total = seeds.length + others.length;
    const size = Math.max(2, nextPow2(total));
    const order = seedSlots(size);
    const slots = new Array(size).fill(null);
    const slotOfSeed = {};
    order.forEach((s, slot) => { slotOfSeed[s] = slot; });

    seeds.forEach((t, i) => { slots[slotOfSeed[i + 1]] = t; });
    for (let s = total + 1; s <= size; s++) slots[slotOfSeed[s]] = { bye: true };

    const half = slot => (slot < size / 2 ? 0 : 1);
    const groupHalf = {};
    seeds.forEach((t, i) => { if (t.group) groupHalf[t.group] = half(slotOfSeed[i + 1]); });
    const free = [];
    slots.forEach((v, i) => { if (v === null) free.push(i); });

    let placed = null;
    for (let attempt = 0; attempt < 500 && !placed; attempt++) {
      const pool = shuffle(others, rng);
      const freeLeft = shuffle(free, rng);
      const result = {};
      let ok = true;
      for (const t of pool) {
        const strict = attempt < 400;
        const idx = freeLeft.findIndex(slot => {
          if (strict && t.group && groupHalf[t.group] !== undefined) return half(slot) !== groupHalf[t.group];
          // Fallback: pelo menos não enfrentar o 1º do mesmo grupo na 1ª rodada
          const opp = slots[slot ^ 1];
          return !(opp && opp.group && opp.group === t.group);
        });
        if (idx === -1) { ok = false; break; }
        result[freeLeft[idx]] = t;
        freeLeft.splice(idx, 1);
      }
      if (ok) placed = result;
    }
    if (!placed) { placed = {}; shuffle(others, rng).forEach((t, i) => { placed[free[i]] = t; }); }
    Object.keys(placed).forEach(slot => { slots[+slot] = placed[slot]; });

    return createBracket(slots);
  }

  /** Eliminatória simples direta (mistas com mais de 8 duplas). */
  function buildDirectKnockout(teams, rng = Math.random) {
    const size = nextPow2(teams.length);
    const numSeeds = Math.max(2, size / 4);
    const ranked = teams.filter(t => (+t.ranking || 0) > 0)
      .sort((a, b) => (+b.ranking) - (+a.ranking) || (a.drawKey - b.drawKey));
    const seeds = ranked.slice(0, Math.min(numSeeds, teams.length)).map(t => ({ id: t.id }));
    const seedIds = new Set(seeds.map(s => s.id));
    const others = teams.filter(t => !seedIds.has(t.id)).map(t => ({ id: t.id }));
    return placeInBracket(seeds, others, rng);
  }

  function createBracket(slots) {
    const size = slots.length;
    const rounds = [];
    let teamsInRound = size;
    let r = 0;
    while (teamsInRound >= 2) {
      const matches = [];
      for (let i = 0; i < teamsInRound / 2; i++) {
        matches.push({ id: 'K' + (r + 1) + '-' + (i + 1), a: null, b: null, sets: [], winner: null, bye: false });
      }
      rounds.push({ name: roundName(teamsInRound), matches });
      teamsInRound /= 2; r++;
    }
    rounds[0].matches.forEach((m, i) => {
      const A = slots[2 * i], B = slots[2 * i + 1];
      m.a = A && !A.bye ? A.id : null;
      m.b = B && !B.bye ? B.id : null;
      if ((A && A.bye) || (B && B.bye)) {
        m.bye = true;
        m.winner = m.a || m.b || null;
      }
    });
    const bracket = { size, rounds };
    propagate(bracket);
    return bracket;
  }

  /** Vencedor de uma partida eliminatória (melhor de 3 sets). */
  function knockoutWinner(match) {
    if (match.bye) return match.winner;
    if (match.woWinner) return match.woWinner;
    let sa = 0, sb = 0;
    (match.sets || []).forEach(s => {
      if (!s) return;
      const a = +s[0], b = +s[1];
      if (isNaN(a) || isNaN(b) || a === b) return;
      if (a > b) sa++; else sb++;
    });
    if (sa >= 2) return match.a;
    if (sb >= 2) return match.b;
    return null;
  }

  /** Recalcula vencedores e leva para a rodada seguinte. */
  function propagate(bracket) {
    bracket.rounds.forEach((round, r) => {
      round.matches.forEach((m, i) => {
        if (r > 0) {
          const prev = bracket.rounds[r - 1].matches;
          const newA = prev[2 * i].winner || null;
          const newB = prev[2 * i + 1].winner || null;
          if (m.a !== newA || m.b !== newB) {
            // Participantes mudaram: resultado anterior deixa de valer
            m.a = newA; m.b = newB; m.sets = []; m.woWinner = null;
          }
        }
        m.winner = (m.a && m.b) || m.bye ? knockoutWinner(m) : null;
      });
    });
    const final = bracket.rounds[bracket.rounds.length - 1].matches[0];
    bracket.champion = final.winner || null;
    return bracket;
  }

  /* ─── Validação de placares ─────────────────────────────────────── */
  /** Set da fase de grupos: até 6 games, tie-break em 6x6 (7x6). */
  function validateGroupScore(ga, gb) {
    const a = +ga, b = +gb;
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0) return 'Informe os games das duas duplas.';
    if (a === b) return 'Não existe empate: o set termina com vencedor (6x6 vai para tie-break, 7x6).';
    const w = Math.max(a, b), l = Math.min(a, b);
    if (w === 6 && l <= 4) return null;
    if (w === 7 && (l === 5 || l === 6)) return null;
    return 'Placar inválido para set até 6 games (ex.: 6x3, 6x4, 7x5, 7x6).';
  }

  /** Short set até 4 games (3x3 = tie-break → 4x3). 3º set = match tie-break até 10. */
  function validateKnockoutSets(sets) {
    const played = (sets || []).filter(s => s && s[0] !== '' && s[1] !== '' && s[0] != null && s[1] != null);
    if (played.length < 2) return 'Informe pelo menos 2 sets.';
    let sa = 0, sb = 0;
    for (let i = 0; i < played.length; i++) {
      const a = +played[i][0], b = +played[i][1];
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a === b) return 'Set ' + (i + 1) + ': placar inválido.';
      if (sa === 2 || sb === 2) return 'A partida já estava decidida antes do set ' + (i + 1) + '.';
      if (i < 2) {
        const w = Math.max(a, b), l = Math.min(a, b);
        if (!(w === 4 && l <= 3)) {
          return 'Set ' + (i + 1) + ': short set vai até 4 games (ex.: 4x2, 4x3).';
        }
      } else {
        const w = Math.max(a, b), l = Math.min(a, b);
        if (w < 10 || (w - l < 2) || (w > 10 && w - l !== 2)) return 'Match tie-break: até 10 pontos com 2 de diferença (ex.: 10x7, 12x10).';
      }
      if (a > b) sa++; else sb++;
    }
    if (sa < 2 && sb < 2) return 'Falta o 3º set (match tie-break).';
    return null;
  }

  /* ─── Criação do torneio ────────────────────────────────────────── */
  function createTeams(numTeams) {
    return Array.from({ length: numTeams }, (_, i) => ({
      id: 'd' + (i + 1), p1: '', p2: '', ranking: '', drawKey: 0, wo: false
    }));
  }

  function teamName(team) {
    if (!team) return 'A definir';
    const p1 = (team.p1 || '').trim(), p2 = (team.p2 || '').trim();
    if (p1 && p2) return p1 + ' / ' + p2;
    return p1 || p2 || ('Dupla ' + team.id.replace(/\D/g, ''));
  }

  /** Sorteia (grupos ou chave direta) e devolve o torneio atualizado. */
  function startTournament(t, rng = Math.random) {
    t.teams.forEach(team => { team.drawKey = rng(); team.wo = false; });
    t.knockout = null;
    if (isDirectKnockout(t.teams.length, t.gender)) {
      t.groups = [];
      t.knockout = buildDirectKnockout(t.teams, rng);
      t.phase = 'knockout';
    } else {
      t.groups = drawGroups(t.teams, rng);
      t.phase = 'groups';
    }
    return t;
  }

  function teamsMap(t) {
    const map = {};
    (t.teams || []).forEach(team => { map[team.id] = team; });
    return map;
  }

  function allGroupsComplete(t) {
    const map = teamsMap(t);
    return (t.groups || []).length > 0 && t.groups.every(g => isGroupComplete(g, map));
  }

  root.GroupEngine = {
    CATEGORIES, GENDERS, MIN_TEAMS, MAX_TEAMS,
    groupSizes, qualifiersPerGroup, isDirectKnockout,
    drawGroups, groupMatches, groupStandings, isGroupComplete, allGroupsComplete,
    buildKnockoutFromGroups, buildDirectKnockout, propagate, knockoutWinner, seedSlots,
    validateGroupScore, validateKnockoutSets,
    createTeams, teamName, startTournament, teamsMap
  };
})(typeof window !== 'undefined' ? window : globalThis);
