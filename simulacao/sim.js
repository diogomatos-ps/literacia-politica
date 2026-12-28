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

  return { pedir: pedir, esc: esc, iniciais: iniciais, pct: pct, fmtPct: fmtPct, guardar: guardar, obter: obter, temURL: !!URL };
})();
