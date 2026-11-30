/* Sunday Lunch – public and home cook screens (Home, Search Results, Recipe, Saved, Profile, Log in, information pages) */

const Search = { mode: 'ingredients', basket: [], dish: '', filters: { maxTime: '', vegetarian: false, dairyFree: false, glutenFree: false, occasion: '' }, draft: null, sort: 'match', notice: null, sortOpen: false };

const PublicViews = (() => {
  const R = SundayRules, { esc, I } = UI;
  const HOME_CHIPS = [['', 'All dishes'], ['One-pot favourites', 'One-pot favourites'], ['Sides & provisions', 'Sides & provisions'], ['meatfree', 'Meat-free'], ['Drinks & sweets', 'Drinks & sweets'], ['Curries & stews', 'Curries & stews'], ['Snacks & street food', 'Snacks & street food'], ['Bakes & roasts', 'Bakes & roasts']];
  let homeChip = '';

  /* ---------- ingredient box shared by Home and Search Results ---------- */
  function chipBox() {
    const full = Search.basket.length >= R.RULES.MAX_INGREDIENTS;
    return `<div class="chip-box" id="chip-box">${Search.basket.map((c, n) => `<span class="chip">${esc(c.name)}<button data-action="chip-remove" data-n="${n}" aria-label="Remove ${esc(c.name)}">×</button></span>`).join('')}
      <input id="term" autocomplete="off" placeholder="${full ? 'Remove one to add another' : 'Add an ingredient…'}" ${full ? 'disabled' : ''} aria-label="Add an ingredient"><div id="suggest" class="suggest" hidden></div></div>`;
  }
  function noticeHtml() {
    const n = Search.notice; if (!n) return '';
    if (n.kind === 'unmatched') return `<div class="note gold" style="margin-top:12px">${I.info}<div><b>We don’t recognize “${esc(n.term)}”</b>Try a local spelling or choose a suggestion. This term hasn’t been added to your ingredients.
      ${n.suggestion ? `<div style="margin-top:8px">Did you mean <button class="btn btn-soft btn-sm" data-action="accept-suggest" data-term="${esc(n.suggestion)}" data-orig="${esc(n.term)}">${esc(n.suggestion)}</button>?</div>` : ''}
      ${Search.basket.length ? `<div class="tiny" style="margin-top:8px">Search can continue with the recognized ingredient${Search.basket.length > 1 ? 's' : ''}: ${Search.basket.map(c => esc(c.name)).join(', ')}.</div>` : ''}</div></div>`;
    if (n.kind === 'limit') return `<div class="note gold" style="margin-top:12px">${I.info}<div><b>Your basket has 10 ingredients</b>Remove one ingredient before adding ${esc(n.term)}. Your current ingredients are kept.</div></div>`;
    return `<div class="note red" style="margin-top:12px">${I.alert}<div>${esc(n.text)}</div></div>`;
  }
  function modeToggle() {
    return `<div class="seg" role="group" aria-label="Search type"><button class="${Search.mode === 'ingredients' ? 'on' : ''}" data-action="mode" data-mode="ingredients">Ingredients</button><button class="${Search.mode === 'dish' ? 'on' : ''}" data-action="mode" data-mode="dish">Dish Name</button></div>`;
  }
  function dishBox() { return `<form data-form="dish" class="chip-box" style="flex-wrap:nowrap"><input id="dish" value="${esc(Search.dish)}" placeholder="Search by dish name, like macaroni pie" aria-label="Dish name"></form>`; }

  function suggestions(text) {
    const db = Store.db, t = R.normalizeTerm(text); if (t.length < 2) return [];
    const out = [];
    db.ingredients.forEach(i => {
      if (i.category === 'Pantry') return;
      const vs = db.ingredient_variants.filter(v => v.ingredient_id === i.ingredient_id);
      const hit = vs.find(v => v.variant_name.startsWith(t));
      if (i.local_name.startsWith(t) || hit) out.push({ i, aka: vs.map(v => v.variant_name).slice(0, 3).join(', ') });
    });
    return out.slice(0, 6);
  }
  function addTerm(term) {
    const db = Store.db; term = String(term || '').replace(/,/g, ' ').trim(); if (!term) return;
    const m = R.localizeTerm(term, db.ingredients, db.ingredient_variants);
    if (m.status === 'matched') {
      const ok = R.canAddIngredient(Search.basket.map(c => c.id), m.ingredient.ingredient_id);
      if (!ok.ok) { Search.notice = ok.code === 'LIMIT' ? { kind: 'limit', term: m.ingredient.local_name } : { kind: 'error', text: ok.message }; return; }
      Search.basket.push({ id: m.ingredient.ingredient_id, name: m.ingredient.local_name, term: R.normalizeTerm(term) }); Search.notice = null;
    } else {
      Store.logSearch(term, null); // unmatched terms feed the Unmatched Search Report
      Search.notice = { kind: 'unmatched', term: R.normalizeTerm(term), suggestion: m.suggestion ? m.suggestion.local_name : null };
    }
  }
  function runSearch() {
    if (Search.mode === 'ingredients') {
      const t = document.getElementById('term'); if (t && t.value.trim()) addTerm(t.value);
      if (!Search.basket.length) { Search.notice = { kind: 'error', text: 'Add at least one ingredient to find recipes.' }; App.rerender(); return; }
      Search.basket.forEach(c => Store.logSearch(c.term, c.id)); // FR4: every search is logged without a user identifier
    }
    if (location.hash !== '#search') location.hash = '#search'; else App.rerender();
  }

  /* ---------- Home ---------- */
  function home() {
    const db = Store.db, today = Store.today();
    const feat = R.seasonalFeature(db, today);
    const pelau = db.recipes.find(r => r.recipe_id === 'r_pelau' && r.status === 'Published') || db.recipes.find(r => r.status === 'Published');
    let list = db.recipes.filter(r => r.status === 'Published');
    if (homeChip === 'meatfree') list = list.filter(r => R.isVegetarian(db, r)); else if (homeChip) list = list.filter(r => r.category === homeChip);
    list = list.sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0) || b.save_count - a.save_count).slice(0, 6);
    const banner = feat.mode === 'occasion'
      ? `<div class="coming">${I.spark.replace('<svg', '<svg class="spark"')}<div style="flex:1"><div class="eyebrow">Coming up · ${UI.dLong(feat.occasion.date).toUpperCase()}</div><h2>${esc(feat.occasion.banner_title || feat.occasion.name)}</h2><p>${esc(feat.occasion.description)}</p></div>
          <button class="btn btn-white" data-action="browse-occ" data-occ="${feat.occasion.occasion_id}">→ Explore ${esc(feat.occasion.name)} recipes</button></div>`
      : `<div class="coming">${I.spark.replace('<svg', '<svg class="spark"')}<div style="flex:1"><div class="eyebrow">Popular this week</div><h2>See what’s on the fire</h2><p>Find a new favourite among the pots our home cooks have on the fire.</p></div>
          <button class="btn btn-white" data-action="browse-popular">→ ${esc(feat.recipes[0] ? feat.recipes[0].title : 'Browse recipes')}</button></div>`;
    return `<div class="wrap"><section class="hero"><div><h1>Come nah, something good cooking!</h1><p class="lead">Make a good pot with recipes from kitchens across Trinidad &amp; Tobago.</p>
        <div class="search-panel"><h2>What can I cook?</h2>${modeToggle()}${Search.mode === 'ingredients' ? chipBox() : dishBox()}
          <div class="row between" style="margin-top:14px"><span class="tiny muted">${Search.mode === 'ingredients' ? `${Search.basket.length} of 10 ingredients · leftovers welcome` : 'Search every published recipe by name'}</span><button class="btn btn-primary" data-action="run-search">${I.search} Find recipes</button></div>${noticeHtml()}</div></div>
      ${Carousel.html(db)}</section></div>
      <div class="band"><div class="wrap">${banner}</div></div>
      <div class="wrap"><section class="section"><h2>A taste of home in every pot</h2><p class="muted" style="margin:0 0 16px">From a bubbling callaloo to a well-browned pelau, we have your belly covered.</p>
        <div class="row" style="margin-bottom:20px;gap:8px">${HOME_CHIPS.map(([k, l]) => `<button class="pill ${homeChip === k ? 'on' : ''}" data-action="home-chip" data-k="${esc(k)}">${l}</button>`).join('')}</div>
        <div class="grid g3">${list.map(r => `<div>${UI.card(db, r)}</div>`).join('') || '<p class="muted">No recipes in this group yet.</p>'}</div>
        <div class="center" style="margin-top:22px"><button class="btn btn-white" data-action="browse-all">Browse all recipes →</button></div></section></div>
      <section class="cta-band"><div class="wrap row between"><div class="row" style="gap:18px"><span style="width:40px;color:var(--green-btn)">${I.pot}</span><div><h2>Everybody has a pot they’re known for.</h2><div class="muted">Share your Sunday special so somebody else can try their hand.</div></div></div>
        ${Store.currentUser() ? (Store.currentUser().role === 'creator' ? '<a href="#upload" class="btn btn-primary">Share a recipe</a>' : '<a href="#profile" class="btn btn-primary">Become a content creator</a>') : '<a href="#register" class="btn btn-primary">Create your free account</a>'}</div></section>`;
  }
  function setHomeChip(k) { homeChip = k; }

  /* ---------- Search Results ---------- */
  function search() {
    const db = Store.db, f = Search.filters, d = Search.draft || (Search.draft = { ...f });
    const results = Search.mode === 'ingredients' && Search.basket.length ? R.searchByIngredients(db, Search.basket.map(c => c.id), f, Search.sort) : R.searchByDishName(db, Search.mode === 'dish' ? Search.dish : '', f, Search.sort);
    const matchedLines = Search.basket.filter(c => c.term !== c.name).map(c => `✓ “${esc(c.term)}” matched to ${esc(c.name)}`);
    const sortLabel = R.SORTS[Search.sort] || 'Best match';
    const body = results.length ? `<div class="grid g2">${results.map(r => `<div>${UI.card(db, r)}</div>`).join('')}</div><p class="tiny muted" style="margin-top:14px">Match = core ingredients you have ÷ all core ingredients. Percentages are rounded to the nearest whole number.</p>`
      : `<div class="panel empty"><span class="pot">${I.pot}</span><h2>The pot still empty for now.</h2><p class="muted">No recipes match these filters. Try allowing more cooking time, or search with fewer ingredients.</p><div class="row" style="justify-content:center"><button class="btn btn-white" data-action="clear-filters">Clear filters</button><button class="btn btn-primary" data-action="focus-term">Edit ingredients</button></div></div>`;
    const sel = (k, opts) => `<select class="select" data-draft="${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(d[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    return `<div class="wrap"><a href="#home" class="back">← Back to Home</a><div class="eyebrow" style="text-transform:none;letter-spacing:0">Sprinkle the seasoning</div><h1>Look what you could cook</h1>
      <div class="results-head"><div class="row between">${modeToggle()}<span class="tiny muted">${Search.mode === 'ingredients' ? Search.basket.length + ' of 10 ingredients' : ''}</span></div>
        <div class="row" style="margin-top:12px;flex-wrap:nowrap;align-items:stretch"><div style="flex:1">${Search.mode === 'ingredients' ? chipBox().replace('margin-top:14px', '') : dishBox()}</div><button class="btn btn-primary" data-action="run-search" style="margin-top:14px">${I.search} Update search</button></div>
        ${matchedLines.length ? `<div class="tiny" style="margin-top:8px;color:var(--green)">${matchedLines.join(' · ')}</div>` : ''}${noticeHtml()}</div>
      <div class="results-layout"><aside class="stack"><div class="panel filters"><h3>Make it your own</h3><div class="stack">
          <div class="field"><label>Cooking time</label>${sel('maxTime', [['', 'Any time'], ['30', 'Under 30 minutes'], ['60', 'Under 1 hour'], ['90', 'Under 1½ hours']])}</div>
          <div class="field"><label>Dietary preferences</label><label class="check"><input type="checkbox" data-draft="vegetarian" ${d.vegetarian ? 'checked' : ''}>Vegetarian</label><label class="check"><input type="checkbox" data-draft="dairyFree" ${d.dairyFree ? 'checked' : ''}>Dairy-free</label><label class="check"><input type="checkbox" data-draft="glutenFree" ${d.glutenFree ? 'checked' : ''}>Gluten-free</label></div>
          <hr class="rule" style="border-top-width:1px"><div class="field"><label>Occasion</label>${sel('occasion', [['', 'Any occasion'], ...db.occasions.map(o => [o.occasion_id, o.name])])}</div>
          <button class="btn btn-primary btn-serif" data-action="apply-filters" style="align-self:flex-start">Apply filters</button><button class="link-btn" data-action="clear-filters" style="align-self:flex-start">Clear filters</button></div></div>
        ${Search.mode === 'ingredients' ? `<div class="note gold">${I.info}<div><b>A match is a starting point</b>Only core ingredients count. Oil, salt and other pantry extras don’t change your score.</div></div>` : ''}</aside>
        <section><div class="row between" style="margin-bottom:12px"><span>${results.length} recipe${results.length === 1 ? '' : 's'} for your kitchen</span>
          <div class="sort-wrap"><button class="btn btn-white btn-serif btn-sm" data-action="sort-toggle">Sort: ${sortLabel} ${Search.sortOpen ? '⌃' : '⌄'}</button>
          ${Search.sortOpen ? `<div class="sort-menu">${Object.entries(R.SORTS).map(([k, l]) => `<button class="${Search.sort === k ? 'on' : ''}" data-action="sort" data-sort="${k}">${l}</button>`).join('')}<div class="tiny muted" style="padding:6px 12px">Best match: ties are ordered by saves, then newest.</div></div>` : ''}</div></div>${body}</section></div>
      <a href="#home" class="back">← Back to Home</a></div>`;
  }

  /* ---------- Recipe ---------- */
  let unitOverride = null;
  function recipe(slugId) {
    const db = Store.db, u = Store.currentUser();
    const r = db.recipes.find(x => UI.slug(x.recipe_id) === slugId);
    if (!R.canViewRecipe(db, u, r)) return notFound();
    const unit = unitOverride || (u ? u.unit_preference : 'metric');
    const creator = db.users.find(x => x.user_id === r.creator_id);
    const rows = R.recipeIngredients(db, r.recipe_id);
    const coreCount = rows.filter(x => x.is_core).length;
    const saved = u && Store.isSaved(u.user_id, r.recipe_id);
    const ing = rows.map(ri => {
      const c = R.convertQuantity(ri.quantity, ri.unit, ri.ingredient_id, unit, db.unit_conversions);
      const plural = (q, un) => ['cup', 'tbsp', 'tsp'].includes(un) && q > 1 ? (un === 'cup' ? 'cups' : un) : un;
      const main = ['whole'].includes(c.unit) ? (ri.household || R.formatQty(c.qty) + ' ' + c.unit) : `${R.formatQty(c.qty, c.unit)} ${plural(c.qty, c.unit)}`;
      const sub = c.unit === 'whole' ? '' : (ri.household || '');
      return `<li><span class="nm">${esc(UI.cap(UI.ingName(db, ri.ingredient_id)))}${ri.note ? ', ' + esc(ri.note) : ''}<span class="sub">${ri.is_core ? 'Core ingredient' : 'Pantry · not included in match'}</span></span><span class="q">${esc(main)}<span class="sub">${esc(sub)}</span></span></li>`;
    }).join('');
    const allergenTxt = (r.allergens || []).length ? 'Contains: ' + r.allergens.map(R.allergenLabel).join(', ') : 'No major allergens declared';
    const crumb = `<a href="#home">Discover</a> / <a href="#" data-action="browse-cat" data-cat="${esc(r.category)}">${esc(r.category)}</a> / ${esc(r.title)}`;
    return `<div class="wrap"><a href="${document.referrer && Search.basket.length ? '#search' : '#search'}" class="back">← Back to Search Results</a><div class="tiny" style="margin:-6px 0 22px">${crumb}</div>
      ${r.status === 'Family' ? familyNote(db, r) : r.status !== 'Published' ? `<div class="note blue" style="margin-bottom:18px">${I.info}<div><b>Preview · ${r.status}</b>This recipe is not public and does not appear in search.</div></div>` : ''}
      <section class="recipe-top"><div class="photo"><img src="${UI.photo(r, true)}" alt="${esc(r.title)}"></div><div>
        <div class="eyebrow">${esc(r.tagline || r.category)}</div><h1>${esc(r.title)}</h1><p class="muted" style="font-size:15px;margin:0 0 14px">${esc(r.description)}</p>
        <div class="row" style="gap:10px"><span style="width:26px;color:var(--muted)">${I.person}</span><div class="small">${esc(creator ? creator.full_name : '')}${creator && creator.is_verified ? '<div><span class="verified">✓ Verified creator</span></div>' : ''}</div></div>
        <div class="facts"><div>Prep<b>${r.prep_mins} min</b></div><div>Cook<b>${r.cook_mins} min${esc(r.time_note || '')}</b></div><div>Serves<b>${r.servings}</b></div></div>
        <div class="row">${r.status === 'Published' || r.status === 'Family' ? `<button class="btn ${saved ? 'btn-white' : 'btn-primary'}" data-action="save" data-id="${r.recipe_id}" aria-pressed="${!!saved}">${saved ? I.bookmarkSaved + ' Saved' : I.bookmark + ' Save recipe'}</button><span class="small muted">${r.status === 'Family' ? 'Saved by ' + r.save_count + ' in the family' : r.save_count + ' community saves'}</span>` : ''}</div>
        ${r.calories ? `<div style="margin-top:12px"><span class="kcal-pill">${I.flame} Est. ${r.calories} kcal per serving</span></div>` : ''}
        ${r.video_url ? `<div style="margin-top:12px"><a class="btn btn-white btn-sm" href="${esc(r.video_url)}" target="_blank" rel="noopener">${I.play} Watch recipe video <span class="tiny muted">(external link)</span></a></div>` : ''}</div></section>
      <section class="recipe-body"><aside class="stack"><div class="panel"><h2>In the pot</h2><div class="row between small"><span>Ingredients for ${r.servings}</span><span class="tag green">${coreCount} core ingredients</span></div>
          <div class="seg" style="margin-top:12px" role="group" aria-label="Measurements"><button class="${unit === 'metric' ? 'on' : ''}" data-action="unit" data-unit="metric">Metric</button><button class="${unit === 'imperial' ? 'on' : ''}" data-action="unit" data-unit="imperial">Imperial</button></div>
          ${unit === 'imperial' ? '<div class="tiny muted" style="margin-top:8px">US fluid ounces for liquids; oz for weight. Rounded conversions.</div>' : ''}<ul class="ing-list">${ing}</ul></div>
        <div class="panel gold"><h2>Allergen information</h2><p style="margin:0 0 8px">${esc(allergenText(allergenTxt))}</p>${r.dietary_notes ? `<p class="small" style="margin:0 0 8px">${esc(r.dietary_notes)}</p>` : ''}<p class="tiny muted" style="margin:0">Ingredient labels and your household’s needs come first.</p></div></aside>
        <section><h2 style="font-size:34px">Time to put the pot on</h2><p class="muted small">Read through once, then take your time.</p>
          <ol class="steps">${r.steps.map((s, n) => `<li><span class="n">${n + 1}</span><div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>${s.photo ? `<button class="btn btn-white btn-sm" data-action="step-photo" data-id="${r.recipe_id}" data-n="${n}">${I.image} View step photo</button>` : '<span></span>'}</li>`).join('')}</ol>
          ${r.kitchen_note ? `<div class="panel" style="margin-top:14px"><h2>${esc(UI.first(creator ? creator.full_name : ''))}’s kitchen note</h2><p style="margin:0 0 8px">“${esc(r.kitchen_note)}”</p>${r.storage_note ? `<p class="small muted" style="margin:0">${esc(r.storage_note)}</p>` : ''}</div>` : ''}
          ${r.source ? `<p class="tiny muted" style="margin-top:14px">${esc(r.source)}. Method written in original wording for Sunday Lunch.</p>` : ''}</section></section>
      <a href="#search" class="back">← Back to Search Results</a></div>`;
  }
  function allergenText(t) { return t; }
  function setUnit(u) { unitOverride = u; }

  /* ---------- Saved recipes ---------- */
  let savedQuery = '', savedSort = 'saved';
  function saved() {
    const db = Store.db, u = Store.currentUser();
    let list = db.saved_recipes.filter(s => s.user_id === u.user_id).map(s => ({ s, r: db.recipes.find(x => x.recipe_id === s.recipe_id) })).filter(x => x.r && R.canViewRecipe(db, u, x.r)); // a saved family recipe disappears if the viewer leaves the family
    const total = list.length;
    if (savedQuery) list = list.filter(x => R.normalizeTerm(x.r.title).includes(R.normalizeTerm(savedQuery)));
    list.sort(savedSort === 'name' ? (a, b) => a.r.title.localeCompare(b.r.title) : savedSort === 'quickest' ? (a, b) => R.totalTime(a.r) - R.totalTime(b.r) : (a, b) => a.s.saved_at.localeCompare(b.s.saved_at));
    return `<div class="wrap"><a href="#profile" class="back">← Back to your profile</a><h1>Your saved recipes</h1>
      <div class="panel row between" style="padding:14px 18px;margin:10px 0 22px"><span>${total} saved recipe${total === 1 ? '' : 's'}</span><div class="row" style="flex-wrap:nowrap"><input class="input" id="saved-q" value="${esc(savedQuery)}" placeholder="Search your saved recipes" style="width:300px">
        <select class="select" id="saved-sort" style="width:180px"><option value="saved" ${savedSort === 'saved' ? 'selected' : ''}>Sort: Saved order</option><option value="name" ${savedSort === 'name' ? 'selected' : ''}>Sort: Name A to Z</option><option value="quickest" ${savedSort === 'quickest' ? 'selected' : ''}>Sort: Quickest</option></select></div></div>
      ${total ? `<div class="grid g3">${list.map(x => `<div>${UI.card(db, x.r, { kcalTop: false, kcalBelow: true, removable: true })}</div>`).join('')}</div><p class="tiny muted" style="margin-top:16px">Showing ${list.length === total ? 'all ' + total : list.length + ' of ' + total} saved recipes</p>` : emptySaved()}
      <a href="#profile" class="back">← Back to your profile</a></div>`;
  }
  function emptySaved() { return `<div class="panel empty"><span class="pot">${I.pot}</span><h2>Your next Sunday spread starts here.</h2><p class="muted">Save a pelau, pie or anything that takes your fancy for the next cook-up.</p><p class="tiny muted">0 saved recipes</p><a href="#home" class="btn btn-primary">Discover recipes</a></div>`; }
  function setSaved(q, s) { if (q !== undefined) savedQuery = q; if (s !== undefined) savedSort = s; }

  /* ---------- Profile ---------- */
  let profileDraft = null;
  function profile() {
    const db = Store.db, u = Store.currentUser();
    if (!profileDraft || profileDraft.id !== u.user_id) profileDraft = { id: u.user_id, full_name: u.full_name, email: u.email, bio: u.bio || '', email_visible: u.email_visible, unit: u.unit_preference, saved: false };
    const p = profileDraft;
    const savedList = db.saved_recipes.filter(s => s.user_id === u.user_id).sort((a, b) => a.saved_at.localeCompare(b.saved_at)).map(s => db.recipes.find(r => r.recipe_id === s.recipe_id)).filter(Boolean);
    return `<div class="wrap"><a href="#home" class="back">← Back to Home</a><h1>${esc(UI.first(u.full_name))}, what cooking today?</h1>
      <div class="profile-grid"><div class="panel"><h2>Your profile</h2><div class="row between" style="margin-bottom:16px"><div class="row"><span class="avatar lg">${UI.initials(u.full_name)}</span><div>${esc(u.full_name)}<div class="tiny muted">Member since ${UI.dLong(u.created_at)}</div></div></div><span class="tag green">${UI.roleLabel[u.role]}</span></div>
          <form data-form="profile" class="stack"><div class="grid g2" style="gap:14px"><div class="field"><label>Full name</label><input class="input" name="full_name" value="${esc(p.full_name)}"></div>
            <div class="field"><label>Email address</label><input class="input" name="email" type="email" value="${esc(p.email)}"><div class="seg" style="margin-top:4px"><button type="button" class="${!p.email_visible ? 'on' : ''}" data-action="email-vis" data-v="0">Private</button><button type="button" class="${p.email_visible ? 'on' : ''}" data-action="email-vis" data-v="1">Public</button></div>
              <span class="hint">${p.email_visible ? 'Public shows your email to anyone viewing your public profile.' : 'Private hides your email from other users’ public profile view. You can still edit it here in your own settings.'}</span></div></div>
            <div class="field"><label>About your kitchen</label><textarea class="textarea" name="bio">${esc(p.bio)}</textarea></div>
            <div class="row"><button class="btn btn-primary">Save profile changes</button>${p.saved ? '<span class="tag green">Saved</span>' : ''}</div></form></div>
        <div class="panel"><h2>Make yourself at home</h2><div class="small" style="margin-bottom:8px">Preferred measurements</div><div class="seg"><button class="${p.unit === 'metric' ? 'on' : ''}" data-action="pref-unit" data-unit="metric">Metric</button><button class="${p.unit === 'imperial' ? 'on' : ''}" data-action="pref-unit" data-unit="imperial">Imperial</button></div>
          <p class="tiny muted">${p.unit === 'metric' ? 'Metric' : 'Imperial'} is your default. You can still change measures on any recipe; local measures are always shown.</p><button class="btn btn-white btn-sm" data-action="save-unit">Save preference</button>
          <hr class="rule" style="border-top-width:1px;margin:20px 0">
          ${u.role === 'home_cook' ? `<h2>What’s your Sunday special?</h2><p class="small muted">Become a creator to share your Sunday special without losing your saved recipes.</p><button class="btn btn-soft" data-action="switch-creator">${I.chef} Become a content creator</button>`
            : `<h2>Your creator kitchen</h2><p class="small muted">Share recipes and track them through review.</p><a class="btn btn-soft" href="#creator">${I.chef} Go to Creator kitchen</a>`}</div></div>
      <div class="row between" style="margin:36px 0 14px"><div><h2 style="font-size:34px;margin:0">Keep these for the next cook-up</h2><div class="small muted">Showing ${Math.min(3, savedList.length)} of ${savedList.length} saved recipes</div></div>${savedList.length ? `<a href="#saved" class="btn btn-white">View all ${savedList.length} recipes</a>` : ''}</div>
      ${savedList.length ? `<div class="grid g3">${savedList.slice(0, 3).map(r => `<div>${UI.card(db, r, { kcalTop: false, kcalBelow: true, removable: true })}</div>`).join('')}</div>` : emptySaved()}
      <a href="#home" class="back">← Back to Home</a></div>`;
  }
  function profileState() { return profileDraft; }

  /* ---------- Log In and Create Account ---------- */
  let auth = { tab: 'login', values: {}, errors: {}, loginError: false, notice: '' };
  function authView(tab) {
    const v = auth.values, e = auth.errors, err = k => e[k] && e[k] !== 'exists' ? `<div class="err-text">${esc(e[k])}</div>` : '';
    const login = `<form data-form="login" class="stack" novalidate><h2 style="font-size:34px;margin:6px 0 0">Welcome back</h2><p class="small muted" style="margin:0">Your saved recipes are waiting for you.</p>
      ${auth.notice ? `<div class="note blue">${I.info}<div>${esc(auth.notice)}</div></div>` : ''}
      ${auth.loginError ? `<div class="note red" role="alert">${I.alert}<div><b>Those details don’t match</b>We couldn’t sign you in with that email and password. Please try again.</div></div>` : ''}
      <div class="field ${auth.loginError ? 'has-error' : ''}"><label for="l-email">Email address</label><input class="input" id="l-email" name="email" type="email" value="${esc(v.loginEmail || '')}" autocomplete="username"></div>
      <div class="field ${auth.loginError ? 'has-error' : ''}"><label for="l-pass">Password</label><input class="input" id="l-pass" name="password" type="password" autocomplete="current-password">${auth.loginError ? '<div class="err-text">Check your email and password, then try again.</div>' : ''}</div>
      <div class="row between"><label class="check"><input type="checkbox" name="remember" checked>Remember me</label><a href="#" data-action="forgot" class="small">Forgot password?</a></div>
      <button class="btn btn-primary btn-serif" style="align-self:flex-start">Log In</button><p class="tiny muted" style="margin:0">No account yet? Choose Create Account.</p></form>`;
    const reg = `<form data-form="register" class="stack" novalidate><p class="small muted" style="margin:0">Create a free account. Fields marked * are required.</p>
      ${e.email === 'exists' ? `<div class="note gold" role="alert">${I.info}<div><b>You already have a place at the table</b>An account exists for ${esc(v.email)}. You don’t need to register again.<div class="row" style="margin-top:8px"><a class="btn btn-primary btn-sm" href="#login">Go to Log In</a><button type="button" class="btn btn-white btn-sm" data-action="forgot">Reset password</button></div></div></div>` : ''}
      <div class="field ${e.full_name ? 'has-error' : ''}"><label>Full name *</label><input class="input" name="full_name" value="${esc(v.full_name || '')}">${err('full_name')}</div>
      <div class="field ${e.email ? 'has-error' : ''}"><label>Email address *</label><input class="input" name="email" type="email" value="${esc(v.email || '')}">${e.email === 'exists' ? '<div class="err-text">This email is already registered. Log in or reset your password.</div>' : err('email')}</div>
      <div class="field ${e.password ? 'has-error' : ''}"><label>Password *</label><input class="input" name="password" type="password"><span class="hint">Use at least 8 characters, including a number.</span>${err('password')}</div>
      <div class="field ${e.confirm_password ? 'has-error' : ''}"><label>Confirm password *</label><input class="input" name="confirm_password" type="password">${err('confirm_password')}</div>
      <div class="field"><span class="label">How will you use Sunday Lunch?</span><div class="seg"><button type="button" class="${v.role !== 'creator' ? 'on' : ''}" data-action="reg-set" data-k="role" data-v="home_cook">Home cook</button><button type="button" class="${v.role === 'creator' ? 'on' : ''}" data-action="reg-set" data-k="role" data-v="creator">Content creator</button></div><span class="hint">A Home cook can discover, save and share recipes with their family. A Content creator can also share recipes with the public. Administrator and Massy accounts are created by an administrator.</span></div>
      <div class="field"><span class="label">Preferred measurements</span><div class="seg"><button type="button" class="${v.unit_preference !== 'imperial' ? 'on' : ''}" data-action="reg-set" data-k="unit_preference" data-v="metric">Metric</button><button type="button" class="${v.unit_preference === 'imperial' ? 'on' : ''}" data-action="reg-set" data-k="unit_preference" data-v="imperial">Imperial</button></div><span class="hint">Local measures appear alongside both. Change this anytime.</span></div>
      <div class="field ${e.consent ? 'has-error' : ''}"><label class="check"><input type="checkbox" name="consent" ${v.consent ? 'checked' : ''}>I agree to the <a href="#guidelines">Community Guidelines</a> and <a href="#privacy">Privacy Policy</a>.</label>${err('consent')}</div>
      <button class="btn btn-primary" style="align-self:flex-start">→ Create my account</button><p class="tiny muted" style="margin:0">Already part of the family? Select Log In above.</p></form>`;
    return `<div class="wrap"><a href="#home" class="back">← Back to Home</a><section class="auth"><div><h1>A Trini Experience</h1><p class="muted">Whatever you have could be the start of a good pot.</p><div class="art"><img src="img/kitchen.jpg" alt="Illustrated kitchen counter with a pot on the stove"></div>
        <ul class="ticks"><li>Keep all your favourite recipes in one place</li><li>Cook in the measures that feel natural to you</li><li>Share a recipe when you’re ready</li></ul></div>
      <div class="panel"><div class="seg boxed" role="tablist"><a href="#login" class="btn btn-sm btn-serif ${tab === 'login' ? 'btn-primary' : 'btn-ghost'}" role="tab">Log In</a><a href="#register" class="btn btn-sm btn-serif ${tab === 'register' ? 'btn-primary' : 'btn-ghost'}" role="tab">Create Account</a></div><div style="margin-top:16px">${tab === 'register' ? reg : login}</div>
        <div class="tiny muted" style="margin-top:18px;border-top:1px solid var(--line);padding-top:10px">Prototype test accounts (password Test@1234): <button class="link-btn tiny" data-action="fill-login" data-email="homecook@sl.test">homecook@sl.test</button> · <button class="link-btn tiny" data-action="fill-login" data-email="creator@sl.test">creator@sl.test</button> · <button class="link-btn tiny" data-action="fill-login" data-email="admin@sl.test">admin@sl.test</button> · <button class="link-btn tiny" data-action="fill-login" data-email="massy@sl.test">massy@sl.test</button></div></div></section>
      <a href="#home" class="back">← Back to Home</a></div>`;
  }

  /* ---------- information pages ---------- */
  function about() {
    return `<div class="wrap"><a href="#home" class="back">← Back to Home</a><div class="prose" style="max-width:none;padding:0 50px"><h1>About our table</h1><p class="muted" style="max-width:620px">A place for home cooks across Trinidad &amp; Tobago to share what’s cooking, find a good recipe and pass on a little kitchen knowledge.</p>
      <div class="grid g2" style="align-items:center;margin-top:30px"><div><h2>Good food. Shared knowledge.</h2><p>Sunday Lunch celebrates everyday home cooking. The weekday pot matters just as much as the Sunday spread. This is a table for the recipes you come back to, and the small tips that help another cook along.</p><p>Share how you season, what you look for when a dish is ready, or the measure that makes sense in your kitchen. There is always something to learn from one another.</p></div>
        <figure style="margin:0"><img src="img/pelau-hero.jpg" alt="Sunday Chicken Pelau" style="border-radius:14px;aspect-ratio:1.6;object-fit:cover;width:100%"><figcaption class="tiny muted" style="margin-top:6px">Sunday Chicken Pelau · a familiar pot to share.</figcaption></figure></div>
      <hr class="rule" style="margin:30px 0"><h2>Start with what you have</h2><p>Search with local ingredient names, or add ingredients and leftovers already on hand. From shadon beni and pimento to pigeon peas and dasheen bush, familiar names belong here.</p>
      <div class="grid g3" style="gap:16px"><div class="panel flat"><h3>Find a good match</h3><p class="small">Find recipes ranked by the core ingredients you already have, so you can see what is closest to your cupboard.</p></div><div class="panel flat"><h3>Keep your favourites</h3><p class="small">Create an account to save recipes you want to cook again. Your next good pot can start with a saved favourite.</p></div><div class="panel flat"><h3>Measure your way</h3><p class="small">Choose metric or imperial and use the local measures included in recipes. Clear amounts help everyone cook with confidence.</p></div></div>
      <div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:24px;align-items:start"><div><h2>Share a recipe, help another cook</h2><p>Home cooks can enjoy and save recipes; creators can submit their own. An administrator reviews submitted recipes before they are published, helping keep instructions clear and the table welcoming.</p><div class="row"><a href="#register" class="btn btn-primary">Create your free account</a><a href="#" data-action="browse-all" class="small">Browse all recipes →</a></div></div>
        <div class="panel flat"><h3>A note on verified badges</h3><p class="small" style="margin:0">Creators become eligible after 5 published recipes and 25 community saves. The badge is awarded only after administrator confirmation; it is not automatic.</p></div></div></div><a href="#home" class="back">← Back to Home</a></div>`;
  }
  function guidelines() {
    const sec = (t, ps) => `<h2>${t}</h2>${ps.map(p => `<p>${p}</p>`).join('')}`;
    return `<div class="wrap"><a href="#home" class="back">← Back to Home</a><div class="grid" style="grid-template-columns:minmax(0,1fr) 280px;align-items:start"><div class="prose"><h1>Community Guidelines</h1><p class="muted">A good table has room for everyone. These guidelines help us share recipes that are useful, respectful and easier to cook from.</p>
      ${sec('Make room for every cook', ['Treat people with respect, whatever their background, experience or way of cooking. Harassment, discrimination, personal attacks and threatening content do not belong here. Keep posts relevant: no spam, repeated promotions or misleading claims.'])}
      ${sec('Write a recipe someone can follow', ['List ingredients with clear amounts, servings, preparation time and cook time. Put steps in order and explain local measures or techniques where helpful. Include heat levels and useful doneness cues rather than asking a cook to guess.'])}
      ${sec('Be honest about allergens and food safety', ['Declare known allergens in your ingredients, including sauces, seasonings and suggested substitutions. Do not call a recipe allergen-free unless you can support that description. A missing declaration does not mean a dish is safe for everyone.', 'Give straightforward guidance on handling, cooking and storing food. Include appropriate doneness cues and safe temperatures where relevant; colour alone is not always enough.'])}
      ${sec('Share work you have the right to share', ['Use your own photos and videos, or media you have permission to use. Credit the source when a recipe is adapted or inspired by someone else, and explain what you changed.', 'Step photos and a recipe video link are welcome, but never required. A complete written recipe should still stand on its own.'])}
      ${sec('Leave feedback that helps', ['Talk about the recipe, not the person. Explain what you tried, any substitutions and what happened. Different kitchens and family traditions can lead to different versions of the same dish.'])}
      <h2>What happens after you submit?</h2><p>An administrator reviews each submitted recipe before publishing. Review may identify missing details, food-safety concerns, attribution issues or content that does not follow these guidelines.</p>
      <div class="status-explain">${UI.statusTag('Submitted')}<span>Your recipe has been sent for administrator review. It is not published yet.</span>${UI.statusTag('Published')}<span>The administrator has approved the recipe and it is available to the community.</span>${UI.statusTag('Returned')}<span>The recipe needs changes. Read the return reason, correct the details and resubmit it for another review.</span></div></div>
      <aside class="panel" style="margin-top:70px"><h3>Something not right?</h3><p class="small">Raise a food-safety or content concern through Get in Touch. Include the recipe link and explain the part that needs attention.</p><span class="tag">Topic: Content concern</span><div style="margin-top:12px"><a href="#contact" class="btn btn-primary btn-sm" data-action="contact-topic" data-topic="Content concern">Report a concern</a></div><p class="tiny muted">Do not share another person’s private information. An administrator can review the concern in context.</p></aside></div><a href="#home" class="back">← Back to Home</a></div>`;
  }
  function privacy() {
    const sec = (t, p) => `<h2>${t}</h2><p>${p}</p>`;
    return `<div class="wrap"><a href="#home" class="back">← Back to Home</a><div class="grid" style="grid-template-columns:minmax(0,1fr) 280px;align-items:start"><div class="prose"><h1>Privacy Policy</h1><p class="muted">A draft explanation of the information Sunday Lunch may use, the choices in your profile and the details still to be confirmed.</p>
      <div class="note gold">${I.info}<div><b>Draft policy · review required before launch</b>This is not a final, legally reviewed policy. It describes proposed practices and intended product choices. Operational and legal details must be checked against the Data Protection Act of Trinidad and Tobago before launch.</div></div>
      ${sec('Account and profile details', 'Account and profile information may include your name, email address, account type and the profile details you choose to add. The proposed purpose is to provide your account and display the information intended for your public profile. Do not put sensitive personal information in a public profile.')}
      <h2>Your email visibility choice</h2><div class="grid g2" style="gap:14px"><div class="panel flat"><b>Private · default</b><p class="small" style="margin:6px 0 0">Your email is hidden from your public profile. You still see your own email in account settings.</p></div><div class="panel flat"><b>Public</b><p class="small" style="margin:6px 0 0">Your email is shown on your public profile. Choose this only if you want other people to see it.</p></div></div>
      ${sec('Preferences and saved recipes', 'Your saved recipes and preferences, such as metric or imperial units, help you return to favourites and use the app in a way that suits your kitchen.')}
      ${sec('Searches and demand reports', 'Search terms are stored without any link to your account. Reports shared with partners such as Massy Stores show totals only. They never show a name, an email address or the activity of one person.')}
      ${sec('Creator recipes and media', 'Recipes submitted by creators may include ingredients, steps, photos and external video links. The proposed use is to review submissions, communicate return reasons and publish approved recipes with creator attribution.')}
      ${sec('Account and privacy requests', 'Use Get in Touch and choose Privacy request to ask about your account, profile visibility, access, corrections or deletion. Describe what you need without including passwords.')}
      <p class="tiny muted">Prototype note: in this version, data is kept in your own browser only.</p></div>
      <aside class="panel" style="margin-top:70px"><h3>Before launch</h3><p class="small">The following are not established by this draft.</p>${['Cookies and analytics', 'Data retention and deletion', 'Service providers / processors', 'Legal owner and privacy contact'].map(x => `<div class="small" style="padding:8px 0;border-top:1px solid var(--line)">${x}<div class="tiny muted">To be confirmed before launch</div></div>`).join('')}<a href="#contact" class="btn btn-white btn-sm" data-action="contact-topic" data-topic="Privacy request" style="margin-top:10px">Get in Touch · Privacy request</a></aside></div><a href="#home" class="back">← Back to Home</a></div>`;
  }
  let contactTopic = 'General question';
  function contact() {
    const topics = ['General question', 'Recipe suggestion', 'Report an issue', 'Privacy request', 'Content concern'];
    return `<div class="wrap"><a href="#home" class="back">← Back to Home</a><h1>Get in Touch</h1><p class="muted" style="max-width:640px">Have a question, a recipe idea or something we should look into? Leave a little context so we can understand how to help.</p>
      <div class="grid" style="grid-template-columns:280px minmax(0,1fr);align-items:start;margin-top:20px"><aside class="stack"><div class="panel flat"><h3>A little context helps</h3><p class="small">For an issue, tell us what you were trying to do and what happened. Include the recipe link if it helps explain the problem.</p><p class="small">For a privacy request, choose that topic and describe the account or profile setting you need help with. Never include your password.</p></div>
        <div class="panel flat"><h3>Have a creator account?</h3><p class="small" style="margin:0">Creators can also message the administrator from the Creator kitchen, especially about a submitted or returned recipe.</p></div></aside>
      <form class="panel stack" data-form="contact" novalidate><h2>Send us a message</h2><p class="tiny muted" style="margin:0">All fields are required unless marked optional.</p>
        <div class="grid g2" style="gap:14px"><div class="field"><label>Name</label><input class="input" name="name" placeholder="Your name"></div><div class="field"><label>Email</label><input class="input" name="email" type="email" placeholder="Your email address"></div></div>
        <div class="field"><label>Topic</label><select class="select" name="topic">${topics.map(t => `<option ${t === contactTopic ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="field"><label>Subject</label><input class="input" name="subject" placeholder="A short summary"></div><div class="field"><label>Message</label><textarea class="textarea" name="message" placeholder="Tell us a little more…"></textarea></div>
        <div class="field"><label>Recipe link (optional)</label><input class="input" name="link" placeholder="Add a Sunday Lunch recipe link, if relevant"></div>
        <p class="tiny muted" style="margin:0">Please do not send passwords, payment details or other sensitive personal data. Share only what is needed to explain your request.</p><div class="err-text" id="contact-err"></div><button class="btn btn-primary" style="align-self:flex-start">Send message</button></form></div><a href="#home" class="back">← Back to Home</a></div>`;
  }


  /* ---------- Family privacy (Final Project) ---------- */
  function familyNote(db, r) {
    const fam = db.families.find(f => f.family_id === r.family_id), cautions = (r.flags || []).filter(f => f.code !== 'ALLERGEN_UNDECLARED');
    return `<div class="note green" style="margin-bottom:18px">${I.lock}<div><b>Family recipe · ${esc(fam ? fam.name : 'family')}</b>Only this family and the families it connects to can see it. Family recipes are not reviewed by a moderator and never appear in public search.
      ${cautions.length ? `<div style="margin-top:6px">Automatic check: ${cautions.map(f => esc(f.label)).join(' · ')}. Read these notes before you cook.</div>` : ''}</div></div>`;
  }
  function family() {
    const db = Store.db, u = Store.currentUser(), fam = Store.familyOf(u);
    const head = `<div class="wrap"><a href="#home" class="back">← Back to Home</a><div class="eyebrow">Family table</div>`;
    if (!fam) return head + `<h1>Keep the family recipes in the family</h1><p class="muted" style="max-width:720px">A family is one household. Recipes shared with the family stay private to its members and any family you choose to connect with, such as a married son or daughter’s household. They skip the public review queue because only people you trust can see them.</p>
      <div class="grid g2" style="margin-top:18px"><form class="panel stack" data-form="fam-create"><h2>Start a family</h2><p class="small muted" style="margin:0">You become the family owner. You can invite members with a family code and connect to other families.</p><div class="field"><label for="fam-name">Family name</label><input class="input" id="fam-name" name="name" placeholder="e.g. Ramdial Family"></div><button class="btn btn-primary" style="align-self:flex-start">Start my family</button></form>
        <form class="panel stack" data-form="fam-join"><h2>Join a family</h2><p class="small muted" style="margin:0">Ask the family owner for their family code. Each account belongs to one family at a time.</p><div class="field"><label for="fam-code">Family code</label><input class="input" id="fam-code" name="code" placeholder="e.g. CHIN-4821" style="text-transform:uppercase"></div><button class="btn btn-white" style="align-self:flex-start">Join family</button></form></div>
      <a href="#home" class="back">← Back to Home</a></div>`;
    const owner = fam.owner_id === u.user_id, members = db.users.filter(x => x.family_id === fam.family_id).sort((a, b) => (b.user_id === fam.owner_id) - (a.user_id === fam.owner_id) || a.full_name.localeCompare(b.full_name));
    const linkIds = R.connectedFamilyIds(db, fam.family_id).slice(1), links = linkIds.map(id => db.families.find(f => f.family_id === id)).filter(Boolean);
    const incoming = db.family_requests.filter(q => q.to_family === fam.family_id && q.status === 'Waiting'), outgoing = db.family_requests.filter(q => q.from_family === fam.family_id && q.status === 'Waiting');
    const famName = id => (db.families.find(f => f.family_id === id) || {}).name || 'A family';
    const recipes = R.familyRecipesFor(db, u).sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
    const canShare = u.role === 'creator' || u.role === 'home_cook';
    return head + `<div class="row between" style="align-items:flex-end;margin-bottom:20px"><div><h1 style="margin:0">${esc(fam.name)}</h1><div class="muted small">${members.length} member${members.length === 1 ? '' : 's'} · ${links.length} connected famil${links.length === 1 ? 'y' : 'ies'} · ${owner ? 'You own this family' : 'Owner: ' + esc(UI.creatorName(db, { creator_id: fam.owner_id }))}</div></div>
        ${canShare ? `<a class="btn btn-primary" href="#upload">${I.plus} Share a family recipe</a>` : ''}</div>
      <section class="section" style="padding-top:0"><h2>Family recipes</h2><p class="muted small" style="margin:0 0 14px">Recipes from your family and the families you connect to directly. They are private and are not reviewed by a moderator.</p>
        <div class="grid g3">${recipes.map(r => `<div>${UI.card(db, r)}<div class="tiny muted" style="margin-top:6px">${esc(famName(r.family_id))}${r.creator_id === u.user_id ? ` · <a href="#edit-${UI.slug(r.recipe_id)}">Edit</a>` : ''}</div></div>`).join('') || '<p class="muted">No family recipes yet. Share the first one.</p>'}</div></section>
      <div class="grid g2" style="margin-top:8px;align-items:start">
        <div class="panel"><h2>Members</h2><table class="t"><tbody>${members.map(m => `<tr><td><span class="avatar" style="display:inline-grid;margin-right:8px;background:var(--green-tint)">${UI.initials(m.full_name)}</span>${esc(m.full_name)}${m.user_id === u.user_id ? ' (you)' : ''}</td><td class="small">${m.user_id === fam.owner_id ? '<span class="tag green">Owner</span>' : 'Member'}</td>
          <td class="small" style="text-align:right">${owner && m.user_id !== u.user_id ? `<button class="link-btn" data-action="fam-owner" data-id="${m.user_id}">Make owner</button> · <button class="link-btn" data-action="fam-remove" data-id="${m.user_id}" style="color:var(--red)">Remove</button>` : ''}</td></tr>`).join('')}</tbody></table>
          <div class="note gold" style="margin-top:14px">${I.info}<div><b>Family code · ${esc(fam.invite_code)}</b>Anyone with this code can join as a member. Share it only with your household. <button class="link-btn tiny" data-action="fam-copy" data-code="${esc(fam.invite_code)}">Copy code</button></div></div>
          <button class="link-btn small" data-action="fam-leave" style="margin-top:12px;color:var(--red)">Leave this family</button></div>
        <div class="panel"><h2>Connected families</h2><p class="small muted" style="margin:0 0 10px">Connected families see each other’s family recipes. Connections are direct only: families connected to them do not see yours.</p>
          ${links.length ? `<table class="t"><tbody>${links.map(l => `<tr><td>${esc(l.name)}</td><td class="small muted">${db.users.filter(x => x.family_id === l.family_id).length} members</td><td style="text-align:right">${owner ? `<button class="link-btn small" data-action="fam-disconnect" data-id="${l.family_id}">Disconnect</button>` : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="small muted">No connected families yet.</p>'}
          ${incoming.length ? `<h3 style="margin-top:16px">Waiting for your answer</h3>${incoming.map(q => `<div class="row between" style="padding:8px 0;border-top:1px solid var(--line)"><span class="small">${esc(famName(q.from_family))} would like to connect · ${UI.dShort(q.requested_at)}</span>${owner ? `<span class="row" style="gap:6px"><button class="btn btn-primary btn-sm" data-action="fam-accept" data-id="${q.request_id}">Accept</button><button class="btn btn-white btn-sm" data-action="fam-decline" data-id="${q.request_id}">Decline</button></span>` : '<span class="tiny muted">The owner decides</span>'}</div>`).join('')}` : ''}
          ${outgoing.length ? `<p class="tiny muted" style="margin-top:10px">Sent and waiting: ${outgoing.map(q => esc(famName(q.to_family))).join(', ')}</p>` : ''}
          ${owner ? `<form class="stack" data-form="fam-connect" style="margin-top:16px;border-top:1px solid var(--line);padding-top:14px"><div class="field"><label for="fam-connect">Connect another family</label><input class="input" id="fam-connect" name="code" placeholder="Their family code, e.g. RAMD-7350" style="text-transform:uppercase"><span class="hint">Their owner must accept before any recipes are shared.</span></div><button class="btn btn-white btn-sm" style="align-self:flex-start">Send request</button></form>` : '<p class="tiny muted" style="margin-top:12px">Only the family owner can connect or disconnect families.</p>'}</div></div>
      <a href="#home" class="back">← Back to Home</a></div>`;
  }

  /* ---------- Change password (required for new staff accounts) ---------- */
  let pwErrors = {};
  function setPwErrors(e) { pwErrors = e || {}; }
  function changePassword() {
    const u = Store.currentUser(), e = pwErrors, err = k => e[k] ? `<div class="err-text">${esc(e[k])}</div>` : '';
    return `<div class="wrap" style="max-width:620px"><div class="panel" style="margin-top:40px"><div class="eyebrow">${esc(UI.roleLabel[u.role])} · ${esc(u.email)}</div><h1 style="font-size:34px">${u.must_change_password ? 'Choose your own password' : 'Change password'}</h1>
      ${u.must_change_password ? `<div class="note gold">${I.lock}<div><b>Temporary password in use</b>This account was created by an administrator with the temporary password. Choose a new one before you continue.</div></div>` : ''}
      <form class="stack" data-form="change-password" novalidate style="margin-top:14px"><div class="field ${e.current ? 'has-error' : ''}"><label>Current password</label><input class="input" type="password" name="current" autocomplete="current-password">${err('current')}</div>
        <div class="field ${e.next ? 'has-error' : ''}"><label>New password</label><input class="input" type="password" name="next" autocomplete="new-password"><span class="hint">At least 8 characters, including a number. It can’t be “password”.</span>${err('next')}</div>
        <div class="field ${e.confirm ? 'has-error' : ''}"><label>Confirm new password</label><input class="input" type="password" name="confirm" autocomplete="new-password">${err('confirm')}</div>
        <div class="row"><button class="btn btn-primary">Save new password</button>${u.must_change_password ? '<button type="button" class="btn btn-white" data-action="logout">Sign out</button>' : `<a class="btn btn-white" href="${UI.homeFor(u.role)}">Cancel</a>`}</div></form></div></div>`;
  }

  function notFound() { return `<div class="wrap"><div class="panel empty" style="margin-top:40px"><span class="pot">${I.pot}</span><h2>We couldn’t find that page.</h2><p class="muted">The recipe may still be waiting for review.</p><a class="btn btn-primary" href="#home">Back to Home</a></div></div>`; }

  return { family, changePassword, setPwErrors, home, search, recipe, saved, profile, authView, about, guidelines, privacy, contact, notFound, suggestions, addTerm, runSearch, setUnit, setHomeChip, setSaved, profileState,
    auth: () => auth, setAuth: s => { auth = { ...auth, ...s }; }, setContactTopic: t => { contactTopic = t; } };
})();
