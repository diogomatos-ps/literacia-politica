/* Demonstração animada de como votar, mostrada no ecrã da mesa ao lado do QR code.
   Usa o mesmo aspeto do boletim verdadeiro, com os candidatos ou partidos desta votação. */
var DEMO = (function () {
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function boletimHTML(d) {
    var e = SIM.esc, corpo;
    if (d.tipo === 'ar') {
      var c = d.circulos[0];
      corpo = '<p class="b-circ-info">Votas no <b>círculo eleitoral ' + e(SIM.circuloDe(c.nome)) + '</b>, que elege ' + c.mandatos + ' deputados.<span>Número de deputados reduzido para a simulação.</span></p>' +
        '<h1 class="b-titulo">Eleição da Assembleia da República<small>Círculo eleitoral ' + e(SIM.circuloDe(c.nome)) + '</small></h1><ol class="b-lista">' +
        (c.ordem || d.partidos.map(function (_, i) { return i; })).map(function (pi) {
          var p = d.partidos[pi];
          return '<li class="b-linha b-linha-ar"><span class="b-nome">' + e(p.n) + '</span><span class="b-sigla">' + e(p.s) + '</span><span class="b-simb">' + SIM.simbolo(p.id, '#000', 30) + '</span><span class="b-qd" data-i="' + pi + '"></span></li>';
        }).join('') + '</ol><p class="b-instr">Marca com uma cruz (X) o quadrado do partido ou coligação em que votas.</p>' +
        '<span class="b-sec b-listas-bt" data-alvo="listas">Ver listas afixadas</span>';
    } else {
      corpo = '<h1 class="b-titulo">Eleição para a Presidência da República</h1>' + (d.volta === 2 ? '<p class="b-volta">2.ª volta</p>' : '') + '<ol class="b-lista">' +
        d.candidatos.map(function (c, i) {
          return '<li class="b-linha"><span class="b-nome">' + e(c.n) + '</span><img class="b-foto" src="silhueta-' + (c.g === 'f' ? 'mulher' : 'homem') + '.png" alt=""><span class="b-qd" data-i="' + i + '"></span></li>';
        }).join('') + '</ol><p class="b-instr">Marca com uma cruz (X) o quadrado do candidato em que votas.</p>';
    }
    var listas = '';
    if (d.tipo === 'ar') {
      var c0 = d.circulos[0];
      listas = '<div class="d-sobre" data-ecra="listas"><div class="b-caixa b-caixa-listas"><h2>Listas candidatas</h2>' +
        (c0.ordem || d.partidos.map(function (_, i) { return i; })).slice(0, 3).map(function (pi) {
          var p = d.partidos[pi], it = '';
          for (var k = 0; k < Math.min(3, c0.mandatos); k++) it += '<li><span>' + (k + 1) + '.º</span>' + (k === 0 ? (c0.cabecas && c0.cabecas[pi] ? '<b>' + e(c0.cabecas[pi]) + '</b> · cabeça de lista' : 'Cabeça de lista') : 'Candidato') + '</li>';
          return '<section class="b-lista-pt"><h3>' + e(p.n) + ' <span>' + e(p.s) + '</span></h3><ul>' + it + '</ul></section>';
        }).join('') + '<span class="b-depositar" data-alvo="fechar-listas">Voltar ao boletim</span></div></div>';
    }
    return '<div class="d-rolo"><main class="b-folha"><header class="b-cab"><img class="b-logo" src="../img/logo-verde.png" alt=""><p class="b-ficticio">Simulação · boletim fictício</p></header>' +
      corpo + '<span class="b-depositar" data-alvo="depositar">Dobrar e depositar na urna</span></main></div>' + listas +
      '<div class="d-sobre" data-ecra="confirma"><div class="b-caixa"><h2>Depositar o boletim?</h2><p>Depois de depositado, já não podes alterar o voto.</p><div class="b-botoes"><span class="b-sec">Voltar ao boletim</span><span class="b-depositar" data-alvo="sim">Depositar</span></div></div></div>' +
      '<div class="d-sobre d-ok" data-ecra="ok"><div class="b-msg"><span class="b-ok">✓</span><b>Voto depositado.</b><br>Obrigado! Os resultados aparecem no ecrã quando as urnas fecharem.</div></div>';
  }

  function iniciar(caixa, d) {
    parar(caixa);
    caixa.innerHTML = '<div class="d-telefone"><div class="d-ecra"><div class="b-corpo d-boletim">' + boletimHTML(d) + '</div><div class="d-dedo"></div></div></div><p class="d-legenda" aria-live="polite"></p><ol class="d-passos"></ol>';
    var ecra = caixa.querySelector('.d-ecra'), bol = caixa.querySelector('.d-boletim'), rolo = caixa.querySelector('.d-rolo'), dedo = caixa.querySelector('.d-dedo'), leg = caixa.querySelector('.d-legenda');
    var passosEl = caixa.querySelector('.d-passos');
    var ESC = 0.67, tm = [], vivo = true;
    function medir() { if (ecra.clientWidth) { ESC = ecra.clientWidth / 390; bol.style.transform = 'scale(' + ESC + ')'; bol.style.height = (ecra.clientHeight / ESC) + 'px'; } }
    medir();
    caixa._parar = function () { vivo = false; tm.forEach(clearTimeout); tm = []; };

    var passos = (d.tipo === 'ar' ? ['Lê o QR code com a câmara do telemóvel', 'Se quiseres, vê as listas afixadas', 'Marca uma cruz no quadrado do partido', 'Dobra e deposita na urna', 'Confirma: o voto fica na urna'] :
      ['Lê o QR code com a câmara do telemóvel', 'Marca uma cruz no quadrado do candidato', 'Dobra e deposita na urna', 'Confirma: o voto fica na urna']);
    passosEl.innerHTML = passos.map(function (p) { return '<li>' + p + '</li>'; }).join('');
    function passo(n) { [].forEach.call(passosEl.children, function (li, k) { li.classList.toggle('atual', k === n); li.classList.toggle('feito', k < n); }); leg.textContent = passos[n]; }

    function depois(ms, f) { tm.push(setTimeout(function () { if (vivo) f(); }, ms)); }
    function sobre(nome, on) { var s = bol.querySelector('[data-ecra="' + nome + '"]'); if (s) s.classList.toggle('on', on); }
    function rolar(el) {
      // desloca o boletim para o alvo ficar visível no ecrã do telemóvel
      var alturaEcra = ecra.clientHeight / ESC, topo = el.offsetTop, h = el.offsetHeight, y = 0;
      var p = el; topo = 0; while (p && p !== bol) { topo += p.offsetTop; p = p.offsetParent; }
      if (topo + h > alturaEcra - 30) y = Math.min(topo + h - alturaEcra + 60, rolo.scrollHeight - alturaEcra);
      if (y < 0) y = 0;
      rolo.style.transform = 'translateY(' + (-y) + 'px)';
      return y;
    }
    function apontar(el, dentroDeSobre) {
      var y = dentroDeSobre ? 0 : rolar(el), x0 = 0, y0 = 0, p = el;
      while (p && p !== bol) { x0 += p.offsetLeft; y0 += p.offsetTop; p = p.offsetParent; }
      if (!dentroDeSobre) y0 -= y;
      dedo.style.transform = 'translate(' + ((x0 + el.offsetWidth / 2) * ESC) + 'px,' + ((y0 + el.offsetHeight / 2) * ESC) + 'px)';
      dedo.classList.add('ver');
    }
    function tocar() { dedo.classList.remove('toque'); void dedo.offsetWidth; dedo.classList.add('toque'); }

    function ciclo() {
      medir();
      [].forEach.call(bol.querySelectorAll('.b-qd'), function (q) { q.classList.remove('marcado'); });
      ['confirma', 'ok', 'listas'].forEach(function (n) { sobre(n, false); });
      rolo.style.transform = 'translateY(0)'; dedo.classList.remove('ver');
      var qs = bol.querySelectorAll('.b-qd'), alvo = qs[Math.floor(Math.random() * qs.length)], t = 0, n = 0;
      passo(n++); t += 2600;
      if (d.tipo === 'ar') {
        var k = n++;
        depois(t, function () { passo(k); apontar(bol.querySelector('[data-alvo="listas"]')); });
        depois(t += 1100, function () { tocar(); });
        depois(t += 350, function () { sobre('listas', true); dedo.classList.remove('ver'); });
        depois(t += 1900, function () { apontar(bol.querySelector('[data-alvo="fechar-listas"]'), true); });
        depois(t += 1000, function () { tocar(); });
        depois(t += 350, function () { sobre('listas', false); });
        t += 500;
      }
      var k1 = n++, k2 = n++, k3 = n++;
      depois(t, function () { passo(k1); apontar(alvo); });
      depois(t += 1200, function () { tocar(); alvo.classList.add('marcado'); });
      depois(t += 1300, function () { passo(k2); apontar(bol.querySelector('[data-alvo="depositar"]')); });
      depois(t += 1200, function () { tocar(); });
      depois(t += 350, function () { sobre('confirma', true); dedo.classList.remove('ver'); });
      depois(t += 900, function () { passo(k3); apontar(bol.querySelector('[data-alvo="sim"]'), true); });
      depois(t += 1100, function () { tocar(); });
      depois(t += 350, function () { sobre('confirma', false); sobre('ok', true); dedo.classList.remove('ver'); leg.textContent = 'Pronto! Se não marcares nada, o voto é branco. Se marcares mais do que um quadrado, é nulo.'; });
      depois(t += 4200, ciclo);
    }
    if (reduz) { passo(0); leg.textContent = passos.join(' · '); return; }
    depois(300, ciclo);
  }
  function parar(caixa) { if (caixa && caixa._parar) caixa._parar(); }
  return { iniciar: iniciar, parar: parar };
})();
