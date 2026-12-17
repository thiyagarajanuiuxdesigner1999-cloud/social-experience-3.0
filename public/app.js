/* Social 3.0 — View Frequency demo. Vanilla JS, hash routes, one private sandbox per browser. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const screen = $('#screen'), sheetEl = $('#sheet'), toastEl = $('#toast'), guideEl = $('#guide');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- icons ----------
  const P = {
    back: '<path d="M15 18l-6-6 6-6"/>', chev: '<path d="M9 18l6-6-6-6"/>', chart: '<path d="M6 20V12M12 20V6M18 20v-4"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    users: '<path d="M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1"/><circle cx="9" cy="8" r="4"/><path d="M22 20v-1a4 4 0 0 0-3-3.9M16 4.1a4 4 0 0 1 0 7.8"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    arrow: '<path d="M7 17L17 7M8 7h9v9"/>', plus: '<path d="M12 5v14M5 12h14"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h0"/>',
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', status: '<circle cx="12" cy="12" r="9" stroke-dasharray="4 3"/><circle cx="12" cy="12" r="4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    swap: '<path d="M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/>', trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>', x: '<path d="M18 6L6 18M6 6l12 12"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>', palette: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/>',
    check: '<path d="M5 12l5 5L20 7"/>', camera: '<path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/>',
  };
  const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  // ---------- theme words ----------
  const SKINS = {
    green: { label: 'Chat style', dot: '#2EE07F', word: 'status', Word: 'Status', home: 'Updates', mine: 'My status', ins: 'Status insights' },
    pink: { label: 'Photo style', dot: '#FF4F9A', word: 'story', Word: 'Story', home: 'Stories', mine: 'Your story', ins: 'Story insights' },
    blue: { label: 'Feed style', dot: '#3B8BFF', word: 'story', Word: 'Story', home: 'Stories', mine: 'Your story', ins: 'Story insights' },
  };
  let theme = 'green';
  const W = () => SKINS[theme];

  // ---------- api ----------
  let SB = null; try { SB = localStorage.getItem('s3.sandbox'); } catch {}
  async function api(method, url, body) {
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json', 'X-Sandbox': SB || '' }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (r.status === 404 && /Demo expired/.test(j.error || '')) { await newSandbox(); return api(method, url, body); }
    if (r.status === 401) { await newSandbox(); return api(method, url, body); }
    if (!r.ok) throw new Error(j.error || 'Something went wrong');
    return j;
  }
  async function newSandbox() {
    const r = await fetch('/api/sandbox', { method: 'POST' }); const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Could not start the demo');
    SB = j.sandbox; try { localStorage.setItem('s3.sandbox', SB); } catch {}
  }

  // ---------- state ----------
  let H = null; // last /api/home payload
  const people = () => H?.people || [];
  const who = (id) => people().find((p) => p.id === id) || { id, name: id, avatar: id };
  const avatar = (id) => `/img/${who(id).avatar}.webp`;
  const nameOf = (id) => (H && id === H.as.id ? 'You' : who(id).name);

  // guide progress
  const TASKS = [
    ['top', 'Open your insights and find your top viewer.'],
    ['repeat', 'Tap a repeat viewer to see every time they watched.'],
    ['notice', 'Watch Narmatha’s update. She has View frequency on, so you’re told.'],
    ['act', 'Switch to Narmatha, watch your update twice, then switch back and see the count go up.'],
    ['off', 'Turn View frequency off in settings. Counts disappear.'],
  ];
  let done = {}; try { done = JSON.parse(localStorage.getItem('s3.done') || '{}'); } catch {}
  function mark(k) { if (done[k]) return; done[k] = 1; try { localStorage.setItem('s3.done', JSON.stringify(done)); } catch {} renderGuide(); }

  // ---------- helpers ----------
  function ago(t) {
    const m = Math.max(0, Math.round((Date.now() - Date.parse(t)) / 60000));
    if (m < 1) return 'Just now'; if (m < 60) return `${m} minute${m === 1 ? '' : 's'} ago`;
    const h = Math.round(m / 60); return `${h} hour${h === 1 ? '' : 's'} ago`;
  }
  function when(t) {
    const d = new Date(t), now = new Date(); const y = new Date(now); y.setDate(now.getDate() - 1);
    const tm = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (d.toDateString() === now.toDateString()) return `Today, ${tm}`;
    if (d.toDateString() === y.toDateString()) return `Yesterday, ${tm}`;
    return d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ', ' + tm;
  }
  const textThumb = (m, cls = 'textthumb') => `<div class="${cls}" style="background:${esc(m.color)}">${esc(m.text.slice(0, 40))}</div>`;
  const thumb = (st, cls = 'thumb') => (st.media.photo ? `<img class="${cls}" src="/img/${esc(st.media.photo)}.webp" alt="">` : textThumb(st.media, cls === 'thumb' ? 'textthumb' : 'tt'));
  function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (toastEl.hidden = true), 2600); }
  function topBar(title, right = '') { return `<header class="top"><button class="back" data-back aria-label="Back">${ic('back')}</button><h1>${esc(title)}</h1>${right}</header>`; }
  function nav(on) {
    const items = [['home', '#/', W().home], ['status', '#/me', W().mine], ['chart', '#/insights/all', 'Insights'], ['gear', '#/settings', 'Settings']];
    return `<nav class="nav">${items.map(([i, h, l]) => `<button data-go="${h}" class="${on === h ? 'on' : ''}"><span>${ic(i)}</span>${esc(l)}</button>`).join('')}</nav>`;
  }
  function setTheme(t) { theme = SKINS[t] ? t : 'green'; document.body.dataset.theme = theme; }

  // ---------- sheets ----------
  function openSheet(html, onMount) {
    sheetEl.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    sheetEl.hidden = false; onMount && onMount($('.sheet', sheetEl));
    const f = $('.sheet button, .sheet textarea', sheetEl); f && f.focus();
  }
  function closeSheet() { sheetEl.hidden = true; sheetEl.innerHTML = ''; }
  sheetEl.addEventListener('click', (e) => { if (e.target === sheetEl) closeSheet(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!sheetEl.hidden) closeSheet(); else if (viewer) closeViewer(); } });

  function introSheet(onDone) {
    openSheet(`<div class="introic">${ic('chart')}</div><span class="newtag">NEW</span>
      <h3>See who’s watching your ${W().word} again</h3><p class="sub">View frequency shows how many times each contact viewed your ${W().word}.</p>
      <div class="points"><div>${ic('eye')}See repeat views for each viewer</div><div>${ic('lock')}Only you can see your insights</div><div>${ic('shield')}Viewers are told this feature is on</div></div>
      <div class="stack"><button class="btn main" data-on>Turn on View frequency</button><button class="btn ghost" data-not>Not now</button></div>`, (s) => {
      $('[data-on]', s).onclick = async () => { await api('POST', '/api/settings', { frequency: true, introSeen: true }); closeSheet(); toast('View frequency is on'); onDone && onDone(); };
      $('[data-not]', s).onclick = async () => { await api('POST', '/api/settings', { introSeen: true }); closeSheet(); onDone && onDone(); };
    });
  }
  function learnSheet(owner) {
    openSheet(`<div class="introic">${ic('eye')}</div><h3>Why am I seeing this?</h3>
      <p class="sub">${esc(nameOf(owner))} turned on View frequency, so they can see how many times each person viewed their ${W().word}, including you.</p>
      <div class="points"><div>${ic('lock')}Only ${esc(nameOf(owner))} sees the count</div><div>${ic('shield')}You’re always told before a view is counted</div><div>${ic('clock')}Counts disappear when the ${W().word} expires after 24 hours</div></div>
      <button class="btn main" data-x>Got it</button>`, (s) => { $('[data-x]', s).onclick = () => { closeSheet(); resumeViewer(); }; });
  }
  function personSheet() {
    openSheet(`<h3>View the demo as…</h3><p class="sub">Switch person to see the other side: watch someone’s ${W().word}, or check their insights.</p>
      <div class="people">${people().map((p) => `<button data-p="${p.id}" class="${p.id === H.as.id ? 'on' : ''}"><img src="/img/${p.avatar}.webp" alt="">${esc(p.name)}</button>`).join('')}</div>
      <button class="btn ghost" data-x>Close</button>`, (s) => {
      s.querySelectorAll('[data-p]').forEach((b) => (b.onclick = async () => {
        const prev = H.as.id; H = await api('POST', '/api/act', { as: b.dataset.p }); closeSheet();
        toast(b.dataset.p === 'you' ? 'Back to you' : `You’re now ${who(b.dataset.p).name}`);
        if (prev !== 'you' && b.dataset.p === 'you' && sessionStorage.getItem('s3.actview')) mark('act');
        location.hash = '#/'; render();
      }));
      $('[data-x]', s).onclick = closeSheet;
    });
  }
  function composeSheet() {
    let mode = 'photo', photo = 's-hills', color = '#128C4A';
    const photos = ['s-hills', 's-dosa', 's-beach', 's-city', 's-premiere', 's-me'];
    const colors = ['#128C4A', '#C2185B', '#1565C0', '#6A1B9A', '#E65100', '#263238'];
    const draw = (s) => {
      s.innerHTML = `<div class="grab"></div><h3>New ${W().word}</h3>
        <div class="seg2"><button data-m="photo" class="${mode === 'photo' ? 'on' : ''}">Photo</button><button data-m="text" class="${mode === 'text' ? 'on' : ''}">Text</button></div>
        ${mode === 'photo' ? `<div class="photos">${photos.map((p) => `<button data-ph="${p}" class="${p === photo ? 'on' : ''}" aria-label="Photo"><img src="/img/${p}.webp" alt=""></button>`).join('')}</div>
          <input class="field" id="cap" maxlength="100" placeholder="Add a caption (optional)">`
          : `<textarea class="field" id="txt" rows="3" maxlength="140" placeholder="Type a ${W().word}"></textarea>
          <div class="colors">${colors.map((c) => `<button data-c="${c}" class="${c === color ? 'on' : ''}" style="background:${c}" aria-label="Colour"></button>`).join('')}</div>`}
        <div class="stack" style="margin-top:14px"><button class="btn main" data-post>Post ${W().word}</button><button class="btn ghost" data-x>Cancel</button></div>`;
      s.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; draw(s); }));
      s.querySelectorAll('[data-ph]').forEach((b) => (b.onclick = () => { photo = b.dataset.ph; draw(s); }));
      s.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { const t = $('#txt', s).value; color = b.dataset.c; draw(s); $('#txt', s).value = t; }));
      $('[data-x]', s).onclick = closeSheet;
      $('[data-post]', s).onclick = async () => {
        try {
          const body = mode === 'photo' ? { photo, caption: $('#cap', s).value } : { text: $('#txt', s).value, color };
          await api('POST', '/api/stories', body); closeSheet(); toast(`${W().Word} posted`); location.hash = '#/me'; render();
        } catch (e) { toast(e.message); }
      };
    };
    openSheet('', draw);
  }

  // ---------- screens ----------
  async function home() {
    H = await api('GET', '/api/home'); setTheme(H.theme); renderGuide();
    const me = H.as.id, mine = H.mine;
    const unseen = H.others.filter((o) => !o.seen), seen = H.others.filter((o) => o.seen);
    const rowFor = (o) => `<button class="row" data-story="${o.person.id}"><span class="ring ${o.seen ? 'seen' : ''}"><img class="av" src="/img/${o.person.avatar}.webp" alt=""></span>
      <span class="t"><b>${esc(o.person.name)}</b><span>${ago(o.latest)}${o.frequencyOn ? ' · View frequency on' : ''}</span></span></button>`;
    const myLine = mine.length ? `${when(mine[mine.length - 1].postedAt)}${H.mineSummary ? ` · ${H.mineSummary.unique} viewer${H.mineSummary.unique === 1 ? '' : 's'}` : ''}` : `Tap to add a ${W().word} update`;
    screen.innerHTML = `
      <header class="top"><div class="brand"><b>Social 3.0</b><small>${W().label}</small></div>
        <button class="ib" data-compose aria-label="New ${W().word}">${ic('camera')}</button><button class="ib" data-person aria-label="Switch person">${ic('swap')}</button></header>
      ${me !== 'you' ? `<div class="acting"><img src="${avatar(me)}" alt=""><span>You’re viewing the demo as <b>${esc(who(me).name)}</b></span><button data-back-you>Back to you</button></div>` : ''}
      <h2 class="sec" style="font-size:22px;color:var(--ink);font-weight:700;margin-top:16px">${W().Word === 'Status' ? 'Status' : 'Stories'}</h2>
      <div class="card mycard"><button class="row" data-${mine.length ? 'mine' : 'compose'}>
        <span class="avwrap">${mine.length ? `<span class="ring"><img class="av" src="${avatar(me)}" alt=""></span>` : `<img class="av" src="${avatar(me)}" alt="">`}<span class="addbtn">${ic('plus')}</span></span>
        <span class="t"><b>${W().mine}</b><span>${myLine}</span></span>${ic('chev', 'chev')}</button></div>
      ${unseen.length ? `<h2 class="sec">Recent updates</h2><div class="card list">${unseen.map(rowFor).join('')}</div>` : ''}
      ${seen.length ? `<h2 class="sec">Viewed updates</h2><div class="card list">${seen.map(rowFor).join('')}</div>` : ''}
      ${nav('#/')}`;
    screen.querySelectorAll('[data-story]').forEach((b) => (b.onclick = () => openViewer(b.dataset.story)));
    const m = $('[data-mine]', screen); if (m) m.onclick = () => openViewer(me);
    screen.querySelectorAll('[data-compose]').forEach((b) => (b.onclick = composeSheet));
    $('[data-person]', screen).onclick = personSheet;
    const by = $('[data-back-you]', screen); if (by) by.onclick = async () => { H = await api('POST', '/api/act', { as: 'you' }); if (sessionStorage.getItem('s3.actview')) mark('act'); toast('Back to you'); render(); };
  }

  async function mePage() {
    H = await api('GET', '/api/home'); setTheme(H.theme);
    screen.innerHTML = `${topBar(W().mine, `<button class="ib" data-compose aria-label="New">${ic('plus')}</button>`)}
      ${H.mine.length ? `<div class="card list">${H.mine.slice().reverse().map((st) => `<div class="row">
        <button style="display:flex;gap:14px;align-items:center;flex:1;text-align:left" data-ins="${st.id}">${st.media.photo ? `<img class="av" style="border-radius:12px" src="/img/${esc(st.media.photo)}.webp" alt="">` : textThumb(st.media)}
        <span class="t"><b>${when(st.postedAt)}</b><span>${ic('eye', 'chev')} ${st.viewers} viewer${st.viewers === 1 ? '' : 's'}${st.caption ? ' · ' + esc(st.caption) : ''}</span></span></button>
        <button class="ib" data-del="${st.id}" aria-label="Delete">${ic('trash')}</button></div>`).join('')}</div>
        <p class="note">${ic('info')}<span>Your ${W().word} updates disappear after 24 hours. Tap one to see its insights.</span></p>`
      : `<div class="empty"><div class="big">${ic('camera')}</div><h3>No ${W().word} yet</h3><p>Share a photo or a few words. They disappear after 24 hours.</p></div>`}
      <div class="pad" style="margin-top:14px"><button class="btn main" data-compose>${ic('plus')} Add ${W().word}</button></div>${nav('#/me')}`;
    screen.querySelectorAll('[data-compose]').forEach((b) => (b.onclick = composeSheet));
    screen.querySelectorAll('[data-ins]').forEach((b) => (b.onclick = () => (location.hash = `#/insights/${b.dataset.ins}`)));
    screen.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => { await api('DELETE', `/api/stories/${b.dataset.del}`); toast(`${W().Word} deleted`); render(); }));
  }

  async function insightsPage(id) {
    if (!H) H = await api('GET', '/api/home');
    let d; try { d = await api('GET', `/api/insights/${id}`); } catch (e) { toast(e.message); location.hash = '#/'; return; }
    const all = id === 'all';
    const st = d.story || d.stories.find((x) => x.media.photo) || d.stories[d.stories.length - 1];
    const sub = all ? `${d.stories.length} active update${d.stories.length === 1 ? '' : 's'} · last 24 hours` : `${when(st.postedAt)} · 24h`;
    const picker = d.stories.length > 1 || all ? `<div class="storypick">${[`<button data-pick="all" class="${all ? 'on' : ''}" aria-label="All"><span class="tt" style="background:var(--card2)">ALL</span></button>`, ...d.stories.map((s) => `<button data-pick="${s.id}" class="${s.id === id ? 'on' : ''}" aria-label="${W().Word}">${thumb(s, 'x')}</button>`)].join('')}</div>` : '';
    let body;
    if (!d.stories.length) body = `<div class="empty"><div class="big">${ic('camera')}</div><h3>No active ${W().word}</h3><p>Post a ${W().word} to start seeing who views it.</p><button class="btn main sm" data-compose style="margin:10px auto 0">${ic('plus')} Add ${W().word}</button></div>`;
    else if (!d.unique) body = `<div class="empty"><div class="big">${ic('eye')}</div><h3>No views yet</h3><p>When people view your ${W().word}, you’ll see ${d.frequency ? 'how often each person came back' : 'who viewed it'} here.</p></div>`;
    else if (!d.frequency) body = `<div class="offbanner"><b>View frequency is off</b><p>You can see who viewed your ${W().word}, but not how many times. Nothing is being counted.</p><button class="btn main sm" data-turnon>Turn on</button></div>
      <h2 class="sec">Viewed by ${d.unique}</h2><div class="card list">${d.viewers.map((v) => `<div class="row"><img class="av" src="${avatar(v.viewer)}" alt=""><span class="t"><b>${esc(nameOf(v.viewer))}</b><span>${when(v.first)}</span></span></div>`).join('')}</div>`;
    else body = `<div class="stats"><div class="stat"><b>${ic('users')}${d.unique}</b><span>Unique viewers</span></div><div class="stat"><b>${ic('eye')}${d.total}</b><span>Total views</span></div></div>
      <div class="avg"><div class="ic">${ic('arrow')}</div><div><b>${d.average}×</b><span>On average, each viewer watched your ${W().word} ${d.average} times.</span></div></div>
      <h2 class="sec" style="font-size:18px;color:var(--ink);font-weight:700">View frequency</h2>
      <div class="card list">${d.viewers.map((v) => `<button class="row" data-viewer="${v.viewer}"><img class="av" src="${avatar(v.viewer)}" alt=""><span class="t"><b>${esc(nameOf(v.viewer))}</b><span>Viewed ${v.count} time${v.count === 1 ? '' : 's'}</span></span><span class="pill">${v.count}×</span></button>`).join('')}</div>
      <p class="lock">${ic('lock')} Only you can see these counts.</p>`;
    screen.innerHTML = `${topBar(W().ins, `<button class="ib" data-chart aria-label="Top viewers chart">${ic('chart')}</button><button class="ib" data-go="#/settings" aria-label="Insight settings">${ic('sliders')}</button>`)}
      ${st ? `<div class="hero">${thumb(st)}<div><b>${all ? 'All your updates' : W().mine}</b><span>${sub}</span></div></div>` : ''}${picker}${body}${nav(all ? '#/insights/all' : '')}`;
    screen.querySelectorAll('[data-pick]').forEach((b) => (b.onclick = () => (location.hash = `#/insights/${b.dataset.pick}`)));
    screen.querySelectorAll('[data-viewer]').forEach((b) => (b.onclick = () => { location.hash = `#/viewer/${id}/${b.dataset.viewer}`; }));
    const c = $('[data-chart]', screen); if (c) c.onclick = () => (location.hash = `#/chart/${id}`);
    const t = $('[data-turnon]', screen); if (t) t.onclick = async () => { await api('POST', '/api/settings', { frequency: true, introSeen: true }); toast('View frequency is on'); render(); };
    const cp = $('[data-compose]', screen); if (cp) cp.onclick = composeSheet;
    if (d.frequency && d.unique && H.as.id === 'you') mark('top');
    if (!d.settings.frequency && !d.settings.introSeen && d.stories.length) introSheet(render);
  }

  async function chartPage(id) {
    const d = await api('GET', `/api/insights/${id}`);
    const max = Math.max(1, ...(d.top || []).map((t) => t.count));
    const seg = `<div class="seg"><button data-pick="${d.stories.length ? d.stories[d.stories.length - 1].id : 'all'}" class="${id !== 'all' ? 'on' : ''}">This ${W().word}</button><button data-pick="all" class="${id === 'all' ? 'on' : ''}">All ${W().word === 'status' ? 'statuses' : 'stories'}</button></div>`;
    let body;
    if (!d.frequency) body = `<div class="empty"><div class="big">${ic('chart')}</div><h3>View frequency is off</h3><p>Turn it on to see who keeps coming back.</p><button class="btn main sm" data-go="#/settings" style="margin:10px auto 0">Open settings</button></div>`;
    else if (!d.unique) body = `<div class="empty"><div class="big">${ic('chart')}</div><h3>No views yet</h3><p>Your top viewers will show up here.</p></div>`;
    else body = `<div class="card chart"><h3>Top viewers ${ic('info', 'chev')}</h3>
        <div class="bars">${d.top.map((t) => `<div class="bar"><em>${t.count}×</em><i style="height:0" data-h="${Math.round((t.count / max) * 150)}"></i></div>`).join('')}</div>
        <div class="barlabels">${d.top.map((t) => `<div><img src="${avatar(t.viewer)}" alt="">${esc(nameOf(t.viewer))}</div>`).join('')}</div></div>
      <div class="card list kv" style="margin-top:12px">
        <div class="row"><span class="ico">${ic('eye')}</span><span class="t"><b>Total views</b></span><strong>${d.total}</strong></div>
        <div class="row"><span class="ico">${ic('users')}</span><span class="t"><b>Unique viewers</b></span><strong>${d.unique}</strong></div>
        <div class="row"><span class="ico">${ic('chart')}</span><span class="t"><b>Avg. views per person</b></span><strong>${d.average}×</strong></div>
        <div class="row"><span class="ico">${ic('refresh')}</span><span class="t"><b>Came back more than once</b></span><strong>${d.repeat}</strong></div></div>`;
    screen.innerHTML = `${topBar('View frequency')}${seg}${body}${nav('')}`;
    screen.querySelectorAll('[data-pick]').forEach((b) => (b.onclick = () => (location.hash = `#/chart/${b.dataset.pick}`)));
    requestAnimationFrame(() => screen.querySelectorAll('.bar i').forEach((i) => (i.style.height = i.dataset.h + 'px')));
  }

  async function viewerPage(id, pid) {
    const d = await api('GET', `/api/insights/${id}/viewer/${pid}`);
    if (!d.frequency) { toast('View frequency is off'); location.hash = `#/insights/${id}`; return; }
    screen.innerHTML = `${topBar('Viewer details')}
      <div class="vd"><div class="ring"><img src="${avatar(pid)}" alt=""></div><h2>${esc(nameOf(pid))}</h2><span class="pill soft">${ic('eye', 'chev')} Viewed your ${W().word} ${d.count} time${d.count === 1 ? '' : 's'}</span></div>
      <h2 class="sec" style="font-size:16px;color:var(--ink);font-weight:700">Viewing activity</h2>
      <div class="card list tl">${d.times.map((t, i) => `<div class="row"><span class="dot"></span>${ic('eye')}<span class="t"><b style="font-weight:500;font-size:15px">${when(t)}</b></span>${i === 0 ? '<span class="pill soft">Latest</span>' : ''}</div>`).join('')}</div>${nav('')}`;
    if (d.count > 1 && H?.as.id === 'you') mark('repeat');
  }

  async function settingsPage() {
    H = await api('GET', '/api/home'); setTheme(H.theme);
    const on = !!H.settings.frequency;
    screen.innerHTML = `${topBar('Insight settings')}
      <div class="card list"><div class="row"><span class="ico" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--acc) 14%,transparent);color:var(--acc)">${ic('eye')}</span>
        <span class="t"><b>Show view frequency</b><span>See how many times each contact views your ${W().word}.</span></span>
        <button class="switch" role="switch" aria-checked="${on}" aria-label="Show view frequency" data-sw></button></div></div>
      <p class="lock">${ic('lock')} Your ${W().word} insights are visible only to you.</p>
      <h2 class="sec" style="font-size:18px;color:var(--ink);font-weight:700">Privacy</h2>
      <div class="card list"><div class="row">${ic('lock', 'chev')}<span class="t"><b>Who can see my ${W().word}</b><span>My contacts</span></span></div>
        <div class="row">${ic('shield', 'chev')}<span class="t"><b>Let viewers know frequency is on</b><span>Always on · shown to everyone who views</span></span>${ic('lock', 'chev')}</div></div>
      <h2 class="sec" style="font-size:18px;color:var(--ink);font-weight:700">Demo</h2>
      <div class="card list">
        <button class="row" data-person>${ic('swap', 'chev')}<span class="t"><b>View as someone else</b><span>Currently ${esc(nameOf(H.as.id))}</span></span>${ic('chev', 'chev')}</button>
        <div class="row" style="display:block"><span class="t"><b style="font-size:15px;font-weight:500">${ic('palette', 'chev')} App style</b></span>
          <div class="skinrow" style="margin:10px 0 2px">${Object.entries(SKINS).map(([k, v]) => `<button data-skin="${k}" class="${k === theme ? 'on' : ''}"><i style="background:${v.dot}"></i>${v.label.replace(' style', '')}</button>`).join('')}</div></div>
        <button class="row" data-reset>${ic('refresh', 'chev')}<span class="t"><b>Reset demo</b><span>Start again with the sample people and updates</span></span></button></div>
      <h2 class="sec" style="font-size:18px;color:var(--ink);font-weight:700">About this feature</h2>
      <p class="note">${ic('info')}<span>View frequency shows how many times each contact viewed your ${W().word}. It’s off until you turn it on, viewers always see a notice when it’s on, and only you see the counts.</span></p>
      ${nav('#/settings')}`;
    $('[data-sw]', screen).onclick = async () => {
      const next = !on; await api('POST', '/api/settings', { frequency: next, introSeen: true });
      toast(next ? 'View frequency is on' : 'View frequency is off. Counts are hidden.'); if (!next && H.as.id === 'you') mark('off'); render();
    };
    $('[data-person]', screen).onclick = personSheet;
    screen.querySelectorAll('[data-skin]').forEach((b) => (b.onclick = async () => { await api('POST', '/api/theme', { theme: b.dataset.skin }); setTheme(b.dataset.skin); H.theme = theme; render(); renderGuide(); }));
    $('[data-reset]', screen).onclick = async () => { await api('POST', '/api/reset'); done = {}; try { localStorage.removeItem('s3.done'); sessionStorage.removeItem('s3.actview'); } catch {} toast('Demo reset'); location.hash = '#/'; render(); };
  }

  // ---------- story viewer ----------
  let viewer = null;
  async function openViewer(owner) {
    if (!H) H = await api('GET', '/api/home');
    const own = owner === H.as.id;
    const stories = own ? H.mine : (H.others.find((o) => o.person.id === owner)?.stories || []);
    if (!stories.length) return own ? composeSheet() : null;
    let start = 0;
    if (!own) { /* begin at first unseen is not tracked per story client-side; start at 0 */ }
    viewer = { owner, own, stories, i: start, t0: 0, paused: false, raf: 0, el: document.createElement('div') };
    viewer.el.className = 'viewer'; $('#phone').appendChild(viewer.el);
    showStory();
  }
  function closeViewer() {
    if (!viewer) return; cancelAnimationFrame(viewer.raf); viewer.el.remove(); viewer = null; closeSheet(); render();
  }
  function resumeViewer() { if (viewer) { viewer.paused = false; viewer.t0 = performance.now() - viewer.elapsed; tick(); } }
  async function showStory() {
    const v = viewer; const st = v.stories[v.i]; cancelAnimationFrame(v.raf);
    const p = who(v.owner);
    v.el.innerHTML = `<div class="media">${st.media.photo ? `<img src="/img/${esc(st.media.photo)}.webp" alt="">` : `<div class="textstory" style="background:${esc(st.media.color)}">${esc(st.media.text)}</div>`}</div><div class="shade"></div>
      <div class="prog">${v.stories.map((_, k) => `<span><i style="width:${k < v.i ? 100 : 0}%"></i></span>`).join('')}</div>
      <div class="vhead"><button class="back" data-close aria-label="Close">${ic('back')}</button><img src="/img/${p.avatar}.webp" alt=""><div class="t"><b>${v.own ? W().mine : esc(p.name)}</b><span>${ago(st.postedAt)}</span></div><button class="back" data-close aria-label="Close">${ic('x')}</button></div>
      <button class="tapl" aria-label="Previous"></button><button class="tapr" aria-label="Next"></button>
      <div class="foot">${st.caption ? `<div class="cap">${esc(st.caption)}</div>` : ''}<div data-noticeslot></div>
        ${v.own ? `<button class="seenby" data-seen>${ic('eye')} View insights</button>` : `<div class="reply"><div>Reply…</div>${ic('heart', 'chev')}${ic('send', 'chev')}</div>`}</div>`;
    v.el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = closeViewer));
    $('.tapl', v.el).onclick = () => { if (v.i > 0) { v.i--; showStory(); } };
    $('.tapr', v.el).onclick = () => next();
    const sb = $('[data-seen]', v.el); if (sb) sb.onclick = () => { const id = st.id; closeViewer(); location.hash = `#/insights/${id}`; };
    v.elapsed = 0; v.paused = false; v.t0 = performance.now(); tick();
    try {
      const r = await api('POST', `/api/stories/${st.id}/view`);
      if (viewer !== v) return;
      if (r.notice) {
        $('[data-noticeslot]', v.el).innerHTML = `<div class="vnotice"><span class="ic">${ic('eye')}</span><div style="flex:1"><b>Repeat views are visible</b><span>${esc(p.name)} can see how many times you view this ${W().word}.</span></div><button data-learn>Learn more</button></div>`;
        $('[data-learn]', v.el).onclick = () => { v.paused = true; learnSheet(v.owner); };
        if (v.owner === 'narmatha' && H.as.id === 'you') mark('notice');
      }
      if (v.owner === 'you' && H.as.id !== 'you' && r.counted) { try { sessionStorage.setItem('s3.actview', '1'); } catch {} }
    } catch (e) { toast(e.message); }
  }
  function next() { const v = viewer; if (!v) return; if (v.i < v.stories.length - 1) { v.i++; showStory(); } else closeViewer(); }
  function tick() {
    const v = viewer; if (!v || v.paused) return;
    v.elapsed = performance.now() - v.t0; const pct = Math.min(100, (v.elapsed / 5000) * 100);
    const bar = v.el.querySelectorAll('.prog i')[v.i]; if (bar) bar.style.width = pct + '%';
    if (pct >= 100) return next();
    v.raf = requestAnimationFrame(tick);
  }

  // ---------- guide ----------
  function renderGuide() {
    guideEl.innerHTML = `<div class="gcard"><div class="kick">Live demo · concept</div><h2>Try View frequency</h2>
      <p>This is a working version of my Social Experience 3.0 concept. Everything here is your own private copy with sample people, so try anything.</p>
      <ol>${TASKS.map(([k, t]) => `<li class="${done[k] ? 'done' : ''}">${esc(t)}</li>`).join('')}</ol>
      <div class="kick" style="font-size:11px">App style</div>
      <div class="skins">${Object.entries(SKINS).map(([k, v]) => `<button data-gskin="${k}" class="${k === theme ? 'on' : ''}"><i style="background:${v.dot}"></i>${v.label.replace(' style', '')}</button>`).join('')}</div>
      <button class="btn ghost" data-gperson style="height:44px;font-size:14px">${ic('swap', 'chev')} View as someone else</button>
      <p class="small">A self-initiated concept by Thiyagarajan P. Not affiliated with any social media company. Sample people and photos are fictional; nothing you do here is shared.</p>
      <div class="links"><a href="/">About the project</a><a href="https://www.behance.net/gallery/259799285/Social-Experience-30-Story-View-Frequency-UIUX">Case study</a></div></div>`;
    guideEl.querySelectorAll('[data-gskin]').forEach((b) => (b.onclick = async () => { await api('POST', '/api/theme', { theme: b.dataset.gskin }); setTheme(b.dataset.gskin); if (H) H.theme = theme; renderGuide(); render(); }));
    $('[data-gperson]', guideEl).onclick = async () => { if (!H) H = await api('GET', '/api/home'); personSheet(); };
  }

  // ---------- router ----------
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]'); if (g) { location.hash = g.dataset.go; return; }
    const b = e.target.closest('[data-back]'); if (b) { history.length > 1 ? history.back() : (location.hash = '#/'); }
  });
  async function render() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [, a, b, c] = h.split('/');
    try {
      if (!H) H = await api('GET', '/api/home');
      setTheme(H.theme);
      if (!a) await home();
      else if (a === 'me') await mePage();
      else if (a === 'insights') await insightsPage(b || 'all');
      else if (a === 'chart') await chartPage(b || 'all');
      else if (a === 'viewer') await viewerPage(b, c);
      else if (a === 'settings') await settingsPage();
      else { location.hash = '#/'; return; }
      screen.scrollTop = 0;
    } catch (e) { screen.innerHTML = `<div class="empty" style="padding-top:120px"><h3>Couldn’t load the demo</h3><p>${esc(e.message)}</p><button class="btn main sm" style="margin:12px auto 0" data-reload>Try again</button></div>`; const r = $('[data-reload]', screen); if (r) r.onclick = () => location.reload(); }
  }
  window.addEventListener('hashchange', () => { if (viewer) { cancelAnimationFrame(viewer.raf); viewer.el.remove(); viewer = null; } closeSheet(); render(); });

  (async () => {
    renderGuide();
    try { if (!SB) await newSandbox(); } catch (e) { screen.innerHTML = `<div class="empty" style="padding-top:120px"><h3>Couldn’t start the demo</h3><p>${esc(e.message)}</p></div>`; return; }
    render();
  })();
})();
