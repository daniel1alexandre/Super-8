/**
 * SUPER BEACH TENNIS - INTERFACE DOS TORNEIOS DE GRUPOS (CBT)
 * Menu "Torneios de Grupos", cadastro de duplas, sorteio dos grupos,
 * jogos/classificação por grupo e fase eliminatória.
 */
class GroupsUI {
  constructor(sm, ui) {
    this.sm = sm;
    this.ui = ui;
    this.GE = window.GroupEngine;
    this.currentId = null;
    this.tab = 'teams';
    this.menu = 'super';
    this.gender = 'masculino';
    this._wire();
    this._renderCreateForm();
  }

  /* ─── Utilidades ─────────────────────────────────────────────── */
  esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  canEdit() {
    const auth = window.authManager;
    return !auth || !auth.isLoggedIn() || auth.canEdit();
  }
  toast(msg, ms) { this.ui.showToast(msg, ms); }
  current() { return this.currentId ? this.sm.getGroupTournament(this.currentId) : null; }
  save() { this.sm.saveGroupTournament(); }
  categoryLabel(id) {
    const c = this.GE.CATEGORIES.find(x => x.id === id);
    return c ? c.label : (id || '');
  }
  genderLabel(id) {
    const g = this.GE.GENDERS.find(x => x.id === id);
    return g ? g.label : (id || '');
  }
  teamName(t, id) {
    const team = (t.teams || []).find(x => x.id === id);
    return team ? this.GE.teamName(team) : 'A definir';
  }

  /** Descrição do formato conforme o regulamento. */
  formatSummary(n, gender) {
    const GE = this.GE;
    if (!Number.isInteger(n) || n < GE.MIN_TEAMS) return '⚠️ A CBT exige no mínimo 3 duplas por categoria.';
    if (n > GE.MAX_TEAMS) return '⚠️ Máximo de ' + GE.MAX_TEAMS + ' duplas.';
    if (GE.isDirectKnockout(n, gender)) {
      return '🔀 Mistas com mais de 8 duplas: <strong>eliminatória simples</strong> (melhor de 3 short sets).';
    }
    const sizes = GE.groupSizes(n);
    if (sizes.length === 1) {
      return '🔁 <strong>Todos contra todos</strong> em grupo único (' + n + ' duplas · ' + (n * (n - 1) / 2) + ' jogos). Campeã: quem vencer mais partidas.';
    }
    const c3 = sizes.filter(s => s === 3).length, c4 = sizes.filter(s => s === 4).length;
    const parts = [];
    if (c3) parts.push(c3 + (c3 > 1 ? ' grupos' : ' grupo') + ' de 3');
    if (c4) parts.push(c4 + (c4 > 1 ? ' grupos' : ' grupo') + ' de 4');
    const q = GE.qualifiersPerGroup(n);
    const qualified = q * sizes.length;
    let size = 1; while (size < qualified) size *= 2;
    const byes = size - qualified;
    const games = sizes.reduce((a, s) => a + s * (s - 1) / 2, 0);
    return '🗂️ <strong>' + sizes.length + ' grupos</strong> (' + parts.join(' e ') + ') · ' + games + ' jogos na fase de grupos<br>' +
      '➡️ Classificam-se <strong>' + q + ' por grupo</strong> (' + qualified + ' duplas) para a fase eliminatória' +
      (byes ? ' · ' + byes + ' bye(s) para os melhores 1º colocados' : '') + '.';
  }

