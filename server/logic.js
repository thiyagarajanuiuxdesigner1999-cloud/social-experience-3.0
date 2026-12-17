// Social Experience 3.0 — the View Frequency rules, kept pure so they can be tested.
// A "sandbox" is one visitor's private copy of the demo world: people, stories, views, settings.
const crypto = require('crypto');

const HOUR = 3600e3;
const STORY_TTL = 24 * HOUR;
const DEDUPE_MS = 3000; // re-opening within 3 s is the same view

const PEOPLE = [
  { id: 'you', name: 'You', avatar: 'you' },
  { id: 'thiyagarajan', name: 'Thiyagarajan', avatar: 'thiyagarajan' },
  { id: 'narmatha', name: 'Narmatha', avatar: 'narmatha' },
  { id: 'chandra', name: 'Chandra', avatar: 'chandra' },
  { id: 'priyadharshini', name: 'Priyadharshini', avatar: 'priyadharshini' },
  { id: 'eswaran', name: 'Eswaran', avatar: 'eswaran' },
  { id: 'kowsi', name: 'Kowsi', avatar: 'kowsi' },
  { id: 'siva', name: 'Siva', avatar: 'siva' },
];
const PERSON = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));
const PHOTOS = ['s-me', 's-premiere', 's-hills', 's-dosa', 's-beach', 's-city'];
const COLORS = ['#128C4A', '#C2185B', '#1565C0', '#6A1B9A', '#E65100', '#263238'];
const THEMES = ['green', 'pink', 'blue'];

const id = () => crypto.randomBytes(8).toString('hex');
const iso = (t) => new Date(t).toISOString();

// Spread n views over the window [from, to], newest last.
function spread(n, from, to) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(from + ((to - from) * (i + 0.5 + 0.35 * Math.sin(i * 7.3))) / n);
  return out.sort((a, b) => a - b);
}

function seedState(now = Date.now()) {
  const s = {
    version: 1, createdAt: iso(now), theme: 'green', actingAs: 'you',
    settings: Object.fromEntries(PEOPLE.map((p) => [p.id, { frequency: false, introSeen: false }])),
    stories: [], views: [],
  };
  // People who have opted in. Kowsi and Chandra have not, so their side shows the intro and no notice.
  for (const p of ['you', 'narmatha', 'priyadharshini', 'siva', 'thiyagarajan']) s.settings[p] = { frequency: true, introSeen: true };

  const post = (owner, media, hoursAgo, caption = '') => {
    const st = { id: id(), owner, media, caption, postedAt: iso(now - hoursAgo * HOUR) };
    s.stories.push(st); return st;
  };
  const viewsOn = (story, counts) => {
    const posted = Date.parse(story.postedAt);
    for (const [viewer, n] of Object.entries(counts)) {
      for (const t of spread(n, posted + 4 * 60e3, now - 5 * 60e3)) s.views.push({ storyId: story.id, viewer, at: iso(t) });
    }
  };

  const mine = post('you', { photo: 's-me' }, 5.2, 'Hello from Social 3.0 👋');
  viewsOn(mine, { thiyagarajan: 10, narmatha: 7, chandra: 5, priyadharshini: 4, eswaran: 3, kowsi: 2, siva: 1 });
  const mine2 = post('you', { text: 'Weekend plan: Kodaikanal 🌄', color: '#128C4A' }, 2.1);
  viewsOn(mine2, { narmatha: 4, thiyagarajan: 3, siva: 2, chandra: 1 });

  const n = post('narmatha', { photo: 's-hills' }, 0.2, 'Morning drive through the hills');
  viewsOn(n, { thiyagarajan: 3, priyadharshini: 2, kowsi: 1 });
  const p = post('priyadharshini', { photo: 's-dosa' }, 0.45, 'Sunday breakfast');
  viewsOn(p, { narmatha: 2, eswaran: 1 });
  const c = post('chandra', { photo: 's-beach' }, 0.6, 'Marina at sunrise');
  for (const v of ['narmatha', 'siva']) s.views.push({ storyId: c.id, viewer: v, at: iso(now - 20 * 60e3) });
  post('siva', { photo: 's-city' }, 1.1, 'City lights');
  post('eswaran', { photo: 's-premiere' }, 3.4, 'Premiere night!');
  post('kowsi', { text: 'Exam done. Biryani time 🎉', color: '#6A1B9A' }, 1.6);
  return s;
}

const active = (s, now = Date.now()) => s.stories.filter((x) => now - Date.parse(x.postedAt) < STORY_TTL);

// Record one opening of a story. Returns whether it was counted and whether the viewer must see the notice.
function recordView(s, storyId, viewer, now = Date.now()) {
  const st = s.stories.find((x) => x.id === storyId);
  if (!st) return { error: 'Story not found' };
  const notice = !!s.settings[st.owner]?.frequency && viewer !== st.owner;
  if (viewer === st.owner) return { counted: false, notice: false, own: true };
  const mine = s.views.filter((v) => v.storyId === storyId && v.viewer === viewer);
  const last = mine.length ? Date.parse(mine[mine.length - 1].at) : 0;
  if (now - last < DEDUPE_MS) return { counted: false, notice };
  // Frequency off: only the first view is kept, like a normal "viewed by" list. Nothing is counted.
  if (!s.settings[st.owner]?.frequency && mine.length) return { counted: false, notice };
  s.views.push({ storyId, viewer, at: iso(now) });
  return { counted: true, notice };
}

function tally(views) {
  const by = new Map();
  for (const v of views) {
    const t = by.get(v.viewer) || { viewer: v.viewer, count: 0, times: [] };
    t.count++; t.times.push(v.at); by.set(v.viewer, t);
  }
  return [...by.values()]
    .map((t) => { const times = [...t.times].sort().reverse(); return { ...t, times, first: times[times.length - 1], last: times[0] }; })
    .sort((a, b) => b.count - a.count || b.last.localeCompare(a.last));
}

// What the poster sees. With frequency off, counts are hidden: just who viewed, once each.
function insights(s, owner, storyIds) {
  const views = s.views.filter((v) => storyIds.includes(v.storyId) && v.viewer !== owner);
  const rows = tally(views);
  const frequency = !!s.settings[owner]?.frequency;
  const unique = rows.length;
  if (!frequency) {
    return { frequency, unique, viewers: rows.map((r) => ({ viewer: r.viewer, first: r.first })).sort((a, b) => b.first.localeCompare(a.first)) };
  }
  const total = views.length;
  return {
    frequency, unique, total, average: unique ? Math.round((total / unique) * 10) / 10 : 0,
    viewers: rows.map((r) => ({ viewer: r.viewer, count: r.count, last: r.last })),
    top: rows.slice(0, 3).map((r) => ({ viewer: r.viewer, count: r.count })),
    repeat: rows.filter((r) => r.count > 1).length,
  };
}

function viewerDetail(s, owner, storyIds, viewer) {
  if (!s.settings[owner]?.frequency) return { frequency: false };
  const times = s.views.filter((v) => storyIds.includes(v.storyId) && v.viewer === viewer).map((v) => v.at).sort().reverse();
  return { frequency: true, viewer, count: times.length, times };
}

module.exports = { PEOPLE, PERSON, PHOTOS, COLORS, THEMES, STORY_TTL, seedState, active, recordView, insights, viewerDetail, tally, id };
