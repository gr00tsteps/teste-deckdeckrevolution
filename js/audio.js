// Música: bgm_menu / bgm_build / bgm_results (tema DDR WORLD) e bgm_battle (sintetizada).
// Efeitos: assets/audio/sfx_*.mp3
const Snd = {
  m: false, s: false, cur: null, tr: {},
  vol: { menu: 0.4, build: 0.4, results: 0.4, battle: 0.3 },
  bgm(n) {
    if (this.cur && this.cur.n === n && !this.cur.paused) return;
    this.stop();
    const a = this.tr[n] || (this.tr[n] = Object.assign(new Audio(`assets/audio/bgm_${n}.mp3`), { loop: true, volume: this.vol[n] || 0.35, n }));
    a.muted = this.m; a.currentTime = 0; a.play().catch(() => {}); this.cur = a;
  },
  stop() { if (this.cur) this.cur.pause(); },
  play(n, v = 0.7) { if (this.s) return; const a = new Audio(`assets/audio/sfx_${n}.mp3`); a.volume = v; a.play().catch(() => {}); },
  toggleM() { this.m = !this.m; if (this.cur) this.cur.muted = this.m; return this.m; },
  toggleS() { return (this.s = !this.s); },
};
