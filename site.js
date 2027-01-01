(function(){
  var reduz=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fmt(v,dec){return dec?v.toFixed(1).replace('.',','):String(Math.round(v));}
  function contar(el){
    var alvo=parseFloat(el.getAttribute('data-conta')),dec=alvo%1!==0;
    if(reduz){el.textContent=fmt(alvo,dec);return;}
    var t0=null,dur=1100;
    function passo(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur);k=1-Math.pow(1-k,3);el.textContent=fmt(alvo*k,dec);if(k<1)requestAnimationFrame(passo);}
    requestAnimationFrame(passo);
  }

  // entrada suave e contadores
  var els=document.querySelectorAll('.rv');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in');});}
  else{
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');
        en.target.querySelectorAll('[data-conta]').forEach(contar);io.unobserve(en.target);}});
    },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    els.forEach(function(e){io.observe(e);});
  }

  // cartão de resultados rotativo
  var rot=document.getElementById('dado-rot');
  if(rot){
    var sls=rot.querySelectorAll('.dado-slide'),pts=rot.querySelectorAll('.dado-ponto'),i=0,DUR=5500,tm=null,inicio=0,resto=DUR;
    function ir2(n){
      sls[i].classList.remove('ativo');sls[i].setAttribute('aria-hidden','true');
      i=(n+sls.length)%sls.length;
      sls[i].classList.add('ativo');sls[i].removeAttribute('aria-hidden');
      pts.forEach(function(p,k){p.classList.remove('ativo');p.classList.toggle('feito',k<i);p.removeAttribute('aria-current');
        void p.offsetWidth;});
      pts[i].classList.add('ativo');pts[i].setAttribute('aria-current','true');
      if(!reduz)agendar(DUR);
    }
    function agendar(ms){clearTimeout(tm);resto=ms;inicio=Date.now();tm=setTimeout(function(){ir2(i+1);},ms);}
    function pausar(){if(reduz)return;rot.classList.add('pausa');clearTimeout(tm);resto-=Date.now()-inicio;}
    function retomar(){if(reduz)return;rot.classList.remove('pausa');agendar(Math.max(resto,300));}
    pts.forEach(function(p,k){p.addEventListener('click',function(){ir2(k);});});
    rot.addEventListener('mouseenter',pausar);rot.addEventListener('mouseleave',retomar);
    rot.addEventListener('focusin',pausar);rot.addEventListener('focusout',retomar);
    document.addEventListener('visibilitychange',function(){document.hidden?pausar():retomar();});
    rot.style.setProperty('--dur',DUR+'ms');
    if(!reduz)agendar(DUR);
  }

  // teste: várias perguntas, a primeira é sorteada
  var jogo=document.getElementById('jogo');
  if(jogo){
    var pqs=jogo.querySelectorAll('.pq'),tit=document.getElementById('jogo-tit'),atual=0;
    function mostrar(k){
      pqs[atual].hidden=true;atual=k;var p=pqs[k];p.hidden=false;tit.textContent=p.getAttribute('data-titulo');
      p.querySelectorAll('.op').forEach(function(x){x.disabled=false;x.classList.remove('certa','errada','apagada');});
      var r=p.querySelector('.revela');r.classList.remove('aberta','in');
    }
    pqs.forEach(function(p){
      var ops=p.querySelectorAll('.op');
      ops.forEach(function(b){b.addEventListener('click',function(){
        var c=b.getAttribute('data-certa');
        ops.forEach(function(x){x.disabled=true;
          if(c!=='2'&&x.getAttribute('data-certa')==='1')x.classList.add('certa');
          else if(x!==b)x.classList.add('apagada');});
        if(c==='0')b.classList.add('errada');
        var rev=p.querySelector('.revela');rev.classList.add('aberta');
        requestAnimationFrame(function(){requestAnimationFrame(function(){rev.classList.add('in');});});
      });});
    });
    mostrar(Math.floor(Math.random()*pqs.length));
    document.getElementById('jogo-outra').addEventListener('click',function(){mostrar((atual+1)%pqs.length);});
  }

  // botões de participação escolhem o assunto do formulário
  var assunto=document.getElementById('assunto');
  document.querySelectorAll('[data-assunto]').forEach(function(a){a.addEventListener('click',function(){
    if(assunto)assunto.value=a.getAttribute('data-assunto');});});

  function enviar(form,montar){
    if(!form)return;
    form.addEventListener('submit',function(e){
      e.preventDefault();var d=new FormData(form),m=montar(d);
      location.href='mailto:diogomatos.ps@gmail.com?subject='+encodeURIComponent(m[0])+'&body='+encodeURIComponent(m[1]);
    });
  }
  enviar(document.getElementById('pedido'),function(d){
    return [d.get('assunto')+': '+d.get('escola'),
      'Olá Diogo,\n\n'+(d.get('msg')||'Gostaria de saber mais.')+'\n\nNome: '+d.get('nome')+'\nEscola ou entidade: '+d.get('escola')+'\nFunção: '+d.get('tipo')+'\nEmail: '+d.get('email')];
  });
  enviar(document.getElementById('pedido-dados'),function(d){
    return ['Pedido de acesso à base de dados: Literacia Política',
      'Olá Diogo,\n\nVenho pedir acesso à base de dados anonimizada do estudo "A Literacia Política dos Jovens Portugueses".\n\n'+
      'Nome: '+d.get('nome')+'\nEmail: '+d.get('email')+'\nInstituição ou afiliação: '+d.get('instituicao')+'\nFinalidade: '+d.get('finalidade')+
      '\n\nJustificação do pedido:\n'+d.get('justificacao')+'\n\nUtilização e divulgação prevista:\n'+d.get('uso')+
      '\n\nComprometo-me a usar os dados apenas para a finalidade indicada, a não tentar identificar nenhum participante, a não partilhar a base de dados com terceiros e a citar o estudo em qualquer trabalho que resulte deste pedido.'];
  });

  /* ===== Agenda, mapa e depoimentos (dados em dados.js) ===== */
  if(typeof PALESTRAS!=='undefined'){
    var hoje=new Date();hoje.setHours(0,0,0,0);
    function dt(x){var p=String(x.data||'').split('-');return new Date(+p[0],(+p[1]||1)-1,+p[2]||1);}
    function norm(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();}
    function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
    var MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
    function dataLonga(d){return d.toLocaleDateString('pt-PT',{day:'numeric',month:'long',year:'numeric'});}
    var validas=PALESTRAS.filter(function(x){return x&&x.data&&x.escola;});
    var futuras=validas.filter(function(x){return dt(x)>=hoje;}).sort(function(a,b){return dt(a)-dt(b);});
    var feitas=validas.filter(function(x){return dt(x)<hoje;}).sort(function(a,b){return dt(b)-dt(a);});

    // agenda
    var la=document.getElementById('lista-agenda'),av=document.getElementById('agenda-vazia');
    if(la){
      if(!futuras.length){la.hidden=true;av.hidden=false;}
      else la.innerHTML=futuras.map(function(x){var d=dt(x);
        return '<article class="evento"><div class="dia"><b>'+d.getDate()+'</b><span>'+MESES[d.getMonth()]+' '+d.getFullYear()+'</span></div>'+
          '<div><h3>'+esc(x.escola)+'</h3><p>'+[x.publico,x.hora].filter(Boolean).map(esc).join(' · ')+'</p></div>'+
          '<span class="local">'+esc(x.concelho)+'</span></article>';}).join('');
    }

    // agrupar visitas por concelho
    var porConc={};
    feitas.forEach(function(x){var k=norm(x.concelho);if(!k)return;
      (porConc[k]=porConc[k]||{nome:x.concelho,palestras:[]}).palestras.push(x);});
    function escolasDe(c){var vistas={},out=[];c.palestras.forEach(function(x){var k=norm(x.escola);if(!vistas[k]){vistas[k]=1;out.push(x);}});return out;}
    var chaves=Object.keys(porConc).sort(function(a,b){return porConc[a].nome.localeCompare(porConc[b].nome,'pt');});
    var nEsc=0;chaves.forEach(function(k){nEsc+=escolasDe(porConc[k]).length;});
    var nc=document.getElementById('n-concelhos');
    if(nc){nc.textContent=chaves.length;document.getElementById('n-escolas').textContent=nEsc;document.getElementById('n-palestras').textContent=feitas.length;}
    function listaHTML(c){return '<ul class="lista-escolas">'+escolasDe(c).map(function(x){return '<li>'+esc(x.escola)+'<span>'+dataLonga(dt(x))+'</span></li>';}).join('')+'</ul>';}
    var lv=document.getElementById('lista-visitas');
    function renderLista(){
      if(!lv)return;
      lv.innerHTML=chaves.length?chaves.map(function(k){var c=porConc[k],n=escolasDe(c).length;
        return '<details data-k="'+esc(k)+'"><summary>'+esc(c.nome)+'<span>'+n+(n===1?' escola':' escolas')+'</span></summary>'+listaHTML(c)+'</details>';}).join('')
        :'<p class="mapa-vazio">O mapa começa a ser pintado com a primeira escola visitada.</p>';
    }
    renderLista();
    var det=document.getElementById('mapa-detalhe');
    function mostrar(k){var c=porConc[k];if(!c||!det)return;
      det.innerHTML='<h3>'+esc(c.nome)+'</h3>'+listaHTML(c);
      document.querySelectorAll('#mapa-svg path.sel').forEach(function(p){p.classList.remove('sel');});
      var p=document.querySelector('#mapa-svg path[data-k="'+k+'"]');if(p)p.classList.add('sel');}

    // o mapa só aparece depois da primeira escola visitada
    var secMapa=document.getElementById('mapa');
    if(feitas.length){
      if(secMapa)secMapa.hidden=false;
      var lm=document.getElementById('link-mapa');if(lm)lm.hidden=false;
    }

    // desenhar o mapa
    var svgEl=document.getElementById('mapa-svg');
    if(feitas.length&&svgEl&&window.d3){
      var LOCAL='concelhos.geojson';
      var DGT='https://infogeo.dgterritorio.gov.pt/arcgis/rest/services/Hosted/caop2025_municipios/FeatureServer/1005/query?where=1%3D1&outFields=municipio&outSR=4326&f=geojson&maxAllowableOffset=0.004&geometryPrecision=4';
      d3.json(LOCAL).catch(function(){return d3.json(DGT);}).then(function(geo){
        if(!geo||!geo.features||!geo.features.length)throw new Error('vazio');
        // os polígonos da DGT vêm com a orientação oposta à que o d3 espera: corrigir
        geo.features.forEach(function(f){
          if(!f.geometry||d3.geoArea(f)<=2*Math.PI)return;
          var g=f.geometry;
          if(g.type==='Polygon')g.coordinates.forEach(function(r){r.reverse();});
          else if(g.type==='MultiPolygon')g.coordinates.forEach(function(p){p.forEach(function(r){r.reverse();});});
        });
        var W=600,H=800;var svg=d3.select(svgEl).attr('viewBox','0 0 '+W+' '+H);
        function nome(f){var p=f.properties||{};return p.municipio||p.Municipio||p.Concelho||p.concelho||p.NAME_2||'';}
        function centro(f){return d3.geoCentroid(f);}
        var cont=geo.features.filter(function(f){var c=centro(f);return c[0]>-10&&c[1]>36.8;});
        var mad=geo.features.filter(function(f){var c=centro(f);return c[0]<-15&&c[0]>-18&&c[1]<34;});
        var aco=geo.features.filter(function(f){var c=centro(f);return c[0]<-24;});
        var encontrados={};
        function desenhar(feats,proj,g){
          var path=d3.geoPath(proj);
          g.selectAll('path').data(feats).join('path').attr('class',function(f){var k=norm(nome(f));if(porConc[k]){encontrados[k]=1;porConc[k].nome=nome(f);}return 'conc'+(porConc[k]?' visitado':'');})
            .attr('data-k',function(f){return norm(nome(f));}).attr('d',path)
            .on('mousemove',function(ev,f){var dica=document.getElementById('mapa-dica'),r=svgEl.parentNode.getBoundingClientRect();
              var c=porConc[norm(nome(f))];dica.textContent=nome(f)+(c?' · '+escolasDe(c).length+(escolasDe(c).length===1?' escola':' escolas'):'');
              dica.style.left=(ev.clientX-r.left)+'px';dica.style.top=(ev.clientY-r.top)+'px';dica.hidden=false;})
            .on('mouseleave',function(){document.getElementById('mapa-dica').hidden=true;})
            .on('click',function(ev,f){mostrar(norm(nome(f)));});
        }
        var gC=svg.append('g');desenhar(cont,d3.geoMercator().fitExtent([[(aco.length||mad.length)?150:10,10],[W-10,H-10]],{type:'FeatureCollection',features:cont}),gC);
        if(aco.length){svg.append('rect').attr('class','caixa-ilha').attr('x',10).attr('y',20).attr('width',150).attr('height',110);
          svg.append('text').attr('class','rot-ilha').attr('x',16).attr('y',36).text('Açores');
          desenhar(aco,d3.geoMercator().fitExtent([[18,42],[152,124]],{type:'FeatureCollection',features:aco}),svg.append('g'));}
        if(mad.length){svg.append('rect').attr('class','caixa-ilha').attr('x',10).attr('y',150).attr('width',110).attr('height',80);
          svg.append('text').attr('class','rot-ilha').attr('x',16).attr('y',166).text('Madeira');
          desenhar(mad,d3.geoMercator().fitExtent([[18,172],[112,224]],{type:'FeatureCollection',features:mad}),svg.append('g'));}
        chaves.sort(function(a,b){return porConc[a].nome.localeCompare(porConc[b].nome,'pt');});renderLista();
        chaves.forEach(function(k){if(!encontrados[k])console.warn('Concelho não encontrado no mapa: "'+porConc[k].nome+'". Confirma o nome em dados.js.');});
      }).catch(function(){svgEl.style.display='none';document.getElementById('mapa-erro').hidden=false;});
    }
    if(lv)lv.addEventListener('toggle',function(e){if(e.target.open)mostrar(e.target.getAttribute('data-k'));},true);
  }

  /* ===== Depoimentos e apoiantes (aprovados na folha do Google) ===== */
  var URLF=(typeof FORMULARIOS_URL!=='undefined'&&FORMULARIOS_URL)?FORMULARIOS_URL:'';
  var MINA=(typeof MINIMO_APOIANTES!=='undefined')?MINIMO_APOIANTES:10;
  function e3(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function buscar(tipo){
    if(!URLF)return Promise.resolve([]);
    return fetch(URLF+'?tipo='+tipo).then(function(r){return r.json();}).then(function(d){return (d&&d.lista)||[];}).catch(function(){return [];});
  }

  // iniciais e cor para cada pessoa
  var CORES=[['#2E6B4F','#fff'],['#E8742E','#fff'],['#F2C230','#18352B'],['#C00000','#fff'],['#4FB36A','#18352B'],['#18352B','#fff']];
  function inicial(nome){
    var p=String(nome||'').trim().split(/\s+/),t=(p[0]||'?').charAt(0)+(p.length>1?p[p.length-1].charAt(0):'');
    var h=0;for(var i=0;i<nome.length;i++)h=(h*31+nome.charCodeAt(i))>>>0;
    var c=CORES[h%CORES.length];
    return '<span class="inicial" aria-hidden="true" style="background:'+c[0]+';color:'+c[1]+'">'+e3(t.toUpperCase())+'</span>';
  }

  // depoimentos: os de dados.js mais os aprovados na folha
  var secDep=document.getElementById('depoimentos');
  if(secDep){
    var locais=(typeof DEPOIMENTOS!=='undefined'?DEPOIMENTOS:[]).filter(function(x){return x&&x.texto&&x.nome;});
    function mostrarDep(lista){
      var ld=document.getElementById('lista-depoimentos');
      ld.innerHTML=lista.map(function(x,i){
        var sub=[x.funcao,x.escola].filter(Boolean).map(e3).join(' · ');
        return '<figure class="depoimento'+(i===0&&lista.length>1?' destaque':'')+'"><blockquote>'+e3(x.texto)+'</blockquote><figcaption>'+inicial(x.nome)+'<div><b>'+e3(x.nome)+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</div></figcaption></figure>';}).join('');
      ld.hidden=!lista.length;
      document.getElementById('dep-vazio').hidden=!!lista.length;
    }
    mostrarDep(locais);
    buscar('depoimentos').then(function(r){if(r.length)mostrarDep(locais.concat(r));});
  }

  // apoiantes: frases em destaque e mural de nomes
  var la2=document.getElementById('lista-apoiantes');
  if(la2){
    buscar('subscritores').then(function(lista){
      if(lista.length>=MINA){
        document.getElementById('n-apoiantes').textContent=lista.length;
        document.getElementById('apoio-conta').hidden=false;
        var comFrase=lista.filter(function(x){return x.mensagem;}).slice(-3).reverse();
        var dd=document.getElementById('apoio-destaques');
        if(comFrase.length){
          dd.innerHTML=comFrase.map(function(x){
            var sub=[x.funcao,x.instituicao].filter(Boolean).map(e3).join(' · ');
            return '<figure class="apoio-frase"><blockquote>'+e3(x.mensagem)+'</blockquote><figcaption class="quem">'+inicial(x.nome)+'<div><b>'+e3(x.nome)+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</div></figcaption></figure>';}).join('');
          dd.hidden=false;
        }
        la2.innerHTML=lista.slice().reverse().map(function(x){
          var sub=[x.funcao,x.instituicao].filter(Boolean).map(e3).join(' · ');
          return '<div class="apoiante" title="'+e3(x.nome)+(sub?' · '+sub:'')+'">'+inicial(x.nome)+'<div><b>'+e3(x.nome)+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</div></div>';}).join('');
        la2.hidden=false;
        document.getElementById('apoio-chamada').textContent='Junte o seu nome aos apoiantes';
      }else{
        document.getElementById('apoio-chamada').textContent='Seja um dos primeiros a apoiar o projeto';
      }
    });
  }

  // lista de concelhos: escolher ou escrever para filtrar
  var dl=document.getElementById('lista-concelhos');
  if(dl&&typeof CONCELHOS!=='undefined'){
    dl.innerHTML=CONCELHOS.map(function(c){return '<option value="'+c.replace(/"/g,'&quot;')+'"></option>';}).join('');
    var normC=function(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();};
    var mapa={};CONCELHOS.forEach(function(c){mapa[normC(c)]=c;});
    document.querySelectorAll('input[data-concelho]').forEach(function(inp){
      function validar(){
        var v=normC(inp.value);
        if(!v){inp.setCustomValidity('');return;}
        if(mapa[v]){inp.value=mapa[v];inp.setCustomValidity('');}
        else inp.setCustomValidity('Escolha um concelho da lista.');
      }
      inp.addEventListener('change',validar);inp.addEventListener('blur',validar);
      inp.addEventListener('input',function(){inp.setCustomValidity('');});
    });
  }

  // envio dos dois formulários: para a folha, ou por email enquanto não houver folha
  ['f-apoio','f-depoimento'].forEach(function(id){
    var f=document.getElementById(id);if(!f)return;
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      var d=new FormData(f);d.append('tipo',f.getAttribute('data-tipo'));
      if(!d.get('maior18'))d.set('maior18','nao');
      var ok=f.parentNode.querySelector('.form-ok'),bt=f.querySelector('button[type=submit]');
      if(!URLF){
        var linhas=[];d.forEach(function(v,k){if(k!=='site'&&k!=='tipo')linhas.push(k+': '+v);});
        location.href='mailto:diogomatos.ps@gmail.com?subject='+encodeURIComponent(id==='f-apoio'?'Apoio ao projeto Literacia Política':'Depoimento sobre a palestra')+'&body='+encodeURIComponent(linhas.join('\n'));
        return;
      }
      bt.disabled=true;bt.textContent='A enviar…';
      fetch(URLF,{method:'POST',mode:'no-cors',body:new URLSearchParams(d)}).then(function(){
        f.hidden=true;ok.hidden=false;ok.innerHTML=ok.getAttribute('data-ok')||ok.innerHTML;
      }).catch(function(){
        bt.disabled=false;bt.textContent='Tentar de novo';
        ok.hidden=false;ok.innerHTML='<b>Não foi possível enviar.</b> Verifique a ligação à internet ou escreva para diogomatos.ps@gmail.com.';
      });
    });
  });

  // botões que abrem um formulário (ex.: "Apoiar o projeto" no topo)
  document.querySelectorAll('[data-abre]').forEach(function(a){a.addEventListener('click',function(){
    var d=document.getElementById(a.getAttribute('data-abre'));if(d)d.open=true;});});

  // menu móvel
  var nav=document.getElementById('nav'),mb=document.querySelector('.menu-btn');
  if(mb)mb.addEventListener('click',function(){var a=nav.classList.toggle('aberto');mb.setAttribute('aria-expanded',a);});
  nav.querySelectorAll('ul a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('aberto');mb&&mb.setAttribute('aria-expanded','false');});});

  // progresso e secção atual
  var prog=document.getElementById('progresso');
  var links=nav.querySelectorAll('ul a[href^="#"]'),alvos=[].map.call(links,function(a){return document.querySelector(a.getAttribute('href'));});
  function scroll(){
    var y=window.scrollY,h=document.documentElement.scrollHeight-innerHeight;
    prog.style.transform='scaleX('+(h>0?y/h:0)+')';
    var k=-1;alvos.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<innerHeight*.4)k=i;});
    links.forEach(function(a,i){a.classList.toggle('atual',i===k);});
  }
  addEventListener('scroll',scroll,{passive:true});scroll();
})();
// ---- versão móvel: pontos nos carrosséis e formulário de contacto que abre a pedido ----
(function () {
  var sel = '.numeros,.colunas,.formas,.razoes,.compromissos,.base-legal,.graficos,.docs,.bs-met';
  [].forEach.call(document.querySelectorAll(sel), function (c) {
    var n = c.children.length; if (n < 2) return;
    var p = document.createElement('div'); p.className = 'carrossel-pontos'; p.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < n; i++) p.appendChild(document.createElement('i'));
    p.firstChild.className = 'ativo';
    c.parentNode.insertBefore(p, c.nextSibling);
    c.addEventListener('scroll', function () {
      var w = c.children[0].getBoundingClientRect().width + 12, k = Math.round(c.scrollLeft / w);
      if (c.scrollLeft + c.clientWidth >= c.scrollWidth - 4) k = n - 1;
      [].forEach.call(p.children, function (d, j) { d.className = j === k ? 'ativo' : ''; });
    }, { passive: true });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-assunto]'); if (!a) return;
    var f = document.getElementById('pedido'), b = document.querySelector('.abre-form[data-alvo="pedido"]');
    if (f) f.classList.add('aberto'); if (b) b.hidden = true;
  });
  [].forEach.call(document.querySelectorAll('.abre-form'), function (b) {
    b.addEventListener('click', function () {
      var f = document.getElementById(b.getAttribute('data-alvo')); if (!f) return;
      f.classList.add('aberto'); b.hidden = true;
      var i = f.querySelector('input'); if (i) i.focus();
    });
  });
})();
