// Tạo giọng đọc Azure cho App Chùa.
// Đọc danh sách câu trong temple.zip (voice-texts.json), tạo file MP3 còn thiếu vào thư mục audio/.
// Khóa Azure lấy từ biến môi trường AZURE_SPEECH_KEY và AZURE_SPEECH_REGION (GitHub Secrets).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const KEY = (process.env.AZURE_SPEECH_KEY || '').trim();
const REGION = (process.env.AZURE_SPEECH_REGION || 'southeastasia').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
const check=process.argv.includes('--check');
if (!check && !KEY) { console.error('Chưa có AZURE_SPEECH_KEY trong GitHub Secrets.'); process.exit(1); }

const VOICE = {
  km: { lang: 'km-KH', name: 'km-KH-SreymomNeural', rate: '-8%' },
  vi: { lang: 'vi-VN', name: 'vi-VN-HoaiMyNeural', rate: '0%' },
  en: { lang: 'en-US', name: 'en-US-AvaNeural', rate: '0%' },
};

// Cùng công thức với voiceAudioUrl() trong index.html.
function fileName(text, code) {
  let h = 2166136261, h2 = 5381;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    h2 = (Math.imul(h2, 33) + text.charCodeAt(i)) >>> 0;
  }
  return code.toLowerCase().slice(0, 2) + '-' + h.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0') + '.mp3';
}
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// segs: câu có nhiều thứ tiếng thì mỗi đoạn một giọng, ví dụ địa chỉ tiếng Anh trong câu tiếng Việt.
async function tts(text, v, segs) {
  const part = (x, w) => `<voice name='${w.name}'><prosody rate='${w.rate}'>${esc(x)}</prosody></voice>`;
  const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${v.lang}'>${segs ? segs.map(([c, x]) => part(x, VOICE[c] || v)).join('') : part(text, v)}</speak>`;
  for (let tryNo = 1; tryNo <= 6; tryNo++) {
    let r;
    try { r = await fetch(`https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'wat-trigoda-voice',
      },
      body: ssml,
      signal: AbortSignal.timeout(60000),
    });
    // File quá nhỏ là file hỏng: thử lại, không lưu.
    if (r.ok) { const b = Buffer.from(await r.arrayBuffer()); if (b.length > 500) return b; }
    } catch { r = { status: 0 }; } // rớt mạng hoặc chờ quá lâu: thử lại
    if (r.status === 401 || r.status === 403) throw new Error('Khóa Azure sai hoặc sai vùng (' + r.status + ').');
    await sleep(r.status === 429 ? 15000 * tryNo : 2000 * tryNo); // gói Free: khoảng 20 lần mỗi phút
  }
  throw new Error('Azure không trả lời: ' + text.slice(0, 40));
}

const list = JSON.parse(execFileSync('unzip', ['-p', 'temple.zip', 'voice-texts.json'], { maxBuffer: 64 << 20 }).toString('utf8'));
// Danh sách rỗng hoặc quá ngắn là temple.zip bị lỗi: dừng ngay, không xóa giọng đang có.
if (!Array.isArray(list) || list.length < 1000) { console.error('Danh sách câu trong temple.zip không đúng (' + (list && list.length) + ' câu). Dừng lại, giữ nguyên giọng cũ.'); process.exit(1); }
fs.mkdirSync('audio', { recursive: true });
const want = new Set();
const budget=Number(process.env.MAX_CHARS||30000);
if(!Number.isSafeInteger(budget)||budget<1)throw Error('MAX_CHARS must be a positive integer');
let used=0,skipped=0,need=0;
const counts={vi:0,km:0,en:0};
const valid=f=>fs.existsSync(f)&&fs.statSync(f).size>500;
// 3 nguyên âm độc lập tiếng Khmer đứng lẻ mà giọng Azure km-KH-SreymomNeural không phát âm được: bỏ qua để không báo lỗi cả lượt chạy.
const SKIP_KM = new Set(['ឭ', 'ឮ', 'ឩ', 'ឳ']);
let made = 0, failed = 0, streak = 0;
const T0 = Date.now(), LIMIT = Number(process.env.MAX_MS) || 5 * 3600e3; // dừng trước giới hạn 6 giờ của GitHub để kịp lưu
for (const { t, c, s } of list) {
  const v = VOICE[c]; if (!Object.hasOwn(counts,c)||typeof t!=='string'||!t.trim()||(s&&(!Array.isArray(s)||!s.every(([code,x])=>Object.hasOwn(counts,code)&&typeof x==='string'))))throw Error('Invalid voice record');
  counts[c]++;
  if (c === 'km' && SKIP_KM.has(t.trim())) continue;
  const f = 'audio/' + fileName(t, c);
  if(want.has(f))continue;
  want.add(f);
  if(valid(f))continue;
  const chars=s?s.reduce((sum,x)=>sum+x[1].length,0):t.length;
  need+=chars;
  if(check||used+chars>budget||Date.now()-T0>LIMIT||streak>=3){skipped++;continue}
  try { fs.writeFileSync(f+".tmp", await tts(t, v, s));fs.renameSync(f+".tmp",f); used+=chars; made++; streak = 0; if (made % 50 === 0) console.log('Đã tạo', made); }
  catch (e) { failed++; streak++; console.error(e.message); if (/Khóa Azure/.test(e.message)) streak=3; }
  await sleep(3100); // giữ dưới 20 lần mỗi phút (gói Free)
}
const files=[...want].filter(valid).map(f=>f.slice(6)).sort();
console.log({counts,total:want.size,files:files.length,made,failed,skipped,used,need});
if(!check){
 fs.writeFileSync('audio/index.json.tmp',JSON.stringify({files}));
 fs.renameSync('audio/index.json.tmp','audio/index.json');
 if(failed)process.exitCode=1;
}
