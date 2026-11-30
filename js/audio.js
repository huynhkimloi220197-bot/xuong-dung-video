// Âm thanh: đọc file, cắt tại khoảng lặng thật (đo sóng âm), nén khoảng lặng dài, cân âm lượng, trộn nhạc + tiếng động.
import { CHUAN } from './config.js';
export const SR = 48000;
const KH = 0.02; // 20ms / khung đo

let _ac = null;
const ac = () => (_ac ||= new AudioContext({ sampleRate: SR }));

// đọc âm thanh từ file (mp3, wav, m4a, hoặc tiếng trong video mp4/mov) → mono Float32 48k
export async function docAm(file) {
  const buf = await file.arrayBuffer();
  const ab = await ac().decodeAudioData(buf.slice(0));
  const n = ab.length, out = new Float32Array(n);
  for (let c = 0; c < ab.numberOfChannels; c++) { const d = ab.getChannelData(c); for (let i = 0; i < n; i++) out[i] += d[i] / ab.numberOfChannels; }
  return out;
}

export function dbKhung(x) {
  const m = Math.floor(KH * SR), n = Math.floor(x.length / m), e = new Float32Array(n);
  for (let k = 0; k < n; k++) { let s = 0; for (let i = k * m; i < (k + 1) * m; i++) s += x[i] * x[i]; e[k] = 10 * Math.log10(s / m + 1e-18); }
  return e;
}
const phanVi = (e, p) => { const s = Array.from(e).sort((a, b) => a - b); return s[Math.floor(p * (s.length - 1))]; };

// Tìm các đoạn GIỮ (giây, trên file gốc): cắt đầu/cuối tại im lặng thật (không cụt chữ),
// khoảng lặng giữa câu > nen_lang_toi_da thì rút còn nen_lang_con. tu,den = vùng xét (giây).
export function timGiu(x, { tu = 0, den = null, nenGiua = true, langToiDa = CHUAN.am.nen_lang_toi_da, langCon = CHUAN.am.nen_lang_con } = {}) {
  const e = dbKhung(x), k0 = Math.floor(tu / KH), k1 = Math.min(e.length, den == null ? e.length : Math.floor(den / KH));
  if (k1 - k0 < 3) return [];
  const nguong = phanVi(e, 0.1) + CHUAN.am.lang_db, co = i => e[i] > nguong;
  let dau = k0; while (dau < k1 && !co(dau)) dau++; let cuoi = k1 - 1; while (cuoi > dau && !co(cuoi)) cuoi--;
  if (dau >= k1) return [];
  dau = Math.max(k0, dau - 4); cuoi = Math.min(k1 - 1, cuoi + 4);          // đệm 80ms: đuôi chữ tắt dần không bị cụt
  const seg = []; let i = dau;   // các cụm có tiếng (cho phép hở 1 khung)
  while (i <= cuoi) { while (i <= cuoi && !co(i)) i++; if (i > cuoi) break; const a = i; while (i <= cuoi && (co(i) || (i + 1 <= cuoi && co(i + 1)))) i++; seg.push([a, i]); }
  const out = [];
  seg.forEach(([a, b], j) => {
    if (j === 0) { out.push([dau, b]); return; }
    const hở = a - out.at(-1)[1];
    if (nenGiua && hở * KH > langToiDa) { const g = Math.round(langCon / KH / 2); out.at(-1)[1] += g; out.push([a - g, b]); }
    else out.at(-1)[1] = b;
  });
  out.at(-1)[1] = cuoi + 1;
  return out.map(([p, q]) => [p * KH, q * KH]);
}
// ghép các đoạn giữ thành 1 mảng mẫu (mềm mép 12ms) + hàm đổi giờ gốc → giờ mới
export function ghep(x, giu) {
  const parts = giu.map(([a, b]) => x.subarray(Math.floor(a * SR), Math.floor(b * SR)));
  const n = parts.reduce((s, p) => s + p.length, 0), y = new Float32Array(n); let o = 0; const f = Math.floor(0.012 * SR);
  for (const p of parts) { y.set(p, o); for (let k = 0; k < f && k < p.length; k++) { y[o + k] *= k / f; y[o + p.length - 1 - k] *= k / f; } o += p.length; }
  return { x: y, doi: t => { let acc = 0; for (const [a, b] of giu) { if (t < a) return acc; if (t <= b) return acc + t - a; acc += b - a; } return acc; } };
}
// tương thích bản cũ
export function catLang(x, o = {}) {
  const giu = timGiu(x, o); if (!giu.length) return { x: x.slice(0, 1), doan: [] };
  const g = ghep(x, giu); let t = 0; const doan = giu.map(([a, b]) => { const r = [t, t + b - a]; t += b - a; return r; });
  return { x: g.x, doan, giu, doi: g.doi };
}

