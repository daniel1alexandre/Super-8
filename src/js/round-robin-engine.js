/**
 * SUPER BEACH TENNIS - MOTOR DE RODÍZIO GENÉRICO
 * Algoritmo Berger (Método Circular) para N jogadores.
 * Suporta Individual/Mistas (duplas rotativas), Duplas Fixas e Mistas Individual.
 */

/**
 * Gera as posições do rodízio Berger para N participantes.
 * Retorna array de rodadas; cada rodada é array de pares [posA, posB].
 */
function generateBergerPositions(n) {
  const isOdd = n % 2 !== 0;
  const m = isOdd ? n + 1 : n;
  const arr = Array.from({ length: m }, (_, i) => i);
  const numRounds = m - 1;
  const rounds = [];

  for (let r = 0; r < numRounds; r++) {
    const pairs = [];
    for (let i = 0; i < m / 2; i++) {
      pairs.push([arr[i], arr[m - 1 - i]]);
    }
    const last = arr[m - 1];
    for (let i = m - 1; i > 1; i--) arr[i] = arr[i - 1];
    arr[1] = last;
    // Filtra pares que envolvam o "ghost" (posição >= n) para retornar somente reais
    rounds.push(pairs.filter(p => p[0] < n && p[1] < n));
  }
  return rounds;
}

/* ─── TABELAS DE CONFRONTOS ÓTIMOS (DISTRIBUIÇÃO MÍNIMA, ZERO ZEROS) ─── */
const OPTIMAL_SCHEDULE_6 = [
  { matches: [[[5,4],[3,0]]], byes: [1,2] },
  { matches: [[[2,0],[3,1]]], byes: [4,5] },
  { matches: [[[2,5],[1,4]]], byes: [0,3] },
  { matches: [[[3,2],[0,5]]], byes: [1,4] },
  { matches: [[[3,4],[1,2]]], byes: [0,5] }
];

const OPTIMAL_SCHEDULE_7 = [
  { matches: [[[2,4],[3,1]]], byes: [0,5,6] },
  { matches: [[[0,6],[4,5]]], byes: [1,2,3] },
  { matches: [[[1,2],[0,3]]], byes: [4,5,6] },
  { matches: [[[1,4],[5,6]]], byes: [0,2,3] },
  { matches: [[[0,5],[3,2]]], byes: [1,4,6] },
  { matches: [[[6,1],[3,5]]], byes: [0,2,4] },
  { matches: [[[6,4],[0,2]]], byes: [1,3,5] }
];

const OPTIMAL_SCHEDULE_9 = [
  { matches: [[[1,2],[3,6]],[[4,8],[5,7]]], byes: [0] },
  { matches: [[[2,0],[4,7]],[[5,6],[3,8]]], byes: [1] },
  { matches: [[[0,1],[5,8]],[[3,7],[4,6]]], byes: [2] },
  { matches: [[[4,5],[6,0]],[[7,2],[8,1]]], byes: [3] },
  { matches: [[[5,3],[7,1]],[[8,0],[6,2]]], byes: [4] },
  { matches: [[[3,4],[8,2]],[[6,1],[7,0]]], byes: [5] },
  { matches: [[[7,8],[0,3]],[[1,5],[2,4]]], byes: [6] },
  { matches: [[[8,6],[1,4]],[[2,3],[0,5]]], byes: [7] },
  { matches: [[[6,7],[2,5]],[[0,4],[1,3]]], byes: [8] }
];

