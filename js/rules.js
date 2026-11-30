/* Sunday Lunch – business rules (prototype)
   Pure functions only: each rule takes data in and returns a result, so it can be unit tested
   and later moved to the server (Supabase) unchanged. Values marked as prototype rules can be
   changed by the administrator in a later version. */

const RULES = {
  MAX_INGREDIENTS: 10,          // FR5: search uses up to 10 ingredients
  CLOSE_MATCH_DISTANCE: 2,      // FR4: a spelling within 2 letters resolves automatically
  SUGGEST_DISTANCE: 3,          // FR4: up to 3 letters away gives "Did you mean…?"
  SEASONAL_WINDOW_DAYS: 21,     // FR7: fallback window when no banner is set
  SEASONAL_FEATURE_COUNT: 3,    // FR7: three most saved recipes for the occasion
  BADGE_MIN_RECIPES: 5,         // FR12
  BADGE_MIN_SAVES: 25,          // FR12
  MAX_IMAGE_BYTES: 2 * 1024 * 1024, // EX02
  TOP_INGREDIENTS: 10           // FR13
};

const ALLERGENS = [['milk', 'Milk'], ['gluten', 'Wheat / gluten'], ['eggs', 'Eggs'], ['shellfish', 'Shellfish'], ['nuts', 'Peanuts / tree nuts'], ['soy', 'Soy'], ['fish', 'Fish']];
const allergenLabel = k => (ALLERGENS.find(a => a[0] === k) || [k, k])[1].replace('Wheat / gluten', 'Gluten');