// cân giọng về −20 dBFS (đo trên phần có tiếng)
export function canGiong(x) {
  const e = dbKhung(x), ng = phanVi(e, 0.4); let s = 0, n = 0;
  e.forEach(v => { if (v > ng) { s += 10 ** (v / 10); n++; } });
  const rms = Math.sqrt(s / Math.max(1, n)), g = 10 ** (CHUAN.am.giong_dbfs / 20) / (rms + 1e-9);
  return x.map(v => v * g);
}

// trộn: tracks = [{x, t, gain}] → AudioBuffer stereo
export function tronAm(tong, tracks, nhac = null) {
  const N = Math.ceil(tong * SR), L = new Float32Array(N);
  for (const tr of tracks) { const s = Math.floor(tr.t * SR), g = tr.gain ?? 1; for (let i = 0; i < tr.x.length && s + i < N; i++) if (s + i >= 0) L[s + i] += tr.x[i] * g; }
  if (nhac) {
    const g = 10 ** ((CHUAN.am.giong_dbfs + CHUAN.am.nhac_db) / 20) / (rmsTB(nhac) + 1e-9), vao = SR * 1, ra = SR * 2.5;
    // NHẠC NÉ GIỌNG: dưới giọng nhạc nhỏ (−20 dB so với giọng), chỗ không nói nhạc to lên +10 dB; xuống nhanh 0,12s, lên chậm 0,5s, giữ 0,35s qua chỗ ngừng ngắn
    const F = Math.floor(0.05 * SR), nf = Math.ceil(N / F) + 3, V = new Float64Array(nf), gf = new Float32Array(nf), LEN = 10 ** (10 / 20);
    let coGiong = false;
    for (const tr of tracks) if (tr.giong) { coGiong = true; const s0 = Math.floor(tr.t * SR), gg = tr.gain ?? 1; for (let i = 0; i < tr.x.length; i += 4) { const j = s0 + i; if (j >= 0 && j < N) V[(j / F) | 0] += (tr.x[i] * gg) ** 2; } }
    let giu = 0, cur = coGiong ? 1 : LEN; const xuong = 1 - Math.exp(-1 / (0.12 * 20)), len = 1 - Math.exp(-1 / (0.5 * 20));
    for (let f = 0; f < nf; f++) {
      if (coGiong && 10 * Math.log10(V[f] / (F / 4) + 1e-12) > -45) giu = 7; else if (giu > 0) giu--;
      const dich = giu > 0 ? 1 : LEN; cur += (dich - cur) * (dich < cur ? xuong : len); gf[f] = cur;
    }
    for (let i = 0; i < N; i++) {
      const p = i / F + 2, f0 = Math.min(nf - 2, Math.floor(p)), u = p - Math.floor(p);   // nhìn trước 0,1s: nhạc kịp nhỏ khi giọng vào
      let k = g * (gf[f0] * (1 - u) + gf[f0 + 1] * u); if (i < vao) k *= i / vao; if (i > N - ra) k *= (N - i) / ra; L[i] += nhac[i % nhac.length] * k;
    }
  }
  let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(L[i]));
  const lim = 0.89; if (pk > lim) for (let i = 0; i < N; i++) L[i] *= lim / pk;   // chặn đỉnh
  const ab = new AudioBuffer({ length: N, numberOfChannels: 2, sampleRate: SR });
  ab.copyToChannel(L, 0); ab.copyToChannel(L, 1); return ab;
}
function rmsTB(x) { let s = 0; const step = 7; let n = 0; for (let i = 0; i < x.length; i += step) { s += x[i] * x[i]; n++; } return Math.sqrt(s / n); }

