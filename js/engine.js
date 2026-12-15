// Motor de regras (sem DOM). P = jogador, B = bot.
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const other = k => (k === 'P' ? 'B' : 'P');
const song = c => SONGS[c.id - 1];
const mkSide = (songs, specs) => ({ deck: shuffle(songs.map(id => ({ id, v: [...SONGS[id - 1].s] }))), grave: [], specials: [...specs], used: [], cur: null, extra: null });

const Eng = {
  newGame(pS, pE, bS, bE) { return { P: mkSide(pS, pE), B: mkSide(bS, bE), attacker: 'P', round: 0, ties: 0, over: null }; },
  randomDeck() { return { songs: shuffle(SONGS.map(s => s.id)).slice(0, 12), specs: shuffle([...SPEC_KEYS]).slice(0, 5) }; },
  draw(S) { for (const k of 'PB') if (!S[k].cur) S[k].cur = S[k].deck.shift(); }, // só compra quem não tem carta ativa
  botSkill(S) {
    const v = S.B.cur.v, mx = Math.max(...v);
    const pool = Math.random() < 0.15 ? v.map((x, i) => i).filter(i => v[i] > 0) : v.map((x, i) => i).filter(i => v[i] === mx);
    return pool[Math.random() * pool.length | 0] ?? 0;
  },
  botSpecial(S, sk) {
    const s = S.B; if (!s.specials.length || Math.random() > 0.45) return null;
    const v = s.cur.v[sk], lv = song(s.cur).lv, low = lv === 'Beginner' || lv === 'Basic';
    const ok = s.specials.filter(x => ({ surv: v === 0, roul: v <= 1, duo: v <= 4, slow: sk === 1, speed: sk === 2, mine: SHOCK.includes(s.cur.id), nerf: low && sk < 3, rev: v <= 2 })[x]);
    return ok.length ? ok[Math.random() * ok.length | 0] : null;
  },
  // Resolve uma rodada. sp = { P: chaveEspecial|null, B: chaveEspecial|null }
  resolve(S, sk, sp) {
    const R = { sk, sp, notes: [], ids: {} }, nm = k => (k === 'P' ? 'Você' : 'Bot');
    for (const k of 'PB') if (sp[k]) { const s = S[k]; s.specials.splice(s.specials.indexOf(sp[k]), 1); s.used.push(sp[k]); R.notes.push(`${nm(k)} usou ${SPECIALS[sp[k]].n}`); }
    for (const k of 'PB') if (sp[k] === 'roul') { const s = S[k]; s.deck.push(s.cur); shuffle(s.deck); s.cur = s.deck.shift(); }
    for (const k of 'PB') if (sp[k] === 'duo') { S[k].extra = S[k].deck.shift() || null; if (!S[k].extra) R.notes.push(`${nm(k)}: deck sem cartas para o Duo`); }
    const V = {}, E = {}, cnt = x => (sp.P === x) + (sp.B === x);
    for (const k of 'PB') { R.ids[k] = S[k].cur.id; R.ids[k + 'x'] = S[k].extra && S[k].extra.id; V[k] = [...S[k].cur.v]; E[k] = S[k].extra ? [...S[k].extra.v] : null; }
    if (cnt('nerf')) { R.notes.push('Nerfando: STREAM, VOLTAGE e CHAOS cortados pela metade (exceto Beginner/Basic)');
      const f = (arr, c) => { const lv = song(c).lv; if (lv !== 'Beginner' && lv !== 'Basic') for (let i = 0; i < 3; i++) arr[i] = Math.floor(arr[i] / 2); };
      for (const k of 'PB') { f(V[k], S[k].cur); if (E[k]) f(E[k], S[k].extra); } }
    if (cnt('rev') === 1) { [V.P, V.B] = [V.B, V.P]; R.notes.push('Revés: skills trocadas entre as cartas'); }
    for (const k of 'PB') { const o = other(k);
      if (sp[k] === 'slow') V[o][1] = Math.max(0, V[o][1] - 3);
      if (sp[k] === 'speed') V[o][2] = Math.max(0, V[o][2] - 3);
      if (sp[k] === 'mine' && V[o][3] === 0) { const mx = Math.max(...V[o]); const i = V[o][sk] === mx ? sk : V[o].indexOf(mx); V[o][i] = Math.max(0, V[o][i] - 2); R.notes.push(`Campo Minado: ${nm(o)} perde 2 em ${SK[i]}`); } }
    for (const k of 'PB') {
      if (sp[k] === 'mine' && SHOCK.includes(S[k].cur.id)) { V[k] = V[k].map(x => x + 1); R.notes.push(`${nm(k)}: Shock Arrows +1 em tudo`); }
      if (sp[k] === 'surv' && V[k][sk] === 0) { V[k][sk] += 2; R.notes.push(`${nm(k)}: Sobrevida +2`); }
      if (sp[k] === 'duo' && E[k]) { V[k][sk] += E[k][sk]; R.notes.push(`${nm(k)}: Duo soma +${E[k][sk]}`); } }
    R.t = { P: V.P[sk], B: V.B[sk] };
    R.eff = { P: [...V.P], B: [...V.B] }; // valores efetivos da rodada (para exibir nas cartas)
    R.w = R.t.P > R.t.B ? 'P' : R.t.B > R.t.P ? 'B' : null;
    if (!R.w) { // desempate: Level > Max Combo > BPM (maior vence)
      const a = song(S.P.cur), b = song(S.B.cur);
      for (const [f, n] of [['lvn', 'Level'], ['cb', 'Max Combo'], ['bpm', 'BPM']]) if (a[f] !== b[f]) {
        R.w = a[f] > b[f] ? 'P' : 'B'; R.tb = `${n} (${a[f]} × ${b[f]})`; R.notes.push(`Empate em ${SK[sk]}: desempate por ${R.tb}`); break; } }
    // aplica resultado: a vencedora continua ativa; a perdedora vai ao cemitério
    for (const k of 'PB') if (S[k].extra) S[k].extra.v[sk] = 0;
    if (R.w) { const w = R.w, l = other(w);
      S[l].grave.push(S[l].cur); S[l].cur = null;
      S[w].cur.v[sk] = Math.max(0, S[w].cur.v[sk] - R.t[l]);
      S.attacker = w; S.ties = 0;
    } else { for (const k of 'PB') { S[k].grave.push(S[k].cur); S[k].cur = null; } R.notes.push('Empate técnico: as duas cartas vão ao cemitério'); }
    for (const k of 'PB') { const x = S[k].extra; S[k].extra = null; // 2ª carta do Duo: vira a ativa se a principal caiu; senão volta ao topo do deck
      if (x) { if (!S[k].cur) S[k].cur = x; else S[k].deck.unshift(x); } }
    const dead = k => !S[k].cur && !S[k].deck.length;
    if (dead('P') || dead('B')) S.over = dead('P') && dead('B') ? 'D' : dead('P') ? 'B' : 'P';
    return R;
  },
};
