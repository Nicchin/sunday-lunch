/* Sunday Lunch – content creator screens (Creator kitchen, Share a recipe, returned recipe and messaging dialogs) */

const CreatorViews = (() => {
  const R = SundayRules, { esc, I } = UI;
  const CATEGORIES = ['One-pot favourites', 'Curries & stews', 'Sides & provisions', 'Bakes & roasts', 'Snacks & street food', 'Drinks & sweets'];
  const UNITS = ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'whole'];
  let tableFilter = 'all';

  /* ---------- Creator kitchen ---------- */
  function dashboard() {
    const db = Store.db, u = Store.currentUser(), t = R.creatorTotals(db, u.user_id), eligible = R.isEligible(t);
    const mine = db.recipes.filter(r => r.creator_id === u.user_id).sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
    const sub = mine.filter(r => r.status === 'Submitted'), ret = mine.filter(r => r.status === 'Returned');
    const shown = tableFilter === 'all' ? mine : mine.filter(r => r.status === tableFilter);
    const pct = (a, b) => Math.min(100, Math.round(a / b * 100));
    const myMsgs = db.messages.filter(m => m.creator_id === u.user_id).sort((a, b) => b.sent_at.localeCompare(a.sent_at));
    const latest = myMsgs[0];
    const badge = u.is_verified ? `<div class="row" style="gap:12px;flex-wrap:nowrap"><span style="width:34px;flex:none;color:var(--gold-text)">${I.badge}</span><div><span class="verified">✓ Verified creator</span><div class="small muted">Your badge shows on your profile and every recipe you publish.</div></div></div>`
      : `<div class="row" style="gap:12px;align-items:flex-start;flex-wrap:nowrap"><span style="width:34px;flex:none;color:var(--gold-text)">${I.badge}</span><div><div>${eligible ? 'Eligible · waiting for administrator confirmation' : 'Not eligible yet · you’re making progress'}</div><div class="small muted">Publish 5 recipes and earn 25 community saves. An administrator confirms the badge once both goals are met.</div></div></div>`;
    return `<div class="wrap"><a href="#home" class="back">← Back to Home</a><div class="row between" style="align-items:flex-end;margin-bottom:22px"><div><div class="eyebrow">Content creator · ${esc(u.full_name)}</div><h1 style="margin:0">${esc(UI.first(u.full_name))}, what’s on the fire?</h1><div class="muted small">Share the dishes your people ask for and keep an eye on how they’re doing.</div></div><a href="#upload" class="btn btn-primary">${I.plus} Share a recipe</a></div>
      <div class="grid g4" style="gap:18px"><div class="stat"><div class="k">Published recipes</div><div class="v">${t.published}</div><div class="s">Of ${t.total} recipes in your kitchen</div></div><div class="stat"><div class="k">Community saves</div><div class="v">${t.saves}</div><div class="s">Across your published recipes</div></div>
        <div class="stat"><div class="k">Awaiting review</div><div class="v">${t.submitted}</div><div class="s">${sub[0] ? esc(sub[0].title) + ' · submitted ' + UI.dNoYear(sub[0].submitted_at) : 'Nothing waiting'}</div></div><div class="stat"><div class="k">Needs your attention</div><div class="v">${t.returned}</div><div class="s">${ret[0] ? esc(ret[0].title) + ' · returned ' + UI.dNoYear(ret[0].last_returned_at) : 'All clear'}</div></div></div>
      <div class="grid g2" style="margin-top:22px;align-items:stretch"><div class="panel"><h2>Let your good cooking earn its name</h2>${badge}
          ${u.is_verified ? '' : `<div class="grid g2" style="gap:18px;margin-top:16px"><div><div class="row between small"><span>Published recipes</span><span>${t.published} / 5</span></div><div class="progress"><span style="width:${pct(t.published, 5)}%"></span></div><div class="tiny muted" style="margin-top:4px">${t.published >= 5 ? 'Recipe goal met' : (5 - t.published) + ' more published recipe' + (5 - t.published === 1 ? '' : 's') + ' to reach the goal'}</div></div>
          <div><div class="row between small"><span>Community saves</span><span>${t.saves} / 25</span></div><div class="progress"><span style="width:${pct(t.saves, 25)}%"></span></div><div class="tiny muted" style="margin-top:4px">${t.saves >= 25 ? 'Save goal met' : (25 - t.saves) + ' more community save' + (25 - t.saves === 1 ? '' : 's') + ' to reach the goal'}</div></div></div>
          <p class="tiny muted" style="margin:12px 0 0">Only Published recipes count. Submitted and Returned recipes don’t count toward the recipe goal.</p>`}</div>
        ${ret[0] ? `<div class="panel gold"><h2>This pot needs another look</h2>${UI.statusTag('Returned')}<h3 style="margin:10px 0 6px">${esc(ret[0].title)}</h3><p class="small">${esc(ret[0].last_return_reason)}</p><button class="btn btn-white" data-action="return-view" data-id="${ret[0].recipe_id}">Read feedback &amp; edit</button><p class="tiny muted" style="margin:10px 0 0">Feedback is here to help every home cook succeed.</p></div>`
          : `<div class="panel"><h2>Nothing needs another look</h2><p class="small muted">Returned recipes appear here with the administrator’s reason so you can fix and resubmit them.</p></div>`}</div>
      <div class="panel" style="margin-top:22px"><h2>Recipes from your kitchen</h2><div class="row between"><div class="row" style="gap:6px">${[['all', 'All ' + mine.length], ['Published', 'Published ' + t.published], ['Submitted', 'Submitted ' + t.submitted], ['Returned', 'Returned ' + t.returned], ['Family', 'Family only ' + t.family]].map(([k, l]) => `<button class="pill ${tableFilter === k ? 'on' : ''}" style="font-size:12px;padding:2px 10px" data-action="kitchen-filter" data-k="${k}">${l}</button>`).join('')}</div><span class="tiny muted">Updated ${UI.dLong(UI.iso(Store.today()))}</span></div>
        <table class="t" style="margin-top:12px"><thead><tr><th>Recipe</th><th>Status</th><th>Last updated</th><th>Saves</th><th>Action</th></tr></thead><tbody>
        ${shown.map(r => `<tr><td>${esc(r.title)}</td><td>${UI.statusTag(r.status)}</td><td class="small">${UI.dShort(r.updated_at)}</td><td>${r.status === 'Published' || r.status === 'Family' ? r.save_count : '—'}</td>
          <td>${r.status === 'Returned' ? `<button class="link-btn" data-action="return-view" data-id="${r.recipe_id}">View return reason →</button>` : r.status === 'Submitted' ? `<a href="${UI.recipeHref(r)}" class="small">View submission →</a>` : `<a href="${UI.recipeHref(r)}" class="small">View recipe →</a> <a href="#edit-${UI.slug(r.recipe_id)}" class="tiny muted" style="margin-left:8px">Edit</a>`}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No recipes here yet.</td></tr>'}</tbody></table></div>
      <div class="panel" style="margin-top:22px"><div class="row between"><div class="row"><h2 style="margin:0">Message administrator</h2><button class="btn btn-white btn-sm btn-serif" data-action="compose">New message</button></div></div><p class="small muted">Send ${esc(UI.first(UI.creatorName(db, { creator_id: 'u_admin' }) || 'the administrator'))} a suggestion, report an issue or ask a question.</p>
        ${latest ? `<div class="thread-card"><div class="row between small"><span>Recent thread</span><button class="link-btn" data-action="thread" data-id="${latest.message_id}">View conversation</button></div>
          <div class="msg"><span class="avatar" style="background:var(--green-tint)">${UI.initials(u.full_name)}</span><div>${esc(u.full_name)}<div>${esc(latest.category)} — ${esc(latest.subject)}</div><div class="tiny muted">${UI.dNoYear(latest.sent_at)} · ${UI.time12(latest.sent_at)}</div></div></div>
          ${latest.reply ? `<div class="msg"><span class="avatar gold">PR</span><div>Priya Ramkissoon<div>${esc(latest.reply)}</div><div class="tiny muted">${UI.dNoYear(latest.replied_at)} · ${UI.time12(latest.replied_at)}</div></div></div>` : '<div class="tiny muted" style="padding-left:44px">Logged · awaiting a reply</div>'}</div>` : '<p class="small muted">No messages yet.</p>'}</div>
      <a href="#home" class="back">← Back to Home</a></div>`;
  }
  function setTableFilter(k) { tableFilter = k; }

  function returnView(id) {
    const db = Store.db, r = db.recipes.find(x => x.recipe_id === id), u = Store.currentUser(), t = R.creatorTotals(db, u.user_id);
    const log = db.moderation_log.filter(l => l.recipe_id === id && l.decision === 'Returned').sort((a, b) => b.decided_at.localeCompare(a.decided_at))[0];
    const admin = log ? db.users.find(x => x.user_id === log.admin_id) : null;
    UI.modal(`<div class="grid" style="grid-template-columns:1fr 1.2fr;gap:24px"><div><img src="${UI.photo(r)}" alt="" style="border-radius:12px;aspect-ratio:1.3;object-fit:cover;width:100%"><h3 style="margin:12px 0 2px">${esc(r.title)}</h3><div class="tiny muted">By ${esc(u.full_name)} · submitted ${UI.dShort(r.submitted_at)}</div><div style="margin-top:6px">${UI.statusTag('Returned')}</div></div>
      <div><h2>A little more detail, please</h2><div class="tiny muted">${esc(admin ? admin.full_name : 'Administrator')} · ${UI.dLong(r.last_returned_at)}, ${UI.time12(r.last_returned_at)}</div>
        <div class="panel white flat" style="margin:12px 0;padding:14px 16px"><div class="tiny muted">Return reason</div><p style="margin:4px 0 0">${esc(r.last_return_reason)}</p></div>
        <div class="small"><b style="font-weight:400">Before you resubmit</b><ol style="margin:6px 0;padding-left:18px"><li>Make the change the reviewer asked for.</li><li>Update the times so they match your method.</li><li>Review your ingredient and allergen declarations.</li></ol></div>
        <div class="actions"><a class="btn btn-primary" href="#edit-${UI.slug(r.recipe_id)}" data-close>Edit &amp; resubmit</a><button class="btn btn-white" data-close>Back to dashboard</button></div>
        <p class="tiny muted">Your recipe is not public while Returned. Resubmitting changes its status to Submitted for a fresh review.</p></div></div>
      <div class="note gold" style="margin-top:16px">${I.info}<div><b>Verification is earned, not automatic</b>You have ${t.published} of 5 published recipes and ${t.saves} of 25 saves.</div></div>`, 'wide');
  }

  function compose() {
    const m = UI.modal(`<h2>Compose to administrator</h2><p class="small muted">Suggestions, issues and questions welcome.</p><form class="stack" id="compose-form">
      <div class="field"><label>Category</label><select class="select" name="category"><option>Suggestion</option><option>Issue</option><option>Question</option></select></div>
      <div class="field"><label>Subject</label><input class="input" name="subject" placeholder="A short summary" autofocus></div><div class="field"><label>Message</label><textarea class="textarea" name="body" style="min-height:140px"></textarea></div>
      <div class="err-text" id="compose-err"></div><div class="actions"><button class="btn btn-primary">Send</button><button type="button" class="btn btn-white" data-close>Cancel</button></div></form>`, 'mid');
    m.querySelector('form').onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target);
      const r = Store.sendMessage(Store.currentUser().user_id, { category: fd.get('category'), subject: fd.get('subject'), body: fd.get('body') });
      if (!r.ok) { m.querySelector('#compose-err').textContent = r.message; return; }
      UI.modal(`<div class="center"><span style="display:inline-grid;width:46px;height:46px;border-radius:50%;background:var(--green-tint);color:var(--green);place-items:center">${I.check.replace('<svg', '<svg width="22"')}</span><h2 style="margin-top:10px">Message sent</h2><p class="small">Your request has been delivered to the administrator queue. Priya Ramkissoon will review it and reply when available.</p>
        <div class="panel white flat small" style="text-align:left;padding:12px 14px">Category: ${esc(r.message.category)}<br>Subject: ${esc(r.message.subject)}<br>Sender: ${esc(Store.currentUser().full_name)}</div><div class="actions" style="justify-content:center"><button class="btn btn-primary" data-close>Back to Creator kitchen</button></div></div>`);
      App.rerender(); };
  }
  function thread(id) {
    const m = Store.db.messages.find(x => x.message_id === id), u = Store.db.users.find(x => x.user_id === m.creator_id);
    UI.modal(`<h2>${esc(m.category)} — ${esc(m.subject)}</h2><div class="stack"><div class="thread-card"><div class="row between small"><span>${esc(u.full_name)}</span><span class="tiny muted">${UI.dNoYear(m.sent_at)} · ${UI.time12(m.sent_at)}</span></div><p style="white-space:pre-line;margin:8px 0 0">${esc(m.body)}</p></div>
      ${m.reply ? `<div class="thread-card" style="background:var(--green-tint)"><div class="row between small"><span>Priya Ramkissoon</span><span class="tiny muted">${UI.dNoYear(m.replied_at)} · ${UI.time12(m.replied_at)}</span></div><p style="white-space:pre-line;margin:8px 0 0">${esc(m.reply)}</p></div><span class="tag green">Replied</span>` : '<div class="row"><span class="tag gold">Logged</span><span class="tag blue">Under review</span></div>'}</div>
      <div class="actions"><button class="btn btn-primary" data-close>Close</button></div>`, 'mid');
  }

  /* ---------- Share a recipe (upload and edit) ---------- */
  let F = null;
  function blank() {
    return { id: null, title: '', description: '', category: '', prep_mins: '', cook_mins: '', servings: '', calories: '', video_url: '', kitchen_note: '', dietary_notes: '', occasions: [], allergens: [], no_allergens: false, confirm: false, image: null, errors: {}, visibility: null,
      ingredients: [{ name: '', quantity: '', unit: 'g', is_core: true, note: '', household: '' }, { name: '', quantity: '', unit: 'g', is_core: true, note: '', household: '' }, { name: '', quantity: '', unit: 'g', is_core: false, note: '', household: '' }],
      steps: [{ title: '', text: '', photo: null }, { title: '', text: '', photo: null }] };
  }
  function formFor(slugId) {
    const db = Store.db, u = Store.currentUser();
    if (!slugId) { if (!F || F.id) F = blank(); return F; }
    const r = db.recipes.find(x => UI.slug(x.recipe_id) === slugId && x.creator_id === u.user_id);
    if (!r) return null;
    if (F && F.id === r.recipe_id) return F;
    F = { id: r.recipe_id, status: r.status, returnReason: r.last_return_reason, returnedAt: r.last_returned_at, title: r.title, description: r.description, category: r.category, prep_mins: r.prep_mins, cook_mins: r.cook_mins, servings: r.servings,
      calories: r.calories == null ? '' : r.calories, video_url: r.video_url || '', kitchen_note: r.kitchen_note || '', dietary_notes: r.dietary_notes || '', occasions: db.recipe_occasions.filter(o => o.recipe_id === r.recipe_id).map(o => o.occasion_id),
      allergens: [...(r.allergens || [])], no_allergens: !(r.allergens || []).length, confirm: false, image: { existing: UI.photo(r), name: 'current photo', size: 0 }, errors: {}, visibility: r.status === 'Family' ? 'family' : 'public',
      ingredients: R.recipeIngredients(db, r.recipe_id).map(ri => ({ name: UI.ingName(db, ri.ingredient_id), quantity: ri.quantity, unit: ri.unit, is_core: ri.is_core, note: ri.note, household: ri.household })),
      steps: r.steps.map(s => ({ ...s })) };
    return F;
  }
  function locHint(name) {
    if (!name || !name.trim()) return '';
    const m = R.localizeTerm(name, Store.db.ingredients, Store.db.ingredient_variants);
    if (m.status === 'matched') return m.ingredient.local_name !== R.normalizeTerm(name) ? `<div class="loc" style="color:var(--green)">✓ Recognised as ${esc(m.ingredient.local_name)}</div>` : '';
    if (m.suggestion) return `<div class="loc" style="color:var(--gold-text)">Did you mean <button type="button" class="link-btn tiny" data-action="use-suggest" data-name="${esc(m.suggestion.local_name)}">${esc(m.suggestion.local_name)}</button>?</div>`;
    return `<div class="loc muted">New name · the administrator will review it</div>`;
  }
  function upload(slugId) {
    const f = formFor(slugId); if (!f) return PublicViews.notFound();
    const e = f.errors || {}, db = Store.db, u = Store.currentUser();
    const err = k => e[k] ? `<div class="err-text">${esc(e[k])}</div>` : '';
    const fe = k => e[k] ? 'has-error' : '';
    const core = f.ingredients.filter(i => i.name && i.is_core).length, pantry = f.ingredients.filter(i => i.name && !i.is_core).length;
    const total = (Number(f.prep_mins) || 0) + (Number(f.cook_mins) || 0);
    const errCount = Object.keys(e).length;
    const ingNames = [...db.ingredients].sort((a, b) => a.local_name.localeCompare(b.local_name)).map(i => `<option value="${esc(UI.cap(i.local_name))}">`).join('');
    const img = f.image && (f.image.dataUrl || f.image.existing);
    const cook = u.role === 'home_cook', fam = Store.familyOf(u);
    if (!f.visibility) f.visibility = cook || (fam && false) ? 'family' : 'public';
    if (cook) f.visibility = 'family';
    const isFam = f.visibility === 'family';
    const backHref = cook ? '#family' : '#creator', backLabel = cook ? 'Back to Family table' : 'Back to Creator Dashboard';
    const visPanel = `<section class="panel ${fe('visibility')}"><h2>Who can see this recipe?</h2>
      <div class="vis-options">
        <button type="button" class="vis ${!isFam ? 'on' : ''}" data-action="vis-set" data-v="public" ${cook ? 'disabled' : ''} aria-pressed="${!isFam}"><b>Public</b><span>Everyone on Sunday Lunch. An administrator reviews it before it is published.</span></button>
        <button type="button" class="vis ${isFam ? 'on' : ''}" data-action="vis-set" data-v="family" ${fam ? '' : 'disabled'} aria-pressed="${isFam}"><b>Family</b><span>${fam ? esc(fam.name) + ' and its connected families only. Shared straight away, with no review queue.' : 'Start or join a family on the Family table to use this option.'}</span></button></div>
      ${cook ? `<p class="tiny muted" style="margin:8px 0 0">Home cooks share with their family. <a href="#profile">Become a content creator</a> to share recipes with everyone.</p>` : ''}
      ${!fam ? `<p class="tiny" style="margin:8px 0 0"><a href="#family">Set up your family →</a></p>` : ''}
      ${f.status === 'Family' && !isFam ? '<p class="tiny muted" style="margin:8px 0 0">Making this recipe public sends it to the administrator for review. Your family keeps seeing it once it is published.</p>' : ''}${err('visibility')}</section>`;
    return `<div class="wrap"><a href="${backHref}" class="back">← ${backLabel}</a><div class="eyebrow">${cook ? 'Home cook' : 'Content creator'} · ${f.id ? (f.status === 'Returned' ? 'Edit & resubmit' : 'Edit a recipe') : isFam ? 'Share a family recipe' : 'Share a recipe'}</div>
      ${f.status === 'Returned' ? `<div class="panel gold" style="margin:10px 0 18px"><div class="row between"><div><span class="tag status-Returned">Returned</span> <b style="font-weight:400">${esc(f.title)}</b><div class="tiny muted">${esc(u.full_name)} · returned ${UI.dLong(f.returnedAt)}</div></div></div><div class="small" style="margin-top:8px"><span class="muted">Reviewer’s return reason:</span> ${esc(f.returnReason)}</div><p class="tiny muted" style="margin:6px 0 0">Your previous ingredients and photo are preserved. Resubmitting changes Returned to Submitted. Publication still requires administrator approval.</p></div>` : ''}
      ${errCount ? `<div class="note red" id="form-errors" role="alert" style="margin:10px 0 18px">${I.alert}<div><b>A few things still need your attention</b>Complete the highlighted fields before submitting your recipe. Everything you entered has been kept.</div></div>` : ''}
      <form data-form="upload" novalidate><div class="upload-grid"><div class="stack">
        <section class="panel"><h2>The dish</h2><div class="stack">
          <div class="field ${fe('title')}"><label>Recipe name *</label><input class="input" data-bind="title" value="${esc(f.title)}" placeholder="Name your dish">${err('title')}</div>
          <div class="field ${fe('description')}"><label>A little about this recipe *</label><textarea class="textarea" data-bind="description" style="min-height:64px">${esc(f.description)}</textarea>${err('description')}</div>
          <div class="grid g3" style="gap:14px"><div class="field ${fe('prep_mins')}"><label>Prep time (min) *</label><input class="input" type="number" min="0" data-bind="prep_mins" value="${esc(f.prep_mins)}">${err('prep_mins')}</div>
            <div class="field ${fe('cook_mins')}"><label>Cook time (min) *</label><input class="input" type="number" min="1" data-bind="cook_mins" value="${esc(f.cook_mins)}">${err('cook_mins')}</div>
            <div class="field ${fe('servings')}"><label>Servings *</label><input class="input" type="number" min="1" data-bind="servings" value="${esc(f.servings)}">${err('servings')}</div></div>
          <div class="field ${fe('category')}" style="max-width:320px"><label>Course *</label><select class="select" data-bind="category"><option value="">Choose a course</option>${CATEGORIES.map(c => `<option ${c === f.category ? 'selected' : ''}>${c}</option>`).join('')}</select>${err('category')}</div>
          <div class="tiny muted" id="total-line">Total time: ${total} minutes · By ${esc(u.full_name)}</div></div></section>
        <section class="panel white"><div class="stack"><div class="field ${fe('video_url')}"><label>Video URL (optional)</label><input class="input" data-bind="video_url" value="${esc(f.video_url)}" placeholder="https://example.com/your-recipe-video"><span class="hint">Optional. Paste a public supporting video link you have permission to share, or leave blank.</span>${err('video_url')}</div>
          <div class="field ${fe('calories')}"><label>Estimated average calories per serving (optional)</label><div class="row" style="flex-wrap:nowrap"><input class="input" type="number" min="0" data-bind="calories" value="${esc(f.calories)}" style="max-width:200px"><span class="small muted">kcal / serving</span></div><span class="hint">A creator-provided estimate, not a verified nutritional calculation.</span>${err('calories')}</div></div></section>
        <section class="panel ${fe('ingredients')}"><h2>What goes in</h2><p class="small muted" style="margin-top:0">Choose a local name, add the amount and mark core ingredients. Pantry extras won’t affect ingredient-match scores.</p>
          <div class="ing-row ing-head"><span>Ingredient *</span><span>Quantity *</span><span>Unit *</span><span>Household measure</span><span>Core</span><span></span></div>
          ${f.ingredients.map((i, n) => `<div class="ing-row"><div><input class="input ${e.ingredients && i.name && !(Number(i.quantity) > 0) ? '' : ''}" list="ing-names" data-ing="${n}" data-k="name" value="${esc(i.name)}" placeholder="Choose or type a local name"><div data-hint="${n}">${locHint(i.name)}</div></div>
            <input class="input ${e.ingredients && i.name && !(Number(i.quantity) > 0) ? 'err' : ''}" type="number" step="any" min="0" data-ing="${n}" data-k="quantity" value="${esc(i.quantity)}" placeholder="Amount">
            <select class="select" data-ing="${n}" data-k="unit">${UNITS.map(x => `<option ${x === i.unit ? 'selected' : ''}>${x}</option>`).join('')}</select>
            <input class="input" data-ing="${n}" data-k="household" value="${esc(i.household)}" placeholder="e.g. 1 tin">
            <label class="switch"><input type="checkbox" data-ing="${n}" data-k="is_core" ${i.is_core ? 'checked' : ''}>${i.is_core ? 'On' : 'Off'}</label>
            <button type="button" class="icon-btn" data-action="ing-remove" data-n="${n}" aria-label="Remove ingredient">${I.trash}</button></div>`).join('')}
          <datalist id="ing-names">${ingNames}</datalist>${err('ingredients')}
          <button type="button" class="btn btn-white btn-sm" data-action="ing-add" style="margin-top:8px">${I.plus} Add ingredient</button><div class="tiny muted" style="margin-top:8px">${core} core ingredients · ${pantry} pantry/non-core ingredients</div></section>
        <section class="panel ${fe('steps')}"><h2>How to make it</h2><p class="small muted" style="margin-top:0">Keep one clear action in each step. Include cooking times and doneness cues.</p>
          ${f.steps.map((s, n) => `<div class="step-edit"><span class="handle">⋮⋮<div class="tiny" style="color:var(--green)">${n + 1}</div></span><div class="stack" style="gap:6px">
              <input class="input" data-step="${n}" data-k="title" value="${esc(s.title)}" placeholder="Step title, e.g. Season the duck *"><textarea class="textarea" data-step="${n}" data-k="text" style="min-height:64px" placeholder="Describe this step *">${esc(s.text)}</textarea>
              <label class="dropzone">${s.photo ? `<img src="${s.photo}" alt="">Replace step ${n + 1} photo` : `Upload step ${n + 1} photo (optional)<br>JPG or PNG, up to 2 MB`}<input type="file" accept="image/png,image/jpeg" data-step-photo="${n}" hidden></label></div>
            <button type="button" class="icon-btn" data-action="step-remove" data-n="${n}" aria-label="Remove step">${I.trash}</button></div>`).join('')}
          ${err('steps')}<button type="button" class="btn btn-white btn-sm" data-action="step-add">${I.plus} Add step</button></section>
        <section class="panel ${fe('allergens')}"><h2>Allergens &amp; occasions</h2><div class="label">Allergen declaration *</div><p class="tiny muted" style="margin:2px 0 8px">Check packaged ingredients, including curry blends and seasonings.</p>
          <div class="grid g4" style="gap:8px">${R.ALLERGENS.map(([k, l]) => `<label class="check"><input type="checkbox" data-allergen="${k}" ${f.allergens.includes(k) ? 'checked' : ''} ${f.no_allergens ? 'disabled' : ''}>${l}</label>`).join('')}<label class="check"><input type="checkbox" data-action="no-allergens" ${f.no_allergens ? 'checked' : ''}>None declared</label></div>${err('allergens')}
          <div class="field" style="margin-top:14px"><label>Other dietary notes</label><input class="input" data-bind="dietary_notes" value="${esc(f.dietary_notes)}" placeholder="e.g. Contains coconut. Check curry powder ingredients for your household."></div>
          <div class="label" style="margin-top:14px">Occasions</div><div class="row" style="gap:6px;margin-top:6px">${db.occasions.map(o => `<button type="button" class="pill ${f.occasions.includes(o.occasion_id) ? 'on' : ''}" data-action="occ-toggle" data-occ="${o.occasion_id}">${esc(o.name)}</button>`).join('')}</div></section>
        ${visPanel}
        <section class="panel ${fe('confirm')}"><label class="check"><input type="checkbox" data-action="confirm" ${f.confirm ? 'checked' : ''}>${f.status === 'Returned' ? 'I’ve addressed the reviewer’s feedback and checked my allergen declaration.' : 'I confirm this is my recipe or I have permission to share it, and I’ve checked the ingredients and allergen declaration.'}</label>${err('confirm')}
          <div class="row" style="margin-top:14px"><button class="btn btn-primary">→ ${isFam ? (f.status === 'Family' ? 'Save family recipe' : 'Share with my family') : f.status === 'Returned' ? 'Resubmit for review' : 'Submit for review'}</button><span class="small muted">${isFam ? 'Automatic allergen checks still run. Your family sees it straight away.' : 'Your recipe becomes Submitted, not public yet.'}</span></div></section></div>
      <aside class="stack" style="position:sticky;top:96px"><div class="panel ${fe('image')}"><h2>Show us your pot</h2>
          ${img ? `<img src="${img}" alt="Recipe photo" style="border-radius:10px;aspect-ratio:1.4;object-fit:cover;width:100%">` : `<label class="dropzone" for="u-image" style="padding:30px 10px">${I.upload}<br>Add a photo of the finished dish *</label>`}
          ${f.image && f.image.name ? `<div class="tiny" style="margin-top:8px">${esc(f.image.name)}</div><div class="tiny muted">${f.image.size ? (f.image.size / 1048576).toFixed(1) + ' MB · ' + (f.image.size > R.RULES.MAX_IMAGE_BYTES ? 'Not uploaded' : 'JPG or PNG') : ''}</div>` : ''}
          ${e.image ? `<div class="note red" style="margin-top:10px">${I.alert}<div><b>${f.image && f.image.size > R.RULES.MAX_IMAGE_BYTES ? 'This photo is a little too large' : 'A photo is needed'}</b>${f.image && f.image.size > R.RULES.MAX_IMAGE_BYTES ? 'Choose a JPG or PNG that is 2 MB or smaller. Your recipe details have been kept.' : 'Add a photo of the finished dish.'}</div></div>` : ''}
          <label class="btn btn-white btn-sm" style="margin-top:10px" for="u-image">${I.upload} ${img ? 'Replace photo' : 'Choose photo'}</label><input type="file" id="u-image" accept="image/png,image/jpeg" hidden><p class="tiny muted">JPG or PNG, up to 2 MB. Use your own bright, clear food photo.</p></div>
        <div class="panel"><h2>Pass on the little kitchen secrets</h2><span style="display:block;width:30px;color:var(--green)">${I.notebook}</span><textarea class="textarea" data-bind="kitchen_note" placeholder="Add your personal touches here." style="margin-top:8px">${esc(f.kitchen_note)}</textarea></div></aside></div></form>
      <a href="${backHref}" class="back">← ${backLabel}</a></div>`;
  }
  function submitted(r) {
    if (r.status === 'Family') {
      const fam = Store.db.families.find(f => f.family_id === r.family_id), cautions = r.flags.filter(f => f.code !== 'ALLERGEN_UNDECLARED');
      return UI.modal(`<div class="center"><img src="${UI.photo(r)}" alt="" style="border-radius:12px;aspect-ratio:1.6;object-fit:cover;width:100%"><h2 style="margin-top:16px">On the family table.</h2>${UI.statusTag('Family')}
        <p class="small" style="margin-top:12px">${esc(r.title)} is now shared with the ${esc(fam ? fam.name : 'family')} and its connected families. It does not go to the review queue and never appears in public search.</p>
        ${cautions.length ? `<div class="note gold" style="text-align:left">${I.info}<div><b>Shown to your family as a caution</b>${cautions.map(f => esc(f.label)).join(' · ')}</div></div>` : ''}
        <div class="actions" style="justify-content:center"><a class="btn btn-primary" href="#family" data-close>Go to Family table</a><a class="btn btn-white" href="${UI.recipeHref(r)}" data-close>View recipe</a></div></div>`);
    }
    UI.modal(`<div class="center"><img src="${UI.photo(r)}" alt="" style="border-radius:12px;aspect-ratio:1.6;object-fit:cover;width:100%"><h2 style="margin-top:16px">Ready for a second look.</h2>${UI.statusTag('Submitted')}
      <p class="small" style="margin-top:12px">${esc(r.title)} · ${esc(Store.currentUser().full_name)}<br>Submitted ${UI.dLong(r.submitted_at)}. An administrator will review the recipe, photo and allergen information before publishing.</p>
      ${r.flags.length ? `<div class="note gold" style="text-align:left">${I.info}<div><b>Flagged for a closer look</b>${r.flags.map(f => esc(f.label)).join(' · ')}. The administrator checks this before publishing.</div></div>` : ''}
      <div class="panel white flat" style="text-align:left;margin-top:12px"><b style="font-weight:400">We’ll keep you posted</b><p class="small muted" style="margin:4px 0 0">Track progress in your creator dashboard. No verified badge is awarded just for submitting.</p></div>
      <div class="actions" style="justify-content:center"><button class="btn btn-primary" data-close>Go to creator dashboard</button></div></div>`);
  }
  return { dashboard, setTableFilter, returnView, compose, thread, upload, submitted, locHint, current: () => F, reset: () => { F = null; } };
})();
