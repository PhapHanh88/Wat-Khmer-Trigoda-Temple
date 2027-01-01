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
var public_default = { async fetch(req, env) {
  const u = new URL(req.url), p = u.pathname;
  if (!p.startsWith("/api109/")) return env.ASSETS.fetch(req);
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
