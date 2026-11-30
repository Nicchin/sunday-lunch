/* Sunday Lunch – shared interface pieces matched to the 1st Solution Prototype */

const UI = (() => {
  const R = SundayRules;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = id => String(id).replace(/^r_/, '');
  const recipeHref = r => '#recipe-' + slug(r.recipe_id);
  const initials = n => String(n || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const first = n => String(n || '').split(' ')[0];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dLong = s => { if (!s) return ''; const d = R.parseDate(s.slice(0, 10)); return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); };
  const dShort = s => { if (!s) return ''; const d = R.parseDate(s.slice(0, 10)); return d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); };
  const dNoYear = s => { if (!s) return ''; const d = R.parseDate(s.slice(0, 10)); return d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3); };
  const time12 = s => { if (!s || s.length < 16) return ''; let h = Number(s.slice(11, 13)); const m = s.slice(14, 16); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + m + ' ' + ap; };
  const roleLabel = { home_cook: 'Home cook', creator: 'Content creator', admin: 'Platform administrator', massy: 'Massy administrator' };
  const homeFor = role => ({ home_cook: '#home', creator: '#creator', admin: '#moderation', massy: '#demand' }[role] || '#home');
  const totalLabel = r => R.totalTime(r) + ' min' + (r.time_note || '');

  const I = {
    sprout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/><path d="M8 21h8"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    bookmarkSaved: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h12v18l-6-4-6 4z"/><path d="M9 9.5l2 2 4-4"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    spark: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M14 3l2.5 8.5L25 14l-8.5 2.5L14 25l-2.5-8.5L3 14l8.5-2.5z"/><path d="M25 21l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></svg>',
    pot: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 20h30v10a10 10 0 0 1-10 10H19A10 10 0 0 1 9 30z"/><path d="M5 20h38"/><path d="M20 14c0-3 3-3 3-6M27 14c0-3 3-3 3-6"/></svg>',
    flame: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21c4 0 7-2.7 7-6.5 0-4-3-6-4-9-1 2-2 3-4 3 0-2-1-4-2-5-1 4-4 6-4 10.5C5 18.3 8 21 12 21z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
    image: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.01"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3.2"/><path d="M6 19c1.5-3 3.5-4 6-4s4.5 1 6 4"/></svg>',
    badge: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 3l4 3.4 5.2-.5 1.3 5.1 4.6 2.6-2 4.9 2 4.9-4.6 2.6-1.3 5.1-5.2-.5L20 37l-4-3.4-5.2.5-1.3-5.1-4.6-2.6 2-4.9-2-4.9 4.6-2.6 1.3-5.1 5.2.5z"/><path d="M14 20.5l4 4 8-8"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    upload: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
    notebook: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="7" y="4" width="18" height="24" rx="2"/><path d="M4 9h5M4 15h5M4 21h5M13 11l7 7-3 1 1-3z"/></svg>',
    chef: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 14h10v6H7z"/><path d="M7 14a4 4 0 0 1-1-7.8A4 4 0 0 1 12 4a4 4 0 0 1 6 2.2A4 4 0 0 1 17 14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18"/></svg>',
    clip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 13l2 2 4-4"/></svg>',
    db: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
    bars: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4a3 3 0 0 1 0 6M21 20c0-2.6-1.7-4.9-4-5.7"/></svg>',
    trend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  };

  /* Recipe photo: the creator's photo, or an illustrated plate where no photo exists yet */
  function photo(r, wide) {
    if (wide && r.hero) return r.hero;
    if (r.image) return r.image;
    const pal = { 'One-pot favourites': ['#8a5a26', '#c98a3c', '#5b7f3a'], 'Curries & stews': ['#b0731f', '#dba63e', '#55803a'], 'Sides & provisions': ['#d9a441', '#f0cf7a', '#6b8f3a'],
      'Bakes & roasts': ['#b8773a', '#e2b077', '#8a5a26'], 'Snacks & street food': ['#c98a2c', '#e9b75a', '#6b8f3a'], 'Drinks & sweets': ['#9c3a2e', '#d98a5a', '#e9c27a'] }[r.category] || ['#3F6B4A', '#C9A54A', '#ECEAE4'];
    let seed = 0; for (const ch of r.recipe_id) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    let food = `<ellipse cx="200" cy="150" rx="92" ry="70" fill="${pal[0]}"/>`;
    for (let i = 0; i < 22; i++) { const a = rnd() * 6.28, d = rnd() * 64; const x = 200 + Math.cos(a) * d, y = 150 + Math.sin(a) * d * .75;
      food += `<ellipse cx="${x}" cy="${y}" rx="${7 + rnd() * 12}" ry="${5 + rnd() * 8}" fill="${[pal[1], pal[2], pal[1]][i % 3]}" opacity=".92" transform="rotate(${rnd() * 180} ${x} ${y})"/>`; }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#E9E1D0"/><rect y="190" width="400" height="70" fill="#C9AF86"/><path d="M0 196h400" stroke="#B89B70" stroke-width="2"/><rect x="40" y="200" width="130" height="34" rx="4" fill="#3F6B4A" opacity=".25"/><ellipse cx="200" cy="168" rx="150" ry="70" fill="#000" opacity=".07"/><ellipse cx="200" cy="155" rx="140" ry="82" fill="#F7F3EA"/><ellipse cx="200" cy="155" rx="116" ry="64" fill="none" stroke="#DCD3C2" stroke-width="2"/>${food}<path d="M330 60c-6 10-5 22 4 30" stroke="#3F6B4A" stroke-width="3" fill="none"/><ellipse cx="328" cy="70" rx="7" ry="3.5" fill="#3F6B4A" transform="rotate(-50 328 70)"/></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function creatorName(db, r) { const u = db.users.find(x => x.user_id === r.creator_id); return u ? u.full_name : ''; }
  function ingName(db, id) { const i = db.ingredients.find(x => x.ingredient_id === id); return i ? i.local_name : ''; }
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  /* Recipe card: Home, Saved recipes and Search Results share one layout */
  function card(db, r, opts = {}) {
    const u = Store.currentUser(), saved = u && Store.isSaved(u.user_id, r.recipe_id);
    const by = `By ${esc(creatorName(db, r))} · ${totalLabel(r)} · Serves ${r.servings}`;
    const m = r.match;
    const pantry = R.recipeIngredients(db, r.recipe_id).filter(ri => !ri.is_core).slice(0, 3).map(ri => ingName(db, ri.ingredient_id));
    return `<article class="card">
      <div class="thumb" data-go="${recipeHref(r)}"><img src="${photo(r)}" alt="${esc(r.title)}" loading="lazy">${r.status === 'Family' ? '<span class="fam-tag">Family only</span>' : ''}</div>
      <div class="body">
        ${m ? `<div class="matchrow"><span class="match-pill">${m.score}% match</span><span class="tiny muted">${m.matchedCount}/${m.coreCount} core ingredients</span></div>` : (opts.kcalTop !== false && r.calories ? `<div class="kcal">Est. ${r.calories} kcal per serving</div>` : '')}
        <h3 data-go="${recipeHref(r)}">${esc(r.title)}</h3><div class="by">${by}</div>
        ${m ? `<div class="core-line">${m.missing.length ? 'Missing core: ' + m.missing.map(id => esc(ingName(db, id))).join(', ') : 'All core ingredients on hand'}</div>
          <div class="pantry">Pantry extras: ${esc(pantry.join(', '))} · not scored</div>${r.calories ? `<div class="pantry" style="color:var(--ink)">Est. ${r.calories} kcal/serving</div>` : ''}` : ''}
        ${opts.kcalBelow && r.calories ? `<div class="tiny" style="margin-top:6px">${r.calories} kcal · est. per serving</div>` : ''}
        <div class="foot"><a class="link-arrow" href="${recipeHref(r)}">View recipe →</a>
          ${r.status === 'Published' || r.status === 'Family' ? `<button class="btn btn-sm save-btn ${saved ? 'saved' : ''}" data-action="save" data-id="${r.recipe_id}" aria-pressed="${!!saved}">${saved ? I.bookmarkSaved + ' Saved' : I.bookmark + ' Save'}</button>` : ''}</div>
      </div></article>${opts.removable ? `<button class="link-btn below-card" data-action="unsave-confirm" data-id="${r.recipe_id}">Remove from saved recipes</button>` : ''}`;
  }

  function statusTag(s) { return `<span class="tag status-${s}">${s === 'Family' ? 'Family only' : s}</span>`; }

  /* ---------- toasts and dialogs ---------- */
  function toast(title, text, kind) {
    let host = document.querySelector('.toast-host');
    if (!host) { host = document.createElement('div'); host.className = 'toast-host'; host.setAttribute('role', 'status'); document.body.appendChild(host); }
    const t = document.createElement('div'); t.className = 'toast ' + (kind || '');
    t.innerHTML = `<span class="ic">${kind === 'err' ? '!' : '✓'}</span><div><div>${title}</div>${text ? `<div class="tiny muted">${text}</div>` : ''}</div>`;
    host.appendChild(t); setTimeout(() => t.remove(), 4200);
  }
  function modal(html, size) {
    closeModal();
    const back = document.createElement('div'); back.className = 'modal-back'; back.id = 'modal';
    back.innerHTML = `<div class="modal ${size || ''}" role="dialog" aria-modal="true">${html}</div>`;
    back.addEventListener('click', e => { if (e.target === back || e.target.closest('[data-close]')) closeModal(); });
    document.body.appendChild(back);
    const f = back.querySelector('[autofocus], textarea, input, button'); if (f) f.focus();
    return back;
  }
  function closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); }

  /* ---------- public frame ---------- */
  function header(route) {
    const u = Store.currentUser();
    const a = (href, label, keys) => `<a href="${href}" class="${keys.includes(route) ? 'active' : ''}">${label}</a>`;
    let nav = a('#home', 'Discover', ['home', 'recipe', 'about', 'guidelines', 'privacy', 'contact', 'occasions']) + a('#search', 'What can I cook?', ['search']) + a('#saved', 'Saved recipes', ['saved', 'profile']);
    if (u && (u.role === 'home_cook' || u.role === 'creator')) nav += a('#family', 'Family', ['family']);
    if (u && u.role === 'creator') nav += a('#creator', 'Creator kitchen', ['creator', 'upload', 'edit']);
    if (u && u.role === 'admin') nav += a('#moderation', 'Admin dashboard', []);
    if (u && u.role === 'massy') nav += a('#demand', 'Demand dashboard', []);
    const right = u
      ? `<div class="user-menu"><button class="user-chip" data-action="menu" aria-haspopup="true"><span class="avatar">${initials(u.full_name)}</span>${esc(u.full_name)} <span style="font-size:11px">⌄</span></button>
          <div class="menu" id="user-menu"><div class="head">${esc(u.full_name)}<div class="tiny muted">${roleLabel[u.role]} · ${esc(u.email)}</div></div>
            ${u.role === 'home_cook' || u.role === 'creator' ? '<a href="#profile">Your profile</a><a href="#saved">Saved recipes</a><a href="#family">Family table</a>' : ''}${u.role === 'creator' ? '<a href="#creator">Creator kitchen</a><a href="#upload">Share a recipe</a>' : ''}
            ${u.role === 'admin' ? '<a href="#moderation">Admin dashboard</a>' : ''}${u.role === 'massy' ? '<a href="#demand">Demand dashboard</a>' : ''}<a href="#change-password">Change password</a><button data-action="logout">Sign out</button></div></div>`
      : `<a href="#login" class="login">Log in</a><a href="#register" class="btn-join">Join the table</a>`;
    return `<header class="site-header"><div class="wrap"><a href="#home" class="logo"><span class="sprout-logo" aria-hidden="true">${I.sprout}</span>Sunday Lunch</a>${Store.clockIsSet() ? `<span class="proto-date">Test date ${dShort(iso(Store.today()))}</span>` : ''}
      <nav class="main-nav" aria-label="Main">${nav}</nav><div class="head-actions">${right}</div></div></header>`;
  }
  function footer() {
    return `<footer class="site-footer"><div class="wrap"><div class="top"><div><a href="#home" class="logo">Sunday Lunch</a><div class="tiny">From a little seasoning to a full Sunday spread.</div></div>
      <nav><a href="#about">About our table</a><a href="#guidelines">Community guidelines</a><a href="#privacy">Privacy Policy</a><a href="#contact">Get in touch</a></nav></div>
      <div class="legal">© 2026 Sunday Lunch. Made for home cooks in Trinidad &amp; Tobago. · Placeholder recipes adapted from the Naparima Girls' High School Cookbook.</div></div></footer>`;
  }

  /* ---------- administrator frame ---------- */
  function adminFrame(route, html) {
    const u = Store.currentUser(), db = Store.db, massy = u.role === 'massy';
    const unread = db.messages.filter(m => !m.read).length, waiting = db.recipes.filter(r => r.status === 'Submitted').length;
    const a = (href, icon, label, key, count) => `<a class="nav ${route === key ? 'active' : ''}" href="${href}">${I[icon]}<span>${label}</span>${count ? `<span class="count">${count}</span>` : ''}</a>`;
    const links = massy
      ? a('#demand', 'bars', 'Ingredient Demand', 'demand') + a('#seasonal-demand', 'trend', 'Seasonal Demand', 'seasonal-demand') + a('#massy-unmatched', 'search', 'Unmatched Searches', 'massy-unmatched')
      : a('#admin-messages', 'inbox', 'Creator Messages', 'admin-messages', unread) + a('#moderation', 'clip', 'Moderation', 'moderation', waiting) + a('#data', 'db', 'Data management', 'data')
        + a('#mod-summary', 'bars', 'Moderation Summary', 'mod-summary') + a('#creator-activity', 'people', 'Creator Activity', 'creator-activity') + a('#accounts', 'lock', 'Staff accounts', 'accounts');
    return `<div class="admin"><aside class="side"><a href="#home" class="logo">Sunday Lunch</a><div class="role">${massy ? 'Massy administrator' : 'Platform administrator'}</div>
      <nav aria-label="Administrator">${links}</nav><hr><div class="who">${I.person}<div>${esc(u.full_name)}<div class="tiny" style="opacity:.8">${massy ? 'Massy Stores' : 'Administrator'}</div></div></div>
      <a class="nav" href="#home" style="margin-top:10px;font-size:13px">View public site</a><a class="nav" href="#change-password" style="font-size:13px">Change password</a><button class="signout" data-action="logout">Sign out</button></aside>
      <main class="admin-main" id="main">${html}<div class="admin-foot">Sunday Lunch administration · <a href="#privacy">Privacy Policy</a> · ${dLong(iso(Store.today()))}</div></main></div>`;
  }

  /* ---------- prototype tools (for evaluators, not part of the product) ---------- */
  function protoTools() {
    return `<div class="proto"><div class="proto-panel" id="proto-panel"><b>Prototype only</b><p class="tiny muted" style="margin:4px 0 10px">Testing controls. These are not part of Sunday Lunch.</p>
      <div class="tiny">Sign in as a test account</div><div class="grid g2" style="gap:6px;margin:6px 0 12px">
      <button class="btn btn-white btn-sm" data-action="quick-login" data-email="homecook@sl.test">Home cook</button><button class="btn btn-white btn-sm" data-action="quick-login" data-email="creator@sl.test">Content creator</button>
      <button class="btn btn-white btn-sm" data-action="quick-login" data-email="admin@sl.test">Administrator</button><button class="btn btn-white btn-sm" data-action="quick-login" data-email="massy@sl.test">Massy</button></div>
      <div class="tiny">Prototype date (seasonal banner)</div><div class="row" style="margin:6px 0 12px;flex-wrap:nowrap"><input type="date" class="input" id="proto-date" value="${iso(Store.today())}" style="padding:6px 8px"><button class="btn btn-primary btn-sm" data-action="set-date">Set</button>${Store.clockIsSet() ? '<button class="btn btn-ghost btn-sm" data-action="clear-date">Today</button>' : ''}</div>
      <button class="btn btn-danger btn-sm" data-action="reset-data" style="width:100%">Reset all sample data</button><p class="tiny muted" style="margin:8px 0 0">Every test account uses the password <b>Test@1234</b>.</p></div>
      <button data-action="proto-toggle">Prototype only ⚙</button></div>`;
  }

  return { esc, slug, recipeHref, initials, first, iso, dLong, dShort, dNoYear, time12, roleLabel, homeFor, totalLabel, I, photo, creatorName, ingName, cap, card, statusTag, toast, modal, closeModal, header, footer, adminFrame, protoTools };
})();