const _sfx = {};
export async function sfx(ten) {
  if (!_sfx[ten]) { const r = await fetch(`sfx/${ten}.mp3`); const ab = await ac().decodeAudioData(await r.arrayBuffer()); _sfx[ten] = ab.getChannelData(0).slice(); }
  return _sfx[ten];
}
export const db = d => 10 ** (d / 20);

// NHỊP NHẠC: tìm BPM + pha phách đầu (nhạc được trộn từ giây 0 nên phách nhạc = phách video)
export function timNhip(x) {
  const hop = 512, n = Math.min(Math.floor(x.length / hop) - 1, Math.floor(60 * SR / hop)); if (n < 200) return null;
  const e = new Float32Array(n); let truoc = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * hop; j < i * hop + 1024 && j < x.length; j++) s += x[j] * x[j]; const l = Math.log(1e-6 + s); e[i] = Math.max(0, l - truoc); truoc = l; }
  const fps = SR / hop; let tot = 0, P = 0;
  for (let bpm = 70; bpm <= 180; bpm += 0.5) {
    const lag = fps * 60 / bpm, li = Math.floor(lag), f = lag - li; let s = 0;
    for (let i = 0; i + li + 1 < n; i++) s += e[i] * (e[i + li] * (1 - f) + e[i + li + 1] * f);
    s *= Math.exp(-0.5 * (Math.log2(bpm / 120) / 0.9) ** 2);           // ưu tiên nhịp quanh 120
    if (s > tot) { tot = s; P = lag; }
  }
  let pha = 0, best = -1;
  for (let ph = 0; ph < P; ph++) { let s = 0; for (let k = ph; k < n; k += P) s += e[Math.round(k)] || 0; if (s > best) { best = s; pha = ph; } }
  return { nhip: P / fps, pha: pha / fps, bpm: Math.round(60 * fps / P) };
}

// ===================== 0.8: XỬ LÝ GIỌNG · CHUẨN ÂM LƯỢNG TIKTOK · NHẠC TỰ TẠO =====================
const oac = (n, kenh = 1) => new OfflineAudioContext(kenh, n, SR);
const thanhBuf = (ctx, x) => { const b = ctx.createBuffer(1, x.length, SR); b.copyToChannel(x, 0); return b; };

// giọng: lọc ù (dưới 85Hz) + nhấn nhẹ dải rõ chữ (3kHz) + nén nhẹ cho đều tiếng — chạy 1 lần lúc đọc clip
export async function xuLyGiong(x) {
  if (!x?.length) return x;
  const c = oac(x.length), src = c.createBufferSource(); src.buffer = thanhBuf(c, x);
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 85; hp.Q.value = 0.7;
  const ro = c.createBiquadFilter(); ro.type = 'peaking'; ro.frequency.value = 3000; ro.Q.value = 0.9; ro.gain.value = 2;
  const nen = c.createDynamicsCompressor(); nen.threshold.value = -26; nen.knee.value = 10; nen.ratio.value = 2.5; nen.attack.value = 0.006; nen.release.value = 0.18;
  src.connect(hp).connect(ro).connect(nen).connect(c.destination); src.start();
  return (await c.startRendering()).getChannelData(0).slice();
}

