/**
 * SUPER BEACH TENNIS - FORMATO PADRÃO DE COMPARTILHAMENTO
 * Todo texto compartilhado (WhatsApp, cópia) segue a mesma ordem:
 *   1. Cabeçalho com o nome do aplicativo
 *   2. Nome do evento + detalhes (formato, categoria, data, progresso)
 *   3. Informações (classificação, resultados, próximos jogos…)
 *   4. Rodapé
 */
(function () {
  // Mesmo nome exibido no topo do app e na tela de login
  const APP_NAME = 'SUPER BT';
  const BRAND = 'DB Eventos · Beach Tennis';
  const LINE = '━━━━━━━━━━━━━━━━━━━━';

  function today() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' · ' + pad(d.getHours()) + 'h' + pad(d.getMinutes());
  }

  function medal(i) {
    return i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1) + 'º';
  }

  function signed(n) {
    return (n > 0 ? '+' : '') + n;
  }

  /**
   * Monta o texto completo.
   * @param {Object} o
   * @param {string} o.eventName  Nome do evento (título do torneio)
   * @param {string[]} [o.details] Linhas de detalhe logo abaixo do nome do evento
   * @param {{title: string, lines: string[]}[]} o.sections Blocos de informação
   */
  function build(o) {
    const L = [];
    L.push(LINE);
    L.push('🎾 *' + APP_NAME + '* 🎾');
    L.push('_' + BRAND + '_');
    L.push(LINE);
    L.push('🏆 *' + String(o.eventName || 'Torneio').toUpperCase() + '*');
    (o.details || []).filter(Boolean).forEach(d => L.push(d));
    L.push('📅 ' + today());
    L.push(LINE);

    (o.sections || []).forEach(s => {
      if (!s || !s.lines || !s.lines.length) return;
      L.push('');
      L.push(s.title);
      s.lines.forEach(line => L.push(line));
    });

    L.push('');
    L.push(LINE);
    L.push('⚡ _Gerado pelo app ' + APP_NAME + ' · ' + BRAND + '_');
    return L.join('\n');
  }

  window.ShareFormat = { APP_NAME, BRAND, LINE, build, medal, signed };
})();
