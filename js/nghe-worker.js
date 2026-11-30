// Chạy bộ nghe PhoWhisper (VinAI, luyện riêng tiếng Việt) ở luồng riêng để trang không đơ.
// Nhận { cua: [{ x: Float32Array 16k }], model } → trả chữ của từng cửa sổ (PhoWhisper không cho mốc thời gian,
// mốc do nghe.js tự tính theo chỗ có tiếng).
const TF = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
let asr = null, dangMo = null;

async function mo(model) {
  if (asr?.model === model) return asr.p;
  const { pipeline, env } = await import(TF);
  env.allowLocalModels = false;                       // lấy từ Hugging Face, trình duyệt tự lưu lại cho lần sau
  const tien = p => { if (p.status === 'progress' && p.total > 3e6) postMessage({ loai: 'tien', chu: `Tải bộ nghe tiếng Việt ${Math.round(p.progress)}% (chỉ lần đầu)` }); };
  const p = await pipeline('automatic-speech-recognition', model, { device: 'wasm', dtype: 'q8', progress_callback: tien });
  asr = { model, p }; return p;
}

// xếp hàng: mỗi lần nghe 1 file (nghe song song trên cùng bộ nghe làm chậm cả hai)
let hang = Promise.resolve();
onmessage = ({ data }) => { hang = hang.then(() => xuLy(data)); };
async function xuLy(data) {
  const { id, cua, model } = data;
  try {
    dangMo ||= mo(model); const p = await dangMo; dangMo = null;
    const ra = [];
    for (let i = 0; i < cua.length; i++) {
      postMessage({ loai: 'tien', chu: cua.length > 1 ? `Đang nghe lời nói ${i + 1}/${cua.length}…` : 'Đang nghe lời nói…' });
      const r = await p(cua[i].x, { language: 'vietnamese', task: 'transcribe' });
      ra.push((r.text || '').trim());
    }
    postMessage({ loai: 'xong', id, chunks: ra });
  } catch (e) { dangMo = null; postMessage({ loai: 'loi', id, chu: e.message || String(e) }); }
}
