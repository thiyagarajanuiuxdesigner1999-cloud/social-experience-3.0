// Social Experience 3.0 server: JSON API + static pages. Node built-ins only; "pg" loads when DATABASE_URL is set.
// Every visitor gets a private sandbox (a copy of the demo world), so nobody sees anyone else's posts.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { createStore } = require('./store');
const L = require('./logic');

const store = createStore();
const PUBLIC = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' };
const SANDBOX_MAX_AGE = 14 * 24 * 3600e3;
const RESEED_AFTER = 20 * 3600e3; // stories last 24 h, so the demo world refreshes after a day

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const bad = (m) => { throw new HttpError(400, m); };

// ---- small per-IP limit on new sandboxes ----
const created = new Map();
function allowCreate(ip) {
  const now = Date.now(); const list = (created.get(ip) || []).filter((t) => now - t < 3600e3);
  if (list.length >= 30) return false; list.push(now); created.set(ip, list); return true;
}

// ---- serialise work per sandbox so two quick taps can't overwrite each other ----
const locks = new Map();
function withSandbox(id, fn) {
  const prev = locks.get(id) || Promise.resolve();
  const next = prev.then(async () => {
    let s = await store.get(id);
    if (!s) throw new HttpError(404, 'Demo expired. Reload to start a fresh one.');
    if (Date.now() - Date.parse(s.createdAt) > RESEED_AFTER) { const t = s.theme; s = L.seedState(); s.theme = t; }
    const out = await fn(s);
    await store.put(id, s);
    return out;
  });
  locks.set(id, next.catch(() => {}));
  return next;
}

// ---- shaping ----
const person = (pid) => L.PERSON[pid];
function storyOut(st) { return { id: st.id, owner: st.owner, media: st.media, caption: st.caption, postedAt: st.postedAt }; }

function home(s, as) {
  const act = L.active(s);
  const mine = act.filter((x) => x.owner === as).sort((a, b) => a.postedAt.localeCompare(b.postedAt));
  const ins = mine.length ? L.insights(s, as, mine.map((x) => x.id)) : null;
  const others = L.PEOPLE.filter((p) => p.id !== as).map((p) => {
    const st = act.filter((x) => x.owner === p.id).sort((a, b) => a.postedAt.localeCompare(b.postedAt));
    if (!st.length) return null;
    const seen = st.every((x) => s.views.some((v) => v.storyId === x.id && v.viewer === as));
    return { person: p, stories: st.map(storyOut), latest: st[st.length - 1].postedAt, seen, frequencyOn: !!s.settings[p.id]?.frequency };
  }).filter(Boolean).sort((a, b) => (a.seen - b.seen) || b.latest.localeCompare(a.latest));
  return {
    as: person(as), theme: s.theme, people: L.PEOPLE, settings: s.settings[as],
    mine: mine.map((st) => ({ ...storyOut(st), viewers: new Set(s.views.filter((v) => v.storyId === st.id && v.viewer !== as).map((v) => v.viewer)).size })),
    mineSummary: ins && { unique: ins.unique, total: ins.total ?? null },
    others,
  };
}

function ownStory(s, as, storyId) {
  if (storyId === 'all') { const ids = L.active(s).filter((x) => x.owner === as).map((x) => x.id); return { ids, story: null }; }
  const st = s.stories.find((x) => x.id === storyId);
  if (!st) throw new HttpError(404, 'This story has expired.');
  if (st.owner !== as) throw new HttpError(403, 'Only the person who posted a story can see its insights.');
  return { ids: [st.id], story: storyOut(st) };
}

// ---- routes ----
const routes = [];
const route = (method, pattern, fn) => routes.push({ method, re: new RegExp(`^${pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`), fn });

