const $ = s => document.querySelector(s);
let VS = false; // true no modo VERSUS (online)
const nm = k => (k === 'P' ? 'Você' : VS ? 'Adversário' : 'Bot');
const DECK = 12;

/* ---------- promises abortáveis: reiniciar/voltar ao menu cancela a partida em curso ---------- */
const ABORT = Symbol('abort'), pend = new Set();
const gp = ex => new Promise((res, rej) => { const h = { rej, t: 0 }; pend.add(h); ex(v => { pend.delete(h); res(v); }, h); });
const abortGame = () => { pend.forEach(h => { clearTimeout(h.t); h.off && h.off(); h.rej(ABORT); }); pend.clear(); $('#ready').hidden = true; };
const sleep = ms => gp((r, h) => { h.t = setTimeout(r, ms); });
const wait = btn => gp(r => (btn.onclick = () => r()));
const netWait = type => gp((r, h) => { h.off = Net.wait(type, r); }); // espera uma mensagem do adversário (abortável)

/* ---------- telas ---------- */
const zoom = $('#zoom'); zoom.src = VERSO;
const AVATARS = ['player', 'bot', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'], avSrc = a => `assets/ui/avatar/${AVATARS.includes(a) ? a : 'player'}.webp`;
const AV_NAME = { player: 'Baby-Lon', bot: 'Louis-Concent III', c1: 'Alice', c2: 'Afro/Disco', c3: 'Gus', c4: 'Ruby', c5: 'Queen Zukin', c6: 'Julio' };
let myAv = 'player', oppAv = 'bot', charNext = null, charBack = null;
try { const a = localStorage.getItem('ddr-avatar'); if (AVATARS.includes(a)) myAv = a; } catch (e) {}
const MENUISH = new Set(['menu', 'modes', 'mode', 'vsel', 'vsh', 'vsj']); // telas com o visual do menu inicial
const show = id => {
  document.querySelectorAll('.scr').forEach(s => (s.hidden = s.id !== id));
  document.body.className = id + (MENUISH.has(id) ? ' menu' : '') + (VS ? ' vsm' : ''); $('#bH').hidden = MENUISH.has(id); $('#bR').hidden = id !== 'battle' || VS;
  zoom.hidden = !(id === 'build' || id === 'battle'); $('#lstats').hidden = id !== 'battle'; window.scrollTo(0, 0);
};
function modal(html, btns) {
  return new Promise(res => {
    $('#mbody').innerHTML = html; const b = $('#mbtns'); b.innerHTML = '';
    btns.forEach(([t, v, c]) => { const x = document.createElement('button'); x.textContent = t; x.className = c || ''; x.onclick = () => { $('#modal').hidden = true; res(v); }; b.append(x); });
    $('#modal').hidden = false; Snd.play('modal');
  });
}
const ask = t => modal(`<p>${t}</p>`, [['Sim', true, 'big'], ['Não', false]]);

/* ---------- sons globais de interface ---------- */
let lastH = null;
const TOUCH = matchMedia('(hover:none)').matches; // celular/tablet: sem hover, preview por toque
document.addEventListener('pointerover', e => {
  if (e.pointerType && e.pointerType !== 'mouse') return; // sem som de hover em toque
  const t = e.target.closest('button:not(:disabled),.grid .card,.sprow .card:not(.off)');
  if (t && t !== lastH) { lastH = t; Snd.play('hover', 0.35); } else if (!t) lastH = null;
});
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled && b.id !== 'bM' && b.id !== 'bS') Snd.play(b.dataset.snd || 'click'); });
$('#bM').onclick = e => (e.currentTarget.style.opacity = Snd.toggleM() ? 0.45 : 1);
$('#bS').onclick = e => (e.currentTarget.style.opacity = Snd.toggleS() ? 0.45 : 1);

/* ---------- preview por toque (mobile) ---------- */
const openPreview = id => { $('#pv img').src = img(id); $('#pv').hidden = false; Snd.play('modal', 0.4); };
$('#pv').onclick = () => ($('#pv').hidden = true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#pv').hidden = true; });

/* ---------- cartas ---------- */
function mkCard(id, up) {
  const d = document.createElement('div'); d.className = 'card' + (up ? ' up' : '');
  d.innerHTML = `<div class="in"><img class="bk" src="${VERSO}" alt=""><img class="fr" src="${id ? img(id) : VERSO}" alt=""></div>`;
  return d;
}
function zoomable(el, getId) {
  el.onmouseenter = () => { const id = getId(); if (id) zoom.src = img(id); };
  el.onmouseleave = () => (zoom.src = VERSO);
}
function setPile(el, n) { el.innerHTML = n ? `<img src="${VERSO}" alt=""><b>${n}</b>` : '<i>vazio</i>'; }
function setGauge(sel, n) {
  const g = $(sel); g.style.setProperty('--p', (n / DECK) * 100 + '%'); g.dataset.s = n >= DECK ? 'full' : n <= 3 ? 'danger' : 'ok'; g.querySelector('b').textContent = `${n}/${DECK}`;
}
// Marcadores sobre os atributos da carta (posições no layout original, em %). Só aparecem onde o valor difere do impresso.
const POS = [[11, 60.5], [11, 67], [87, 61], [87, 67.2], [11, 73.5], [87, 73.8]];
function overlay(cardEl, shown, id, sk) {
  cardEl.querySelectorAll('.bd').forEach(b => b.remove());
  const printed = SONG_BY_ID[id].s;
  shown.forEach((v, i) => {
    const d = v - printed[i]; if (!d && i !== sk) return;
    const b = document.createElement('div'); b.className = 'bd ' + (d < 0 ? 'dn' : d > 0 ? 'up' : 'pk');
    b.style.left = POS[i][0] + '%'; b.style.top = POS[i][1] + '%'; b.textContent = String(v).padStart(2, '0');
    b.title = `${SK[i]}: impresso ${printed[i]}`; cardEl.append(b);
  });
}
// Valores atuais da carta ativa, com o bônus duradouro do Shock Arrow (+1 nas músicas ⚡ enquanto ativo)
const curVals = k => { const c = S[k].cur, b = S[k].mine > 0 && SHOCK.includes(c.id) ? 1 : 0; return c.v.map(x => x + b); };

/* ---------- menu ---------- */
let started = false;
const PHONE = matchMedia('(hover:none) and (pointer:coarse) and (max-width:900px), (hover:none) and (pointer:coarse) and (max-height:520px)').matches;
async function lockLandscape() {
  if (!PHONE) return;
  try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) {}
  try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) {}
}
function enter() {
  if (started || $('#menu').hidden) return; started = true; lockLandscape();
  Snd.play('coin'); Snd.play('logo'); Snd.bgm('menu');
  const lg = document.querySelector('.logo'), y0 = lg.getBoundingClientRect().top;
  $('#prompt').hidden = true; $('#mainmenu').hidden = false; // o grupo continua centralizado; o logo desliza suavemente para a nova posição
  const dy = y0 - lg.getBoundingClientRect().top; lg.style.transition = 'none'; lg.style.translate = `0 ${dy}px`; void lg.offsetWidth; lg.style.transition = ''; lg.style.translate = '0 0';
}
if (TOUCH) $('#prompt').textContent = 'TOQUE PARA COMEÇAR';
document.addEventListener('click', enter); document.addEventListener('keydown', enter); // 'click' (e não pointerdown): o toque que abre o menu não atinge o botão que aparece embaixo
$('#go').onclick = () => { Snd.play('screen'); show('modes'); };
$('#pBack').onclick = () => show('menu');
$('#pQuick').onclick = () => { Snd.play('screen'); show('mode'); };
$('#mBack').onclick = () => show('modes');
$('#mSingle').onclick = () => { VS = false; Snd.play('screen'); const toBuild = () => { Snd.bgm('build'); lockBuilder(false); show('build'); refresh(); };
  const toChar = () => openChar(() => openDiff(toBuild, toChar), () => show('mode')); toChar(); };
