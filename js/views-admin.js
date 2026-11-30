/* Sunday Lunch – platform administrator and Massy administrator screens */

const AdminViews = (() => {
  const R = SundayRules, { esc, I } = UI;
  const REASONS = ['Method steps unclear', 'Quantities missing', 'Allergen information missing', 'Photo does not show the dish', 'Restricted ingredient needs a note', 'Other'];
  const head = (title, sub) => `<div class="eyebrow">Platform administrator · ${UI.dLong(UI.iso(Store.today())).toUpperCase()}</div><p class="muted small" style="margin:0 0 18px">${sub}</p>`;
  const who = id => (Store.db.users.find(u => u.user_id === id) || {}).full_name || '';

  /* ---------- Moderation dashboard with inline review ---------- */
  let queueFilter = 'all', selected = null, draft = { id: null, reason: '', category: REASONS[0] };
  function moderation() {
    const db = Store.db, today = Store.today();
    const queue = db.recipes.filter(r => r.status === 'Submitted').sort((a, b) => (unresolved(b) ? 1 : 0) - (unresolved(a) ? 1 : 0) || a.submitted_at.localeCompare(b.submitted_at));
    const shown = queueFilter === 'flagged' ? queue.filter(unresolved) : queueFilter === 'clear' ? queue.filter(r => !unresolved(r)) : queue;
    const weekAgo = UI.iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7));
    const pubWeek = db.moderation_log.filter(l => l.decision === 'Published' && l.decided_at.slice(0, 10) > weekAgo && l.decided_at.slice(0, 10) <= UI.iso(today)).length;
    const eligible = R.eligibleCreators(db);
    if (selected && !queue.some(r => r.recipe_id === selected)) selected = null;
    if (!selected && queue[0]) selected = queue[0].recipe_id;
    const sel = db.recipes.find(r => r.recipe_id === selected);
    const msgs = [...db.messages].sort((a, b) => b.sent_at.localeCompare(a.sent_at)).slice(0, 2);
    return UI.adminFrame('moderation', head('', 'Review submissions and resolve flagged content.') + `
      <div class="grid g4" style="gap:16px"><div class="stat"><div class="k">Awaiting review</div><div class="v">${queue.length}</div><div class="s">Submitted recipes</div></div><div class="stat"><div class="k">Flagged submissions</div><div class="v">${queue.filter(unresolved).length}</div><div class="s">Shown first in the queue</div></div>
        <div class="stat"><div class="k">Published this week</div><div class="v">${pubWeek}</div><div class="s">${UI.dNoYear(weekAgo)}–${UI.dLong(UI.iso(today))}</div></div><div class="stat"><div class="k">Eligible creators</div><div class="v">${eligible.length}</div><div class="s">Both thresholds reached</div></div></div>
      <div class="panel" style="margin-top:20px"><h2>Submitted queue</h2><div class="row between"><span class="tag gold">Flagged first</span><select class="range-select" id="queue-filter"><option value="all" ${queueFilter === 'all' ? 'selected' : ''}>Filter: All submissions</option><option value="flagged" ${queueFilter === 'flagged' ? 'selected' : ''}>Filter: Flagged</option><option value="clear" ${queueFilter === 'clear' ? 'selected' : ''}>Filter: No flags</option></select></div>
        <table class="t" style="margin-top:12px"><thead><tr><th>Recipe</th><th>Creator</th><th>Status</th><th>Flags</th><th>Action</th></tr></thead><tbody>
        ${shown.map(r => `<tr class="${r.recipe_id === selected ? 'sel' : ''}"><td>${esc(r.title)}</td><td>${esc(who(r.creator_id))}</td><td>${UI.statusTag(r.status)}</td><td>${r.flags.filter(f => !f.resolved).length ? r.flags.filter(f => !f.resolved).map(f => `<span class="tag red">! ${esc(f.code === 'RESTRICTED' ? 'Restricted' : 'Allergen review')}</span>`).join(' ') : r.flags.length ? '<span class="tag green">Resolved</span>' : '<span class="small">No flags</span>'}</td>
          <td><button class="link-btn" data-action="select-review" data-id="${r.recipe_id}">Review ${r.recipe_id === selected ? '↓' : '→'}</button></td></tr>`).join('') || '<tr><td colspan="5" class="muted">The queue is clear. No recipes are waiting for review.</td></tr>'}</tbody></table></div>
      ${sel ? reviewPanel(sel) : ''}
      <div class="panel" style="margin-top:20px"><h2>Creators ready for recognition</h2><p class="small muted">Confirm only when published recipes ≥ 5 and community saves ≥ 25. Confirmation awards the verified creator badge.</p>${eligibleTable(eligible)}</div>
      <div class="panel" style="margin-top:20px"><h2>Creator Messages</h2><p class="small muted">Compact inbox preview for administrator ${esc(Store.currentUser().full_name)}.</p><div class="stack">${msgs.map(m => msgRow(m)).join('')}</div></div>`);
  }
  function unresolved(r) { return (r.flags || []).some(f => !f.resolved); }
  function eligibleTable(eligible) {
    return `<table class="t"><thead><tr><th>Creator</th><th>Published recipes</th><th>Community saves</th><th>Eligibility</th><th>Action</th></tr></thead><tbody>
      ${eligible.map(x => `<tr><td>${esc(x.user.full_name)}</td><td>${x.totals.published} / 5</td><td>${x.totals.saves} / 25</td><td><span class="tag green">Eligible</span></td><td><button class="btn btn-primary btn-serif btn-sm" data-action="confirm-badge" data-id="${x.user.user_id}">Confirm Badge</button></td></tr>`).join('') || '<tr><td colspan="5" class="muted small">No creator is waiting for a badge.</td></tr>'}</tbody></table>`;
  }
  function msgRow(m) {
    return `<button class="thread-card row between" style="width:100%;text-align:left;cursor:pointer" data-action="open-msg" data-id="${m.message_id}"><div>${esc(who(m.creator_id))}<div class="tiny muted">Priya Ramkissoon · ${esc(m.category)}</div></div><div style="min-width:260px">${esc(m.category)}—${esc(m.subject)}<div class="tiny muted">Received ${UI.dShort(m.sent_at)}</div></div>
      <span class="tag ${m.category === 'Issue' ? 'red' : m.category === 'Question' ? '' : 'gold'}">${esc(m.category)}</span></button>`;
  }
  function reviewPanel(r) {
    const db = Store.db;
    if (draft.id !== r.recipe_id) draft = { id: r.recipe_id, reason: '', category: r.flags.some(f => f.code.startsWith('ALLERGEN')) ? REASONS[2] : r.flags.some(f => f.code === 'RESTRICTED') ? REASONS[4] : REASONS[0] };
    const rows = R.recipeIngredients(db, r.recipe_id), core = rows.filter(x => x.is_core), pantry = rows.filter(x => !x.is_core);
    const fmt = ri => `${esc(UI.ingName(db, ri.ingredient_id))} ${R.formatQty(ri.quantity, ri.unit)} ${ri.unit === 'whole' ? '' : esc(ri.unit)}`;
    const canPub = R.canPublish(r.flags), canRet = R.canReturn(draft.reason);
    const flagHtml = r.flags.map((f, n) => f.resolved
      ? `<div class="note green">${I.check}<div><b>${esc(f.label.replace('Allergen review', 'Allergen flag resolved').replace('Restricted ingredient', 'Restricted ingredient checked'))}</b>Reviewer confirmation recorded by ${esc(who(f.resolved_by))}.</div></div><label class="check"><input type="checkbox" data-flag="${n}" checked>${esc(f.check)}</label>`
      : `<div class="note red">${I.alert}<div><b>${f.resolvable ? 'Unresolved ' : ''}${esc(f.label.replace('Allergen review', 'allergen flag'))}</b>${esc(f.detail)}</div></div>${f.resolvable ? `<label class="check"><input type="checkbox" data-flag="${n}">${esc(f.check)}</label>` : ''}`).join('');
    return `<div class="panel" style="margin-top:20px" id="review"><h2>Review submission</h2><div class="grid" style="grid-template-columns:1fr 1.15fr;gap:24px;align-items:start">
      <div><img src="${UI.photo(r, true)}" alt="" style="border-radius:12px;aspect-ratio:1.5;object-fit:cover;width:100%"><p class="small" style="margin:12px 0 4px">${r.servings} servings · Prep ${r.prep_mins} min · Cook ${r.cook_mins} min</p><p class="small">${esc(r.description)}</p><hr class="rule" style="border-top-width:1px">
        <p class="small" style="margin:10px 0 2px">${core.length} core ingredients</p><p class="tiny muted" style="margin:0">${core.map(fmt).join(' · ')}</p><p class="small" style="margin:10px 0 2px">Pantry / non-core</p><p class="tiny muted" style="margin:0">${pantry.map(fmt).join(' · ') || 'None'}</p>
        <p class="small" style="margin:10px 0 2px">Declared allergens: ${(r.allergens || []).length ? r.allergens.map(R.allergenLabel).join(', ') : 'None declared'}</p>${r.dietary_notes ? `<p class="tiny muted" style="margin:0">Dietary note: ${esc(r.dietary_notes)}</p>` : ''}
        <p class="small" style="margin:10px 0 2px">Method · ${r.steps.length} ordered steps</p><p class="tiny muted" style="margin:0">${r.steps.map(s => esc(s.title)).join(' → ')}</p>
        <a href="${UI.recipeHref(r)}" class="small" style="display:inline-block;margin-top:10px">View complete submission →</a></div>
      <div><div class="row between"><h2 style="margin:0">${esc(r.title)}</h2>${UI.statusTag(r.status)}</div><div class="tiny muted" style="margin-bottom:12px">${esc(who(r.creator_id))} · submitted ${UI.dShort(r.submitted_at)}</div>
        <div class="stack" style="gap:10px">${flagHtml || `<div class="note green">${I.check}<div><b>No automatic flags</b>Recipe and allergen checks found nothing to resolve.</div></div>`}</div>
        <div class="field" style="margin-top:14px"><label>Reason type</label><select class="select" id="rv-cat">${REASONS.map(x => `<option ${x === draft.category ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        <div class="field" style="margin-top:10px"><label>Reason for returning</label><textarea class="textarea" id="rv-reason" placeholder="Explain what the creator needs to change…">${esc(draft.reason)}</textarea></div>
        <p class="tiny muted">A clear reason is required to Return. Publishing requires all flags to be resolved.</p>
        <div class="row"><button class="btn btn-primary btn-serif" data-action="publish" data-id="${r.recipe_id}" ${canPub ? '' : 'disabled'}>Publish recipe</button><button class="btn btn-white btn-serif" id="return-btn" data-action="return" data-id="${r.recipe_id}" ${canRet ? '' : 'disabled'}>Return recipe</button></div>
        <div class="panel white flat small" style="margin-top:14px;padding:12px 14px">Optional recipe media review<br>${r.video_url ? `<a href="${esc(r.video_url)}" target="_blank" rel="noopener">Review recipe video (optional) ›</a>` : '<span class="muted">No video link</span>'}<br>${r.steps.some(s => s.photo) ? `<a href="${UI.recipeHref(r)}">Review step photos (optional) ›</a>` : '<span class="muted">No step photos</span>'}
          <div class="tiny muted" style="margin-top:6px">Optional media does not replace recipe and allergen checks.${r.calories ? ` Estimated calories: ${r.calories} kcal per serving (creator estimate).` : ''}</div></div></div></div></div>`;
  }

  /* ---------- Data management ---------- */
  let nameFilter = '', editing = null, edit = null, editErr = null;
  function data() {
    const db = Store.db, t = R.normalizeTerm(nameFilter);
    const list = db.ingredients.filter(i => i.category !== 'Pantry' && (!t || i.local_name.includes(t) || db.ingredient_variants.some(v => v.ingredient_id === i.ingredient_id && v.variant_name.includes(t))))
      .sort((a, b) => (b.added_by_upload ? 1 : 0) - (a.added_by_upload ? 1 : 0) || a.local_name.localeCompare(b.local_name));
    const feat = R.seasonalFeature(db, Store.today());
    const unm = R.unmatchedSearches(db).slice(0, 6);
    const occ = [...db.occasions].sort((a, b) => (a.date || '0').localeCompare(b.date || '0'));
    return UI.adminFrame('data', `<div class="eyebrow">Platform administrator · Reference data</div>
      <div class="panel" style="margin-top:12px"><h2>Local ingredient names</h2><div class="small" style="margin-bottom:6px">Find an ingredient or spelling variant</div><div class="row" style="flex-wrap:nowrap"><input class="input" id="name-filter" placeholder="Search local names…" value="${esc(nameFilter)}"><button class="btn btn-primary" data-action="edit-ing" data-id="">${I.plus} Add ingredient</button></div>
        <div style="max-height:430px;overflow:auto;margin-top:12px"><table class="t"><thead><tr><th>Canonical local name</th><th>Spelling variants / other names</th><th>Restricted</th><th>Action</th></tr></thead><tbody>
        ${list.map(i => `<tr><td>${esc(i.local_name)}${i.added_by_upload ? ' <span class="tag blue">New from upload</span>' : ''}</td><td class="small">${esc(db.ingredient_variants.filter(v => v.ingredient_id === i.ingredient_id).map(v => v.variant_name).join(', '))}</td><td>${i.is_restricted ? '<span class="tag red">Restricted</span>' : '<span class="tiny">No</span>'}</td><td><button class="link-btn" data-action="edit-ing" data-id="${i.ingredient_id}">Edit →</button></td></tr>`).join('')}</tbody></table></div>
        <div class="note gold" style="margin-top:12px">${I.info}<div><b>Restricted ingredients need care</b>Restricted names are flagged for administrator review when used in a recipe. The flag does not automatically publish or approve the recipe.</div></div></div>
      ${editing !== null ? editPanel() : ''}
      <div class="panel" style="margin-top:20px"><div class="row between"><div><h2 style="margin:0">Unmatched searches</h2><p class="small muted" style="margin:4px 0 0">Terms cooks searched for that the list did not recognise. Add one as a spelling and future searches will find it.</p></div></div>
        <table class="t" style="margin-top:10px"><thead><tr><th>Search term</th><th>Times searched</th><th>Last searched</th><th>Add as a spelling of</th></tr></thead><tbody>
        ${unm.map(x => `<tr><td>${esc(x.term)}</td><td>${x.count}</td><td class="small">${UI.dShort(x.last)}</td><td><div class="row" style="flex-wrap:nowrap"><select class="select" data-unm="${esc(x.term)}" style="max-width:200px"><option value="">Choose ingredient</option>${[...db.ingredients].filter(i => i.category !== 'Pantry').sort((a, b) => a.local_name.localeCompare(b.local_name)).map(i => `<option value="${i.ingredient_id}">${esc(i.local_name)}</option>`).join('')}</select><button class="btn btn-white btn-sm" data-action="map-unm" data-term="${esc(x.term)}">Add</button></div></td></tr>`).join('') || '<tr><td colspan="4" class="muted small">No unmatched searches.</td></tr>'}</tbody></table></div>
      <div class="panel" style="margin-top:20px"><div class="row between"><span class="small muted">Dates control when occasion banners are eligible to appear.</span><button class="btn btn-primary" data-action="edit-occ" data-id="">${I.plus} Add occasion</button></div>
        <table class="t" style="margin-top:12px"><thead><tr><th>Occasion</th><th>Occasion date</th><th>Banner window</th><th>Action</th></tr></thead><tbody>
        ${occ.map(o => `<tr><td>${esc(o.name)}${o.featured ? ' <span class="tag gold">Featured</span>' : ''}</td><td>${o.kind === 'weekly' ? 'Every Sunday' : o.kind === 'anytime' ? 'Any time' : UI.dShort(o.date)}</td>
          <td class="small">${o.kind === 'weekly' ? 'Weekly on Sundays · tag only' : o.kind === 'anytime' ? 'Tag only' : o.banner_start ? `${UI.dNoYear(o.banner_start)}–${UI.dShort(o.banner_end)}${feat.occasion && feat.occasion.occasion_id === o.occasion_id ? ' · <b style="font-weight:400;color:var(--green)">showing now</b>' : ''}` : `21 days before the date${feat.occasion && feat.occasion.occasion_id === o.occasion_id ? ' · <b style="font-weight:400;color:var(--green)">showing now</b>' : ''}`}</td>
          <td>${o.kind === 'dated' ? `<button class="link-btn" data-action="edit-occ" data-id="${o.occasion_id}">Edit →</button>` : '<span class="tiny muted">—</span>'}</td></tr>`).join('')}</tbody></table>
        <p class="tiny muted" style="margin-bottom:0">${feat.mode === 'occasion' ? `Featured upcoming occasion: ${esc(feat.occasion.name)}.` : 'No occasion is in its banner window or within 21 days, so Home shows Popular this week.'} When no occasion is selected, Home shows Popular this week.</p></div>`);
  }
  function editPanel() {
    const db = Store.db, ing = db.ingredients.find(i => i.ingredient_id === editing);
    if (!edit) edit = ing ? { local_name: ing.local_name, variants: db.ingredient_variants.filter(v => v.ingredient_id === ing.ingredient_id).map(v => v.variant_name), is_restricted: ing.is_restricted, newVariant: '' } : { local_name: '', variants: [], is_restricted: false, newVariant: '' };
    return `<div class="grid" style="grid-template-columns:1.1fr 1fr;gap:20px;margin-top:20px;align-items:start"><div class="panel" id="ing-edit"><div class="eyebrow">${ing ? 'Existing ingredient' : 'New ingredient'}</div><h2>${ing ? 'Edit ingredient · ' + esc(ing.local_name) : 'Add ingredient'}</h2>
        <div class="field ${editErr && editErr.field === 'local_name' ? 'has-error' : ''}"><label>Canonical local name *</label><input class="input" id="ed-name" value="${esc(edit.local_name)}">${editErr && editErr.field === 'local_name' ? `<div class="err-text">${esc(editErr.message)}</div>` : ''}</div>
        <div class="label" style="margin-top:12px">Spelling variants</div><div class="row" style="gap:6px;margin-top:6px">${edit.variants.map((v, n) => `<span class="chip" style="background:var(--white);border-color:var(--line)">${esc(v)}<button data-action="ed-del-variant" data-n="${n}" aria-label="Remove">×</button></span>`).join('') || '<span class="tiny muted">None yet</span>'}</div>
        <div class="field ${editErr && editErr.field === 'variant' ? 'has-error' : ''}" style="margin-top:12px"><label>Add another variant</label><div class="row" style="flex-wrap:nowrap"><input class="input" id="ed-variant" placeholder="Enter a unique variant…" value="${esc(edit.newVariant)}"><button class="btn btn-white btn-sm" data-action="ed-add-variant">Add</button></div>
          ${editErr && editErr.field === 'variant' ? `<div class="note red" style="margin-top:8px">${I.alert}<div><b>Each variant needs one home</b>“${esc(editErr.variant)}” is already linked to ${esc(editErr.owner.local_name)}. No changes have been saved. <button class="link-btn" data-action="edit-ing" data-id="${editErr.owner.ingredient_id}">View ${esc(editErr.owner.local_name)} →</button></div></div>` : ''}</div>
        <label class="check" style="margin-top:12px"><input type="checkbox" id="ed-restricted" ${edit.is_restricted ? 'checked' : ''}>Restricted ingredient — flag recipes for review</label>
        ${edit.is_restricted ? `<div class="note gold" style="margin-top:8px">${I.info}<div><b>Review required</b>Recipes using this ingredient are flagged for safety review.</div></div>` : ''}
        <div class="row" style="margin-top:14px"><button class="btn btn-primary btn-serif" data-action="ed-save">${ing ? 'Save ingredient' : 'Add ingredient'}</button><button class="btn btn-white btn-serif" data-action="ed-cancel">Cancel</button></div></div>
      <div class="panel"><span style="display:block;width:26px;color:var(--green)">${I.sprout}</span><p class="small">A canonical name is shown in recipes and ingredient chips. Every spelling variant leads back to that same ingredient.</p><p class="tiny muted">A variant can belong to only one ingredient. Names are matched without case differences or extra spaces.</p>${ing && ing.updated_at ? `<p class="tiny muted">Last updated by ${esc(who(ing.updated_by))} · ${UI.dShort(ing.updated_at)}</p>` : ''}</div></div>`;
  }

  /* ---------- Creator Messages ---------- */
  let openMsg = null, msgFilter = '', replyDraft = '';
  function messages() {
    const db = Store.db, all = [...db.messages].sort((a, b) => b.sent_at.localeCompare(a.sent_at));
    const list = msgFilter ? all.filter(m => m.category === msgFilter) : all;
    const m = all.find(x => x.message_id === openMsg) || list[0];
    if (m && m.message_id !== openMsg) openMsg = m.message_id;
    const wasUnread = m && !m.read;
    const name = m ? who(m.creator_id) : '';
    return UI.adminFrame('admin-messages', head('', 'Review creator messages, respond to suggestions, and resolve creator issues.') + `
      <div class="panel"><div class="row between"><h2 style="margin:0">Creator Messages inbox</h2></div><div class="row" style="gap:6px;margin:10px 0 14px">${[['', 'All'], ['Suggestion', 'Suggestions'], ['Issue', 'Issues'], ['Question', 'Questions']].map(([k, l]) => `<button class="pill ${msgFilter === k ? 'on' : ''}" style="font-size:12px;padding:2px 10px" data-action="msg-filter" data-k="${k}">${l}</button>`).join('')}</div>
        <div class="stack" style="gap:8px">${list.map(x => `<div style="${x.message_id === openMsg ? 'outline:2px solid var(--green-btn);border-radius:12px' : ''}">${msgRow(x)}</div>`).join('') || '<p class="muted small">No messages in this category.</p>'}</div></div>
      ${m ? `<div class="panel" style="margin-top:20px"><h2>Message detail</h2><div class="row between"><h2 style="margin:0;font-size:24px">${esc(m.category)}—${esc(m.subject)}</h2><span class="tag ${m.category === 'Issue' ? 'red' : 'gold'}">${esc(m.category)}</span></div><div class="tiny muted">${esc(name)} · creator · ${UI.dShort(m.sent_at)}</div>
          <div class="row" style="gap:6px;margin:10px 0"><span class="tag" style="background:var(--white)">Category: ${esc(m.category)}</span><span class="tag" style="background:var(--white)">Recipient: ${esc(Store.currentUser().full_name)}</span><span class="tag" style="background:var(--white)">Status: ${m.reply ? 'Replied' : wasUnread ? 'Unread' : 'Read'}</span></div>
          <div class="panel white flat" style="padding:14px 16px"><div class="small muted">Incoming ${esc(m.category.toLowerCase())}</div><p style="white-space:pre-line;margin:6px 0">${esc(m.body)}</p><div class="tiny muted">Sent by ${esc(name)} · ${UI.dShort(m.sent_at)}</div></div>
          ${m.reply ? `<div class="note green" style="margin-top:14px">${I.check}<div><b>Reply delivered</b>The response was sent to ${esc(name)} on ${UI.dShort(m.replied_at)}. The thread now shows a sent reply.</div></div><div class="panel white flat" style="margin-top:10px;padding:14px 16px"><div class="small muted">Administrator response</div><p style="white-space:pre-line;margin:6px 0">${esc(m.reply)}</p></div>`
            : `<div class="note gold" style="margin-top:14px">${I.info}<div><b>${esc(m.category)} received</b>This thread is selected for administrator review.</div></div>
              <h2 style="margin-top:18px;font-size:22px">${esc(m.category)}—${esc(m.subject)} <span class="tag gold" style="vertical-align:middle">Draft reply</span></h2><div class="row" style="gap:6px;margin-bottom:10px"><span class="tag" style="background:var(--white)">From: ${esc(Store.currentUser().full_name)}</span><span class="tag" style="background:var(--white)">To: ${esc(name)}</span></div>
              <div class="field"><label>Reply composer</label><textarea class="textarea" id="reply-text" style="min-height:110px" placeholder="Write a reply. The creator sees it in their Creator kitchen.">${esc(replyDraft)}</textarea></div><div class="row" style="margin-top:10px"><button class="btn btn-primary btn-serif" data-action="send-reply" data-id="${m.message_id}">Send reply</button><button class="btn btn-white btn-serif" data-action="cancel-reply">Cancel</button></div>`}</div>` : ''}`);
  }
  function afterMessagesRender() { if (openMsg) Store.markRead(openMsg); }

  /* ---------- report date ranges ---------- */
  const ranges = { mod: '7', act: '7', demand: '30', seasonal: '120', munm: '60' };
  function rangeOf(key) { const t = Store.today(), days = Number(ranges[key]); return { from: days >= 9999 ? '' : UI.iso(new Date(t.getFullYear(), t.getMonth(), t.getDate() - days)), to: UI.iso(t), days }; }
  function rangeSelect(key) {
    const r = rangeOf(key);
    const label = d => { const t = Store.today(), f = new Date(t.getFullYear(), t.getMonth(), t.getDate() - d); return d >= 9999 ? 'All time' : `${UI.dNoYear(UI.iso(f))} – ${UI.dShort(UI.iso(t))}`; };
    return `<select class="range-select" data-range="${key}">${[7, 30, 90, 120, 9999].map(d => `<option value="${d}" ${String(d) === String(ranges[key]) ? 'selected' : ''}>${label(d)}</option>`).join('')}</select>`;
  }
  function setRange(k, v) { ranges[k] = v; }

  /* ---------- Moderation Summary Report ---------- */
  function modSummary() {
    const db = Store.db, r = rangeOf('mod'), s = R.moderationSummary(db, r.from, r.to);
    const pct = s.received ? Math.round(s.published / s.received * 100) : 0;
    const top = s.reasons.map(x => x.count + ' ' + x.reason.toLowerCase()).join('; ');
    return UI.adminFrame('mod-summary', `<div class="panel"><div class="row between" style="align-items:flex-start"><div><div class="eyebrow">Administrator report</div><h1 style="font-size:34px;margin:0">Moderation Summary</h1><div class="small muted">${r.from ? UI.dNoYear(r.from) + '–' + UI.dLong(r.to) : 'All time'} · all recipe submissions in this reporting period</div></div>${rangeSelect('mod')}</div>
      <div class="grid g4" style="gap:14px;margin-top:18px"><div class="stat"><div class="k">Received</div><div class="v">${s.received}</div><div class="s">Submissions this period</div></div><div class="stat"><div class="k">Published</div><div class="v">${s.published}</div><div class="s">${pct}% of received submissions</div></div>
        <div class="stat"><div class="k">Returned</div><div class="v">${s.returned}</div><div class="s">Creator changes requested</div></div><div class="stat"><div class="k">Still Submitted</div><div class="v">${s.submitted}</div><div class="s">${s.flagged} unresolved flag${s.flagged === 1 ? '' : 's'}</div></div></div>
      <table class="t" style="margin-top:18px"><thead><tr><th>Outcome</th><th>Recipes</th><th>Primary reason / note</th><th>Next action</th></tr></thead><tbody>
        <tr><td>Published</td><td>${s.published}</td><td>Recipe and allergen checks completed</td><td>No action required</td></tr>
        <tr><td>Returned</td><td>${s.returned}</td><td>${esc(top) || '—'}</td><td>${s.returned ? 'Awaiting creator edits' : 'No action required'}</td></tr>
        <tr><td>Submitted</td><td>${s.submitted}</td><td>${s.flagged ? esc(s.flaggedTitles.join(', ')) + ' flagged; ' : ''}${s.submitted - s.flagged} routine review${s.submitted - s.flagged === 1 ? '' : 's'}</td><td>${s.submitted ? '<a href="#moderation">Resolve flag &amp; review queue</a>' : 'No action required'}</td></tr></tbody></table>
      <p class="tiny muted">Counts reconcile: ${s.published} Published + ${s.returned} Returned + ${s.submitted} Submitted = ${s.received} received. Average review time in this period: ${s.avgHours ? (s.avgHours >= 24 ? (s.avgHours / 24).toFixed(1) + ' days' : Math.round(s.avgHours) + ' hours') : 'no decisions yet'}. This report covers moderation, not shopping demand.</p></div>`);
  }

  /* ---------- Creator Activity Report ---------- */
  function creatorActivity() {
    const r = rangeOf('act'), rows = R.creatorActivity(Store.db, r.from, r.to);
    const status = x => x.verified ? '<span class="verified">✓ Verified</span>' : x.eligible ? '<span class="tag green">Eligible · pending</span>' : '<span class="tag">Not eligible</span>';
    return UI.adminFrame('creator-activity', `<div class="panel"><div class="row between" style="align-items:flex-start"><div><div class="eyebrow">Administrator report</div><h1 style="font-size:34px;margin:0">Creator Activity</h1><div class="small muted">Activity during ${r.from ? UI.dNoYear(r.from) + '–' + UI.dLong(r.to) : 'all time'} · lifetime totals for badge eligibility</div></div>${rangeSelect('act')}</div>
      <table class="t" style="margin-top:16px"><thead><tr><th>Creator</th><th>New submissions</th><th>Published total</th><th>Saves total</th><th>Verification</th><th></th></tr></thead><tbody>
      ${rows.map(x => `<tr><td>${esc(x.user.full_name)}</td><td>${x.newSubmissions}</td><td>${x.published} / 5</td><td>${x.saves} / 25</td><td>${status(x)}</td><td>${x.eligible && !x.verified ? `<button class="btn btn-primary btn-serif btn-sm" data-action="confirm-badge" data-id="${x.user.user_id}">Confirm Badge</button>` : ''}</td></tr>`).join('')}</tbody></table>
      <p class="tiny muted">${rows.reduce((s, x) => s + x.newSubmissions, 0)} new submissions across ${rows.length} creators. Eligibility requires both goals; only an administrator can confirm a badge.</p></div>`);
  }

  /* ---------- Massy Demand Dashboard (FR13) ---------- */
  const privacy = `<span class="tag green" style="font-size:12px;padding:5px 10px">${I.lock} Totals only · no personal data</span>`;
  const mhead = (title, sub, key) => `<div class="panel"><div class="row between" style="align-items:flex-start"><div><div class="eyebrow">Massy demand report</div><h1 style="font-size:34px;margin:0">${title}</h1><div class="small muted">${sub}</div></div><div class="row">${privacy}${rangeSelect(key)}</div></div>`;
  function demand() {
    const db = Store.db, r = rangeOf('demand'), rows = R.ingredientDemand(db, r.from, r.to);
    const searches = db.search_log.filter(s => R.inRange(s.searched_at, r.from, r.to)), saves = db.saved_recipes.filter(s => R.inRange(s.saved_at, r.from, r.to));
    return UI.adminFrame('demand', mhead('Ingredient Demand', 'What Sunday Lunch cooks want to cook with, from anonymous searches and saves.', 'demand') + `
      <div class="grid g4" style="gap:14px;margin-top:18px"><div class="stat"><div class="k">Ingredient searches</div><div class="v">${searches.length.toLocaleString()}</div><div class="s">${searches.filter(s => s.is_matched).length} matched to an ingredient</div></div><div class="stat"><div class="k">Recipe saves</div><div class="v">${saves.length}</div><div class="s">Counted against each core ingredient</div></div>
        <div class="stat"><div class="k">Top ingredient</div><div class="v" style="font-size:24px">${rows[0] ? esc(rows[0].name) : '—'}</div><div class="s">${rows[0] ? rows[0].total + ' searches and saves' : ''}</div></div><div class="stat"><div class="k">Searches with no match</div><div class="v">${searches.filter(s => !s.is_matched).length}</div><div class="s"><a href="#massy-unmatched">See the terms →</a></div></div></div>
      <h2 style="margin-top:22px">Top ${R.RULES.TOP_INGREDIENTS} ingredients</h2><div class="panel white flat"><div class="chart-box"><canvas id="chart-demand" aria-label="Bar chart of the top ingredients by searches and saves"></canvas></div></div>
      <table class="t" style="margin-top:16px"><thead><tr><th>#</th><th>Ingredient</th><th class="num">Searches</th><th class="num">Saves</th><th class="num">Total</th></tr></thead><tbody>${rows.map((x, n) => `<tr><td>${n + 1}</td><td>${esc(x.name)}</td><td class="num">${x.searches}</td><td class="num">${x.saves}</td><td class="num">${x.total}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No activity in this period.</td></tr>'}</tbody></table>
      <p class="tiny muted">Saves count toward every core ingredient in the saved recipe. Search terms in other spellings are counted under their canonical local name.</p></div>`);
  }
  function seasonalDemand() {
    const r = rangeOf('seasonal'), s = R.seasonalDemand(Store.db, r.from, r.to);
    return UI.adminFrame('seasonal-demand', mhead('Seasonal Demand', 'Weekly searches and saves linked to each occasion. Watch demand build ahead of the day.', 'seasonal') + `
      <div class="panel white flat" style="margin-top:18px"><div class="chart-box" style="height:360px"><canvas id="chart-seasonal" aria-label="Line chart of weekly demand by occasion"></canvas></div></div>
      <table class="t" style="margin-top:16px"><thead><tr><th>Occasion</th><th class="num">Last 4 weeks</th><th class="num">4 weeks before</th><th class="num">Change</th></tr></thead><tbody>
      ${s.lines.map(l => { const a = l.values.slice(-4).reduce((x, y) => x + y, 0), b = l.values.slice(-8, -4).reduce((x, y) => x + y, 0), ch = b ? Math.round((a - b) / b * 100) : 0;
        return `<tr><td>${esc(l.name)}</td><td class="num">${a}</td><td class="num">${b}</td><td class="num" style="color:${ch >= 0 ? 'var(--green)' : 'var(--red)'}">${ch >= 0 ? '▲' : '▼'} ${Math.abs(ch)}%</td></tr>`; }).join('')}</tbody></table></div>`);
  }
  function massyUnmatched() {
    const r = rangeOf('munm'), rows = R.unmatchedSearches(Store.db, r.from, r.to);
    return UI.adminFrame('massy-unmatched', mhead('Unmatched Searches', 'Ingredients people looked for that no recipe uses yet. A sign of unmet demand.', 'munm') + `
      <table class="t" style="margin-top:18px"><thead><tr><th>Search term</th><th class="num">Times searched</th><th>Last searched</th></tr></thead><tbody>${rows.map(x => `<tr><td>${esc(x.term)}</td><td class="num">${x.count}</td><td>${UI.dShort(x.last)}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">No unmatched searches in this period.</td></tr>'}</tbody></table></div>`);
  }


  /* ---------- Staff accounts (Final Project): only an administrator creates Administrator and Massy accounts ---------- */
  let staffErr = {}, staffVals = {};
  function accounts() {
    const db = Store.db, me = Store.currentUser(), e = staffErr, v = staffVals, err = k => e[k] ? `<div class="err-text">${esc(e[k])}</div>` : '';
    const staff = db.users.filter(u => u.role === 'admin' || u.role === 'massy').sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    const counts = { home_cook: db.users.filter(u => u.role === 'home_cook').length, creator: db.users.filter(u => u.role === 'creator').length };
    return UI.adminFrame('accounts', `${head('Staff accounts', 'Create Administrator and Massy accounts. Home cooks and content creators sign themselves up on the Create Account page.')}<h1 style="font-size:34px;margin:0 0 16px">Staff accounts</h1>
      <div class="grid g2" style="align-items:start"><form class="panel stack" data-form="staff" novalidate><h2>Create a staff account</h2>
        <div class="field ${e.full_name ? 'has-error' : ''}"><label>Full name *</label><input class="input" name="full_name" value="${esc(v.full_name || '')}">${err('full_name')}</div>
        <div class="field ${e.email ? 'has-error' : ''}"><label>Work email *</label><input class="input" name="email" type="email" value="${esc(v.email || '')}">${err('email')}</div>
        <div class="field ${e.role ? 'has-error' : ''}"><label>Account type *</label><select class="select" name="role"><option value="massy" ${v.role !== 'admin' ? 'selected' : ''}>Massy administrator · demand reports only</option><option value="admin" ${v.role === 'admin' ? 'selected' : ''}>Platform administrator · moderation and data</option></select>${err('role')}</div>
        <div class="note gold">${I.lock}<div><b>Temporary password: password</b>The new account starts with this password and must choose its own the first time it signs in. Share it with the person directly.</div></div>
        <button class="btn btn-primary btn-serif" style="align-self:flex-start">Create account</button></form>
        <div class="panel"><h2>Who can create which account</h2><table class="t"><thead><tr><th>Account type</th><th>Created by</th><th>Accounts</th></tr></thead><tbody>
          <tr><td>Home cook</td><td class="small">The person, on Create Account</td><td>${counts.home_cook}</td></tr><tr><td>Content creator</td><td class="small">The person, on Create Account or by switching from Home cook</td><td>${counts.creator}</td></tr>
          <tr><td>Massy administrator</td><td class="small">An existing Platform administrator only</td><td>${staff.filter(u => u.role === 'massy').length}</td></tr><tr><td>Platform administrator</td><td class="small">An existing Platform administrator only</td><td>${staff.filter(u => u.role === 'admin').length}</td></tr></tbody></table></div></div>
      <div class="panel" style="margin-top:22px"><h2>Staff accounts</h2><table class="t"><thead><tr><th>Name</th><th>Email</th><th>Type</th><th>Created</th><th>Password</th></tr></thead><tbody>
        ${staff.map(u => `<tr><td>${esc(u.full_name)}${u.user_id === me.user_id ? ' (you)' : ''}</td><td class="small">${esc(u.email)}</td><td class="small">${esc(UI.roleLabel[u.role])}</td><td class="small">${UI.dShort(u.created_at)}${u.created_by ? ' · by ' + esc(who(u.created_by)) : ''}</td><td>${u.must_change_password ? '<span class="tag gold">Temporary · change due</span>' : '<span class="tag green">Set by user</span>'}</td></tr>`).join('')}</tbody></table></div>`);
  }

  return { accounts, moderation, data, messages, afterMessagesRender, modSummary, creatorActivity, demand, seasonalDemand, massyUnmatched, rangeOf, setRange, REASONS,
    state: () => ({ queueFilter, selected, draft, nameFilter, editing, edit, editErr, openMsg, msgFilter, replyDraft }),
    set: o => { if ('queueFilter' in o) queueFilter = o.queueFilter; if ('selected' in o) selected = o.selected; if ('nameFilter' in o) nameFilter = o.nameFilter; if ('editing' in o) { editing = o.editing; edit = null; editErr = null; }
      if ('editErr' in o) editErr = o.editErr; if ('openMsg' in o) { openMsg = o.openMsg; replyDraft = ''; } if ('msgFilter' in o) msgFilter = o.msgFilter; if ('replyDraft' in o) replyDraft = o.replyDraft; if ('staffErr' in o) staffErr = o.staffErr; if ('staffVals' in o) staffVals = o.staffVals; },
    draft: () => draft, edit: () => edit };
})();