  /* ─── Eventos fixos ──────────────────────────────────────────── */
  _wire() {
    document.querySelectorAll('.sel-menu-btn').forEach(btn => {
      btn.addEventListener('click', () => this.showMenu(btn.dataset.menu));
    });
    document.querySelectorAll('.gt-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.gtab));
    });
    const back = document.getElementById('gt-btn-back');
    if (back) back.addEventListener('click', () => this.backToMenu());
    const del = document.getElementById('gt-btn-delete');
    if (del) del.addEventListener('click', () => this.deleteTournament(this.currentId));
    const share = document.getElementById('gt-btn-share');
    if (share) share.addEventListener('click', () => this.share());
    const create = document.getElementById('gt-btn-create');
    if (create) create.addEventListener('click', () => this.createFromForm());
    const teamsInput = document.getElementById('gt-input-teams');
    if (teamsInput) teamsInput.addEventListener('input', () => this._updatePreview());
  }

  _renderCreateForm() {
    const sel = document.getElementById('gt-select-category');
    if (sel) {
      sel.innerHTML = this.GE.CATEGORIES.map(c => '<option value="' + c.id + '">' + this.esc(c.label) + '</option>').join('');
      sel.value = 'b';
    }
    const grid = document.getElementById('gt-gender-grid');
    if (grid) {
      grid.innerHTML = this.GE.GENDERS.map(g =>
        '<button type="button" class="gender-btn-option' + (g.id === this.gender ? ' active' : '') + '" data-gt-gender="' + g.id + '">' +
        '<span class="gender-btn-icon">' + g.icon + '</span><span class="gender-btn-text">' + g.label + '</span></button>').join('');
      grid.querySelectorAll('[data-gt-gender]').forEach(b => b.addEventListener('click', () => {
        this.gender = b.dataset.gtGender;
        grid.querySelectorAll('[data-gt-gender]').forEach(x => x.classList.toggle('active', x === b));
        this._updatePreview();
      }));
    }
    this._updatePreview();
  }

  _updatePreview() {
    const el = document.getElementById('gt-format-preview');
    const n = parseInt((document.getElementById('gt-input-teams') || {}).value, 10);
    if (el) el.innerHTML = this.formatSummary(n, this.gender);
  }

  /* ─── Menu da tela de seleção ────────────────────────────────── */
  showMenu(menu) {
    this.menu = menu;
    document.querySelectorAll('.sel-menu-btn').forEach(b => b.classList.toggle('active', b.dataset.menu === menu));
    const sup = document.getElementById('menu-super');
    const grp = document.getElementById('menu-groups');
    if (sup) sup.classList.toggle('sel-hidden', menu !== 'super');
    if (grp) grp.classList.toggle('sel-hidden', menu !== 'groups');
    if (menu === 'groups') this.renderList();
    const create = document.getElementById('gt-create-block');
    if (create) create.classList.toggle('sel-hidden', !this.canEdit());
  }

  renderList() {
    const section = document.getElementById('gt-active-section');
    const grid = document.getElementById('gt-active-grid');
    if (!section || !grid) return;
    const list = this.sm.getGroupTournaments();
    section.classList.toggle('sel-hidden', list.length === 0);
    grid.innerHTML = '';
    const phaseLabel = { setup: '👥 Inscrição', groups: '🗂️ Fase de grupos', knockout: '🏆 Eliminatória', finished: '✅ Encerrado' };
    list.slice().reverse().forEach(t => {
      const card = document.createElement('div');
      card.className = 'active-tournament-card';
      card.innerHTML =
        '<div class="active-tourn-header">' +
          '<div class="active-tourn-icon" style="background:linear-gradient(135deg,#2ec4b6 0%,#0077b6 100%);">🏆</div>' +
          '<div class="active-tourn-details">' +
            '<h3 class="active-tourn-title">' + this.esc(t.title) + '</h3>' +
            '<div class="active-tourn-meta">' +
              '<span class="active-tourn-status ' + (t.phase === 'setup' ? 'setup' : 'playing') + '">' + (phaseLabel[t.phase] || '') + '</span>' +
              '<span>&middot;</span><span>' + (t.teams || []).length + ' duplas</span>' +
              '<span>&middot;</span><span>' + this.esc(this.categoryLabel(t.category)) + ' · ' + this.esc(this.genderLabel(t.gender)) + '</span>' +
              (t.createdByUsername ? '<span>&middot;</span><span class="active-tourn-creator">👤 ' + this.esc(t.createdByUsername) + '</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="active-tourn-footer">' +
          '<button type="button" class="btn btn-secondary btn-sm gt-open">Abrir Torneio &rarr;</button>' +
          (this.canEdit() ? '<button type="button" class="btn btn-danger-outline btn-sm gt-del" title="Excluir">🗑️</button>' : '') +
        '</div>';
      card.querySelector('.gt-open').addEventListener('click', () => this.open(t.id));
      const del = card.querySelector('.gt-del');
      if (del) del.addEventListener('click', () => this.deleteTournament(t.id));
      grid.appendChild(card);
    });
  }

  createFromForm() {
    if (!this.canEdit()) return;
    const titleEl = document.getElementById('gt-input-title');
    const title = titleEl ? titleEl.value.trim() : '';
    const n = parseInt(document.getElementById('gt-input-teams').value, 10);
    const category = document.getElementById('gt-select-category').value;
    if (!title) { this.toast('⚠️ O título do torneio é obrigatório!'); if (titleEl) titleEl.focus(); return; }
    if (!Number.isInteger(n) || n < this.GE.MIN_TEAMS || n > this.GE.MAX_TEAMS) {
      this.toast('⚠️ Informe entre ' + this.GE.MIN_TEAMS + ' e ' + this.GE.MAX_TEAMS + ' duplas.');
      return;
    }
    const t = this.sm.createGroupTournament({ title, category, gender: this.gender, numTeams: n });
    if (titleEl) titleEl.value = '';
    this.toast('✨ Torneio "' + this.esc(t.title) + '" criado! Cadastre as duplas.');
    this.open(t.id);
  }

  deleteTournament(id) {
    const t = this.sm.getGroupTournament(id);
    if (!t || !this.canEdit()) return;
    if (!window.confirm('Excluir o torneio "' + t.title + '"? Esta ação não pode ser desfeita.')) return;
    this.sm.deleteTournament(id);
    if (this.currentId === id) this.backToMenu();
    else this.renderList();
    this.toast('🗑️ Torneio excluído.');
  }

  /* ─── Navegação entre telas ──────────────────────────────────── */
  open(id) {
    const t = this.sm.getGroupTournament(id);
    if (!t) return;
    this.currentId = id;
    ['screen-selection', 'screen-app'].forEach(s => { const el = document.getElementById(s); if (el) el.classList.add('sel-hidden'); });
    document.getElementById('screen-groups').classList.remove('sel-hidden');
    this.tab = t.phase === 'setup' ? 'teams' : (t.phase === 'groups' ? 'groups' : 'knockout');
    this.render();
    window.scrollTo({ top: 0 });
  }

  backToMenu() {
    this.currentId = null;
    document.getElementById('screen-groups').classList.add('sel-hidden');
    this.ui.goToSelection();
    this.showMenu('groups');
  }

  isVisible() {
    const el = document.getElementById('screen-groups');
    return el && !el.classList.contains('sel-hidden');
  }

  /** Chamado quando chegam dados da nuvem. */
  onSynced() {
    if (this.isVisible()) {
      if (!this.current()) { this.backToMenu(); return; }
      const a = document.activeElement;
      if (a && a.closest && a.closest('#screen-groups') && /INPUT|SELECT/.test(a.tagName)) return; // não atrapalhar quem digita
      this.render();
    } else if (this.menu === 'groups') {
      this.renderList();
    }
  }

  switchTab(tab) {
    this.tab = tab;
    this.render();
  }

  render() {
    const t = this.current();
    if (!t) return;
    document.getElementById('gt-title').innerHTML = this.esc(t.title);
    document.getElementById('gt-subtitle').textContent =
      this.categoryLabel(t.category) + ' · ' + this.genderLabel(t.gender) + ' · ' + t.teams.length + ' duplas';
    const del = document.getElementById('gt-btn-delete');
    if (del) del.style.display = this.canEdit() ? '' : 'none';

    const directKO = this.GE.isDirectKnockout(t.teams.length, t.gender);
    const groupsTab = document.querySelector('.gt-tab-btn[data-gtab="groups"]');
    const koTab = document.querySelector('.gt-tab-btn[data-gtab="knockout"]');
    if (groupsTab) groupsTab.style.display = directKO ? 'none' : '';
    if (koTab) koTab.style.display = (!directKO && this.GE.qualifiersPerGroup(t.teams.length) === 0) ? 'none' : '';

    let total = 0, done = 0;
    (t.groups || []).forEach(g => g.matches.forEach(m => { total++; if (m.finished) done++; }));
    const badge = document.getElementById('gt-badge-groups');
    if (badge) badge.textContent = done + '/' + total;

    document.querySelectorAll('.gt-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.gtab === this.tab));
    ['teams', 'groups', 'knockout'].forEach(k => {
      const p = document.getElementById('gt-pane-' + k);
      if (p) p.classList.toggle('active', k === this.tab);
    });
    if (this.tab === 'teams') this.renderTeams(t);
    else if (this.tab === 'groups') this.renderGroups(t);
    else this.renderKnockout(t);
  }

  /* ─── Aba DUPLAS ─────────────────────────────────────────────── */
  renderTeams(t) {
    const pane = document.getElementById('gt-pane-teams');
    const edit = this.canEdit();
    const locked = t.phase !== 'setup';
    const rows = t.teams.map((team, i) =>
      '<tr data-id="' + team.id + '">' +
        '<td class="gt-num">' + (i + 1) + '</td>' +
        '<td><input class="input-custom gt-in" data-f="p1" value="' + this.esc(team.p1) + '" placeholder="Atleta 1" maxlength="30"' + (edit ? '' : ' disabled') + '></td>' +
        '<td><input class="input-custom gt-in" data-f="p2" value="' + this.esc(team.p2) + '" placeholder="Atleta 2" maxlength="30"' + (edit ? '' : ' disabled') + '></td>' +
        '<td><input class="input-custom gt-in gt-rank" data-f="ranking" type="number" min="0" value="' + this.esc(team.ranking) + '" placeholder="0"' + (edit && !locked ? '' : ' disabled') + '></td>' +
        (edit && !locked ? '<td><button type="button" class="btn btn-ghost btn-sm gt-rm" title="Remover dupla">✕</button></td>' : '<td></td>') +
      '</tr>').join('');

    pane.innerHTML =
      '<div class="card gt-card">' +
        '<div class="card-header">' +
          '<div><h2 class="section-title">Inscrição das Duplas</h2>' +
          '<p class="section-desc">' + (locked
            ? 'Grupos já sorteados: é possível corrigir nomes, mas não incluir ou remover duplas.'
            : 'Informe os atletas de cada dupla. O <strong>ranking</strong> (soma de pontos da dupla) define os cabeças de chave: um por grupo, o melhor no Grupo A. Sem ranking, tudo é sorteado.') +
          '</p></div>' +
          (edit && !locked ? '<button type="button" class="btn btn-accent-sm" id="gt-demo">✨ Preencher Exemplo</button>' : '') +
        '</div>' +
        '<div class="gt-format-preview">' + this.formatSummary(t.teams.length, t.gender) + '</div>' +
        '<div class="table-responsive"><table class="gt-teams-table"><thead><tr><th>#</th><th>Atleta 1</th><th>Atleta 2</th><th>Ranking</th><th></th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>' +
        (edit && !locked ? '<button type="button" class="btn btn-secondary btn-sm" id="gt-add">+ Adicionar dupla</button>' : '') +
        '<div class="setup-actions gt-actions">' +
          (edit && !locked ? '<button type="button" class="btn btn-primary btn-large" id="gt-draw">🎲 Sortear Grupos &amp; Gerar Jogos</button>' : '') +
          (edit && locked && this._canRedraw(t) ? '<button type="button" class="btn btn-danger-outline" id="gt-undo-draw">↩️ Desfazer sorteio</button>' : '') +
        '</div>' +
      '</div>';

    pane.querySelectorAll('.gt-in').forEach(inp => inp.addEventListener('change', () => {
      const team = t.teams.find(x => x.id === inp.closest('tr').dataset.id);
      if (!team) return;
      team[inp.dataset.f] = inp.dataset.f === 'ranking' ? (inp.value === '' ? '' : Math.max(0, +inp.value || 0)) : inp.value.trim();
      this.save();
    }));
    pane.querySelectorAll('.gt-rm').forEach(b => b.addEventListener('click', () => {
      if (t.teams.length <= this.GE.MIN_TEAMS) { this.toast('⚠️ Mínimo de 3 duplas.'); return; }
      const id = b.closest('tr').dataset.id;
      t.teams = t.teams.filter(x => x.id !== id);
      this.save(); this.render();
    }));
    const add = pane.querySelector('#gt-add');
    if (add) add.addEventListener('click', () => {
      if (t.teams.length >= this.GE.MAX_TEAMS) return;
      let k = t.teams.length + 1;
      while (t.teams.some(x => x.id === 'd' + k)) k++;
      t.teams.push({ id: 'd' + k, p1: '', p2: '', ranking: '', drawKey: 0, wo: false });
      this.save(); this.render();
    });
    const demo = pane.querySelector('#gt-demo');
    if (demo) demo.addEventListener('click', () => this.fillDemo(t));
    const draw = pane.querySelector('#gt-draw');
    if (draw) draw.addEventListener('click', () => this.draw(t));
    const undo = pane.querySelector('#gt-undo-draw');
    if (undo) undo.addEventListener('click', () => {
      if (!window.confirm('Desfazer o sorteio? Os grupos e jogos serão apagados.')) return;
      t.groups = []; t.knockout = null; t.phase = 'setup';
      t.teams.forEach(x => { x.wo = false; });
      this.save(); this.render();
    });
  }

  /** Só deixa refazer o sorteio se nenhum resultado foi lançado. */
  _canRedraw(t) {
    const groupResults = (t.groups || []).some(g => g.matches.some(m => m.finished));
    const koResults = t.knockout && t.knockout.rounds.some(r => r.matches.some(m => !m.bye && (m.sets || []).length));
    return !groupResults && !koResults;
  }

  fillDemo(t) {
    const male = ['Lucas', 'Gabriel', 'Matheus', 'Felipe', 'Rodrigo', 'Thiago', 'Bruno', 'Rafael', 'André', 'Caio', 'Diego', 'Enzo', 'Pedro', 'João', 'Carlos', 'Marcelo'];
    const female = ['Ana', 'Carla', 'Mariana', 'Beatriz', 'Júlia', 'Vitória', 'Camila', 'Larissa', 'Fernanda', 'Bruna', 'Isabela', 'Letícia', 'Paula', 'Renata', 'Helena', 'Sofia'];
    const last = ['Silva', 'Souza', 'Costa', 'Lima', 'Rocha', 'Alves', 'Ramos', 'Dias', 'Neves', 'Cruz', 'Martins', 'Ferreira'];
    t.teams.forEach((team, i) => {
      const a = (t.gender === 'feminino' ? female : male)[i % 16] + ' ' + last[i % 12];
      const b = (t.gender === 'masculino' ? male : female)[(i * 5 + 3) % 16] + ' ' + last[(i * 7 + 5) % 12];
      team.p1 = a; team.p2 = b;
      team.ranking = i < Math.ceil(t.teams.length / 3) ? (1000 - i * 75) : '';
    });
    this.save(); this.render();
  }

  draw(t) {
    if (t.teams.length < this.GE.MIN_TEAMS) { this.toast('⚠️ Mínimo de 3 duplas.'); return; }
    const pending = t.teams.filter(x => !x.p1 || !x.p2).length;
    if (pending && !window.confirm(pending + ' dupla(s) sem os dois nomes. Sortear mesmo assim?')) return;
    this.GE.startTournament(t);
    this.save();
    this.tab = t.phase === 'knockout' ? 'knockout' : 'groups';
    this.render();
    this.toast(t.phase === 'knockout' ? '🎲 Chave eliminatória sorteada!' : '🎲 Grupos sorteados e jogos gerados!');
  }

  /* ─── Aba GRUPOS & JOGOS ─────────────────────────────────────── */
  renderGroups(t) {
    const pane = document.getElementById('gt-pane-groups');
    if (!t.groups || !t.groups.length) {
      pane.innerHTML = '<div class="card gt-card gt-empty">Os grupos ainda não foram sorteados. Cadastre as duplas e clique em <strong>Sortear Grupos</strong>.</div>';
      return;
    }
    const GE = this.GE;
    const map = GE.teamsMap(t);
    const edit = this.canEdit();
    const q = GE.qualifiersPerGroup(t.teams.length);
    const koStarted = !!t.knockout;
    const complete = GE.allGroupsComplete(t);

    let header = '<div class="card gt-card gt-phase-bar">' +
      '<div><strong>Fase de grupos</strong> · 1 set até 6 games (tie-break a 7 em 6x6), games sem vantagem.' +
      '<br><small>Desempate (CBT item 16): 2 duplas = confronto direto · 3+ duplas = saldo de sets, saldo de games, game average e sorteio.</small></div>';
    if (q > 0 && !koStarted) {
      header += edit ? '<button type="button" class="btn btn-primary" id="gt-make-ko"' + (complete ? '' : ' disabled title="Conclua todos os jogos dos grupos"') + '>🏆 Gerar Fase Eliminatória</button>' : '';
    } else if (q === 0 && complete) {
      const st = GE.groupStandings(t.groups[0], map);
      header += '<div class="gt-champion">🏆 Campeã: <strong>' + this.esc(this.teamName(t, st[0].id)) + '</strong></div>';
    }
    header += '</div>';
    if (koStarted) header += '<div class="gt-notice">🔒 A fase eliminatória já foi gerada: os resultados dos grupos estão bloqueados.' +
      (edit && !t.knockout.rounds.some(r => r.matches.some(m => !m.bye && ((m.sets || []).length || m.woWinner))) ? ' <button type="button" class="btn btn-ghost btn-sm" id="gt-undo-ko">↩️ Desfazer eliminatória</button>' : '') + '</div>';

    const cards = t.groups.map(g => {
      const st = GE.groupStandings(g, map);
      const standRows = st.map(r =>
        '<tr class="' + (r.wo ? 'gt-wo' : (q && r.position <= q ? 'gt-qualified' : '')) + '">' +
          '<td>' + (r.wo ? '—' : r.position + 'º') + '</td>' +
          '<td class="gt-team-cell">' + this.esc(this.teamName(t, r.id)) + (r.wo ? ' <span class="gt-tag-wo">W.O.</span>' : '') + '</td>' +
          '<td>' + r.played + '</td><td>' + r.wins + '</td><td>' + r.losses + '</td>' +
          '<td>' + (r.setDiff > 0 ? '+' : '') + r.setDiff + '</td>' +
          '<td>' + r.gamesWon + ':' + r.gamesLost + '</td>' +
          '<td>' + (r.gameDiff > 0 ? '+' : '') + r.gameDiff + '</td>' +
          '<td>' + r.gameAvg.toFixed(3) + '</td>' +
          (edit && !koStarted ? '<td><button type="button" class="btn-wo" data-team="' + r.id + '" title="' + (r.wo ? 'Desfazer W.O.' : 'Desclassificar por W.O.') + '">' + (r.wo ? '↩️' : 'W.O.') + '</button></td>' : '') +
        '</tr>').join('');

      const matchRows = g.matches.map(m => {
        const annulled = (map[m.a] && map[m.a].wo) || (map[m.b] && map[m.b].wo);
        const canScore = edit && !koStarted && !annulled;
        const aWin = m.finished && +m.ga > +m.gb, bWin = m.finished && +m.gb > +m.ga;
        return '<div class="gt-match' + (m.finished ? ' done' : '') + (annulled ? ' annulled' : '') + '" data-m="' + m.id + '">' +
          '<span class="gt-mteam' + (aWin ? ' win' : '') + '">' + this.esc(this.teamName(t, m.a)) + '</span>' +
          (canScore
            ? '<input type="number" min="0" max="7" class="gt-score" data-s="a" value="' + (m.ga == null ? '' : m.ga) + '">' +
              '<span class="gt-x">x</span>' +
              '<input type="number" min="0" max="7" class="gt-score" data-s="b" value="' + (m.gb == null ? '' : m.gb) + '">'
            : '<span class="gt-score-ro">' + (m.finished ? m.ga + ' x ' + m.gb : (annulled ? 'anulado' : '– x –')) + '</span>') +
          '<span class="gt-mteam right' + (bWin ? ' win' : '') + '">' + this.esc(this.teamName(t, m.b)) + '</span>' +
          (canScore ? '<button type="button" class="btn btn-secondary btn-sm gt-save">' + (m.finished ? '✏️' : '✔') + '</button>' : '') +
        '</div>';
      }).join('');

      return '<div class="card gt-card gt-group">' +
        '<h3 class="gt-group-title">Grupo ' + g.name + (GE.isGroupComplete(g, map) ? ' <span class="gt-ok">✓ concluído</span>' : '') + '</h3>' +
        '<div class="table-responsive"><table class="gt-stand"><thead><tr><th>Pos</th><th>Dupla</th><th title="Jogos">J</th><th title="Vitórias">V</th><th title="Derrotas">D</th><th title="Saldo de sets">SS</th><th title="Games pró:contra">Games</th><th title="Saldo de games">SG</th><th title="Game average">Avg</th>' + (edit && !koStarted ? '<th></th>' : '') + '</tr></thead>' +
        '<tbody>' + standRows + '</tbody></table></div>' +
        '<div class="gt-matches">' + matchRows + '</div>' +
      '</div>';
    }).join('');

    pane.innerHTML = header + '<div class="gt-groups-grid">' + cards + '</div>';

    pane.querySelectorAll('.gt-save').forEach(btn => btn.addEventListener('click', () => {
      const row = btn.closest('.gt-match');
      const ga = row.querySelector('[data-s="a"]').value, gb = row.querySelector('[data-s="b"]').value;
      const err = GE.validateGroupScore(ga === '' ? NaN : ga, gb === '' ? NaN : gb);
      if (err) { this.toast('⚠️ ' + err, 4000); return; }
      const match = t.groups.flatMap(g => g.matches).find(m => m.id === row.dataset.m);
      match.ga = +ga; match.gb = +gb; match.finished = true;
      this.save(); this.render();
      if (GE.allGroupsComplete(t)) this.toast(q ? '✅ Fase de grupos concluída! Gere a fase eliminatória.' : '🏆 Torneio concluído!', 4000);
    }));
    pane.querySelectorAll('.btn-wo').forEach(btn => btn.addEventListener('click', () => {
      const team = map[btn.dataset.team];
      if (!team) return;
      if (!team.wo && !window.confirm('Desclassificar "' + GE.teamName(team) + '" por W.O.?\n\nPelo regulamento CBT (item 25), todos os jogos dessa dupla na fase de grupos serão anulados.')) return;
      team.wo = !team.wo;
      this.save(); this.render();
    }));
    const mk = pane.querySelector('#gt-make-ko');
    if (mk) mk.addEventListener('click', () => this.makeKnockout(t));
    const undoKo = pane.querySelector('#gt-undo-ko');
    if (undoKo) undoKo.addEventListener('click', () => {
      if (!window.confirm('Desfazer a fase eliminatória e reabrir os grupos?')) return;
      t.knockout = null; t.phase = 'groups';
      this.save(); this.render();
    });
  }

  makeKnockout(t) {
    const GE = this.GE;
    if (!GE.allGroupsComplete(t)) { this.toast('⚠️ Conclua todos os jogos dos grupos primeiro.'); return; }
    const map = GE.teamsMap(t);
    t.knockout = GE.buildKnockoutFromGroups(t.groups, map);
    // Rótulos de origem (ex.: "1º A") para exibir na chave
    const labels = {};
    t.groups.forEach(g => GE.groupStandings(g, map).filter(r => !r.wo).forEach((r, i) => { labels[r.id] = (i + 1) + 'º ' + g.name; }));
    t.knockout.labels = labels;
    t.phase = 'knockout';
    this.save();
    this.tab = 'knockout';
    this.render();
    this.toast('🏆 Fase eliminatória gerada!');
  }

  /* ─── Aba ELIMINATÓRIA ───────────────────────────────────────── */
  renderKnockout(t) {
    const pane = document.getElementById('gt-pane-knockout');
    const k = t.knockout;
    if (!k) {
      pane.innerHTML = '<div class="card gt-card gt-empty">A fase eliminatória será gerada quando todos os jogos dos grupos terminarem.</div>';
      return;
    }
    const GE = this.GE;
    const edit = this.canEdit();
    const labels = k.labels || {};
    const name = id => id ? this.esc(this.teamName(t, id)) : '<em>A definir</em>';
    const lab = id => (id && labels[id]) ? '<span class="gt-origin">' + labels[id] + '</span>' : '';

    const cols = k.rounds.map((round, r) => {
      const matches = round.matches.map(m => {
        if (m.bye) {
          return '<div class="gt-ko-match bye"><div class="gt-ko-team win">' + lab(m.winner) + name(m.winner) + '</div><div class="gt-ko-team bye-label">bye</div></div>';
        }
        const ready = m.a && m.b;
        const canScore = edit && ready && !(k.rounds[r + 1] && this._nextHasResult(k, r, m));
        const sets = m.sets || [];
        const cell = (i, side) => {
          const v = sets[i] ? sets[i][side] : '';
          return canScore
            ? '<input type="number" min="0" max="' + (i === 2 ? 30 : 5) + '" class="gt-set" data-i="' + i + '" data-side="' + side + '" value="' + (v === '' || v == null ? '' : v) + '">'
            : '<span class="gt-set-ro">' + (v === '' || v == null ? '' : v) + '</span>';
        };
        const teamRow = (id, side) =>
          '<div class="gt-ko-team' + (m.winner && m.winner === id ? ' win' : '') + '">' +
            '<span class="gt-ko-name">' + lab(id) + name(id) + (m.woWinner && m.winner && m.winner !== id && id ? ' <span class="gt-tag-wo">W.O.</span>' : '') + '</span>' +
            '<span class="gt-ko-sets">' + cell(0, side) + cell(1, side) + cell(2, side) + '</span>' +
          '</div>';
        return '<div class="gt-ko-match' + (m.winner ? ' done' : '') + '" data-r="' + r + '" data-m="' + m.id + '">' +
          teamRow(m.a, 0) + teamRow(m.b, 1) +
          (canScore ? '<div class="gt-ko-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm gt-ko-save">✔ Salvar</button>' +
            '<button type="button" class="btn btn-ghost btn-sm gt-ko-wo" data-w="a" title="Dupla de cima vence por W.O.">W.O. ▲</button>' +
            '<button type="button" class="btn btn-ghost btn-sm gt-ko-wo" data-w="b" title="Dupla de baixo vence por W.O.">W.O. ▼</button>' +
            ((m.sets && m.sets.length) || m.woWinner ? '<button type="button" class="btn btn-ghost btn-sm gt-ko-clear" title="Limpar resultado">✕</button>' : '') +
          '</div>' : '') +
        '</div>';
      }).join('');
      return '<div class="gt-ko-col"><h3 class="gt-ko-round">' + round.name + '</h3><div class="gt-ko-list">' + matches + '</div></div>';
    }).join('');

    pane.innerHTML =
      (k.champion ? '<div class="card gt-card gt-champion-card">🏆 Campeã: <strong>' + name(k.champion) + '</strong></div>' : '') +
      '<div class="card gt-card gt-phase-bar"><div><strong>Fase eliminatória</strong> · melhor de 3 short sets (até 4 games, tie-break a 7 em 3x3); 3º set = match tie-break até 10.' +
      '<br><small>Colunas: 1º set · 2º set · match tie-break. Os 2º colocados ficam sempre no lado oposto da chave ao 1º do mesmo grupo (CBT item 15).</small></div></div>' +
      '<div class="gt-bracket">' + cols + '</div>';

    pane.querySelectorAll('.gt-ko-match[data-m]').forEach(el => {
      const r = +el.dataset.r;
      const m = k.rounds[r].matches.find(x => x.id === el.dataset.m);
      const saveBtn = el.querySelector('.gt-ko-save');
      if (saveBtn) saveBtn.addEventListener('click', () => {
        const sets = [0, 1, 2].map(i => [0, 1].map(side => {
          const inp = el.querySelector('[data-i="' + i + '"][data-side="' + side + '"]');
          return inp && inp.value !== '' ? +inp.value : '';
        })).filter(s => s[0] !== '' || s[1] !== '');
        const err = GE.validateKnockoutSets(sets);
        if (err) { this.toast('⚠️ ' + err, 4000); return; }
        m.sets = sets; m.woWinner = null;
        GE.propagate(k); this._afterKo(t);
      });
      el.querySelectorAll('.gt-ko-wo').forEach(b => b.addEventListener('click', () => {
        const winnerId = b.dataset.w === 'a' ? m.a : m.b;
        const loserId = b.dataset.w === 'a' ? m.b : m.a;
        if (!window.confirm('Registrar vitória por W.O. de "' + this.teamName(t, winnerId) + '"?\n"' + this.teamName(t, loserId) + '" será desclassificada (CBT item 25).')) return;
        m.woWinner = winnerId; m.sets = [];
        GE.propagate(k); this._afterKo(t);
      }));
      const clr = el.querySelector('.gt-ko-clear');
      if (clr) clr.addEventListener('click', () => {
        m.sets = []; m.woWinner = null;
        GE.propagate(k); this._afterKo(t);
      });
    });
  }

  /** Impede alterar um jogo se a partida seguinte já tem resultado. */
  _nextHasResult(k, r, m) {
    const idx = k.rounds[r].matches.indexOf(m);
    const next = k.rounds[r + 1].matches[Math.floor(idx / 2)];
    return !!(next && ((next.sets && next.sets.length) || next.woWinner));
  }

  _afterKo(t) {
    t.phase = t.knockout.champion ? 'finished' : 'knockout';
    this.save(); this.render();
    if (t.knockout.champion) this.toast('🏆 Temos a dupla campeã: ' + this.esc(this.teamName(t, t.knockout.champion)) + '!', 5000);
  }

  /* ─── Compartilhar ───────────────────────────────────────────── */
  shareText(t) {
    const GE = this.GE;
    const map = GE.teamsMap(t);
    const SF = window.ShareFormat;
    const sections = [];
    (t.groups || []).forEach(g => {
      const lines = GE.groupStandings(g, map).map(r =>
        (r.wo ? '❌ W.O.' : SF.medal(r.position - 1)) + ' *' + this.teamName(t, r.id) + '* — ' + r.wins + 'V · SG ' + SF.signed(r.gameDiff));
      const played = g.matches.filter(m => m.finished);
      if (played.length) {
        lines.push('_Jogos:_');
        played.forEach(m => lines.push('▪️ ' + this.teamName(t, m.a) + '  ' + m.ga + ' x ' + m.gb + '  ' + this.teamName(t, m.b)));
      }
      sections.push({ title: '🔷 *GRUPO ' + g.name + '*', lines });
    });
    if (t.knockout) {
      t.knockout.rounds.forEach(round => {
        const games = round.matches.filter(m => !m.bye && m.a && m.b);
        if (!games.length) return;
        sections.push({
          title: '⚔️ *' + String(round.name).toUpperCase() + '*',
          lines: games.map(m => {
            const res = m.woWinner ? 'W.O.' : (m.sets || []).map(s => s[0] + '/' + s[1]).join(' ');
            return '▪️ ' + this.teamName(t, m.a) + '  x  ' + this.teamName(t, m.b) + (res ? '  (' + res + ')' : '');
          })
        });
      });
      if (t.knockout.champion) sections.push({ title: '🏆 *CAMPEÃ*', lines: ['🥇 *' + this.teamName(t, t.knockout.champion) + '*'] });
    }
    return SF.build({
      eventName: t.title,
      details: ['📋 Torneio de Grupos · ' + this.categoryLabel(t.category) + ' · ' + this.genderLabel(t.gender) + ' · ' + t.teams.length + ' duplas'],
      sections
    });
  }

  async share() {
    const t = this.current();
    if (!t) return;
    const text = this.shareText(t);
    try {
      await navigator.clipboard.writeText(text);
      this.toast('📋 Resultados copiados! Cole no WhatsApp.');
    } catch (e) {
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
    }
  }
}

window.GroupsUI = GroupsUI;
