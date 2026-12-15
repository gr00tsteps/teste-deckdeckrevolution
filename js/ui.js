const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const show = id => { document.querySelectorAll('.scr').forEach(s => (s.hidden = s.id !== id)); zoom.hidden = id === 'menu'; document.body.className = id; };
const zoom = $('#zoom'); zoom.src = VERSO;
const nm = k => (k === 'P' ? 'Você' : 'Bot');

function mkCard(id, up) {
  const d = document.createElement('div');
  d.className = 'card' + (up ? ' up' : '');
  d.innerHTML = `<div class="in"><img class="bk" src="${VERSO}" alt=""><img class="fr" src="${id ? img(id) : VERSO}" alt=""></div>`;
  return d;
}
function zoomable(el, getId) {
  el.onmouseenter = () => { const id = getId(); if (id) zoom.src = img(id); };
  el.onmouseleave = () => (zoom.src = VERSO);
}
// Marcadores sobre os atributos da carta (posições no layout original, em %). Só aparecem onde o valor difere do impresso.
const POS = [[11, 60.5], [11, 67], [87, 61], [87, 67.2], [11, 73.5], [87, 73.8]];
function overlay(cardEl, shown, id, sk) {
  cardEl.querySelectorAll('.bd').forEach(b => b.remove());
  const printed = SONG_BY_ID[id].s;
  shown.forEach((v, i) => { const d = v - printed[i]; if (!d && i !== sk) return;
    const b = document.createElement('div'); b.className = 'bd ' + (d < 0 ? 'dn' : d > 0 ? 'up' : 'pk');
    b.style.left = POS[i][0] + '%'; b.style.top = POS[i][1] + '%';
    b.textContent = String(v).padStart(2, '0'); b.title = `${SK[i]}: impresso ${printed[i]}`; cardEl.append(b); });
}
function setPile(el, n) { el.innerHTML = n ? `<img src="${VERSO}" alt=""><b>${n}</b>` : '<i>vazio</i>'; }
const wait = btn => new Promise(r => (btn.onclick = () => { Snd.play('click'); r(); }));

/* ---------- Menu / Deck builder ---------- */
const pick = { s: new Set(), e: new Set() };
function tile(id, t, key) {
  const d = mkCard(id, true); d.dataset.t = t; d.dataset.k = key;
  d.onclick = () => {
    const set = pick[t], lim = t === 's' ? 12 : 5;
    if (set.has(key)) set.delete(key); else if (set.size < lim) set.add(key); else return Snd.play('lose');
    Snd.play('select'); refresh();
  };
  zoomable(d, () => id);
  if (t === 'e') d.title = SPECIALS[key].n + ': ' + SPECIALS[key].d;
  return d;
}
function refresh() {
  document.querySelectorAll('#build .card').forEach(c => c.classList.toggle('sel', pick[c.dataset.t].has(c.dataset.t === 's' ? +c.dataset.k : c.dataset.k)));
  $('#cS').textContent = `Músicas ${pick.s.size}/12`; $('#cE').textContent = `Especiais ${pick.e.size}/5`;
  $('#cS').classList.toggle('ok', pick.s.size === 12); $('#cE').classList.toggle('ok', pick.e.size === 5);
  $('#play').disabled = !(pick.s.size === 12 && pick.e.size === 5);
}
$('#gS').append(...SONGS.map(s => tile(s.id, 's', s.id)));
$('#gE').append(...SPEC_KEYS.map(k => tile(SPECIALS[k].id, 'e', k)));
$('#go').onclick = () => { Snd.play('click'); Snd.bgm('menu'); show('build'); refresh(); };
$('#clr').onclick = () => { pick.s.clear(); pick.e.clear(); Snd.play('click'); refresh(); };
$('#rnd').onclick = () => { const r = Eng.randomDeck(); pick.s = new Set(r.songs); pick.e = new Set(r.specs); Snd.play('select'); refresh(); };
$('#play').onclick = () => { Snd.play('click'); startBattle(); };
$('#bM').onclick = e => (e.target.style.opacity = Snd.toggleM() ? 0.4 : 1);
$('#bS').onclick = e => (e.target.style.opacity = Snd.toggleS() ? 0.4 : 1);

/* ---------- Batalha ---------- */
let S, selSp = null;
const msg = t => ($('#msg').textContent = t);