const OPTIMAL_SCHEDULE_10 = [
  { matches: [[[1,0],[9,2]],[[4,5],[6,3]]], byes: [7,8] },
  { matches: [[[3,1],[7,6]],[[2,4],[9,8]]], byes: [0,5] },
  { matches: [[[6,8],[9,7]],[[4,0],[1,5]]], byes: [2,3] },
  { matches: [[[1,6],[8,0]],[[2,7],[5,3]]], byes: [4,9] },
  { matches: [[[2,8],[0,7]],[[3,4],[9,6]]], byes: [1,5] },
  { matches: [[[8,5],[1,9]],[[0,2],[7,4]]], byes: [3,6] },
  { matches: [[[9,5],[0,6]],[[1,4],[3,7]]], byes: [2,8] },
  { matches: [[[2,3],[8,1]],[[7,5],[9,4]]], byes: [0,6] },
  { matches: [[[1,2],[6,4]],[[8,3],[0,5]]], byes: [7,9] }
];

const OPTIMAL_SCHEDULE_11 = [
  { matches: [[[0,1],[2,4]],[[3,7],[6,9]]], byes: [5,8,10] },
  { matches: [[[1,2],[3,5]],[[4,8],[7,10]]], byes: [0,6,9] },
  { matches: [[[2,3],[4,6]],[[5,9],[8,0]]], byes: [1,7,10] },
  { matches: [[[3,4],[5,7]],[[6,10],[9,1]]], byes: [0,2,8] },
  { matches: [[[4,5],[6,8]],[[7,0],[10,2]]], byes: [1,3,9] },
  { matches: [[[5,6],[7,9]],[[8,1],[0,3]]], byes: [2,4,10] },
  { matches: [[[6,7],[8,10]],[[9,2],[1,4]]], byes: [0,3,5] },
  { matches: [[[7,8],[9,0]],[[10,3],[2,5]]], byes: [1,4,6] },
  { matches: [[[8,9],[10,1]],[[0,4],[3,6]]], byes: [2,5,7] },
  { matches: [[[9,10],[0,2]],[[1,5],[4,7]]], byes: [3,6,8] },
  { matches: [[[10,0],[1,3]],[[2,6],[5,8]]], byes: [4,7,9] }
];

function _buildFromPrecomputed(players, rawSchedule) {
  return rawSchedule.map((rd, rIdx) => {
    const matches = rd.matches.map((m, mIdx) => ({
      id: 'R' + (rIdx + 1) + '-M' + (mIdx + 1),
      court: 'Quadra ' + (mIdx + 1),
      teamA: [players[m[0][0]], players[m[0][1]]],
      teamB: [players[m[1][0]], players[m[1][1]]],
      scoreA: 0, scoreB: 0,
      finished: false, isEditing: false, isByeMatch: false
    }));
    const byePlayers = (rd.byes || []).map(idx => players[idx]).filter(Boolean);
    if (byePlayers.length > 0) {
      matches.push({
        id: 'R' + (rIdx + 1) + '-BYE',
        court: 'Folga / BYE',
        teamA: byePlayers,
        teamB: [{ id: 'bye', name: '— Folga —', isBye: true }],
        scoreA: 0, scoreB: 0,
        finished: true, isEditing: false, isByeMatch: true
      });
    }
    return { round: rIdx + 1, matches, byePlayers };
  });
}

function _buildWhist5(players) {
  const rounds = [];
  for (let r = 0; r < 5; r++) {
    const byePlayers = [players[r]];
    const matches = [
      {
        id: 'R' + (r + 1) + '-M1',
        court: 'Quadra 1',
        teamA: [players[(r + 1) % 5], players[(r + 4) % 5]],
        teamB: [players[(r + 2) % 5], players[(r + 3) % 5]],
        scoreA: 0, scoreB: 0,
        finished: false, isEditing: false, isByeMatch: false
      },
      {
        id: 'R' + (r + 1) + '-BYE',
        court: 'Folga / BYE',
        teamA: byePlayers,
        teamB: [{ id: 'bye', name: '— Folga —', isBye: true }],
        scoreA: 0, scoreB: 0,
        finished: true, isEditing: false, isByeMatch: true
      }
    ];
    rounds.push({ round: r + 1, matches, byePlayers });
  }
  return rounds;
}

