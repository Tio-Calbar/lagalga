/* LA GALGA — site inteiro, sem bibliotecas. O 3D (lagga3d.js) só é baixado quando vai ser usado. */
(function () {
'use strict';

/* ================= DADOS: é aqui que se atualizam preços, cores e fotos ================= */
var ZAP = '5551995856711';
var SITE = 'https://lagalga.com.br/';
var PRECO = { 2: { 360: 75.90, 750: 99.90 }, 3: { 360: 91.90, 750: 119.90 }, 4: { 360: 107.90, 750: 139.90 } };
/* O link do LAGGA montado guarda a posição da cor nesta lista: cor nova entra sempre no fim. */
var CORES = [['Laranja', '#e49666'], ['Marrom', '#634638'], ['Nude', '#dfc499'], ['Amarelo', '#fbce03'], ['Azul celeste', '#12afe2'], ['Azul', '#0a63bd'], ['Rosa fúcsia', '#b60490'], ['Azul pastel', '#bedce6'], ['Rosa claro', '#f6c0da'], ['Lilás', '#d2b7e0'], ['Branco', '#f0f1f3'], ['Gelo', '#99a49e'], ['Preto', '#3a383b'], ['Vermelho', '#ea2946']];
/* Para pôr uma foto nova: salve em assets/img/lagga/ em pé (4:5), como nome.webp (800 px de largura) e nome-400.webp, e acrescente uma linha.
   cores = de baixo para cima · anel = em qual anel vai o nome (0 = o de baixo) */
var FOTOS = [
  { foto: 'ruth', nome: 'Ruth', cores: ['Azul pastel', 'Lilás', 'Rosa claro'], anel: 1, letra: 'serif' },
  { foto: 'cookie-vermelho', nome: 'Cookie', cores: ['Vermelho', 'Vermelho'], anel: 1, letra: 'round' },
  { foto: 'ipa', nome: 'Ipa', cores: ['Rosa claro', 'Rosa claro'], anel: 1, letra: 'round' },
  { foto: 'ayla', nome: 'AYLA', cores: ['Rosa claro', 'Branco', 'Rosa claro'], anel: 2, letra: 'caps' },
  { foto: 'xixica', nome: 'Xixica', cores: ['Laranja', 'Nude', 'Branco'], anel: 1, letra: 'round' },
  { foto: 'ipa-azul', nome: 'Ipa', cores: ['Azul pastel', 'Azul pastel'], anel: 1, letra: 'round' },
  { foto: 'quindim', nome: 'Quindim', cores: ['Rosa fúcsia', 'Laranja', 'Amarelo'], anel: 1, letra: 'round' },
  { foto: 'flora', nome: 'Flora', cores: ['Branco', 'Nude', 'Rosa claro'], anel: 1, letra: 'serif' },
  { foto: 'cookie', nome: 'Cookie', cores: ['Marrom', 'Nude'], anel: 1, letra: 'round' }
];
var LETRAS = {
  serif: { css: "700 PX 'Roboto Slab', Georgia, serif", nome: 'Clássica' },
  round: { css: '800 PX Nunito, Arial, sans-serif', nome: 'Arredondada' },
  caps: { css: '600 PX Montserrat, Arial, sans-serif', nome: 'Caixa alta', alta: true }
};
/* LAGGAs que se revezam na abertura: [arquivo em assets/img/capa/, posição em FOTOS] */
var CAPA = [['ruth', 0], ['quindim', 6], ['ayla', 3], ['flora', 7]];
/* ======================================================================================== */

var doc = document, raiz = doc.documentElement;
/* a mesma versão (?v=...) do site.js vale para o 3D: quem já visitou nunca mistura arquivo antigo com novo */
var M3D = 'assets/js/lagga3d.js' + ((doc.currentScript && doc.currentScript.src.match(/\?v=\w+/)) || '');
var $ = function (id) { return doc.getElementById(id); };
var qq = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
var MOV = raiz.classList.contains('mov');
var FINO = matchMedia('(hover:hover) and (pointer:fine)').matches;
var reais = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
var zap = function (t) { return 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(t); };
var hexDe = function (n) { return CORES.find(function (c) { return c[0] === n; })[1]; };
var img = function (f) { return 'assets/img/lagga/' + f.foto + '.webp'; };
var fonte = function (f, sizes) { var a = 'assets/img/lagga/' + f.foto; return 'width="800" height="1000" srcset="' + a + '-400.webp 400w, ' + a + '.webp 800w" sizes="' + sizes + '" src="' + a + '-400.webp"'; };

/* ---------- conteúdo montado a partir dos dados ---------- */
function item(f, i, copia) {
  return '<a class="mi" href="#produtos" data-p="' + i + '"' + (copia ? ' tabindex="-1" aria-hidden="true"' : '') + '><div class="ph"><img fetchpriority="low" decoding="async" ' + fonte(f, '200px') + ' alt="LAGGA ' + f.nome + '"></div><span>Montar com estas cores</span></a>';
}
var trilho = $('track');
(function () {
  var meia = FOTOS.map(function (f, i) { return item(f, i); }).join(''), copia = FOTOS.map(function (f, i) { return item(f, i, true); }).join('');
  var vezes = Math.max(1, Math.ceil(innerWidth / (FOTOS.length * 220)));   // telas largas: sem buraco na faixa
  trilho.innerHTML = meia + copia.repeat(vezes * 2 - 1);
  trilho.style.setProperty('--n', FOTOS.length * vezes);
})();
$('gal').innerHTML = FOTOS.map(function (f, i) {
  return '<a href="#produtos" data-p="' + i + '"><div class="tilt"><div class="ph"><img loading="lazy" decoding="async" ' + fonte(f, i ? '(max-width:760px) 46vw, 350px' : '(max-width:760px) 92vw, 350px') + ' alt="LAGGA ' + f.nome + ', ' + f.cores.length + ' anéis"></div><span class="gcap"><b>' + f.nome + '</b><small>a partir de <span class="nw">' + reais(PRECO[f.cores.length][360]) + '</span></small><em>Montar este →</em></span></div></a>';
}).join('');
$('ptab').innerHTML = [2, 3, 4].map(function (n) { return '<tr><td><b>' + n * 4 + ' cm</b></td><td>' + n + ' anéis</td><td>' + reais(PRECO[n][360]) + '</td><td>' + reais(PRECO[n][750]) + '</td></tr>'; }).join('');
$('palette').innerHTML = CORES.map(function (c) { return '<div class="pc"><i style="background:' + c[1] + '"></i><span>' + c[0] + '</span></div>'; }).join('');
qq('[data-wa]').forEach(function (a) { a.href = zap(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

/* ---------- montador ---------- */
var st = { n: 3, ml: 750, cores: ['Branco', 'Azul pastel', 'Rosa claro', 'Lilás'], nome: '', letra: 'serif', anel: 1, sel: 1 };
var L3 = null;                              // o 3D, quando estiver pronto
function marca(caixa, attr, val) { qq('button', caixa).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset[attr] === String(val))); }); }
function lugar(i) { return i === st.n - 1 ? 'Anel do topo' : i === 0 ? 'Anel da base' : 'Anel ' + (st.n - i); }
var amostras = $('sw');
amostras.innerHTML = CORES.map(function (c) { return '<button type="button" style="background:' + c[1] + '" title="' + c[0] + '" aria-label="' + c[0] + '" data-c="' + c[0] + '"></button>'; }).join('');

function desenhaAneis() {
  var h = '', n = '';
  for (var i = st.n - 1; i >= 0; i--) {
    var ponto = '<span class="dot" style="background:' + hexDe(st.cores[i]) + '"></span>';
    h += '<button type="button" data-i="' + i + '" aria-pressed="' + (i === st.sel) + '">' + ponto + '<span>' + lugar(i) + '<br><span class="cn">' + st.cores[i] + '</span></span>' + (i === st.anel ? '<span class="nm">nome</span>' : '') + '</button>';
    n += '<button type="button" data-i="' + i + '" aria-pressed="' + (i === st.anel) + '">' + ponto + (i === st.n - 1 ? 'Topo' : i === 0 ? 'Base' : st.n === 3 ? 'Meio' : (st.n - i) + 'º') + '</button>';
  }
  troca($('rings'), h); troca($('nring'), n);
  marca(amostras, 'c', st.cores[st.sel]); marca($('tintasC'), 'c', st.cores[st.sel]); $('tintasN').textContent = lugar(st.sel) + ': ' + st.cores[st.sel];
  $('cname').textContent = lugar(st.sel) + ': ' + st.cores[st.sel];
}
/* refaz a lista sem tirar o foco de quem usa teclado */
function troca(cx, h) { var a = doc.activeElement, i = a && cx.contains(a) ? a.dataset.i : null; cx.innerHTML = h; if (i !== null) { var b = cx.querySelector('[data-i="' + i + '"]'); if (b) b.focus({ preventScroll: true }); } }
function nomeFinal() { var t = st.nome.trim(); return LETRAS[st.letra].alta ? t.toUpperCase() : t; }
/* preço: os algarismos que mudaram rolam para o valor novo */
function rola(el, txt) {
  var antes = el.textContent; if (antes === txt) return;
  var anima = MOV && antes.length > 4 && el.offsetParent, sobe = parseFloat(txt.slice(3).replace(',', '.')) > parseFloat(antes.slice(3).replace(',', '.'));
  var dif = txt.length - antes.length;
  el.innerHTML = txt.split('').map(function (c, i) {
    var a = antes[i - dif] || ''; if (!/\d/.test(c)) return c;
    return '<i class="dg"><u data-a="' + (/\d/.test(a) ? a : '') + '"' + (a !== c ? ' class="m"' : '') + '>' + c + '</u></i>';
  }).join('');
  if (anima) qq('.m', el).forEach(function (u, i) {
    u.style.setProperty('--de', sobe ? '-100%' : '100%');
    u.animate([{ transform: 'translateY(' + (sobe ? 100 : -100) + '%)' }, { transform: 'none' }], { duration: 480, delay: i * 45, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
  });
}
/* link do LAGGA montado: #m=anéis.ml.cores de baixo para cima.anel do nome.letra.nome */
function linkMontado() {
  var cores = st.cores.slice(0, st.n).map(function (n) { return CORES.findIndex(function (c) { return c[0] === n; }); });
  return SITE + '#m=' + [st.n, st.ml, cores.join('-'), st.anel, st.letra].join('.') + (st.nome.trim() ? '.' + encodeURIComponent(st.nome.trim()).replace(/[.!'()*]/g, function (c) { return '%' + c.charCodeAt(0).toString(16); }) : '');
}
function leLink() {
  var m = /^#m=([234])\.(360|750)\.([\d-]+)\.([0-3])\.(serif|round|caps)(?:\.([^.]*))?$/.exec(location.hash); if (!m) return false;
  var cores = m[3].split('-').map(function (i) { return CORES[+i] && CORES[+i][0]; }), nome = '';
  if (cores.length !== +m[1] || cores.indexOf(undefined) >= 0 || +m[4] >= +m[1]) return false;
  try { nome = decodeURIComponent(m[6] || '').slice(0, 12); } catch (e) {}
  st.n = +m[1]; st.ml = +m[2]; cores.forEach(function (c, i) { st.cores[i] = c; }); st.anel = st.sel = +m[4]; st.letra = m[5]; st.nome = $('nome').value = nome;
  return true;
}
function resumo() {
  var p = PRECO[st.n][st.ml], lista = [];
  rola($('preco'), reais(p)); rola($('barraP'), reais(p));
  $('barraR').textContent = st.n * 4 + ' cm · tigela ' + st.ml + ' ml';
  $('parc').textContent = '3x de ' + reais(p / 3) + ' sem juros'; $('avista').textContent = 'À vista ou no Pix: ' + reais(p * .95) + ' (5% off)';
  for (var i = st.n - 1; i >= 0; i--) lista.push(st.cores[i] + (i === st.anel ? ' (com o nome)' : ''));
  $('wa').href = zap('Olá! Quero montar um LAGGA:\n• Altura: ' + st.n * 4 + ' cm (' + st.n + ' anéis)\n• Tigela: ' + st.ml + ' ml\n• Anéis de cima para baixo: ' + lista.join(', ') + '\n• Nome: ' + (st.nome.trim() || '-') + ' (letra ' + LETRAS[st.letra].nome + ')\n• Valor: ' + reais(p) + '\n• Ver montado: ' + linkMontado());
}
function painel() { marca($('alt'), 'n', st.n); marca($('tig'), 'ml', st.ml); marca($('fonts'), 'f', st.letra); desenhaAneis(); resumo(); }
function cena() { if (L3) L3.monta({ n: st.n, ml: st.ml, nomeIdx: st.anel, cores: st.cores.map(hexDe) }); }
var espera = 0;
function grava() { if (!L3) return; cancelAnimationFrame(espera); espera = requestAnimationFrame(function () { L3.gravaNome(nomeFinal() || (LETRAS[st.letra].alta ? 'SEU PET' : 'Seu pet'), LETRAS[st.letra].css); }); }
function mostraNome() { if (L3) { if (L3.girando()) L3.girar(false); L3.vista('frente'); } }
/* cores em cima do 3D: tocou no anel, troca ali mesmo */
var tintas = $('tintas');
$('tintasC').innerHTML = amostras.innerHTML;
function abreTintas(i) {
  escolhe(i); if (innerWidth > 860) return;   // no computador a paleta já está ao lado
  tintas.hidden = false; L3.abreEspaco(true); var b = $('tintasC').querySelector('[aria-pressed="true"]'), cx = $('tintasC'); if (b) cx.scrollLeft = b.offsetLeft - cx.clientWidth / 2;
}
function fechaTintas() { if (tintas.hidden) return; tintas.hidden = true; if (L3) L3.abreEspaco(false); }
function escolhe(i) { st.sel = i; desenhaAneis(); if (L3) L3.pisca(i); }
function aoClicar(id, fn) { $(id).addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) fn(b.dataset, b); }); }

aoClicar('alt', function (d) { st.n = +d.n; st.sel = Math.min(st.sel, st.n - 1); if (st.anel >= st.n) st.anel = st.n === 2 ? 1 : st.n - 2; painel(); cena(); });
aoClicar('tig', function (d) { st.ml = +d.ml; painel(); cena(); });
aoClicar('rings', function (d) { escolhe(+d.i); });
function pintar(d) { if (!d.c || st.cores[st.sel] === d.c) return; st.cores[st.sel] = d.c; desenhaAneis(); resumo(); if (L3) L3.pinta(st.sel, hexDe(d.c)); }
aoClicar('sw', pintar); aoClicar('tintasC', pintar);
$('tintasX').addEventListener('click', fechaTintas);
doc.addEventListener('pointerdown', function (e) { if (!tintas.hidden && !e.target.closest('.stage')) fechaTintas(); });
aoClicar('fonts', function (d) { st.letra = d.f; marca($('fonts'), 'f', st.letra); resumo(); carregaLetra().then(grava); grava(); mostraNome(); });
aoClicar('nring', function (d) { st.anel = st.sel = +d.i; desenhaAneis(); resumo(); if (L3) { L3.anelDoNome(st.anel); L3.pisca(st.anel); mostraNome(); } });
$('nome').addEventListener('input', function (e) { st.nome = e.target.value; e.target.classList.remove('need'); grava(); resumo(); });
$('nome').addEventListener('focus', mostraNome);
function carregaLetra() { return doc.fonts ? doc.fonts.load(LETRAS[st.letra].css.replace('PX', '40px')).catch(function () {}) : Promise.resolve(); }

/* foto → montador com as mesmas cores */
function copiaFoto(i) {
  var f = FOTOS[i]; if (!f) return;
  st.n = f.cores.length; f.cores.forEach(function (c, k) { st.cores[k] = c; });
  st.anel = st.sel = f.anel; st.letra = f.letra; st.nome = ''; $('nome').value = '';
  $('pnote').hidden = false; $('nome').classList.add('need');
  painel(); cena(); carregaLetra().then(grava);
}
doc.addEventListener('click', function (e) {
  var a = e.target.closest('[data-p]'); if (!a) return;
  copiaFoto(+a.dataset.p); if (pagina() === 'produtos') setTimeout(function () { topo(true); }, 30);
});

/* página Tamanhos → montador já com aquela altura */
qq('[data-alt]').forEach(function (a) { a.addEventListener('click', function () { $('alt').querySelector('[data-n="' + a.dataset.alt + '"]').click(); }); });

/* confirmação do nome antes do WhatsApp */
var cfm = $('cfm'), focoAntes = null;
function fechaCfm(volta) { cfm.hidden = true; if (volta && focoAntes) focoAntes.focus({ preventScroll: true }); }
function pedir(e) {
  e.preventDefault(); focoAntes = e.currentTarget; var nome = nomeFinal();
  $('cfmT').textContent = nome ? 'Confira o nome do seu pet' : 'Falta o nome do seu pet';
  $('cfmP').textContent = nome ? 'É este o nome que vamos gravar no seu LAGGA? Confira se está escrito do jeitinho certo.' : 'O nome vai gravado no seu LAGGA e já está incluso no valor. Escreva o nome para continuar o pedido.';
  $('cfmPet').textContent = nome; $('cfmPet').hidden = $('cfmGo').hidden = !nome; $('cfmGo').href = $('wa').href;
  $('cfmFix').textContent = nome ? 'Quero mudar o nome' : 'Escrever o nome';
  cfm.hidden = false; (nome ? $('cfmGo') : $('cfmFix')).focus();
}
$('wa').addEventListener('click', pedir); $('barraB').addEventListener('click', pedir);
$('cfmGo').addEventListener('click', function () { fechaCfm(); });
$('cfmFix').addEventListener('click', function () { fechaCfm(); var n = $('nome'); n.classList.add('need'); n.scrollIntoView({ block: 'center', behavior: MOV ? 'smooth' : 'auto' }); n.focus({ preventScroll: true }); });
cfm.addEventListener('click', function (e) { if (e.target === cfm) fechaCfm(true); });
function prende(cx, e) {           // Tab circula dentro da janela aberta
  var f = qq('button,a[href]', cx).filter(function (x) { return !x.hidden; }), a = f[0], z = f[f.length - 1];
  if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
}
/* mandar o LAGGA montado para outra pessoa */
$('mandar').addEventListener('click', function () {
  var url = linkMontado(), nome = st.nome.trim(), aviso = function (t) { $('mandarOk').textContent = t; };
  if (navigator.share && !FINO) { navigator.share({ title: 'LAGGA' + (nome ? ' de ' + nome : ''), text: 'Olha o LAGGA que eu montei:', url: url }).catch(function () {}); return; }
  var copia = navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject();
  copia.then(function () { aviso('Link copiado. É só colar na conversa.'); }).catch(function () { aviso(url); });
});
/* barra de preço do celular some quando o total de verdade aparece */
new IntersectionObserver(function (e) { $('barra').classList.toggle('fora', e[0].isIntersecting || e[0].boundingClientRect.top < 0); }, { rootMargin: '0px 0px -70px' }).observe($('wa'));

/* ---------- 3D: baixa só quando precisa ---------- */
var palco = $('stage'), pedido3D = false;
function falha3D(msg) {
  var l = $('load'); l.className = 'load falha'; l.innerHTML = '<div>' + msg + '<br>Você ainda pode montar o seu LAGGA nas opções.<br><button type="button">Tentar de novo</button></div>';
  l.querySelector('button').onclick = function () { location.reload(); }; $('views').hidden = $('zoom').hidden = true;
}
function abre3D() {
  if (pedido3D) return; pedido3D = true;
  import(new URL(M3D, doc.baseURI).href).then(function (m) {
    var toque = matchMedia('(pointer:coarse)').matches;
    try {
      L3 = m.criaLagga(palco, {
        leve: toque, parado: !MOV, aoTocar: abreTintas,
        aoAbrir: function () { palco.classList.add('pronto'); },
        aoGirar: function (l) { $('views').querySelector('[data-v="spin"]').setAttribute('aria-pressed', String(l)); }
      });
    } catch (e) { console.error(e); L3 = null; falha3D('Este aparelho não conseguiu abrir o 3D.'); return; }
    L3.girar(MOV); cena(); grava(); carregaLetra().then(grava);
    window.LAGGA = L3;
  }).catch(function (e) { console.error(e); falha3D('O 3D não carregou. Verifique a internet.'); });
}
aoClicar('views', function (d) { if (!L3) return; if (d.v === 'spin') L3.girar(!L3.girando()); else { L3.girar(false); L3.vista(d.v); } });
aoClicar('zoom', function (d) { if (L3) L3.aproxima(+d.z); });

/* ---------- abertura: LAGGA montado anel por anel ---------- */
var pilha = $('pilha'), camadas = qq('.cam', pilha), vez = 0, naTela = true, relogio = 0;
var pronta = function (i) { return i.decode ? i.decode().catch(function () {}) : Promise.resolve(); };
function carregaCapa(n) { return Promise.all([0, 1, 2, 'tigela'].map(function (k) { var i = new Image(); i.width = i.height = 880; i.alt = ''; i.src = 'assets/img/capa/' + n + '-' + k + '.webp'; return pronta(i).then(function () { return i; }); })); }
function agenda(ms) { clearTimeout(relogio); if (MOV) relogio = setTimeout(proxima, ms); }
function proxima() {
  if (!naTela || doc.hidden || pagina() !== 'inicio') { relogio = 0; return; }
  vez = (vez + 1) % CAPA.length; var c = CAPA[vez];
  carregaCapa(c[0]).then(function (novas) {
    pilha.dataset.p = c[1];
    novas.forEach(function (n, k) {
      var cx = camadas[k]; n.className = 'nova'; if (k === 3) n.alt = 'LAGGA de três anéis, com o nome ' + FOTOS[c[1]].nome + ' gravado e tigela de inox';
      cx.appendChild(n); setTimeout(function () { while (cx.firstChild !== n && cx.firstChild) cx.removeChild(cx.firstChild); n.className = ''; }, 1400);
    });
    agenda(5200);
  });
}
Promise.race([Promise.all(camadas.map(function (c) { return pronta(c.firstElementChild); })), new Promise(function (r) { setTimeout(r, 2500); })]).then(function () { pilha.classList.add('solta'); agenda(5600); });

/* selo que se junta em partículas */
function selo() {
  var cx = $('seloW'), im = cx.firstElementChild;
  pronta(im).then(function () {
    var S = 90, o = doc.createElement('canvas'); o.width = o.height = S; var c = o.getContext('2d'); c.drawImage(im, 0, 0, S, S);
    var d = c.getImageData(0, 0, S, S).data, W = cx.clientWidth, esc = Math.min(devicePixelRatio || 1, 2), T = W * 1.6, pts = [];
    if (!W) return;
    for (var y = 0; y < S; y += 2) for (var x = 0; x < S; x += 2) { var i = (y * S + x) * 4; if (d[i + 3] > 140) { var a = Math.random() * 6.283, r = W * (.45 + Math.random() * .4); pts.push([T / 2 + Math.cos(a) * r, T / 2 + Math.sin(a) * r, W * .3 + x / S * W, W * .3 + y / S * W, Math.random() * .35, 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')']); } }
    var cv = doc.createElement('canvas'), g = cv.getContext('2d'), cel = W / S * 2.3, t0 = performance.now(); cv.width = cv.height = T * esc; g.scale(esc, esc); cx.appendChild(cv);
    im.animate([{ opacity: 0 }, { opacity: 0, offset: .74 }, { opacity: 1 }], { duration: 1900 });
    cv.animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 2100, fill: 'forwards' });
    (function f(agora) {
      var t = (agora - t0) / 1600; g.clearRect(0, 0, T, T);
      pts.forEach(function (p) { var k = Math.min(Math.max((t - p[4]) / .65, 0), 1); if (!k) return; var e = 1 - Math.pow(1 - k, 3); g.globalAlpha = Math.min(1, k * 1.6); g.fillStyle = p[5]; g.fillRect(p[0] + (p[2] - p[0]) * e - cel / 2, p[1] + (p[3] - p[1]) * e - cel / 2, cel, cel); });
      if (t < 1.32) requestAnimationFrame(f); else cv.remove();
    })(t0);
  });
}
if (MOV) selo();

/* ---------- galeria em tela cheia ---------- */
var lb = $('lb'), lbI = 0, lbFoco = null;
function lbMostra(i) {
  lbI = (i + FOTOS.length) % FOTOS.length; var f = FOTOS[lbI], n = f.cores.length;
  $('lbImg').src = img(f); $('lbImg').alt = 'LAGGA ' + f.nome; $('lbNome').textContent = f.nome;
  $('lbPreco').textContent = n + ' anéis · a partir de ' + reais(PRECO[n][360]); $('lbGo').dataset.p = lbI; $('lbN').textContent = (lbI + 1) + ' / ' + FOTOS.length;
}
function lbFecha(ja) {
  if (lb.hidden) return; lb.classList.remove('open'); doc.body.style.overflow = '';
  if (ja || !MOV) lb.hidden = true; else setTimeout(function () { if (!lb.classList.contains('open')) lb.hidden = true; }, 600);
  if (!ja && lbFoco) lbFoco.focus({ preventScroll: true });
}
$('galMore').addEventListener('click', function () { lbFoco = this; lbMostra(0); lb.hidden = false; doc.body.style.overflow = 'hidden'; void lb.offsetWidth; lb.classList.add('open'); $('lbX').focus(); });
$('lbX').addEventListener('click', function () { lbFecha(); });
$('lbPrev').addEventListener('click', function () { lbMostra(lbI - 1); });
$('lbNext').addEventListener('click', function () { lbMostra(lbI + 1); });
$('lbGo').addEventListener('click', function () { lbFecha(true); });
lb.addEventListener('click', function (e) { if (e.target === lb) lbFecha(); });
var dedoX = null;
lb.addEventListener('pointerdown', function (e) { dedoX = e.clientX; });
lb.addEventListener('pointerup', function (e) { if (dedoX === null) return; var d = e.clientX - dedoX; dedoX = null; if (Math.abs(d) > 50 && e.target.closest('figure')) lbMostra(lbI + (d < 0 ? 1 : -1)); });
$('lbImg').draggable = false; lb.style.touchAction = 'pan-y';

/* ---------- menu, páginas e teclado ---------- */
var nav = $('nav'), menu = $('menu');
function abreMenu(l) { nav.classList.toggle('aberto', l); menu.setAttribute('aria-expanded', String(l)); }
menu.addEventListener('click', function () { abreMenu(!nav.classList.contains('aberto')); });
doc.addEventListener('click', function (e) { if (!e.target.closest('header')) abreMenu(false); });
doc.addEventListener('keydown', function (e) {
  if (!cfm.hidden) { if (e.key === 'Escape') fechaCfm(true); else if (e.key === 'Tab') prende(cfm, e); return; }
  if (!lb.hidden) { if (e.key === 'Escape') lbFecha(); else if (e.key === 'ArrowLeft') lbMostra(lbI - 1); else if (e.key === 'ArrowRight') lbMostra(lbI + 1); else if (e.key === 'Tab') prende(lb, e); return; }
  if (e.key === 'Escape' && nav.classList.contains('aberto')) { abreMenu(false); menu.focus(); }
});

var TITULO = { inicio: 'LA GALGA — Comedouros para pets', produtos: 'Monte seu LAGGA em 3D | LA GALGA', tamanho: 'Tamanhos | LA GALGA', cores: 'Cores | LA GALGA', duvidas: 'Dúvidas frequentes | LA GALGA', sobre: 'Sobre nós e a Ruth | LA GALGA', contato: 'Contato | LA GALGA' };
var pgs = {}; qq('section.pg').forEach(function (s) { pgs[s.id] = s; s.dataset.id = s.id; s.id = 'pg-' + s.id; });   // sem id igual ao link, o navegador não pula a página
function pagina() { var h = location.hash.slice(1); if (h.slice(0, 2) === 'm=') return 'produtos'; return pgs[h] ? h : 'inicio'; }
function topo(suave) { scrollTo({ top: 0, behavior: suave && MOV ? 'smooth' : 'instant' }); }
var fwa = $('fwa');
function mostra() {
  var id = pagina(); raiz.dataset.pg = id; doc.title = TITULO[id];
  Object.keys(pgs).forEach(function (k) { pgs[k].classList.toggle('on', k === id); });
  qq('a', nav).forEach(function (a) { var l = a.getAttribute('href') === '#' + id; a.classList.toggle('on', l); if (l) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  fwa.hidden = id === 'produtos'; fwa.classList.toggle('cta', id === 'inicio' || id === 'tamanho' || id === 'cores');
  if (id === 'produtos') abre3D();
  if (id === 'inicio' && !relogio) agenda(3000);
  rolou();
}
addEventListener('hashchange', function () {
  if (location.hash === '#conteudo') { doc.querySelector('main').focus(); history.replaceState(null, '', '#' + raiz.dataset.pg); return; }
  abreMenu(false); fechaCfm(); lbFecha(true);
  if (leLink()) { painel(); cena(); carregaLetra().then(grava); }
  if (raiz.dataset.pg === pagina()) return;
  var muda = function () { mostra(); topo(false); };
  if (MOV && doc.startViewTransition && !doc.hidden) doc.startViewTransition(muda); else muda();
});
var principal = doc.querySelector('main'); principal.id = 'conteudo'; principal.tabIndex = -1;

/* ---------- movimento ao rolar ---------- */
var ver = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vi'); ver.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8%' });
if (MOV) {
  [['.mao>*', .1], ['.why h2,.why .feat', .1], ['[data-id=produtos] .block h2', 0], ['#gal>a', .07], ['[data-id=tamanho] .wrap>*', .08], ['[data-id=cores] .wrap>*', .08], ['[data-id=duvidas] h2,[data-id=duvidas] details', .05], ['.ruth figure,.ruth .prose>*', .07], ['.origin', 0], ['.motto>*', .1], ['[data-id=contato] .wrap>*', .09]].forEach(function (r) {
    qq(r[0]).forEach(function (el, i) { el.classList.add('rv'); if (r[1]) el.style.setProperty('--d', (i % 8) * r[1] + 's'); ver.observe(el); });
  });
  ver.observe(doc.querySelector('.galgo'));
}
/* o que está fora da tela não anima */
new IntersectionObserver(function (e) { trilho.classList.toggle('parada', !e[0].isIntersecting); }).observe(trilho.parentNode);
new IntersectionObserver(function (e) { naTela = e[0].isIntersecting; if (naTela && !relogio && pilha.classList.contains('solta')) agenda(1500); }).observe(pilha);
doc.addEventListener('visibilitychange', function () { if (!doc.hidden && !relogio) agenda(1500); });

/* um dia da Ruth: manhã → tarde → noite */
var dia = $('dia'), pista = $('diaPista'), figuras = qq('figure', dia), fase = $('diaFase'), FASES = ['Manhã', 'Tarde', 'Noite'];
var TONS = [[[243, 232, 207], [43, 50, 44]], [[219, 229, 214], [43, 50, 44]], [[47, 63, 51], [238, 240, 234]]];
var mistura = function (a, b, t) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')'; };
var sobe = function (v, a, b) { v = Math.min(Math.max((v - a) / (b - a), 0), 1); return 1 - Math.pow(1 - v, 3); };
function pintaDia() {
  var r = pista.getBoundingClientRect(), h = innerHeight; if (!r.height || r.top > h || r.bottom < 0) return;
  var preso = getComputedStyle(dia).position === 'sticky';
  var p = preso ? (parseFloat(getComputedStyle(dia).top) - r.top) / (r.height - dia.offsetHeight - 40) : (h * .75 - r.top) / (r.height + h * .1);
  p = Math.min(Math.max(p, 0), 1) * 3;
  var i = p < 1.5 ? 0 : 1, t = i ? Math.min(Math.max((p - 1.75) / .4, 0), 1) : Math.min(Math.max((p - .75) / .5, 0), 1);
  dia.style.backgroundColor = mistura(TONS[i][0], TONS[i + 1][0], t);
  /* o texto troca de cor de uma vez, no meio da mudança, para nunca ficar apagado */
  dia.style.color = mistura(TONS[i][1], TONS[i + 1][1], t > .5 ? 1 : 0); fase.textContent = FASES[Math.min(2, Math.floor(p))];
  if (preso) figuras.forEach(function (f, k) { var e = k ? sobe(p, [0, .55, 1.3, 2][k], [0, 1.1, 1.85, 2.55][k]) : 1; f.style.opacity = e; f.style.transform = 'translateY(' + (1 - e) * 50 + 'px) scale(' + (.94 + .06 * e) + ')'; });
}
dia.style.cssText = 'background-color:rgb(243,232,207);color:rgb(43,50,44)';