function renderPiles() {
  setPile($('#oD'), S.B.deck.length); setPile($('#oG'), S.B.grave.length);
  setPile($('#mD'), S.P.deck.length); setPile($('#mG'), S.P.grave.length);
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
    if (enabled) c.onclick = () => {
      selSp = selSp === k ? null : k; Snd.play('select'); renderMySp(true);
      $('#ok').textContent = selSp ? `USAR ${SPECIALS[k].n.toUpperCase()} ▶` : 'SEM ESPECIAL ▶';
      msg(selSp ? `${SPECIALS[k].n}: ${SPECIALS[k].d}` : 'Use um especial (opcional) e confirme.');
    };
    el.append(c);
  });
  if (!S.P.specials.length) el.innerHTML = '<i>sem especiais</i>';
}
// Valores atuais da carta ativa, já com o bônus duradouro do Shock Arrow (+1 em tudo nas músicas ⚡ enquanto ativo)
const curVals = k => { const c = S[k].cur, b = S[k].mine > 0 && SHOCK.includes(c.id) ? 1 : 0; return c.v.map(x => x + b); };
function renderSkills(sel, locked, onPick) {
  const box = $('#skills'), cur = S.P.cur, base = song(cur).s, vals = curVals('P'); box.innerHTML = '';
  SK.forEach((n, i) => {
    const b = document.createElement('button'), d = base[i] - vals[i];
    b.className = `sk s${i}` + (sel === i ? ' sel' : '');
    b.innerHTML = `<small>${n}</small><b>${vals[i]}</b>${d ? `<i class="${d < 0 ? 'bf' : ''}">${d < 0 ? '+' + -d : '−' + d}</i>` : ''}`;
    b.disabled = locked; box.append(b);
    if (!locked) b.onclick = () => onPick(i);
  });
}
function pickSkill() {
  return new Promise(r => {
    let sel = null; const ok = $('#ok'); ok.hidden = false; ok.disabled = true; ok.textContent = 'ESCOLHA UMA SKILL';
    const draw = () => renderSkills(sel, false, i => {
      sel = sel === i ? null : i; Snd.play('select'); ok.disabled = sel === null;
      ok.textContent = sel === null ? 'ESCOLHA UMA SKILL' : `CONFIRMAR ${SK[sel]} ▶`; draw(); });
    draw();
    ok.onclick = () => { Snd.play('click'); ok.hidden = true; ok.disabled = false; r(sel); };
  });
}
// Fase dos especiais: seleciona/desseleciona; "Voltar" (só se você atacou) refaz a escolha da skill.
function pickSpecial(canBack, sk) {
  return new Promise(r => {
    selSp = null; renderMySp(true); msg(`Skill: ${SK[sk]}. Use um especial (opcional) e confirme.`);
    const ok = $('#ok'), un = $('#undo'); ok.hidden = false; ok.disabled = false; ok.textContent = 'SEM ESPECIAL ▶'; un.hidden = !canBack;
    const end = v => { ok.hidden = un.hidden = true; Snd.play('click'); renderMySp(false); r(v); };
    ok.onclick = () => end(selSp); un.onclick = () => end('back');
  });
}