function _buildWhist8(players) {
  const rounds = [];
  for (let r = 0; r < 7; r++) {
    const matches = [
      {
        id: 'R' + (r + 1) + '-M1',
        court: 'Quadra 1',
        teamA: [players[7], players[(3 + r) % 7]],
        teamB: [players[(4 + r) % 7], players[(6 + r) % 7]],
        scoreA: 0, scoreB: 0,
        finished: false, isEditing: false, isByeMatch: false
      },
      {
        id: 'R' + (r + 1) + '-M2',
        court: 'Quadra 2',
        teamA: [players[(0 + r) % 7], players[(1 + r) % 7]],
        teamB: [players[(2 + r) % 7], players[(5 + r) % 7]],
        scoreA: 0, scoreB: 0,
        finished: false, isEditing: false, isByeMatch: false
      }
    ];
    rounds.push({ round: r + 1, matches, byePlayers: [] });
  }
  return rounds;
}

function _buildWhist12(players) {
  const rounds = [];
  const baseTables = [
    [[11, 6], [2, 1]],
    [[10, 3], [8, 0]],
    [[5, 7], [4, 9]]
  ];

  for (let r = 0; r < 11; r++) {
    const matches = baseTables.map((t, idx) => {
      const idxA1 = t[0][0] === 11 ? 11 : (t[0][0] + r) % 11;
      const idxA2 = t[0][1] === 11 ? 11 : (t[0][1] + r) % 11;
      const idxB1 = t[1][0] === 11 ? 11 : (t[1][0] + r) % 11;
      const idxB2 = t[1][1] === 11 ? 11 : (t[1][1] + r) % 11;

      return {
        id: 'R' + (r + 1) + '-M' + (idx + 1),
        court: 'Quadra ' + (idx + 1),
        teamA: [players[idxA1], players[idxA2]],
        teamB: [players[idxB1], players[idxB2]],
        scoreA: 0, scoreB: 0,
        finished: false, isEditing: false, isByeMatch: false
      };
    });
    rounds.push({ round: r + 1, matches, byePlayers: [] });
  }
  return rounds;
}

/**
 * Rodízio de Duplas Rotativas — Individual
 * Garante que a distribuição de confrontos entre adversários seja a mínima possível
 * e que TODOS os atletas se enfrentem ao longo do torneio (zero zeros).
 */
function generateRotatingDoublesRoundRobin(players) {
  const n = players.length;
  if (n === 5) return _buildWhist5(players);
  if (n === 6) return _buildFromPrecomputed(players, OPTIMAL_SCHEDULE_6);
  if (n === 7) return _buildFromPrecomputed(players, OPTIMAL_SCHEDULE_7);
  if (n === 8) return _buildWhist8(players);
  if (n === 9) return _buildFromPrecomputed(players, OPTIMAL_SCHEDULE_9);
  if (n === 10) return _buildFromPrecomputed(players, OPTIMAL_SCHEDULE_10);
  if (n === 11) return _buildFromPrecomputed(players, OPTIMAL_SCHEDULE_11);
  if (n === 12) return _buildWhist12(players);

  // Fallback para qualquer outro número arbitrário
  const isOdd = n % 2 !== 0;
  const ghost = isOdd ? { id: 'ghost', name: '— Folga —', isBye: true } : null;
  const list = isOdd ? [...players, ghost] : [...players];
  const m = list.length;
  const numRounds = m - 1;

  const arr = Array.from({ length: m }, (_, i) => i);
  const rounds = [];

  for (let r = 0; r < numRounds; r++) {
    const rawPairs = [];
    for (let i = 0; i < m / 2; i++) {
      rawPairs.push([list[arr[i]], list[arr[m - 1 - i]]]);
    }

    const last = arr[m - 1];
    for (let i = m - 1; i > 1; i--) arr[i] = arr[i - 1];
    arr[1] = last;

    const ghostByePlayers = [];
    const activePairs = [];
    for (const pair of rawPairs) {
      if (pair.some(p => p.isBye)) {
        pair.filter(p => !p.isBye).forEach(p => ghostByePlayers.push(p));
      } else {
        activePairs.push(pair);
      }
    }

    const matches = [];
    const pairByePlayers = [];
    let courtNum = 1;

    for (let i = 0; i < activePairs.length; i += 2) {
      if (activePairs[i + 1]) {
        matches.push({
          id: 'R' + (r + 1) + '-M' + courtNum,
          court: 'Quadra ' + courtNum,
          teamA: activePairs[i],
          teamB: activePairs[i + 1],
          scoreA: 0, scoreB: 0,
          finished: false, isEditing: false, isByeMatch: false
        });
        courtNum++;
      } else {
        activePairs[i].forEach(p => pairByePlayers.push(p));
      }
    }

    const byePlayers = [...ghostByePlayers, ...pairByePlayers];
    if (byePlayers.length > 0) {
      matches.push({
        id: 'R' + (r + 1) + '-BYE',
        court: 'Folga / BYE',
        teamA: byePlayers,
        teamB: [{ id: 'bye', name: '— Folga —', isBye: true }],
        scoreA: 0, scoreB: 0,
        finished: true, isEditing: false, isByeMatch: true
      });
    }
    rounds.push({ round: r + 1, matches, byePlayers });
  }

  return rounds;
}

