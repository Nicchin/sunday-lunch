/* Sunday Lunch – prototype data store
   Builds the database (the 11 planned tables plus messages) from SEED, keeps it in the browser and
   holds every action that changes data. Each action applies the rules in rules.js.
   In the Final Project these actions move to Supabase with the same names. */

const Store = (() => {
  const KEY = 'sundaylunch.db.v8', SESSION_KEY = 'sundaylunch.session.v6', CLOCK_KEY = 'sundaylunch.clock.v6';
  const R = SundayRules;
  let db = null; const listeners = [];

  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const pad = n => String(n).padStart(2, '0');
  const isoDate = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const isoDateTime = d => isoDate(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':00';
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  let idc = Date.now() % 100000; const newId = p => p + '_' + (++idc).toString(36);
  const safeGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const safeRemove = k => { try { localStorage.removeItem(k); } catch (e) { } };

  /* ---------- build the database from SEED ---------- */
  function build() {
    const rand = rng(20261109);
    const d = { users: [], recipes: [], ingredients: [], ingredient_variants: [], recipe_ingredients: [], occasions: [], recipe_occasions: [], saved_recipes: [],
      search_log: [], moderation_log: [], unit_conversions: [], messages: [], families: [], family_links: [], family_requests: [] };

    SEED.ingredientRows.forEach(([key, local, intl, cat, allergen, restricted, variants, hidden]) => {
      d.ingredients.push({ ingredient_id: 'i_' + key, local_name: local, international_name: intl, category: cat, allergen: allergen || null, hidden_allergen: !!hidden, is_restricted: restricted, updated_by: 'u_admin', updated_at: '2026-10-19T10:00:00' });
      variants.forEach((v, n) => d.ingredient_variants.push({ variant_id: 'v_' + key + n, ingredient_id: 'i_' + key, variant_name: v }));
    });
    SEED.users.forEach(u => d.users.push({ user_id: 'u_' + u.key, full_name: u.full_name, email: u.email, password: 'Test@1234', role: u.role, unit_preference: u.unit_preference,
      consent_given_at: u.since + 'T09:00:00', is_verified: !!u.is_verified, verified_at: u.is_verified ? '2026-09-30T10:00:00' : null, email_visible: false, bio: u.bio || '', location: u.location || '', created_at: u.since + 'T09:00:00', sample: false, family_id: null, must_change_password: false }));
    for (let i = 1; i <= 60; i++) d.users.push({ user_id: 'u_cook' + i, full_name: 'Sample Cook ' + i, email: 'cook' + i + '@sample.sl.test', password: 'Test@1234', role: 'home_cook', unit_preference: i % 3 ? 'metric' : 'imperial', consent_given_at: '2026-06-15T09:00:00', is_verified: false, email_visible: false, created_at: '2026-06-15T09:00:00', sample: true, family_id: null, must_change_password: false });
    d.occasions = SEED.occasions.map(o => ({ ...o }));
    d.unit_conversions = SEED.conversionRows.map(([ing, from, to, factor], n) => ({ conversion_id: 'c' + n, ingredient_id: ing ? 'i_' + ing : null, unit_from: from, unit_to: to, factor }));

    SEED.recipeRows.forEach(r => {
      const id = 'r_' + r.key, status = r.status || 'Published';
      const published = r.published ? new Date(r.published + 'T10:00:00') : null;
      const submitted = r.submitted ? new Date(r.submitted) : addDays(published, -1 - Math.floor(rand() * 3));
      d.recipes.push({ recipe_id: id, creator_id: 'u_' + r.creator, title: r.title, tagline: r.tagline, description: r.description, category: r.category,
        prep_mins: r.prep, cook_mins: r.cook, time_note: r.time_note || '', servings: r.servings, calories: r.calories, image: r.image || null, hero: r.hero || r.image || null,
        allergens: r.allergens, dietary_notes: r.dietary || '', kitchen_note: r.note || '', storage_note: r.storage || '', video_url: r.video || '', status, save_count: 0,
        steps: r.steps.map(([title, text, photo]) => ({ title, text, photo: photo || null })), source: r.status ? '' : 'Adapted from the Naparima Girls\' High School Cookbook',
        submitted_at: isoDateTime(submitted), published_at: published ? isoDateTime(published) : null, updated_at: isoDateTime(r.returned ? new Date(r.returned) : published || submitted), flags: [], last_return_reason: r.returnReason || null, last_returned_at: r.returned || null, family_id: r.family ? 'f_' + r.family : null });
      r.ings.forEach(([qty, unit, key, note, household, core], n) => d.recipe_ingredients.push({ recipe_id: id, ingredient_id: 'i_' + key, quantity: qty, unit, note, household, is_core: core, position: n }));
      r.occasions.forEach(o => d.recipe_occasions.push({ recipe_id: id, occasion_id: o }));
    });
    d.recipes.forEach(rec => { rec.flags = R.moderationFlags(rec, d.recipe_ingredients, d.ingredients); if (rec.status === 'Published') rec.flags.forEach(f => { f.resolved = true; f.resolved_by = 'u_admin'; }); });

    // Saves: each published recipe gets exactly its listed number of saves from different accounts
    const today = new Date(2026, 10, 8);
    const cooks = d.users.filter(u => u.sample).map(u => u.user_id);
    const homecookSaves = ['r_pelau', 'r_macpie', 'r_sorrel'];
    SEED.recipeRows.filter(r => !r.status).forEach(r => {
      const id = 'r_' + r.key, rec = d.recipes.find(x => x.recipe_id === id);
      const pool = [...cooks].sort(() => rand() - 0.5); if (homecookSaves.includes(id)) pool.unshift('u_homecook');
      const start = new Date(rec.published_at), span = Math.max(1, R.daysBetween(start, today));
      for (let i = 0; i < r.saves; i++) { const when = addDays(start, Math.floor(Math.pow(rand(), 0.7) * span)); when.setHours(8 + Math.floor(rand() * 13), Math.floor(rand() * 60)); d.saved_recipes.push({ user_id: pool[i], recipe_id: id, saved_at: isoDateTime(when) }); }
      rec.save_count = r.saves;
    });

    // Search log: anonymous searches from 1 July to 8 November 2026 (no user identifier is stored)
    const base = { chicken: 9, pigeon_peas: 6, shadon_beni: 5, saltfish: 6, channa: 5, split_peas: 5, flour: 4, pumpkin: 5, coconut_milk: 4, dasheen_bush: 4, ochro: 4, curry_powder: 4, green_fig: 3,
      cassava: 3, duck: 3, goat: 3, corn: 3, macaroni: 4, cheese: 3, sorrel: 2, ham: 2, cloves: 1, geera: 2, ghee: 1, crab: 2, coconut: 2, dasheen: 2, potato: 3, eggs: 2, tomato: 2, pimento: 3, fish: 2 };
    const seasonal = [{ keys: ['dasheen_bush', 'ochro', 'green_fig', 'crab', 'coconut'], from: '2026-07-18', to: '2026-08-01', lift: 6 },
      { keys: ['chicken', 'duck', 'curry_powder', 'goat', 'pigeon_peas'], from: '2026-08-18', to: '2026-08-31', lift: 5 },
      { keys: ['split_peas', 'channa', 'flour', 'geera', 'ghee', 'potato'], from: '2026-10-20', to: '2026-11-08', lift: 7 },
      { keys: ['sorrel', 'ham', 'cloves', 'pigeon_peas', 'macaroni', 'cheese', 'cassava'], from: '2026-10-25', to: '2026-11-08', lift: 6 }];
    const spell = { shadon_beni: ['shado beni', 'chadon beni', 'shadon beni', 'culantro'], channa: ['channa', 'chickpeas', 'chana'], ochro: ['ochro', 'okra'], pigeon_peas: ['pigeon peas', 'gungo peas'], split_peas: ['split peas', 'dhal'], green_fig: ['green fig', 'green banana'], potato: ['potatoes', 'aloo'], fish: ['kingfish', 'carite', 'fish'] };
    for (let day = new Date(2026, 6, 1); day <= today; day = addDays(day, 1)) {
      const ds = isoDate(day);
      const w = Object.entries(base).map(([k, v]) => { let lift = 0; seasonal.forEach(s => { if (s.keys.includes(k) && ds >= s.from && ds <= s.to) lift += s.lift; }); return [k, v + lift]; });
      const total = w.reduce((s, [, v]) => s + v, 0), count = 8 + Math.floor(rand() * 8) + (day.getDay() % 6 === 0 ? 5 : 0);
      for (let i = 0; i < count; i++) {
        let x = rand() * total, key = w[0][0]; for (const [k, v] of w) { x -= v; if (x <= 0) { key = k; break; } }
        const ing = d.ingredients.find(g => g.ingredient_id === 'i_' + key), sp = spell[key] || [ing.local_name];
        const when = new Date(day); when.setHours(7 + Math.floor(rand() * 15), Math.floor(rand() * 60));
        d.search_log.push({ search_id: 's' + d.search_log.length, search_term: sp[Math.floor(rand() * sp.length)], ingredient_id: ing.ingredient_id, is_matched: true, searched_at: isoDateTime(when) });
      }
    }
    SEED.unmatchedTerms.forEach(([term, n]) => { for (let i = 0; i < n; i++) { const when = addDays(new Date(2026, 9, 1), Math.floor(rand() * 38)); when.setHours(9 + Math.floor(rand() * 12)); d.search_log.push({ search_id: 's' + d.search_log.length, search_term: term, ingredient_id: null, is_matched: false, searched_at: isoDateTime(when) }); } });

    // Moderation history: published recipes were published by the administrator; some were returned first
    d.recipes.filter(r => r.status === 'Published').forEach((r, n) => {
      if (n % 3 === 1) {
        const first = addDays(new Date(r.submitted_at), -4), ret = addDays(first, 1); ret.setHours(11, 15);
        const reason = SEED.returnReasons[n % SEED.returnReasons.length];
        d.moderation_log.push({ log_id: 'm' + d.moderation_log.length, recipe_id: r.recipe_id, admin_id: 'u_admin', decision: 'Returned', reason: reason + '. Please update and resubmit.', reason_category: reason, flags: [], submitted_at: isoDateTime(first), decided_at: isoDateTime(ret) });
      }
      d.moderation_log.push({ log_id: 'm' + d.moderation_log.length, recipe_id: r.recipe_id, admin_id: 'u_admin', decision: 'Published', reason: '', reason_category: null, flags: [], submitted_at: r.submitted_at, decided_at: r.published_at });
    });
    const ret = SEED.recipeRows.find(r => r.status === 'Returned');
    d.moderation_log.push({ log_id: 'm' + d.moderation_log.length, recipe_id: 'r_' + ret.key, admin_id: 'u_admin', decision: 'Returned', reason: ret.returnReason, reason_category: ret.returnCategory, flags: [], submitted_at: ret.submitted, decided_at: ret.returned });

    // Families (Final Project): members, direct connections and one waiting connection request
    SEED.families.forEach(f => { d.families.push({ family_id: 'f_' + f.key, name: f.name, owner_id: 'u_' + f.owner, invite_code: f.code, created_at: f.since + 'T10:00:00' });
      f.members.forEach(m => { const u = d.users.find(x => x.user_id === 'u_' + m); if (u) u.family_id = 'f_' + f.key; }); });
    SEED.familyLinks.forEach(([a, b, at]) => d.family_links.push({ family_a: 'f_' + a, family_b: 'f_' + b, linked_at: at }));
    SEED.familyRequests.forEach((q, n) => d.family_requests.push({ request_id: 'fr' + n, from_family: 'f_' + q.from, to_family: 'f_' + q.to, requested_at: q.at, status: 'Waiting' }));

    SEED.messages.forEach((m, n) => d.messages.push({ message_id: 'msg' + n, creator_id: 'u_' + m.from, category: m.category, subject: m.subject, body: m.body, sent_at: m.at, reply: m.reply, replied_at: m.replied_at || null, read: !!m.reply }));
    return d;
  }

  /* ---------- persistence ---------- */
  function load() { const raw = safeGet(KEY); if (raw) { try { db = JSON.parse(raw); return db; } catch (e) { } } db = build(); persist(); return db; }
  function persist() { safeSet(KEY, JSON.stringify(db)); listeners.forEach(fn => fn()); }
  function reset() { db = build(); safeRemove(SESSION_KEY); safeRemove(CLOCK_KEY); memorySession = null; persist(); }
  function onChange(fn) { listeners.push(fn); }

  /* ---------- prototype clock: lets testers set the date for the seasonal banner ---------- */
  function today() { const s = safeGet(CLOCK_KEY); if (s) return R.parseDate(s); const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function setToday(iso) { if (iso) safeSet(CLOCK_KEY, iso); else safeRemove(CLOCK_KEY); }
  function clockIsSet() { return !!safeGet(CLOCK_KEY); }
  function nowIso() { const t = today(), n = new Date(); t.setHours(n.getHours(), n.getMinutes()); return isoDateTime(t); }

  /* ---------- accounts (FR1, FR2) ---------- */
  let memorySession = null;
  function currentUser() { const id = safeGet(SESSION_KEY) || memorySession; return id ? db.users.find(u => u.user_id === id) || null : null; }
  function login(email, password) {
    const e = String(email || '').trim().toLowerCase();
    const u = db.users.find(x => x.email.toLowerCase() === e);
    if (!e || !password || !u || u.password !== password) return { ok: false, code: 'MISMATCH' };
    memorySession = u.user_id; safeSet(SESSION_KEY, u.user_id); return { ok: true, user: u };
  }
  function logout() { memorySession = null; safeRemove(SESSION_KEY); }
  function register(f) {
    const e = {}, email = String(f.email || '').trim().toLowerCase();
    if (!f.full_name || !f.full_name.trim()) e.full_name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.';
    else if (db.users.some(u => u.email.toLowerCase() === email)) e.email = 'exists';
    const pw = R.passwordProblem(f.password); if (pw) e.password = pw;
    else if (f.confirm_password !== undefined && f.confirm_password !== f.password) e.confirm_password = 'The two passwords don’t match.';
    if (f.role && !['home_cook', 'creator'].includes(f.role)) e.role = 'Administrator and Massy accounts are created by an administrator.';
    if (!f.consent) e.consent = 'Please agree to the Community Guidelines and Privacy Policy.';
    if (Object.keys(e).length) return { ok: false, errors: e };
    const u = { user_id: newId('u'), full_name: f.full_name.trim(), email, password: f.password, role: f.role === 'creator' ? 'creator' : 'home_cook', unit_preference: f.unit_preference === 'imperial' ? 'imperial' : 'metric',
      consent_given_at: nowIso(), is_verified: false, email_visible: false, bio: '', location: '', created_at: nowIso(), sample: false, family_id: null, must_change_password: false };
    db.users.push(u); memorySession = u.user_id; safeSet(SESSION_KEY, u.user_id); persist(); return { ok: true, user: u };
  }
  function updateProfile(userId, changes) {
    const u = db.users.find(x => x.user_id === userId);
    if (changes.email !== undefined) {
      const em = String(changes.email).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return { ok: false, message: 'Enter a valid email address.' };
      if (db.users.some(x => x.user_id !== userId && x.email.toLowerCase() === em)) return { ok: false, message: 'That email is already registered.' };
      changes.email = em;
    }
    if (changes.full_name !== undefined && !changes.full_name.trim()) return { ok: false, message: 'Enter your full name.' };
    Object.assign(u, changes); persist(); return { ok: true };
  }
  function switchToCreator(userId) { return updateProfile(userId, { role: 'creator' }); }


  /* ---------- staff accounts (Final Project): only an administrator creates Administrator or Massy accounts ---------- */
  function createStaffAccount(adminId, f) {
    const actor = db.users.find(u => u.user_id === adminId), e = {}, email = String(f.email || '').trim().toLowerCase();
    if (!R.canCreateStaff(actor, f.role)) return { ok: false, errors: { role: 'Only an administrator can create Administrator or Massy accounts.' } };
    if (!f.full_name || !f.full_name.trim()) e.full_name = 'Enter the person’s full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.';
    else if (db.users.some(u => u.email.toLowerCase() === email)) e.email = 'That email already has an account.';
    if (Object.keys(e).length) return { ok: false, errors: e };
    const u = { user_id: newId('u'), full_name: f.full_name.trim(), email, password: R.DEFAULT_STAFF_PASSWORD, role: f.role, unit_preference: 'metric', consent_given_at: null, is_verified: false, email_visible: false,
      bio: '', location: '', created_at: nowIso(), created_by: adminId, sample: false, family_id: null, must_change_password: true };
    db.users.push(u); persist(); return { ok: true, user: u };
  }
  function changePassword(userId, current, next, confirm) {
    const u = db.users.find(x => x.user_id === userId);
    if (!u || u.password !== current) return { ok: false, errors: { current: 'Your current password is not correct.' } };
    const p = R.passwordProblem(next); if (p) return { ok: false, errors: { next: p } };
    if (next === current) return { ok: false, errors: { next: 'Choose a new password, not the one you have now.' } };
    if (next !== confirm) return { ok: false, errors: { confirm: 'The two passwords don’t match.' } };
    u.password = next; u.must_change_password = false; u.password_changed_at = nowIso(); persist(); return { ok: true };
  }

  /* ---------- families (Final Project) ---------- */
  const familyOf = u => u && u.family_id ? db.families.find(f => f.family_id === u.family_id) || null : null;
  const userById = id => db.users.find(x => x.user_id === id);
  function makeCode(name) { const base = (String(name).replace(/[^a-z]/gi, '').toUpperCase() + 'FAMI').slice(0, 4); let c; do { c = base + '-' + (1000 + Math.floor(Math.random() * 9000)); } while (db.families.some(f => f.invite_code === c)); return c; }
  const byCode = code => db.families.find(f => f.invite_code === String(code || '').trim().toUpperCase());
  function createFamily(userId, name) {
    const u = userById(userId);
    if (u.family_id) return { ok: false, message: 'You already belong to a family. Leave it first to start a new one.' };
    if (!name || name.trim().length < 2) return { ok: false, message: 'Give your family a name, such as “Chin Family”.' };
    const f = { family_id: newId('f'), name: name.trim(), owner_id: userId, invite_code: makeCode(name), created_at: nowIso() };
    db.families.push(f); u.family_id = f.family_id; persist(); return { ok: true, family: f };
  }
  function joinFamily(userId, code) {
    const u = userById(userId), f = byCode(code);
    if (u.family_id) return { ok: false, message: 'You already belong to a family. Leave it first to join another.' };
    if (!f) return { ok: false, message: 'That family code wasn’t found. Check it with the family owner.' };
    u.family_id = f.family_id; persist(); return { ok: true, family: f };
  }
  function leaveFamily(userId) {
    const u = userById(userId), f = familyOf(u); if (!f) return { ok: false };
    if (f.owner_id === userId && db.users.some(x => x.family_id === f.family_id && x.user_id !== userId)) return { ok: false, message: 'Hand the family to another member or remove the other members before you leave.' };
    u.family_id = null;
    if (!db.users.some(x => x.family_id === f.family_id)) { // last member: the family closes and its connections end
      db.families = db.families.filter(x => x.family_id !== f.family_id);
      db.family_links = db.family_links.filter(l => l.family_a !== f.family_id && l.family_b !== f.family_id);
      db.family_requests = db.family_requests.filter(q => q.from_family !== f.family_id && q.to_family !== f.family_id);
    }
    persist(); return { ok: true };
  }
  function removeMember(ownerId, memberId) {
    const f = familyOf(userById(ownerId)), m = userById(memberId);
    if (!f || f.owner_id !== ownerId || !m || m.family_id !== f.family_id || memberId === ownerId) return { ok: false, message: 'Only the family owner can remove members.' };
    m.family_id = null; persist(); return { ok: true, member: m };
  }
  function makeOwner(ownerId, memberId) {
    const f = familyOf(userById(ownerId)), m = userById(memberId);
    if (!f || f.owner_id !== ownerId || !m || m.family_id !== f.family_id) return { ok: false, message: 'Only the family owner can hand over the family.' };
    f.owner_id = memberId; persist(); return { ok: true, member: m };
  }
  const linked = (a, b) => db.family_links.some(l => (l.family_a === a && l.family_b === b) || (l.family_a === b && l.family_b === a));
  function requestConnection(ownerId, code) {
    const mine = familyOf(userById(ownerId)), other = byCode(code);
    if (!mine || mine.owner_id !== ownerId) return { ok: false, message: 'Only the family owner can connect families.' };
    if (!other) return { ok: false, message: 'That family code wasn’t found. Ask the other family’s owner for their code.' };
    if (other.family_id === mine.family_id) return { ok: false, message: 'That is your own family’s code.' };
    if (linked(mine.family_id, other.family_id)) return { ok: false, message: 'Your families are already connected.' };
    if (db.family_requests.some(q => q.status === 'Waiting' && ((q.from_family === mine.family_id && q.to_family === other.family_id) || (q.from_family === other.family_id && q.to_family === mine.family_id)))) return { ok: false, message: 'A connection request between your families is already waiting.' };
    const q = { request_id: newId('fr'), from_family: mine.family_id, to_family: other.family_id, requested_at: nowIso(), status: 'Waiting' };
    db.family_requests.push(q); persist(); return { ok: true, other };
  }
  function respondConnection(ownerId, requestId, accept) {
    const mine = familyOf(userById(ownerId)), q = db.family_requests.find(x => x.request_id === requestId);
    if (!mine || mine.owner_id !== ownerId || !q || q.to_family !== mine.family_id || q.status !== 'Waiting') return { ok: false, message: 'This request can’t be answered.' };
    q.status = accept ? 'Accepted' : 'Declined'; q.answered_at = nowIso();
    if (accept) db.family_links.push({ family_a: q.from_family, family_b: q.to_family, linked_at: nowIso() });
    persist(); return { ok: true, other: db.families.find(f => f.family_id === q.from_family) };
  }
  function disconnect(ownerId, otherId) {
    const mine = familyOf(userById(ownerId));
    if (!mine || mine.owner_id !== ownerId) return { ok: false, message: 'Only the family owner can disconnect families.' };
    db.family_links = db.family_links.filter(l => !((l.family_a === mine.family_id && l.family_b === otherId) || (l.family_b === mine.family_id && l.family_a === otherId)));
    persist(); return { ok: true };
  }

  /* ---------- search logging (FR4) ---------- */
  function logSearch(term, ingredientId) { db.search_log.push({ search_id: newId('s'), search_term: R.normalizeTerm(term), ingredient_id: ingredientId || null, is_matched: !!ingredientId, searched_at: nowIso() }); persist(); }

  /* ---------- saves (FR9) and the eligibility trigger (FR12) ---------- */
  function isSaved(userId, recipeId) { return db.saved_recipes.some(s => s.user_id === userId && s.recipe_id === recipeId); }
  function toggleSave(userId, recipeId) {
    const rec = db.recipes.find(r => r.recipe_id === recipeId);
    if (!rec || !['Published', 'Family'].includes(rec.status) || !R.canViewRecipe(db, db.users.find(x => x.user_id === userId), rec)) return { ok: false };
    const before = R.isEligible(R.creatorTotals(db, rec.creator_id));
    let saved;
    if (isSaved(userId, recipeId)) { db.saved_recipes = db.saved_recipes.filter(s => !(s.user_id === userId && s.recipe_id === recipeId)); rec.save_count = Math.max(0, rec.save_count - 1); saved = false; }
    else { db.saved_recipes.push({ user_id: userId, recipe_id: recipeId, saved_at: nowIso() }); rec.save_count += 1; saved = true; }
    persist();
    return { ok: true, saved, becameEligible: !before && R.isEligible(R.creatorTotals(db, rec.creator_id)) };
  }

  /* ---------- recipe upload and status workflow (FR10, FR11) ---------- */
  function resolveIngredient(name) {
    const m = R.localizeTerm(name, db.ingredients, db.ingredient_variants);
    if (m.status === 'matched') return m.ingredient.ingredient_id;
    const id = newId('i'); // new names join the list so the administrator can review them
    db.ingredients.push({ ingredient_id: id, local_name: R.normalizeTerm(name), international_name: '', category: 'New from upload', allergen: null, hidden_allergen: false, is_restricted: false, added_by_upload: true });
    return id;
  }
  function saveRecipe(creatorId, f, existingId) {
    const v = R.validateRecipe(f);
    if (!v.ok) return { ok: false, errors: v.errors };
    let rec = existingId ? db.recipes.find(r => r.recipe_id === existingId) : null;
    const author = db.users.find(x => x.user_id === creatorId);
    const family = f.visibility === 'family' || author.role === 'home_cook'; // home cooks share with their family only
    if (family && !author.family_id) return { ok: false, errors: { visibility: 'Create or join a family first, or choose Public.' } };
    const target = family ? 'Family' : 'Submitted';
    if (!R.canTransition(rec ? rec.status : null, target, 'creator')) return { ok: false, errors: { form: 'This recipe is already waiting for review.' } };
    if (family) { // automatic check before sharing: every allergen carried by a listed ingredient must be declared
      const declared = f.no_allergens ? [] : f.allergens;
      const missing = [...new Set(f.ingredients.filter(i => i.name && i.name.trim()).map(i => R.localizeTerm(i.name, db.ingredients, db.ingredient_variants)).filter(m => m.status === 'matched' && m.ingredient.allergen && !declared.includes(m.ingredient.allergen)).map(m => R.allergenLabel(m.ingredient.allergen)))];
      if (missing.length) return { ok: false, errors: { allergens: 'Allergen check: your ingredients include ' + missing.join(', ') + '. Add ' + (missing.length > 1 ? 'them' : 'it') + ' to the allergen declaration before sharing.' } };
    }
    if (!rec) { rec = { recipe_id: newId('r'), creator_id: creatorId, save_count: 0, published_at: null, source: '' }; db.recipes.push(rec); }
    Object.assign(rec, { title: f.title.trim(), tagline: rec.tagline || f.category, description: f.description.trim(), category: f.category, prep_mins: Number(f.prep_mins), cook_mins: Number(f.cook_mins), time_note: '',
      servings: Number(f.servings), calories: f.calories === '' || f.calories == null ? null : Number(f.calories), image: f.image.dataUrl || f.image.existing, hero: f.image.dataUrl || rec.hero || f.image.existing,
      allergens: f.no_allergens ? [] : [...f.allergens], dietary_notes: (f.dietary_notes || '').trim(), kitchen_note: (f.kitchen_note || '').trim(), storage_note: rec.storage_note || '',
      video_url: (f.video_url || '').trim(), steps: f.steps.filter(s => s.text && s.text.trim()).map(s => ({ title: s.title.trim(), text: s.text.trim(), photo: s.photo || null })),
      status: target, submitted_at: nowIso(), updated_at: nowIso(), family_id: family ? author.family_id : null });
    db.recipe_ingredients = db.recipe_ingredients.filter(ri => ri.recipe_id !== rec.recipe_id);
    f.ingredients.filter(i => i.name && i.name.trim()).forEach((i, n) => db.recipe_ingredients.push({ recipe_id: rec.recipe_id, ingredient_id: resolveIngredient(i.name), quantity: Number(i.quantity), unit: i.unit, note: i.note || '', household: i.household || '', is_core: !!i.is_core, position: n }));
    db.recipe_occasions = db.recipe_occasions.filter(ro => ro.recipe_id !== rec.recipe_id);
    (f.occasions || []).forEach(o => db.recipe_occasions.push({ recipe_id: rec.recipe_id, occasion_id: o }));
    rec.flags = R.moderationFlags(rec, db.recipe_ingredients, db.ingredients); // moderation flag trigger
    persist(); return { ok: true, recipe: rec };
  }
  function resolveFlag(recipeId, n, value, adminId) {
    const rec = db.recipes.find(r => r.recipe_id === recipeId); const f = rec && rec.flags[n];
    if (!f || !f.resolvable) return;
    f.resolved = !!value; f.resolved_by = value ? adminId : null; f.resolved_at = value ? nowIso() : null; persist();
  }
  function moderate(adminId, recipeId, decision, reason, reasonCategory) {
    const rec = db.recipes.find(r => r.recipe_id === recipeId);
    if (!rec || rec.status !== 'Submitted') return { ok: false, message: 'This recipe is no longer waiting for review.' };
    if (decision === 'Published' && !R.canPublish(rec.flags)) return { ok: false, message: 'Publishing requires all flags to be resolved.' };
    if (decision === 'Returned' && !R.canReturn(reason)) return { ok: false, message: 'A clear reason is required to Return.' };
    const before = R.isEligible(R.creatorTotals(db, rec.creator_id));
    rec.status = decision; rec.updated_at = nowIso();
    if (decision === 'Published') rec.published_at = nowIso();
    if (decision === 'Returned') { rec.last_return_reason = reason.trim(); rec.last_returned_at = nowIso(); }
    db.moderation_log.push({ log_id: newId('m'), recipe_id: rec.recipe_id, admin_id: adminId, decision, reason: reason || '', reason_category: decision === 'Returned' ? reasonCategory || 'Other' : null,
      flags: rec.flags.map(f => f.label + (f.resolved ? ' (resolved)' : '')), submitted_at: rec.submitted_at, decided_at: nowIso() });
    persist();
    return { ok: true, becameEligible: !before && R.isEligible(R.creatorTotals(db, rec.creator_id)) };
  }
  function confirmBadge(adminId, creatorId) {
    const u = db.users.find(x => x.user_id === creatorId);
    if (!u || !R.isEligible(R.creatorTotals(db, creatorId))) return { ok: false, message: 'This creator does not meet both goals yet.' };
    u.is_verified = true; u.verified_at = nowIso(); u.verified_by = adminId; persist(); return { ok: true };
  }

  /* ---------- data management (FR14) ---------- */
  function saveIngredient(id, f) {
    const name = R.normalizeTerm(f.local_name);
    if (!name) return { ok: false, field: 'local_name', message: 'Enter the canonical local name.' };
    const clashName = db.ingredients.find(i => i.ingredient_id !== id && R.normalizeTerm(i.local_name) === name);
    if (clashName) return { ok: false, field: 'local_name', message: '“' + name + '” is already an ingredient.' };
    const variants = [...new Set((f.variants || []).map(R.normalizeTerm).filter(Boolean))];
    for (const v of variants) {
      const owner = db.ingredient_variants.find(x => x.variant_name === v && x.ingredient_id !== id) || db.ingredients.find(i => i.ingredient_id !== id && i.local_name === v);
      if (owner) { const ing = db.ingredients.find(i => i.ingredient_id === owner.ingredient_id); return { ok: false, field: 'variant', variant: v, owner: ing, message: 'This variant already belongs to ' + ing.local_name + '. Choose a different spelling.' }; }
    }
    let ing = db.ingredients.find(i => i.ingredient_id === id);
    if (!ing) { ing = { ingredient_id: newId('i'), international_name: '', category: f.category || 'Uncategorised', allergen: null, hidden_allergen: false }; db.ingredients.push(ing); }
    Object.assign(ing, { local_name: name, is_restricted: !!f.is_restricted, added_by_upload: false, updated_by: f.admin_id, updated_at: nowIso() });
    if (f.allergen !== undefined) ing.allergen = f.allergen || null;
    db.ingredient_variants = db.ingredient_variants.filter(v => v.ingredient_id !== ing.ingredient_id);
    variants.forEach(v => db.ingredient_variants.push({ variant_id: newId('v'), ingredient_id: ing.ingredient_id, variant_name: v }));
    let relinked = 0; // earlier unmatched searches for these spellings now count toward the ingredient
    db.search_log.forEach(s => { if (!s.is_matched && (variants.includes(s.search_term) || s.search_term === name)) { s.is_matched = true; s.ingredient_id = ing.ingredient_id; relinked++; } });
    persist(); return { ok: true, ingredient: ing, relinked };
  }
  function saveOccasion(id, f) {
    if (!f.name || !f.name.trim()) return { ok: false, message: 'Enter the occasion name.' };
    if (!f.date) return { ok: false, message: 'Choose the occasion date.' };
    if ((f.banner_start && !f.banner_end) || (!f.banner_start && f.banner_end)) return { ok: false, message: 'Set both banner dates, or leave both empty to use the 21 day rule.' };
    if (f.banner_start && f.banner_end < f.banner_start) return { ok: false, message: 'The banner must end on or after it starts.' };
    if (f.featured) db.occasions.forEach(o => { o.featured = false; });
    let o = db.occasions.find(x => x.occasion_id === id);
    if (!o) { o = { occasion_id: newId('o'), kind: 'dated' }; db.occasions.push(o); }
    Object.assign(o, { name: f.name.trim(), date: f.date, banner_start: f.banner_start || null, banner_end: f.banner_end || null, banner_title: f.banner_title || f.name.trim(), description: f.description || '', featured: !!f.featured });
    persist(); return { ok: true };
  }

  /* ---------- creator messages ---------- */
  function sendMessage(creatorId, f) {
    if (!f.subject || !f.subject.trim()) return { ok: false, message: 'Add a subject.' };
    if (!f.body || f.body.trim().length < 5) return { ok: false, message: 'Write a short message before sending.' };
    const m = { message_id: newId('msg'), creator_id: creatorId, category: f.category || 'Suggestion', subject: f.subject.trim(), body: f.body.trim(), sent_at: nowIso(), reply: null, replied_at: null, read: false };
    db.messages.push(m); persist(); return { ok: true, message: m };
  }
  function replyMessage(id, text) { if (!text || text.trim().length < 2) return { ok: false, message: 'Write a reply first.' }; const m = db.messages.find(x => x.message_id === id); Object.assign(m, { reply: text.trim(), replied_at: nowIso(), read: true }); persist(); return { ok: true, message: m }; }
  function markRead(id) { const m = db.messages.find(x => x.message_id === id); if (m && !m.read) { m.read = true; persist(); } }

  return { load, reset, onChange, get db() { return db; }, today, setToday, clockIsSet, nowIso, currentUser, login, logout, register, updateProfile, switchToCreator,
    createStaffAccount, changePassword, familyOf, createFamily, joinFamily, leaveFamily, removeMember, makeOwner, requestConnection, respondConnection, disconnect,
    logSearch, isSaved, toggleSave, saveRecipe, resolveFlag, moderate, confirmBadge, saveIngredient, saveOccasion, sendMessage, replyMessage, markRead };
})();
