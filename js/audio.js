const Snd = {
  m: false, s: false, cur: null, tr: {},
  bgm(n) {
    if (this.cur && this.cur.n === n) return;
    if (this.cur) this.cur.pause();
    const a = this.tr[n] || (this.tr[n] = Object.assign(new Audio(`assets/audio/bgm_${n}.mp3`), { loop: true, volume: 0.35, n }));
    a.muted = this.m; a.currentTime = 0; a.play().catch(() => {}); this.cur = a;
  },
  play(n) { if (this.s) return; const a = new Audio(`assets/audio/sfx_${n}.mp3`); a.volume = 0.7; a.play().catch(() => {}); },
  toggleM() { this.m = !this.m; if (this.cur) this.cur.muted = this.m; return this.m; },
  toggleS() { return (this.s = !this.s); },
};