/**
 * Rodízio Simples entre Equipes Fixas — Duplas Fixas
 */
function generateDuplasFixasRoundRobin(teams) {
  const n = teams.length;
  const isOdd = n % 2 !== 0;
  const ghost = isOdd ? { id: 'ghost', name: '— Folga —', isBye: true } : null;
  const list = isOdd ? [...teams, ghost] : [...teams];
  const m = list.length;
  const numRounds = m - 1;

  const arr = Array.from({ length: m }, (_, i) => i);
  const rounds = [];

  for (let r = 0; r < numRounds; r++) {
    const matches = [];
    const byePlayers = [];
    let courtNum = 1;

    for (let i = 0; i < m / 2; i++) {
      const tA = list[arr[i]];
      const tB = list[arr[m - 1 - i]];

      if (tA.isBye || tB.isBye) {
        const real = tA.isBye ? tB : tA;
        byePlayers.push(real);
        matches.push({
          id: 'R' + (r + 1) + '-BYE',
          court: 'Folga / BYE',
          teamA: [real],
          teamB: [{ id: 'bye', name: '— Folga —', isBye: true }],
          scoreA: 0, scoreB: 0,
          finished: true, isEditing: false, isByeMatch: true
        });
      } else {
        matches.push({
          id: 'R' + (r + 1) + '-M' + courtNum,
          court: 'Quadra ' + courtNum,
          teamA: [tA],
          teamB: [tB],
          scoreA: 0, scoreB: 0,
          finished: false, isEditing: false, isByeMatch: false
        });
        courtNum++;
      }
    }

    const last = arr[m - 1];
    for (let i = m - 1; i > 1; i--) arr[i] = arr[i - 1];
    arr[1] = last;

    rounds.push({ round: r + 1, matches, byePlayers });
  }

  return rounds;
}

/* ─── Mistas: rodadas-base ────────────────────────────────────────────
 * Cada partida da rodada-base é [homemA, mulherA, homemB, mulherB]. As demais
 * rodadas saem dela somando o número da rodada a cada índice (módulo N, ou
 * módulo N-1 com o último homem e a última mulher fixos quando N é par).
 * No 9 a soma é feita dígito a dígito na base 3.
 *
 * Garantias (verificadas em tests/schedule.test.js):
 * - cada atleta enfrenta cada pessoa do mesmo gênero exatamente 1x;
 * - nenhuma dupla mista se repete;
 * - homem x mulher: no máximo 1x em 5, 7, 8, 9 e 11; no máximo 2x em 10 e 12.
 */
