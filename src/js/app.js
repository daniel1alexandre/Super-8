/**
 * SUPER BEACH TENNIS - APP PRINCIPAL (com Autenticação)
 */
document.addEventListener("DOMContentLoaded", () => {
  const auth = window.authManager;

  /* ══════════════════════════════════════════════════════
     SISTEMA DE LOGIN
  ══════════════════════════════════════════════════════ */

  const screenLogin     = document.getElementById("screen-login");
  const screenSelection = document.getElementById("screen-selection");
  const screenApp       = document.getElementById("screen-app");

  // ── Bolinhas de Beach Tennis flutuando no Login ───────
  function spawnBeachTennisBalls() {
    const container = document.getElementById("login-particles");
    if (!container) return;
    container.innerHTML = "";

    // Gera o SVG de uma bola oficial de beach tennis (Stage 2 Laranja/Amarelo com costura e iluminação 3D)
    function createBallSvg(variant, idSuffix, initialAngle) {
      const gradId = `btGrad_${idSuffix}`;
      const clipId = `btClip_${idSuffix}`;

      // Amarelo neon feltro e laranja beach tennis de alto contraste e vibração
      const yellowFelt = "#c4f000";
      const orangeBt   = "#ff4400";

      // Variante 1: Divisão horizontal (Topo Laranja, Base Amarela)
      // Variante 0: Divisão vertical (Direita Laranja, Esquerda Amarela)
      const orangePath = variant === 1
        ? `<path d="M 3,50 A 47,47 0 0,1 97,50 L 3,50 Z" fill="${orangeBt}" />`
        : `<path d="M 50,3 A 47,47 0 0,1 50,97 L 50,3 Z" fill="${orangeBt}" />`;

      return `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="transform: rotate(${initialAngle}deg); transform-origin: 50% 50%; width:100%; height:100%;">
          <defs>
            <radialGradient id="${gradId}" cx="30%" cy="26%" r="72%">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.32" />
              <stop offset="35%" stop-color="#ffffff" stop-opacity="0.0" />
              <stop offset="76%" stop-color="#000000" stop-opacity="0.22" />
              <stop offset="100%" stop-color="#000000" stop-opacity="0.52" />
            </radialGradient>
            <clipPath id="${clipId}">
              <circle cx="50" cy="50" r="47" />
            </clipPath>
          </defs>
          <g clip-path="url(#${clipId})">
            <!-- Base feltro amarelo -->
            <circle cx="50" cy="50" r="47" fill="${yellowFelt}" />
            <!-- Metade laranja oficial de Beach Tennis -->
            ${orangePath}
            <!-- Costuras brancas curvadas clássicas de tênis -->
            <path d="M 16,22 C 37,35 37,65 16,78" fill="none" stroke="#ffffff" stroke-width="4.8" stroke-linecap="round" opacity="0.96" />
            <path d="M 84,22 C 63,35 63,65 84,78" fill="none" stroke="#ffffff" stroke-width="4.8" stroke-linecap="round" opacity="0.96" />
            <!-- Efeito esférico e relevo 3D sem lavar as cores -->
            <circle cx="50" cy="50" r="47" fill="url(#${gradId})" />
          </g>
          <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(0,0,0,0.25)" stroke-width="1.6" />
        </svg>
      `;
    }

    const totalBalls = 20;
    for (let i = 0; i < totalBalls; i++) {
      const ball = document.createElement("div");
      ball.className = "login-particle-ball";

      // Variação de tamanho: 30px até 68px
      const size = Math.floor(Math.random() * 38) + 30;
      const leftPos = Math.floor(Math.random() * 94) + 3; // 3% a 97% da largura
      const duration = (Math.random() * 9 + 8).toFixed(1); // 8s a 17s
      const delay = (-Math.random() * 16).toFixed(1); // Preencher a tela desde o início
      const sway = Math.floor(Math.random() * 32 + 16); // Balanço lateral em px
      const targetOpacity = (Math.random() * 0.32 + 0.60).toFixed(2); // 0.60 a 0.92
      const initialAngle = Math.floor(Math.random() * 360);
      const isSmall = size < 36;

      ball.style.width = `${size}px`;
      ball.style.height = `${size}px`;
      ball.style.left = `${leftPos}%`;
      ball.style.setProperty("--sway", `${sway}px`);
      ball.style.setProperty("--target-opacity", targetOpacity);
      ball.style.animationDuration = `${duration}s`;
      ball.style.animationDelay = `${delay}s`;

      if (isSmall) {
        ball.style.filter = "blur(1.2px) drop-shadow(0 4px 10px rgba(0,0,0,0.3))";
      }

      const variant = i % 2;
      ball.innerHTML = createBallSvg(variant, `${i}_${Date.now()}`, initialAngle);
      container.appendChild(ball);
    }
  }
  spawnBeachTennisBalls();

  // ── Mostrar/ocultar tela de login ───────────────────
  function showLoginScreen() {
    if (screenLogin)     screenLogin.classList.remove("auth-hidden");
    if (screenSelection) screenSelection.classList.add("sel-hidden");
    if (screenApp)       screenApp.classList.add("sel-hidden");
    const screenGroups = document.getElementById("screen-groups");
    if (screenGroups)    screenGroups.classList.add("sel-hidden");
  }

  function hideLoginScreen() {
    if (screenLogin) screenLogin.classList.add("auth-hidden");
  }

  // ── Toggle visibilidade de senha ────────────────────
  const btnTogglePwd = document.getElementById("btn-toggle-pwd");
  const loginPwdInp  = document.getElementById("login-password");
  if (btnTogglePwd && loginPwdInp) {
    btnTogglePwd.addEventListener("click", () => {
      const isText = loginPwdInp.type === "text";
      loginPwdInp.type = isText ? "password" : "text";
      btnTogglePwd.textContent = isText ? "👁️" : "🙈";
    });
  }

  // ── Submissão do formulário de login ────────────────
  const loginForm   = document.getElementById("login-form");
  const loginErrEl  = document.getElementById("login-error");
  const loginErrTxt = document.getElementById("login-error-text");
  const btnLogin    = document.getElementById("btn-do-login");

  function showLoginError(msg) {
    if (loginErrTxt) loginErrTxt.textContent = msg;
    if (loginErrEl) {
      loginErrEl.classList.add("visible");
      setTimeout(() => loginErrEl.classList.remove("visible"), 4000);
    }
    [document.getElementById("login-username"), loginPwdInp].forEach(inp => {
      if (!inp) return;
      inp.classList.add("input-error");
      setTimeout(() => inp.classList.remove("input-error"), 600);
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("login-username").value.trim();
      const password = loginPwdInp ? loginPwdInp.value : "";

      if (!username || !password) {
        showLoginError("Preencha o usuário e a senha.");
        return;
      }

      if (btnLogin) btnLogin.classList.add("loading");

      setTimeout(async () => {
        const result = await auth.login(username, password);
        if (btnLogin) btnLogin.classList.remove("loading");

        if (!result.success) {
          showLoginError(result.error || "Credenciais inválidas.");
          return;
        }

        hideLoginScreen();
        updateUserBadge(result.user);
        applyPermissions(result.user.role);

        // Sincronizar dados mais recentes da nuvem imediatamente após login
        if (sm && typeof sm._pullFromFirebase === 'function') {
          sm._pullFromFirebase().then(() => {
            if (typeof window.onTournamentsSynced === 'function') {
              window.onTournamentsSynced();
            }
          });
        }
        if (auth && typeof auth.syncFromFirebase === 'function') {
          auth.syncFromFirebase();
        }

        if (appInitialized) {
          const active = sm.getActiveTournament();
          if (!active) {
            ui.showScreen("selection");
          }
          ui.renderActiveTournamentsList();
          ui.renderTournamentSwitcher();
          ui.updateAppHeader();
        } else {
          initApp();
        }
      }, 600);
    });
  }

  /* ══════════════════════════════════════════════════════
     BADGE DE USUÁRIO NO HEADER
  ══════════════════════════════════════════════════════ */

  function updateUserBadge(user) {
    if (!user) return;
    const avatar   = document.getElementById("user-badge-avatar");
    const name     = document.getElementById("user-badge-name");
    const role     = document.getElementById("user-badge-role");
    const adminBtn = document.getElementById("btn-admin-users");

    const selAvatar   = document.getElementById("sel-user-badge-avatar");
    const selName     = document.getElementById("sel-user-badge-name");
    const selRole     = document.getElementById("sel-user-badge-role");
    const selAdminBtn = document.getElementById("btn-sel-admin-users");

    const initials = (user.displayName || user.username || "?")
      .split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
    const roleLabels = { admin: "Admin", operator: "Operador", viewer: "Viewer" };

    if (avatar) { avatar.textContent = initials; avatar.className = "user-badge-avatar role-" + user.role; }
    if (name)   name.textContent = user.displayName || user.username;
    if (role)   { role.textContent = roleLabels[user.role] || user.role; role.className = "user-badge-role role-" + user.role; }
    if (adminBtn) adminBtn.style.display = user.role === "admin" ? "flex" : "none";

    if (selAvatar)   { selAvatar.textContent = initials; selAvatar.className = "user-badge-avatar role-" + user.role; }
    if (selName)     selName.textContent = user.displayName || user.username;
    if (selRole)     { selRole.textContent = roleLabels[user.role] || user.role; selRole.className = "user-badge-role role-" + user.role; }
    if (selAdminBtn) selAdminBtn.style.display = user.role === "admin" ? "flex" : "none";

    // Permitir clicar no nome do administrador para abrir a tela de cadastro de novos usuários
    const userBadgeEl    = document.getElementById("user-badge");
    const selUserBadgeEl = document.getElementById("sel-user-badge");
    if (user.role === "admin") {
      if (userBadgeEl) {
        userBadgeEl.classList.add("user-badge--clickable");
        userBadgeEl.setAttribute("title", "👑 Administrador: clique para cadastrar novos usuários");
      }
      if (selUserBadgeEl) {
        selUserBadgeEl.classList.add("user-badge--clickable");
        selUserBadgeEl.setAttribute("title", "👑 Administrador: clique para cadastrar novos usuários");
      }
    } else {
      if (userBadgeEl) {
        userBadgeEl.classList.remove("user-badge--clickable");
        userBadgeEl.removeAttribute("title");
      }
      if (selUserBadgeEl) {
        selUserBadgeEl.classList.remove("user-badge--clickable");
        selUserBadgeEl.removeAttribute("title");
      }
    }
  }

  /* ══════════════════════════════════════════════════════
     PERMISSÕES
  ══════════════════════════════════════════════════════ */

  function applyPermissions(role) {
    const restrictedForViewer = [
      "#btn-start-tournament", "#btn-demo-players",
      "#btn-cancel-setup", "#btn-cancel-tournament", "#btn-proceed-setup",
      "#btn-create-another-tournament", "#btn-header-new-tournament"
    ];

    if (role === "viewer") {
      restrictedForViewer.forEach(sel => {
        const el = document.querySelector(sel);
        if (el) el.style.display = "none";
      });
      document.addEventListener("click", (e) => {
        if (e.target.classList.contains("btn-save-match") ||
            e.target.classList.contains("btn-edit-match")) {
          e.stopImmediatePropagation();
          ui.showToast("🔒 Seu perfil (Visualizador) é somente leitura. Não é permitido alterar resultados.");
        }
      }, true);
    } else {
      // Perfil operador e admin: garantir que os botões de ação fiquem visíveis e habilitados
      restrictedForViewer.forEach(sel => {
        const el = document.querySelector(sel);
        if (el) el.style.display = "";
      });
    }
  }

  /* ══════════════════════════════════════════════════════
     LOGOUT
  ══════════════════════════════════════════════════════ */

  function handleUserLogout() {
    if (confirm("Deseja realmente sair do sistema?")) {
      auth.logout();
      window.location.reload();
    }
  }

  const btnLogout = document.getElementById("btn-logout");
  if (btnLogout) {
    btnLogout.addEventListener("click", handleUserLogout);
  }

  const btnSelLogout = document.getElementById("btn-sel-logout");
  if (btnSelLogout) {
    btnSelLogout.addEventListener("click", handleUserLogout);
  }

  /* ══════════════════════════════════════════════════════
     APP PRINCIPAL
  ══════════════════════════════════════════════════════ */

  const sm = new TournamentStateManager();
  const ui = new TournamentUI(sm);
  let appInitialized = false;

  function initApp() {
    if (appInitialized) return;
    appInitialized = true;
    ui.init();
    if (window.GroupsUI) window.groupsUI = new window.GroupsUI(sm, ui);
    wireAppEvents();
  }

  /* ══════════════════════════════════════════════════════
     VERIFICAR SESSÃO EXISTENTE & STATUS NUVEM
  ══════════════════════════════════════════════════════ */

  function updateCloudStatusPills() {
    const isReady = window.FirebaseConfig && window.FirebaseConfig.isReady();
    const loginPill = document.getElementById("login-cloud-status");
    if (loginPill) {
      if (isReady) {
        loginPill.className = "login-cloud-status connected";
        loginPill.innerHTML = "🟢 Nuvem Firebase Conectada";
      } else {
        loginPill.className = "login-cloud-status disconnected";
        loginPill.innerHTML = "🟡 Nuvem Desconectada (Chaves pendentes)";
      }
    }
  }

  updateCloudStatusPills();
  if (window.FirebaseConfig && typeof window.FirebaseConfig.onReady === 'function') {
    window.FirebaseConfig.onReady(() => {
      updateCloudStatusPills();
    });
  }
  setTimeout(updateCloudStatusPills, 1000);
  setTimeout(updateCloudStatusPills, 3000);

  // Sempre exibir a tela de login ao abrir o endereço do projeto.
  // A sessão anterior é encerrada ao carregar a página (os dados dos torneios são preservados).
  auth.logout();
  showLoginScreen();

  // Monitorar se a conta do usuário atual for desativada pelo administrador
  window.addEventListener("storage", (e) => {
    if (e.key === "SUPER_BT_AUTH_V1" || e.key === "SUPER_BT_SESSION_V1") {
      const current = auth.getCurrentUser();
      if (!current) {
        showLoginScreen();
        ui.showToast("🔒 Sessão encerrada: usuário inativo ou deslogado.", 4000);
      }
    }
  });



  function wireAppEvents() {

    /* ─── CRIAR NOVO TORNEIO ─── */
    document.getElementById("btn-proceed-setup").addEventListener("click", () => {
      if (!ui._selectedCategory || !ui._selectedFormat) return;

      const titleInput = document.getElementById("input-tournament-title");
      const titleVal = titleInput ? titleInput.value.trim() : "";
      if (!titleVal) {
        const err = document.getElementById("title-error-msg");
        if (err) err.style.display = "block";
        if (titleInput) {
          titleInput.classList.add("input-error");
          titleInput.focus();
          titleInput.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        ui.showToast("⚠️ O título do torneio é obrigatório!");
        return;
      }

      const newTourn = sm.createTournament(ui._selectedCategory, ui._selectedFormat, titleVal, ui._selectedGender);
      if (newTourn) {
        ui.openTournament(newTourn.id);
        ui.showToast("✨ Torneio \"" + newTourn.title + "\" criado com sucesso!");
      }
    });

    /* ─── BOTÃO "+ NOVO TORNEIO" ─── */
    const btnCreateAnother = document.getElementById("btn-create-another-tournament");
    if (btnCreateAnother) {
      btnCreateAnother.addEventListener("click", () => {
        const stepCat = document.getElementById("step-category");
        if (stepCat) stepCat.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    const btnHeaderNew = document.getElementById("btn-header-new-tournament");
    if (btnHeaderNew) {
      btnHeaderNew.addEventListener("click", () => {
        ui.goToSelection();
        const stepCat = document.getElementById("step-category");
        if (stepCat) stepCat.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    /* ─── SELETOR DE TORNEIOS NO HEADER ─── */
    const selectSwitcher = document.getElementById("select-tournament-switcher");
    if (selectSwitcher) {
      selectSwitcher.addEventListener("change", (e) => {
        if (e.target.value) ui.openTournament(e.target.value);
      });
    }

    /* ─── CONTINUAR TORNEIO ─── */
    const btnResume = document.getElementById("btn-resume-tournament");
    if (btnResume) {
      btnResume.addEventListener("click", () => {
        const active = sm.getActiveTournament();
        if (active) ui.openTournament(active.id);
        else ui.goToSelection();
      });
    }

    /* ─── ABAS ─── */
    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", e => ui.switchTab(e.currentTarget.dataset.tab));
    });

    /* ─── VOLTAR À SELEÇÃO ─── */
    const btnBackSel = document.getElementById("btn-back-selection");
    if (btnBackSel) {
      btnBackSel.addEventListener("click", (e) => { e.preventDefault(); ui.goToSelection(); });
    }

    /* ─── DEMO PLAYERS ─── */
    document.getElementById("btn-demo-players").addEventListener("click", () => {
      const { CATEGORIES, TOURNAMENT_FORMATS } = window.TournamentConfig;
      const cat = CATEGORIES.find(c => c.id === sm.state.category);
      const fmt = TOURNAMENT_FORMATS[sm.state.format];
      if (!cat || !fmt) return;

      if (fmt.isMixed) {
        const demosM = cat.demoNamesM || [];
        const demosF = cat.demoNamesF || [];
        document.querySelectorAll(".player-name-input[data-gender='m']").forEach((inp, i) => {
          inp.value = demosM[i] || ("Homem " + (i + 1));
          const idx = parseInt(inp.dataset.index);
          if (sm.state.players[idx]) sm.state.players[idx].name = inp.value;
        });
        document.querySelectorAll(".player-name-input[data-gender='f']").forEach((inp, i) => {
          inp.value = demosF[i] || ("Mulher " + (i + 1));
          const idx = parseInt(inp.dataset.index);
          if (sm.state.players[idx]) sm.state.players[idx].name = inp.value;
        });
        sm.saveState();
      } else {
        const isFem = sm.state.gender === "feminino";
        const demoPool = (isFem && cat.demoNamesF) ? cat.demoNamesF : (cat.demoNames || []);
        const demos = demoPool.slice(0, fmt.players);
        const fallbackLabel = isFem ? (cat.id === "duplas" ? "Dupla" : "Atleta") : (cat.playerLabel || "Jogador");
        document.querySelectorAll(".player-name-input").forEach((inp, i) => {
          inp.value = demos[i] || (fallbackLabel + " " + (i + 1));
          const idx = parseInt(inp.dataset.index);
          if (sm.state.players[idx]) sm.state.players[idx].name = inp.value;
        });
        sm.saveState();
      }
    });

    /* ─── SALVAR NOMES AO DIGITAR ─── */
    document.getElementById("players-input-grid").addEventListener("input", e => {
      if (e.target.classList.contains("player-name-input")) {
        const idx = parseInt(e.target.dataset.index);
        if (sm.state.players[idx] !== undefined) {
          sm.state.players[idx].name = e.target.value;
          sm.saveState();
        }
      }
    });

    /* ─── INICIAR TORNEIO ─── */
    document.getElementById("btn-start-tournament").addEventListener("click", () => {
      const inputs = document.querySelectorAll(".player-name-input");
      const { CATEGORIES, TOURNAMENT_FORMATS } = window.TournamentConfig;
      const cat = CATEGORIES.find(c => c.id === sm.state.category) || {};
      const fmt = TOURNAMENT_FORMATS[sm.state.format] || {};
      const label = cat.playerLabel || "Jogador";

      const playersList = [];
      inputs.forEach((inp) => {
        const idx    = parseInt(inp.dataset.index);
        const id     = inp.dataset.id     || (sm.state.players[idx] && sm.state.players[idx].id) || ("p" + (idx + 1));
        const gender = inp.dataset.gender || (sm.state.players[idx] && sm.state.players[idx].gender) || null;
        const num    = id ? id.replace(/[a-z]/gi, "") : (idx + 1);
        const name   = inp.value.trim() || (gender === "m" ? "Homem " + num : gender === "f" ? "Mulher " + num : label + " " + (idx + 1));
        playersList.push({ id, name, gender });
      });

      sm.setPlayers(playersList);
      sm.startTournament();
      ui.renderRoundsNav();
      ui.renderMatches();
      ui.renderLeaderboard();
      ui.updateHeaderProgress();
      ui.switchTab("matches");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    /* ─── MODO TV ─── */
    document.getElementById("btn-tv-mode").addEventListener("click", () => {
      ui.toggleTvMode();
    });

    /* ─── COMPARTILHAR ─── */
    const modalShare = document.getElementById("modal-share");
    document.getElementById("btn-share-results").addEventListener("click", () => {
      document.getElementById("share-text-area").value = ui.generateShareText();
      modalShare.style.display = "flex";
    });
    document.getElementById("btn-close-modal").addEventListener("click", () => { modalShare.style.display = "none"; });
    document.getElementById("btn-copy-share").addEventListener("click", () => {
      const ta = document.getElementById("share-text-area");
      navigator.clipboard.writeText(ta.value).then(() => {
        const btn = document.getElementById("btn-copy-share");
        const orig = btn.innerHTML;
        btn.innerHTML = "✅ Copiado!";
        setTimeout(() => btn.innerHTML = orig, 2000);
      });
    });
    document.getElementById("btn-open-whatsapp").addEventListener("click", () => {
      const text = encodeURIComponent(document.getElementById("share-text-area").value);
      window.open("https://api.whatsapp.com/send?text=" + text, "_blank");
    });
    // Compartilhamento nativo do celular (WhatsApp, Instagram, Telegram, e-mail…)
    const btnNativeShare = document.getElementById("btn-native-share");
    if (btnNativeShare && navigator.share) {
      btnNativeShare.style.display = "";
      btnNativeShare.addEventListener("click", () => {
        const active = sm.getActiveTournament();
        navigator.share({
          title: (active && active.title) || window.ShareFormat.APP_NAME,
          text: document.getElementById("share-text-area").value
        }).catch(() => {});
      });
    }

    /* ─── CANCELAR / EXCLUIR TORNEIO ─── */
    const modalDelete        = document.getElementById("modal-confirm-delete");
    const btnCloseDeleteModal = document.getElementById("btn-close-delete-modal");
    const btnAbortDelete     = document.getElementById("btn-abort-delete");
    const btnExecuteDelete   = document.getElementById("btn-execute-delete");
    let tournamentIdToDelete = null;

    function openDeleteModal(id, title) {
      tournamentIdToDelete = id || (sm.data ? sm.data.activeTournamentId : null);
      const active = id ? sm.getTournaments().find(t => t.id === id) : sm.getActiveTournament();
      const modalText = document.querySelector("#modal-confirm-delete .modal-warning-text");
      if (modalText) {
        const tournName = title || (active ? active.title : "este torneio");
        modalText.textContent = `Deseja realmente cancelar e excluir "${tournName}"?`;
      }
      if (modalDelete) modalDelete.style.display = "flex";
    }

    window.handleDeleteTournamentRequest = (id, title) => openDeleteModal(id, title);

    function closeDeleteModal() {
      if (modalDelete) modalDelete.style.display = "none";
      tournamentIdToDelete = null;
    }

    function executeDeleteTournament() {
      const id = tournamentIdToDelete || (sm.data ? sm.data.activeTournamentId : null);
      closeDeleteModal();
      if (id) sm.deleteTournament(id); else sm.resetTournament();

      const remaining = sm.getTournaments();
      const isAppActive = !document.getElementById("screen-app").classList.contains("sel-hidden");
      if (isAppActive) {
        if (remaining.length > 0 && sm.getActiveTournament()) ui.openTournament(sm.data.activeTournamentId);
        else ui.goToSelection();
      } else {
        ui.renderActiveTournamentsList();
        ui.updateActiveTournamentBanner();
      }
      ui.showToast("🗑️ Torneio excluído com sucesso!");
    }

    if (btnCloseDeleteModal) btnCloseDeleteModal.addEventListener("click", closeDeleteModal);
    if (btnAbortDelete)      btnAbortDelete.addEventListener("click", closeDeleteModal);
    if (btnExecuteDelete)    btnExecuteDelete.addEventListener("click", executeDeleteTournament);
    if (modalDelete) modalDelete.addEventListener("click", e => { if (e.target === modalDelete) closeDeleteModal(); });

    /* ─── LIMPAR RESULTADOS E REINICIAR TORNEIO ─── */
    const modalReset         = document.getElementById("modal-confirm-reset");
    const btnClearMatches    = document.getElementById("btn-clear-matches");
    const btnCloseResetModal = document.getElementById("btn-close-reset-modal");
    const btnAbortReset      = document.getElementById("btn-abort-reset");
    const btnExecuteReset    = document.getElementById("btn-execute-reset");

    function openResetModal() {
      if (modalReset) modalReset.style.display = "flex";
    }

    function closeResetModal() {
      if (modalReset) modalReset.style.display = "none";
    }

    function executeResetTournamentResults() {
      closeResetModal();
      sm.resetTournamentResults();
      ui.renderRoundsNav();
      ui.renderMatches();
      ui.renderLeaderboard();
      ui.updateHeaderProgress();
      ui._refreshMatchupsIfActive();
      ui._refreshTvModeIfActive();
      ui.switchTab("matches");
      window.scrollTo({ top: 0, behavior: "smooth" });
      ui.showToast("🔄 Torneio reiniciado! Todos os resultados foram limpos e os atletas mantidos.");
    }

    if (btnClearMatches)     btnClearMatches.addEventListener("click", openResetModal);
    if (btnCloseResetModal)  btnCloseResetModal.addEventListener("click", closeResetModal);
    if (btnAbortReset)       btnAbortReset.addEventListener("click", closeResetModal);
    if (btnExecuteReset)     btnExecuteReset.addEventListener("click", executeResetTournamentResults);
    if (modalReset) modalReset.addEventListener("click", e => { if (e.target === modalReset) closeResetModal(); });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDeleteModal();
        closeResetModal();
        if (modalShare) modalShare.style.display = "none";
        const mAdmin = document.getElementById("modal-admin-users");
        if (mAdmin) mAdmin.style.display = "none";
        const mPwd = document.getElementById("modal-change-pwd");
        if (mPwd) mPwd.style.display = "none";
        ui.closeMatchupModal();
      }
    });

    ["#btn-cancel-tournament","#btn-reset-tournament","#btn-cancel-setup","#btn-delete-banner-tournament"]
      .forEach(sel => {
        const el = document.querySelector(sel);
        if (el) el.addEventListener("click", e => { e.preventDefault(); openDeleteModal(); });
      });

  } // fim wireAppEvents

  /* ══════════════════════════════════════════════════════
     PAINEL ADMIN: GERENCIAR USUÁRIOS
  ══════════════════════════════════════════════════════ */

  const modalAdmin      = document.getElementById("modal-admin-users");
  const btnAdminOpen    = document.getElementById("btn-admin-users");
  const btnSelAdminOpen = document.getElementById("btn-sel-admin-users");
  const selUserBadgeEl  = document.getElementById("sel-user-badge");
  const userBadgeEl     = document.getElementById("user-badge");
  const btnAdminClose   = document.getElementById("btn-close-admin-modal");
  const adminFeedback   = document.getElementById("admin-form-feedback");

  function openAdminModal() {
    if (!auth.isAdmin()) return;
    renderUsersList();
    if (modalAdmin) {
      modalAdmin.style.display = "flex";
      setTimeout(() => {
        const inp = document.getElementById("new-user-username");
        if (inp) inp.focus();
      }, 100);
    }
  }

  function closeAdminModal() {
    if (modalAdmin) modalAdmin.style.display = "none";
    clearAdminForm();
  }

  if (btnAdminOpen)    btnAdminOpen.addEventListener("click", openAdminModal);
  if (btnSelAdminOpen) btnSelAdminOpen.addEventListener("click", openAdminModal);

  // Ao clicar no nome ou badge do administrador, abrir cadastro de usuários
  if (selUserBadgeEl) {
    selUserBadgeEl.addEventListener("click", (e) => {
      if (auth.isAdmin()) {
        e.preventDefault();
        openAdminModal();
      }
    });
  }
  if (userBadgeEl) {
    userBadgeEl.addEventListener("click", (e) => {
      if (auth.isAdmin()) {
        e.preventDefault();
        openAdminModal();
      }
    });
  }

  if (btnAdminClose) btnAdminClose.addEventListener("click", closeAdminModal);
  if (modalAdmin) modalAdmin.addEventListener("click", e => { if (e.target === modalAdmin) closeAdminModal(); });

  // ── Renderizar lista de usuários ────────────────────
  function renderUsersList() {
    const listBody = document.getElementById("admin-users-list-body");
    const countEl  = document.getElementById("admin-users-count");
    if (!listBody) return;

    const users = auth.getUsers();
    if (countEl) countEl.textContent = users.length;

    const roleLabels = { admin: "👑 Administrador", operator: "🎯 Operador", viewer: "👁️ Visualizador" };

    listBody.innerHTML = "";
    users.forEach(user => {
      const card = document.createElement("div");
      const isProtected = user.id === "admin-001";
      const exp = auth.getUserExpiration(user);
      const plainPwd = auth.getUserPassword(user.id);

      card.className = "user-card" +
        (user.active === false ? " inactive" : "") +
        (exp.isExpired && !isProtected ? " expired" : "");

      const initials = (user.displayName || user.username).split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();

      card.innerHTML =
        `<div class="user-card-top">
           <div class="user-card-avatar role-${user.role}">${initials}</div>
           <div class="user-card-info">
             <div class="user-card-name">${user.displayName || user.username}</div>
             <div class="user-card-username">@${user.username}</div>
           </div>
           <div class="user-card-badges">
             <span class="permission-badge role-${user.role}">${roleLabels[user.role] || user.role}</span>
             ${user.active === false ? '<span class="badge-inactive">⏸️ Desabilitado</span>' : '<span class="badge-active">🟢 Habilitado</span>'}
             <span class="countdown-badge ${exp.badgeClass}">${exp.label}</span>
           </div>
         </div>

         ${!isProtected ? `
         <div class="user-card-meta">
           <div class="user-meta-dates">
             <span>📅 Criado em: <strong>${exp.createdDate}</strong></span>
             <span>🏁 Vencimento (30 dias): <strong>${exp.expireDate}</strong></span>
           </div>
           <div class="user-countdown-bar" title="${exp.label}">
             <div class="user-countdown-fill ${exp.badgeClass}" style="width: ${exp.percent}%;"></div>
           </div>
         </div>
         ` : `
         <div class="user-card-meta">
           <div class="user-meta-dates">
             <span>👑 <strong>Administrador Mestre</strong></span>
             <span>⚡ Acesso Permanente e Irrestrito</span>
           </div>
         </div>
         `}

         <!-- Senha salva e acessível pelo Administrador -->
         <div class="user-pwd-row">
           <div class="user-pwd-info">
             <span class="user-pwd-title">🔑 Senha:</span>
             <span class="user-pwd-display masked" id="pwd-display-${user.id}">••••••••</span>
           </div>
           <div class="user-pwd-actions">
             <button type="button" class="btn-user-action btn-reveal-pwd" data-uid="${user.id}" data-pwd="${plainPwd}" title="Visualizar / Ocultar Senha">👁️</button>
             <button type="button" class="btn-user-action btn-copy-pwd" data-pwd="${plainPwd}" title="Copiar Senha">📋</button>
           </div>
         </div>

         <!-- Ações do usuário -->
         <div class="user-card-bottom">
           ${!isProtected ? `
           <button type="button" class="btn-renew-access" data-uid="${user.id}" data-uname="${user.displayName || user.username}">
             ✨ Liberar Novo Acesso (+30 dias)
           </button>
           ` : `<div></div>`}
           <div class="user-card-actions">
             <button class="btn-user-action btn-change-pwd" data-uid="${user.id}" data-uname="${user.displayName || user.username}" title="Alterar senha">🔑</button>
             ${!isProtected ? `<button class="btn-user-action btn-toggle-active" data-uid="${user.id}" title="${user.active === false ? "Habilitar" : "Desabilitar"} usuário">${user.active === false ? "✅" : "⏸️"}</button>` : ""}
             ${!isProtected ? `<button class="btn-user-action btn-delete-user" data-uid="${user.id}" data-uname="${user.displayName || user.username}" title="Excluir usuário">🗑️</button>` : ""}
           </div>
         </div>`;

      // Visualizar / Ocultar Senha
      const btnReveal = card.querySelector(".btn-reveal-pwd");
      if (btnReveal) {
        btnReveal.addEventListener("click", (e) => {
          const uid = e.currentTarget.dataset.uid;
          const pwd = e.currentTarget.dataset.pwd;
          const disp = document.getElementById(`pwd-display-${uid}`);
          if (!disp) return;
          const isMasked = disp.classList.contains("masked");
          if (isMasked) {
            disp.textContent = pwd;
            disp.classList.remove("masked");
            e.currentTarget.textContent = "🙈";
            e.currentTarget.title = "Ocultar Senha";
          } else {
            disp.textContent = "••••••••";
            disp.classList.add("masked");
            e.currentTarget.textContent = "👁️";
            e.currentTarget.title = "Visualizar Senha";
          }
        });
      }

      // Copiar Senha
      const btnCopy = card.querySelector(".btn-copy-pwd");
      if (btnCopy) {
        btnCopy.addEventListener("click", async (e) => {
          const pwd = e.currentTarget.dataset.pwd;
          try {
            await navigator.clipboard.writeText(pwd);
            ui.showToast("📋 Senha copiada para a área de transferência!");
            const prev = e.currentTarget.textContent;
            e.currentTarget.textContent = "✅";
            setTimeout(() => { e.currentTarget.textContent = prev; }, 1500);
          } catch (err) {
            prompt("Copie a senha manualmente:", pwd);
          }
        });
      }

      // Liberar Novo Acesso (+30 dias)
      const btnRenew = card.querySelector(".btn-renew-access");
      if (btnRenew) {
        btnRenew.addEventListener("click", async (e) => {
          const uid = e.currentTarget.dataset.uid;
          const uname = e.currentTarget.dataset.uname;
          const res = await auth.renewAccess(uid, 30);
          if (res.success) {
            renderUsersList();
            ui.showToast(`✨ Acesso liberado para "${uname}"! Mais 30 dias concedidos (válido até ${res.formattedDate}).`, 5000);
          } else {
            ui.showToast("❌ " + res.error);
          }
        });
      }

      // Alterar Senha
      card.querySelector(".btn-change-pwd").addEventListener("click", e => {
        openChangePwdModal(e.currentTarget.dataset.uid, e.currentTarget.dataset.uname);
      });

      // Habilitar / Desabilitar
      const btnToggle = card.querySelector(".btn-toggle-active");
      if (btnToggle) {
        btnToggle.addEventListener("click", async (e) => {
          const result = await auth.toggleUserActive(e.currentTarget.dataset.uid);
          if (result.success) {
            renderUsersList();
            ui.showToast(result.active ? "✅ Usuário ativado com sucesso." : "⏸️ Usuário desativado (sem acesso ao app).");
          }
        });
      }

      // Excluir Usuário
      const btnDel = card.querySelector(".btn-delete-user");
      if (btnDel) {
        btnDel.addEventListener("click", async (e) => {
          const uname = e.currentTarget.dataset.uname;
          if (confirm(`Excluir o usuário "${uname}"? Esta ação não pode ser desfeita.`)) {
            const result = await auth.deleteUser(e.currentTarget.dataset.uid);
            if (result.success) { renderUsersList(); ui.showToast("🗑️ Usuário excluído."); }
            else ui.showToast("❌ " + result.error);
          }
        });
      }

      listBody.appendChild(card);
    });
  }

  // ── Criar novo usuário ──────────────────────────────
  function showAdminFeedback(msg, type) {
    if (!adminFeedback) return;
    adminFeedback.textContent = msg;
    adminFeedback.className = "admin-form-feedback " + type;
    setTimeout(() => { adminFeedback.className = "admin-form-feedback"; }, 3500);
  }

  function clearAdminForm() {
    ["new-user-username","new-user-displayname","new-user-password"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const roleEl = document.getElementById("new-user-role");
    if (roleEl) roleEl.value = "operator";
    const valEl = document.getElementById("new-user-validity");
    if (valEl) valEl.value = "30";
    const activeEl = document.getElementById("new-user-active");
    if (activeEl) activeEl.value = "true";
    if (adminFeedback) adminFeedback.className = "admin-form-feedback";
  }

  const btnCreateUser = document.getElementById("btn-create-user");
  if (btnCreateUser) {
    btnCreateUser.addEventListener("click", async () => {
      const username    = (document.getElementById("new-user-username")?.value || "").trim();
      const displayName = (document.getElementById("new-user-displayname")?.value || "").trim();
      const password    = (document.getElementById("new-user-password")?.value || "");
      const role        = document.getElementById("new-user-role")?.value || "operator";
      const daysValid   = document.getElementById("new-user-validity") ? parseInt(document.getElementById("new-user-validity").value, 10) : 30;
      const active      = document.getElementById("new-user-active") ? (document.getElementById("new-user-active").value === "true") : true;

      if (!username)           { showAdminFeedback("⚠️ Informe o nome de usuário (login).", "error"); return; }
      if (password.length < 4) { showAdminFeedback("⚠️ A senha deve ter no mínimo 4 caracteres.", "error"); return; }

      const result = await auth.createUser({ username, displayName, password, role, active, daysValid });
      if (!result.success) { showAdminFeedback("❌ " + result.error, "error"); return; }

      showAdminFeedback("✅ Usuário \"" + (displayName || username) + "\" criado com contador de " + daysValid + " dias ativado!", "success");
      clearAdminForm();
      renderUsersList();
    });
  }

  // ── Modal: Alterar senha ────────────────────────────
  const modalChangePwd     = document.getElementById("modal-change-pwd");
  const btnCloseChangePwd  = document.getElementById("btn-close-change-pwd");
  const btnAbortChangePwd  = document.getElementById("btn-abort-change-pwd");
  const btnConfirmChangePwd = document.getElementById("btn-confirm-change-pwd");
  const changePwdFeedback  = document.getElementById("change-pwd-feedback");
  let changePwdUserId = null;

  function openChangePwdModal(userId, userName) {
    changePwdUserId = userId;
    const nameEl = document.getElementById("change-pwd-username");
    if (nameEl) nameEl.textContent = userName;
    ["change-pwd-new","change-pwd-confirm"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    if (changePwdFeedback) changePwdFeedback.className = "admin-form-feedback";
    if (modalChangePwd) modalChangePwd.style.display = "flex";
  }

  function closeChangePwdModal() {
    if (modalChangePwd) modalChangePwd.style.display = "none";
    changePwdUserId = null;
  }

  if (btnCloseChangePwd)  btnCloseChangePwd.addEventListener("click", closeChangePwdModal);
  if (btnAbortChangePwd)  btnAbortChangePwd.addEventListener("click", closeChangePwdModal);
  if (modalChangePwd) modalChangePwd.addEventListener("click", e => { if (e.target === modalChangePwd) closeChangePwdModal(); });

  if (btnConfirmChangePwd) {
    btnConfirmChangePwd.addEventListener("click", async () => {
      const newPwd     = document.getElementById("change-pwd-new")?.value || "";
      const confirmPwd = document.getElementById("change-pwd-confirm")?.value || "";

      if (newPwd.length < 4) {
        if (changePwdFeedback) { changePwdFeedback.textContent = "⚠️ A senha deve ter no mínimo 4 caracteres."; changePwdFeedback.className = "admin-form-feedback error"; }
        return;
      }
      if (newPwd !== confirmPwd) {
        if (changePwdFeedback) { changePwdFeedback.textContent = "⚠️ As senhas não coincidem."; changePwdFeedback.className = "admin-form-feedback error"; }
        return;
      }

      const result = await auth.updateUser(changePwdUserId, { password: newPwd });
      if (result.success) {
        closeChangePwdModal();
        ui.showToast("🔑 Senha alterada com sucesso!");
      } else {
        if (changePwdFeedback) { changePwdFeedback.textContent = "❌ " + result.error; changePwdFeedback.className = "admin-form-feedback error"; }
      }
    });
  }

  // ── Sincronização em Tempo Real (Firebase Firestore) ──────────
  window.onUsersSynced = () => {
    renderUsersList();
  };

  window.onTournamentsSynced = () => {
    if (!appInitialized) return;

    // Torneios de Grupos têm tela própria
    if (window.groupsUI) {
      window.groupsUI.onSynced();
      if (window.groupsUI.isVisible()) return;
    }

    const screenSelection = document.getElementById("screen-selection");
    const isSelectionActive = screenSelection && !screenSelection.classList.contains("sel-hidden");

    if (isSelectionActive) {
      ui.renderActiveTournamentsList();
      ui.updateActiveTournamentBanner();
    } else {
      const active = sm.getActiveTournament();
      if (active) {
        ui.renderTournamentSwitcher();
        ui.updateAppHeader();
        if (active.phase === 'playing') {
          ui.renderRoundsNav();
          ui.renderMatches();
          ui.renderLeaderboard();
          ui.updateHeaderProgress();
          ui._refreshMatchupsIfActive();
          ui._refreshTvModeIfActive();
        } else if (active.phase === 'setup') {
          ui.renderPlayersSetup();
        }
      } else {
        ui.goToSelection();
      }
    }
  };

  const modalFirebase             = document.getElementById("modal-firebase-config");
  const btnOpenFirebase           = document.getElementById("btn-open-firebase-modal");
  const btnCloseFirebase          = document.getElementById("btn-close-firebase-modal");
  const btnCancelFirebase         = document.getElementById("btn-cancel-firebase");
  const btnSaveFirebase           = document.getElementById("btn-save-firebase");
  const firebasePasteJson         = document.getElementById("firebase-paste-json");
  const btnParseJson              = document.getElementById("btn-firebase-parse-json");
  const firebaseInputProjectId    = document.getElementById("firebase-input-projectid");
  const firebaseInputApiKey       = document.getElementById("firebase-input-apikey");
  const firebaseInputAuthDomain   = document.getElementById("firebase-input-authdomain");
  const firebaseInputStorageBucket = document.getElementById("firebase-input-storagebucket");
  const firebaseInputSenderId     = document.getElementById("firebase-input-senderid");
  const firebaseInputAppId        = document.getElementById("firebase-input-appid");
  const firebaseStatusTxt         = document.getElementById("firebase-status-txt");
  const firebaseStatusBanner      = document.getElementById("firebase-status-banner");
  const firebaseFeedback          = document.getElementById("firebase-feedback");

  function openFirebaseModal() {
    const isReady = window.FirebaseConfig && window.FirebaseConfig.isReady();
    if (firebaseStatusBanner && firebaseStatusTxt) {
      if (isReady) {
        firebaseStatusBanner.className = "firebase-status-banner connected";
        firebaseStatusTxt.textContent = "🟢 Conectado ao Firebase Firestore (Sincronização Ativa)";
      } else {
        firebaseStatusBanner.className = "firebase-status-banner disconnected";
        firebaseStatusTxt.textContent = "🟡 Aguardando Chaves de Conexão do Firebase";
      }
    }

    if (window.FirebaseConfig) {
      const cfg = window.FirebaseConfig.getConfig();
      if (cfg) {
        if (firebaseInputProjectId)     firebaseInputProjectId.value     = cfg.projectId || "";
        if (firebaseInputApiKey)        firebaseInputApiKey.value        = cfg.apiKey || "";
        if (firebaseInputAuthDomain)    firebaseInputAuthDomain.value    = cfg.authDomain || "";
        if (firebaseInputStorageBucket) firebaseInputStorageBucket.value = cfg.storageBucket || "";
        if (firebaseInputSenderId)      firebaseInputSenderId.value      = cfg.messagingSenderId || "";
        if (firebaseInputAppId)         firebaseInputAppId.value         = cfg.appId || "";
      }
    }
    if (firebaseFeedback) firebaseFeedback.className = "admin-form-feedback";
    if (modalFirebase) modalFirebase.style.display = "flex";
  }

  function closeFirebaseModal() {
    if (modalFirebase) modalFirebase.style.display = "none";
  }

  if (btnOpenFirebase)   btnOpenFirebase.addEventListener("click", openFirebaseModal);
  if (btnCloseFirebase)  btnCloseFirebase.addEventListener("click", closeFirebaseModal);
  if (btnCancelFirebase) btnCancelFirebase.addEventListener("click", closeFirebaseModal);
  if (modalFirebase)     modalFirebase.addEventListener("click", e => { if (e.target === modalFirebase) closeFirebaseModal(); });

  // Botão para extrair JSON colado
  if (btnParseJson && firebasePasteJson) {
    btnParseJson.addEventListener("click", () => {
      const text = (firebasePasteJson.value || "").trim();
      if (!text) {
        if (firebaseFeedback) {
          firebaseFeedback.textContent = "⚠️ Cole o código de configuração do Firebase primeiro.";
          firebaseFeedback.className = "admin-form-feedback error";
        }
        return;
      }
      if (window.FirebaseConfig) {
        const parsed = window.FirebaseConfig.parseConfigInput(text);
        if (parsed) {
          if (firebaseInputProjectId)     firebaseInputProjectId.value     = parsed.projectId || "";
          if (firebaseInputApiKey)        firebaseInputApiKey.value        = parsed.apiKey || "";
          if (firebaseInputAuthDomain)    firebaseInputAuthDomain.value    = parsed.authDomain || "";
          if (firebaseInputStorageBucket) firebaseInputStorageBucket.value = parsed.storageBucket || "";
          if (firebaseInputSenderId)      firebaseInputSenderId.value      = parsed.messagingSenderId || "";
          if (firebaseInputAppId)         firebaseInputAppId.value         = parsed.appId || "";
          if (firebaseFeedback) {
            firebaseFeedback.textContent = "✨ Configurações do Firebase extraídas com sucesso! Clique em 'Salvar e Sincronizar'.";
            firebaseFeedback.className = "admin-form-feedback success";
          }
        } else {
          if (firebaseFeedback) {
            firebaseFeedback.textContent = "❌ Não foi possível extrair os campos. Verifique o formato colado.";
            firebaseFeedback.className = "admin-form-feedback error";
          }
        }
      }
    });
  }

  if (btnSaveFirebase) {
    btnSaveFirebase.addEventListener("click", async () => {
      const cfg = {
        projectId:         (firebaseInputProjectId?.value || "").trim(),
        apiKey:            (firebaseInputApiKey?.value || "").trim(),
        authDomain:        (firebaseInputAuthDomain?.value || "").trim(),
        storageBucket:     (firebaseInputStorageBucket?.value || "").trim(),
        messagingSenderId: (firebaseInputSenderId?.value || "").trim(),
        appId:             (firebaseInputAppId?.value || "").trim()
      };

      if (!cfg.projectId || !cfg.apiKey) {
        if (firebaseFeedback) {
          firebaseFeedback.textContent = "⚠️ Project ID e API Key são obrigatórios.";
          firebaseFeedback.className = "admin-form-feedback error";
        }
        return;
      }

      if (window.FirebaseConfig) {
        const res = window.FirebaseConfig.saveConfig(cfg);
        if (res) {
          if (firebaseFeedback) {
            firebaseFeedback.textContent = "✅ Firebase inicializado! Testando conexão...";
            firebaseFeedback.className = "admin-form-feedback success";
          }

          if (firebaseStatusBanner && firebaseStatusTxt) {
            firebaseStatusBanner.className = "firebase-status-banner connected";
            firebaseStatusTxt.textContent = "🟢 Conectado ao Firebase Firestore (Sincronização Ativa)";
          }
          updateCloudStatusPills();

          auth._setupRealtime();
          await auth.syncFromFirebase();
          renderUsersList();
          if (sm && typeof sm.reconnectFirebase === 'function') {
            sm.reconnectFirebase();
          }
          ui.showToast("🔥 Firebase Firestore conectado com sucesso! Usuários e torneios sincronizados.");
          setTimeout(closeFirebaseModal, 1200);
        } else {
          if (firebaseFeedback) {
            firebaseFeedback.textContent = "❌ Falha ao inicializar o Firebase. Verifique a API Key e Project ID.";
            firebaseFeedback.className = "admin-form-feedback error";
          }
        }
      }
    });
  }

});
