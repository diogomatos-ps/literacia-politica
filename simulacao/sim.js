/* Simulação de eleições nas palestras: ligação à folha do Google (Apps Script). */
var SIM = (function () {
  var URL = (typeof FORMULARIOS_URL !== 'undefined' && FORMULARIOS_URL) ? FORMULARIOS_URL : '';

  function pedir(params, tentativas) {
    tentativas = tentativas == null ? 3 : tentativas;
    if (!URL) return Promise.reject(new Error('sem_url'));
    var q = Object.keys(params).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch(URL + '?' + q + '&_=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.erro === 'ocupado' && tentativas > 0) return espera(700 + Math.random() * 1500).then(function () { return pedir(params, tentativas - 1); });
      return d;
    }).catch(function (e) {
      if (tentativas > 0) return espera(800 + Math.random() * 1500).then(function () { return pedir(params, tentativas - 1); });
      throw e;
    });
  }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function iniciais(n) { var p = String(n || '').trim().split(/\s+/); return ((p[0] || '?').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase(); }
  function pct(v, t) { return t ? (100 * v / t) : 0; }
  function fmtPct(x) { return x.toFixed(1).replace('.', ',') + '%'; }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function obter(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }


  /* ---- eleições legislativas: partidos fictícios e distritos ---- */
  var PARTIDOS = [
    { id: 'onda', n: 'Partido da Onda', s: 'PO', cor: '#1F8A8A' },
    { id: 'montanha', n: 'Aliança da Montanha', s: 'AM', cor: '#A0731E' },
    { id: 'ponte', n: 'União da Ponte', s: 'UP', cor: '#6A4C93' },
    { id: 'farol', n: 'Movimento Farol', s: 'MF', cor: '#4A5A6A' }
  ];
  var SIMB = {
    onda: '<path d="M4 15c4-5 8-5 12 0s8 5 12 0 6-4 8-2" /><path d="M4 23c4-5 8-5 12 0s8 5 12 0 6-4 8-2" /><path d="M4 31c4-5 8-5 12 0s8 5 12 0 6-4 8-2" />',
    montanha: '<path d="M3 33 15 13l6 9 5-7 11 18z" fill="currentColor" stroke="none"/><path d="M15 13l-3 5 3-1 3 2z" fill="#fff" stroke="none"/>',
    ponte: '<path d="M3 20h34" /><path d="M6 20c4-9 24-9 28 0" /><path d="M10 20v12M20 20v12M30 20v12" /><path d="M3 32h34" />',
    farol: '<path d="M16 34l2-20h4l2 20z" fill="currentColor" stroke="none"/><path d="M15 14h10" /><path d="M17 14v-4h6v4" /><path d="M20 6v-2" /><path d="M26 10l9-3M26 12l9 3M14 10 5 7M14 12l-9 3" /><path d="M11 34h18" />'
  };
  function simbolo(id, cor, px) {
    return '<svg viewBox="0 0 40 40" width="' + (px || 34) + '" height="' + (px || 34) + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="color:' + (cor || '#000') + '" aria-hidden="true">' + (SIMB[id] || '') + '</svg>';
  }
  var DISTRITOS = ['Aveiro', 'Beja', 'Braga', 'Bragança', 'Castelo Branco', 'Coimbra', 'Évora', 'Faro', 'Guarda', 'Leiria', 'Lisboa', 'Portalegre', 'Porto', 'Santarém', 'Setúbal', 'Viana do Castelo', 'Vila Real', 'Viseu', 'Açores', 'Madeira'];
  var MEDIOS = ['Aveiro', 'Braga', 'Coimbra', 'Faro', 'Leiria', 'Santarém', 'Viana do Castelo', 'Vila Real', 'Viseu'];
  var PEQUENOS = ['Beja', 'Bragança', 'Castelo Branco', 'Évora', 'Guarda', 'Portalegre'];
  var ARTIGO = { 'Porto': 'do', 'Guarda': 'da', 'Açores': 'dos', 'Madeira': 'da' };
  function circuloDe(nome) { return (ARTIGO[nome] || 'de') + ' ' + nome; }
  /* método de Hondt; em caso de empate, o lugar vai para o partido com menos votos */
  function hondt(votos, lugares) {
    var q = [];
    votos.forEach(function (v, i) { for (var d = 1; d <= lugares; d++) q.push({ i: i, q: v / d, v: v, s: Math.random() }); });
    q.sort(function (a, b) { return b.q - a.q || a.v - b.v || a.s - b.s; });
    var r = votos.map(function () { return 0; });
    q.slice(0, lugares).forEach(function (x) { if (x.q > 0) r[x.i]++; });
    // empate no último lugar entre partidos com os mesmos votos: decidido por sorteio
    var u = q[lugares - 1], s = q[lugares];
    r.sorteio = !!(u && s && u.q > 0 && Math.abs(u.q - s.q) < 1e-9 && u.v === s.v && u.i !== s.i);
    return r;
  }

  return { PARTIDOS: PARTIDOS, simbolo: simbolo, DISTRITOS: DISTRITOS, MEDIOS: MEDIOS, PEQUENOS: PEQUENOS, hondt: hondt, circuloDe: circuloDe, pedir: pedir, esc: esc, iniciais: iniciais, pct: pct, fmtPct: fmtPct, guardar: guardar, obter: obter, temURL: !!URL };
})();