/* peça por peça: a tigela sobe, depois cada anel se solta */
var pecas = $('pecas'), pecasP = $('pecasPista'), camP = qq('[data-k]', pecas), txP = qq('li', $('pecasT')), pAntes = -1;
function pintaPecas() {
  var r = pecasP.getBoundingClientRect(), h = innerHeight; if (!r.height || r.top > h || r.bottom < 0) return;
  var p = r.height - pecas.offsetHeight < 200 ? 1 : Math.min(Math.max(-r.top / (r.height - pecas.offsetHeight), 0), 1);
  if (p === pAntes) return; pAntes = p;
  var s = function (a, b) { var v = Math.min(Math.max((p - a) / (b - a), 0), 1); return v * v * (3 - 2 * v); };
  var t = [s(.62, .8), s(.36, .54), s(.04, .3) * 1.7], meio = (t[0] + t[1] + t[2]) / 2, y = [meio, meio - t[0], meio - t[0] - t[1], meio - t[0] - t[1] - t[2]];
  camP.forEach(function (c) { var img = c.tagName === 'IMG'; c.style.transform = 'translateY(' + (y[c.dataset.k] * 15 * (img ? 1 : 2.7)).toFixed(2) + '%)' + (img ? '' : ' scale(' + (1 - meio * .1).toFixed(3) + ')'); });
  var n = p < .4 ? 0 : p < .62 ? 1 : p < .8 ? 2 : 3; txP.forEach(function (l, i) { l.classList.toggle('on', i === n); });
}
var rolar = $('rolar'), PATA = '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="42" rx="14" ry="12"/><ellipse cx="14" cy="26" rx="6.5" ry="8.5" transform="rotate(-18 14 26)"/><ellipse cx="25" cy="15" rx="6.5" ry="9"/><ellipse cx="39" cy="15" rx="6.5" ry="9"/><ellipse cx="50" cy="26" rx="6.5" ry="8.5" transform="rotate(18 50 26)"/></svg>';
var marcado = false, yAntes = scrollY, tAntes = 0, pataEm = 0;
function pata(d) {
  var m = (innerWidth - 1100) / 2, agora = performance.now(); if (m < 110 || agora - pataEm < 900) return; pataEm = agora;
  var el = doc.createElement('span'), rot = (d < 0 ? 180 : 0) + Math.random() * 40 - 20; el.className = 'paw'; el.innerHTML = PATA; el.setAttribute('aria-hidden', 'true');
  el.style.left = (Math.random() < .5 ? 20 : innerWidth - m + 30) + Math.random() * (m - 90) + 'px'; el.style.top = 18 + Math.random() * 60 + 'vh'; doc.body.appendChild(el);
  var tr = function (y, s) { return 'translateY(' + y + 'px) rotate(' + rot + 'deg) scale(' + s + ')'; };
  el.animate([{ opacity: 0, transform: tr(d * 14, .6) }, { opacity: .3, transform: tr(0, 1), offset: .3 }, { opacity: .3, transform: tr(0, 1), offset: .65 }, { opacity: 0, transform: tr(-d * 12, 1) }], { duration: 2800, easing: 'ease-out' }).onfinish = function () { el.remove(); };
}
function rolou() {
  marcado = false; var y = scrollY, t = performance.now();
  rolar.classList.toggle('off', y > 40);
  if (raiz.dataset.pg === 'sobre' && MOV) pintaDia();
  if (raiz.dataset.pg === 'inicio' && MOV) pintaPecas();
  if (MOV && FINO && t - tAntes < 200 && Math.abs(y - yAntes) / (t - tAntes) > 1.4) pata(y > yAntes ? 1 : -1);
  yAntes = y; tAntes = t;
}
addEventListener('scroll', function () { if (!marcado) { marcado = true; requestAnimationFrame(rolou); } }, { passive: true });
addEventListener('resize', rolou);

/* cartões da galeria inclinam com o mouse */
if (MOV && FINO) qq('#gal .tilt').forEach(function (t) {
  t.addEventListener('mousemove', function (e) { var r = t.getBoundingClientRect(); t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 10 + 'deg'); t.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 8 + 'deg'); });
  t.addEventListener('mouseleave', function () { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
});

/* ---------- começa ---------- */
leLink(); painel(); mostra(); topo(false);
/* deixa o montador baixado de antemão, com a página já quieta e sem gastar quem economiza dados */
addEventListener('load', function () {
  var rede = navigator.connection || {}; if (rede.saveData || /2g/.test(rede.effectiveType || '')) return;
  setTimeout(function () { [M3D].forEach(function (u) { var l = doc.createElement('link'); l.rel = 'modulepreload'; l.href = u; doc.head.appendChild(l); }); }, 3500);
});
})();
