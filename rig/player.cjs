// A stand-in player that only uses what a person has: look, walk, one button. Reaction time and aim error are set below.
exports.make = (r, { react = 0.22, err = 0.05, turn = 7 } = {}) => {
  const { g, probe } = r; g.input(0, 0, -9); g.input(0, 0, 1.35 - 0.25); let pitch = -0.25, foe = -1, wait = 0, side = 1, t = 0, e = 0;
  const EYE = [1.62, 2.66, 2.72, 2.52, 3.5, 3.72], FAR = [3.3, 10, 9.6, 14.4, 12, 3.5];
  return dt => {
    t += dt; const s = probe(), me = s.subarray(8, 16), men = i => s.subarray(8 + i * 8, 16 + i * 8); if (!me[0] || s[0] !== 1) return s; const k = me[1];
    wait -= dt; if (wait <= 0 || foe < 0 || !men(foe)[0]) { wait = 0.4 + Math.random() * 0.4; e = (Math.random() - 0.5) * 2 * err; if (Math.random() < 0.3) side = -side; let b = 1e9; for (let i = 1; i < 12; i++) { const m = men(i); if (!m[0] || m[7] > 0.2) continue; const d = Math.hypot(m[2] - me[2], m[3] - me[3]) - (m[1] === 5 ? 6 : 0) + (i === foe ? -2 : 0); if (d < b) { b = d; foe = i; } } }
    if (foe < 0) return s; const f = men(foe), dx = f[2] - me[2], dz = f[3] - me[3], d = Math.hypot(dx, dz); const T = a => a - 2 * Math.PI * Math.floor(a / (2 * Math.PI) + 0.5);
    let want = Math.atan2(dx, -dz), q = Math.PI / 4, line = k === 2 ? Math.floor(want / (2 * q)) * 2 * q + q : k === 3 ? Math.round(want / (2 * q)) * 2 * q : k === 4 ? Math.round(want / q) * q : want;
    const off = Math.abs(T(want - line)) * d, wp = Math.max(-1.2, k === 1 ? -Math.atan2(EYE[1], Math.max(d, 2.5)) : -Math.atan2(EYE[k] - 1.2, Math.max(d, 1.5)));
    const dy = Math.max(-turn * dt, Math.min(turn * dt, T(want + e - me[4]))), dp = Math.max(-turn * dt, Math.min(turn * dt, wp - pitch)); pitch += dp; g.input(0, dy, -dp);
    const near = k === 0 || k === 5 ? 1 : k === 1 ? 5.5 : 6; let fx = d > near + 1 ? 1 : d < near - 1 ? -0.6 : 0, sx = side * 0.6; if (k >= 2 && k <= 4) sx = Math.sign(T(want - line)) * -1 * (off > 0.6 ? 1 : 0.1); g.input(1, sx, fx);
    const ok = Math.abs(T(want + e - me[4])) < 0.2 && (k < 2 || k === 5 ? d < FAR[k] : off < 1.1 && d < FAR[k]); if (ok && Math.random() < dt / react) { g.input(2, 1, 0); g.input(2, 0, 0); }
    return s;
  };
};