/* ---------- modalidades: limitam as músicas disponíveis (Beginner, Basic, Difficult, Expert, Challenge ou All) ---------- */
const MODES = [ // [id, nível das cartas (null = todas), cor ao selecionar]
  ['beginner', 'Beginner', '#10c7ff'], ['basic', 'Basic', '#ffde00'], ['difficult', 'Difficult', '#e10c0b'],
  ['expert', 'Expert', '#0def0d'], ['challenge', 'Challenge', '#d012f9'], ['all', null, '#ffffff'],
];
const MODE_IDS = MODES.map(m => m[0]);
let MODE = 'all'; // modalidade em uso na partida (no VERSUS é a que o anfitrião escolheu)
const modePool = (m = MODE) => { const lv = (MODES.find(x => x[0] === m) || [])[1]; return lv ? SONGS.filter(s => s.lv === lv) : SONGS; };
const inMode = (id, m = MODE) => modePool(m).some(s => s.id === id);
/* ---------- filtro por versão do jogo (logos em assets/ui/versions/): vale só para as músicas; especiais não entram ---------- */
let VER = null; // versão filtrada (null = todas)
const vShow = s => inMode(s.id) && (!VER || s.v === VER);
function applyFilter() { document.querySelectorAll('#gS > *').forEach(c => (c.hidden = !vShow(SONG_BY_ID[+c.dataset.k]))); }
function drawVf() {
  $('#vf').innerHTML = '<button class="vchip vall on" data-v="">Todas</button>' + VERSIONS.map(([id, n]) => `<button class="vchip" data-v="${id}" aria-label="${n}"><img src="assets/ui/versions/${id}.png" alt="${n}" loading="lazy"></button>`).join('');
}
function refreshVf(pool = modePool()) { // desativa versões sem cartas na modalidade; mostra a contagem no tooltip
  if (VER && !pool.some(s => s.v === VER)) VER = null;
  document.querySelectorAll('#vf .vchip').forEach(b => {
    const v = b.dataset.v, n = v ? pool.filter(s => s.v === v).length : pool.length, name = v ? VERSIONS.find(x => x[0] === v)[1] : 'Todas as versões';
    b.disabled = !n; b.title = `${name} · ${n} carta${n === 1 ? '' : 's'}`; b.classList.toggle('on', (VER || '') === v);
  });
}
$('#vf').onclick = e => { const b = e.target.closest('.vchip'); if (!b || b.disabled) return; const v = b.dataset.v || null; VER = v && VER === v ? null : v; refreshVf(); applyFilter(); Snd.play('select', 0.5); $('#vf').closest('.bscroll').scrollTop = 0; };
$('#vf').addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); $('#vf').scrollLeft += e.deltaY; } }, { passive: false }); // roda do mouse rola a faixa na horizontal
function applyMode() { // filtra o catálogo do montador de deck e recalcula o Groove Radar
  const pool = modePool(); refreshVf(pool); applyFilter();
  [...pick.s].forEach(id => !inMode(id) && pick.s.delete(id));
  RAD_MAX = SK.map((_, i) => pool.map(s => s.s[i]).sort((a, b) => b - a).slice(0, DECK).reduce((a, b) => a + b, 0));
  const tag = $('#modeTag'); tag.hidden = false; tag.src = `assets/ui/diff/${MODE}.png`; tag.alt = MODE;
  tag.style.setProperty('--c', MODES.find(x => x[0] === MODE)[2]);
}
function drawDiff(sel, locked) {
  $('#dGrid').innerHTML = MODES.map(([id, lv, col]) => `<button class="dbtn${id === sel ? ' on' : ''}" role="radio" aria-checked="${id === sel}" aria-label="${lv || 'All'}" data-m="${id}" style="--c:${col}"${locked ? ' disabled' : ''}><img class="off" src="assets/ui/diff/${id}_off.png" alt=""><img class="on" src="assets/ui/diff/${id}_on.png" alt=""><small>${modePool(id).length} cartas</small></button>`).join('');
}
let diffSel = 'all';
function openDiff(next, back) { // SINGLE e anfitrião do VERSUS escolhem; o convidado só aguarda
  const guest = VS && Net.role !== 'host';
  diffSel = null; drawDiff(diffSel, guest); $('#dBack').hidden = !back; $('#dOk').hidden = guest; $('#dOk').disabled = true; $('#dWait').hidden = !guest; // nenhuma modalidade vem pré-selecionada
  $('#dNote').hidden = guest; show('diff');
  $('#dOk').onclick = () => { if (!diffSel) return; MODE = diffSel; if (VS) Net.send({ t: 'mode', m: MODE }); applyMode(); Snd.play('start'); next(); };
  $('#dBack').onclick = () => back && back();
  if (guest) netWait('mode').then(m => { const v = MODE_IDS.includes(m.m) ? m.m : 'all'; diffSel = MODE = v; drawDiff(v, true); Snd.play('select'); setTimeout(() => { if (VS) { applyMode(); next(); } }, 1300); }).catch(e => { if (e !== ABORT) throw e; });
}
$('#dGrid').onclick = e => { const b = e.target.closest('.dbtn'); if (!b || b.disabled) return; diffSel = b.dataset.m; Snd.play('select'); drawDiff(diffSel, false); $('#dOk').disabled = false; };

