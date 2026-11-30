/* Sunday Lunch – router, access control and event handling */

const App = (() => {
  const R = SundayRules, { esc, I } = UI;
  const PUBLIC = ['home', 'search', 'recipe', 'login', 'register', 'about', 'guidelines', 'privacy', 'contact'];
  const ACCESS = { saved: ['home_cook', 'creator'], profile: ['home_cook', 'creator'], creator: ['creator'], upload: ['creator', 'home_cook'], edit: ['creator', 'home_cook'],
    family: ['home_cook', 'creator'], accounts: ['admin'], 'change-password': ['home_cook', 'creator', 'admin', 'massy'],
    moderation: ['admin'], data: ['admin'], 'admin-messages': ['admin'], 'mod-summary': ['admin'], 'creator-activity': ['admin'],
    demand: ['massy'], 'seasonal-demand': ['massy'], 'massy-unmatched': ['massy'] };
  const ADMIN_ROUTES = ['accounts', 'moderation', 'data', 'admin-messages', 'mod-summary', 'creator-activity', 'demand', 'seasonal-demand', 'massy-unmatched'];
  const charts = [];
  const take = k => { try { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v; } catch (e) { return null; } };
  const keep = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { } };

  function parse() { const h = (location.hash || '#home').slice(1) || 'home'; const m = h.match(/^(recipe|edit)-(.+)$/); return m ? { route: m[1], arg: m[2] } : { route: h, arg: null }; }

  function render(keepScroll) {
    const { route, arg } = parse(), u = Store.currentUser(), y = window.scrollY;
    if (ACCESS[route]) {
      if (!u) { PublicViews.setAuth({ notice: 'Please log in to continue.', loginError: false }); keep('after-login', location.hash); location.hash = '#login'; return; }
      if (!ACCESS[route].includes(u.role)) { UI.toast('That page belongs to another account type', 'You are back on your own dashboard.', 'err'); location.hash = UI.homeFor(u.role); return; } // EX09
    } else if (!PUBLIC.includes(route)) { draw(route, PublicViews.notFound()); return; }
    if (u && u.must_change_password && route !== 'change-password') { location.hash = '#change-password'; return; } // new staff accounts start with a temporary password
    if ((route === 'login' || route === 'register') && u) { location.hash = UI.homeFor(u.role); return; }
    const V = { home: () => PublicViews.home(), search: () => PublicViews.search(), recipe: () => PublicViews.recipe(arg), saved: () => PublicViews.saved(), profile: () => PublicViews.profile(),
      login: () => PublicViews.authView('login'), register: () => PublicViews.authView('register'), about: () => PublicViews.about(), guidelines: () => PublicViews.guidelines(), privacy: () => PublicViews.privacy(), contact: () => PublicViews.contact(),
      family: () => PublicViews.family(), 'change-password': () => PublicViews.changePassword(), accounts: () => AdminViews.accounts(),
      creator: () => CreatorViews.dashboard(), upload: () => CreatorViews.upload(null), edit: () => CreatorViews.upload(arg),
      moderation: () => AdminViews.moderation(), data: () => AdminViews.data(), 'admin-messages': () => AdminViews.messages(), 'mod-summary': () => AdminViews.modSummary(), 'creator-activity': () => AdminViews.creatorActivity(),
      demand: () => AdminViews.demand(), 'seasonal-demand': () => AdminViews.seasonalDemand(), 'massy-unmatched': () => AdminViews.massyUnmatched() };
    draw(route, V[route]());
    if (route === 'admin-messages') AdminViews.afterMessagesRender();
    window.scrollTo(0, keepScroll ? y : 0);
  }
  function rerender() { render(true); }
  function draw(route, html) {
    const admin = ADMIN_ROUTES.includes(route);
    document.body.classList.toggle('vines', !admin);
    document.getElementById('app').innerHTML = (admin ? html : UI.header(route) + `<main id="main">${html}</main>` + UI.footer()) + UI.protoTools();
    const h = document.querySelector('h1'); document.title = 'Sunday Lunch' + (route === 'home' || !h ? '' : ' · ' + h.textContent.trim());
    drawCharts();
  }

  /* ---------- charts (Chart.js) ---------- */
  // Chart.js loads only when a page has a chart (Massy pages), which keeps it off every other page (issue I2)
  let chartLoading = false;
  function loadChartJs() {
    if (chartLoading) return; chartLoading = true;
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';
    s.onload = drawCharts; s.onerror = () => { chartLoading = false; }; document.head.appendChild(s);
  }
  function drawCharts() {
    while (charts.length) charts.pop().destroy();
    if (!document.querySelector('canvas[id^="chart-"]')) return;
    if (typeof Chart === 'undefined') return loadChartJs();
    Chart.defaults.font.family = 'Delius, Nunito, sans-serif'; Chart.defaults.color = '#66665E';
    const c1 = document.getElementById('chart-demand');
    if (c1) { const r = AdminViews.rangeOf('demand'), rows = R.ingredientDemand(Store.db, r.from, r.to);
      charts.push(new Chart(c1, { type: 'bar', data: { labels: rows.map(x => x.name), datasets: [{ label: 'Searches', data: rows.map(x => x.searches), backgroundColor: '#3F6B4A', borderRadius: 5 }, { label: 'Saves', data: rows.map(x => x.saves), backgroundColor: '#C9A54A', borderRadius: 5 }] },
        options: { maintainAspectRatio: false, plugins: { legend: { position: 'top', align: 'end' } }, scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: { color: '#ECEAE4' } } } } })); }
    const c2 = document.getElementById('chart-seasonal');
    if (c2) { const r = AdminViews.rangeOf('seasonal'), s = R.seasonalDemand(Store.db, r.from, r.to), col = ['#3F6B4A', '#C9A54A', '#A6453B', '#3C5E7E', '#7A5D16', '#6B8F3A', '#8C1C2B', '#66665E'];
      charts.push(new Chart(c2, { type: 'line', data: { labels: s.weeks.map(w => UI.dNoYear(w)), datasets: s.lines.map((l, n) => ({ label: l.name, data: l.values, borderColor: col[n % 8], backgroundColor: col[n % 8], tension: .3, pointRadius: 2, borderWidth: 2.5 })) },
        options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: true, grid: { color: '#ECEAE4' }, title: { display: true, text: 'Searches and saves per week' } }, x: { grid: { display: false }, title: { display: true, text: 'Week starting' } } } } })); }
  }

  /* ---------- dialogs used by several screens ---------- */
  function visitorSave(r) {
    keep('after-login', location.hash);
    UI.modal(`<div class="eyebrow">Visitor attempts to save</div><h2>Keep this one for your next lime</h2><p>Log in or create a free account to save ${esc(r.title)}.</p><div class="actions"><a class="btn btn-primary btn-serif" href="#login" data-close>Log In</a><a class="btn btn-white btn-serif" href="#register" data-close>Create Account</a></div><button class="link-btn small" data-close style="margin-top:12px">Not now · continue reading</button>`);
  }
  function forgot() {
    const m = UI.modal(`<h2>Let’s get you back in</h2><p class="small">Enter the email you used to join Sunday Lunch. We’ll send a password reset link if an account exists.</p><form class="stack" id="forgot-form"><div class="field"><label>Email address</label><input class="input" name="email" type="email" autofocus></div><div class="actions"><button class="btn btn-primary">Send reset link</button><button type="button" class="btn btn-white" data-close>← Back to Log In</button></div></form>`);
    m.querySelector('form').onsubmit = e => { e.preventDefault(); UI.modal(`<h2>Check your inbox</h2><p class="small">If this email is registered, a reset link is on its way. It expires in 30 minutes.</p><p class="tiny muted">Prototype note: email delivery comes with Supabase Auth in the Final Project. Every test account uses Test@1234.</p><div class="actions"><button class="btn btn-primary" data-close>Back to Log In</button></div>`); };
  }
  function occasionDialog(id) {
    const o = Store.db.occasions.find(x => x.occasion_id === id) || { name: '', date: '', banner_start: '', banner_end: '', description: '', featured: false };
    const m = UI.modal(`<div class="eyebrow">${id ? 'Existing occasion' : 'New occasion'}</div><h2>${id ? 'Edit occasion · ' + esc(o.name) : 'Add occasion'}</h2><form class="stack" id="occ-form">
      <div class="field"><label>Occasion name *</label><input class="input" name="name" value="${esc(o.name)}"></div><div class="field"><label>Occasion date *</label><input class="input" type="date" name="date" value="${o.date || ''}"></div>
      <div class="grid g2" style="gap:12px"><div class="field"><label>Banner starts</label><input class="input" type="date" name="banner_start" value="${o.banner_start || ''}"></div><div class="field"><label>Banner ends</label><input class="input" type="date" name="banner_end" value="${o.banner_end || ''}"></div></div>
      <span class="hint">Leave both banner dates empty to feature the occasion 21 days before its date.</span>
      <div class="field"><label>Home banner headline</label><input class="input" name="banner_title" value="${esc(o.banner_title || '')}"></div><div class="field"><label>Home banner description</label><textarea class="textarea" name="description">${esc(o.description || '')}</textarea></div>
      <label class="check"><input type="checkbox" name="featured" ${o.featured ? 'checked' : ''}>Make this the featured upcoming occasion</label><div class="err-text" id="occ-err"></div>
      <div class="actions"><button class="btn btn-primary btn-serif">${id ? 'Save occasion' : 'Add occasion'}</button><button type="button" class="btn btn-white btn-serif" data-close>Cancel</button></div></form>`, 'mid');
    m.querySelector('form').onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target);
      const r = Store.saveOccasion(id, { name: fd.get('name'), date: fd.get('date'), banner_start: fd.get('banner_start'), banner_end: fd.get('banner_end'), banner_title: fd.get('banner_title'), description: fd.get('description'), featured: !!fd.get('featured') });
      if (!r.ok) { m.querySelector('#occ-err').textContent = r.message; return; } UI.closeModal(); rerender(); UI.toast('Occasion saved', 'The Home banner uses the new dates.'); };
  }
  function stepPhoto(r, n) {
    const s = r.steps[n];
    UI.modal(`<div class="step-photo"><img src="${s.photo}" alt="${esc(s.title)}"><div class="txt"><div class="eyebrow">${esc(r.title)}</div><div class="tiny muted">Step ${n + 1} · ${esc(s.title)}</div><h2 style="margin-top:10px">${esc(s.title)}</h2><p class="small">${esc(s.text)}</p>
      <div class="row" style="margin-top:20px">${n > 0 && r.steps[n - 1].photo ? `<button class="btn btn-white btn-sm" data-action="step-photo" data-id="${r.recipe_id}" data-n="${n - 1}">← Step ${n}</button>` : ''}${r.steps[n + 1] && r.steps[n + 1].photo ? `<button class="btn btn-white btn-sm" data-action="step-photo" data-id="${r.recipe_id}" data-n="${n + 1}">Step ${n + 2} →</button>` : ''}<button class="btn btn-primary btn-sm" data-close>Close</button></div></div></div>`, 'wide');
    document.querySelector('#modal .modal').style.padding = '0'; document.querySelector('#modal .modal').style.overflow = 'hidden';
  }

  /* ---------- clicks ---------- */
  function onClick(e) {
    const act = e.target.closest('[data-action]'), go = e.target.closest('[data-go]');
    if (!act && go) { location.hash = go.dataset.go; return; }
    if (!e.target.closest('.user-menu')) document.querySelectorAll('.menu.open').forEach(m => m.classList.remove('open'));
    if (!e.target.closest('.chip-box')) hideSuggest();
    if (Search.sortOpen && !e.target.closest('.sort-wrap')) { Search.sortOpen = false; rerender(); }
    if (!act) return;
    const a = act.dataset.action, d = act.dataset, u = Store.currentUser(), db = Store.db;
    const H = {
      menu: () => document.getElementById('user-menu').classList.toggle('open'),
      logout: () => { Store.logout(); Search.basket = []; location.hash = '#home'; render(); UI.toast('You have signed out', ''); },
      'proto-toggle': () => document.getElementById('proto-panel').classList.toggle('open'),
      'quick-login': () => { Store.logout(); const r = Store.login(d.email, 'Test@1234'); const target = UI.homeFor(r.user.role); if (location.hash === target) render(); else location.hash = target; UI.toast('Signed in as ' + esc(r.user.full_name), UI.roleLabel[r.user.role]); },
      'set-date': () => { const v = document.getElementById('proto-date').value; if (v) { Store.setToday(v); rerender(); UI.toast('Prototype date set to ' + UI.dLong(v), 'The seasonal banner and reports use this date.'); } },
      'clear-date': () => { Store.setToday(null); rerender(); UI.toast('Prototype date back to today', ''); },
      'reset-data': () => { UI.modal(`<h2>Reset sample data?</h2><p class="small">This removes every change made in this browser, signs you out and restores the original recipes, accounts and history.</p><div class="actions"><button class="btn btn-danger" id="do-reset">Reset data</button><button class="btn btn-white" data-close>Cancel</button></div>`);
        document.getElementById('do-reset').onclick = () => { Store.reset(); Search.basket = []; Search.notice = null; CreatorViews.reset(); UI.closeModal(); location.hash = '#home'; render(); UI.toast('Sample data restored', ''); }; },
      // search
      mode: () => { Search.mode = d.mode; Search.notice = null; Search.sort = d.mode === 'dish' ? 'saves' : 'match'; rerender(); focusSearch(); },
      'chip-remove': () => { Search.basket.splice(Number(d.n), 1); Search.notice = null; rerender(); focusSearch(); },
      'accept-suggest': () => { Search.notice = null; PublicViews.addTerm(d.term); const last = Search.basket[Search.basket.length - 1]; if (last && last.name === d.term) last.term = d.orig; rerender(); focusSearch(); },
      'pick-suggest': () => { PublicViews.addTerm(d.name); rerender(); focusSearch(); },
      'run-search': () => { if (Search.mode === 'dish') { const x = document.getElementById('dish'); Search.dish = x ? x.value : ''; } PublicViews.runSearch(); },
      'apply-filters': () => { Search.filters = { ...Search.draft }; rerender(); },
      'clear-filters': () => { Search.filters = { maxTime: '', vegetarian: false, dairyFree: false, glutenFree: false, occasion: '', category: '' }; Search.draft = { ...Search.filters }; rerender(); },
      'focus-term': () => { Search.mode = 'ingredients'; rerender(); focusSearch(); },
      'sort-toggle': () => { Search.sortOpen = !Search.sortOpen; rerender(); },
      sort: () => { Search.sort = d.sort; Search.sortOpen = false; rerender(); },
      'home-chip': () => { PublicViews.setHomeChip(d.k); rerender(); },
      'browse-occ': () => browse({ occasion: d.occ }), 'browse-popular': () => browse({}), 'browse-all': () => { e.preventDefault(); browse({}); },
      'browse-cat': () => { e.preventDefault(); browse({ category: d.cat }); },
      // recipes
      save: () => {
        const r = db.recipes.find(x => x.recipe_id === d.id);
        if (!u) return visitorSave(r);
        if (!['home_cook', 'creator'].includes(u.role)) return UI.toast('Saving is for home cook and creator accounts', '', 'err');
        const res = Store.toggleSave(u.user_id, d.id); rerender();
        if (res.saved) UI.toast('Saved to your recipes', 'Find it anytime under Saved recipes.'); else UI.toast('Removed from your saved recipes', 'The original recipe stays published.');
      },
      'unsave-confirm': () => { const r = db.recipes.find(x => x.recipe_id === d.id);
        UI.modal(`<h2>Remove ${esc(r.title)}?</h2><p class="small">This recipe will leave your saved collection. You can always find it again in Discover.</p><div class="actions"><button class="btn btn-white" data-close>Keep recipe</button><button class="btn btn-primary" id="do-unsave">Remove recipe</button></div><p class="tiny muted">Only your saved copy is removed; the original recipe stays published.</p>`);
        document.getElementById('do-unsave').onclick = () => { Store.toggleSave(u.user_id, d.id); UI.closeModal(); rerender(); UI.toast(esc(r.title) + ' removed', 'Only your saved copy was removed.'); }; },
      unit: () => { PublicViews.setUnit(d.unit); rerender(); },
      'step-photo': () => stepPhoto(db.recipes.find(x => x.recipe_id === d.id), Number(d.n)),
      // accounts
      'fill-login': () => { if (location.hash !== '#login') { location.hash = '#login'; setTimeout(() => { document.getElementById('l-email').value = d.email; document.getElementById('l-pass').value = 'Test@1234'; }, 50); return; } document.getElementById('l-email').value = d.email; document.getElementById('l-pass').value = 'Test@1234'; },
      forgot: () => { e.preventDefault(); forgot(); },
      'reg-set': () => { const st = PublicViews.auth(); PublicViews.setAuth({ values: { ...st.values, ...formValues('register'), [d.k]: d.v } }); rerender(); },
      'email-vis': () => { const p = PublicViews.profileState(); Object.assign(p, formProfile(), { email_visible: d.v === '1', saved: false }); rerender(); },
      'pref-unit': () => { const p = PublicViews.profileState(); Object.assign(p, formProfile(), { unit: d.unit }); rerender(); },
      'save-unit': () => { const p = PublicViews.profileState(); Store.updateProfile(u.user_id, { unit_preference: p.unit }); PublicViews.setUnit(null); UI.toast('Preferences saved', `${p.unit === 'metric' ? 'Metric' : 'Imperial'} is now your default measurement setting. Local measures will still appear beside weights.`); },
      'switch-creator': () => { UI.modal(`<h2>Ready to share your Sunday special?</h2><p class="small">Your account will become a Content creator account. Your profile, unit preference and saved recipes won’t change.</p><p class="tiny muted">Uploads are reviewed before publication. A verified badge is earned after 5 published recipes and 25 community saves.</p><div class="actions"><button class="btn btn-white" data-close>Stay a home cook</button><button class="btn btn-primary" id="do-switch">Confirm creator account</button></div>`);
        document.getElementById('do-switch').onclick = () => { Store.switchToCreator(u.user_id); UI.closeModal(); location.hash = '#creator'; UI.toast('Welcome to the Creator kitchen', 'Share your first recipe when you’re ready.'); }; },
      'contact-topic': () => PublicViews.setContactTopic(d.topic),
      // carousel
      'car-go': () => Carousel.go(Number(d.n)), 'car-prev': () => Carousel.step(-1), 'car-next': () => Carousel.step(1), 'car-pause': () => Carousel.togglePause(),
      // families
      'fam-leave': () => { UI.modal(`<h2>Leave your family?</h2><p class="small">You will stop seeing family recipes from your family and its connected families. Recipes you shared stay with the family.</p><div class="actions"><button class="btn btn-danger" id="do-leave">Leave family</button><button class="btn btn-white" data-close>Stay</button></div>`);
        document.getElementById('do-leave').onclick = () => { const r = Store.leaveFamily(u.user_id); UI.closeModal(); if (!r.ok) return UI.toast(esc(r.message), '', 'err'); rerender(); UI.toast('You left the family', 'You can join or start a family at any time.'); }; },
      'fam-remove': () => { const m = db.users.find(x => x.user_id === d.id);
        UI.modal(`<h2>Remove ${esc(m.full_name)}?</h2><p class="small">They will stop seeing your family’s recipes and those of connected families.</p><div class="actions"><button class="btn btn-danger" id="do-rm">Remove member</button><button class="btn btn-white" data-close>Cancel</button></div>`);
        document.getElementById('do-rm').onclick = () => { const r = Store.removeMember(u.user_id, d.id); UI.closeModal(); if (!r.ok) return UI.toast(esc(r.message), '', 'err'); rerender(); UI.toast(esc(m.full_name) + ' removed', ''); }; },
      'fam-owner': () => { const r = Store.makeOwner(u.user_id, d.id); if (!r.ok) return UI.toast(esc(r.message), '', 'err'); rerender(); UI.toast(esc(r.member.full_name) + ' now owns the family', 'They can add connections and remove members.'); },
      'fam-accept': () => { const r = Store.respondConnection(u.user_id, d.id, true); if (!r.ok) return UI.toast(esc(r.message), '', 'err'); rerender(); UI.toast('Families connected', 'You and the ' + esc(r.other.name) + ' can now see each other’s family recipes.'); },
      'fam-decline': () => { const r = Store.respondConnection(u.user_id, d.id, false); if (!r.ok) return UI.toast(esc(r.message), '', 'err'); rerender(); UI.toast('Request declined', 'No recipes were shared.'); },
      'fam-disconnect': () => { const o = db.families.find(f => f.family_id === d.id);
        UI.modal(`<h2>Disconnect from the ${esc(o.name)}?</h2><p class="small">Both families stop seeing each other’s family recipes straight away.</p><div class="actions"><button class="btn btn-danger" id="do-dc">Disconnect</button><button class="btn btn-white" data-close>Cancel</button></div>`);
        document.getElementById('do-dc').onclick = () => { Store.disconnect(u.user_id, d.id); UI.closeModal(); rerender(); UI.toast('Families disconnected', ''); }; },
      'fam-copy': () => { try { navigator.clipboard.writeText(d.code); } catch (err) { } UI.toast('Family code copied', 'Share ' + esc(d.code) + ' only with people you trust.'); },
      'vis-set': () => { const f = CreatorViews.current(); f.visibility = d.v; rerender(); },
      // creator
      'kitchen-filter': () => { CreatorViews.setTableFilter(d.k); rerender(); },
      'return-view': () => CreatorViews.returnView(d.id), compose: () => CreatorViews.compose(), thread: () => CreatorViews.thread(d.id),
      'ing-add': () => { CreatorViews.current().ingredients.push({ name: '', quantity: '', unit: 'g', is_core: false, note: '', household: '' }); rerender(); },
      'ing-remove': () => { const f = CreatorViews.current(); if (f.ingredients.length > 1) f.ingredients.splice(Number(d.n), 1); rerender(); },
      'step-add': () => { CreatorViews.current().steps.push({ title: '', text: '', photo: null }); rerender(); },
      'step-remove': () => { const f = CreatorViews.current(); if (f.steps.length > 1) f.steps.splice(Number(d.n), 1); rerender(); },
      'no-allergens': () => { const f = CreatorViews.current(); f.no_allergens = act.checked; if (act.checked) f.allergens = []; rerender(); },
      'occ-toggle': () => { const f = CreatorViews.current(); f.occasions = f.occasions.includes(d.occ) ? f.occasions.filter(o => o !== d.occ) : [...f.occasions, d.occ]; rerender(); },
      confirm: () => { CreatorViews.current().confirm = act.checked; },
      'use-suggest': () => { const inp = act.closest('.ing-row').querySelector('[data-k="name"]'); inp.value = R.normalizeTerm(d.name).replace(/^./, c => c.toUpperCase()); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); },
      // administrator
      'select-review': () => { AdminViews.set({ selected: d.id }); rerender(); setTimeout(() => { const r = document.getElementById('review'); if (r) r.scrollIntoView({ behavior: 'smooth' }); }, 30); },
      publish: () => { const r = Store.moderate(u.user_id, d.id, 'Published'); if (!r.ok) return UI.toast(esc(r.message), '', 'err');
        AdminViews.set({ selected: null }); rerender(); UI.toast('Recipe published', 'It now appears in search and counts toward the creator’s badge.');
        if (r.becameEligible) setTimeout(() => UI.toast('A creator just became eligible', 'Confirm their badge under Creators ready for recognition.'), 900); },
      return: () => { const dr = AdminViews.draft(); const r = Store.moderate(u.user_id, d.id, 'Returned', dr.reason, dr.category); if (!r.ok) return UI.toast(esc(r.message), '', 'err');
        AdminViews.set({ selected: null }); rerender(); UI.toast('Recipe returned to the creator', 'Your reason appears on their Creator kitchen.'); },
      'confirm-badge': () => { const c = db.users.find(x => x.user_id === d.id), t = R.creatorTotals(db, d.id);
        UI.modal(`<div class="eyebrow">Confirm Badge · eligible creator</div><h2>Good cooking earns its name</h2><p>${esc(c.full_name)}</p><div class="grid g2" style="gap:12px"><div class="stat"><div class="k">Published recipes</div><div class="v">${t.published} / 5</div><div class="s">Recipe goal met</div></div><div class="stat"><div class="k">Community saves</div><div class="v">${t.saves} / 25</div><div class="s">Save goal met</div></div></div><div class="actions"><button class="btn btn-primary btn-serif" id="do-badge">Confirm Badge</button><button class="btn btn-white btn-serif" data-close>Cancel</button></div>`);
        document.getElementById('do-badge').onclick = () => { const r = Store.confirmBadge(u.user_id, d.id); if (!r.ok) return UI.toast(esc(r.message), '', 'err');
          UI.modal(`<div class="center"><span style="display:inline-block;width:48px;color:var(--gold-text)">${I.badge}</span><h2>Verified creator badge confirmed</h2><p class="small">Confirmed by ${esc(u.full_name)} on ${UI.dLong(UI.iso(Store.today()))}. The badge now appears on ${esc(UI.first(c.full_name))}’s profile and recipes.</p><span class="verified">✓ Verified creator</span><div class="actions" style="justify-content:center"><button class="btn btn-primary" data-close>Badge confirmed</button></div></div>`); rerender(); }; },
      'open-msg': () => { AdminViews.set({ openMsg: d.id }); if (location.hash !== '#admin-messages') location.hash = '#admin-messages'; else rerender(); },
      'msg-filter': () => { AdminViews.set({ msgFilter: d.k }); rerender(); },
      'send-reply': () => { const r = Store.replyMessage(d.id, document.getElementById('reply-text').value); if (!r.ok) return UI.toast(esc(r.message), '', 'err'); const name = (db.users.find(x => x.user_id === r.message.creator_id) || {}).full_name;
        AdminViews.set({ replyDraft: '' }); rerender(); UI.toast('Reply sent to ' + esc(name), 'The thread now shows a sent reply and the status is updated to Read.'); },
      'cancel-reply': () => { AdminViews.set({ replyDraft: '' }); rerender(); },
      'edit-ing': () => { AdminViews.set({ editing: d.id || '' }); rerender(); setTimeout(() => { const x = document.getElementById('ing-edit'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 30); },
      'ed-add-variant': () => { const ed = AdminViews.edit(); const v = R.normalizeTerm(document.getElementById('ed-variant').value); ed.local_name = document.getElementById('ed-name').value; if (!v) return;
        const st = AdminViews.state(), owner = db.ingredient_variants.find(x => x.variant_name === v && x.ingredient_id !== st.editing);
        if (owner) { AdminViews.set({ editErr: { field: 'variant', variant: v, owner: db.ingredients.find(i => i.ingredient_id === owner.ingredient_id) } }); ed.newVariant = v; rerender(); return; }
        if (!ed.variants.includes(v)) ed.variants.push(v); ed.newVariant = ''; AdminViews.set({ editErr: null }); rerender(); },
      'ed-del-variant': () => { AdminViews.edit().variants.splice(Number(d.n), 1); rerender(); },
      'ed-cancel': () => { AdminViews.set({ editing: null }); rerender(); },
      'ed-save': () => { const ed = AdminViews.edit(), st = AdminViews.state(); ed.local_name = document.getElementById('ed-name').value; ed.is_restricted = document.getElementById('ed-restricted').checked;
        const r = Store.saveIngredient(st.editing, { local_name: ed.local_name, variants: ed.variants, is_restricted: ed.is_restricted, admin_id: u.user_id });
        if (!r.ok) { AdminViews.set({ editErr: r }); rerender(); return; }
        AdminViews.set({ editing: null }); rerender(); UI.toast('Local names updated', `${esc(r.ingredient.local_name)} and its spelling variants are saved. Searches for ${esc(ed.variants.slice(0, 3).join(', ') || r.ingredient.local_name)} now use the same canonical ingredient.${r.relinked ? ' ' + r.relinked + ' past searches now count toward it.' : ''}`); },
      'map-unm': () => { const sel = document.querySelector(`[data-unm="${CSS.escape(d.term)}"]`); if (!sel.value) return UI.toast('Choose an ingredient first', '', 'err');
        const ing = db.ingredients.find(i => i.ingredient_id === sel.value), variants = db.ingredient_variants.filter(v => v.ingredient_id === ing.ingredient_id).map(v => v.variant_name);
        const r = Store.saveIngredient(ing.ingredient_id, { local_name: ing.local_name, variants: [...variants, d.term], is_restricted: ing.is_restricted, admin_id: u.user_id });
        rerender(); UI.toast(r.ok ? `“${esc(d.term)}” now finds ${esc(ing.local_name)}` : esc(r.message), r.ok ? r.relinked + ' past searches moved into the demand totals.' : '', r.ok ? '' : 'err'); },
      'edit-occ': () => occasionDialog(d.id)
    };
    if (H[a]) H[a]();
  }
  function browse(f) { Search.mode = 'dish'; Search.dish = ''; Search.sort = 'saves'; Search.filters = { maxTime: '', vegetarian: false, dairyFree: false, glutenFree: false, occasion: '', category: '', ...f }; Search.draft = { ...Search.filters }; Search.notice = null; if (location.hash === '#search') rerender(); else location.hash = '#search'; }
  function formValues(kind) { const f = document.querySelector(`[data-form="${kind}"]`); if (!f) return {}; const fd = new FormData(f); const o = {}; fd.forEach((v, k) => { o[k] = v; }); if (kind === 'register') o.consent = !!fd.get('consent'); delete o.password; delete o.confirm_password; return o; }
  function formProfile() { const f = document.querySelector('[data-form="profile"]'); if (!f) return {}; const fd = new FormData(f); return { full_name: fd.get('full_name'), email: fd.get('email'), bio: fd.get('bio') }; }

  /* ---------- typing ---------- */
  let hi = -1, deb;
  function focusSearch() { const t = document.getElementById('term') || document.getElementById('dish'); if (t && !t.disabled) t.focus(); }
  function hideSuggest() { const s = document.getElementById('suggest'); if (s) { s.hidden = true; s.innerHTML = ''; } hi = -1; }
  function showSuggest(text) {
    const s = document.getElementById('suggest'); if (!s) return; const list = PublicViews.suggestions(text);
    if (!list.length) return hideSuggest();
    s.innerHTML = list.map((x, n) => `<button type="button" data-action="pick-suggest" data-name="${esc(x.i.local_name)}" class="${n === hi ? 'hi' : ''}">${esc(x.i.local_name)}${x.aka ? `<span class="aka">Also known as: ${esc(x.aka)}</span>` : ''}</button>`).join('') + '<div class="tiny muted" style="padding:6px 12px">Select a suggestion to use the local ingredient name.</div>';
    s.hidden = false;
  }
  function onKeydown(e) {
    if (e.target.id === 'term') {
      const s = document.getElementById('suggest'), items = s && !s.hidden ? [...s.querySelectorAll('button')] : [];
      if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); hi = (hi + 1) % items.length; items.forEach((b, n) => b.classList.toggle('hi', n === hi)); return; }
      if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); hi = (hi - 1 + items.length) % items.length; items.forEach((b, n) => b.classList.toggle('hi', n === hi)); return; }
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); const v = hi >= 0 && items[hi] ? items[hi].dataset.name : e.target.value; if (!v.trim()) { if (e.key === 'Enter') PublicViews.runSearch(); return; } PublicViews.addTerm(v); rerender(); focusSearch(); return; }
      if (e.key === 'Backspace' && !e.target.value && Search.basket.length) { Search.basket.pop(); rerender(); focusSearch(); }
    }
    if (e.key === 'Escape') { UI.closeModal(); hideSuggest(); }
  }
  function onInput(e) {
    const t = e.target, f = CreatorViews.current();
    if (t.id === 'term') { hi = -1; return showSuggest(t.value); }
    if (t.id === 'dish') { Search.dish = t.value; return; }
    if (t.id === 'saved-q') { PublicViews.setSaved(t.value); clearTimeout(deb); deb = setTimeout(() => { rerender(); const x = document.getElementById('saved-q'); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 250); return; }
    if (t.id === 'name-filter') { AdminViews.set({ nameFilter: t.value }); clearTimeout(deb); deb = setTimeout(() => { rerender(); const x = document.getElementById('name-filter'); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 250); return; }
    if (t.id === 'rv-reason') { AdminViews.draft().reason = t.value; document.getElementById('return-btn').disabled = !R.canReturn(t.value); return; }
    if (t.id === 'reply-text') { AdminViews.set({ replyDraft: t.value }); return; }
    if (t.id === 'ed-variant') { AdminViews.edit().newVariant = t.value; return; }
    if (f && t.dataset.bind) { f[t.dataset.bind] = t.value; if (t.dataset.bind === 'prep_mins' || t.dataset.bind === 'cook_mins') { const tl = document.getElementById('total-line'); if (tl) tl.textContent = `Total time: ${(Number(f.prep_mins) || 0) + (Number(f.cook_mins) || 0)} minutes · By ${Store.currentUser().full_name}`; } return; }
    if (f && t.dataset.ing != null) { f.ingredients[Number(t.dataset.ing)][t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; return; }
    if (f && t.dataset.step != null) { f.steps[Number(t.dataset.step)][t.dataset.k] = t.value; return; }
  }
  function onChange(e) {
    const t = e.target, f = CreatorViews.current(), u = Store.currentUser();
    if (t.dataset.draft) { Search.draft[t.dataset.draft] = t.type === 'checkbox' ? t.checked : t.value; return; }
    if (t.id === 'saved-sort') { PublicViews.setSaved(undefined, t.value); return rerender(); }
    if (t.id === 'queue-filter') { AdminViews.set({ queueFilter: t.value }); return rerender(); }
    if (t.dataset.range) { AdminViews.setRange(t.dataset.range, t.value); return rerender(); }
    if (t.id === 'rv-cat') { AdminViews.draft().category = t.value; return; }
    if (t.dataset.flag != null) { const sel = AdminViews.state().selected; Store.resolveFlag(sel, Number(t.dataset.flag), t.checked, u.user_id); return rerender(); }
    if (t.id === 'ed-restricted') { const ed = AdminViews.edit(); ed.is_restricted = t.checked; ed.local_name = document.getElementById('ed-name').value; return rerender(); }
    if (f && t.dataset.ing != null) { f.ingredients[Number(t.dataset.ing)][t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value;
      if (t.dataset.k === 'name') { const h = document.querySelector(`[data-hint="${t.dataset.ing}"]`); if (h) h.innerHTML = CreatorViews.locHint(t.value); }
      if (t.dataset.k === 'is_core') rerender(); return; }
    if (f && t.dataset.allergen) { f.allergens = t.checked ? [...f.allergens, t.dataset.allergen] : f.allergens.filter(a => a !== t.dataset.allergen); return; }
    if (f && t.id === 'u-image' && t.files[0]) { readImage(t.files[0], img => { f.image = img; delete f.errors.image; if (img.size > R.RULES.MAX_IMAGE_BYTES) f.errors.image = 'too large'; rerender(); }); return; }
    if (f && t.dataset.stepPhoto != null && t.files[0]) { if (t.files[0].size > R.RULES.MAX_IMAGE_BYTES) return UI.toast('This photo is a little too large', 'Step photos must be 2 MB or smaller.', 'err'); readImage(t.files[0], img => { f.steps[Number(t.dataset.stepPhoto)].photo = img.dataUrl; rerender(); }); }
  }
  function readImage(file, cb) {
    const out = { name: file.name, size: file.size, dataUrl: null };
    if (file.size > R.RULES.MAX_IMAGE_BYTES || !/image\/(png|jpe?g)/.test(file.type)) { if (!/image\/(png|jpe?g)/.test(file.type)) out.size = R.RULES.MAX_IMAGE_BYTES + 1; return cb(out); } // EX02: refused before upload, form kept
    const fr = new FileReader(); fr.onload = () => { out.dataUrl = fr.result; cb(out); }; fr.readAsDataURL(file);
  }

  /* ---------- form submits ---------- */
  function onSubmit(e) {
    const form = e.target.closest('[data-form]'); if (!form) return; e.preventDefault();
    const kind = form.dataset.form, fd = new FormData(form), u = Store.currentUser();
    if (kind === 'dish') { Search.dish = document.getElementById('dish').value; PublicViews.runSearch(); }
    if (kind === 'login') {
      const r = Store.login(fd.get('email'), fd.get('password'));
      if (!r.ok) { PublicViews.setAuth({ loginError: true, notice: '', values: { loginEmail: fd.get('email') } }); return rerender(); }
      PublicViews.setAuth({ loginError: false, notice: '', values: {}, errors: {} }); const back = take('after-login');
      location.hash = back && back !== '#login' ? back : UI.homeFor(r.user.role); UI.toast('Welcome back, ' + esc(UI.first(r.user.full_name)), 'Your saved recipes are waiting for you.');
    }
    if (kind === 'register') {
      const st = PublicViews.auth(), v = { full_name: fd.get('full_name'), email: fd.get('email'), password: fd.get('password'), role: st.values.role || 'home_cook', unit_preference: st.values.unit_preference || 'metric', consent: !!fd.get('consent'), confirm_password: fd.get('confirm_password') };
      const r = Store.register(v);
      if (!r.ok) { PublicViews.setAuth({ values: { ...v, password: '' }, errors: r.errors }); return rerender(); }
      PublicViews.setAuth({ values: {}, errors: {} }); location.hash = UI.homeFor(r.user.role); UI.toast('Welcome to the table, ' + esc(UI.first(r.user.full_name)), `Account type: ${UI.roleLabel[r.user.role]} · Units: ${r.user.unit_preference === 'metric' ? 'Metric' : 'Imperial'} · Consent accepted`);
    }
    if (kind === 'profile') {
      const p = PublicViews.profileState(), r = Store.updateProfile(u.user_id, { full_name: fd.get('full_name'), email: fd.get('email'), bio: fd.get('bio'), email_visible: p.email_visible });
      if (!r.ok) return UI.toast(esc(r.message), '', 'err');
      Object.assign(p, { full_name: fd.get('full_name'), email: fd.get('email'), bio: fd.get('bio'), saved: true }); rerender(); UI.toast('Profile changes saved', p.email_visible ? 'Your email is visible on your public profile.' : 'Your email stays private on your public profile.');
    }
    if (kind === 'upload') {
      const f = CreatorViews.current(), r = Store.saveRecipe(u.user_id, f, f.id);
      if (!r.ok) { f.errors = r.errors; rerender(); setTimeout(() => { const x = document.getElementById('form-errors'); if (x) x.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 30); return; }
      CreatorViews.reset(); location.hash = r.recipe.status === 'Family' && u.role === 'home_cook' ? '#family' : '#creator'; setTimeout(() => CreatorViews.submitted(r.recipe), 60);
    }
    if (kind === 'fam-create') { const r = Store.createFamily(u.user_id, fd.get('name')); if (!r.ok) return UI.toast(esc(r.message), '', 'err'); rerender(); UI.toast('Your family is set up', 'Share the family code ' + esc(r.family.invite_code) + ' with the people in your household.'); }
    if (kind === 'fam-join') { const r = Store.joinFamily(u.user_id, fd.get('code')); if (!r.ok) return UI.toast(esc(r.message), '', 'err'); rerender(); UI.toast('Welcome to the ' + esc(r.family.name), 'Family recipes now appear on your Family table.'); }
    if (kind === 'fam-connect') { const r = Store.requestConnection(u.user_id, fd.get('code')); if (!r.ok) return UI.toast(esc(r.message), '', 'err'); rerender(); UI.toast('Connection request sent', 'Recipes are shared once the owner of the ' + esc(r.other.name) + ' accepts.'); }
    if (kind === 'staff') { const r = Store.createStaffAccount(u.user_id, { full_name: fd.get('full_name'), email: fd.get('email'), role: fd.get('role') });
      AdminViews.set({ staffErr: r.ok ? {} : r.errors, staffVals: r.ok ? {} : { full_name: fd.get('full_name'), email: fd.get('email'), role: fd.get('role') } }); rerender();
      if (r.ok) UI.toast('Account created for ' + esc(r.user.full_name), 'Temporary password: password. They must change it when they first sign in.'); }
    if (kind === 'change-password') { const r = Store.changePassword(u.user_id, fd.get('current'), fd.get('next'), fd.get('confirm'));
      if (!r.ok) { PublicViews.setPwErrors(r.errors); return rerender(); } PublicViews.setPwErrors({}); location.hash = UI.homeFor(u.role); UI.toast('Password updated', 'Use your new password next time you sign in.'); }
    if (kind === 'contact') {
      const missing = ['name', 'email', 'subject', 'message'].filter(k => !String(fd.get(k) || '').trim());
      if (missing.length) { document.getElementById('contact-err').textContent = 'Please complete: ' + missing.join(', ') + '.'; return; }
      form.reset(); document.getElementById('contact-err').textContent = ''; UI.toast('Message sent', 'Thanks for getting in touch. In this prototype the message stays on this device.');
    }
  }

  function start() {
    Store.load();
    document.addEventListener('click', onClick); document.addEventListener('keydown', onKeydown); document.addEventListener('input', onInput);
    document.addEventListener('change', onChange); document.addEventListener('submit', onSubmit); window.addEventListener('hashchange', () => render(false));
    render();
    Carousel.start();
  }
  return { start, render, rerender };
})();
document.addEventListener('DOMContentLoaded', App.start);