/* ---------- text helpers ---------- */
function normalizeTerm(term) { return String(term || '').toLowerCase().replace(/[’'`"“”]/g, '').replace(/\s+/g, ' ').trim(); }
function editDistance(a, b) {
  const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

/* ---------- FR4 Ingredient localization ----------
   1. exact local name or spelling variant → matched
   2. within 2 letters of a name or variant → matched (close)
   3. otherwise unmatched, with a "Did you mean…?" suggestion when a name is within 3 letters */
function localizeTerm(term, ingredients, variants) {
  const t = normalizeTerm(term);
  if (!t) return { status: 'unmatched', term: t };
  const byLocal = ingredients.find(i => normalizeTerm(i.local_name) === t);
  if (byLocal) return { status: 'matched', ingredient: byLocal, term: t, via: 'local' };
  const v = variants.find(x => normalizeTerm(x.variant_name) === t);
  if (v) return { status: 'matched', ingredient: ingredients.find(i => i.ingredient_id === v.ingredient_id), term: t, via: 'variant' };
  const byIntl = ingredients.find(i => normalizeTerm(i.international_name) === t);
  if (byIntl) return { status: 'matched', ingredient: byIntl, term: t, via: 'international' };
  let best = null;
  [...ingredients.map(i => ({ name: i.local_name, id: i.ingredient_id })), ...variants.map(x => ({ name: x.variant_name, id: x.ingredient_id }))].forEach(c => {
    const dist = editDistance(t, normalizeTerm(c.name));
    if (!best || dist < best.dist) best = { ...c, dist };
  });
  if (best && best.dist <= RULES.CLOSE_MATCH_DISTANCE && t.length >= 4) {
    return { status: 'matched', ingredient: ingredients.find(i => i.ingredient_id === best.id), term: t, via: 'close' };
  }
  if (best && best.dist <= RULES.SUGGEST_DISTANCE && best.dist <= t.length / 3) {
    return { status: 'unmatched', term: t, suggestion: ingredients.find(i => i.ingredient_id === best.id) };
  }
  return { status: 'unmatched', term: t };
}

function canAddIngredient(basket, ingredientId) {
  if (basket.length >= RULES.MAX_INGREDIENTS) return { ok: false, code: 'LIMIT', message: 'Your basket has 10 ingredients' };
  if (basket.includes(ingredientId)) return { ok: false, code: 'DUPLICATE', message: 'That ingredient is already in your basket.' };
  return { ok: true };
}

/* ---------- recipe facts used by cards and filters ---------- */
function totalTime(r) { return (r.prep_mins || 0) + (r.cook_mins || 0); }
function recipeIngredients(db, recipeId) { return db.recipe_ingredients.filter(ri => ri.recipe_id === recipeId).sort((a, b) => a.position - b.position); }
function containsAllergen(db, r, allergen) {
  return recipeIngredients(db, r.recipe_id).some(ri => { const i = db.ingredients.find(x => x.ingredient_id === ri.ingredient_id); return i && i.allergen === allergen; });
}
function isVegetarian(db, r) {
  return !recipeIngredients(db, r.recipe_id).some(ri => { const i = db.ingredients.find(x => x.ingredient_id === ri.ingredient_id); return i && ['Meat and poultry', 'Fish and seafood'].includes(i.category); });
}

/* ---------- FR5 Match score ----------
   match = core ingredients you have ÷ all core ingredients, rounded to a whole percentage */
function scoreRecipe(recipe, basketIds, recipeIngs) {
  const core = recipeIngs.filter(ri => ri.recipe_id === recipe.recipe_id && ri.is_core);
  if (!core.length) return null;
  const matched = core.filter(ri => basketIds.includes(ri.ingredient_id));
  if (!matched.length) return null;
  return { score: Math.round(matched.length / core.length * 100), matchedCount: matched.length, coreCount: core.length,
    missing: core.filter(ri => !basketIds.includes(ri.ingredient_id)).map(ri => ri.ingredient_id) };
}

const SORTS = { match: 'Best match', quickest: 'Quickest to cook', saves: 'Most saved', newest: 'Newest recipes' };
function compareBy(sort) {
  const newest = (a, b) => String(b.published_at || '').localeCompare(String(a.published_at || ''));
  if (sort === 'saves') return (a, b) => b.save_count - a.save_count || newest(a, b);
  if (sort === 'quickest') return (a, b) => totalTime(a) - totalTime(b) || b.save_count - a.save_count;
  if (sort === 'newest') return newest;
  // Best match: ties ordered by saves, then newest
  return (a, b) => (b.match ? b.match.score : 0) - (a.match ? a.match.score : 0) || b.save_count - a.save_count || newest(a, b);
}

function passesFilters(db, r, f) {
  if (!f) return true;
  if (f.maxTime && totalTime(r) > Number(f.maxTime)) return false;
  if (f.occasion && !db.recipe_occasions.some(ro => ro.recipe_id === r.recipe_id && ro.occasion_id === f.occasion)) return false;
  if (f.category && r.category !== f.category) return false;
  if (f.vegetarian && !isVegetarian(db, r)) return false;
  if (f.dairyFree && containsAllergen(db, r, 'milk')) return false;
  if (f.glutenFree && containsAllergen(db, r, 'gluten')) return false;
  return true;
}

// FR3, FR5, FR6: only Published recipes are returned
function searchByIngredients(db, basketIds, filters, sort) {
  return db.recipes.filter(r => r.status === 'Published')
    .map(r => ({ ...r, match: scoreRecipe(r, basketIds, db.recipe_ingredients) }))
    .filter(r => r.match && passesFilters(db, r, filters))
    .sort(compareBy(sort || 'match'));
}
function searchByDishName(db, text, filters, sort) {
  const t = normalizeTerm(text);
  return db.recipes.filter(r => r.status === 'Published' && (!t || normalizeTerm(r.title).includes(t)) && passesFilters(db, r, filters))
    .sort(compareBy(sort === 'match' || !sort ? 'saves' : sort));
}

/* ---------- FR8 Measurement conversion ----------
   Metric: g and ml stay; cups and spoons convert using an ingredient factor first, then a general one.
   Imperial: g and kg become oz; ml and l become US fl oz; cups and spoons stay.
   The household measure (for example "1 tin" or "6 leaves") is always shown beside the weight. */
const METRIC = ['g', 'kg', 'ml', 'l'];
const IMPERIAL = ['cup', 'tbsp', 'tsp', 'oz', 'lb', 'fl oz'];
function findFactor(conv, ingredientId, from, to) {
  return conv.find(c => c.ingredient_id === ingredientId && c.unit_from === from && c.unit_to === to) || conv.find(c => c.ingredient_id == null && c.unit_from === from && c.unit_to === to);
}
function convertQuantity(qty, unit, ingredientId, target, conv) {
  if (qty == null || (!METRIC.includes(unit) && !IMPERIAL.includes(unit))) return { qty, unit, converted: false };
  if (target === 'metric') {
    if (METRIC.includes(unit)) return { qty, unit, converted: false };
    for (const to of ['g', 'ml']) { const f = findFactor(conv, ingredientId, unit, to); if (f) return { qty: qty * f.factor, unit: to, converted: true }; }
    return { qty, unit, converted: false };
  }
  if (IMPERIAL.includes(unit)) return { qty, unit, converted: false };
  const to = unit === 'g' || unit === 'kg' ? 'oz' : 'fl oz';
  const f = findFactor(conv, ingredientId, unit, to);
  return f ? { qty: qty * f.factor, unit: to === 'fl oz' ? 'US fl oz' : 'oz', converted: true } : { qty, unit, converted: false };
}
function formatQty(q, unit) {
  if (q == null) return '';
  if (unit === 'oz' || unit === 'US fl oz') return q >= 10 ? (Math.round(q * 10) / 10).toString() : q >= 1 ? (Math.round(q * 10) / 10).toString() : (Math.round(q * 100) / 100).toString();
  if (unit === 'g' || unit === 'ml') return q >= 20 ? String(Math.round(q / 5) * 5) : String(Math.round(q));
  const whole = Math.floor(q), frac = q - whole;
  for (const [v, s] of [[0.25, '¼'], [0.33, '⅓'], [0.5, '½'], [0.67, '⅔'], [0.75, '¾']]) if (Math.abs(frac - v) < 0.04) return (whole || '') + s;
  return frac < 0.04 ? String(whole) : String(Math.round(q * 10) / 10);
}

/* ---------- FR7 Seasonal feature trigger ----------
   1. An occasion marked featured is used while today is inside its banner window.
   2. Otherwise any occasion whose banner window includes today, nearest date first.
   3. Otherwise the nearest dated occasion within 21 days (fallback rule).
   4. Otherwise "Popular this week". */
function parseDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function daysBetween(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000); }
function inWindow(o, today) { return o.banner_start && o.banner_end && daysBetween(parseDate(o.banner_start), today) >= 0 && daysBetween(today, parseDate(o.banner_end)) >= 0; }

function seasonalFeature(db, today) {
  const dated = db.occasions.filter(o => o.kind === 'dated' && o.date);
  const byDate = (a, b) => a.date.localeCompare(b.date);
  let pick = dated.filter(o => o.featured && inWindow(o, today))[0], rule = 'featured';
  if (!pick) { pick = dated.filter(o => inWindow(o, today)).sort(byDate)[0]; rule = 'window'; }
  if (!pick) { pick = dated.filter(o => { const d = daysBetween(today, parseDate(o.date)); return d >= 0 && d <= RULES.SEASONAL_WINDOW_DAYS; }).sort(byDate)[0]; rule = 'within21'; }
  const published = db.recipes.filter(r => r.status === 'Published');
  if (pick) {
    const ids = db.recipe_occasions.filter(ro => ro.occasion_id === pick.occasion_id).map(ro => ro.recipe_id);
    const recipes = published.filter(r => ids.includes(r.recipe_id)).sort((a, b) => b.save_count - a.save_count).slice(0, RULES.SEASONAL_FEATURE_COUNT);
    if (recipes.length) return { mode: 'occasion', rule, occasion: pick, daysTo: daysBetween(today, parseDate(pick.date)), recipes };
  }
  return { mode: 'popular', rule: 'popular', recipes: [...published].sort((a, b) => b.save_count - a.save_count).slice(0, RULES.SEASONAL_FEATURE_COUNT) };
}

/* ---------- FR10 Recipe validation ----------
   A missing allergen declaration blocks submission (refined in the 1st Prototype). */
function validateRecipe(f) {
  const e = {};
  if (!f.title || !f.title.trim()) e.title = 'Add a recipe name.';
  if (!f.description || !f.description.trim()) e.description = 'Tell cooks a little about this recipe.';
  if (!(Number(f.prep_mins) >= 0) || f.prep_mins === '' || f.prep_mins == null) e.prep_mins = 'Enter the prep time in minutes.';
  if (!(Number(f.cook_mins) > 0)) e.cook_mins = 'Enter the cook time in minutes.';
  if (!(Number(f.servings) >= 1)) e.servings = 'Enter how many people it serves.';
  if (!f.category) e.category = 'Choose a course.';
  const ings = (f.ingredients || []).filter(i => i.name && i.name.trim());
  if (!ings.length) e.ingredients = 'Add at least one ingredient.';
  else if (ings.some(i => !(Number(i.quantity) > 0))) e.ingredients = 'Enter a quantity greater than 0 for every ingredient.';
  else if (!ings.some(i => i.is_core)) e.ingredients = 'Mark at least one core ingredient so the recipe can be matched in search.';
  const steps = (f.steps || []).filter(s => (s.text && s.text.trim()) || (s.title && s.title.trim()));
  if (!steps.length || steps.some(s => !s.text || !s.text.trim() || !s.title || !s.title.trim())) e.steps = 'Add at least one complete cooking step with a title and instructions.';
  if (!f.image) e.image = 'Add a photo of the finished dish.';
  else if (f.image.size > RULES.MAX_IMAGE_BYTES) e.image = 'This photo is a little too large. Choose a JPG or PNG that is 2 MB or smaller.';
  if (!f.no_allergens && !(f.allergens || []).length) e.allergens = 'Allergen declaration: select the relevant allergens or confirm None declared.';
  if (f.calories !== '' && f.calories != null && !(Number(f.calories) >= 0)) e.calories = 'Calories must be a number.';
  if (f.video_url && !/^https?:\/\/\S+$/i.test(f.video_url)) e.video_url = 'Enter a full web address starting with https://';
  if (!f.confirm) e.confirm = 'Confirm this is your recipe before submitting.';
  return { ok: Object.keys(e).length === 0, errors: e };
}

/* ---------- FR11 Moderation flags ----------
   ALLERGEN_UNDECLARED: an ingredient carries an allergen the creator did not declare. Cannot be resolved; return the recipe.
   ALLERGEN_REVIEW: an ingredient carries a hidden allergen (for example ghee → Milk). The administrator checks it.
   RESTRICTED: an ingredient is marked restricted. The administrator checks it.
   Publish stays disabled until every flag is resolved. */
function moderationFlags(recipe, recipeIngs, ingredients) {
  const used = recipeIngs.filter(ri => ri.recipe_id === recipe.recipe_id).map(ri => ingredients.find(i => i.ingredient_id === ri.ingredient_id)).filter(Boolean);
  const declared = recipe.allergens || [];
  const flags = [];
  const undeclared = [...new Set(used.filter(i => i.allergen && !declared.includes(i.allergen)).map(i => i.allergen))];
  undeclared.forEach(a => {
    const src = used.filter(i => i.allergen === a).map(i => i.local_name);
    flags.push({ code: 'ALLERGEN_UNDECLARED', allergen: a, label: 'Allergen not declared · ' + allergenLabel(a), detail: cap(src.join(', ')) + (src.length > 1 ? ' are' : ' is') + ' listed, but ' + allergenLabel(a) + ' is not in the declaration. Return the recipe so the creator can update it.', resolvable: false, resolved: false });
  });
  used.filter(i => i.hidden_allergen && i.allergen && declared.includes(i.allergen)).forEach(i => {
    if (flags.some(f => f.code === 'ALLERGEN_REVIEW' && f.allergen === i.allergen)) return;
    flags.push({ code: 'ALLERGEN_REVIEW', allergen: i.allergen, label: 'Allergen review · ' + allergenLabel(i.allergen), detail: cap(i.local_name) + ' is listed. Confirm that the ' + allergenLabel(i.allergen) + ' declaration is correct before publishing. An unresolved flag blocks Publish.', check: allergenLabel(i.allergen) + ' declaration checked against the ingredient list', resolvable: true, resolved: false });
  });
  used.filter(i => i.is_restricted).forEach(i => flags.push({ code: 'RESTRICTED', label: 'Restricted ingredient · ' + i.local_name, detail: cap(i.local_name) + ' is a restricted ingredient. Check that its use is safe and suitable before publishing.', check: 'Use of ' + i.local_name + ' checked and acceptable', resolvable: true, resolved: false }));
  return flags;
}
function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }
function canPublish(flags) { return (flags || []).every(f => f.resolvable && f.resolved); }
function canReturn(reason) { return !!(reason && reason.trim().length >= 10); }

/* ---------- Recipe status workflow (4 statuses, 10 transitions) ---------- */
const TRANSITIONS = [
  { from: null, to: 'Submitted', by: 'creator', action: 'Submit for review' },
  { from: 'Submitted', to: 'Published', by: 'admin', action: 'Publish recipe' },
  { from: 'Submitted', to: 'Returned', by: 'admin', action: 'Return recipe with a reason' },
  { from: 'Returned', to: 'Submitted', by: 'creator', action: 'Resubmit for review' },
  { from: 'Published', to: 'Submitted', by: 'creator', action: 'Edit a published recipe' },
  // Family privacy (Final Project): family recipes are shared without the moderation queue
  { from: null, to: 'Family', by: 'creator', action: 'Share with family' },
  { from: 'Family', to: 'Family', by: 'creator', action: 'Edit a family recipe' },
  { from: 'Family', to: 'Submitted', by: 'creator', action: 'Make a family recipe public (sent for review)' },
  { from: 'Returned', to: 'Family', by: 'creator', action: 'Keep a returned recipe within the family' },
  { from: 'Published', to: 'Family', by: 'creator', action: 'Move a public recipe back to family only' }
];
function canTransition(from, to, by) { return TRANSITIONS.some(t => t.from === from && t.to === to && t.by === by); }


/* ---------- Family privacy (Final Project) ----------
   A family is one household unit. Families can connect to each other, and a connection is direct only:
   if A connects to B and B connects to C, A does not see C's recipes. */
function connectedFamilyIds(db, familyId) {
  if (!familyId) return [];
  const links = (db.family_links || []).filter(l => l.family_a === familyId || l.family_b === familyId).map(l => l.family_a === familyId ? l.family_b : l.family_a);
  return [familyId, ...links];
}
function canViewRecipe(db, user, r) {
  if (!r) return false;
  if (r.status === 'Published') return true;
  if (!user) return false;
  if (user.user_id === r.creator_id) return true;
  if (r.status === 'Family') return !!user.family_id && connectedFamilyIds(db, user.family_id).includes(r.family_id);
  return user.role === 'admin'; // Submitted and Returned recipes: creator and administrator only
}
function familyRecipesFor(db, user) {
  if (!user || !user.family_id) return [];
  const ids = connectedFamilyIds(db, user.family_id);
  return db.recipes.filter(r => r.status === 'Family' && ids.includes(r.family_id));
}
// Automatic checks still run on family recipes. An undeclared allergen blocks sharing until the creator declares it.
function familyBlocks(flags) { return (flags || []).filter(f => f.code === 'ALLERGEN_UNDECLARED'); }
// Passwords: at least 8 characters including a number, and never the temporary default
const DEFAULT_STAFF_PASSWORD = 'password';
function passwordProblem(pw) {
  if (pw && pw.toLowerCase() === DEFAULT_STAFF_PASSWORD) return 'Choose a password other than the temporary one.';
  if (!pw || pw.length < 8 || !/\d/.test(pw)) return 'Use at least 8 characters, including a number.';
  return null;
}
function canCreateStaff(actor, role) { return !!actor && actor.role === 'admin' && ['admin', 'massy'].includes(role); }

/* ---------- FR12 Creator verification ---------- */
function creatorTotals(db, creatorId) {
  const mine = db.recipes.filter(r => r.creator_id === creatorId);
  const pub = mine.filter(r => r.status === 'Published');
  return { published: pub.length, submitted: mine.filter(r => r.status === 'Submitted').length, returned: mine.filter(r => r.status === 'Returned').length,
    family: mine.filter(r => r.status === 'Family').length, total: mine.length, saves: pub.reduce((s, r) => s + r.save_count, 0) };
}
function isEligible(t) { return t.published >= RULES.BADGE_MIN_RECIPES && t.saves >= RULES.BADGE_MIN_SAVES; }
function eligibleCreators(db) {
  return db.users.filter(u => u.role === 'creator' && !u.is_verified).map(u => ({ user: u, totals: creatorTotals(db, u.user_id) })).filter(x => isEligible(x.totals));
}

/* ---------- Reports (FR13 and Section 2.4). Totals only, never a user identifier ---------- */
function inRange(iso, from, to) { const d = String(iso || '').slice(0, 10); return !!d && (!from || d >= from) && (!to || d <= to); }

function ingredientDemand(db, from, to) {
  const rows = {};
  const add = (id, k) => { const ing = db.ingredients.find(i => i.ingredient_id === id); if (!ing) return; rows[id] = rows[id] || { ingredient_id: id, name: ing.local_name, searches: 0, saves: 0 }; rows[id][k]++; };
  db.search_log.filter(s => s.is_matched && inRange(s.searched_at, from, to)).forEach(s => add(s.ingredient_id, 'searches'));
  db.saved_recipes.filter(s => inRange(s.saved_at, from, to)).forEach(s => db.recipe_ingredients.filter(ri => ri.recipe_id === s.recipe_id && ri.is_core).forEach(ri => add(ri.ingredient_id, 'saves')));
  return Object.values(rows).map(r => ({ ...r, total: r.searches + r.saves })).sort((a, b) => b.total - a.total || b.searches - a.searches).slice(0, RULES.TOP_INGREDIENTS);
}
function unmatchedSearches(db, from, to) {
  const rows = {};
  db.search_log.filter(s => !s.is_matched && inRange(s.searched_at, from, to)).forEach(s => {
    const r = rows[s.search_term] = rows[s.search_term] || { term: s.search_term, count: 0, last: s.searched_at };
    r.count++; if (s.searched_at > r.last) r.last = s.searched_at;
  });
  return Object.values(rows).sort((a, b) => b.count - a.count);
}
function weekStart(iso) { const d = parseDate(iso.slice(0, 10)); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function seasonalDemand(db, from, to) {
  const occ = db.occasions.filter(o => o.kind === 'dated');
  const map = {}; occ.forEach(o => { const rIds = db.recipe_occasions.filter(ro => ro.occasion_id === o.occasion_id).map(ro => ro.recipe_id);
    map[o.occasion_id] = { name: o.name, recipes: rIds, ings: new Set(db.recipe_ingredients.filter(ri => rIds.includes(ri.recipe_id) && ri.is_core).map(ri => ri.ingredient_id)), byWeek: {} }; });
  const weeks = new Set();
  const bump = (oid, iso) => { const w = weekStart(iso); weeks.add(w); map[oid].byWeek[w] = (map[oid].byWeek[w] || 0) + 1; };
  db.search_log.filter(s => s.is_matched && inRange(s.searched_at, from, to)).forEach(s => { for (const oid in map) if (map[oid].ings.has(s.ingredient_id)) bump(oid, s.searched_at); });
  db.saved_recipes.filter(s => inRange(s.saved_at, from, to)).forEach(s => { for (const oid in map) if (map[oid].recipes.includes(s.recipe_id)) bump(oid, s.saved_at); });
  const list = [...weeks].sort();
  return { weeks: list, lines: Object.entries(map).map(([id, m]) => ({ occasion_id: id, name: m.name, values: list.map(w => m.byWeek[w] || 0) })).filter(l => l.values.some(v => v)) };
}
function moderationSummary(db, from, to) {
  // Submissions received in the period, grouped by their current outcome
  const received = db.recipes.filter(r => r.status !== 'Family' && inRange(r.submitted_at, from, to)); // family recipes never enter moderation
  const by = s => received.filter(r => r.status === s);
  const log = db.moderation_log.filter(l => inRange(l.decided_at, from, to));
  const reasons = {}; log.filter(l => l.decision === 'Returned').forEach(l => { reasons[l.reason_category || 'Other'] = (reasons[l.reason_category || 'Other'] || 0) + 1; });
  const hrs = log.filter(l => l.submitted_at).map(l => (new Date(l.decided_at) - new Date(l.submitted_at)) / 3600000);
  const flagged = by('Submitted').filter(r => (r.flags || []).some(f => !f.resolved));
  return { received: received.length, published: by('Published').length, returned: by('Returned').length, submitted: by('Submitted').length, flagged: flagged.length,
    flaggedTitles: flagged.map(r => r.title), returnedDecisions: log.filter(l => l.decision === 'Returned').length,
    reasons: Object.entries(reasons).map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count),
    avgHours: hrs.length ? hrs.reduce((a, b) => a + b, 0) / hrs.length : 0 };
}
function creatorActivity(db, from, to) {
  return db.users.filter(u => u.role === 'creator').map(u => {
    const t = creatorTotals(db, u.user_id);
    return { user: u, ...t, newSubmissions: db.recipes.filter(r => r.creator_id === u.user_id && r.status !== 'Family' && inRange(r.submitted_at, from, to)).length, eligible: isEligible(t), verified: u.is_verified };
  }).sort((a, b) => b.published - a.published || b.saves - a.saves);
}

const SundayRules = {
  RULES, ALLERGENS, allergenLabel, SORTS, normalizeTerm, editDistance, localizeTerm, canAddIngredient, totalTime, recipeIngredients, containsAllergen, isVegetarian,
  scoreRecipe, searchByIngredients, searchByDishName, passesFilters, convertQuantity, formatQty, seasonalFeature, parseDate, daysBetween, inWindow,
  validateRecipe, moderationFlags, canPublish, canReturn, TRANSITIONS, canTransition, creatorTotals, isEligible, eligibleCreators,
  ingredientDemand, unmatchedSearches, seasonalDemand, moderationSummary, creatorActivity, weekStart, inRange,
  connectedFamilyIds, canViewRecipe, familyRecipesFor, familyBlocks, DEFAULT_STAFF_PASSWORD, passwordProblem, canCreateStaff
};
if (typeof module !== 'undefined') module.exports = SundayRules;
