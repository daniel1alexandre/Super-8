/**
 * SUPER BEACH TENNIS - MÓDULO DE INTERFACE (UI)
 */
class TournamentUI {
  constructor(stateManager) {
    this.sm = stateManager;
    this._selectedCategory = null;
    this._selectedFormat = null;
    this._selectedGender = 'masculino';
    this._roundsViewMode = 'single';
    this._matchupsViewMode = 'matrix';
    this._matchupsGenderFilter = 'all';
    this._matchupsSearchQuery = '';
    this._tvFilter = 'all';
    this._tvView = 'matches';
  }

  /* ─── TELAS PRINCIPAIS ─────────────────────────────── */

  showScreen(screen) {
    const sel = document.getElementById('screen-selection');
    const app = document.getElementById('screen-app');
    if (!sel || !app) return;
    const groups = document.getElementById('screen-groups');
    if (groups) groups.classList.add('sel-hidden');
    if (screen === 'selection') {
      sel.classList.remove('sel-hidden');
      app.classList.add('sel-hidden');
    } else {
      sel.classList.add('sel-hidden');
      app.classList.remove('sel-hidden');
    }
  }

  goToSelection() {
    this._selectedCategory = null;
    this._selectedFormat = null;
    this._selectedGender = 'masculino';
    this.showScreen('selection');
    this.renderActiveTournamentsList();
    this.renderCategoryCards();
    const stepFmt = document.getElementById('step-format');
    if (stepFmt) stepFmt.classList.add('sel-hidden');
    const stepCfg = document.getElementById('step-config');
    if (stepCfg) stepCfg.classList.add('sel-hidden');
    const cta = document.getElementById('sel-cta');
    if (cta) cta.classList.add('sel-hidden');

    const titleInput = document.getElementById('input-tournament-title');
    if (titleInput) {
      titleInput.value = '';
      titleInput.classList.remove('input-error');
    }
    const titleErr = document.getElementById('title-error-msg');
    if (titleErr) titleErr.style.display = 'none';

    this.updateActiveTournamentBanner();
    this.initGenderSelector();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  renderActiveTournamentsList() {
    const section = document.getElementById('sel-active-tournaments-section');
    const grid = document.getElementById('active-tournaments-grid');
    if (!section || !grid) return;

    const tournaments = this.sm.getTournaments();
    if (!tournaments || tournaments.length === 0) {
      section.classList.add('sel-hidden');
      return;
    }

    section.classList.remove('sel-hidden');
    grid.innerHTML = '';

    const { CATEGORIES, TOURNAMENT_FORMATS } = window.TournamentConfig;
    const activeId = this.sm.data ? this.sm.data.activeTournamentId : null;

    tournaments.forEach(tourn => {
      const cat = CATEGORIES.find(c => c.id === tourn.category) || {};
      const fmt = TOURNAMENT_FORMATS[tourn.format] || {};
      const isCurrent = tourn.id === activeId;

      let completed = 0, total = 0;
      if (tourn.rounds) {
        tourn.rounds.forEach(r => r.matches.forEach(m => {
          if (!m.isByeMatch) { total++; if (m.finished) completed++; }
        }));
      }

      const card = document.createElement('div');
      card.className = 'active-tournament-card' + (isCurrent ? ' current' : '');
      card.innerHTML =
        '<div class="active-tourn-header">' +
          '<div class="active-tourn-icon" style="background:' + (cat.gradient || 'var(--accent-orange)') + ';">' + (cat.icon || '🎾') + '</div>' +
          '<div class="active-tourn-details">' +
            '<h3 class="active-tourn-title">' + (tourn.title || (fmt.name + ' · ' + cat.label)) + '</h3>' +
            '<div class="active-tourn-meta">' +
              '<span class="active-tourn-status ' + (tourn.started ? 'playing' : 'setup') + '">' +
                (tourn.started ? '⚔️ Em andamento (' + completed + '/' + total + ')' : '👥 Inscrição') +
              '</span>' +
              '<span>&middot;</span>' +
              '<span>' + (tourn.players ? tourn.players.length : 0) + ' ' + (cat.playerLabel || 'atletas') + '</span>' +
              (tourn.createdByUsername ? '<span>&middot;</span><span class="active-tourn-creator" title="Criador deste torneio">👤 ' + tourn.createdByUsername + '</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="active-tourn-footer">' +
          '<button type="button" class="btn btn-secondary btn-sm btn-open-tourn">' +
            'Abrir Torneio &rarr;' +
          '</button>' +
          '<button type="button" class="btn btn-danger-outline btn-sm btn-delete-tourn" title="Excluir este torneio">' +
            '🗑️' +
          '</button>' +
        '</div>';

      card.querySelector('.btn-open-tourn').addEventListener('click', () => {
        this.openTournament(tourn.id);
      });

      card.querySelector('.btn-delete-tourn').addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.handleDeleteTournamentRequest) {
          window.handleDeleteTournamentRequest(tourn.id, tourn.title);
        }
      });

      grid.appendChild(card);
    });
  }

  renderTournamentSwitcher() {
    const select = document.getElementById('select-tournament-switcher');
    const wrap = document.getElementById('tournament-switcher-wrap');
    if (!select || !wrap) return;

    const tournaments = this.sm.getTournaments();
    if (!tournaments || tournaments.length === 0) {
      wrap.style.display = 'none';
      return;
    }

    wrap.style.display = 'flex';
    select.innerHTML = '';
    const activeId = this.sm.data ? this.sm.data.activeTournamentId : null;

    tournaments.forEach(tourn => {
      const opt = document.createElement('option');
      opt.value = tourn.id;
      const statusIcon = tourn.started ? '⚔️ ' : '👥 ';
      const auth = window.authManager;
      const creatorSuffix = (auth && auth.isAdmin() && tourn.createdByUsername) ? ' [' + tourn.createdByUsername + ']' : '';
      opt.textContent = statusIcon + (tourn.title || 'Torneio') + creatorSuffix;
      if (tourn.id === activeId) opt.selected = true;
      select.appendChild(opt);
    });
  }

  openTournament(tournamentId) {
    const tourn = this.sm.switchTournament(tournamentId);
    if (!tourn) return;
    this._selectedCategory = tourn.category;
    this._selectedFormat = tourn.format;
    this.showScreen('app');
    this.updateAppHeader();
    this.renderPlayersSetup();
    if (tourn.started) {
      this.renderRoundsNav();
      this.renderMatches();
      this.renderLeaderboard();
      this.switchTab('matches');
    } else {
      this.switchTab('setup');
    }
    this.updateHeaderProgress();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateActiveTournamentBanner() {
    const banner = document.getElementById('sel-active-banner');
    const textEl = document.getElementById('sel-active-text');
    if (!banner || !textEl) return;

    const { category, format, started, players } = this.sm.state;
    if (category && format && (started || (players && players.length > 0))) {
      const { CATEGORIES, TOURNAMENT_FORMATS } = window.TournamentConfig;
      const cat = CATEGORIES.find(c => c.id === category);
      const fmt = TOURNAMENT_FORMATS[format];
      if (cat && fmt) {
        textEl.innerHTML = '<strong>' + fmt.name + '</strong> &middot; ' + cat.label + ' ' +
          (started ? '<span style="color:var(--accent-orange)">(Em andamento)</span>' : '<span style="color:var(--text-secondary)">(Configurado)</span>');
        banner.classList.remove('sel-hidden');
        return;
      }
    }
    banner.classList.add('sel-hidden');
  }

  showToast(message, duration = 3200) {
    let toast = document.getElementById('app-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'app-toast';
      toast.className = 'toast-notification';
      document.body.appendChild(toast);
    }
    toast.innerHTML = message;
    toast.classList.add('show');
    clearTimeout(this._toastTimeout);
    this._toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, duration);
  }

  init() {
    this.initRoundsModeToggle();
    this.initMatchupsEvents();
    this.initTvModeEvents();
    const active = this.sm.getActiveTournament();
    if (!active || active.phase === 'selection') {
      this.goToSelection();
    } else {
      this.openTournament(active.id);
    }
  }

  /* ─── TELA DE SELEÇÃO ───────────────────────────────── */

  setupGenderOptionsForCategory(categoryId) {
    const grid = document.getElementById('gender-selector-grid');
    if (!grid) return;
    const btns = grid.querySelectorAll('.gender-btn-option');

    if (categoryId === 'mistas') {
      this._selectedGender = 'misto';
      btns.forEach(b => {
        const isMisto = b.dataset.gender === 'misto';
        b.classList.toggle('active', isMisto);
        b.style.display = isMisto ? 'flex' : 'none';
      });
    } else {
      if (this._selectedGender === 'misto') this._selectedGender = 'masculino';
      btns.forEach(b => {
        b.style.display = 'flex';
        b.classList.toggle('active', b.dataset.gender === this._selectedGender);
      });
    }
  }

  initGenderSelector() {
    const grid = document.getElementById('gender-selector-grid');
    if (!grid || this._genderInitDone) return;
    this._genderInitDone = true;

    grid.querySelectorAll('.gender-btn-option').forEach(btn => {
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.gender-btn-option').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this._selectedGender = btn.dataset.gender;
        if (this._selectedCategory && this._selectedFormat) {
          const { CATEGORIES, TOURNAMENT_FORMATS } = window.TournamentConfig;
          const cat = CATEGORIES.find(c => c.id === this._selectedCategory);
          const fmt = TOURNAMENT_FORMATS[this._selectedFormat];
          if (cat && fmt) this.renderSelectionSummary(cat, fmt);
        }
      });
    });

    const titleInput = document.getElementById('input-tournament-title');
    if (titleInput) {
      titleInput.addEventListener('input', () => {
        titleInput.classList.remove('input-error');
        const err = document.getElementById('title-error-msg');
        if (err) err.style.display = 'none';
        if (this._selectedCategory && this._selectedFormat) {
          const { CATEGORIES, TOURNAMENT_FORMATS } = window.TournamentConfig;
          const cat = CATEGORIES.find(c => c.id === this._selectedCategory);
          const fmt = TOURNAMENT_FORMATS[this._selectedFormat];
          if (cat && fmt) this.renderSelectionSummary(cat, fmt);
        }
      });
    }
  }

  renderCategoryCards() {
    const grid = document.getElementById('category-grid');
    if (!grid) return;
    const { CATEGORIES } = window.TournamentConfig;
    grid.innerHTML = '';

    CATEGORIES.forEach(cat => {
      const card = document.createElement('div');
      card.className = 'sel-category-card' + (this._selectedCategory === cat.id ? ' selected' : '');
      card.style.setProperty('--card-color', cat.color);
      card.style.setProperty('--card-glow', cat.borderColor);

      card.innerHTML =
        '<div class="sel-cat-icon-wrap" style="font-size:2.6rem;width:68px;height:68px;border-radius:16px;display:flex;align-items:center;justify-content:center;background:' + cat.gradient + ';margin-bottom:0.25rem;">' + cat.icon + '</div>' +
        '<div class="sel-category-name">' + cat.label + '</div>' +
        '<div class="sel-category-desc">' + cat.description.replace(/\n/g, '<br>') + '</div>';

      card.addEventListener('click', () => {
        document.querySelectorAll('.sel-category-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this._selectedCategory = cat.id;

        // Mistas: formato único — pular direto para o Passo 3
        if (cat.singleFormat) {
          this._selectedFormat = cat.singleFormat;
          this.setupGenderOptionsForCategory(cat.id);
          const { TOURNAMENT_FORMATS } = window.TournamentConfig;
          const fmt = TOURNAMENT_FORMATS[cat.singleFormat];
          document.getElementById('step-format').classList.add('sel-hidden');
          const stepCfg = document.getElementById('step-config');
          if (stepCfg) stepCfg.classList.remove('sel-hidden');
          this.renderSelectionSummary(cat, fmt);
          const cta = document.getElementById('sel-cta');
          cta.classList.remove('sel-hidden');
          stepCfg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          this._selectedFormat = null;
          this.setupGenderOptionsForCategory(cat.id);
          this.renderFormatCards(cat);
          const stepFmt = document.getElementById('step-format');
          stepFmt.classList.remove('sel-hidden');
          const stepCfg = document.getElementById('step-config');
          if (stepCfg) stepCfg.classList.add('sel-hidden');
          document.getElementById('sel-cta').classList.add('sel-hidden');
          stepFmt.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });

      grid.appendChild(card);
    });
  }

  renderFormatCards(cat) {
    const grid = document.getElementById('format-grid');
    if (!grid) return;
    const { TOURNAMENT_FORMATS, CATEGORY_FORMATS } = window.TournamentConfig;
    grid.innerHTML = '';

    const allowedIds = CATEGORY_FORMATS[cat.id] || Object.keys(TOURNAMENT_FORMATS);

    allowedIds.forEach(fmtId => {
      const fmt = TOURNAMENT_FORMATS[fmtId];
      if (!fmt) return;

      const card = document.createElement('div');
      card.className = 'sel-format-card' + (fmt.featured ? ' featured' : '') +
        (this._selectedFormat === fmtId ? ' selected' : '');
      card.style.setProperty('--active-color', cat.color);
      card.innerHTML =
        '<div class="sel-format-numeral" style="color:' + cat.color + ';">' + fmt.numeral + '</div>' +
        '<div class="sel-format-name">' + fmt.name + '</div>' +
        '<div class="sel-format-desc">' + fmt.description + '</div>';

      card.addEventListener('click', () => {
        document.querySelectorAll('.sel-format-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this._selectedFormat = fmt.id;
        const stepCfg = document.getElementById('step-config');
        if (stepCfg) stepCfg.classList.remove('sel-hidden');
        this.renderSelectionSummary(cat, fmt);
        const cta = document.getElementById('sel-cta');
        cta.classList.remove('sel-hidden');
        stepCfg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      grid.appendChild(card);
    });
  }

  renderSelectionSummary(cat, fmt) {
    const box = document.getElementById('sel-summary-card');
    if (!box) return;

    const titleInput = document.getElementById('input-tournament-title');
    const enteredTitle = titleInput ? titleInput.value.trim() : '';

    const genderLabel = this._selectedGender === 'feminino' ? '👩 Feminino' : this._selectedGender === 'misto' ? '🔀 Misto' : '👨 Masculino';

    const pLabel = (cat.id === 'duplas') ? 'Dupla' : (this._selectedGender === 'feminino' ? 'Atleta' : cat.playerLabel);
    const playersLabel = fmt.isMixed
      ? (fmt.playersPerGender || 8) + ' Homens + ' + (fmt.playersPerGender || 8) + ' Mulheres'
      : fmt.players + ' ' + pLabel + (fmt.players > 1 ? 's' : '');

    box.innerHTML =
      '<div class="summary-item"><span class="summary-label">Título</span><span class="summary-value" style="color:var(--text-primary);max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (enteredTitle || '<em>(Definir título...)</em>') + '</span></div>' +
      '<div class="summary-divider"></div>' +
      '<div class="summary-item"><span class="summary-label">Gênero</span><span class="summary-value">' + genderLabel + '</span></div>' +
      '<div class="summary-divider"></div>' +
      '<div class="summary-item"><span class="summary-label">Categoria</span><span class="summary-value">' + cat.icon + ' ' + cat.label + '</span></div>' +
      '<div class="summary-divider"></div>' +
      '<div class="summary-item"><span class="summary-label">Formato</span><span class="summary-value" style="color:' + cat.color + '">' + fmt.name + '</span></div>' +
      '<div class="summary-divider"></div>' +
      '<div class="summary-item"><span class="summary-label">Participantes</span><span class="summary-value">' + playersLabel + '</span></div>';
  }

  /* ─── NAVEGAÇÃO / ABAS ──────────────────────────────── */

  switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(btn =>
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId));
    document.querySelectorAll('.tab-pane').forEach(pane =>
      pane.classList.toggle('active', pane.id === 'tab-' + tabId));
    if (tabId === 'leaderboard') this.renderLeaderboard();
    if (tabId === 'matches') this.renderMatches();
    if (tabId === 'matchups') this.renderMatchups();
  }

  updateAppHeader() {
    this.renderTournamentSwitcher();
    const active = this.sm.getActiveTournament();
    if (!active) return;
    const { TOURNAMENT_FORMATS, CATEGORIES } = window.TournamentConfig;
    const fmt = TOURNAMENT_FORMATS[active.format];
    const cat = CATEGORIES.find(c => c.id === active.category);
    if (!fmt || !cat) return;

    const g = active.gender || 'masculino';
    const genderLabel = g === 'feminino' ? '👩 Feminino' : g === 'misto' ? '🔀 Misto' : '👨 Masculino';
    const isMixed = !!fmt.isMixed;

    const titleEl       = document.getElementById('app-title-dyn');
    const subtitleEl    = document.getElementById('app-subtitle-dyn');
    const leaderTitle   = document.getElementById('leaderboard-title');
    const leaderCol     = document.getElementById('leaderboard-col-player');
    const setupTitle    = document.getElementById('setup-title');
    const setupDesc     = document.getElementById('setup-desc');
    const setupInfo     = document.getElementById('setup-info-text');

    if (titleEl) {
      titleEl.innerHTML = active.title || ('SUPER <span>BT</span>');
    }
    if (subtitleEl) {
      subtitleEl.textContent = 'DB Eventos · ' + fmt.name + ' · ' + cat.label + ' · ' + genderLabel;
    }
    if (leaderTitle) {
      leaderTitle.textContent = isMixed
        ? 'Classificação Mistas · ' + fmt.name
        : 'Classificação Geral · ' + (active.title || cat.label);
    }
    if (leaderCol) {
      leaderCol.textContent = (cat.id === 'duplas') ? 'Dupla' : (g === 'feminino' ? 'Atleta' : 'Atleta');
    }

    if (setupTitle) {
      setupTitle.textContent = isMixed
        ? 'Inscrição dos Atletas — ' + fmt.name
        : 'Inscrição: ' + (active.title || (fmt.players + ' Participantes'));
    }
    if (setupDesc) {
      setupDesc.textContent = isMixed
        ? 'Insira os nomes dos ' + fmt.playersPerGender + ' Homens e ' + fmt.playersPerGender + ' Mulheres que disputarão o torneio.'
        : 'Insira os nomes dos participantes de ' + (active.title || fmt.name) + ' (' + genderLabel + ').';
    }
    if (setupInfo) {
      if (isMixed) {
        setupInfo.innerHTML = '<strong>' + fmt.name + ':</strong> ' + fmt.playersPerGender + ' Homens + ' + fmt.playersPerGender + ' Mulheres · ' + fmt.rounds + ' rodadas · ' + fmt.courts + (fmt.courts > 1 ? ' quadras' : ' quadra') + ' por rodada · Duplas mistas rotativas' + (fmt.playersPerGender % 2 ? ' · 1 homem e 1 mulher folgam por rodada' : '') + '.';
      } else if (active.category === 'duplas') {
        const nr = fmt.players % 2 === 0 ? fmt.players - 1 : fmt.players;
        setupInfo.innerHTML = '<strong>' + (active.title || fmt.name) + ':</strong> ' + fmt.players + ' duplas · ' + nr + ' rodadas · ' + genderLabel;
      } else {
        const nr = fmt.players % 2 === 0 ? fmt.players - 1 : fmt.players;
        setupInfo.innerHTML = '<strong>' + (active.title || fmt.name) + ':</strong> ' + fmt.players + ' atletas · ' + nr + ' rodadas · Duplas rotativas · ' + genderLabel;
      }
    }
  }

  /* ─── SETUP DE JOGADORES ────────────────────────────── */

  renderPlayersSetup() {
    const container = document.getElementById('players-input-grid');
    if (!container) return;
    container.innerHTML = '';

    const active = this.sm.getActiveTournament();
    if (!active) return;
    const { CATEGORIES, TOURNAMENT_FORMATS } = window.TournamentConfig;
    const cat = CATEGORIES.find(c => c.id === active.category) || {};
    const fmt = TOURNAMENT_FORMATS[active.format] || {};
    const players = active.players || [];
    const isMixed = !!fmt.isMixed;
    const g = active.gender || 'masculino';

    if (isMixed) {
      // ── Seção Homens ──────────────────────────────────
      const menSection = document.createElement('div');
      menSection.className = 'gender-section gender-men';
      menSection.innerHTML =
        '<div class="gender-section-header">' +
          '<span class="gender-badge men">👨 Homens</span>' +
          '<span class="gender-count">' + (fmt.playersPerGender || 8) + ' atletas</span>' +
        '</div>' +
        '<div class="gender-players-grid" id="men-players-grid"></div>';
      container.appendChild(menSection);

      const menGrid = menSection.querySelector('#men-players-grid');
      players.filter(p => p.gender === 'm').forEach((p, idx) => {
        const card = document.createElement('div');
        card.className = 'player-card-input';
        card.innerHTML =
          '<div class="player-number-badge men-badge">' + (idx + 1) + '</div>' +
          '<div class="player-input-wrapper">' +
            '<label class="player-input-label">Homem ' + (idx + 1) + '</label>' +
            '<input type="text" class="player-name-input" data-index="' + players.indexOf(p) + '" data-id="' + p.id + '" data-gender="m" value="' + p.name + '" placeholder="Nome do Atleta" maxlength="30" />' +
          '</div>';
        menGrid.appendChild(card);
      });

      // ── Seção Mulheres ────────────────────────────────
      const womenSection = document.createElement('div');
      womenSection.className = 'gender-section gender-women';
      womenSection.innerHTML =
        '<div class="gender-section-header">' +
          '<span class="gender-badge women">👩 Mulheres</span>' +
          '<span class="gender-count">' + (fmt.playersPerGender || 8) + ' atletas</span>' +
        '</div>' +
        '<div class="gender-players-grid" id="women-players-grid"></div>';
      container.appendChild(womenSection);

      const womenGrid = womenSection.querySelector('#women-players-grid');
      players.filter(p => p.gender === 'f').forEach((p, idx) => {
        const card = document.createElement('div');
        card.className = 'player-card-input';
        card.innerHTML =
          '<div class="player-number-badge women-badge">' + (idx + 1) + '</div>' +
          '<div class="player-input-wrapper">' +
            '<label class="player-input-label">Mulher ' + (idx + 1) + '</label>' +
            '<input type="text" class="player-name-input" data-index="' + players.indexOf(p) + '" data-id="' + p.id + '" data-gender="f" value="' + p.name + '" placeholder="Nome da Atleta" maxlength="30" />' +
          '</div>';
        womenGrid.appendChild(card);
      });

    } else {
      // ── Individual / Duplas Fixas (modo padrão) ───────
      const playerLabelText = (active.category === 'duplas') ? 'Dupla' : (g === 'feminino' ? 'Atleta' : 'Atleta');
      const placeholderText = (active.category === 'duplas') ? 'Ex: Carlos & Bruna' : (g === 'feminino' ? 'Nome da Atleta' : 'Nome do Atleta');

      players.forEach((p, idx) => {
        const card = document.createElement('div');
        card.className = 'player-card-input';
        card.innerHTML =
          '<div class="player-number-badge">' + (idx + 1) + '</div>' +
          '<div class="player-input-wrapper">' +
            '<label class="player-input-label">' + playerLabelText + ' ' + (idx + 1) + '</label>' +
            '<input type="text" class="player-name-input" data-index="' + idx + '" value="' + p.name + '" placeholder="' + placeholderText + '" maxlength="30" />' +
          '</div>';
        container.appendChild(card);
      });
    }

    this.updateAppHeader();
  }

  /* ─── MODO DE VISUALIZAÇÃO DAS RODADAS ─────────────── */

  initRoundsModeToggle() {
    if (this._modeToggleInitDone) return;
    this._modeToggleInitDone = true;

    const btnSingle = document.getElementById('btn-mode-single-round');
    const btnAll    = document.getElementById('btn-mode-all-rounds');
    const btnQuick  = document.getElementById('btn-quick-view-all');

    if (btnSingle) {
      btnSingle.addEventListener('click', () => this.setRoundsViewMode('single'));
    }
    if (btnAll) {
      btnAll.addEventListener('click', () => this.setRoundsViewMode('all'));
    }
    if (btnQuick) {
      btnQuick.addEventListener('click', () => {
        this.setRoundsViewMode('all');
        const viewAll = document.getElementById('view-all-rounds');
        if (viewAll) viewAll.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  setRoundsViewMode(mode) {
    this._roundsViewMode = mode;
    const btnSingle  = document.getElementById('btn-mode-single-round');
    const btnAll     = document.getElementById('btn-mode-all-rounds');
    const viewSingle = document.getElementById('view-single-round');
    const viewAll    = document.getElementById('view-all-rounds');

    if (mode === 'all') {
      if (btnSingle) btnSingle.classList.remove('active');
      if (btnAll) btnAll.classList.add('active');
      if (viewSingle) viewSingle.classList.add('sel-hidden');
      if (viewAll) viewAll.classList.remove('sel-hidden');
      this.renderAllRoundsOverview();
    } else {
      if (btnSingle) btnSingle.classList.add('active');
      if (btnAll) btnAll.classList.remove('active');
      if (viewSingle) viewSingle.classList.remove('sel-hidden');
      if (viewAll) viewAll.classList.add('sel-hidden');
      this.renderRoundsNav();
      this.renderMatches();
    }
  }

  renderAllRoundsOverview() {
    const grid = document.getElementById('all-rounds-grid');
    const badge = document.getElementById('all-rounds-count-badge');
    if (!grid) return;

    const rounds = this.sm.state.rounds || [];
    if (badge) badge.textContent = rounds.length + ' Rodadas';

    if (!this.sm.state.started || !rounds.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;color:var(--text-secondary);"><h3>Nenhum jogo em andamento</h3><p style="margin-top:.5rem">Cadastre os participantes e clique em <strong>Iniciar Torneio</strong>.</p></div>';
      return;
    }

    const { TOURNAMENT_FORMATS } = window.TournamentConfig;
    const fmt = TOURNAMENT_FORMATS[this.sm.state.format] || {};
    const category = this.sm.state.category;
    const currentRound = this.sm.state.currentRound || 1;

    let html = '';
    rounds.forEach(rd => {
      const isCurrent = rd.round === currentRound;
      const isCompleted = rd.matches.length > 0 && rd.matches.every(m => m.finished || m.isByeMatch);
      const hasAnyFinished = rd.matches.some(m => m.finished);
      const statusText = isCompleted ? '✓ Concluída' : (hasAnyFinished ? '⚡ Em andamento' : '⏳ A disputar');
      const statusClass = isCompleted ? 'concluida' : (hasAnyFinished ? 'em-andamento' : 'pendente');

      let matchesHtml = '';
      rd.matches.forEach(m => {
        const isBye = !!m.isByeMatch;
        const teamALabel = this._teamLabel(m.teamA, category, fmt);
        const teamBLabel = isBye ? '<span class="overview-bye-text">— Folga (BYE) —</span>' : this._teamLabel(m.teamB, category, fmt);
        const isFin = isBye || !!m.finished;
        const winnerA = !isBye && isFin && m.scoreA > m.scoreB;
        const winnerB = !isBye && isFin && m.scoreB > m.scoreA;

        if (isBye) {
          matchesHtml +=
            '<div class="overview-match-item overview-match-item--bye">' +
              '<div class="overview-match-court-line">' +
                '<span class="overview-court-pill overview-court-pill--bye">💤 Folga / BYE</span>' +
                '<span class="overview-status-text overview-status--bye">✓ Passou de Bye</span>' +
              '</div>' +
              '<div class="overview-teams-row">' +
                '<div class="overview-team-side team-a overview-team--bye-active">' +
                  '<span class="overview-team-names">' + teamALabel + '</span>' +
                '</div>' +
                '<div class="overview-vs-block">' +
                  '<span class="overview-score-display overview-score--bye">BYE</span>' +
                '</div>' +
                '<div class="overview-team-side team-b overview-team--bye-ghost">' +
                  '<span class="overview-team-names text-muted">— Folga —</span>' +
                '</div>' +
              '</div>' +
            '</div>';
        } else {
          matchesHtml +=
            '<div class="overview-match-item ' + (isFin ? 'finished' : '') + '">' +
              '<div class="overview-match-court-line">' +
                '<span class="overview-court-pill">' + m.court + '</span>' +
                (fmt.isMixed ? '<span class="mixed-badge">🔀 Mistas</span>' : '') +
                '<span class="overview-status-text ' + (isFin ? 'concluida' : 'pendente') + '">' +
                  (isFin ? '✓ Finalizada' : 'A disputar') +
                '</span>' +
              '</div>' +
              '<div class="overview-teams-row">' +
                '<div class="overview-team-side team-a ' + (winnerA ? 'winner' : '') + '">' +
                  '<span class="overview-team-names">' + teamALabel + '</span>' +
                '</div>' +
                '<div class="overview-vs-block">' +
                  '<span class="overview-score-display ' + (isFin ? 'finished' : 'pending') + '">' +
                    (isFin ? (m.scoreA + ' &times; ' + m.scoreB) : '— &times; —') +
                  '</span>' +
                '</div>' +
                '<div class="overview-team-side team-b ' + (winnerB ? 'winner' : '') + '">' +
                  '<span class="overview-team-names">' + teamBLabel + '</span>' +
                '</div>' +
              '</div>' +
            '</div>';
        }
      });

      let byeHtml = '';
      if (rd.byePlayers && rd.byePlayers.length > 0) {
        byeHtml =
          '<div class="overview-bye-box">' +
            '<span class="bye-label">💤 Folga:</span> ' +
            rd.byePlayers.map(p => '<span class="bye-player-chip">' + p.name + '</span>').join(' ') +
          '</div>';
      }

      html +=
        '<div class="round-overview-card ' + (isCurrent ? 'active-round' : '') + ' ' + (isCompleted ? 'completed-round' : '') + '">' +
          '<div class="round-overview-header">' +
            '<div class="round-overview-title">' +
              '<span class="round-overview-badge">Rodada ' + rd.round + '</span>' +
              '<span class="round-overview-status ' + statusClass + '">' + statusText + '</span>' +
            '</div>' +
            '<button type="button" class="btn btn-sm btn-secondary btn-jump-round" data-round="' + rd.round + '" title="Abrir a Rodada ' + rd.round + '">' +
              '🎯 Pontuar Rodada &rarr;' +
            '</button>' +
          '</div>' +
          '<div class="overview-matches-list">' +
            matchesHtml +
          '</div>' +
          byeHtml +
        '</div>';
    });

    grid.innerHTML = html;

    grid.querySelectorAll('.btn-jump-round').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const roundNum = parseInt(e.currentTarget.dataset.round);
        if (roundNum) {
          this.sm.setCurrentRound(roundNum);
          this.setRoundsViewMode('single');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  /* ─── RODADAS ──────────────────────────────────────── */

  renderRoundsNav() {
    const container = document.getElementById('rounds-nav-buttons');
    if (!container || !this.sm.state.rounds) return;
    container.innerHTML = '';
    const currentRound = this.sm.state.currentRound || 1;

    this.sm.state.rounds.forEach(rd => {
      const isCompleted = rd.matches.length > 0 && rd.matches.every(m => m.finished || m.isByeMatch);
      const btn = document.createElement('button');
      btn.className = 'round-pill-btn' + (currentRound === rd.round ? ' active' : '') + (isCompleted ? ' completed' : '');
      btn.innerHTML = 'R' + rd.round + (isCompleted ? ' ✓' : '');
      btn.addEventListener('click', () => {
        this.sm.setCurrentRound(rd.round);
        this.renderRoundsNav();
        this.renderMatches();
      });
      container.appendChild(btn);
    });

    const statusEl = document.getElementById('round-status-text');
    if (statusEl) statusEl.textContent = 'Rodada ' + currentRound + ' de ' + this.sm.state.rounds.length;
  }

  /* ─── PARTIDAS ─────────────────────────────────────── */

  _teamLabel(team, category, fmt) {
    if (!team || !team.length) return '—';
    if (category === 'duplas') return team[0].name;
    if (fmt && fmt.isMixed) {
      // Mistas: (Homem & Mulher)
      const man   = team.find(p => p.gender === 'm');
      const woman = team.find(p => p.gender === 'f');
      const manName   = man   ? '<span class="gender-tag men-tag">👨</span> ' + man.name   : '';
      const womanName = woman ? '<span class="gender-tag women-tag">👩</span> ' + woman.name : '';
      return manName + (manName && womanName ? ' &amp; ' : '') + womanName;
    }
    if (team.length === 1) return team[0].name;
    return team.map(p => p.name).join(' &amp; ');
  }

  renderMatches() {
    const container = document.getElementById('matches-grid');
    if (!container) return;

    if (!this.sm.state.started || !this.sm.state.rounds || !this.sm.state.rounds.length) {
      container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;color:var(--text-secondary);"><h3>Nenhum jogo em andamento</h3><p style="margin-top:.5rem">Cadastre os participantes e clique em <strong>Iniciar Torneio</strong>.</p></div>';
      return;
    }

    const currentRound = this.sm.state.currentRound || 1;
    const roundData = this.sm.state.rounds.find(r => r.round === currentRound);
    if (!roundData) return;

    const { TOURNAMENT_FORMATS } = window.TournamentConfig;
    const fmt = TOURNAMENT_FORMATS[this.sm.state.format] || {};
    const category = this.sm.state.category;

    container.innerHTML = '';

    // ── Cabeçalho de Mapa de Quadras ──────────────────────
    const mapHeader = document.createElement('div');
    mapHeader.className = 'courts-map-header';
    mapHeader.innerHTML =
      '<div class="courts-map-title">' +
        '<span class="courts-map-icon">🏟️</span>' +
        '<span>Mapa de Quadras — Rodada ' + currentRound + '</span>' +
      '</div>' +
      '<div class="courts-map-legend">' +
        '<span class="cm-legend-item cm-pending">⏳ Aguardando</span>' +
        '<span class="cm-legend-item cm-done">✓ Finalizada</span>' +
        '<span class="cm-legend-item cm-editing">✏️ Editando</span>' +
      '</div>';
    container.appendChild(mapHeader);

    // ── Grid de Quadras ──────────────────────────────────
    const courtsGrid = document.createElement('div');
    courtsGrid.className = 'courts-map-grid';
    container.appendChild(courtsGrid);

    roundData.matches.forEach(match => {
      const isBye = !!match.isByeMatch;
      const isFinished = !!match.finished;
      const isEditing  = !isBye && !!match.isEditing;
      const isLocked   = isBye || (isFinished && !isEditing);
      const isTeamAWinner = !isBye && isFinished && match.scoreA > match.scoreB;
      const isTeamBWinner = !isBye && isFinished && match.scoreB > match.scoreA;

      const teamALabel = this._teamLabel(match.teamA, category, fmt);
      const teamBLabel = isBye ? '<span class="bye-ghost-label">💤 Folga (BYE)</span>' : this._teamLabel(match.teamB, category, fmt);

      // ── Tile da Quadra (court map tile) ────────────────
      const tile = document.createElement('div');
      const tileState = isBye ? 'bye' : isEditing ? 'editing' : isFinished ? 'done' : 'pending';
      tile.className = 'court-tile court-tile--' + tileState + (isBye ? ' court-tile--bye-match' : '') + (fmt.isMixed ? ' mixed-match' : '');

      if (isBye) {
        tile.innerHTML =
          // Cabeçalho especial da folga
          '<div class="court-tile__header court-tile__header--bye">' +
            '<span class="court-tile__badge court-tile__badge--bye">💤 Folga / BYE</span>' +
            '<span class="court-tile__status court-tile__status--bye">💤 Passou de Bye</span>' +
          '</div>' +
          // Superfície da quadra com destaque visual de folga
          '<div class="court-tile__surface court-tile__surface--bye">' +
            '<div class="court-bye-banner">' +
              '<div class="court-bye-icon">☕</div>' +
              '<div class="court-bye-text-group">' +
                '<strong class="court-bye-heading">FOLGA NESTA RODADA</strong>' +
                '<span class="court-bye-subtext">Classificado automaticamente sem necessidade de jogo</span>' +
              '</div>' +
            '</div>' +
            // Time A (Em folga)
            '<div class="court-side court-side--a court-side--bye-active">' +
              '<div class="court-bye-side-label">Atleta / Dupla em Folga:</div>' +
              '<div class="court-team-names court-team-names--bye">' + teamALabel + '</div>' +
              '<div class="court-score-wrap">' +
                '<input type="text" class="score-input court-score-input score-locked score-disabled" value="BYE" readonly disabled title="Folga na Rodada" />' +
              '</div>' +
            '</div>' +
            // Linha central com rede neutra
            '<div class="court-net court-net--bye"><div class="court-net-line court-net-line--bye"></div></div>' +
            // Time B (Sem adversário)
            '<div class="court-side court-side--b court-side--bye-ghost">' +
              '<div class="court-team-names text-muted"><span class="bye-opponent-text">— Folga Automática (Sem Adversário) —</span></div>' +
              '<div class="court-score-wrap">' +
                '<input type="text" class="score-input court-score-input score-locked score-disabled" value="—" readonly disabled title="Sem Adversário" />' +
              '</div>' +
            '</div>' +
          '</div>' +
          // Rodapé desabilitado
          '<div class="court-tile__footer court-tile__footer--bye">' +
            '<button type="button" class="btn btn-secondary btn-bye-disabled" disabled title="Confronto de folga concluído">' +
              '💤 Passou de Bye (Folga Concluída)' +
            '</button>' +
          '</div>';
      } else {
        tile.innerHTML =
          // Cabeçalho da quadra
          '<div class="court-tile__header">' +
            '<span class="court-tile__badge">' + match.court + '</span>' +
            (fmt.isMixed ? '<span class="mixed-badge">🔀 Mistas</span>' : '') +
            '<span class="court-tile__status">' +
              (isFinished ? (isEditing ? '✏️ Editando...' : '✓ Finalizada') : '⏳ Aguardando') +
            '</span>' +
          '</div>' +
          // Superfície da quadra
          '<div class="court-tile__surface">' +
            // Linha central e rede
            '<div class="court-net"><div class="court-net-line"></div></div>' +
            // Time A
            '<div class="court-side court-side--a ' + (isTeamAWinner ? 'winner-side' : '') + '">' +
              '<div class="court-team-names">' + teamALabel + '</div>' +
              '<div class="court-score-wrap">' +
                '<input type="number" min="0" max="99" ' +
                  'class="score-input court-score-input ' + (isLocked ? 'score-locked' : '') + '" ' +
                  'id="inp-a-' + match.id + '" data-match="' + match.id + '" data-team="A" ' +
                  'value="' + match.scoreA + '" ' + (isLocked ? 'readonly' : '') + ' />' +
              '</div>' +
            '</div>' +
            // Time B
            '<div class="court-side court-side--b ' + (isTeamBWinner ? 'winner-side' : '') + '">' +
              '<div class="court-team-names">' + teamBLabel + '</div>' +
              '<div class="court-score-wrap">' +
                '<input type="number" min="0" max="99" ' +
                  'class="score-input court-score-input ' + (isLocked ? 'score-locked' : '') + '" ' +
                  'id="inp-b-' + match.id + '" data-match="' + match.id + '" data-team="B" ' +
                  'value="' + match.scoreB + '" ' + (isLocked ? 'readonly' : '') + ' />' +
              '</div>' +
            '</div>' +
          '</div>' +
          // Rodapé
          '<div class="court-tile__footer">' +
            (isLocked
              ? '<button class="btn btn-secondary btn-edit-match" data-match="' + match.id + '">✏️ Editar</button>'
              : '<button class="btn btn-primary btn-save-match" data-match="' + match.id + '">💾 Salvar Resultado</button>') +
          '</div>';

        // ── Eventos apenas para jogos normais ──
        tile.querySelectorAll('.score-input:not(.score-locked)').forEach(inp => {
          inp.addEventListener('focus', e => {
            e.target.value = '';
          });
          inp.addEventListener('blur', e => {
            if (e.target.value === '') e.target.value = '0';
          });
        });

        tile.querySelectorAll('.score-input').forEach(inp => {
          inp.addEventListener('change', e => {
            const mId = e.currentTarget.dataset.match;
            const inpA = tile.querySelector('#inp-a-' + mId);
            const inpB = tile.querySelector('#inp-b-' + mId);
            inpA.value = Math.max(0, parseInt(inpA.value) || 0);
            inpB.value = Math.max(0, parseInt(inpB.value) || 0);
            this.sm.updateMatchScore(currentRound, mId, parseInt(inpA.value), parseInt(inpB.value));
          });
        });

        const saveBtn = tile.querySelector('.btn-save-match');
        if (saveBtn) {
          saveBtn.addEventListener('click', () => {
            const inpA = tile.querySelector('#inp-a-' + match.id);
            const inpB = tile.querySelector('#inp-b-' + match.id);
            this.sm.saveMatchResult(currentRound, match.id, parseInt(inpA.value) || 0, parseInt(inpB.value) || 0);
            this.renderMatches(); this.renderLeaderboard(); this.renderRoundsNav(); this.updateHeaderProgress();
            this._refreshMatchupsIfActive();
            this._refreshTvModeIfActive();

            // ── Verificar se foi o último resultado do torneio inteiro ──
            const { completed, total } = this.sm.getCompletedMatchesCount();
            if (total > 0 && completed === total) {
              this.showToast('🏆 Último resultado registrado! Redirecionando para a Classificação...', 3200);
              setTimeout(() => {
                this.switchTab('leaderboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }, 600);
              return;
            }

            // ── Verificar se todos os jogos da rodada terminaram ──
            this._checkRoundCompletion(currentRound);
          });
        }

        const editBtn = tile.querySelector('.btn-edit-match');
        if (editBtn) {
          editBtn.addEventListener('click', () => {
            this.sm.editMatchResult(currentRound, match.id);
            this.renderMatches();
            this._refreshTvModeIfActive();
          });
        }
      }

      courtsGrid.appendChild(tile);
    });

    // Folga
    const byeBox = document.getElementById('bye-players-box');
    if (byeBox) {
      if (roundData.byePlayers && roundData.byePlayers.length > 0) {
        byeBox.classList.remove('sel-hidden');
        byeBox.innerHTML = '<span class="bye-label">Folga nesta rodada:</span>' +
          roundData.byePlayers.map(p => '<span class="bye-player-chip">💤 ' + p.name + '</span>').join('');
      } else {
        byeBox.classList.add('sel-hidden');
      }
    }

    const quickAllBtn = document.getElementById('btn-quick-view-all');
    if (quickAllBtn) {
      const totalRds = this.sm.state.rounds ? this.sm.state.rounds.length : 0;
      quickAllBtn.textContent = '📋 Ver Esboço Completo de Todas as Rodadas (' + totalRds + ' rodadas)';
    }

    // Sincroniza o esboço com todas as rodadas
    this.renderAllRoundsOverview();
  }

  /* ─── LEADERBOARD ──────────────────────────────────── */

  _renderPodium(containerId, list) {
    const el = document.getElementById(containerId);
    if (!el) return;
    if (!list || list.length === 0) {
      el.innerHTML = '';
      return;
    }

    const count = Math.min(list.length, 3);
    const topList = list.slice(0, count);

    const config = [
      { rank: 1, medal: '🥇', icon: '👑', label: '1º LUGAR', class: 'rank-1' },
      { rank: 2, medal: '🥈', icon: '🥈', label: '2º LUGAR', class: 'rank-2' },
      { rank: 3, medal: '🥉', icon: '🥉', label: '3º LUGAR', class: 'rank-3' }
    ];

    let html = '';
    topList.forEach((player, i) => {
      const c = config[i];
      const balStr = (player.balance > 0 ? '+' : '') + player.balance;
      const balClass = player.balance > 0 ? 'pos' : player.balance < 0 ? 'neg' : 'zero';
      html +=
        '<div class="podium-card ' + c.class + '">' +
          '<div class="podium-shine"></div>' +
          '<div class="podium-badge">' +
            '<span class="podium-badge-icon">' + c.icon + '</span> ' +
            '<span class="podium-badge-text">' + c.label + '</span>' +
          '</div>' +
          '<div class="podium-medal-circle">' + c.medal + '</div>' +
          '<h3 class="podium-name" title="' + player.name + '">' + player.name + '</h3>' +
          '<div class="podium-stats-grid">' +
            '<div class="podium-stat-box wins">' +
              '<span class="podium-stat-val">' + player.wins + 'V</span>' +
              '<span class="podium-stat-lbl">' + player.losses + 'D</span>' +
            '</div>' +
            '<div class="podium-stat-box balance">' +
              '<span class="podium-stat-val ' + balClass + '">' + balStr + '</span>' +
              '<span class="podium-stat-lbl">Saldo</span>' +
            '</div>' +
            '<div class="podium-stat-box rate">' +
              '<span class="podium-stat-val">' + player.winRate + '%</span>' +
              '<span class="podium-stat-lbl">Aprov.</span>' +
            '</div>' +
          '</div>' +
        '</div>';
    });
    el.innerHTML = html;
  }

  _renderTable(tbodyId, list) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;
    tbody.innerHTML = '';
    list.forEach((st, idx) => {
      const pos = idx + 1;
      const badgeClass = pos === 1 ? 'top-1' : pos === 2 ? 'top-2' : pos === 3 ? 'top-3' : '';
      const rowClass   = pos === 1 ? 'rank-row-1' : pos === 2 ? 'rank-row-2' : pos === 3 ? 'rank-row-3' : '';
      const diffClass  = st.balance > 0 ? 'stat-diff-positive' : st.balance < 0 ? 'stat-diff-negative' : 'stat-diff-zero';
      const tr = document.createElement('tr');
      if (rowClass) tr.className = rowClass;
      tr.innerHTML =
        '<td class="text-center"><span class="rank-badge ' + badgeClass + '">' + pos + '</span></td>' +
        '<td><span class="player-cell-name">' + st.name + '</span></td>' +
        '<td class="text-center">' + st.matchesPlayed + '</td>' +
        '<td class="text-center" style="font-weight:700;color:var(--accent-orange);">' + st.wins + '</td>' +
        '<td class="text-center">' + st.losses + '</td>' +
        '<td class="text-center">' + st.gamesWon + '</td>' +
        '<td class="text-center">' + st.gamesLost + '</td>' +
        '<td class="text-center ' + diffClass + '">' + (st.balance > 0 ? '+' : '') + st.balance + '</td>' +
        '<td class="text-center">' + st.winRate + '%</td>';
      tbody.appendChild(tr);
    });
  }

  renderLeaderboard() {
    const { TOURNAMENT_FORMATS } = window.TournamentConfig;
    const fmt = TOURNAMENT_FORMATS[this.sm.state.format] || {};
    const isMixed = !!fmt.isMixed;

    const singleSection = document.getElementById('leaderboard-single');
    const dualSection   = document.getElementById('leaderboard-dual');

    if (isMixed) {
      // ── Modo Mistas: duas tabelas ──────────────────────
      if (singleSection) singleSection.style.display = 'none';
      if (dualSection)   dualSection.style.display   = 'block';

      const { men, women } = this.sm.getMixedLeaderboards();
      const bMen = document.getElementById('badge-count-men');
      const bWomen = document.getElementById('badge-count-women');
      if (bMen) bMen.textContent = men.length + ' Homens';
      if (bWomen) bWomen.textContent = women.length + ' Mulheres';

      this._renderPodium('podium-men', men);
      this._renderPodium('podium-women', women);
      this._renderTable('leaderboard-body-men', men);
      this._renderTable('leaderboard-body-women', women);

    } else {
      // ── Modo normal ────────────────────────────────────
      if (singleSection) singleSection.style.display = 'block';
      if (dualSection)   dualSection.style.display   = 'none';

      const list = this.sm.getLeaderboard();
      this._renderPodium('podium-container', list);
      this._renderTable('leaderboard-body', list);
    }
  }

  updateHeaderProgress() {
    const badge = document.getElementById('badge-completed-matches');
    if (badge) {
      const { completed, total } = this.sm.getCompletedMatchesCount();
      badge.textContent = completed + '/' + total;
    }
  }

  generateShareText() {
    const active = this.sm.getActiveTournament();
    if (!active) return '';
    const { TOURNAMENT_FORMATS, CATEGORIES } = window.TournamentConfig;
    const fmt = TOURNAMENT_FORMATS[active.format] || {};
    const cat = CATEGORIES.find(c => c.id === active.category) || {};
    const { completed, total } = this.sm.getCompletedMatchesCount();
    const isMixed = !!fmt.isMixed;
    const g = active.gender || 'masculino';
    const genderLabel = g === 'feminino' ? '👩 Feminino' : g === 'misto' ? '🔀 Misto' : '👨 Masculino';
    const SF = window.ShareFormat;
    const pct = total ? Math.round((completed / total) * 100) : 0;

    const rankLine = (st, i, withGP) =>
      SF.medal(i) + ' *' + st.name + '* — ' + st.wins + 'V · ' + (withGP ? st.gamesWon + ' GP · ' : '') + 'Saldo ' + SF.signed(st.balance);

    const sections = [];
    if (isMixed) {
      const { men, women } = this.sm.getMixedLeaderboards();
      sections.push({ title: '👨 *CLASSIFICAÇÃO MASCULINA*', lines: men.map((st, i) => rankLine(st, i, false)) });
      sections.push({ title: '👩 *CLASSIFICAÇÃO FEMININA*', lines: women.map((st, i) => rankLine(st, i, false)) });
    } else {
      const list = this.sm.getLeaderboard();
      sections.push({ title: '🏆 *CLASSIFICAÇÃO GERAL*', lines: list.map((st, i) => rankLine(st, i, true)) });
    }

    // Resultados da última rodada com jogos encerrados e jogos da próxima rodada pendente
    const plainTeam = (team) => {
      if (!team || !team.length) return '—';
      if (active.category === 'duplas') return team[0].name;
      return team.map(p => p.name).join(' & ');
    };
    const rounds = active.rounds || [];
    const realMatches = (rd) => (rd.matches || []).filter(m => !m.isByeMatch);
    const lastPlayed = [...rounds].reverse().find(rd => realMatches(rd).some(m => m.finished));
    if (lastPlayed) {
      sections.push({
        title: '✅ *RESULTADOS · RODADA ' + lastPlayed.round + '*',
        lines: realMatches(lastPlayed).filter(m => m.finished).map(m => {
          const a = m.scoreA > m.scoreB ? '*' + plainTeam(m.teamA) + '*' : plainTeam(m.teamA);
          const b = m.scoreB > m.scoreA ? '*' + plainTeam(m.teamB) + '*' : plainTeam(m.teamB);
          return '▪️ ' + a + '  ' + m.scoreA + ' x ' + m.scoreB + '  ' + b;
        })
      });
    }
    const nextRound = rounds.find(rd => realMatches(rd).some(m => !m.finished));
    if (nextRound) {
      const lines = realMatches(nextRound).filter(m => !m.finished).map(m =>
        '▪️ ' + (m.court ? m.court + ': ' : '') + plainTeam(m.teamA) + '  x  ' + plainTeam(m.teamB));
      if (nextRound.byePlayers && nextRound.byePlayers.length) {
        lines.push('💤 Folga: ' + nextRound.byePlayers.map(p => p.name).join(', '));
      }
      sections.push({ title: '⏳ *PRÓXIMOS JOGOS · RODADA ' + nextRound.round + '*', lines });
    } else if (total > 0 && completed === total) {
      sections.push({ title: '🏁 *TORNEIO ENCERRADO*', lines: ['Parabéns a todos os atletas! 👏'] });
    }

    return SF.build({
      eventName: active.title || fmt.name,
      details: [
        '📋 ' + fmt.name + ' · ' + cat.label + ' · ' + genderLabel,
        '📊 Progresso: ' + completed + '/' + total + ' partidas (' + pct + '%)'
      ],
      sections
    });
  }

  _refreshMatchupsIfActive() {
    const pane = document.getElementById('tab-matchups');
    if (pane && pane.classList.contains('active')) {
      this.renderMatchups();
    }
  }

  /* ─── AVANÇO AUTOMÁTICO DE RODADA ──────────────────── */

  _checkRoundCompletion(roundNumber) {
    const rounds = this.sm.state.rounds;
    if (!rounds) return;

    const ro = rounds.find(r => r.round === roundNumber);
    if (!ro) return;

    // Verificar se todos os jogos (não-bye) estão finalizados
    const allDone = ro.matches.every(m => m.finished || m.isByeMatch);
    if (!allDone) return;

    // Procurar a próxima rodada
    const nextRound = rounds.find(r => r.round === roundNumber + 1);
    if (!nextRound) {
      // Última rodada do torneio — redirecionar para a classificação
      this.showToast('🏆 Torneio finalizado! Redirecionando para a Classificação...', 3200);
      setTimeout(() => {
        this.switchTab('leaderboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 600);
      return;
    }

    // Aguardar um momento para deixar a UI atualizar antes de avançar
    setTimeout(() => {
      this.showToast(
        '✅ Rodada ' + roundNumber + ' concluída! Avançando para a Rodada ' + (roundNumber + 1) + '...',
        3200
      );

      setTimeout(() => {
        this.sm.setCurrentRound(roundNumber + 1);
        this.renderRoundsNav();
        this.renderMatches();
        this.renderLeaderboard();
        this.updateHeaderProgress();
        this._refreshTvModeIfActive();
        // Scroll suave para o topo da seção de jogos
        const matchesSection = document.getElementById('view-single-round');
        if (matchesSection) {
          matchesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 800);
    }, 400);
  }

  /* ─── ABA CONFRONTOS (HEAD-TO-HEAD) ────────────────── */

  initMatchupsEvents() {
    if (this._matchupsEventsDone) return;
    this._matchupsEventsDone = true;

    // Alternador de Visualização (Matriz vs Por Atleta)
    document.querySelectorAll('.btn-matchups-view').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.btn-matchups-view').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this._matchupsViewMode = e.currentTarget.dataset.view;
        this.renderMatchups();
      });
    });

    // Filtro de Gênero (em torneios Mistas)
    document.querySelectorAll('.btn-matchups-gender').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.btn-matchups-gender').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this._matchupsGenderFilter = e.currentTarget.dataset.gender;
        this.renderMatchups();
      });
    });

    // Busca Rápida por Atleta
    const searchInp = document.getElementById('input-search-matchups');
    if (searchInp) {
      searchInp.addEventListener('input', (e) => {
        this._matchupsSearchQuery = e.target.value.trim().toLowerCase();
        this.renderMatchups();
      });
    }

    // Modal de Detalhes do Confronto
    const modal = document.getElementById('modal-matchup-details');
    const btnClose = document.getElementById('btn-close-matchup-modal');
    const btnDismiss = document.getElementById('btn-dismiss-matchup-modal');
    if (btnClose) btnClose.addEventListener('click', () => this.closeMatchupModal());
    if (btnDismiss) btnDismiss.addEventListener('click', () => this.closeMatchupModal());
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeMatchupModal();
      });
    }
  }

  renderMatchups() {
    const active = this.sm.getActiveTournament();
    const notStartedMsg = document.getElementById('matchups-not-started-msg');
    const matrixView    = document.getElementById('matchups-matrix-view');
    const playerView    = document.getElementById('matchups-player-view');
    const genderFilter  = document.getElementById('matchups-gender-filter');

    if (!active || !active.started || !active.rounds || !active.rounds.length) {
      if (notStartedMsg) notStartedMsg.classList.remove('sel-hidden');
      if (matrixView) matrixView.classList.add('sel-hidden');
      if (playerView) playerView.classList.add('sel-hidden');
      if (genderFilter) genderFilter.classList.add('sel-hidden');
      this._updateMatchupMetrics({
        totalPlayers: (active && active.players) ? active.players.length : 0,
        totalMatches: 0,
        completedMatches: 0,
        pendingMatches: 0
      });
      return;
    }

    if (notStartedMsg) notStartedMsg.classList.add('sel-hidden');

    const isMixed = active.category === 'mistas';
    if (genderFilter) {
      genderFilter.classList.toggle('sel-hidden', !isMixed);
    }

    // Filtro de gênero se aplicável
    const filterGen = isMixed && (this._matchupsGenderFilter === 'm' || this._matchupsGenderFilter === 'f')
      ? this._matchupsGenderFilter
      : null;
    const report = this.sm.getHeadToHeadReport(filterGen);

    this._updateMatchupMetrics(report.summary);

    if (this._matchupsViewMode === 'matrix') {
      if (matrixView) matrixView.classList.remove('sel-hidden');
      if (playerView) playerView.classList.add('sel-hidden');
      this._renderMatchupsMatrix(report, active);
    } else {
      if (matrixView) matrixView.classList.add('sel-hidden');
      if (playerView) playerView.classList.remove('sel-hidden');
      this._renderMatchupsPerPlayer(report, active);
    }
  }

  _updateMatchupMetrics(summary) {
    const elPlayers   = document.getElementById('m-metric-players');
    const elTotal     = document.getElementById('m-metric-total');
    const elCompleted = document.getElementById('m-metric-completed');
    const elPending   = document.getElementById('m-metric-pending');

    if (elPlayers)   elPlayers.textContent   = summary.totalPlayers || 0;
    if (elTotal)     elTotal.textContent     = summary.totalMatches || 0;
    if (elCompleted) elCompleted.textContent = summary.completedMatches || 0;
    if (elPending)   elPending.textContent   = summary.pendingMatches || 0;
  }

  _renderMatchupsMatrix(report, active) {
    const wrap = document.getElementById('matchups-matrix-table-wrap');
    if (!wrap) return;

    const players = report.players;
    const q = this._matchupsSearchQuery;

    let html = '<table class="matchups-matrix-table" id="matrix-table">';
    html += '<thead><tr>';
    html += '<th class="matrix-corner-cell"><div class="corner-label"><span>Atleta</span><span class="vs-text">&times;</span><span>Adversário</span></div></th>';

    players.forEach(p => {
      const gIcon = p.gender === 'm' ? '👨 ' : p.gender === 'f' ? '👩 ' : '';
      const isHighlighted = q && p.name.toLowerCase().includes(q);
      html += '<th class="matrix-col-header' + (isHighlighted ? ' search-highlight' : '') + '" title="' + p.name + '" data-player-id="' + p.id + '">' +
                '<div class="matrix-header-chip">' + gIcon + p.name + '</div>' +
              '</th>';
    });
    html += '</tr></thead>';

    html += '<tbody>';
    players.forEach(pRow => {
      const gIcon = pRow.gender === 'm' ? '👨 ' : pRow.gender === 'f' ? '👩 ' : '';
      const isRowHighlighted = q && pRow.name.toLowerCase().includes(q);

      html += '<tr class="matrix-row' + (isRowHighlighted ? ' search-highlight-row' : '') + '" data-player-id="' + pRow.id + '">';
      html += '<th class="matrix-row-header' + (isRowHighlighted ? ' search-highlight' : '') + '" title="' + pRow.name + '" data-player-id="' + pRow.id + '">' +
                '<div class="matrix-header-chip">' + gIcon + pRow.name + '</div>' +
              '</th>';

      players.forEach(pCol => {
        if (pRow.id === pCol.id) {
          html += '<td class="matrix-cell cell-self" title="Mesmo atleta"><span class="cell-dash">&mdash;</span></td>';
        } else {
          const cell = (report.matrix[pRow.id] && report.matrix[pRow.id][pCol.id]) ? report.matrix[pRow.id][pCol.id] : null;
          if (!cell || cell.totalScheduled === 0) {
            html += '<td class="matrix-cell cell-none" title="Não se enfrentam neste torneio"><span class="cell-zero">0x</span></td>';
          } else {
            let statusClass = 'status-pending';
            let statusLabel = cell.totalScheduled + ' a disputar';
            let icon = '⏳';

            if (cell.playedCount === cell.totalScheduled && cell.totalScheduled > 0) {
              statusClass = 'status-completed';
              statusLabel = cell.playedCount + ' jogados';
              icon = '✓';
            } else if (cell.playedCount > 0) {
              statusClass = 'status-partial';
              statusLabel = cell.playedCount + '/' + cell.totalScheduled + ' jogados';
              icon = '⚡';
            }

            const winStr = cell.playedCount > 0 ? (cell.winsA + 'V - ' + cell.winsB + 'D') : '';

            html += '<td class="matrix-cell ' + statusClass + '" data-player-a="' + pRow.id + '" data-player-b="' + pCol.id + '" title="Clique para ver o histórico detalhado">';
            html += '<div class="cell-content-box">';
            html +=   '<div class="cell-top-line">';
            html +=     '<span class="cell-score-count">' + cell.playedCount + ' / ' + cell.totalScheduled + '</span>';
            html +=     '<span class="cell-status-icon">' + icon + '</span>';
            html +=   '</div>';
            html +=   '<span class="cell-status-sub">' + statusLabel + '</span>';
            if (winStr) {
              html += '<span class="cell-win-sub">' + winStr + '</span>';
            }
            html += '</div>';
            html += '</td>';
          }
        }
      });
      html += '</tr>';
    });
    html += '</tbody></table>';

    wrap.innerHTML = html;

    // Eventos de clique nas células para abrir o modal de detalhes
    wrap.querySelectorAll('.matrix-cell[data-player-a]').forEach(td => {
      td.addEventListener('click', (e) => {
        const pAId = e.currentTarget.dataset.playerA;
        const pBId = e.currentTarget.dataset.playerB;
        const pA = report.players.find(p => p.id === pAId);
        const pB = report.players.find(p => p.id === pBId);
        const cellData = report.matrix[pAId][pBId];
        if (pA && pB && cellData) {
          this.openMatchupModal(pA, pB, cellData);
        }
      });
    });
  }

  _renderMatchupsPerPlayer(report, active) {
    const grid = document.getElementById('matchups-player-grid');
    if (!grid) return;

    let list = report.perPlayer;
    const q = this._matchupsSearchQuery;
    if (q) {
      list = list.filter(item => item.player.name.toLowerCase().includes(q) ||
        item.opponents.some(opp => opp.opponent.name.toLowerCase().includes(q)));
    }

    if (!list || list.length === 0) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;color:var(--text-secondary);">' +
        '<h3>Nenhum atleta encontrado</h3><p>Tente ajustar o termo da busca.</p></div>';
      return;
    }

    let html = '';
    list.forEach(item => {
      const p = item.player;
      const gIcon = p.gender === 'm' ? '👨' : p.gender === 'f' ? '👩' : '🎾';
      const gBadgeClass = p.gender === 'm' ? 'gender-badge men' : p.gender === 'f' ? 'gender-badge women' : 'badge-accent';

      html += '<div class="matchup-player-card">';
      html +=   '<div class="matchup-p-card-header">';
      html +=     '<div class="matchup-p-avatar">' + gIcon + '</div>';
      html +=     '<div class="matchup-p-info">';
      html +=       '<h3 class="matchup-p-name">' + p.name + '</h3>';
      html +=       '<div class="matchup-p-meta">';
      html +=         '<span class="' + gBadgeClass + '">' + (p.gender === 'm' ? 'Masculino' : p.gender === 'f' ? 'Feminino' : 'Atleta') + '</span>';
      html +=         '<span class="matchup-p-stat-chip">⚔️ ' + item.totalScheduled + ' confrontos programados</span>';
      html +=         '<span class="matchup-p-stat-chip done">✅ ' + item.playedCount + ' jogados</span>';
      html +=         '<span class="matchup-p-stat-chip pend">⏳ ' + item.pendingCount + ' a disputar</span>';
      html +=       '</div>';
      html +=     '</div>';
      html +=   '</div>';

      html +=   '<div class="matchup-opponents-list">';
      html +=     '<h4 class="opponents-list-title">Adversários no Torneio:</h4>';

      item.opponents.forEach(opp => {
        const oppP = opp.opponent;
        const oppGIcon = oppP.gender === 'm' ? '👨 ' : oppP.gender === 'f' ? '👩 ' : '';

        let badgeClass = 'badge-pending';
        let badgeText = '⏳ ' + opp.pendingCount + ' a disputar';
        if (opp.playedCount === opp.totalScheduled && opp.totalScheduled > 0) {
          badgeClass = 'badge-completed';
          badgeText = '✓ ' + opp.playedCount + '/' + opp.totalScheduled + ' jogados';
        } else if (opp.playedCount > 0) {
          badgeClass = 'badge-partial';
          badgeText = '⚡ ' + opp.playedCount + '/' + opp.totalScheduled + ' jogados (' + opp.pendingCount + ' faltam)';
        }

        html += '<div class="matchup-opp-row">';
        html +=   '<div class="opp-main-col">';
        html +=     '<span class="opp-name">' + oppGIcon + oppP.name + '</span>';
        html +=     '<span class="opp-status-pill ' + badgeClass + '">' + badgeText + '</span>';
        html +=     '<span class="opp-total-pill">' + opp.totalScheduled + 'x no total</span>';
        html +=   '</div>';

        html +=   '<div class="opp-matches-pills">';
        if (opp.matches && opp.matches.length) {
          opp.matches.forEach(m => {
            if (m.finished) {
              const won = m.winner === 'A';
              const pClass = won ? 'pill-win' : (m.winner === 'B' ? 'pill-loss' : 'pill-draw');
              const resText = won ? 'Vitória' : (m.winner === 'B' ? 'Derrota' : 'Empate');
              html += '<span class="match-mini-pill ' + pClass + '" title="' + (m.court + ' · ' + (m.partnerA ? 'Parceiro: ' + m.partnerA : '') + ' vs ' + (m.partnerB ? oppP.name + ' + ' + m.partnerB : oppP.name)) + '">' +
                        'R' + m.roundNumber + ': ' + m.scoreA + 'x' + m.scoreB + ' (' + resText + ')' +
                      '</span>';
            } else {
              html += '<span class="match-mini-pill pill-wait" title="' + m.court + '">' +
                        'R' + m.roundNumber + ': A disputar (' + m.court + ')' +
                      '</span>';
            }
          });
        }
        html +=   '</div>';

        html +=   '<button type="button" class="btn btn-sm btn-accent-sm btn-open-matchup-detail" data-player-a="' + p.id + '" data-player-b="' + oppP.id + '" title="Ver detalhes completos das partidas">';
        html +=     '🔍 Detalhes';
        html +=   '</button>';

        html += '</div>';
      });

      html +=   '</div>';
      html += '</div>';
    });

    grid.innerHTML = html;

    // Vincular botões de detalhes
    grid.querySelectorAll('.btn-open-matchup-detail').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const pAId = e.currentTarget.dataset.playerA;
        const pBId = e.currentTarget.dataset.playerB;
        const pA = report.players.find(p => p.id === pAId);
        const pB = report.players.find(p => p.id === pBId);
        const cellData = report.matrix[pAId][pBId];
        if (pA && pB && cellData) {
          this.openMatchupModal(pA, pB, cellData);
        }
      });
    });
  }

  openMatchupModal(playerA, playerB, cellData) {
    const modal = document.getElementById('modal-matchup-details');
    const title = document.getElementById('matchup-modal-title');
    const body  = document.getElementById('matchup-modal-body');
    if (!modal || !body) return;

    const gIconA = playerA.gender === 'm' ? '👨 ' : playerA.gender === 'f' ? '👩 ' : '';
    const gIconB = playerB.gender === 'm' ? '👨 ' : playerB.gender === 'f' ? '👩 ' : '';

    if (title) {
      title.innerHTML = '⚔️ ' + gIconA + playerA.name + ' <span class="vs-text">&times;</span> ' + gIconB + playerB.name;
    }

    let bHtml = '';
    bHtml += '<div class="matchup-modal-hero">';
    bHtml +=   '<div class="matchup-hero-player player-left">';
    bHtml +=     '<div class="hero-avatar">' + (playerA.gender === 'm' ? '👨' : playerA.gender === 'f' ? '👩' : '🎾') + '</div>';
    bHtml +=     '<h4 class="hero-name">' + playerA.name + '</h4>';
    bHtml +=     '<span class="hero-wins-badge">' + cellData.winsA + ' Vitórias</span>';
    bHtml +=   '</div>';

    bHtml +=   '<div class="matchup-hero-vs">';
    bHtml +=     '<div class="hero-total-count">' + cellData.totalScheduled + 'x</div>';
    bHtml +=     '<div class="hero-sublabel">Confrontos no Torneio</div>';
    bHtml +=     '<div class="hero-status-pill">' + cellData.playedCount + ' Realizados &bull; ' + cellData.pendingCount + ' A Disputar</div>';
    bHtml +=   '</div>';

    bHtml +=   '<div class="matchup-hero-player player-right">';
    bHtml +=     '<div class="hero-avatar">' + (playerB.gender === 'm' ? '👨' : playerB.gender === 'f' ? '👩' : '🎾') + '</div>';
    bHtml +=     '<h4 class="hero-name">' + playerB.name + '</h4>';
    bHtml +=     '<span class="hero-wins-badge">' + cellData.winsB + ' Vitórias</span>';
    bHtml +=   '</div>';
    bHtml += '</div>';

    bHtml += '<div class="matchup-modal-matches-list">';
    bHtml +=   '<h5 class="modal-matches-title">Histórico e Programação das Partidas:</h5>';

    if (!cellData.matches || cellData.matches.length === 0) {
      bHtml += '<p class="text-secondary text-center">Nenhuma partida registrada.</p>';
    } else {
      cellData.matches.forEach(m => {
        const isFin = !!m.finished;
        const wonA = isFin && m.winner === 'A';
        const wonB = isFin && m.winner === 'B';
        const statusText = isFin ? '✓ Finalizada' : '⏳ Aguardando Realização';
        const statusClass = isFin ? 'concluida' : 'pendente';

        const teamAName = playerA.name + (m.partnerA ? ' + ' + m.partnerA : '');
        const teamBName = playerB.name + (m.partnerB ? ' + ' + m.partnerB : '');

        bHtml += '<div class="modal-match-item ' + (isFin ? 'finished' : '') + '">';
        bHtml +=   '<div class="modal-match-header">';
        bHtml +=     '<span class="m-round-badge">Rodada ' + m.roundNumber + ' &bull; ' + m.court + '</span>';
        bHtml +=     '<span class="m-status-badge ' + statusClass + '">' + statusText + '</span>';
        bHtml +=   '</div>';

        bHtml +=   '<div class="modal-match-teams-grid">';
        bHtml +=     '<div class="m-team-side side-a ' + (wonA ? 'winner' : '') + '">';
        bHtml +=       '<span class="m-team-name">' + teamAName + '</span>';
        if (wonA) bHtml += '<span class="m-winner-crown">👑 Vencedor</span>';
        bHtml +=     '</div>';

        bHtml +=     '<div class="m-score-box ' + (isFin ? 'score-done' : 'score-waiting') + '">';
        bHtml +=       '<span class="m-score-val">' + (isFin ? (m.scoreA + ' &times; ' + m.scoreB) : '— &times; —') + '</span>';
        bHtml +=     '</div>';

        bHtml +=     '<div class="m-team-side side-b ' + (wonB ? 'winner' : '') + '">';
        bHtml +=       '<span class="m-team-name">' + teamBName + '</span>';
        if (wonB) bHtml += '<span class="m-winner-crown">👑 Vencedor</span>';
        bHtml +=     '</div>';
        bHtml +=   '</div>';
        bHtml += '</div>';
      });
    }

    bHtml += '</div>';

    body.innerHTML = bHtml;
    modal.style.display = 'flex';
  }

  closeMatchupModal() {
    const modal = document.getElementById('modal-matchup-details');
    if (modal) modal.style.display = 'none';
  }

  /* ─── MODO TV / TELÃO: MINI CARDS & DASHBOARD ───────── */

  initTvModeEvents() {
    if (this._tvModeEventsDone) return;
    this._tvModeEventsDone = true;

    // Alternador de visualização na TV (Mini Cards / Classificação / Dividir Tela)
    document.querySelectorAll('.btn-tv-view').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const view = e.currentTarget.dataset.view;
        this.setTvView(view);
        // Vai direto para a visão escolhida e o rodízio continua a partir dela
        this._tvRotateStep(true);
      });
    });

    // Filtros de confrontos na TV (Todos / Realizados / Por Acontecer)
    document.querySelectorAll('.tv-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const filter = e.currentTarget.dataset.filter;
        this.setTvFilter(filter);
        // Vai direto para a tela escolhida e o rodízio continua a partir dela
        this._tvRotateStep(true);
      });
    });

    // Rodízio automático: pausa momentânea (volta a ligar ao reabrir o telão)
    const btnRotate = document.getElementById('btn-tv-rotate');
    if (btnRotate) {
      btnRotate.addEventListener('click', () => {
        if (this._tvAutoRotate) this.stopTvRotation();
        else this.startTvRotation();
      });
    }

    // Espelhar na TV
    const btnMirror = document.getElementById('btn-tv-mirror');
    if (btnMirror) btnMirror.addEventListener('click', () => this.openTvMirrorModal());
    const closeMirror = () => { const m = document.getElementById('modal-tv-mirror'); if (m) m.style.display = 'none'; };
    ['btn-close-mirror', 'btn-mirror-close-footer'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', closeMirror);
    });
    const btnPrepare = document.getElementById('btn-mirror-prepare');
    if (btnPrepare) {
      btnPrepare.addEventListener('click', () => {
        closeMirror();
        this.prepareTvScreen();
      });
    }

    // Reativar o bloqueio de tela apagada ao voltar para o app
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && document.body.classList.contains('tv-mode')) {
        this._requestWakeLock();
      }
    });

    // Botão Sair do Modo TV no topo
    const btnExit = document.getElementById('btn-tv-exit-top');
    if (btnExit) {
      btnExit.addEventListener('click', () => {
        this.toggleTvMode(false);
      });
    }

    // Botão Tela Cheia
    const btnFull = document.getElementById('btn-tv-fullscreen');
    if (btnFull) {
      btnFull.addEventListener('click', () => {
        this.toggleTvFullscreen();
      });
    }

    // Tecla ESC para sair do Modo TV
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('tv-mode')) {
        this.toggleTvMode(false);
      }
    });

    // Atualizar texto do botão Tela Cheia ao alterar fullscreen
    document.addEventListener('fullscreenchange', () => {
      const btn = document.getElementById('btn-tv-fullscreen');
      if (btn) {
        btn.innerHTML = document.fullscreenElement ? '🗗 Restaurar' : '⛶ Tela Cheia';
      }
    });
  }

  toggleTvMode(forceState) {
    const isCurrentlyTv = document.body.classList.contains('tv-mode');
    const willBeTv = typeof forceState === 'boolean' ? forceState : !isCurrentlyTv;

    const btn = document.getElementById('btn-tv-mode');
    const tvDashboard = document.getElementById('tv-mode-dashboard');

    if (willBeTv) {
      document.body.classList.add('tv-mode');
      if (btn) {
        btn.classList.replace('btn-secondary', 'btn-primary');
        btn.innerHTML = '<span class="btn-icon">✖</span> Sair Telão';
      }
      if (tvDashboard) {
        tvDashboard.style.display = 'flex';
      }
      // O telão sempre abre em Todos os Confrontos, com o rodízio ligado
      this.setTvView('matches');
      this.setTvFilter('all');
      this.renderTvMode();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this._requestWakeLock();
      this.startTvRotation();
    } else {
      this._clearTvRotationTimers();
      const ind = document.getElementById('tv-rotation-indicator');
      if (ind) ind.style.display = 'none';
      this._releaseWakeLock();
      document.body.classList.remove('tv-mode');
      if (btn) {
        btn.classList.replace('btn-primary', 'btn-secondary');
        btn.innerHTML = '<span class="btn-icon">📺</span> Modo TV';
      }
      if (tvDashboard) {
        tvDashboard.style.display = 'none';
      }
      if (document.fullscreenElement) {
        try { document.exitFullscreen(); } catch(e) {}
      }
      // Re-renderizar abas padrão para assegurar estado consistente
      this.renderMatches();
      this.renderLeaderboard();
    }
  }

  toggleTvFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }

  setTvView(view) {
    this._tvView = view;
    document.querySelectorAll('.btn-tv-view').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    const bodyContainer = document.getElementById('tv-body-container');
    const paneMatches = document.getElementById('tv-section-matches');
    const paneLeaderboard = document.getElementById('tv-section-leaderboard');

    if (!bodyContainer || !paneMatches || !paneLeaderboard) return;

    if (view === 'split') {
      bodyContainer.classList.add('split-mode');
      paneMatches.style.display = 'flex';
      paneLeaderboard.style.display = 'flex';
      this.renderTvLeaderboard();
      this.renderTvMiniCards(this._tvFilter || 'all');
    } else if (view === 'leaderboard') {
      bodyContainer.classList.remove('split-mode');
      paneMatches.style.display = 'none';
      paneLeaderboard.style.display = 'flex';
      this.renderTvLeaderboard();
    } else {
      // Padrão: 'matches' (Todos os confrontos em mini cards)
      bodyContainer.classList.remove('split-mode');
      paneMatches.style.display = 'flex';
      paneLeaderboard.style.display = 'none';
      this.renderTvMiniCards(this._tvFilter || 'all');
    }
  }

  setTvFilter(filter) {
    this._tvFilter = filter;
    document.querySelectorAll('.tv-filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    this.renderTvMiniCards(filter);
  }

  /* ─── RODÍZIO AUTOMÁTICO NO TELÃO (Todos → Realizados → Por Acontecer → Classificação) ─── */

  _tvMatchCounts() {
    let finished = 0, pending = 0;
    (this.sm.state.rounds || []).forEach(rd => (rd.matches || []).forEach(m => {
      if (m.isByeMatch) return;
      if (m.finished) finished++; else pending++;
    }));
    return { finished, pending };
  }

  startTvRotation() {
    this._tvAutoRotate = true;
    this._updateTvRotateButton();
    this._tvRotateStep(true);
  }

  stopTvRotation() {
    this._tvAutoRotate = false;
    this._clearTvRotationTimers();
    this._updateTvRotateButton();
    const ind = document.getElementById('tv-rotation-indicator');
    if (ind) ind.style.display = 'none';
  }

  _clearTvRotationTimers() {
    if (this._tvRotateTimer) { clearTimeout(this._tvRotateTimer); this._tvRotateTimer = null; }
    if (this._tvScrollDelay) { clearTimeout(this._tvScrollDelay); this._tvScrollDelay = null; }
    if (this._tvScrollRaf) { cancelAnimationFrame(this._tvScrollRaf); this._tvScrollRaf = null; }
  }

  _updateTvRotateButton() {
    const btn = document.getElementById('btn-tv-rotate');
    if (!btn) return;
    btn.classList.toggle('is-on', !!this._tvAutoRotate);
    btn.innerHTML = this._tvAutoRotate ? '⏸ Pausar Rodízio' : '🔄 Rodízio Automático';
  }

  // Telas do rodízio, na ordem em que aparecem no telão
  _tvSlides() {
    const { finished, pending } = this._tvMatchCounts();
    const slides = [
      { id: 'all', label: '⚔️ Todos os Confrontos', show: finished + pending > 0 },
      { id: 'finished', label: '✅ Realizados', show: finished > 0 },
      { id: 'pending', label: '⏳ Por Acontecer', show: pending > 0 },
      // Na tela dividida a classificação já está sempre visível
      { id: 'leaderboard', label: '🏆 Classificação', show: finished + pending > 0 && this._tvView !== 'split' }
    ];
    return slides;
  }

  _currentTvSlide() {
    return this._tvView === 'leaderboard' ? 'leaderboard' : (this._tvFilter || 'all');
  }

  _showTvSlide(id) {
    if (id === 'leaderboard') {
      this.setTvView('leaderboard');
      return;
    }
    if (this._tvView === 'leaderboard') this.setTvView('matches');
    this.setTvFilter(id);
  }

  // stay = true mantém a tela atual e reinicia o tempo dela; false avança para a próxima
  _tvRotateStep(stay) {
    this._clearTvRotationTimers();
    if (!this._tvAutoRotate || !document.body.classList.contains('tv-mode')) return;

    const ind = document.getElementById('tv-rotation-indicator');
    const slides = this._tvSlides();

    // Torneio ainda sem jogos: aguarda e verifica de novo
    if (!slides.some(s => s.show)) {
      if (ind) ind.style.display = 'none';
      this._tvRotateTimer = setTimeout(() => this._tvRotateStep(true), 8000);
      return;
    }

    const nextFrom = (i) => {
      for (let k = 1; k <= slides.length; k++) {
        const s = slides[(i + k) % slides.length];
        if (s.show) return s;
      }
    };
    const curIdx = slides.findIndex(s => s.id === this._currentTvSlide());
    const current = (stay && slides[curIdx].show) ? slides[curIdx] : nextFrom(curIdx);
    const after = nextFrom(slides.indexOf(current));
    this._showTvSlide(current.id);
    window.scrollTo({ top: 0 });

    // Tempo de exibição: mínimo 12s; se a lista não couber na tela, rola suavemente até o fim
    const HOLD_TOP = 4000, HOLD_END = 3000, PX_PER_SEC = 45;
    const overflow = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const scrollMs = overflow > 0 ? (overflow / PX_PER_SEC) * 1000 : 0;
    const duration = Math.max(12000, HOLD_TOP + scrollMs + HOLD_END);

    if (ind) {
      ind.style.display = 'flex';
      const lbl = document.getElementById('tv-rotation-label');
      const nxt = document.getElementById('tv-rotation-next');
      if (lbl) lbl.innerHTML = 'Exibindo agora: <strong>' + current.label + '</strong>';
      if (nxt) {
        nxt.textContent = after !== current ? 'A seguir: ' + after.label : 'Atualizando automaticamente';
      }
      const bar = document.getElementById('tv-rotation-progress-bar');
      if (bar) {
        bar.style.transition = 'none';
        bar.style.width = '0%';
        void bar.offsetWidth;
        bar.style.transition = 'width ' + duration + 'ms linear';
        bar.style.width = '100%';
      }
    }

    if (scrollMs > 0) {
      this._tvScrollDelay = setTimeout(() => {
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / scrollMs);
          window.scrollTo({ top: overflow * t });
          if (t < 1) this._tvScrollRaf = requestAnimationFrame(tick);
        };
        this._tvScrollRaf = requestAnimationFrame(tick);
      }, HOLD_TOP);
    }

    this._tvRotateTimer = setTimeout(() => this._tvRotateStep(false), duration);
  }

  /* ─── ESPELHAR NA TV ─────────────────────────────────── */

  _detectMirrorPlatform() {
    const ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    if (/Macintosh|Mac OS X/i.test(ua)) return 'mac';
    if (/Windows/i.test(ua)) return 'windows';
    return 'other';
  }

  openTvMirrorModal() {
    const modal = document.getElementById('modal-tv-mirror');
    const box = document.getElementById('mirror-steps');
    if (!modal || !box) return;

    const guides = {
      ios: {
        title: '🍎 iPhone / iPad (AirPlay)',
        steps: [
          'Abra a <strong>Central de Controle</strong> (deslize para baixo no canto superior direito).',
          'Toque em <strong>Espelhar Tela</strong> (ícone de dois retângulos).',
          'Escolha a <strong>Apple TV</strong> ou a Smart TV compatível com <strong>AirPlay</strong> (Samsung, LG, Sony, TCL…).',
          'Volte ao app e toque em <strong>Preparar tela</strong>. Deite o aparelho para usar a TV inteira.'
        ]
      },
      android: {
        title: '🤖 Android (Chromecast / Smart View / Miracast)',
        steps: [
          'Deslize a barra de notificações para baixo <strong>duas vezes</strong>.',
          'Toque em <strong>Smart View</strong> (Samsung), <strong>Transmitir tela</strong>, <strong>Espelhamento</strong> ou <strong>Screen Cast</strong>.',
          'Escolha a TV (Chromecast, Google TV, Smart TV com espelhamento).',
          'Volte ao app e toque em <strong>Preparar tela</strong>.'
        ]
      },
      windows: {
        title: '🪟 Computador Windows',
        steps: [
          'Pressione <strong>Windows + K</strong> e escolha a TV (Miracast) — ou, no Chrome/Edge, abra o menu <strong>⋮ → Transmitir…</strong> e escolha o Chromecast/TV.',
          'No Chrome, em <strong>Fontes</strong>, selecione <strong>Transmitir guia</strong> para mostrar só o placar.',
          'Toque em <strong>Preparar tela</strong> para ocupar a TV inteira.'
        ]
      },
      mac: {
        title: '💻 Mac',
        steps: [
          'Abra a <strong>Central de Controle</strong> → <strong>Espelhamento de Tela</strong> e escolha a Apple TV / TV AirPlay — ou, no Chrome, menu <strong>⋮ → Transmitir…</strong>.',
          'Toque em <strong>Preparar tela</strong> para ocupar a TV inteira.'
        ]
      },
      hdmi: {
        title: '🔌 Com cabo HDMI',
        steps: [
          'Conecte o computador/celular à TV pelo cabo (ou adaptador USB-C → HDMI).',
          'Selecione na TV a entrada HDMI correta e escolha <strong>Duplicar</strong> a tela.',
          'Toque em <strong>Preparar tela</strong>.'
        ]
      }
    };

    const detected = this._detectMirrorPlatform();
    const primaryKey = guides[detected] ? detected : null;
    const renderGuide = (g, isPrimary) =>
      '<div class="mirror-guide' + (isPrimary ? ' is-primary' : '') + '">' +
        '<div class="mirror-guide-title">' + g.title + (isPrimary ? ' <span class="mirror-detected">Seu aparelho</span>' : '') + '</div>' +
        '<ol>' + g.steps.map(s => '<li>' + s + '</li>').join('') + '</ol>' +
      '</div>';

    let html = primaryKey ? renderGuide(guides[primaryKey], true) : '';
    const others = Object.keys(guides).filter(k => k !== primaryKey);
    html += '<details class="mirror-others"' + (primaryKey ? '' : ' open') + '><summary>Outros aparelhos</summary>' +
      others.map(k => renderGuide(guides[k], false)).join('') + '</details>';
    box.innerHTML = html;

    modal.style.display = 'flex';
  }

  async prepareTvScreen() {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (e) { /* iPhone não permite tela cheia em páginas: segue sem */ }
    try {
      if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
    } catch (e) { /* nem todo aparelho permite travar a orientação */ }
    this._requestWakeLock();
    this.startTvRotation();
    this.showToast('📺 Tela pronta para a TV! O rodízio das telas continua automático.');
  }

  async _requestWakeLock() {
    try {
      if ('wakeLock' in navigator && document.visibilityState === 'visible' && !this._wakeLock) {
        this._wakeLock = await navigator.wakeLock.request('screen');
        this._wakeLock.addEventListener('release', () => { this._wakeLock = null; });
      }
    } catch (e) { this._wakeLock = null; }
  }

  _releaseWakeLock() {
    if (this._wakeLock) {
      this._wakeLock.release().catch(() => {});
      this._wakeLock = null;
    }
  }

  renderTvMode() {
    const active = this.sm.getActiveTournament();
    const titleEl = document.getElementById('tv-main-title');
    const subtitleEl = document.getElementById('tv-main-subtitle');

    if (active) {
      const { TOURNAMENT_FORMATS, CATEGORIES } = window.TournamentConfig;
      const fmt = (TOURNAMENT_FORMATS && TOURNAMENT_FORMATS[active.format]) || {};
      const cat = (CATEGORIES && CATEGORIES.find(c => c.id === active.category)) || {};
      const g = active.gender || 'masculino';
      const genderLabel = g === 'feminino' ? 'Feminino' : g === 'misto' ? 'Misto' : 'Masculino';

      if (titleEl) titleEl.textContent = active.title || 'SUPER BT';
      if (subtitleEl) subtitleEl.textContent = (fmt.name || 'Torneio') + ' · ' + (cat.label || '') + ' · ' + genderLabel + ' · DB Eventos';
    }

    const rounds = this.sm.state.rounds || [];
    let totalMatches = 0;
    let finishedMatches = 0;

    rounds.forEach(rd => {
      (rd.matches || []).forEach(m => {
        if (!m.isByeMatch) {
          totalMatches++;
          if (m.finished) finishedMatches++;
        }
      });
    });

    const pendingMatches = Math.max(0, totalMatches - finishedMatches);

    // Atualizar contadores
    const countTotal = document.getElementById('tv-count-total');
    const countFin = document.getElementById('tv-count-finished');
    const countPend = document.getElementById('tv-count-pending');
    const filterTotal = document.getElementById('tv-filter-total');
    const filterFin = document.getElementById('tv-filter-finished');
    const filterPend = document.getElementById('tv-filter-pending');

    if (countTotal) countTotal.textContent = totalMatches;
    if (countFin) countFin.textContent = finishedMatches;
    if (countPend) countPend.textContent = pendingMatches;
    if (filterTotal) filterTotal.textContent = totalMatches;
    if (filterFin) filterFin.textContent = finishedMatches;
    if (filterPend) filterPend.textContent = pendingMatches;

    // Renderizar a visualização ativa
    if (this._tvView === 'leaderboard') {
      this.renderTvLeaderboard();
    } else if (this._tvView === 'split') {
      this.renderTvMiniCards(this._tvFilter || 'all');
      this.renderTvLeaderboard();
    } else {
      this.renderTvMiniCards(this._tvFilter || 'all');
    }
  }

  renderTvMiniCards(filter = 'all') {
    const stream = document.getElementById('tv-rounds-stream');
    if (!stream) return;

    const rounds = this.sm.state.rounds || [];
    if (!this.sm.state.started || !rounds.length) {
      stream.innerHTML =
        '<div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1.5rem; background: rgba(15,23,42,0.6); border-radius: 16px; border: 1px dashed rgba(255,255,255,0.12);">' +
          '<span style="font-size: 2.5rem; display: block; margin-bottom: 0.85rem;">⏳</span>' +
          '<h3 style="color: #ffffff; font-size: 1.35rem; margin-bottom: 0.5rem;">Torneio ainda não iniciado</h3>' +
          '<p style="color: var(--text-secondary); max-width: 500px; margin: 0 auto;">Cadastre os participantes e inicie o torneio para exibir todos os confrontos em tempo real no telão.</p>' +
        '</div>';
      return;
    }

    const { TOURNAMENT_FORMATS } = window.TournamentConfig;
    const fmt = (TOURNAMENT_FORMATS && TOURNAMENT_FORMATS[this.sm.state.format]) || {};
    const category = this.sm.state.category;
    const currentRound = this.sm.state.currentRound || 1;

    let roundsHtml = '';

    rounds.forEach(rd => {
      const allDone = rd.matches.length > 0 && rd.matches.every(m => m.finished || m.isByeMatch);
      const hasFinished = rd.matches.some(m => m.finished);

      const statusText = allDone ? '✓ Concluída' : (hasFinished ? '⚡ Em Jogo' : '⏳ A Disputar');
      const statusClass = allDone ? 'concluida' : (hasFinished ? 'em-andamento' : 'pendente');

      let matchesList = rd.matches || [];
      if (filter === 'finished') {
        matchesList = matchesList.filter(m => !!m.finished && !m.isByeMatch);
      } else if (filter === 'pending') {
        matchesList = matchesList.filter(m => !m.finished && !m.isByeMatch);
      }

      if (filter !== 'all' && matchesList.length === 0) {
        return;
      }

      let miniCardsHtml = '';
      matchesList.forEach(m => {
        if (m.isByeMatch) return;

        const isFin = !!m.finished;
        const winnerA = isFin && m.scoreA > m.scoreB;
        const winnerB = isFin && m.scoreB > m.scoreA;

        const teamALabel = this._teamLabel(m.teamA, category, fmt);
        const teamBLabel = this._teamLabel(m.teamB, category, fmt);

        miniCardsHtml +=
          '<div class="tv-mini-card ' + (isFin ? 'is-finished' : 'is-pending') + '" data-status="' + (isFin ? 'finished' : 'pending') + '">' +
            '<div class="tv-mini-card-header">' +
              '<span class="tv-mini-court-pill">' + (m.court || 'Quadra') + '</span>' +
              '<span class="tv-mini-status-badge ' + (isFin ? 'status-finished' : 'status-pending') + '">' +
                (isFin ? '✓ Realizado' : '⏳ Por Acontecer') +
              '</span>' +
            '</div>' +
            '<div class="tv-mini-card-body">' +
              '<div class="tv-mini-team team-a ' + (winnerA ? 'is-winner' : '') + ' ' + (isFin ? 'has-finished' : '') + '">' +
                '<span class="tv-mini-team-names">' + teamALabel + '</span>' +
                (winnerA ? '<span class="tv-winner-tag">🏆 Vitória</span>' : '') +
              '</div>' +
              '<div class="tv-mini-score-wrap">' +
                (isFin ?
                  ('<div class="tv-mini-score-box finished">' +
                    '<span class="tv-score-num ' + (winnerA ? 'win' : '') + '">' + m.scoreA + '</span>' +
                    '<span class="tv-score-divider">&times;</span>' +
                    '<span class="tv-score-num ' + (winnerB ? 'win' : '') + '">' + m.scoreB + '</span>' +
                  '</div>') :
                  ('<div class="tv-mini-score-box pending">' +
                    '<span class="tv-vs-badge">VS</span>' +
                  '</div>')
                ) +
              '</div>' +
              '<div class="tv-mini-team team-b ' + (winnerB ? 'is-winner' : '') + ' ' + (isFin ? 'has-finished' : '') + '">' +
                '<span class="tv-mini-team-names">' + teamBLabel + '</span>' +
                (winnerB ? '<span class="tv-winner-tag">🏆 Vitória</span>' : '') +
              '</div>' +
            '</div>' +
          '</div>';
      });

      let byeHtml = '';
      if (rd.byePlayers && rd.byePlayers.length > 0 && filter === 'all') {
        const byeNames = rd.byePlayers.map(p => p.name).join(', ');
        byeHtml = '<div class="tv-round-bye">💤 Folga: <strong>' + byeNames + '</strong></div>';
      }

      roundsHtml +=
        '<div class="tv-round-card">' +
          '<div class="tv-round-header">' +
            '<div class="tv-round-title-wrap">' +
              '<span class="tv-round-badge">R' + rd.round + '</span>' +
              '<h3 class="tv-round-title">Rodada ' + rd.round + '</h3>' +
            '</div>' +
            '<span class="tv-round-status-pill ' + statusClass + '">' + statusText + '</span>' +
          '</div>' +
          byeHtml +
          '<div class="tv-mini-cards-list">' +
            miniCardsHtml +
          '</div>' +
        '</div>';
    });

    if (!roundsHtml) {
      stream.innerHTML =
        '<div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem; color: var(--text-secondary);">' +
          '<p>Nenhum confronto encontrado para o filtro selecionado.</p>' +
        '</div>';
    } else {
      stream.innerHTML = roundsHtml;
    }
  }

  renderTvLeaderboard() {
    const container = document.getElementById('tv-leaderboard-container');
    if (!container) return;

    const { TOURNAMENT_FORMATS } = window.TournamentConfig;
    const fmt = (TOURNAMENT_FORMATS && TOURNAMENT_FORMATS[this.sm.state.format]) || {};
    const isMixed = !!fmt.isMixed;

    if (isMixed) {
      const { men, women } = this.sm.getMixedLeaderboards();
      container.innerHTML =
        '<div class="leaderboard-dual-grid">' +
          '<div class="dual-column">' +
            '<div class="dual-column-header men-header">' +
              '<span class="gender-badge men">👨 Masculino</span>' +
            '</div>' +
            '<div class="podium-wrapper podium-compact" id="tv-podium-men"></div>' +
            '<div class="card table-card">' +
              '<table class="leaderboard-table">' +
                '<thead>' +
                  '<tr>' +
                    '<th class="text-center">#</th>' +
                    '<th>Atleta</th>' +
                    '<th class="text-center">PJ</th>' +
                    '<th class="text-center">V</th>' +
                    '<th class="text-center">D</th>' +
                    '<th class="text-center">GP</th>' +
                    '<th class="text-center">GC</th>' +
                    '<th class="text-center">SG</th>' +
                    '<th class="text-center">%</th>' +
                  '</tr>' +
                '</thead>' +
                '<tbody id="tv-leaderboard-body-men"></tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
          '<div class="dual-column">' +
            '<div class="dual-column-header women-header">' +
              '<span class="gender-badge women">👩 Feminino</span>' +
            '</div>' +
            '<div class="podium-wrapper podium-compact" id="tv-podium-women"></div>' +
            '<div class="card table-card">' +
              '<table class="leaderboard-table">' +
                '<thead>' +
                  '<tr>' +
                    '<th class="text-center">#</th>' +
                    '<th>Atleta</th>' +
                    '<th class="text-center">PJ</th>' +
                    '<th class="text-center">V</th>' +
                    '<th class="text-center">D</th>' +
                    '<th class="text-center">GP</th>' +
                    '<th class="text-center">GC</th>' +
                    '<th class="text-center">SG</th>' +
                    '<th class="text-center">%</th>' +
                  '</tr>' +
                '</thead>' +
                '<tbody id="tv-leaderboard-body-women"></tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
        '</div>';
      this._renderPodium('tv-podium-men', men);
      this._renderPodium('tv-podium-women', women);
      this._renderTable('tv-leaderboard-body-men', men);
      this._renderTable('tv-leaderboard-body-women', women);
    } else {
      const list = this.sm.getLeaderboard();
      container.innerHTML =
        '<div class="podium-wrapper" id="tv-podium-single"></div>' +
        '<div class="card table-card">' +
          '<table class="leaderboard-table">' +
            '<thead>' +
              '<tr>' +
                '<th class="text-center">#</th>' +
                '<th>Atleta</th>' +
                '<th class="text-center">PJ</th>' +
                '<th class="text-center">V</th>' +
                '<th class="text-center">D</th>' +
                '<th class="text-center">GP</th>' +
                '<th class="text-center">GC</th>' +
                '<th class="text-center">SG</th>' +
                '<th class="text-center">%</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody id="tv-leaderboard-body-single"></tbody>' +
          '</table>' +
        '</div>';
      this._renderPodium('tv-podium-single', list);
      this._renderTable('tv-leaderboard-body-single', list);
    }
  }

  _refreshTvModeIfActive() {
    if (document.body.classList.contains('tv-mode')) {
      this.renderTvMode();
    }
  }
}

window.TournamentUI = TournamentUI;
