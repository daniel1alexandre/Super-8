/**
 * SUPER BT — ÍCONES SVG
 * Troca os emojis da interface por ícones vetoriais consistentes (traço único,
 * herdam a cor do texto). Funciona sobre o DOM, então também cobre o conteúdo
 * gerado dinamicamente pelo restante do app, sem alterar a lógica existente.
 */
(function (window, document) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  // Desenhos em grade 24x24, traço de 1.9 definido via CSS (.ic)
  var PATHS = {
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m8.5 12.3 2.4 2.4 4.6-4.9"/>',
    'x': '<path d="M18 6 6 18M6 6l12 12"/>',
    'x-circle': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6.5V12l3.5 2"/>',
    'trophy': '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    'medal': '<circle cx="12" cy="9" r="6"/><path d="M8.6 14.2 7 22l5-3 5 3-1.6-7.8M12 6.2l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2L9.1 8.3l2-.3z"/>',
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'swords': '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5 18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2"/>',
    'alert': '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
    'lock': '<rect x="4.5" y="11" width="15" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    'key': '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.8 12.2 9.7-9.7M16 7l3 3M14 9l2 2"/>',
    'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A16.5 16.5 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4-.9M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    'trash': '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
    'pencil': '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',
    'clipboard': '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4"/>',
    'search': '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    'tv': '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="m17 2-5 5-5-5"/>',
    'maximize': '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
    'minimize': '<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>',
    'refresh': '<path d="M21 12a9 9 0 0 0-15-6.7L3 8M3 3v5h5M3 12a9 9 0 0 0 15 6.7L21 16M21 21v-5h-5"/>',
    'calendar': '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    'flag': '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
    'flame': '<path d="M12 2s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/>',
    'ban': '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    'star': '<path d="m12 2 3.1 6.6 6.9.7-5 4.8 1.2 6.9-6.2-3.2-6.2 3.2L7 14.1 2 9.3l6.9-.7z"/>',
    'zap': '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    'sparkles': '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 3v4M17 5h4M5 17v4M3 19h4"/>',
    'save': '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'share': '<path d="M12 3v12M7 8l5-5 5 5M5 21h14"/>',
    'shuffle': '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    'crown': '<path d="M2 20h20M3 7l5 5 4-7 4 7 5-5-2 11H5L3 7z"/>',
    'coffee': '<path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3"/>',
    'target': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    'moon': '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    'ball': '<circle cx="12" cy="12" r="10"/><path d="M5 5.2c4.2 3 4.2 10.6 0 13.6M19 5.2c-4.2 3-4.2 10.6 0 13.6"/>',
    'building': '<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6M9 11h.01M15 11h.01"/>',
    'play': '<path d="M7 4.5v15l12-7.5z"/>',
    'cloud': '<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 0 0 4.5 12 4 4 0 0 0 5 19h12.5z"/>',
    'smartphone': '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/>',
    'message': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    'bar-chart': '<path d="M12 20V10M18 20V4M6 20v-4"/>',
    'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    'pause': '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
    'dot': '<circle cx="12" cy="12" r="5" style="fill:currentColor;stroke:none"/>'
  };

  // emoji -> [ícone, classe de variação opcional]
  var MAP = {
    '✓': ['check'], '✔': ['check'], '✅': ['check-circle'],
    '❌': ['x-circle'], '✖': ['x'], '✕': ['x'],
    '⏳': ['clock'], '⏱': ['clock'],
    '🏆': ['trophy'],
    '🥇': ['medal', 'ic-gold'], '🥈': ['medal', 'ic-silver'], '🥉': ['medal', 'ic-bronze'],
    '👥': ['users'], '👤': ['user'],
    '👨': ['user', 'ic-men'], '👩': ['user', 'ic-women'],
    '⚔': ['swords'], '🤼': ['swords'],
    '⚠': ['alert'], '⛔': ['ban'],
    '🔒': ['lock'], '🔑': ['key'],
    '👁': ['eye'], '🙈': ['eye-off'],
    '🗑': ['trash'], '✏': ['pencil'],
    '📋': ['clipboard'], '🔍': ['search'],
    '📺': ['tv'], '⛶': ['maximize'], '🗗': ['minimize'],
    '🔄': ['refresh'], '📅': ['calendar'], '🏁': ['flag'],
    '🔥': ['flame'], '⭐': ['star'], '⚡': ['zap'], '✨': ['sparkles'],
    '💾': ['save'], '🚪': ['log-out'], '➕': ['plus'],
    '📤': ['share'], '🔀': ['shuffle'], '👑': ['crown'],
    '☕': ['coffee'], '🎯': ['target'], '💤': ['moon'],
    '🎾': ['ball'], '🏟': ['building'], '🚀': ['play'],
    '☁': ['cloud'], '📲': ['smartphone'], '💬': ['message'],
    '📊': ['bar-chart'], 'ℹ': ['info'], '←': ['arrow-left'],
    '⏸': ['pause'],
    '🟢': ['dot', 'ic-green'], '🟡': ['dot', 'ic-amber'], '🔴': ['dot', 'ic-red']
  };

  var keys = Object.keys(MAP);
  var EMOJI_RE = new RegExp('(' + keys.join('|') + ')\\uFE0F?', 'g');
  var STRIP_RE = new RegExp('(?:' + keys.join('|') + ')\\uFE0F?\\s*', 'g');
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, TITLE: 1, NOSCRIPT: 1, SVG: 1, svg: 1 };

  function buildSprite() {
    if (document.getElementById('icon-sprite')) return;
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('id', 'icon-sprite');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
    var out = '';
    Object.keys(PATHS).forEach(function (name) {
      out += '<symbol id="i-' + name + '" viewBox="0 0 24 24">' + PATHS[name] + '</symbol>';
    });
    svg.innerHTML = out;
    (document.body || document.documentElement).appendChild(svg);
  }

  function makeIcon(name, extraClass) {
    var el = document.createElementNS(SVG_NS, 'svg');
    el.setAttribute('class', 'ic ic-' + name + (extraClass ? ' ' + extraClass : ''));
    el.setAttribute('viewBox', '0 0 24 24');
    el.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#i-' + name);
    el.appendChild(use);
    return el;
  }

  function convertTextNode(node) {
    var text = node.nodeValue;
    if (!text || !EMOJI_RE.test(text)) { EMOJI_RE.lastIndex = 0; return; }
    EMOJI_RE.lastIndex = 0;
    var frag = document.createDocumentFragment();
    var last = 0, m;
    while ((m = EMOJI_RE.exec(text)) !== null) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      var def = MAP[m[1]];
      frag.appendChild(makeIcon(def[0], def[1]));
      last = m.index + m[0].length;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    if (node.parentNode) node.parentNode.replaceChild(frag, node);
  }

  function stripText(str) {
    return str.replace(STRIP_RE, '');
  }

  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      var p = root.parentNode;
      if (p && p.nodeType === 1) {
        if (p.tagName === 'OPTION') {
          // <option> não aceita SVG: só remove o emoji. Gravar apenas se mudou,
          // senão a própria escrita dispara nova mutação e cria um loop infinito.
          var clean = stripText(root.nodeValue);
          if (clean !== root.nodeValue) root.nodeValue = clean;
          return;
        }
        if (SKIP_TAGS[p.tagName]) return;
      }
      convertTextNode(root);
      return;
    }
    if (root.nodeType !== 1 || SKIP_TAGS[root.tagName]) return;

    // atributos que não aceitam ícone: apenas remove o emoji
    var withAttrs = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title]') : [];
    var list = [root].concat(Array.prototype.slice.call(withAttrs));
    list.forEach(function (el) {
      if (!el.getAttribute) return;
      ['placeholder', 'title'].forEach(function (a) {
        var v = el.getAttribute(a);
        if (v) {
          var s = stripText(v);
          if (s !== v) el.setAttribute(a, s);
        }
      });
    });

    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var pe = n.parentNode;
        if (pe && pe.nodeType === 1 && SKIP_TAGS[pe.tagName]) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (t) { scan(t); });
  }

  function start() {
    buildSprite();
    scan(document.body);
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mu) {
        if (mu.type === 'characterData') { scan(mu.target); return; }
        Array.prototype.forEach.call(mu.addedNodes, function (node) { scan(node); });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.SuperIcons = { make: makeIcon, scan: scan };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window, document);