async function round() {
  S.round++; const kp = !!S.P.cur, kb = !!S.B.cur; Eng.draw(S); selSp = null; // kp/kb: carta vencedora que continua ativa
  $('#rd').textContent = `RODADA ${S.round}`; $('#pl').innerHTML = ''; $('#calc').innerHTML = ''; $('#ok').hidden = true; $('#undo').hidden = true;
  const oC = $('#oC'), mC = $('#mC'); oC.innerHTML = mC.innerHTML = ''; oC.className = mC.className = 'slot';
  const oc = mkCard(kb ? S.B.cur.id : 0, kb), mc = mkCard(S.P.cur.id, kp); oC.append(oc); mC.append(mc);
  const myId = S.P.cur.id; zoomable(mC, () => (mc.classList.contains('up') ? mc.dataset.id || myId : 0));
  renderPiles(); renderMySp(false); $('#skills').innerHTML = '';
  if (!kp || !kb) Snd.play('deal');
  await sleep(kp && kb ? 200 : 350);
  if (!kp) { mc.classList.add('up'); Snd.play('flip'); await sleep(650); }
  overlay(mc, curVals('P'), myId); if (kb) overlay(oc, curVals('B'), S.B.cur.id);

  let sk, ps = null;
  for (;;) {
    if (S.attacker === 'P') { msg('Sua vez de atacar! Escolha uma skill e confirme.'); sk = await pickSkill(); }
    else if (sk === undefined) { sk = Eng.botSkill(S); msg(`O Bot escolheu ${SK[sk]}.`); renderSkills(sk, true); await sleep(1100); }
    renderSkills(sk, true);
    if (!S.P.specials.length) break;
    ps = await pickSpecial(S.attacker === 'P', sk);
    if (ps !== 'back') break;
  }
  const bs = Eng.botSpecial(S, sk); // decidido em segredo, depois que você confirma
  const R = Eng.resolve(S, sk, { P: ps, B: bs }); selSp = null; renderMySp(false);
  const pl = $('#pl');
  for (const k of 'PB') if (R.sp[k]) { const c = mkCard(SPECIALS[R.sp[k]].id, true); c.classList.add('pop'); c.title = nm(k); pl.append(c); const l = document.createElement('small'); l.textContent = nm(k); c.append(l); Snd.play('special'); await sleep(450); }
  if (R.ids.P !== myId) { mc.classList.remove('up'); await sleep(450); mc.querySelector('.fr').src = img(R.ids.P); mc.dataset.id = R.ids.P; mc.classList.add('up'); Snd.play('flip'); await sleep(650); }
  oc.querySelector('.fr').src = img(R.ids.B); if (!oc.classList.contains('up')) { oc.classList.add('up'); Snd.play('flip'); await sleep(800); }

  overlay(mc, R.eff.P, R.ids.P, sk); overlay(oc, R.eff.B, R.ids.B, sk); // bônus/penalidades da rodada
  const cls = R.w === 'P' ? 'w' : R.w === 'B' ? 'l' : 't';
  $('#calc').innerHTML = `<div class="vs"><span>${SK[sk]}</span><b class="${R.w === 'B' ? 'lose' : 'win'}">${R.t.P}</b> × <b class="${R.w === 'P' ? 'lose' : 'win'}">${R.t.B}</b></div>` +
    `<ul>${R.notes.map(n => `<li>${n}</li>`).join('')}</ul><div class="res ${cls}">${R.w === 'P' ? 'VOCÊ VENCEU!' : R.w === 'B' ? 'BOT VENCEU' : 'EMPATE TÉCNICO'}${R.tb ? '<small> (desempate)</small>' : ''}</div>`;
  Snd.play(R.w === 'P' ? 'win' : R.w === 'B' ? 'lose' : 'tie');
  const [wc, lc] = R.w === 'P' ? [mC, oC] : R.w === 'B' ? [oC, mC] : [null, null];
  if (wc) { wc.classList.add('win'); lc.classList.add(lc === oC ? 'dieUp' : 'dieDn'); } else { oC.classList.add('dieUp'); mC.classList.add('dieDn'); }
  await sleep(1000); renderPiles();
  msg(R.w ? `${R.w === 'P' ? 'A carta do Bot vai' : 'Sua carta vai'} para o cemitério. A vencedora continua ativa na próxima rodada.` : 'Empate técnico: as duas cartas vão para o cemitério.');
  if (!S.over) { const ok = $('#ok'); ok.hidden = false; ok.textContent = 'PRÓXIMA RODADA ▶'; await wait(ok); ok.hidden = true; }
  else await sleep(900);
}

async function startBattle() {
  const b = Eng.randomDeck();
  S = Eng.newGame([...pick.s], [...pick.e], b.songs, b.specs);
  $('#end').hidden = true; show('battle'); Snd.bgm('battle');
  while (!S.over) await round();
  const r = S.over, e = $('#end');
  Snd.bgm('menu'); Snd.play(r === 'P' ? 'victory' : 'defeat');
  e.innerHTML = `<div class="box"><h1 class="${r}">${r === 'P' ? 'VITÓRIA!' : r === 'B' ? 'DERROTA' : 'EMPATE'}</h1>
    <p>${r === 'P' ? 'Você mandou todas as músicas do Bot ao cemitério.' : r === 'B' ? 'Todas as suas músicas foram ao cemitério.' : 'Os dois baralhos acabaram juntos.'} (${S.round} rodadas)</p>
    <button class="big" id="again">REVANCHE ▶</button><button id="chg">Trocar deck</button></div>`;
  e.hidden = false;
  $('#again').onclick = () => { Snd.play('click'); startBattle(); };
  $('#chg').onclick = () => { Snd.play('click'); e.hidden = true; show('build'); };
}