/* ---------- seleção de personagem (SINGLE e VERSUS): o escolhido vira o seu avatar ---------- */
function drawChar() {
  $('#cBig').src = avSrc(myAv); $('#cName').textContent = AV_NAME[myAv];
  $('#cGrid').innerHTML = AVATARS.map(a => `<button class="cav${a === myAv ? ' on' : ''}" role="radio" aria-checked="${a === myAv}" data-a="${a}" title="${AV_NAME[a]}" aria-label="${AV_NAME[a]}"><img src="${avSrc(a)}" alt=""></button>`).join('');
}
function openChar(next, back) { charNext = next; charBack = back; $('#cBack').hidden = !back; drawChar(); show('char'); }
$('#cGrid').onclick = e => { const b = e.target.closest('.cav'); if (!b) return; myAv = b.dataset.a; Snd.play('screen'); drawChar(); };
$('#cOk').onclick = () => { try { localStorage.setItem('ddr-avatar', myAv); } catch (e) {} Snd.play('start'); charNext && charNext(); };
$('#cBack').onclick = () => charBack && charBack();
$('#mVersus').onclick = () => { Snd.play('screen'); show('vsel'); };
$('#vBack').onclick = () => show('mode');
/* ---------- Opções: configuração de tela + volumes (salvos no navegador) ---------- */
const OPT = { scr: 'auto', mus: 70, sfx: 70 };
try { Object.assign(OPT, JSON.parse(localStorage.getItem('ddr-opts') || '{}')); } catch (e) {}
const saveOpt = () => { try { localStorage.setItem('ddr-opts', JSON.stringify(OPT)); } catch (e) {} };
const SCR_NAME = { wide: 'Widescreen', sq: 'Quadrada' };
// perfil de tela efetivo: automático decide pela proporção da janela (largura/altura); só afeta o PC (janelas >= 1000px)
const autoProf = () => (innerWidth / innerHeight < 1.55 ? 'sq' : 'wide');
function applyProf() {
  const p = OPT.scr === 'auto' ? autoProf() : OPT.scr; document.body.dataset.prof = p;
  const note = $('#oScrNote'); if (note) note.textContent = (innerWidth < 1000 ? 'Esta janela é pequena (tablet/celular): o jogo já usa o layout compacto automaticamente. ' : '') + `Layout em uso: ${SCR_NAME[p]} (janela ${innerWidth}×${innerHeight}, proporção ${(innerWidth / innerHeight).toFixed(2)}:1).`;
}
function applyAudio() { Snd.setMv(OPT.mus / 70); Snd.setSv(OPT.sfx / 70); }
function drawOpts() {
  document.querySelectorAll('#oScr button').forEach(b => { const on = b.dataset.v === OPT.scr; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  $('#oMus').value = OPT.mus; $('#oSfx').value = OPT.sfx; $('#oMusV').textContent = OPT.mus + '%'; $('#oSfxV').textContent = OPT.sfx + '%';
  $('#oFull').hidden = !(document.documentElement.requestFullscreen && document.fullscreenEnabled); applyProf();
}
$('#opt').onclick = () => { drawOpts(); show('opts'); applyProf(); };
$('#oBack').onclick = () => show('menu');
$('#oScr').onclick = e => { const b = e.target.closest('button'); if (!b) return; OPT.scr = b.dataset.v; saveOpt(); drawOpts(); };
$('#oMus').oninput = e => { OPT.mus = +e.target.value; $('#oMusV').textContent = OPT.mus + '%'; applyAudio(); saveOpt(); };
$('#oSfx').oninput = e => { OPT.sfx = +e.target.value; $('#oSfxV').textContent = OPT.sfx + '%'; applyAudio(); saveOpt(); };
$('#oSfx').onchange = () => Snd.play('screen'); // amostra do volume dos efeitos
$('#oFull').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) {} };
addEventListener('resize', applyProf); applyAudio(); applyProf();
$('#how').onclick = () => startTutorial(); // "Como jogar" abre o tutorial interativo (js/tutorial.js)

/* ---------- VERSUS: criar partida / inserir PIN ---------- */
const NET_ERR = { 'peer-unavailable': 'PIN não encontrado. Confira os números e peça ao amigo para manter a tela do PIN aberta.', 'no-pin': 'Não foi possível criar um PIN agora. Tente novamente.' };
const netErr = e => NET_ERR[e && e.type] || 'Não foi possível conectar ao servidor de partidas. Verifique sua internet e tente de novo.';
const pinBoxes = t => ($('#pin').innerHTML = [...t.padEnd(4, '·')].map(c => `<i>${c}</i>`).join(''));
async function createRoom() {
  Snd.play('screen'); show('vsh'); pinBoxes(''); $('#hCopy').hidden = true; $('#hStat').textContent = 'Criando a sala…'; $('#hStat').className = 'vstat';
  try {
    const pin = await Net.host(() => enterVsBuild());
    pinBoxes(pin); $('#hCopy').hidden = false; $('#hStat').textContent = 'Aguardando o adversário entrar…'; $('#hStat').className = 'vstat wait';
  } catch (e) { $('#hStat').textContent = netErr(e); $('#hStat').className = 'vstat err'; }
}
$('#vCreate').onclick = createRoom;
$('#hCancel').onclick = () => { Net.close(); show('vsel'); };
$('#hCopy').onclick = async () => { try { await navigator.clipboard.writeText($('#pin').textContent.replace(/\D/g, '')); $('#hCopy').textContent = 'PIN copiado!'; setTimeout(() => ($('#hCopy').textContent = 'Copiar PIN'), 1500); } catch (e) {} };
$('#vJoin').onclick = () => { Snd.play('screen'); show('vsj'); $('#pinIn').value = ''; $('#jGo').disabled = true; $('#jStat').textContent = 'Digite os 4 números do PIN do seu amigo.'; $('#jStat').className = 'vstat'; setTimeout(() => $('#pinIn').focus(), 50); };
$('#jBack').onclick = () => { Net.close(); show('vsel'); };
$('#pinIn').oninput = e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); $('#jGo').disabled = e.target.value.length !== 4; };
$('#pinIn').onkeydown = e => { if (e.key === 'Enter' && !$('#jGo').disabled) joinRoom(); };
async function joinRoom() {
  const pin = $('#pinIn').value; if ($('#jGo').dataset.busy) return; $('#jGo').dataset.busy = 1; $('#jGo').disabled = true; $('#jStat').textContent = 'Conectando…'; $('#jStat').className = 'vstat wait';
  try { await Net.join(pin); enterVsBuild(); }
  catch (e) { if (e && e.type === 'stale') return; Net.close(); $('#jStat').textContent = netErr(e); $('#jStat').className = 'vstat err'; $('#jGo').disabled = false; Snd.play('invalid'); } finally { delete $('#jGo').dataset.busy; }
}
$('#jGo').onclick = joinRoom;
function enterVsBuild() { // os dois jogadores conectados: vão escolher os decks
  VS = true; Net.onClose(onNetClosed); pick.s.clear(); pick.e.clear(); lockBuilder(false);
  Snd.play('start'); Snd.bgm('build'); openChar(() => openDiff(() => { show('build'); refresh(); }, null), null);
}
function lockBuilder(on) { $('#build').classList.toggle('locked', on); ['#rnd', '#clr'].forEach(i => ($(i).disabled = on)); }
function leaveVersus() { Net.onClose(null); Net.leave(); Net.close(); VS = false; }
async function onNetClosed() { // o adversário saiu / a conexão caiu
  if (!VS) return; abortGame(); playing = false; Net.onClose(null);
  await modal('<p>O adversário saiu da partida ou a conexão caiu.</p>', [['Voltar ao menu', true, 'big']]);
  Net.close(); VS = false; show('menu'); Snd.bgm('menu');
}

