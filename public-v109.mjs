// ../work109/source/v109/common.mjs
function nowLA(d = /* @__PURE__ */ new Date()) {
  const x = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map((p) => [p.type, p.value]));
  return x.year + "-" + x.month + "-" + x.day + "T" + x.hour + ":" + x.minute;
}
var idOK = (s) => typeof s === "string" && /^[a-f0-9-]{36}$/.test(s);
var response = (body, status = 200, mime = "application/json;charset=UTF-8", extra = {}) => new Response(body, { status, headers: { "content-type": mime, "cache-control": "private, no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "cross-origin-resource-policy": "same-origin", ...extra } });
var json = (data, status = 200) => response(JSON.stringify(data), status);
var active = "state='live' AND start<=? AND (until='' OR until>=?)";
function post(row) {
  const { id, rev, state, pinned, start, until, event, payload } = row;
  return { id, rev, state, pinned, start, until, event, ...JSON.parse(payload) };
}
async function file(db, id, admin = false) {
  if (!idOK(id)) return json({}, 404);
  const t = nowLA();
  const row = await db.prepare("SELECT mime,data FROM media WHERE id=?" + (admin ? "" : " AND post IN (SELECT id FROM posts WHERE id=media.post AND " + active + ")")).bind(id, ...admin ? [] : [t, t]).first();
  if (!row) return json({}, 404);
  return response(new Uint8Array(row.data), 200, row.mime, { "content-disposition": row.mime === "application/pdf" ? 'attachment; filename="Wat-Khmer-Trigoda.pdf"' : "inline", "content-security-policy": "default-src 'none'; sandbox" });
}

// ../work109/source/v109/public.mjs
// V142. Kho Tam Tạng trên R2. Số tập lấy từ tên tệp, nên thứ tự hay thư mục trong R2 không quan trọng.
const PDFSIZE142 = [48712078,41252592,39171151,61351989,46363300,56613103,41461641,42114576,47048069,47879574,55262241,54528599,52567934,32385623,33202867,48995758,48614160,42624570,44587986,59917526,32167598,50933001,55355324,65046463,37889220,54077354,30737879,46251630,34225734,29718918,37635636,31538528,39169476,27365393,57723642,47635263,33765118,42254977,39132924,27228399,59303118,40530241,33346653,31317523,30069800,38103822,16573152,45913563,28860328,50644499,42891744,45374492,20982093,16464000,24661985,31402292,29605522,24259284,35043793,31079636,26712152,24087967,28062246,41158029,37476632,51394315,43964311,44446486,44671686,53828516,47830544,13695947,27908083,33597794,44345168,28769499,35768271,37206672,36219522,32411410,40098132,40288580,44769154,33228850,49352245,30517113,50208267,31584719,36685707,26865648,24817134,44879416,36780805,37352321,47830623,29907351,46649965,38679032,35368478,45214551,34364725,31263970,32933381,31135494,34385051,32252884,34413537,26592587,39402618,34695079];
let index142 = null, when142 = 0;
function vol142(key, size) {
  const m = /^(.*)\.(pdf|mp3|m4a)$/i.exec(key.split("/").pop().normalize("NFC").trim());
  if (!m) return null;
  const kind = m[2].toLowerCase() === "pdf" ? "pdf" : "mp3";
  const name = m[1].replace(/[\u17e0-\u17e9]/g, (c) => c.charCodeAt(0) - 0x17e0).replace(/\s*\(\d{1,2}\)\s*$/, "").replace(/v2[-_ ]/i, "");
  const nums = (name.match(/\d+/g) || []).map(Number).filter((n) => n >= 1 && n <= 110);
  let n = nums.length ? nums[nums.length - 1] : 0;
  if (!n && kind === "pdf") n = PDFSIZE142.indexOf(size) + 1;
  return { kind, n };
}
async function list142(env, fresh) {
  if (index142 && !fresh && Date.now() - when142 < (Object.keys(index142.pdf).length + Object.keys(index142.mp3).length === 220 ? 6e5 : 6e4)) return index142;
  const out = { pdf: {}, mp3: {}, lost: [], twice: [], same: [] }, seen = {};
  let cursor, page = 0;
  do {
    const r = await env.KINH.list({ limit: 1000, cursor });
    for (const o of r.objects) {
      if (o.key.endsWith("/")) continue;
      const v = vol142(o.key, o.size);
      if (!v || !v.n || !o.size) { out.lost.push(o.key); continue; }
      const old = out[v.kind][v.n];
      if (old) out.twice.push(v.kind + " " + v.n);
      // Trùng tập thì ưu tiên đúng dung lượng gốc, rồi tới tệp lớn hơn.
      const good = (x) => v.kind === "pdf" && x.size === PDFSIZE142[v.n - 1] ? 1 : 0;
      if (!old || good(o) > good(old) || good(o) === good(old) && o.size > old.size) out[v.kind][v.n] = { key: o.key, size: o.size };
    }
    for (const o of r.objects) { const v = o.size && o.etag && vol142(o.key, o.size); if (v && v.n) { const k = o.etag + o.size; if (seen[k] && seen[k] !== v.kind + " " + v.n) out.same.push(seen[k] + " = " + v.kind + " " + v.n); else seen[k] = v.kind + " " + v.n; } }
    cursor = r.truncated ? r.cursor : void 0;
  } while (cursor && ++page < 10);
  index142 = out; when142 = Date.now();
  return out;
}
async function kinh142(req, env, p) {
  if (req.method !== "GET" && req.method !== "HEAD") return json({}, 405);
  if (!env.KINH) return p === "/api109/kinh" ? json({ pdf: [], mp3: [] }) : response("Chưa nối kho R2 (KINH).", 503, "text/plain;charset=UTF-8");
  try {
    if (p === "/api109/kinh") { const x = await list142(env); return json({ pdf: Object.keys(x.pdf).map(Number), mp3: Object.keys(x.mp3).map(Number) }); }
    if (p === "/api109/kinh/kiem-tra") {
      if (Date.now() - when142 < 3e4 && index142) ; else await list142(env, true);
      const x = index142, all = Array.from({ length: 110 }, (_, i) => i + 1), miss = (k) => all.filter((n) => !x[k][n]).join(", ") || "không thiếu", bad = all.filter((n) => x.pdf[n] && x.pdf[n].size !== PDFSIZE142[n - 1]);
      return response(["KIỂM TRA KHO TAM TẠNG", "", "PDF: " + Object.keys(x.pdf).length + " / 110", "Thiếu PDF: " + miss("pdf"), "PDF khác dung lượng gốc: " + (bad.join(", ") || "không có"), "", "MP3: " + Object.keys(x.mp3).length + " / 110", "Thiếu MP3: " + miss("mp3"), "MP3 nhỏ bất thường (dưới 5 MB): " + (all.filter((n) => x.mp3[n] && x.mp3[n].size < 5e6).join(", ") || "không có"), "", "Hai tập chung một tệp: " + (x.same.join(", ") || "không có"), "Trùng tập: " + ([...new Set(x.twice)].join(", ") || "không có"), "Không đọc được số tập: " + (x.lost.length ? x.lost.length + " tệp\n" + x.lost.slice(0, 60).join("\n") : "không có")].join("\n"), 200, "text/plain;charset=UTF-8");
    }
    if (p === "/api109/kinh/kiem-tra/ky") {
      const x = await list142(env), bad = []; let good = 0;
      const todo = Array.from({ length: 110 }, (_, i) => i + 1).filter((n) => x.mp3[n]);
      for (let i = 0; i < todo.length; i += 6) await Promise.all(todo.slice(i, i + 6).map(async (n) => {
        const o = await env.KINH.get(x.mp3[n].key, { range: { offset: 0, length: 16 } }), b = o ? new Uint8Array(await o.arrayBuffer()) : [];
        const id3 = b[0] === 73 && b[1] === 68 && b[2] === 51, frame = b[0] === 255 && (b[1] & 224) === 224, m4 = b[4] === 102 && b[5] === 116 && b[6] === 121 && b[7] === 112;
        id3 || frame || m4 ? good++ : bad.push(n);
      }));
      return response(["KIỂM TRA ĐẦU TỆP MP3", "", "Đúng là tệp âm thanh: " + good + " / 110", "Không phải tệp âm thanh: " + (bad.sort((a, b) => a - b).join(", ") || "không có"), "", "Dung lượng (MB):", ...todo.map((n) => "Tập " + n + ": " + (x.mp3[n].size / 1e6).toFixed(1))].join("\n"), 200, "text/plain;charset=UTF-8");
    }
    const m = /^\/api109\/kinh\/(pdf|mp3)\/(\d{1,3})$/.exec(p), o = m && (await list142(env))[m[1]][+m[2]];
    if (!o) return json({}, 404);
    const head = { "accept-ranges": "bytes", "cache-control": "public, max-age=86400", "content-disposition": 'inline; filename="Tam-Tang-' + m[2].padStart(3, "0") + "." + o.key.split(".").pop().toLowerCase() + '"' };
    const mime = m[1] === "pdf" ? "application/pdf" : /m4a$/i.test(o.key) ? "audio/mp4" : "audio/mpeg";
    const ask = req.headers.get("range"), r = ask && /^bytes=(\d*)-(\d*)$/.exec(ask.trim());
    let range, status = 200, length = o.size;
    if (r && (r[1] || r[2])) {
      const from = r[1] ? +r[1] : Math.max(0, o.size - +r[2]), to = r[1] && r[2] ? Math.min(+r[2], o.size - 1) : o.size - 1;
      if (from > to || from >= o.size) return response(null, 416, mime, { ...head, "content-range": "bytes */" + o.size });
      range = { offset: from, length: to - from + 1 }; status = 206; length = range.length;
      head["content-range"] = "bytes " + from + "-" + to + "/" + o.size;
    }
    head["content-length"] = String(length);
    if (req.method === "HEAD") return response(null, status, mime, head);
    const body = await env.KINH.get(o.key, range ? { range } : void 0);
    if (!body) { index142 = null; return json({}, 404); }
    head.etag = body.httpEtag;
    return response(body.body, status, mime, head);
  } catch {
    return json({}, 503);
  }
}

var public_default = { async fetch(req, env) {
  const u = new URL(req.url), p = u.pathname;
  if (!p.startsWith("/api109/")) return env.ASSETS.fetch(req);
  if (p === "/api109/kinh" || p.startsWith("/api109/kinh/")) return kinh142(req, env, p);
  if (p === "/api109/listen" && req.method==="POST") {
    if (!env.DB || req.headers.get("origin")!==u.origin || req.headers.get("x-temple")!=="139") return json({},403);
    const label=req.headers.get("x-track")||"";
    if(!/^(?:v(?:[1-9]|[1-9][0-9]|10[0-9]|110)|c(?:[1-9]|[12][0-9])|d(?:[1-9]|[1-9][0-9]|[1-3][0-9]{2}|4[0-1][0-9]|42[0-3]))$/.test(label)) return json({},400);
    try {
      await env.DB.prepare("INSERT INTO totals(day,kind,label,views) VALUES(?,'play',?,1) ON CONFLICT(day,kind,label) DO UPDATE SET views=views+1").bind(nowLA().slice(0,10),label).run();
      return json({});
    } catch {return json({},503)}
  }
  if (p === "/api109/open" && req.method === "POST") {
    if (!env.DB || req.headers.get("origin") !== u.origin || req.headers.get("x-temple") !== "109") return json({}, 403);
    try {
      const cc = req.cf?.country, country = /^[A-Z]{2}$/.test(cc || "") ? cc : "XX";
      const src = req.headers.get("x-channel"), channel = ["facebook", "google", "telegram", "zalo", "youtube", "qr", "app", "other"].includes(src) ? src : "unknown";
      const day = nowLA().slice(0, 10);
      const add = (kind, key) => env.DB.prepare("INSERT INTO totals(day,kind,label,views) VALUES(?,?,?,1) ON CONFLICT(day,kind,label) DO UPDATE SET views=views+1").bind(day, kind, key);
      await env.DB.batch([env.DB.prepare("INSERT INTO daily(day,views) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET views=views+1").bind(day), add("country", country), add("channel", channel)]);
      return json({});
    } catch {
      return json({}, 503);
    }
  }
  if (req.method !== "GET") return json({}, 405);
  if (!env.DB) return json({}, 503);
  try {
    if (p.startsWith("/api109/file/")) return await file(env.DB, p.slice(13));
    // V141. Phần chùa tự chỉnh. Chưa có bảng thì trả về rỗng, app dùng bản gốc.
    if (p === "/api109/site") {
      const { results } = await env.DB.prepare("SELECT key,value FROM site").all().catch((e) => { if (/no such table/i.test(String(e?.message) + String(e?.cause?.message))) return { results: [] }; throw e; });
      const site = {};
      for (const r of results) try { site[r.key] = JSON.parse(r.value); } catch {}
      return json({ site });
    }
    if (p.startsWith("/api109/site-photo/")) {
      const id = p.slice(19);
      if (!idOK(id)) return json({}, 404);
      const row = await env.DB.prepare("SELECT data FROM site_media WHERE id=?").bind(id).first();
      return row ? response(new Uint8Array(row.data), 200, "image/jpeg", { "cache-control": "public, max-age=31536000, immutable", "content-security-policy": "default-src 'none'; sandbox" }) : json({}, 404);
    }
    if (p != "/api109/posts") return json({}, 404);
    const events = u.searchParams.get("events") === "1", offset = Math.max(0, Math.min(1e5, parseInt(u.searchParams.get("offset")) || 0));
    const t = nowLA(), size = events ? 20 : 6;
    const q = "SELECT id,rev,state,pinned,start,until,event,payload FROM posts WHERE " + active + (events ? " AND event>=? ORDER BY event,id" : " ORDER BY pinned DESC,start DESC,id") + " LIMIT ? OFFSET ?";
    const { results } = await env.DB.prepare(q).bind(t, t, ...events ? [t.slice(0, 10)] : [], size + 1, offset).all();
    return json({ items: results.slice(0, size).map(post), more: results.length > size, now: t });
  } catch {
    return json({}, 503);
  }
} };
export {
  public_default as default
};