/* ---------- Home page carousel (Final Project) ----------
   Shows up to five published recipes that have a real photo, most saved first. It moves every 6 seconds,
   pauses while the pointer or keyboard focus is on it, and stays still for people who ask for reduced motion. */
const Carousel = (() => {
  let idx = 0, paused = false, timer = null;
  const reduce = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function slides(db) {
    return db.recipes.filter(r => r.status === 'Published' && /^img\//.test(r.hero || r.image || '')).sort((a, b) => b.save_count - a.save_count).slice(0, 5);
  }
  function html(db) {
    const list = slides(db); if (!list.length) return '';
    if (idx >= list.length) idx = 0;
    const { esc, I } = UI;
    const lines = { r_pelau: 'could feed the whole lime.', r_callaloo: 'is Sunday in a pot.', r_macpie: 'is the first dish gone at every lime.', r_sorrel: 'tastes like Christmas morning.' };
    return `<div class="feature-photo carousel" role="region" aria-roledescription="carousel" aria-label="Featured recipes">
      ${list.map((r, n) => `<div class="slide ${n === idx ? 'on' : ''}" role="group" aria-roledescription="slide" aria-label="${n + 1} of ${list.length}: ${esc(r.title)}" ${n === idx ? '' : 'aria-hidden="true"'}>
        <img ${n === idx ? 'src' : 'data-src'}="${r.recipe_id === 'r_pelau' ? 'img/pelau-hero.jpg' : (r.hero || r.image)}" alt="${esc(r.title)}">
        <div class="float"><span class="tag gold">${esc(n === 0 ? 'A Sunday staple' : (r.tagline || r.category))}</span><h3>${esc(r.title)}</h3><p class="small muted" style="margin:0 0 8px">${esc(UI.first(UI.creatorName(db, r)))}’s ${esc(r.title.split(' ').slice(-1)[0].toLowerCase())} ${lines[r.recipe_id] || 'is worth a try this week.'}</p><a href="${UI.recipeHref(r)}" class="small" ${n === idx ? '' : 'tabindex="-1"'}>Pull up a chair →</a></div></div>`).join('')}
      <span class="sprout">${I.sprout}</span>
      ${list.length > 1 ? `<div class="car-ctrl"><button class="car-arrow" data-action="car-prev" aria-label="Previous recipe">‹</button>
        <div class="dots">${list.map((r, n) => `<button class="dot ${n === idx ? 'on' : ''}" data-action="car-go" data-n="${n}" aria-label="Show ${esc(r.title)}" aria-current="${n === idx}"></button>`).join('')}</div>
        <button class="car-arrow" data-action="car-next" aria-label="Next recipe">›</button><button class="car-arrow car-pause" data-action="car-pause" aria-label="${paused ? 'Play' : 'Pause'} slideshow">${paused ? '▶' : '❚❚'}</button></div>` : ''}</div>`;
  }
  // Only the photo on show is downloaded with the page. The next photo loads just before it is needed (issue I2).
  function warm(el, n) { const ss = el.querySelectorAll('.slide img'); [n, (n + 1) % ss.length].forEach(k => { const im = ss[k]; if (im && im.dataset.src && !im.getAttribute('src')) im.src = im.dataset.src; }); }
  function paint() {
    const el = document.querySelector('.carousel'); if (!el) return; warm(el, idx);
    el.querySelectorAll('.slide').forEach((s, n) => { s.classList.toggle('on', n === idx); if (n === idx) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); const a = s.querySelector('a'); if (a) { if (n === idx) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); } });
    el.querySelectorAll('.dot').forEach((d, n) => { d.classList.toggle('on', n === idx); d.setAttribute('aria-current', n === idx); });
  }
  function count() { const el = document.querySelector('.carousel'); return el ? el.querySelectorAll('.slide').length : 0; }
  function go(n) { const c = count(); if (!c) return; idx = (n + c) % c; paint(); }
  function step(d) { go(idx + d); }
  function togglePause() { paused = !paused; const b = document.querySelector('.car-pause'); if (b) { b.textContent = paused ? '▶' : '❚❚'; b.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' slideshow'); } }
  function start() {
    if (timer) return;
    timer = setInterval(() => { const el = document.querySelector('.carousel'); if (el) warm(el, idx); if (!el || paused || reduce() || el.matches(':hover') || el.contains(document.activeElement)) return; step(1); }, 6000);
  }
  return { html, go, step, togglePause, start, slides };
})();