// đo độ to theo chuẩn LUFS (lọc K + cổng −70 / −10 LU) rồi đưa cả video về −14 LUFS như TikTok/YouTube; đỉnh ≤ −1 dBFS
export async function chuanLufs(ab, dich = -14) {
  const n = ab.length, x = ab.getChannelData(0), c = oac(n), src = c.createBufferSource(); src.buffer = thanhBuf(c, x);
  const ke = c.createBiquadFilter(); ke.type = 'highshelf'; ke.frequency.value = 1500; ke.gain.value = 4;
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38; hp.Q.value = 0.5;
  src.connect(ke).connect(hp).connect(c.destination); src.start();
  const k = (await c.startRendering()).getChannelData(0), W = Math.floor(0.4 * SR), H = Math.floor(0.1 * SR), kh = [];
  for (let i = 0; i + W <= n; i += H) { let s = 0; for (let j = i; j < i + W; j += 2) s += k[j] * k[j]; kh.push(s / (W / 2)); }
  const lu = m => -0.691 + 10 * Math.log10(m + 1e-12);
  let g1 = kh.filter(m => lu(m) > -70); if (!g1.length) return ab;
  const tb1 = g1.reduce((s, m) => s + m, 0) / g1.length, g2 = g1.filter(m => lu(m) > lu(tb1) - 10);
  const L = lu(g2.reduce((s, m) => s + m, 0) / Math.max(1, g2.length));
  let tang = 10 ** ((dich - L) / 20), dinh = 0; for (let i = 0; i < n; i++) dinh = Math.max(dinh, Math.abs(x[i]));
  const out = new AudioBuffer({ length: n, numberOfChannels: ab.numberOfChannels, sampleRate: SR });
  for (let ch = 0; ch < ab.numberOfChannels; ch++) {
    const a = ab.getChannelData(ch), y = new Float32Array(n);
    for (let i = 0; i < n; i++) { const v = a[i] * tang; y[i] = Math.abs(v) <= 0.75 ? v : Math.sign(v) * (0.75 + 0.14 * Math.tanh((Math.abs(v) - 0.75) / 0.14)); }   // giới hạn mềm, đỉnh ≈ −1 dBFS
    out.copyToChannel(y, ch);
  }
  return out;
}

// NHẠC TỰ TẠO (không bản quyền): hợp âm C–Am–F–G, pad êm + (tuỳ kiểu) trống nhẹ. kieu: 'nhe' | 'soi'
export async function taoNhac(giay, kieu = 'nhe') {
  const bpm = kieu === 'soi' ? 112 : 92, b = 60 / bpm, n = Math.ceil((giay + 1) * SR), c = oac(n), tong = c.createGain(); tong.gain.value = 0.9; tong.connect(c.destination);
  const HOP = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]];   // C · Am · F · G
  const loc = c.createBiquadFilter(); loc.type = 'lowpass'; loc.frequency.value = kieu === 'soi' ? 2200 : 1400; loc.connect(tong);
  const nhip = 4 * b;   // mỗi hợp âm 1 ô nhịp
  for (let t = 0, i = 0; t < giay + 1; t += nhip, i++) {
    for (const f of HOP[i % 4]) for (const lech of [-4, 4]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = lech;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 0.6); g.gain.setValueAtTime(0.045, t + nhip - 0.4); g.gain.linearRampToValueAtTime(0, t + nhip + 0.3);
      o.connect(g).connect(loc); o.start(t); o.stop(t + nhip + 0.35);
    }
    const bass = c.createOscillator(), gb = c.createGain(); bass.type = 'sine'; bass.frequency.value = HOP[i % 4][0] / 2;
    gb.gain.setValueAtTime(0, t); gb.gain.linearRampToValueAtTime(0.09, t + 0.05); gb.gain.exponentialRampToValueAtTime(0.02, t + nhip); bass.connect(gb).connect(tong); bass.start(t); bass.stop(t + nhip);
  }
  const on = c.createBuffer(1, Math.floor(0.2 * SR), SR), d = on.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const hat = (t, to) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = on; f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(to, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); s.connect(f).connect(g).connect(tong); s.start(t); s.stop(t + 0.06); };
  const kick = t => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.14); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g).connect(tong); o.start(t); o.stop(t + 0.2); };
  const snare = t => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = on; f.type = 'bandpass'; f.frequency.value = 1800; g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); s.connect(f).connect(g).connect(tong); s.start(t); s.stop(t + 0.13); };
  for (let t = 0, k = 0; t < giay + 1; t += b / 2, k++) {
    hat(t, k % 2 ? 0.025 : 0.04);
    if (kieu === 'soi') { if (k % 8 === 0 || k % 8 === 4) kick(t); if (k % 8 === 2 || k % 8 === 6) snare(t); }
    else if (k % 8 === 0) kick(t);
  }
  const x = (await c.startRendering()).getChannelData(0).slice();
  return { x, nhip: { nhip: b, pha: 0, bpm } };
}