const MIXED_BASE_ROUNDS = {
  5: [[1, 0, 4, 1], [2, 2, 3, 4]],
  7: [[1, 0, 6, 1], [2, 3, 5, 5], [3, 6, 4, 2]],
  8: [[0, 0, 1, 2], [2, 5, 4, 6], [3, 7, 6, 3], [5, 4, 7, 1]],
  9: [[6, 1, 3, 0], [7, 7, 5, 3], [2, 5, 1, 8], [8, 4, 4, 6]],
  10: [[7, 4, 1, 0], [4, 6, 5, 5], [0, 7, 2, 9], [6, 1, 9, 3], [8, 2, 3, 8]],
  11: [[1, 0, 2, 3], [3, 1, 6, 10], [4, 7, 8, 8], [5, 2, 10, 6], [7, 9, 9, 4]],
  12: [[8, 0, 10, 1], [3, 4, 7, 6], [0, 7, 1, 10], [9, 2, 4, 9], [6, 3, 11, 8], [5, 5, 2, 11]]
};

function _mixedRoundsFromBase(n) {
  const base = MIXED_BASE_ROUNDS[n];
  const m = n % 2 ? n : n - 1;
  const shift = (x, r) => {
    if (x === m) return x; // atleta fixo (N par)
    if (n === 9) return ((Math.floor(x / 3) + Math.floor(r / 3)) % 3) * 3 + (x % 3 + r % 3) % 3;
    return (x + r) % m;
  };
  // As partidas trocam de quadra a cada rodada, para ninguém ficar preso à mesma
  return Array.from({ length: m }, (_, r) =>
    base.map((_, k) => base[(k + r) % base.length].map(x => shift(x, r))));
}

/* ─── Mistas: tamanhos sem rodada-base (4, 6 e outros) ───────────────────────
 * Homens e mulheres seguem o rodízio Berger (cada atleta enfrenta cada pessoa
 * do mesmo gênero exatamente 1x). Uma busca local determinística escolhe, para
 * cada rodada, qual rodada Berger das mulheres usar, em qual quadra e de que
 * lado — evitando duplas mistas repetidas e equilibrando os confrontos H x M.
 */
function _mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const _mixedConfigCache = {};

