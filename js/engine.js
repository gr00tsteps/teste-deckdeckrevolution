// Motor de regras (sem DOM). P = jogador, B = bot.
const shuffle = (a, rnd = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Gerador pseudoaleatório com semente (modo VERSUS: os dois lados embaralham de forma idêntica nas duas máquinas)
const mulberry = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const other = k => (k === 'P' ? 'B' : 'P');
const song = c => SONG_BY_ID[c.id];
const mkSide = (songs, specs, ordered, rnd) => ({ rnd, deck: ((d) => (ordered ? d : shuffle(d, rnd)))(songs.map(id => ({ id, v: [...SONG_BY_ID[id].s] }))), mine: 0, grave: [], specials: [...specs], used: [], cur: null, extra: null });

const Eng = {
  newGame(pS, pE, bS, bE, orderedP, o = {}) { return { P: mkSide(pS, pE, orderedP, o.rndP), B: mkSide(bS, bE, o.orderedB, o.rndB), attacker: o.attacker || 'P', round: 0, ties: 0, over: null, combo: 0, maxCombo: 0, cw: 0, gw: 0, broke: false, j: { marvelous: 0, perfect: 0, great: 0, good: 0, miss: 0, ok: 0, ng: 0 } }; },
  exScore(S) { return Object.entries(S.j).reduce((a, [k, n]) => a + n * EXPTS[k], 0); },
  randomDeck(pool = SONGS) { return { songs: shuffle(pool.map(s => s.id)).slice(0, 12), specs: shuffle([...SPEC_KEYS]).slice(0, 5) }; },
  draw(S) { for (const k of 'PB') if (!S[k].cur) S[k].cur = S[k].deck.shift(); }, // só compra quem não tem carta ativa
  botSkill(S) {
    const v = S.B.cur.v, mx = Math.max(...v);
    const pool = Math.random() < 0.15 ? v.map((x, i) => i).filter(i => v[i] > 0) : v.map((x, i) => i).filter(i => v[i] === mx);
    return pool[Math.random() * pool.length | 0] ?? 0;
  },
  botSpecial(S, sk) {
    const s = S.B; if (!s.specials.length || Math.random() > 0.45) return null;
    const v = s.cur.v[sk], lv = song(s.cur).lv, low = lv === 'Beginner' || lv === 'Basic';
    const ok = s.specials.filter(x => ({ surv: v === 0, roul: v <= 1, duo: v <= 4, slow: sk === 1, speed: sk === 2, mine: s.mine <= 0, thaw: sk === 4, nojump: sk === 3, worm: sk === 5, nerf: low && sk < 3, rev: v <= 2 })[x]);
    return ok.length ? ok[Math.random() * ok.length | 0] : null;
  },
  // Resolve uma rodada. sp = { P: chaveEspecial|null, B: chaveEspecial|null }
  resolve(S, sk, sp) {
    const R = { sk, sp, notes: [], ids: {} }, nm = k => (k === 'P' ? 'Você' : (typeof VS !== 'undefined' && VS ? 'Adversário' : 'Bot'));
    for (const k of 'PB') if (sp[k]) { const s = S[k]; s.specials.splice(s.specials.indexOf(sp[k]), 1); s.used.push(sp[k]); R.notes.push(`${nm(k)} usou ${SPECIALS[sp[k]].n}`); }
    for (const k of 'PB') if (sp[k] === 'mine') { S[k].mine = MINE_DURATION; R.notes.push(`${nm(k)}: Shock Arrow ativo ${MINE_DURATION === Infinity ? 'até o fim da partida' : 'por ' + MINE_DURATION + ' rodadas'}`); }
    for (const k of 'PB') if (sp[k] === 'roul') { const s = S[k]; s.cur.seen = false; s.deck.push(s.cur); shuffle(s.deck, s.rnd); s.cur = s.deck.shift(); }
    for (const k of 'PB') if (sp[k] === 'duo') { S[k].extra = S[k].deck.shift() || null; if (!S[k].extra) R.notes.push(`${nm(k)}: deck sem cartas para o Duo`); }
    const V = {}, E = {}, cnt = x => (sp.P === x) + (sp.B === x);
    for (const k of 'PB') { R.ids[k] = S[k].cur.id; R.ids[k + 'x'] = S[k].extra && S[k].extra.id; V[k] = [...S[k].cur.v]; E[k] = S[k].extra ? [...S[k].extra.v] : null; }
    if (cnt('nerf')) { R.notes.push('Nerfando: STREAM, VOLTAGE e CHAOS cortados pela metade (exceto Beginner/Basic)');
      const f = (arr, c) => { const lv = song(c).lv; if (lv !== 'Beginner' && lv !== 'Basic') for (let i = 0; i < 3; i++) arr[i] = Math.floor(arr[i] / 2); };
      for (const k of 'PB') { f(V[k], S[k].cur); if (E[k]) f(E[k], S[k].extra); } }
    if (cnt('rev') === 1) { [V.P, V.B] = [V.B, V.P]; R.notes.push('Revés: skills trocadas entre as cartas'); }
    for (const k of 'PB') { const o = other(k), cut = (i) => (V[o][i] = Math.max(0, V[o][i] - 3));
      if (sp[k] === 'slow') cut(1); if (sp[k] === 'speed') cut(2); if (sp[k] === 'nojump') cut(3); if (sp[k] === 'thaw') cut(4); }
    for (const k of 'PB') { const o = other(k); // Shock Arrow (duradouro): penaliza AIR = 0 do rival em toda rodada
      if (S[k].mine > 0 && V[o][3] === 0) { const mx = Math.max(...V[o]); const i = V[o][sk] === mx ? sk : V[o].indexOf(mx); V[o][i] = Math.max(0, V[o][i] - 2); R.notes.push(`Shock Arrow (${nm(k)}): ${nm(o)} perde 2 em ${SK[i]}`); } }
    for (const k of 'PB') {
      if (S[k].mine > 0 && SHOCK.includes(S[k].cur.id)) { V[k] = V[k].map(x => x + 1); R.notes.push(`Shock Arrow (${nm(k)}): música ⚡ +1 em tudo`); }
      if (sp[k] === 'worm') { V[k][5] += 3; R.notes.push(`${nm(k)}: Earthworm +3 em TRICKS`); }
      if (sp[k] === 'surv' && V[k][sk] === 0) { V[k][sk] += 2; R.notes.push(`${nm(k)}: Sobrevida +2`); }
      if (sp[k] === 'duo' && E[k]) { V[k][sk] += E[k][sk]; R.notes.push(`${nm(k)}: Duo soma +${E[k][sk]}`); } }
    R.t = { P: V.P[sk], B: V.B[sk] };
    R.eff = { P: [...V.P], B: [...V.B] }; // valores efetivos da rodada (para exibir nas cartas)
    R.w = R.t.P > R.t.B ? 'P' : R.t.B > R.t.P ? 'B' : null;
    if (!R.w) { // desempate: Level > Max Combo > BPM (maior vence)
      const a = song(S.P.cur), b = song(S.B.cur);
      for (const [f, n] of [['lvn', 'Level'], ['cb', 'Max Combo'], ['bpm', 'BPM']]) if (a[f] !== b[f]) {
        R.w = a[f] > b[f] ? 'P' : 'B'; R.tb = `${n} (${a[f]} × ${b[f]})`; R.notes.push(`Empate em ${SK[sk]}: desempate por ${R.tb}`); break; } }
    // Sobrevida (Zero), permanente: toda skill zerada da carta ativa ganha +2 (antes dos demais efeitos permanentes)
    for (const k of 'PB') if (sp[k] === 'surv') { const c = S[k].cur; let n = 0; c.v.forEach((x, i) => { if (x === 0) { c.v[i] = 2; n++; } });
      R.notes.push(`Sobrevida: ${n} skill(s) zerada(s) ganham +2 permanente (${nm(k)})`); }
    // efeitos permanentes dos especiais (Boost, Brakes, Jump Off, Freeze Off, Waves): gravados na carta ativa, antes do dano da rodada
    for (const k of 'PB') { const x = PERM[sp[k]]; if (!x) continue; const c = x[1] > 0 ? S[k].cur : S[other(k)].cur;
      c.v[x[0]] = Math.max(0, c.v[x[0]] + x[1]); R.notes.push(`${SPECIALS[sp[k]].n}: ${SK[x[0]]} ${x[1] > 0 ? '+' : '−'}${Math.abs(x[1])} permanente (${x[1] > 0 ? nm(k) : nm(other(k))})`); }
    // aplica resultado: a vencedora continua ativa; a perdedora vai ao cemitério
    for (const k of 'PB') if (S[k].extra) S[k].extra.v[sk] = 0;
    if (R.w) { const w = R.w, l = other(w);
      S[l].grave.push(S[l].cur); S[l].cur = null;
      S[w].cur.v[sk] = Math.max(0, S[w].cur.v[sk] - R.t[l]);
      S[w].cur.seen = true; // a vencedora foi revelada nesta rodada e continua ativa
      S.attacker = w; S.ties = 0;
    } else { for (const k of 'PB') { S[k].grave.push(S[k].cur); S[k].cur = null; } R.notes.push('Empate técnico: as duas cartas vão ao cemitério'); }
    for (const k of 'PB') { const x = S[k].extra; S[k].extra = null; // 2ª carta do Duo: vira a ativa se a principal caiu; senão volta ao topo do deck
      if (x) { if (!S[k].cur) { S[k].cur = x; x.seen = false; /* nunca foi revelada */ } else S[k].deck.unshift(x); } }
    for (const k of 'PB') if (S[k].mine > 0) S[k].mine--;
    const dead = k => !S[k].cur && !S[k].deck.length;
    if (dead('P') || dead('B')) S.over = dead('P') && dead('B') ? 'D' : dead('P') ? 'B' : 'P';
    // julgamento da rodada (do ponto de vista do jogador): vitória por margem >=5 Marvelous, 2-4 Perfect, 1 Great, desempate Good; derrota/empate técnico Miss.
    // Em rodadas de FREEZE (hold) há ainda O.K. (venceu) ou N.G. (perdeu/empate técnico).
    const d = Math.abs(R.t.P - R.t.B);
    R.judge = { step: R.w !== 'P' ? 'miss' : R.tb ? 'good' : d >= 5 ? 'marvelous' : d >= 2 ? 'perfect' : 'great', hold: sk === 4 ? (R.w === 'P' ? 'ok' : 'ng') : null };
    S.j[R.judge.step]++; if (R.judge.hold) S.j[R.judge.hold]++;
    // combo (estilo DDR): sobe a cada rodada vencida (Marvelous..Good) e quebra no Miss. Cor = pior julgamento da sequência atual (0 marv, 1 perf, 2 great, 3 good)
    const rk = { marvelous: 0, perfect: 1, great: 2, good: 3 }[R.judge.step];
    if (rk === undefined) { S.combo = 0; S.cw = 0; S.broke = true; }
    else { S.combo++; S.cw = Math.max(S.cw, rk); S.gw = Math.max(S.gw, rk); S.maxCombo = Math.max(S.maxCombo, S.combo); }
    R.combo = { n: S.combo, tier: S.cw };
    return R;
  },
};
