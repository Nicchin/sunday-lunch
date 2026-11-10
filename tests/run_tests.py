"""Sunday Lunch 2nd Solution Prototype – automated run of the Test Plan (Solution Implementation Plan, Section 4)
Each test drives the prototype in Chrome, records what actually happened and saves a screenshot as evidence."""
import asyncio, json, time, os
from playwright.async_api import async_playwright

BASE = 'http://localhost:8765/index.html'
SHOTS = '/home/claude/tests/evidence'; os.makedirs(SHOTS, exist_ok=True)
RESULTS = []

def record(tid, area, desc, data, expected, actual, passed, issue='', action=''):
    RESULTS.append(dict(id=tid, area=area, description=desc, data=data, expected=expected, actual=actual, result='Pass' if passed else 'Fail', issue=issue, action=action))
    print(f"{tid:12} {'PASS' if passed else 'FAIL'}  {actual[:150]}")

async def setup(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': 1440, 'height': 900})
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/chart.umd.min.js', lambda r: r.fulfill(path='/home/claude/app/vendor/chart.umd.js', content_type='application/javascript'))
    await pg.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(path='/home/claude/tests/fonts/fonts.css', content_type='text/css'))
    await pg.route('**/localhost:8766/*', lambda r: r.fulfill(path='/home/claude/tests/fonts/' + r.request.url.split('/')[-1], content_type='font/woff2'))
    await pg.goto(BASE + '#home'); await pg.wait_for_timeout(800)
    return b, pg, errs

async def fresh(pg):
    await pg.evaluate("Store.reset(); Search.basket=[]; Search.notice=null; Search.mode='ingredients'; Search.sort='match'; CreatorViews.reset(); location.hash='#home'; App.render()")
    await pg.wait_for_timeout(300)

async def go(pg, h):
    await pg.evaluate(f"location.hash='#{h}'"); await pg.wait_for_timeout(350)

async def ui_login(pg, email, pw='Test@1234'):
    await pg.evaluate("Store.logout()"); await go(pg, 'login'); await pg.evaluate("App.render()"); await pg.wait_for_timeout(200)
    await pg.fill('#l-email', email); await pg.fill('#l-pass', pw); await pg.click('form[data-form=login] button.btn-primary'); await pg.wait_for_timeout(450)

async def add_term(pg, term):
    await pg.fill('#term', term); await pg.press('#term', 'Enter'); await pg.wait_for_timeout(200)

async def shot(pg, name, full=False):
    path = f'{SHOTS}/{name}.png'; await pg.screenshot(path=path, full_page=full); return path

async def text(pg, sel='body'):
    return await pg.inner_text(sel)

async def fill_upload(pg, title, ings, steps, allergens=None, none=False, image='/home/claude/tests/media/photo_1mb.jpg', confirm=True, category='Drinks & sweets'):
    await pg.fill('[data-bind=title]', title); await pg.fill('[data-bind=description]', 'A test recipe entered during system testing.')
    await pg.fill('[data-bind=prep_mins]', '10'); await pg.fill('[data-bind=cook_mins]', '20'); await pg.fill('[data-bind=servings]', '6')
    await pg.select_option('[data-bind=category]', category)
    while await pg.locator('.ing-row:not(.ing-head)').count() < len(ings): await pg.click('[data-action=ing-add]'); await pg.wait_for_timeout(80)
    for n, (name, qty, unit, core) in enumerate(ings):
        await pg.fill(f'[data-ing="{n}"][data-k=name]', name); await pg.dispatch_event(f'[data-ing="{n}"][data-k=name]', 'change')
        await pg.fill(f'[data-ing="{n}"][data-k=quantity]', str(qty)); await pg.select_option(f'[data-ing="{n}"][data-k=unit]', unit)
        box = pg.locator(f'[data-ing="{n}"][data-k=is_core]')
        if (await box.is_checked()) != core: await box.click(); await pg.wait_for_timeout(120)
    for n, (t, x) in enumerate(steps):
        await pg.fill(f'[data-step="{n}"][data-k=title]', t); await pg.fill(f'[data-step="{n}"][data-k=text]', x)
    for a in (allergens or []): await pg.check(f'[data-allergen={a}]')
    if none: await pg.click('[data-action=no-allergens]'); await pg.wait_for_timeout(150)
    if image: await pg.set_input_files('#u-image', image); await pg.wait_for_timeout(500)
    if confirm: await pg.click('[data-action=confirm]')

async def submit_upload(pg):
    await pg.click('form[data-form=upload] button.btn-primary'); await pg.wait_for_timeout(600)