/* ---------- deck builder ---------- */
const pick = { s: new Set(), e: new Set() };
function tile(id, t, key) {
  const d = mkCard(id, true); d.dataset.t = t; d.dataset.k = key;
  d.onclick = () => {
    const set = pick[t], lim = t === 's' ? 12 : 5;
    if (set.has(key)) set.delete(key); else if (set.size < lim) set.add(key); else return Snd.play('invalid');
    Snd.play('select'); refresh();
  };
  zoomable(d, () => id);
  d.insertAdjacentHTML('beforeend', '<button class="lupa" aria-label="Ampliar">🔍</button>');
  d.querySelector('.lupa').onclick = e => { e.stopPropagation(); openPreview(id); };
  if (t === 'e') d.title = SPECIALS[key].n + ': ' + SPECIALS[key].d;
  return d;
}
/* ---------- Groove Radar (soma das skills das 12 músicas escolhidas) ---------- */
const RC = { x: 150, y: 124, R: 77 }, NS = 'http://www.w3.org/2000/svg';
let RAD_MAX = SK.map((_, i) => SONGS.map(s => s.s[i]).sort((a, b) => b - a).slice(0, DECK).reduce((a, b) => a + b, 0)); // deck "perfeito" = 100% do eixo
const radPt = (i, f) => { const a = (-90 + 72 * i) * Math.PI / 180; return [RC.x + RC.R * f * Math.cos(a), RC.y + RC.R * f * Math.sin(a)]; };
const radPoly = fr => fr.map((f, i) => radPt(i, Math.max(f, 0.02)).map(n => n.toFixed(1)).join(',')).join(' ');
const radLbl = [[150, 13, 62], [253, 84, 56], [240, 200, 60], [60, 200, 42], [47, 84, 70]]; // [x, y, largura] do rótulo de cada eixo (mesma ordem de RADAR_ORDER)
function svgEl(t, at, txt) { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
/* Fábrica de Groove Radar: o da montagem (rótulos completos) e os da batalha (compactos: só o valor, em círculos coloridos). */
function mkRadar(s, pfx, { fill = '#02f5b2', stroke = '#aaffe6', compact = false } = {}) {
  const ring = f => [0, 1, 2, 3, 4].map(i => radPt(i, f).join(',')).join(' '), poly = svgEl('polygon', { id: pfx + 'poly', points: radPoly([0, 0, 0, 0, 0]), fill, 'fill-opacity': 0.72, stroke, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  s.append(svgEl('defs', {}), svgEl('circle', { cx: RC.x, cy: RC.y, r: 93, fill: '#0b0b0b', stroke: '#000', 'stroke-width': 5 }), svgEl('circle', { cx: RC.x, cy: RC.y, r: 89, fill: 'none', stroke: '#6b6b6b', 'stroke-width': 2 }));
  [0.25, 0.5, 0.75].forEach(f => s.append(svgEl('polygon', { points: ring(f), fill: 'none', stroke: '#fff', 'stroke-opacity': 0.18 })));
  for (let i = 0; i < 5; i++) { const [x, y] = radPt(i, 1); s.append(svgEl('line', { x1: RC.x, y1: RC.y, x2: x, y2: y, stroke: '#fff', 'stroke-opacity': 0.55, 'stroke-dasharray': '1.5 5.5', 'stroke-width': 3 })); }
  s.append(svgEl('polygon', { points: ring(1), fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-opacity': 0.9 }), poly);
  RADAR_ORDER.forEach((k, i) => {
    const c = SK_COLOR[k];
    if (compact) { const [x, y] = radPt(i, 1.3); s.append(svgEl('circle', { cx: x, cy: y, r: 21, fill: '#111', stroke: c, 'stroke-width': 5 }), svgEl('text', { id: pfx + 'v' + k, x, y: y + 9, class: 'rval cv', 'text-anchor': 'middle' }, '0')); return; }
    const [x, y, w] = radLbl[i];
    s.append(svgEl('rect', { x: x - w / 2, y: y - 9, width: w, height: 18, rx: 9, fill: '#111', stroke: c, 'stroke-width': 2.5 }), svgEl('text', { x, y: y + 4, class: 'rn', 'text-anchor': 'middle' }, SK[k]), svgEl('text', { id: pfx + 'v' + k, x, y: y + 27, class: 'rval', 'text-anchor': 'middle' }, '0'));
  });
  let cur = [0, 0, 0, 0, 0], anim = 0;
  return { // sum = soma de cada skill (índices de SK); skulls = quantas caveiras acender
    set(sum) {
      const to = RADAR_ORDER.map(k => Math.min(1, sum[k] / RAD_MAX[k])), from = [...cur], t0 = performance.now(); cancelAnimationFrame(anim);
      SK.forEach((_, k) => k !== 5 && ($('#' + pfx + 'v' + k).textContent = sum[k]));
      const step = t => { const p = Math.min(1, (t - t0) / 350), e = 1 - (1 - p) ** 3; cur = from.map((f, i) => f + (to[i] - f) * e); poly.setAttribute('points', radPoly(cur)); if (p < 1) anim = requestAnimationFrame(step); };
      anim = requestAnimationFrame(step);
    } };
}
const skullsOn = (box, total) => { const n = Math.min(10, Math.ceil(total / TRICKS_PER_SKULL)); box.querySelectorAll('img').forEach((im, i) => im.classList.toggle('on', i < n)); };
const fillSkulls = box => { for (let i = 0; i < 10; i++) box.insertAdjacentHTML('beforeend', '<img src="assets/ui/radar/skull.png" alt="">'); };
const radB = mkRadar($('#rsvg'), 'r'); // montagem do deck
fillSkulls($('#skulls')); $('#rtog').onclick = () => { const o = $('#radar').classList.toggle('open'); $('#rtog').setAttribute('aria-expanded', o); };
const radG = { B: mkRadar($('#oRsvg'), 'o', { fill: '#ff5470', stroke: '#ffc2cc', compact: true }), P: mkRadar($('#mRsvg'), 'm', { compact: true }) }; // batalha
fillSkulls($('#oSk')); fillSkulls($('#mSk'));
function updateRadar() {
  const sum = SK.map((_, i) => [...pick.s].reduce((a, id) => a + SONG_BY_ID[id].s[i], 0));
  radB.set(sum); $('#trv').textContent = sum[5]; skullsOn($('#skulls'), sum[5]);
}
/* Radar da batalha: soma dos valores ATUAIS (com buffs/nerfs permanentes) das cartas que ainda estão vivas (baralho + ativa + 2ª do Duo). */
function updateGameRadars() {
  if (!S) return;
  for (const [k, p, t, sk] of [['B', 'o', '#oTv', '#oSk'], ['P', 'm', '#mTv', '#mSk']]) {
    const cards = [...S[k].deck, S[k].cur, S[k].extra].filter(Boolean), sum = SK.map((_, i) => cards.reduce((a, c) => a + (c.v[i] || 0), 0));
    radG[k].set(sum); $(t).textContent = sum[5]; skullsOn($(sk), sum[5]);
  }
}
/* ---------- ordem do deck (PC): reorganiza as músicas escolhidas arrastando ou com ▲ ▼ ---------- */
function moveSong(from, to) { // a ordem do Set = ordem de compra na partida
  const a = [...pick.s]; if (to < 0 || to >= a.length || from === to) return;
  a.splice(to, 0, a.splice(from, 1)[0]); pick.s = new Set(a); Snd.play('select', 0.5); refresh();
}
function drawOrd() {
  const a = [...pick.s], items = [];
  for (let i = 0; i < DECK; i++) {
    const s = SONG_BY_ID[a[i]];
    items.push(s ? `<li draggable="true" data-i="${i}" style="--c:${(MODES.find(m => m[1] === s.lv) || [])[2] || '#fff'}"><b class="on">${i + 1}</b><img src="${img(s.id)}" alt="" draggable="false"><span class="ot"><em>${s.n}</em><small>${s.lv} ${s.lvn}</small></span><span class="mv"><button data-a="up" aria-label="Subir"${i ? '' : ' disabled'}>▲</button><button data-a="dn" aria-label="Descer"${i < a.length - 1 ? '' : ' disabled'}>▼</button></span><button class="rm" data-a="rm" aria-label="Remover">✕</button></li>`
      : `<li class="empty"><b class="on">${i + 1}</b><span class="ot"><small>vazio</small></span></li>`);
  }
  $('#ordList').innerHTML = items.join('');
}
{ const L = $('#ordList'); let drag = null;
  L.onclick = e => { const b = e.target.closest('button'), li = e.target.closest('li[data-i]'); if (!b || !li) return; const i = +li.dataset.i;
    if (b.dataset.a === 'up') moveSong(i, i - 1); else if (b.dataset.a === 'dn') moveSong(i, i + 1); else if (b.dataset.a === 'rm') { pick.s.delete([...pick.s][i]); Snd.play('select', 0.5); refresh(); } };
  L.ondragstart = e => { const li = e.target.closest('li[data-i]'); if (!li) return; drag = +li.dataset.i; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(drag)); };
  L.ondragend = () => { drag = null; L.querySelectorAll('.drag,.over').forEach(x => x.classList.remove('drag', 'over')); };
  L.ondragover = e => { const li = e.target.closest('li[data-i]'); if (drag === null || !li) return; e.preventDefault(); L.querySelectorAll('.over').forEach(x => x !== li && x.classList.remove('over')); li.classList.add('over'); };
  L.ondrop = e => { const li = e.target.closest('li[data-i]'); if (drag === null || !li) return; e.preventDefault(); const from = drag; drag = null; moveSong(from, +li.dataset.i); };
}
function refresh() {
  updateRadar(); drawOrd();
  document.querySelectorAll('#build .card').forEach(c => { // numera as cartas escolhidas na ordem de escolha (= ordem de compra na partida)
    const set = pick[c.dataset.t], key = c.dataset.t === 's' ? +c.dataset.k : c.dataset.k, has = set.has(key);
    c.classList.toggle('sel', has); if (has) c.dataset.n = [...set].indexOf(key) + 1; else delete c.dataset.n; });
  $('#tS').textContent = `Músicas ${pick.s.size}/12`; $('#tE').textContent = `Especiais ${pick.e.size}/5`;
  $('#tS').classList.toggle('ok', pick.s.size === 12); $('#tE').classList.toggle('ok', pick.e.size === 5);
  const ok = pick.s.size === 12 && pick.e.size === 5; if (!$('#build').classList.contains('locked')) { $('#play').disabled = !ok; $('#play').textContent = VS ? 'Pronto ▶' : 'Jogar vs Bot ▶'; }
  $('#hint').textContent = ok ? 'Deck completo! As cartas virão na ordem numerada. Clique em "' + (VS ? 'Pronto' : 'Jogar vs Bot') + '".' : `Escolha 12 músicas e 5 especiais — a ordem em que você escolhe é a ordem em que serão compradas. ${TOUCH ? 'Toque na lupa 🔍 para ampliar uma carta.' : 'Passe o mouse sobre uma carta para ampliar.'}`;
}
drawVf(); refreshVf();
const VI = Object.fromEntries(VERSIONS.map((v, i) => [v[0], i]));
$('#gS').append(...SONGS.slice().sort((a, b) => VI[a.v] - VI[b.v] || a.n.localeCompare(b.n) || a.lvn - b.lvn).map(s => tile(s.id, 's', s.id))); // por versão, depois música, depois nível
$('#gE').append(...SPEC_KEYS.map(k => tile(SPECIALS[k].id, 'e', k)));
document.querySelectorAll('.tab').forEach(t => (t.onclick = () => {
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === t));
  $('#gS').hidden = t.dataset.t !== 's'; $('#gE').hidden = t.dataset.t !== 'e'; $('#vf').hidden = t.dataset.t !== 's';
}));
$('#clr').onclick = () => { pick.s.clear(); pick.e.clear(); refresh(); };
// Aleatório respeita o filtro de versão quando ele tem cartas suficientes
$('#rnd').onclick = () => { const pool = modePool().filter(s => !VER || s.v === VER), r = Eng.randomDeck(pool.length >= DECK ? pool : modePool()); pick.s = new Set(r.songs); pick.e = new Set(r.specs); Snd.play('select'); refresh(); };
$('#bk').onclick = () => goMenu(true);
$('#play').onclick = () => (VS ? vsReady() : startBattle());
async function vsReady() { // VERSUS: envia seu deck, espera o do adversário e a semente do embaralhamento
  Net.send({ t: 'deck', songs: [...pick.s], specs: [...pick.e], av: myAv }); lockBuilder(true); $('#play').disabled = true; $('#play').textContent = 'Aguardando adversário…';
  $('#hint').textContent = 'Deck enviado! Aguardando o adversário escolher o dele…';
  try { const opp = await netWait('deck'); await startVersus(opp); } catch (e) { if (e !== ABORT) throw e; }
}
async function startVersus(opp) {
  const okD = d => d && Array.isArray(d.songs) && d.songs.length === 12 && new Set(d.songs).size === 12 && d.songs.every(id => SONG_BY_ID[id] && inMode(id)) && Array.isArray(d.specs) && d.specs.length === 5 && new Set(d.specs).size === 5 && d.specs.every(k => SPECIALS[k]);
  if (!okD(opp)) { await modal('<p>O deck do adversário é inválido. A partida foi cancelada.</p>', [['OK', true, 'big']]); leaveVersus(); show('menu'); Snd.bgm('menu'); return; }
  vsOpp = opp; oppAv = AVATARS.includes(opp.av) ? opp.av : 'bot'; let seeds;
  if (Net.role === 'host') { seeds = { h: Math.random() * 2 ** 32 >>> 0, g: Math.random() * 2 ** 32 >>> 0 }; Net.send({ t: 'seeds', ...seeds }); }
  else seeds = await netWait('seeds');
  vsSeeds = seeds; return startBattle(false, true);
}

/* ---------- batalha ---------- */
let S, selSp = null, playing = false, botDeck = null, vsOpp = null, vsSeeds = null;
const msg = t => ($('#msg').textContent = t);
const alive = k => S[k].deck.length + (S[k].cur ? 1 : 0) + (S[k].extra ? 1 : 0);

function renderPiles() {
  updateGameRadars();
  setPile($('#oD'), S.B.deck.length); setPile($('#oG'), S.B.grave.length);
  setPile($('#mD'), S.P.deck.length); setPile($('#mG'), S.P.grave.length);
  setGauge('#oGauge', alive('B')); setGauge('#mGauge', alive('P'));
  for (const [k, e] of [['P', '#mF'], ['B', '#oF']]) $(e).textContent = S[k].mine > 0 ? '⚡ SHOCK ARROW ATIVO' : '';
  const o = $('#oSp'); o.innerHTML = '';
  S.B.specials.forEach(() => { const c = mkCard(0, false); c.classList.add('sm'); o.append(c); });
  if (!S.B.specials.length) o.innerHTML = '<i>sem especiais</i>';
}
function renderMySp(enabled) {
  const el = $('#mSp'); el.innerHTML = '';
  S.P.specials.forEach(k => {
    const c = mkCard(SPECIALS[k].id, true); c.classList.add('sm'); c.title = SPECIALS[k].n + ': ' + SPECIALS[k].d;
    c.classList.toggle('sel', selSp === k); c.classList.toggle('off', !enabled);
    zoomable(c, () => SPECIALS[k].id);
    if (TOUCH) { // toque: lupa pequena em cada especial abre a carta ampliada (o toque na carta continua selecionando)
      c.insertAdjacentHTML('beforeend', '<button class="lupa mini" aria-label="Ampliar especial">🔍</button>');
      c.querySelector('.lupa').onclick = e => { e.stopPropagation(); openPreview(SPECIALS[k].id); };
    }
    if (enabled) c.onclick = () => {
      selSp = selSp === k ? null : k; Snd.play('select'); renderMySp(true);
      $('#ok').textContent = selSp ? `Usar ${SPECIALS[k].n} ▶` : 'Sem especial ▶';
      msg(selSp ? `${SPECIALS[k].n}: ${SPECIALS[k].d}` : 'Use um especial (opcional) e confirme.');
    };
    el.append(c);
  });
  if (!S.P.specials.length) el.innerHTML = '<i>sem especiais</i>';
}
function renderSkills(sel, locked, onPick) {
  const box = $('#skills'), cur = S.P.cur, base = song(cur).s, vals = curVals('P'); box.innerHTML = '';
  SK.forEach((n, i) => {
    const b = document.createElement('button'), d = base[i] - vals[i];
    b.className = `sk s${i}` + (sel === i ? ' sel' : ''); b.dataset.snd = 'select';
    b.innerHTML = `<small>${n}</small><b>${vals[i]}</b>${d ? `<i class="${d < 0 ? 'bf' : ''}">${d < 0 ? '+' + -d : '−' + d}</i>` : ''}`;
    b.disabled = locked; box.append(b);
    if (!locked) b.onclick = () => onPick(i);
  });
}
function pickSkill() {
  return gp(r => {
    let sel = null; const ok = $('#ok'); ok.hidden = false; ok.disabled = true; ok.textContent = 'Escolha uma skill';
    const draw = () => renderSkills(sel, false, i => {
      sel = sel === i ? null : i; ok.disabled = sel === null;
      ok.textContent = sel === null ? 'Escolha uma skill' : `Confirmar ${SK[sel]} ▶`; draw(); });
    draw();
    ok.onclick = () => { ok.hidden = true; ok.disabled = false; r(sel); };
  });
}
// Fase dos especiais: seleciona/desseleciona; "Voltar" (só se você atacou) refaz a escolha da skill.
function pickSpecial(canBack, sk) {
  return gp(r => {
    selSp = null; renderMySp(true); msg(`Skill: ${SK[sk]}. Use um especial (opcional) e confirme.`);
    if (TOUCH) $('#mHud').scrollIntoView({ behavior: 'smooth', block: 'end' }); // celular baixo: traz a mão de especiais para a tela
    const ok = $('#ok'), un = $('#undo'); ok.hidden = false; ok.disabled = false; ok.textContent = 'Sem especial ▶'; un.hidden = !canBack;
    const end = v => { ok.hidden = un.hidden = true; renderMySp(false); r(v); };
    ok.onclick = () => end(selSp); un.onclick = () => end('back');
  });
}
const CT = ['marv', 'perf', 'great', 'good']; // cor do combo: Marvelous / Perfect (amarelo) / Great (verde) / Good (azul)
function showCombo(c, el = $('#combo')) {
  if (!c || c.n < 2) { el.hidden = true; return; }
  el.hidden = false; el.querySelector('.cn').innerHTML = String(c.n).split('').map(d => `<img src="assets/ui/combo/${CT[c.tier]}_${d}.png" alt="${d}">`).join('');
  el.querySelector('.cl').src = `assets/ui/combo/label_${c.tier}.png`;
  el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
}
// Painel de julgamentos e Max Combo em tempo real (canto inferior esquerdo da batalha, só PC)
const JK = ['marvelous', 'perfect', 'great', 'good', 'miss', 'ok', 'ng'];
function updateStats(quiet) {
  const vals = { ...Object.fromEntries(JK.map(k => [k, S ? S.j[k] : 0])), max: S ? S.maxCombo : 0 };
  Object.entries(vals).forEach(([k, v]) => { const el = $('#j-' + k); if (!quiet && +el.textContent !== v) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } el.textContent = v; });
}
function judge(R) {
  const { step, hold } = R.judge, el = $('#judge'); el.classList.remove('go');
  el.innerHTML = `<img src="assets/ui/judge/${step}.png" alt="">` + (hold ? `<img class="hold" src="assets/ui/judge/${hold}.png" alt="">` : '');
  void el.offsetWidth; el.classList.add('go');
}

async function round() {
  S.round++; const kp = !!S.P.cur, kb = !!(S.B.cur && S.B.cur.seen); Eng.draw(S); selSp = null; // kp/kb: carta vencedora que continua ativa e já revelada (a 2ª carta do Duo do Bot fica oculta até a revelação)
  zoom.src = VERSO; // o preview não pode manter a imagem de uma carta de rodada anterior
  if (TOUCH) window.scrollTo({ top: 0, behavior: 'smooth' });
  $('#rd').textContent = `ROUND ${S.round}`; $('#pl').innerHTML = ''; $('#calc').innerHTML = ''; $('#ok').hidden = true; $('#undo').hidden = true;
  const oC = $('#oC'), mC = $('#mC'); oC.innerHTML = mC.innerHTML = ''; oC.className = mC.className = 'slot';
  const oc = mkCard(kb ? S.B.cur.id : 0, kb), mc = mkCard(S.P.cur.id, kp); oC.append(oc); mC.append(mc);
  const myId = S.P.cur.id; oc.dataset.id = kb ? S.B.cur.id : '';
  zoomable(mC, () => (mc.classList.contains('up') ? mc.dataset.id || myId : 0)); zoomable(oC, () => +oc.dataset.id || 0);
  if (TOUCH) { mC.onclick = () => mc.classList.contains('up') && openPreview(+mc.dataset.id || myId); oC.onclick = () => +oc.dataset.id && openPreview(+oc.dataset.id); }
  renderPiles(); renderMySp(false); $('#skills').innerHTML = '';
  if (!kp || !kb) Snd.play('deal');
  await sleep(kp && kb ? 200 : 350);
  if (!kp) { mc.classList.add('up'); Snd.play('flip'); await sleep(650); }
  overlay(mc, curVals('P'), myId); if (kb) overlay(oc, curVals('B'), S.B.cur.id);

  let sk, ps = null;
  for (;;) {
    if (S.attacker === 'P') { msg('Sua vez de atacar! Escolha uma skill e confirme.'); sk = await pickSkill(); if (VS) Net.send({ t: 'skill', sk }); } // no VERSUS a skill já vai para o adversário (não dá para voltar)
    else if (sk === undefined) {
      if (VS) { msg('Aguardando o adversário escolher a skill…'); const m = await netWait('skill'); sk = Number.isInteger(m.sk) && m.sk >= 0 && m.sk < 6 ? m.sk : 0; }
      else sk = Eng.botSkill(S);
      msg(`${VS ? 'O adversário' : 'O Bot'} escolheu ${SK[sk]}.`); renderSkills(sk, true); await sleep(1100);
    }
    renderSkills(sk, true);
    if (!S.P.specials.length) break;
    ps = await pickSpecial(S.attacker === 'P' && !VS, sk);
    if (ps !== 'back') break;
  }
  let bs; // especial do rival: decidido em segredo, depois que você confirma
  if (VS) {
    Net.send({ t: 'sp', sp: ps }); msg('Aguardando o adversário confirmar…'); const m = await netWait('sp');
    bs = S.B.specials.includes(m.sp) ? m.sp : null;
  } else bs = Eng.botSpecial(S, sk);
  const R = Eng.resolve(S, sk, { P: ps, B: bs }); selSp = null; renderMySp(false);
  const pl = $('#pl');
  for (const k of 'PB') if (R.sp[k]) {
    const c = mkCard(SPECIALS[R.sp[k]].id, true); c.classList.add('pop'); c.title = nm(k); pl.append(c);
    const l = document.createElement('small'); l.textContent = nm(k); c.append(l); Snd.play(R.sp[k] === 'mine' ? 'shock' : 'special'); await sleep(550);
  }
  if (R.ids.P !== myId) { mc.classList.remove('up'); await sleep(450); mc.querySelector('.fr').src = img(R.ids.P); mc.dataset.id = R.ids.P; mc.classList.add('up'); Snd.play('flip'); await sleep(650); }
  if (oc.classList.contains('up') && +oc.dataset.id !== R.ids.B) { oc.classList.remove('up'); await sleep(450); } // Segunda Chance do Bot: a carta antiga some e a nova é virada
  oc.querySelector('.fr').src = img(R.ids.B); oc.dataset.id = R.ids.B;
  if (!oc.classList.contains('up')) { oc.classList.add('up'); Snd.play('flip'); await sleep(800); }

  overlay(mc, R.eff.P, R.ids.P, sk); overlay(oc, R.eff.B, R.ids.B, sk); // bônus/penalidades da rodada
  const cls = R.w === 'P' ? 'w' : R.w === 'B' ? 'l' : 't';
  $('#calc').innerHTML = `<div class="vs"><span>${SK[sk]}</span><b class="${R.w === 'B' ? 'lose' : 'win'}">${R.t.P}</b> × <b class="${R.w === 'P' ? 'lose' : 'win'}">${R.t.B}</b></div>` +
    `<ul>${R.notes.map(n => `<li>${n}</li>`).join('')}</ul><div class="res ${cls}">${R.w === 'P' ? 'VOCÊ VENCEU!' : R.w === 'B' ? nm('B').toUpperCase() + ' VENCEU' : 'EMPATE TÉCNICO'}${R.tb ? '<small> (desempate)</small>' : ''}</div>`;
  judge(R); showCombo(R.combo); updateStats(); Snd.play(R.w === 'P' ? 'win' : R.w === 'B' ? 'lose' : 'tie');
  const [wc, lc] = R.w === 'P' ? [mC, oC] : R.w === 'B' ? [oC, mC] : [null, null];
  if (wc) { wc.classList.add('win'); lc.classList.add(lc === oC ? 'dieUp' : 'dieDn'); } else { oC.classList.add('dieUp'); mC.classList.add('dieDn'); }
  await sleep(1000); renderPiles();
  msg(R.w ? `${R.w === 'P' ? (VS ? 'A carta do adversário vai' : 'A carta do Bot vai') : 'Sua carta vai'} para o cemitério. A vencedora continua ativa na próxima rodada.` : 'Empate técnico: as duas cartas vão para o cemitério.');
  if (!S.over) { const ok = $('#ok'); ok.hidden = false; ok.disabled = false; ok.textContent = 'Próxima rodada ▶'; await wait(ok); ok.hidden = true; }
  else await sleep(1100);
}

async function startBattle(sameBot, versus) {
  abortGame(); playing = true; Net.flush(['skill', 'sp']);
  if (versus) { // VERSUS: os dois decks seguem a ordem de escolha; cada lado embaralha com a sua semente (idêntica nas duas máquinas)
    const host = Net.role === 'host', mine = host ? vsSeeds.h : vsSeeds.g, theirs = host ? vsSeeds.g : vsSeeds.h;
    S = Eng.newGame([...pick.s], [...pick.e], vsOpp.songs, vsOpp.specs, true, { orderedB: true, rndP: mulberry(mine), rndB: mulberry(theirs), attacker: host ? 'P' : 'B' });
  } else {
    botDeck = sameBot && botDeck ? botDeck : Eng.randomDeck(modePool()); const b = botDeck;
    S = Eng.newGame([...pick.s], [...pick.e], b.songs, b.specs, true); // true: seu deck segue a ordem em que você escolheu as cartas
  }
  if (!VS) oppAv = myAv === 'bot' ? 'player' : 'bot'; // o Bot usa o robô (ou o astronauta, se você escolheu o robô)
  $('#mHud .av').src = avSrc(myAv); $('#oHud .av').src = avSrc(oppAv);
  $('#oHud .who').textContent = VS ? 'ADVERSÁRIO' : 'BOT';
  show('battle'); Snd.bgm('battle'); $('#oC').innerHTML = $('#mC').innerHTML = $('#calc').innerHTML = $('#pl').innerHTML = ''; $('#skills').innerHTML = ''; $('#rd').textContent = '';
  renderPiles(); renderMySp(false); msg(''); showCombo(null); updateStats(true);
  try {
    $('#ready').hidden = false; Snd.play('start'); await sleep(1500); $('#ready').hidden = true;
    while (!S.over) await round();
  } catch (err) { if (err === ABORT) return; throw err; }
  playing = false; results(S.over).catch(e => { if (e !== ABORT) throw e; });
}

/* ---------- resultados ---------- */
function gradeTier(r) {
  const a = alive('P'), killed = S.B.grave.length;
  if (r === 'P') { const th = [1, .92, .83, .75, .67, .58, .5, .42, .33, .25, .17]; const i = th.findIndex(x => a / DECK >= x - 1e-9); return i < 0 ? 12 : i + 1; }
  if (r === 'D') return 13;
  const f = killed / DECK; return f >= .75 ? 15 : f >= .4 ? 16 : 17;
}
function countUp(el, to, ms) {
  const t0 = performance.now(), f = t => { const p = Math.min(1, (t - t0) / ms); el.textContent = Math.round(to * p); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
async function results(r) {
  const tier = gradeTier(r), stars = tier <= 8 ? 3 : tier <= 11 ? 2 : tier <= 14 ? 1 : 0;
  const mult = GRADE_MULT(tier), base = Eng.exScore(S), fin = Math.round(base * mult), fc = r === 'P' && !S.broke; // Full Combo: vitória sem perder nenhuma carta (nenhum Miss)
  $('#banner').src = `assets/ui/banner/stage_${r === 'B' ? 'failed' : 'cleared'}.png`; $('#banner').style.opacity = r === 'D' ? .75 : 1;
  $('#gradeImg').src = `assets/ui/grades/${String(tier).padStart(2, '0')}.png`; $('#starsOn').style.setProperty('--st', stars / 3 * 100 + '%');
  $('#fc').hidden = !fc; if (fc) $('#fc').src = `assets/ui/combo/fc_${S.gw}.png`; // 0 Marvelous FC · 1 Perfect FC · 2 Great FC · 3 Full Combo
  const rows = [['Rodadas', S.round], ['Max Combo', S.maxCombo], ['Suas cartas restantes', `${alive('P')}/${DECK}`], [`Cartas d${VS ? 'o adversário' : 'o Bot'} derrotadas`, `${S.B.grave.length}/${DECK}`], ['Especiais usados', `${S.P.used.length}/5`]];
  $('#stats').innerHTML = rows.map(([a, b], i) => `<div class="row" style="animation-delay:${1.2 + i * .2}s"><span>${a}</span><b>${b}</b></div>`).join('') +
    `<div class="jlist">${['marvelous', 'perfect', 'great', 'good', 'miss', 'ok', 'ng'].map((k, i) => `<div class="jr" style="animation-delay:${2.3 + i * .12}s"><img src="assets/ui/judge/${k}.png" alt="${k}"><b>${S.j[k]}</b></div>`).join('')}</div>` +
    `<div class="ex sm" style="animation-delay:3.4s"><span>EX SCORE</span><b id="exb">0</b></div>` +
    `<div class="ex bonus" style="animation-delay:4.4s"><span>BÔNUS DA NOTA (${GRADE_LETTER(tier)})</span><b>×${String(mult).replace('.', ',')}</b></div>` +
    `<div class="ex" style="animation-delay:5.2s"><span>EX SCORE FINAL</span><b id="exv">0</b></div>`;
  $('#again').textContent = VS ? 'Revanche ▶' : 'Revanche ▶'; $('#again').disabled = false; $('#chg').hidden = VS;
  show('end'); Snd.stop(); Snd.play(r === 'P' ? 'cleared' : r === 'B' ? 'gameover' : 'draw');
  if (fc) Snd.play('fullcombo');
  await sleep(900); Snd.play('resultin'); await sleep(600); Snd.play('score'); await sleep(1900);
  Snd.play('score'); countUp($('#exb'), base, 900); await sleep(1000);
  Snd.play('select'); await sleep(800);
  Snd.play('score'); countUp($('#exv'), fin, 1200); await sleep(1800); Snd.bgm('results');
}
$('#again').onclick = () => (VS ? vsRematch() : startBattle());
async function vsRematch() { // os dois precisam aceitar; o anfitrião sorteia novas sementes
  Net.send({ t: 'rematch' }); $('#again').disabled = true; $('#again').textContent = 'Aguardando adversário…';
  try { await netWait('rematch'); let seeds;
    if (Net.role === 'host') { seeds = { h: Math.random() * 2 ** 32 >>> 0, g: Math.random() * 2 ** 32 >>> 0 }; Net.send({ t: 'seeds', ...seeds }); } else seeds = await netWait('seeds');
    vsSeeds = seeds; startBattle(false, true);
  } catch (e) { if (e !== ABORT) throw e; }
}
$('#chg').onclick = () => { abortGame(); Snd.bgm('build'); lockBuilder(false); show('build'); }; // (só no SINGLE; o personagem continua o mesmo)
$('#mn').onclick = () => goMenu(true);

/* ---------- Menu / Reiniciar ---------- */
async function goMenu(force) {
  if (!force && playing && !(await ask(VS ? 'Sair da partida? O adversário será avisado e você perde a partida.' : 'Voltar ao menu inicial? A partida atual será perdida.'))) return;
  abortGame(); tStop(); playing = false; if (VS) leaveVersus(); show('menu'); Snd.bgm('menu');
}
$('#bH').onclick = () => goMenu(!playing);
$('#bR').onclick = async () => { if (await ask('Reiniciar a partida? O progresso atual será perdido (mesmo deck, mesmos decks do Bot).')) startBattle(true); };
