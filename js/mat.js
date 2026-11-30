// DÒ MẶT (MediaPipe của Google, miễn phí, chạy ngay trên máy) — để chữ không đè mặt và zoom bám mặt.
// Mỗi clip lấy mẫu 2 khung/giây ở cỡ nhỏ 270×480 (đã cắt khung dọc giống lúc dựng) → mặt to nhất mỗi khung.
// Toạ độ trả về theo khung 1080×1920. Lỗi tải bộ dò → trả null, video vẫn dựng bình thường.
import { CanvasSink } from '../vendor/mediabunny.mjs';
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3';
const MO_HINH = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
const NHO_W = 270, NHO_H = 480, K = 1080 / NHO_W;

let _bo = null;
function boDo() {
  _bo ||= (async () => {
    const { FilesetResolver, FaceDetector } = await import(`${MP}/vision_bundle.mjs`);
    const fs = await FilesetResolver.forVisionTasks(`${MP}/wasm`);
    return FaceDetector.createFromOptions(fs, { baseOptions: { modelAssetPath: MO_HINH }, runningMode: 'IMAGE', minDetectionConfidence: 0.5 });
  })().catch(e => { _bo = null; throw e; });
  return _bo;
}

// TÁCH NGƯỜI khỏi nền (chữ nằm sau lưng người như dựng tay kiểu K18) — tải 1 lần, lỗi thì bỏ qua hiệu ứng
const MO_HINH_NGUOI = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';
let _tn = null, _tnSan = null;
export function layTachNguoi() {
  _tn ||= (async () => {
    const { FilesetResolver, ImageSegmenter } = await import(`${MP}/vision_bundle.mjs`);
    const fs = await FilesetResolver.forVisionTasks(`${MP}/wasm`);
    return ImageSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: MO_HINH_NGUOI }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false });
  })().then(x => (_tnSan = x)).catch(e => { console.warn('Không tải được bộ tách người', e); _tn = null; return null; });
  return _tn;
}
export const tachNguoiSan = () => _tnSan;
// mặt nạ người (canvas 270×480, alpha = người) của 1 khung
let _n = null, _m = null;
export function matNaNguoi(canvas) {
  if (!_tnSan) return null;
  _n ||= Object.assign(document.createElement('canvas'), { width: NHO_W, height: NHO_H }); _m ||= Object.assign(document.createElement('canvas'), { width: NHO_W, height: NHO_H });
  const nc = _n.getContext('2d', { willReadFrequently: true }); nc.drawImage(canvas, 0, 0, NHO_W, NHO_H);
  try {
    const kq = _tnSan.segment(_n), mk = kq.confidenceMasks?.[0]; if (!mk) return null;
    const f = mk.getAsFloat32Array(), id = new ImageData(mk.width, mk.height);
    for (let i = 0; i < f.length; i++) { id.data[i * 4 + 3] = Math.max(0, Math.min(255, (f[i] - 0.35) / 0.3 * 255)); }
    if (_m.width !== mk.width || _m.height !== mk.height) { _m.width = mk.width; _m.height = mk.height; }
    _m.getContext('2d').putImageData(id, 0, 0); kq.close?.(); return _m;
  } catch (e) { console.warn('tách người', e); return null; }
}
// dùng chung với lượt đọc clip (tudong.js) → mỗi clip chỉ giải mã 1 lần
export const layBoDo = () => boDo().catch(e => { console.warn('Không tải được bộ dò mặt', e); return null; });
// mặt to nhất trong 1 khung 270×480 → [x, y, w, h] theo khung 1080×1920
export function matKhung(fd, canvas) {
  let b = null, to = 0;
  try {
    for (const d of fd.detect(canvas).detections || []) {
      const bb = d.boundingBox, diem = d.categories?.[0]?.score ?? 0.5; if (!bb || diem < 0.62 || diem <= to) continue; to = diem;
      b = [(bb.originX - bb.width * 0.12) * K, (bb.originY - bb.height * 0.35) * K, bb.width * 1.24 * K, bb.height * 1.5 * K];
    }
  } catch (e) { console.warn('dò mặt', e); }
  return b;
}
// bỏ lần nhận lẻ loi (1 mẫu có mặt, 2 mẫu bên cạnh không) — thường là nhận nhầm tay/màn hình
export function locLe(out) { if (out.length >= 4) out.forEach((m, i) => { if (m.b && !out[i - 1]?.b && !out[i + 1]?.b) m.b = null; }); return out; }

// track: rãnh hình (mediabunny). Trả [{ t, b: [x, y, w, h] | null }]
export async function doMat(track, dur, buoc = 0.5) {
  let fd; try { fd = await boDo(); } catch (e) { console.warn('Không tải được bộ dò mặt', e); return null; }
  const sink = new CanvasSink(track, { width: NHO_W, height: NHO_H, fit: 'cover' }), ts = [];
  for (let t = 0; t < dur; t += buoc) ts.push(t);
  const out = []; let i = 0;
  for await (const w of sink.canvasesAtTimestamps(ts)) {
    const t = ts[i++]; let b = null;
    if (w) {
      try {
        let to = 0;
        for (const d of fd.detect(w.canvas).detections || []) {
          const bb = d.boundingBox; if (!bb || bb.width * bb.height <= to) continue;
          to = bb.width * bb.height;
          // khung BlazeFace ôm mắt–miệng: nới lên trán/tóc 35%, xuống cằm 15%, 2 bên 12%
          b = [(bb.originX - bb.width * 0.12) * K, (bb.originY - bb.height * 0.35) * K, bb.width * 1.24 * K, bb.height * 1.5 * K];
        }
      } catch (e) { console.warn('dò mặt', e); }
    }
    out.push({ t, b });
  }
  // bỏ lần nhận lẻ loi (1 khung có mặt, 2 khung bên cạnh không) — thường là nhận nhầm tay/màn hình
  if (out.length >= 4) out.forEach((m, i) => { if (m.b && !out[i - 1]?.b && !out[i + 1]?.b) m.b = null; });
  return out;
}

// mặt ở giây t của clip (nội suy giữa 2 mẫu; mất mặt > 0,8s thì coi như không có)
export function matLuc(ds, t) {
  if (!ds?.length) return null;
  let j = ds.findIndex(m => m.t > t); if (j < 0) j = ds.length; const a = ds[j - 1], b = ds[j];
  if (a?.b && b?.b && b.t - a.t <= 1.01) { const k = (t - a.t) / (b.t - a.t); return a.b.map((v, i) => v + (b.b[i] - v) * k); }
  const g = [a, b].filter(m => m?.b && Math.abs(m.t - t) <= 0.8).sort((x, y) => Math.abs(x.t - t) - Math.abs(y.t - t))[0];
  return g ? g.b : null;
}