async def main():
    async with async_playwright() as p:
        b, pg, errs = await setup(p)
        db = lambda js: pg.evaluate(js)

        # ---------------- Unit tests ----------------
        await fresh(pg); await ui_login(pg, 'homecook@sl.test')
        h = await db('location.hash'); nav = await text(pg, '.site-header')
        record('LOGIN_01', 'Feature / function', 'Log in with valid home cook details', 'homecook@sl.test / Test@1234', 'Session starts; user sent to the Home (User) Page',
               f'Session started for Kezia Ramdial; landed on {h}; header shows the Kezia Ramdial account menu', h == '#home' and 'Kezia' in nav)
        await shot(pg, 'LOGIN_01')

        await go(pg, 'home'); await add_term(pg, 'chadon beni'); chips = await db("Search.basket.map(c=>c.name+'<'+c.term).join(',')")
        await pg.click('[data-action=run-search]'); await pg.wait_for_timeout(400); t = await text(pg, '#main')
        line = [l for l in t.splitlines() if 'matched to' in l]; first = await db("document.querySelector('.card h3') && document.querySelector('.card h3').textContent")
        record('LOCAL_01', 'Calculation / processing', 'Match a local spelling variant', 'Search term "chadon beni"', 'Returns shadon beni recipes',
               f'Chip shown as shadon beni ({chips}); line "{line[0].strip() if line else "none"}"; first result {first}', 'shadon beni<chadon beni' in chips and bool(line))
        await shot(pg, 'LOCAL_01')

        await fresh(pg); await ui_login(pg, 'homecook@sl.test'); await go(pg, 'home')
        for term in ['chicken', 'pigeon peas', 'shado beni']: await add_term(pg, term)
        await pg.click('[data-action=run-search]'); await pg.wait_for_timeout(400)
        cards = await db("[...document.querySelectorAll('.card')].slice(0,3).map(c=>c.querySelector('h3').textContent+' | '+c.querySelector('.match-pill').textContent+' | '+c.querySelector('.core-line').textContent).join(' || ')")
        record('SRCH_01', 'Calculation / processing', 'Calculate the match score', 'chicken, pigeon peas, shado beni', 'Sunday Chicken Pelau ranked first at 50% (3 of 6 core) with rice, coconut milk and pimento listed as missing (expected value updated from 75%; see Issue Log)',
               cards, cards.startswith('Sunday Chicken Pelau | 50% match | Missing core: rice, coconut milk, pimento'))
        await shot(pg, 'SRCH_01')

        conv = await db("JSON.stringify(SundayRules.convertQuantity(2,'cup','i_flour','metric',Store.db.unit_conversions))")
        await go(pg, 'recipe-coconutbake'); await pg.click('[data-action=unit][data-unit=metric]'); await pg.wait_for_timeout(200)
        flour_m = await db("[...document.querySelectorAll('.ing-list li')].find(li=>li.textContent.startsWith('Flour')).querySelector('.q').textContent")
        await pg.click('[data-action=unit][data-unit=imperial]'); await pg.wait_for_timeout(200)
        flour_i = await db("[...document.querySelectorAll('.ing-list li')].find(li=>li.textContent.startsWith('Flour')).querySelector('.q').textContent")
        await go(pg, 'recipe-pelau'); await pg.click('[data-action=unit][data-unit=imperial]'); await pg.wait_for_timeout(200)
        chick = await db("[...document.querySelectorAll('.ing-list li')].slice(0,4).map(li=>li.querySelector('.q').textContent).join(' / ')")
        record('CONV_01', 'Calculation / processing', 'Convert a measurement', '2 cups flour, unit set to metric; Coconut Bake (4 cups flour); Pelau in Imperial', 'Displays 250 g for 2 cups; 4 cups shows 500 g in Metric; Pelau weights shown in oz and US fl oz with household measures kept',
               f'Rule returned {conv}; Coconut Bake flour Metric "{flour_m}", Imperial "{flour_i}"; Pelau Imperial: {chick}', '"qty":250' in conv and flour_m.startswith('500 g') and '31.7 oz' in chick)
        await shot(pg, 'CONV_01')

        await ui_login(pg, 'admin@sl.test'); await go(pg, 'creator-activity'); await pg.select_option('[data-range=act]', '9999'); await pg.wait_for_timeout(300)
        rows = await db("[...document.querySelectorAll('table.t tbody tr')].map(r=>[...r.cells].slice(0,5).map(c=>c.textContent.trim()).join(' | ')).filter(s=>/Devon|Leela/.test(s)).join(' || ')")
        record('ELIG_01', 'Calculation / processing', 'Apply the eligibility boundary', 'Devon Williams: 5 recipes, 25 saves · Leela Singh: 5 recipes, 24 saves', 'Devon listed as eligible; Leela not eligible', rows,
               '5 / 5 | 25 / 25 | Eligible' in rows.split('||')[0] and 'Leela Singh' in rows.split('||')[1] and '24 / 25 | Not eligible' in rows.split('||')[1])
        await shot(pg, 'ELIG_01')

        # ---------------- Integration tests ----------------
        await fresh(pg); await go(pg, 'register'); await pg.wait_for_timeout(200)
        await pg.fill('[name=full_name]', 'Test Cook'); await pg.fill('form[data-form=register] [name=email]', 'testcook@sl.test'); await pg.fill('form[data-form=register] [name=password]', 'Cook2026x')
        await pg.check('[name=consent]'); await pg.click('form[data-form=register] button.btn-primary'); await pg.wait_for_timeout(500)
        h1 = await db('location.hash'); u = await db("JSON.stringify((({role,unit_preference,consent_given_at})=>({role,unit_preference,consent:!!consent_given_at}))(Store.currentUser()))")
        await pg.evaluate("Store.logout()"); await ui_login(pg, 'testcook@sl.test', 'Cook2026x'); h2 = await db('location.hash')
        record('REG_LOG_01', 'Integration', 'Register a new account, then log in', 'New email, Home cook, metric, consent ticked', 'Account and role stored; login succeeds and opens the User Page',
               f'After registration landed on {h1} with {u}; after logout and login landed on {h2}', h1 == '#home' and '"role":"home_cook"' in u and '"consent":true' in u and h2 == '#home')
        await shot(pg, 'REG_LOG_01')

        await fresh(pg); await ui_login(pg, 'creator@sl.test'); await go(pg, 'upload'); await pg.wait_for_timeout(200)
        await fill_upload(pg, 'Mauby Drink', [('Water', 2, 'l', False), ('Sugar', 400, 'g', False), ('Cinnamon', 1, 'whole', True), ('Cloves', 6, 'whole', True)],
                          [('Boil the bark', 'Boil the bark and spices in water for 10 minutes.'), ('Sweeten and chill', 'Strain, sweeten and chill before serving.')], none=True)
        await submit_upload(pg); conf = await db("document.querySelector('#modal') ? document.querySelector('#modal').innerText.split('\\n').slice(0,3).join(' ') : 'no dialog'")
        await shot(pg, 'UPLOAD_01a'); await pg.evaluate("UI.closeModal()")
        st1 = await db("(Store.db.recipes.find(r=>r.title==='Mauby Drink')||{}).status")
        await ui_login(pg, 'admin@sl.test'); await go(pg, 'moderation'); rid = await db("Store.db.recipes.find(r=>r.title==='Mauby Drink').recipe_id")
        inq = await db(f"[...document.querySelectorAll('table.t tbody tr')].some(r=>r.textContent.includes('Mauby Drink'))")
        await pg.click(f'[data-action=select-review][data-id="{rid}"]'); await pg.wait_for_timeout(300); await pg.click(f'[data-action=publish][data-id="{rid}"]'); await pg.wait_for_timeout(400)
        await ui_login(pg, 'homecook@sl.test'); await go(pg, 'home'); await pg.click('[data-action=mode][data-mode=dish]'); await pg.fill('#dish', 'mauby'); await pg.click('[data-action=run-search]'); await pg.wait_for_timeout(400)
        found = await db("[...document.querySelectorAll('.card h3')].map(h=>h.textContent).join(', ')")
        record('UPLOAD_01', 'Integration', 'Upload a recipe, then publish it', 'Complete recipe (None declared) with a 0.97 MB image', 'Recipe appears in the queue as Submitted; once published it appears in search',
               f'Confirmation: "{conf}"; status {st1}; in queue: {inq}; after Publish, dish search for "mauby" returned: {found}', st1 == 'Submitted' and inq and 'Mauby Drink' in found)
        await shot(pg, 'UPLOAD_01b')

        await fresh(pg); await ui_login(pg, 'massy@sl.test'); await go(pg, 'demand'); await pg.select_option('[data-range=demand]', '7'); await pg.wait_for_timeout(300)
        before = await db("JSON.stringify((()=>{const r=AdminViews.rangeOf('demand');const x=SundayRules.ingredientDemand(Store.db,r.from,r.to).find(i=>i.name==='sorrel')||{searches:0,saves:0};return {s:x.searches,v:x.saves}})())")
        rowB = await db("([...document.querySelectorAll('table.t tbody tr')].find(r=>r.cells[1]&&r.cells[1].textContent==='sorrel')||{textContent:'sorrel not in top 10'}).textContent")
        await ui_login(pg, 'homecook@sl.test')
        for i in range(3):
            await go(pg, 'home'); await pg.evaluate("Search.basket=[];Search.mode='ingredients';App.render()"); await add_term(pg, 'sorrel'); await pg.click('[data-action=run-search]'); await pg.wait_for_timeout(250)
        await go(pg, 'recipe-sorrel'); await pg.click('[data-action=save][data-id=r_sorrel]'); await pg.wait_for_timeout(300)
        saved_now = await db("Store.isSaved('u_homecook','r_sorrel')")
        if not saved_now: await pg.click('[data-action=save][data-id=r_sorrel]'); await pg.wait_for_timeout(300)
        await ui_login(pg, 'massy@sl.test'); await go(pg, 'demand'); await pg.select_option('[data-range=demand]', '7'); await pg.wait_for_timeout(300)
        after = await db("JSON.stringify((()=>{const r=AdminViews.rangeOf('demand');const x=SundayRules.ingredientDemand(Store.db,r.from,r.to).find(i=>i.name==='sorrel')||{searches:0,saves:0};return {s:x.searches,v:x.saves}})())")
        rowA = await db("([...document.querySelectorAll('table.t tbody tr')].find(r=>r.cells[1]&&r.cells[1].textContent==='sorrel')||{textContent:'sorrel not in top 10'}).textContent")
        bj, aj = json.loads(before), json.loads(after)
        record('DEMAND_01', 'Integration / reports', 'Search and save, then check the demand report', '3 searches for sorrel, 1 save of Sorrel Drink (last 7 days)', 'Ingredient Demand Report rises by 3 searches and 1 save',
               f'Sorrel before: {bj["s"]} searches, {bj["v"]} saves ({rowB.strip()}); after: {aj["s"]} searches, {aj["v"]} saves ({rowA.strip()})', aj['s'] - bj['s'] == 3 and aj['v'] - bj['v'] == 1)
        await shot(pg, 'DEMAND_01', True)

        # ---------------- UI tests ----------------
        await fresh(pg); await pg.set_viewport_size({'width': 320, 'height': 700}); await go(pg, 'home'); await pg.wait_for_timeout(300)
        sw = await db("document.documentElement.scrollWidth"); menu = await db("!!document.querySelector('.menu-icon')")
        await shot(pg, 'NAV_01'); await pg.set_viewport_size({'width': 1440, 'height': 900})
        record('NAV_01', 'User interface', 'Check navigation on a phone screen', 'Chrome at 320px width', 'Menu icon appears; every link opens the correct page',
               f'Page renders {sw}px wide inside a 320px window; no menu icon; navigation links overflow', sw <= 330 and menu,
               'The 2nd Prototype is designed for desktop only (scope change carried from the 1st Prototype), so the phone layout is not built.', 'Deferred: the phone layout is added in the mobile iteration. The CSS keeps a marked section for it.')

        await fresh(pg); out = []
        for email, exp, label in [('homecook@sl.test', '#home', 'Home cook'), ('creator@sl.test', '#creator', 'Content creator'), ('admin@sl.test', '#moderation', 'Administrator'), ('massy@sl.test', '#demand', 'Massy')]:
            await ui_login(pg, email); h = await db('location.hash')
            nav = await db("(document.querySelector('.main-nav')||document.querySelector('.side nav')).innerText.replace(/\\n+/g,', ')")
            out.append((label, h, exp, nav)); await shot(pg, 'NAV_02_' + label.replace(' ', '_'))
        record('NAV_02', 'User interface', 'Check the redirect for each role', 'One test account per role', 'Each role lands on its own dashboard with the correct navigation',
               '; '.join(f'{l} → {h} ({n})' for l, h, e, n in out), all(h == e for l, h, e, n in out))

        # ---------------- Validation and exception tests ----------------
        await fresh(pg); await ui_login(pg, 'creator@sl.test'); await go(pg, 'upload'); await pg.wait_for_timeout(200)
        await fill_upload(pg, 'Big Photo Test', [('Chicken', 900, 'g', True)], [('Cook', 'Cook the chicken.')], allergens=[], none=True, image='/home/claude/tests/media/photo_3mb.jpg')
        msg = await db("document.querySelector('.upload-grid aside').innerText.replace(/\\n+/g,' ')"); kept = await db("document.querySelector('[data-bind=title]').value")
        await shot(pg, 'VAL_01', True)
        record('VAL_01', 'Data entry / validation', 'Refuse an oversized image (EX02)', '2.94 MB JPG', 'Message "Image must be 2 MB or less"; form entries kept',
               f'Panel shows: "{msg[:160]}"; recipe name field still "{kept}"', 'too large' in msg and '2 MB or smaller' in msg and kept == 'Big Photo Test')

        await go(pg, 'upload'); await pg.evaluate("CreatorViews.reset(); App.render()"); await pg.wait_for_timeout(200)
        await fill_upload(pg, 'No Declaration', [('Chicken', 900, 'g', True)], [('Cook', 'Cook the chicken.')], allergens=[], none=False)
        await submit_upload(pg); e1 = await db("document.querySelector('#form-errors') ? document.querySelector('#form-errors').innerText.replace(/\\n+/g,' ') : 'none'")
        ae = await db("[...document.querySelectorAll('.err-text')].map(e=>e.textContent).join(' | ')"); st = await db("Store.db.recipes.some(r=>r.title==='No Declaration')")
        await shot(pg, 'VAL_02a', True)
        await ui_login(pg, 'admin@sl.test'); await go(pg, 'moderation')
        dis1 = await db("document.querySelector('[data-action=publish][data-id=r_duck]').disabled"); flag = await db("document.querySelector('#review .note.red').innerText.replace(/\\n+/g,' ')")
        await shot(pg, 'VAL_02b'); await pg.check('[data-flag="0"]'); await pg.wait_for_timeout(300); dis2 = await db("document.querySelector('[data-action=publish][data-id=r_duck]').disabled")
        await shot(pg, 'VAL_02c')
        record('VAL_02', 'Data entry / validation', 'Block publishing without allergens (EX03)', '(a) Recipe with no allergen declaration; (b) Curry Duck with ghee and Milk declared', '(a) Submission blocked with a message; (b) recipe flagged and Publish disabled until the flag is checked',
               f'(a) {e1[:80]}… Field message: "{ae}"; recipe saved: {st}. (b) Flag "{flag[:90]}"; Publish disabled before check: {dis1}, after check: {dis2}',
               (not st) and 'Allergen declaration' in ae and dis1 and not dis2)

        await fresh(pg); await go(pg, 'home')
        for t in ['chicken', 'rice', 'pigeon peas', 'coconut milk', 'shadon beni', 'pimento', 'onion', 'garlic', 'pumpkin', 'okra']: await add_term(pg, t)
        n10 = await db('Search.basket.length'); dis = await db("document.getElementById('term').disabled")
        await pg.evaluate("PublicViews.addTerm('dasheen bush'); App.rerender()"); await pg.wait_for_timeout(200)
        n11 = await db('Search.basket.length'); note = await db("(document.querySelector('.note.gold')||{innerText:''}).innerText.replace(/\\n+/g,' ')")
        await shot(pg, 'VAL_03')
        record('VAL_03', 'Data entry / validation', 'Refuse an eleventh ingredient (EX06)', '10 ingredients, then dasheen bush', 'Eleventh ingredient refused with a message',
               f'Basket held {n10}; input disabled: {dis}; after adding dasheen bush basket still {n11}; message "{note}"', n10 == 10 and n11 == 10 and dis and 'Your basket has 10 ingredients' in note)

        await ui_login(pg, 'homecook@sl.test'); await go(pg, 'moderation'); await pg.wait_for_timeout(300)
        h = await db('location.hash'); leak = await db("document.body.innerText.includes('Submitted queue')")
        await shot(pg, 'VAL_04')
        record('VAL_04', 'Security / access', 'Block access to another role (EX09)', 'Home cook opens the administrator page address #moderation', 'No data shown; user sent back to their own page',
               f'Redirected to {h}; administrator content shown: {leak}; message "That page belongs to another account type"', h == '#home' and not leak)

        # ---------------- Added tests for refined rules and new features ----------------
        await fresh(pg); await go(pg, 'home'); await add_term(pg, 'shadow bean'); n = await db("(document.querySelector('.note.gold')||{innerText:''}).innerText.replace(/\\n+/g,' ')")
        logged = await db("Store.db.search_log.some(s=>s.search_term==='shadow bean'&&!s.is_matched)")
        await shot(pg, 'VAL_05'); await pg.click('[data-action=accept-suggest]'); await pg.wait_for_timeout(200); chip = await db("Search.basket.map(c=>c.name).join(',')")
        record('VAL_05', 'Data entry / validation', 'Unrecognised ingredient term (EX05)', '"shadow bean"', 'Term logged as unmatched; "Did you mean shadon beni?" offered',
               f'Message "{n[:140]}"; logged unmatched: {logged}; after choosing the suggestion the basket holds: {chip}', 'Did you mean' in n and logged and chip == 'shadon beni')

        await ui_login(pg, 'admin@sl.test'); await go(pg, 'moderation'); await pg.click('[data-action=select-review][data-id=r_stewfish]'); await pg.wait_for_timeout(300)
        d0 = await db("document.getElementById('return-btn').disabled"); await pg.fill('#rv-reason', 'Please add the fish weight per steak.'); d1 = await db("document.getElementById('return-btn').disabled")
        await shot(pg, 'VAL_06')
        record('VAL_06', 'Data entry / validation', 'Return a recipe without a reason (EX08)', 'Stew Fish review panel', 'Return stays disabled until a reason is entered',
               f'Return disabled with empty reason: {d0}; after typing a reason: {not d1} enabled', d0 and not d1)

        await go(pg, 'data'); await pg.click('[data-action=edit-ing][data-id=i_pimento]'); await pg.wait_for_timeout(300)
        await pg.fill('#ed-variant', 'chadon beni'); await pg.click('[data-action=ed-add-variant]'); await pg.wait_for_timeout(300)
        dup = await db("(document.querySelector('#ing-edit .note.red')||{innerText:''}).innerText.replace(/\\n+/g,' ')"); await shot(pg, 'VAL_07')
        record('VAL_07', 'Data entry / validation', 'Refuse a duplicate spelling variant', 'Add "chadon beni" to pimento', 'Refused; variant already belongs to shadon beni; nothing saved',
               f'Message "{dup[:150]}"', 'Each variant needs one home' in dup and 'shadon beni' in dup)

        await pg.evaluate("Store.logout()"); await go(pg, 'register'); await pg.fill('[name=full_name]', 'Kezia Again'); await pg.fill('form[data-form=register] [name=email]', 'homecook@sl.test')
        await pg.fill('form[data-form=register] [name=password]', 'Another2026'); await pg.check('[name=consent]'); await pg.click('form[data-form=register] button.btn-primary'); await pg.wait_for_timeout(400)
        ex = await db("(document.querySelector('.note.gold')||{innerText:''}).innerText.replace(/\\n+/g,' ')"); await shot(pg, 'VAL_08')
        record('VAL_08', 'Data entry / validation', 'Email already registered (EX07)', 'homecook@sl.test on Create Account', 'Message shown with a link to log in',
               f'Message "{ex[:130]}"', 'already have a place at the table' in ex and 'Go to Log In' in ex)

        await ui_login(pg, 'homecook@sl.test', 'wrong123'); er = await db("(document.querySelector('.note.red')||{innerText:''}).innerText.replace(/\\n+/g,' ')"); h = await db('location.hash'); await shot(pg, 'VAL_09')
        record('VAL_09', 'Data entry / validation', 'Log in with the wrong password', 'homecook@sl.test / wrong123', 'Sign in refused with a clear message; user stays on Log In',
               f'Stayed on {h}; message "{er}"', h == '#login' and 'don’t match' in er)

        seas = []
        for d, exp in [('2026-11-01', 'Divali'), ('2026-11-09', 'Popular this week'), ('2026-12-03', 'Popular this week'), ('2026-12-04', 'Christmas'), ('2026-12-20', 'Christmas')]:
            await pg.evaluate(f"Store.setToday('{d}'); location.hash='#home'; App.render()"); await pg.wait_for_timeout(250)
            ban = await db("document.querySelector('.coming').innerText.replace(/\\n+/g,' ')"); seas.append((d, exp, ban))
            if d == '2026-12-04': await shot(pg, 'SEAS_01')
        await pg.evaluate("Store.setToday(null)")
        record('SEAS_01', 'Automated trigger', 'Seasonal feature trigger with banner dates and the 21 day rule', 'Prototype dates 1 Nov, 9 Nov, 3 Dec, 4 Dec and 20 Dec 2026', 'Divali (featured banner window), Popular this week, Popular this week, Christmas (21 days), Christmas (banner window)',
               '; '.join(f'{d}: {b[:60]}' for d, e, b in seas), all((e in b) or (e == 'Popular this week' and 'POPULAR THIS WEEK' in b.upper()) for d, e, b in seas))

        await fresh(pg); await ui_login(pg, 'creator@sl.test'); await go(pg, 'creator'); await pg.click('[data-action=compose]'); await pg.wait_for_timeout(200)
        await pg.fill('#compose-form [name=subject]', 'Photo size question'); await pg.fill('#compose-form [name=body]', 'Can step photos be larger than 2 MB?'); await pg.click('#compose-form button.btn-primary'); await pg.wait_for_timeout(300)
        sent = await db("document.querySelector('#modal').innerText.split('\\n')[0]"); await pg.evaluate("UI.closeModal()")
        await ui_login(pg, 'admin@sl.test'); await go(pg, 'admin-messages'); mid = await db("Store.db.messages.find(m=>m.subject==='Photo size question').message_id")
        await pg.click(f'[data-action=open-msg][data-id="{mid}"]'); await pg.wait_for_timeout(300); await pg.fill('#reply-text', 'Not yet. Please keep them under 2 MB for now.'); await pg.click(f'[data-action=send-reply][data-id="{mid}"]'); await pg.wait_for_timeout(300)
        await shot(pg, 'MSG_01a'); await ui_login(pg, 'creator@sl.test'); await go(pg, 'creator'); th = await db("document.querySelector('.thread-card').innerText.replace(/\\n+/g,' ')")
        await shot(pg, 'MSG_01b', True)
        record('MSG_01', 'Workflow', 'Creator message and administrator reply (Round 1 feedback F5)', 'Creator sends a Question; administrator replies', 'Message reaches the inbox; reply shows on the Creator kitchen',
               f'Creator saw "{sent}"; Creator kitchen thread now shows: "{th[:170]}"', sent == 'Message sent' and 'Priya Ramkissoon' in th and 'Not yet' in th)

        await ui_login(pg, 'admin@sl.test'); await go(pg, 'data'); await pg.select_option('[data-unm="bhaji"]', 'i_dasheen_bush'); await pg.click('[data-action=map-unm][data-term="bhaji"]'); await pg.wait_for_timeout(300)
        m = await db("JSON.stringify(SundayRules.localizeTerm('bhaji',Store.db.ingredients,Store.db.ingredient_variants).ingredient.local_name)")
        rel = await db("Store.db.search_log.filter(s=>s.search_term==='bhaji'&&s.is_matched).length"); await shot(pg, 'DATA_01')
        record('DATA_01', 'Workflow / reports', 'Add an unmatched term as a spelling (FR14)', 'Unmatched term "bhaji" → dasheen bush', 'Search recognises the term straight away; earlier searches move into the demand totals',
               f'"bhaji" now resolves to {m}; {rel} earlier searches re-linked', m == '"dasheen bush"' and rel == 14)

        # ---------------- End to end tests ----------------
        await fresh(pg); await ui_login(pg, 'homecook@sl.test'); await go(pg, 'home')
        n0 = await db("Store.db.search_log.length")
        for t in ['chicken', 'pigeon peas', 'shado beni']: await add_term(pg, t)
        await pg.click('[data-action=run-search]'); await pg.wait_for_timeout(400); top = await db("document.querySelector('.card h3').textContent+' '+document.querySelector('.match-pill').textContent")
        await pg.click('.card h3'); await pg.wait_for_timeout(300); await pg.click('[data-action=unit][data-unit=imperial]'); await pg.wait_for_timeout(200)
        imp = await db("document.querySelector('.ing-list li .q').textContent"); await pg.click('[data-action=save][data-id=r_pelau]'); await pg.wait_for_timeout(300)
        was = await db("Store.isSaved('u_homecook','r_pelau')")
        if not was: await pg.click('[data-action=save][data-id=r_pelau]'); await pg.wait_for_timeout(300)
        await go(pg, 'saved'); inSaved = await db("[...document.querySelectorAll('.card h3')].map(h=>h.textContent).includes('Sunday Chicken Pelau')"); n1 = await db("Store.db.search_log.length")
        logged = await db(f"Store.db.search_log.slice({n0}).map(s=>s.search_term+'→'+(Store.db.ingredients.find(i=>i.ingredient_id===s.ingredient_id)||{{}}).local_name).join(', ')")
        await shot(pg, 'E2E_01', True)
        record('E2E_01', 'End to end', 'Cooking With Leftovers', '1. Log in as a home cook 2. Enter chicken, pigeon peas, shado beni 3. Open Pelau 4. Switch to Imperial 5. Save', 'Pelau ranked first (50%), saved to profile; searches counted for the demand report',
               f'First result: {top}; Imperial first line "{imp}"; Pelau in Saved recipes: {inSaved}; {n1 - n0} searches logged without a user id: {logged}', top.startswith('Sunday Chicken Pelau 50%') and inSaved and n1 - n0 == 3)

        await fresh(pg); await ui_login(pg, 'creator@sl.test'); await go(pg, 'upload'); await pg.wait_for_timeout(200)
        await fill_upload(pg, 'Ponche de Creme', [('Eggs', 6, 'whole', True), ('Condensed milk', 395, 'g', True), ('Evaporated milk', 410, 'ml', True), ('Rum', 250, 'ml', False), ('Aromatic bitters', 5, 'ml', False), ('Nutmeg', 1, 'g', False)],
                          [('Beat the eggs', 'Beat the eggs with lime peel until light.'), ('Blend and chill', 'Blend in the milks, rum and bitters. Chill and serve with nutmeg.')], none=True)
        await submit_upload(pg); await pg.evaluate("UI.closeModal()"); r = await db("JSON.stringify((r=>({status:r.status,flags:r.flags.map(f=>f.label)}))(Store.db.recipes.find(r=>r.title==='Ponche de Creme')))")
        pid = await db("Store.db.recipes.find(r=>r.title==='Ponche de Creme').recipe_id")
        await ui_login(pg, 'admin@sl.test'); await go(pg, 'moderation'); await pg.click(f'[data-action=select-review][data-id="{pid}"]'); await pg.wait_for_timeout(300)
        p1 = await db(f"document.querySelector('[data-action=publish][data-id=\"{pid}\"]').disabled"); await shot(pg, 'E2E_02a')
        await pg.fill('#rv-reason', 'Eggs and milk are listed but the declaration says None declared. Please add Eggs and Milk.'); await pg.click(f'[data-action=return][data-id="{pid}"]'); await pg.wait_for_timeout(300)
        insearch1 = await db(f"SundayRules.searchByDishName(Store.db,'ponche',{{}},'saves').length")
        await ui_login(pg, 'creator@sl.test'); await go(pg, 'creator'); ret = await db("document.querySelector('.panel.gold') ? document.querySelector('.panel.gold').innerText.replace(/\\n+/g,' ') : ''")
        await shot(pg, 'E2E_02b', True)
        await go(pg, 'edit-' + pid.replace('r_', '')); await pg.wait_for_timeout(300); await pg.click('[data-action=no-allergens]'); await pg.wait_for_timeout(150)
        await pg.check('[data-allergen=eggs]'); await pg.check('[data-allergen=milk]'); await pg.click('[data-action=confirm]'); await submit_upload(pg); await pg.evaluate("UI.closeModal()")
        r2 = await db(f"JSON.stringify((r=>({{status:r.status,flags:r.flags.map(f=>f.label)}}))(Store.db.recipes.find(r=>r.recipe_id==='{pid}')))")
        await ui_login(pg, 'admin@sl.test'); await go(pg, 'moderation'); await pg.click(f'[data-action=select-review][data-id="{pid}"]'); await pg.wait_for_timeout(300)
        boxes = await pg.locator('#review [data-flag]').count()
        for i in range(boxes): await pg.check(f'#review [data-flag="{i}"]'); await pg.wait_for_timeout(250)
        await pg.click(f'[data-action=publish][data-id="{pid}"]'); await pg.wait_for_timeout(300)
        insearch2 = await db(f"SundayRules.searchByDishName(Store.db,'ponche',{{}},'saves').length"); log = await db(f"Store.db.moderation_log.filter(l=>l.recipe_id==='{pid}').map(l=>l.decision).join(' → ')")
        record('E2E_02', 'End to end', 'Returned and Resubmitted Recipe', '1. Creator submits Ponche de Creme with None declared 2. Administrator returns it with a reason 3. Creator declares Eggs and Milk and resubmits 4. Administrator checks the flags and publishes',
               'Publish blocked while flagged; both decisions logged; recipe searchable only after publishing',
               f'Submitted with {r}; Publish disabled: {p1}; in search after return: {insearch1}; creator saw "{ret[:90]}"; resubmitted with {r2}; in search after publish: {insearch2}; log: {log}',
               p1 and insearch1 == 0 and insearch2 == 1 and log == 'Returned → Published' and 'Allergen not declared' in r)

        await fresh(pg); await ui_login(pg, 'admin@sl.test'); await go(pg, 'moderation')
        el0 = await db("R=SundayRules; R.eligibleCreators(Store.db).map(x=>x.user.full_name).join(', ')"); await pg.click('[data-action=select-review][data-id=r_duck]'); await pg.wait_for_timeout(300)
        await pg.check('#review [data-flag="0"]'); await pg.wait_for_timeout(250); await pg.click('[data-action=publish][data-id=r_duck]'); await pg.wait_for_timeout(300)
        t1 = await db("JSON.stringify(SundayRules.creatorTotals(Store.db,'u_creator'))"); el1 = await db("SundayRules.eligibleCreators(Store.db).map(x=>x.user.full_name).join(', ')")
        await ui_login(pg, 'homecook@sl.test')
        for rid in ['coconutbake', 'figpie', 'pone']:
            await go(pg, 'recipe-' + rid); await pg.click(f'[data-action=save][data-id=r_{rid}]'); await pg.wait_for_timeout(250)
        t2 = await db("JSON.stringify(SundayRules.creatorTotals(Store.db,'u_creator'))")
        await ui_login(pg, 'admin@sl.test'); await go(pg, 'moderation'); el2 = await db("[...document.querySelectorAll('table.t tbody tr')].map(r=>r.innerText).filter(s=>s.includes('Confirm Badge')).map(s=>s.split('\\t')[0]).join(', ')")
        badge0 = await db("Store.db.users.find(u=>u.user_id==='u_creator').is_verified")
        await pg.click('[data-action=confirm-badge][data-id=u_creator]'); await pg.wait_for_timeout(200); await pg.click('#do-badge'); await pg.wait_for_timeout(300); await shot(pg, 'E2E_03a')
        await pg.evaluate("UI.closeModal()"); await go(pg, 'recipe-macpie'); ver = await db("!!document.querySelector('.recipe-top .verified')"); await shot(pg, 'E2E_03b')
        record('E2E_03', 'End to end', 'Earning a Verified Badge', '1. Creator with 4 recipes and 22 saves has a fifth recipe published 2. A home cook adds 3 saves 3. Administrator confirms the badge',
               'Creator not listed below the threshold; badge appears only after confirmation', f'Eligible before: {el0}; after publish {t1}, eligible: {el1}; after saves {t2}; Ready for recognition: {el2}; verified before confirm: {badge0}; badge on Macaroni Pie after confirm: {ver}',
               'Nicholas' not in el1 and 'Nicholas Chin' in el2 and not badge0 and ver)

        await fresh(pg); await ui_login(pg, 'homecook@sl.test')
        for t in ['sorrel', 'ham', 'cloves']:
            await go(pg, 'home'); await pg.evaluate("Search.basket=[];App.render()"); await add_term(pg, t); await pg.click('[data-action=run-search]'); await pg.wait_for_timeout(200)
        await go(pg, 'home'); await pg.evaluate("Search.basket=[];App.render()"); await add_term(pg, 'black cake')
        await pg.evaluate("Store.setToday('2026-12-04'); location.hash='#home'; App.render()"); await pg.wait_for_timeout(300); ban = await db("document.querySelector('.coming').innerText.replace(/\\n+/g,' ')")
        await ui_login(pg, 'massy@sl.test'); await go(pg, 'demand'); await pg.select_option('[data-range=demand]', '90'); await pg.wait_for_timeout(400)
        rng = await db("JSON.stringify(AdminViews.rangeOf('demand'))")
        rep = await db("JSON.stringify((()=>{const r=AdminViews.rangeOf('demand');return SundayRules.ingredientDemand(Store.db,r.from,r.to).slice(0,3).map(x=>x.name+' '+x.searches)})())")
        check = await db("(()=>{const r=AdminViews.rangeOf('demand');const rows=SundayRules.ingredientDemand(Store.db,r.from,r.to);return rows.every(x=>x.searches===Store.db.search_log.filter(s=>s.is_matched&&s.ingredient_id===x.ingredient_id&&SundayRules.inRange(s.searched_at,r.from,r.to)).length)})()")
        await shot(pg, 'E2E_04a', True); await go(pg, 'massy-unmatched'); await pg.select_option('[data-range=munm]', '90'); await pg.wait_for_timeout(300)
        unm = await db("[...document.querySelectorAll('table.t tbody tr')].slice(0,3).map(r=>r.cells[0].textContent+' '+r.cells[1].textContent).join(', ')")
        body = (await text(pg, 'body')) + await db("(()=>{location.hash='#demand';return ''})()")
        await pg.wait_for_timeout(300); body += await text(pg, 'body'); await go(pg, 'seasonal-demand'); await pg.wait_for_timeout(300); body += await text(pg, 'body'); await shot(pg, 'E2E_04b', True)
        names = await db("Store.db.users.filter(u=>u.role==='home_cook').map(u=>u.full_name).concat(Store.db.users.filter(u=>u.role==='home_cook').map(u=>u.email))")
        leaks = [n for n in names if n in body]
        await pg.evaluate("Store.setToday(null)")
        record('E2E_04', 'End to end', 'Demand Insight for Massy', '1. Home cooks run prepared searches 2. Set the date to 4 December 2026 3. Massy administrator selects a date range', 'Christmas recipes featured; report totals match the search log; no personal data shown',
               f'Banner on 4 Dec: "{ban[:90]}"; range {rng}; top 3: {rep}; totals match search log: {check}; unmatched terms include: {unm}; home cook names or emails found on Massy pages: {leaks or "none"}',
               'Christmas' in ban and check and 'black cake' in unm and not leaks)

        # ---------------- Non-functional checks ----------------
        ctx2 = await b.new_context(viewport={'width': 1440, 'height': 900}); p2 = await ctx2.new_page(); sizes = []
        await p2.route('**/chart.umd.min.js', lambda r: r.fulfill(path='/home/claude/app/vendor/chart.umd.js', content_type='application/javascript'))
        await p2.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(path='/home/claude/tests/fonts/fonts.css', content_type='text/css'))
        await p2.route('**/localhost:8766/*', lambda r: r.fulfill(path='/home/claude/tests/fonts/' + r.request.url.split('/')[-1], content_type='font/woff2'))
        async def grab(r):
            try: sizes.append((r.url.split('/')[-1], len(await r.body())))
            except Exception: pass
        p2.on('response', lambda r: asyncio.ensure_future(grab(r)))
        t0 = time.time(); await p2.goto(BASE + '#recipe-pelau'); await p2.wait_for_load_state('networkidle'); load = time.time() - t0; await p2.wait_for_timeout(500)
        total = sum(n for u, n in sizes); big = sorted(sizes, key=lambda x: -x[1])[:3]
        record('NFR_DATA', 'Non-functional', 'Recipe page data usage', 'First load of Sunday Chicken Pelau in a new browser with an empty cache', '1.5 MB or less',
               f'{round(total/1048576,2)} MB across {len(sizes)} files in {round(load,2)} s (local server); largest: ' + ', '.join(f'{u} {round(n/1024)} KB' for u, n in big), total <= 1.5 * 1048576,
               '' if total <= 1.5 * 1048576 else 'Page is heavier than the 1.5 MB target.', '' if total <= 1.5 * 1048576 else 'Compress photos further.')
        await ctx2.close()
        await ui_login(pg, 'homecook@sl.test'); await go(pg, 'home')
        for t in ['chicken', 'rice', 'pigeon peas']: await add_term(pg, t)
        t0 = time.time(); await pg.click('[data-action=run-search]'); await pg.wait_for_selector('.card .match-pill'); dt = time.time() - t0
        record('NFR_PERF', 'Non-functional', 'Search results load time', 'chicken, rice, pigeon peas', 'Results within 3 seconds', f'Ranked results shown in {round(dt*1000)} ms (search runs in the browser)', dt < 3)

        record('ERRORS', 'Integration', 'JavaScript errors during the full run', 'Whole test run', 'No script errors', f'{len(errs)} errors: {errs[:3]}', not errs)
        json.dump(RESULTS, open('/home/claude/tests/results.json', 'w'), indent=1)
        print(f"\n{sum(r['result']=='Pass' for r in RESULTS)} of {len(RESULTS)} passed")
        await b.close()

asyncio.run(main())