route('GET', '/api/health', async () => ({ ok: true }));
route('POST', '/api/sandbox', async ({ req }) => {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (!allowCreate(ip)) throw new HttpError(429, 'Too many new demos from this network. Try again later.');
  const sid = crypto.randomBytes(16).toString('hex');
  await store.put(sid, L.seedState());
  return { sandbox: sid };
});
route('GET', '/api/home', ({ sb }) => withSandbox(sb, (s) => home(s, s.actingAs)));
route('POST', '/api/act', ({ sb, body }) => withSandbox(sb, (s) => {
  if (!L.PERSON[body.as]) bad('Unknown person');
  s.actingAs = body.as; return home(s, s.actingAs);
}));
route('POST', '/api/theme', ({ sb, body }) => withSandbox(sb, (s) => {
  if (!L.THEMES.includes(body.theme)) bad('Unknown theme');
  s.theme = body.theme; return { theme: s.theme };
}));
route('POST', '/api/reset', ({ sb }) => withSandbox(sb, (s) => {
  const t = s.theme; Object.keys(s).forEach((k) => delete s[k]); Object.assign(s, L.seedState(), { theme: t }); return { ok: true };
}));
route('POST', '/api/stories', ({ sb, body }) => withSandbox(sb, (s) => {
  const as = s.actingAs; let media;
  if (body.photo) { if (!L.PHOTOS.includes(body.photo)) bad('Pick one of the photos'); media = { photo: body.photo }; }
  else {
    const text = String(body.text || '').trim().slice(0, 140);
    if (!text) bad('Write something for your text status');
    media = { text, color: L.COLORS.includes(body.color) ? body.color : L.COLORS[0] };
  }
  const st = { id: L.id(), owner: as, media, caption: String(body.caption || '').trim().slice(0, 100), postedAt: new Date().toISOString() };
  s.stories.push(st); return storyOut(st);
}));
route('DELETE', '/api/stories/:id', ({ sb, params }) => withSandbox(sb, (s) => {
  const st = s.stories.find((x) => x.id === params.id);
  if (!st || st.owner !== s.actingAs) throw new HttpError(404, 'Story not found');
  s.stories = s.stories.filter((x) => x.id !== st.id); s.views = s.views.filter((v) => v.storyId !== st.id); return { ok: true };
}));
route('POST', '/api/stories/:id/view', ({ sb, params }) => withSandbox(sb, (s) => {
  const r = L.recordView(s, params.id, s.actingAs);
  if (r.error) throw new HttpError(404, 'This story has expired.');
  return r;
}));
route('GET', '/api/insights/:id', ({ sb, params }) => withSandbox(sb, (s) => {
  const as = s.actingAs; const { ids, story } = ownStory(s, as, params.id);
  const mine = L.active(s).filter((x) => x.owner === as).sort((a, b) => a.postedAt.localeCompare(b.postedAt)).map(storyOut);
  return { story, stories: mine, settings: s.settings[as], ...L.insights(s, as, ids) };
}));
route('GET', '/api/insights/:id/viewer/:viewer', ({ sb, params }) => withSandbox(sb, (s) => {
  const as = s.actingAs; const { ids } = ownStory(s, as, params.id);
  if (!L.PERSON[params.viewer]) bad('Unknown viewer');
  return L.viewerDetail(s, as, ids, params.viewer);
}));
route('POST', '/api/settings', ({ sb, body }) => withSandbox(sb, (s) => {
  const cur = s.settings[s.actingAs];
  if (typeof body.frequency === 'boolean') cur.frequency = body.frequency;
  if (body.introSeen === true) cur.introSeen = true;
  return cur;
}));

// ---- server ----
async function readBody(req) {
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; if (size > 16 * 1024) throw new HttpError(413, 'Request too large'); chunks.push(c); }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString()); } catch { throw new HttpError(400, 'Invalid JSON'); }
}
const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'" };
function send(res, status, body, type = 'application/json') { res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', ...SEC }); res.end(type === 'application/json' ? JSON.stringify(body) : body); }

function serveStatic(req, res, pathname) {
  const pages = { '/': 'index.html', '/app': 'app.html' };
  const rel = pages[pathname.replace(/\/$/, '') || '/'] || pathname;
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return send(res, 404, 'Not found', 'text/plain');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': rel.endsWith('.html') ? 'no-cache' : (rel.startsWith('/img/') ? 'public, max-age=86400' : 'public, max-age=300'), ...SEC });
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (!url.pathname.startsWith('/api/')) return serveStatic(req, res, url.pathname);
    const r = routes.find((x) => x.method === req.method && x.re.test(url.pathname));
    if (!r) throw new HttpError(404, 'Not found');
    const sb = String(req.headers['x-sandbox'] || '');
    const open = ['/api/health', '/api/sandbox'].includes(url.pathname);
    if (!open && !/^[a-f0-9]{32}$/.test(sb)) throw new HttpError(401, 'Demo session missing. Reload to start.');
    const body = ['POST', 'PATCH', 'PUT'].includes(req.method) ? await readBody(req) : {};
    send(res, 200, await r.fn({ req, sb, body, params: url.pathname.match(r.re).groups || {} }));
  } catch (e) {
    const status = e.status || 500;
    if (status >= 500) console.error(e);
    send(res, status, { error: status >= 500 ? 'Something went wrong. Please try again.' : e.message });
  }
});

const port = Number(process.env.PORT || 4200);
(async () => {
  await store.init();
  const prune = async () => { try { const n = await store.prune(SANDBOX_MAX_AGE); if (n) console.log(`Pruned ${n} old demo sandboxes`); } catch (e) { console.error(e); } };
  await prune(); setInterval(prune, 6 * 3600e3).unref();
  server.listen(port, () => console.log(`Social 3.0 on :${port}`));
})().catch((e) => { console.error(e); process.exit(1); });