function _buildMixedConfig(n) {
  if (_mixedConfigCache[n]) return _mixedConfigCache[n];
  const pos = generateBergerPositions(n);
  const R = pos.length;
  const k = pos[0].length;
  const rand = _mulberry32(1000 + n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ident = (len) => Array.from({ length: len }, (_, i) => i);

  const cost = (cfg) => {
    const partner = new Int16Array(n * n);
    const cross = new Int16Array(n * n);
    for (let r = 0; r < R; r++) {
      const mP = pos[r], wP = pos[cfg.womenRoundOrder[r]], perm = cfg.courtPermutations[r], flip = cfg.roundFlips[r];
      for (let c = 0; c < k; c++) {
        const wp = wP[perm[c]], f = (flip >> c) & 1;
        const mA = mP[c][0], mB = mP[c][1], wA = f ? wp[1] : wp[0], wB = f ? wp[0] : wp[1];
        partner[mA * n + wA]++; partner[mB * n + wB]++;
        cross[mA * n + wB]++; cross[mB * n + wA]++;
      }
    }
    let total = 0;
    for (let i = 0; i < n * n; i++) {
      if (partner[i] > 1) total += 1000 * (partner[i] - 1);
      if (cross[i] > 2) total += 60 * (cross[i] - 2) * (cross[i] - 2);
      total += cross[i] * cross[i];
    }
    return total;
  };

  const randomCfg = () => ({
    womenRoundOrder: shuffle(ident(R)),
    courtPermutations: Array.from({ length: R }, () => shuffle(ident(k))),
    roundFlips: Array.from({ length: R }, () => Math.floor(rand() * (1 << k)))
  });
  const clone = (c) => ({ womenRoundOrder: c.womenRoundOrder.slice(), courtPermutations: c.courtPermutations.map(p => p.slice()), roundFlips: c.roundFlips.slice() });

  let best = null, bestCost = Infinity;
  for (let restart = 0; restart < 12; restart++) {
    let cur = randomCfg(), curCost = cost(cur);
    for (let it = 0; it < 4000; it++) {
      const cand = clone(cur);
      const r = Math.floor(rand() * R), move = rand();
      if (move < 0.3) {
        const r2 = Math.floor(rand() * R);
        [cand.womenRoundOrder[r], cand.womenRoundOrder[r2]] = [cand.womenRoundOrder[r2], cand.womenRoundOrder[r]];
      } else if (move < 0.65 && k > 1) {
        const p = cand.courtPermutations[r], a = Math.floor(rand() * k), b = Math.floor(rand() * k);
        [p[a], p[b]] = [p[b], p[a]];
      } else {
        cand.roundFlips[r] ^= (1 << Math.floor(rand() * k));
      }
      const c = cost(cand);
      if (c <= curCost) { cur = cand; curCost = c; }
    }
    if (curCost < bestCost) { best = cur; bestCost = curCost; }
  }
  _mixedConfigCache[n] = best;
  return best;
}

// Grades pré-calculadas para 4 e 6: mesmo gênero 1x, sem dupla mista repetida, H x M no máximo 2x.
const MIXED_CONFIGS = {
  4: { womenRoundOrder: [2,0,1], courtPermutations: [[1,0],[1,0],[1,0]], roundFlips: [0,0,0] },
  6: { womenRoundOrder: [0,3,1,4,2], courtPermutations: [[0,2,1],[2,1,0],[0,1,2],[1,2,0],[0,1,2]], roundFlips: [2,5,5,0,3] },
};

function _mixedRoundsFromConfig(n) {
  const positions = generateBergerPositions(n);
  const cfg = MIXED_CONFIGS[n] || _buildMixedConfig(n);
  return positions.map((mPairs, r) => mPairs.map((mp, k) => {
    const wp = positions[cfg.womenRoundOrder[r]][cfg.courtPermutations[r][k]];
    const flip = (cfg.roundFlips[r] >> k) & 1;
    return [mp[0], wp[flip ? 1 : 0], mp[1], wp[flip ? 0 : 1]];
  }));
}

function generateMixedIndividualMatches(men, women) {
  const n = Math.min(men.length, women.length);
  const schedule = MIXED_BASE_ROUNDS[n] ? _mixedRoundsFromBase(n) : _mixedRoundsFromConfig(n);

  return schedule.map((games, r) => {
    const playing = new Set();
    const matches = games.map(([manA, womanA, manB, womanB], k) => {
      const teamA = [men[manA], women[womanA]];
      const teamB = [men[manB], women[womanB]];
      [...teamA, ...teamB].forEach(p => playing.add(p));
      return {
        id: 'R' + (r + 1) + '-M' + (k + 1),
        court: 'Quadra ' + (k + 1),
        teamA,
        teamB,
        scoreA: 0, scoreB: 0,
        finished: false, isEditing: false, isByeMatch: false,
        isMixed: true
      };
    });

    // N ímpar: 1 homem e 1 mulher folgam em cada rodada
    const byePlayers = [...men.slice(0, n), ...women.slice(0, n)].filter(p => !playing.has(p));
    return { round: r + 1, matches, byePlayers };
  });
}

function generateTournamentMatches(players, category) {
  if (category === 'duplas') {
    return generateDuplasFixasRoundRobin(players);
  }
  if (category === 'mistas') {
    const men   = players.filter(p => p.gender === 'm');
    const women = players.filter(p => p.gender === 'f');
    return generateMixedIndividualMatches(men, women);
  }
  return generateRotatingDoublesRoundRobin(players);
}

window.RoundRobinEngine = {
  generateTournamentMatches,
  generateRotatingDoublesRoundRobin,
  generateDuplasFixasRoundRobin,
  generateMixedIndividualMatches,
  generateBergerPositions
};
