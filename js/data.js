/* Sunday Lunch – prototype sample data
   Placeholder recipes are adapted from the Naparima Girls' High School Cookbook (dish and ingredients only).
   Descriptions and method steps are written in original wording for this prototype. The Sunday Chicken Pelau
   and Curry Duck text comes from the 1st Solution Prototype screens.
   Table and field names follow the database schema in Section 2.3 of the Solution Implementation Plan. */

const SEED = {};

/* ---------- ingredients and ingredient_variants (FR4, FR14) ----------
   key | local name | international name | category | allergen | restricted | variants | hidden allergen
   A hidden allergen is one a cook may not expect from the name, such as ghee (milk). */
SEED.ingredientRows = [
  ['chicken', 'chicken', 'chicken', 'Meat and poultry', null, false, ['chicken pieces', 'chicken breast', 'chicken thighs']],
  ['duck', 'duck', 'duck', 'Meat and poultry', null, false, ['duck meat']],
  ['goat', 'goat', 'goat meat', 'Meat and poultry', null, false, ['goat meat', 'curry goat']],
  ['ham', 'ham', 'ham', 'Meat and poultry', null, false, ['christmas ham', 'smoked ham']],
  ['salted_beef', 'salted beef', 'salt cured beef', 'Meat and poultry', null, false, ['salt beef', 'pig tail', 'pigtail', 'salted pork']],
  ['crab', 'crab', 'blue crab', 'Fish and seafood', 'shellfish', false, ['crabs', 'blue crab', 'land crab']],
  ['saltfish', 'saltfish', 'salted cod', 'Fish and seafood', 'fish', false, ['salt fish', 'salted fish', 'salted cod', 'codfish', 'bacalao']],
  ['fish', 'fish', 'white fish', 'Fish and seafood', 'fish', false, ['kingfish', 'carite', 'red fish', 'snapper', 'fish steaks']],
  ['pigeon_peas', 'pigeon peas', 'pigeon peas', 'Peas and beans', null, false, ['pigeon pea', 'gungo peas', 'gandules', 'green pigeon peas']],
  ['channa', 'channa', 'chickpeas', 'Peas and beans', null, false, ['chickpeas', 'chick peas', 'chana', 'garbanzo beans', 'garbanzo']],
  ['split_peas', 'split peas', 'yellow split peas', 'Peas and beans', null, false, ['dhal', 'dal', 'daal', 'yellow split peas']],
  ['dasheen_bush', 'dasheen bush', 'taro leaves', 'Greens', null, false, ['dasheen leaves', 'taro leaves', 'callaloo bush', 'callaloo leaves']],
  ['ochro', 'ochro', 'okra', 'Vegetables', null, false, ['okra', 'okro', 'ochroes', 'ocro', 'ladies fingers']],
  ['pumpkin', 'pumpkin', 'calabaza squash', 'Vegetables', null, false, ['calabaza', 'west indian pumpkin']],
  ['green_fig', 'green fig', 'green banana', 'Ground provisions', null, false, ['green banana', 'cooking banana', 'green figs', 'green bananas']],
  ['cassava', 'cassava', 'sweet cassava', 'Ground provisions', null, false, ['yuca', 'manioc', 'sweet cassava']],
  ['bitter_cassava', 'bitter cassava', 'bitter cassava', 'Ground provisions', null, true, ['bitter manioc']],
  ['dasheen', 'dasheen', 'taro root', 'Ground provisions', null, false, ['taro', 'dasheen root']],
  ['eddoes', 'eddoes', 'eddo', 'Ground provisions', null, false, ['eddo', 'eddoe']],
  ['potato', 'potatoes', 'potato', 'Vegetables', null, false, ['potato', 'aloo', 'english potato']],
  ['corn', 'corn', 'sweet corn', 'Vegetables', null, false, ['corn on the cob', 'corn cob', 'maize']],
  ['sorrel', 'sorrel', 'roselle', 'Fruit', null, false, ['roselle', 'hibiscus', 'sorrel petals', 'flor de jamaica']],
  ['coconut', 'coconut', 'grated coconut', 'Fruit', null, false, ['dry coconut', 'grated coconut', 'fresh coconut']],
  ['coconut_milk', 'coconut milk', 'coconut milk', 'Fruit', null, false, ['coconut cream', 'cocoanut milk']],
  ['lime', 'lime', 'lime', 'Fruit', null, false, ['limes', 'lime juice', 'lime peel']],
  ['tomato', 'tomato', 'tomato', 'Vegetables', null, false, ['tomatoes']],
  ['carrot', 'carrot', 'carrot', 'Vegetables', null, false, ['carrots']],
  ['onion', 'onion', 'onion', 'Vegetables', null, false, ['onions']],
  ['sweet_pepper', 'sweet pepper', 'bell pepper', 'Vegetables', null, false, ['bell pepper', 'sweet peppers', 'capsicum']],
  ['pimento', 'pimento', 'seasoning pepper', 'Vegetables', null, false, ['seasoning pepper', 'pimiento', 'pimento pepper', 'pimento peppers', 'seasoning peppers']],
  ['hot_pepper', 'hot pepper', 'scotch bonnet pepper', 'Vegetables', null, false, ['scotch bonnet', 'scorpion pepper', 'congo pepper', 'habanero', 'moruga']],
  ['shadon_beni', 'shadon beni', 'culantro', 'Herbs and seasoning', null, false, ['shado beni', 'chadon beni', 'culantro', 'chandon beni', 'chado beni', 'bandhania', 'spirit weed']],
  ['chive', 'chive', 'chives', 'Herbs and seasoning', null, false, ['chives', 'scallion', 'scallions', 'green onion', 'spring onion']],
  ['thyme', 'thyme', 'thyme', 'Herbs and seasoning', null, false, ['fine thyme', 'french thyme']],
  ['green_seasoning', 'green seasoning', 'herb seasoning blend', 'Herbs and seasoning', null, false, ['trini green seasoning']],
  ['garlic', 'garlic', 'garlic', 'Herbs and seasoning', null, false, ['garlic cloves']],
  ['ginger', 'ginger', 'ginger root', 'Herbs and seasoning', null, false, ['ginger root', 'fresh ginger']],
  ['geera', 'geera', 'cumin', 'Spices', null, false, ['cumin', 'jeera', 'jira', 'cumin seeds', 'roasted geera']],
  ['curry_powder', 'curry powder', 'curry powder', 'Spices', null, false, ['curry', 'trini curry']],
  ['masala', 'masala', 'garam masala', 'Spices', null, false, ['garam masala', 'massala']],
  ['turmeric', 'saffron', 'turmeric', 'Spices', null, false, ['turmeric', 'haldi', 'tumeric']],
  ['cardamom', 'elychee', 'cardamom', 'Spices', null, false, ['cardamom', 'elaichi', 'elachi']],
  ['cinnamon', 'cinnamon', 'cinnamon', 'Spices', null, false, ['cinnamon stick', 'spice stick']],
  ['cloves', 'cloves', 'cloves', 'Spices', null, false, ['whole cloves', 'clove']],
  ['nutmeg', 'nutmeg', 'nutmeg', 'Spices', null, false, ['grated nutmeg']],
  ['mixed_spice', 'mixed spice', 'mixed spice', 'Spices', null, false, ['allspice', 'spice mix']],
  ['bitters', 'aromatic bitters', 'aromatic bitters', 'Spices', null, false, ['bitters', 'angostura']],
  ['rum', 'rum', 'white rum', 'Alcohol', null, true, ['white rum', 'puncheon rum', 'bush rum', 'babash', 'dark rum']],
  ['flour', 'flour', 'all purpose flour', 'Baking', 'gluten', false, ['all purpose flour', 'plain flour', 'wheat flour']],
  ['macaroni', 'macaroni', 'elbow macaroni', 'Baking', 'gluten', false, ['elbow macaroni', 'pasta']],
  ['cheese', 'cheese', 'cheddar cheese', 'Dairy and eggs', 'milk', false, ['cheddar', 'grated cheese', 'cheddar cheese']],
  ['evaporated_milk', 'evaporated milk', 'evaporated milk', 'Dairy and eggs', 'milk', false, ['carnation milk', 'tin milk']],
  ['condensed_milk', 'condensed milk', 'sweetened condensed milk', 'Dairy and eggs', 'milk', false, ['sweetened condensed milk']],
  ['milk', 'milk', 'milk', 'Dairy and eggs', 'milk', false, ['fresh milk']],
  ['butter', 'butter', 'butter', 'Dairy and eggs', 'milk', false, ['salted butter']],
  ['ghee', 'ghee', 'clarified butter', 'Dairy and eggs', 'milk', false, ['clarified butter'], true],
  ['eggs', 'eggs', 'eggs', 'Dairy and eggs', 'eggs', false, ['egg']],
  ['raisins', 'raisins', 'raisins', 'Baking', null, false, ['currants', 'raisin']],
  ['yeast', 'yeast', 'dry yeast', 'Baking', null, false, ['dry yeast', 'instant yeast']],
  ['baking_powder', 'baking powder', 'baking powder', 'Baking', null, false, []],
  ['vanilla', 'vanilla essence', 'vanilla extract', 'Baking', null, false, ['vanilla', 'vanilla extract']],
  ['mustard', 'mustard', 'mustard', 'Pantry', null, false, ['prepared mustard', 'dry mustard']],
  ['pineapple_juice', 'pineapple juice', 'pineapple juice', 'Pantry', null, false, ['pine juice']],
  ['rice', 'rice', 'parboiled rice', 'Pantry', null, false, ['parboiled rice', 'white rice']],
  ['oil', 'vegetable oil', 'vegetable oil', 'Pantry', null, false, ['oil', 'cooking oil']],
  ['sugar', 'sugar', 'granulated sugar', 'Pantry', null, false, ['white sugar', 'granulated sugar']],
  ['brown_sugar', 'brown sugar', 'brown sugar', 'Pantry', null, false, []],
  ['salt', 'salt', 'salt', 'Pantry', null, false, []],
  ['black_pepper', 'black pepper', 'black pepper', 'Pantry', null, false, ['pepper']],
  ['white_pepper', 'white pepper', 'white pepper', 'Pantry', null, false, []],
  ['water', 'water', 'water', 'Pantry', null, false, []]
];

/* ---------- users ---------- */
SEED.users = [
  { key: 'homecook', full_name: 'Kezia Ramdial', email: 'homecook@sl.test', role: 'home_cook', unit_preference: 'metric', location: 'San Juan', bio: 'Weeknight cook, Sunday pelau maker.', since: '2026-10-12' },
  { key: 'creator', full_name: 'Nicholas Chin', email: 'creator@sl.test', role: 'creator', unit_preference: 'metric', location: 'Chaguanas', bio: 'Pelau for a lime, macaroni pie for Sunday and a little pepper sauce on the side.', since: '2026-10-12' },
  { key: 'admin', full_name: 'Priya Ramkissoon', email: 'admin@sl.test', role: 'admin', unit_preference: 'metric', since: '2026-09-01' },
  { key: 'massy', full_name: 'Marissa Gomez', email: 'massy@sl.test', role: 'massy', unit_preference: 'metric', since: '2026-10-01' },
  { key: 'asha', full_name: 'Asha Baptiste', email: 'asha@sl.test', role: 'creator', unit_preference: 'metric', is_verified: true, location: 'San Fernando', since: '2026-06-01' },
  { key: 'devon', full_name: 'Devon Williams', email: 'devon@sl.test', role: 'creator', unit_preference: 'imperial', location: 'Arima', since: '2026-06-10' },
  { key: 'leela', full_name: 'Leela Singh', email: 'leela@sl.test', role: 'creator', unit_preference: 'metric', location: 'Princes Town', since: '2026-06-20' },
  { key: 'nisha', full_name: 'Nisha Ali', email: 'nisha@sl.test', role: 'creator', unit_preference: 'metric', location: 'Couva', since: '2026-10-20' },
  { key: 'joel', full_name: 'Joel Charles', email: 'joel@sl.test', role: 'creator', unit_preference: 'imperial', location: 'Scarborough', since: '2026-09-15' }
];

/* ---------- occasions (FR7, FR14) ----------
   Banner dates are set by the administrator. Weekly and anytime occasions are tags only. */
SEED.occasions = [
  { occasion_id: 'sunday', name: 'Sunday lunch', kind: 'weekly', date: null, banner_start: null, banner_end: null, featured: false, banner_title: '', description: 'The weekly pot that brings everybody home.' },
  { occasion_id: 'family', name: 'Family gathering', kind: 'anytime', date: null, banner_start: null, banner_end: null, featured: false, banner_title: '', description: 'Big pots for birthdays, christenings and limes.' },
  { occasion_id: 'divali', name: 'Divali', kind: 'dated', date: '2026-11-08', banner_start: '2026-10-19', banner_end: '2026-11-08', featured: true, banner_title: 'A night of Lights!', description: 'Pass the roti, share the curry channa and leave room for a little kurma.' },
  { occasion_id: 'christmas', name: 'Christmas', kind: 'dated', date: '2026-12-25', banner_start: '2026-12-18', banner_end: '2026-12-25', featured: false, banner_title: 'Parang, pastelles and a full table', description: 'Get the sorrel steeping and the ham in the oven. Christmas is coming.' },
  { occasion_id: 'oldyear', name: 'Old Year\'s Night', kind: 'dated', date: '2026-12-31', banner_start: '2026-12-26', banner_end: '2026-12-31', featured: false, banner_title: 'One more pot before midnight', description: 'Cook something to share while you wait for the fireworks.' },
  { occasion_id: 'carnival', name: 'Carnival', kind: 'dated', date: '2027-02-08', banner_start: null, banner_end: null, featured: false, banner_title: 'Fuel for the road', description: 'Corn soup, accra and everything you need after a long day on the road.' },
  { occasion_id: 'eid', name: 'Eid ul Fitr', kind: 'dated', date: '2027-03-10', banner_start: null, banner_end: null, featured: false, banner_title: 'Eid Mubarak', description: 'Sweet and savoury dishes to share with family and neighbours.' },
  { occasion_id: 'easter', name: 'Easter', kind: 'dated', date: '2027-03-26', banner_start: null, banner_end: null, featured: false, banner_title: 'Good Friday to Easter Monday', description: 'Buljol, buns and a lighter table for the long weekend.' },
  { occasion_id: 'emancipation', name: 'Emancipation Day', kind: 'dated', date: '2027-08-01', banner_start: null, banner_end: null, featured: false, banner_title: 'Food that remembers', description: 'Callaloo, sancoche and ground provision, the way it has always been cooked.' },
  { occasion_id: 'independence', name: 'Independence Day', kind: 'dated', date: '2027-08-31', banner_start: null, banner_end: null, featured: false, banner_title: 'A red, white and black table', description: 'A pelau big enough for the whole street.' }
];

/* ---------- unit_conversions (FR8) ---------- */
SEED.conversionRows = [
  [null, 'g', 'oz', 0.03527], [null, 'kg', 'oz', 35.27], [null, 'ml', 'fl oz', 0.0338], [null, 'l', 'fl oz', 33.81],
  [null, 'cup', 'ml', 250], [null, 'tbsp', 'ml', 15], [null, 'tsp', 'ml', 5], [null, 'oz', 'g', 28.35], [null, 'lb', 'g', 454], [null, 'fl oz', 'ml', 29.6],
  ['flour', 'cup', 'g', 125], ['rice', 'cup', 'g', 200], ['sugar', 'cup', 'g', 200], ['brown_sugar', 'cup', 'g', 220], ['cheese', 'cup', 'g', 100],
  ['pigeon_peas', 'cup', 'g', 170], ['channa', 'cup', 'g', 180], ['split_peas', 'cup', 'g', 200], ['butter', 'tbsp', 'g', 14], ['coconut', 'cup', 'g', 80], ['raisins', 'cup', 'g', 150]
];

/* ---------- recipes and recipe_ingredients ----------
   Ingredient rows: [quantity, unit, ingredient key, preparation note, household measure, is_core]
   Steps: [title, text, photo] */
SEED.recipeRows = [
  { key: 'pelau', title: 'Sunday Chicken Pelau', creator: 'asha', category: 'One-pot favourites', tagline: 'One pot · A Trini Sunday favourite', prep: 15, cook: 40, servings: 6, calories: 620, saves: 38,
    occasions: ['sunday', 'family', 'independence', 'oldyear'], allergens: [], published: '2026-06-14', image: 'img/pelau.jpg', hero: 'img/pelau-wide.jpg',
    video: 'https://www.youtube.com/results?search_query=trinidad+chicken+pelau',
    description: 'Chicken browned just right with pigeon peas and coconut rice for a pelau worth gathering round.',
    dietary: 'Contains coconut. Check packaged ingredients and avoid cross-contact if cooking for someone with an allergy.',
    note: 'Every family has their own pelau. We like ours a little moist. Let the sugar get its colour, but never leave the pot unattended.', storage: 'Cool leftovers promptly. Refrigerate within 2 hours and enjoy within 3 days; reheat until steaming hot.',
    ings: [[900, 'g', 'chicken', 'cut into pieces', '6–8 pieces', true], [400, 'g', 'rice', 'uncooked', '2 cups', true], [300, 'g', 'pigeon_peas', 'cooked & drained', '1½ cups', true],
      [400, 'ml', 'coconut_milk', '', '1 tin', true], [10, 'g', 'shadon_beni', 'chopped', '6 leaves', true], [40, 'g', 'pimento', 'chopped', '4 peppers', true],
      [25, 'g', 'brown_sugar', '', '2 tbsp', false], [30, 'ml', 'oil', '', '2 tbsp', false], [500, 'ml', 'water', '', '2 cups + 2 tbsp', false], [6, 'g', 'salt', '', '1 tsp', false], [1, 'g', 'black_pepper', '', '½ tsp', false]],
    steps: [['Season the chicken', 'Pat the chicken dry. Toss with half the shadon beni, pimento, salt and black pepper. Leave for 15 minutes while you rinse the rice and drain the pigeon peas.', 'img/pelau-s1.jpg'],
      ['Brown the sugar', 'Warm the oil in a heavy pot over medium heat. Add the brown sugar and let it melt to a deep amber, about 2–3 minutes. Watch closely; if it turns black, start again.', 'img/pelau-s2.jpg'],
      ['Build that pelau colour', 'Carefully add the chicken; the caramel may splutter. Turn to coat every piece. Cook for 8 minutes, stirring occasionally, until the outside is well browned.', 'img/pelau-s3.jpg'],
      ['Add the rice and peas', 'Stir in the rice and pigeon peas. Add coconut milk and water, scraping up the caramel from the bottom. Bring to a gentle boil and taste the liquid for seasoning.', 'img/pelau-s4.jpg'],
      ['Let the pot do the work', 'Cover, reduce the heat to low and cook for 25 minutes, until the liquid is absorbed and rice is tender. Check the thickest piece of chicken reaches 74°C / 165°F. Add a splash of water only if the rice is still firm.', 'img/pelau-s5.jpg'],
      ['Rest, fluff and share', 'Take the pot off the heat. Keep covered for 5 minutes, then fluff gently with a fork. Finish with the remaining shadon beni. Serve warm with cucumber salad and a little pepper sauce on the side.', 'img/pelau-s6.jpg']] },

  { key: 'callaloo', title: 'Callaloo', creator: 'asha', category: 'One-pot favourites', tagline: 'Soup pot · A Sunday must-have', prep: 15, cook: 25, servings: 6, calories: 180, saves: 27,
    occasions: ['sunday', 'emancipation'], allergens: ['shellfish', 'milk'], published: '2026-06-21', image: 'img/callaloo.jpg', hero: 'img/callaloo-wide.jpg',
    description: 'Dasheen bush, ochro and pumpkin simmered down in coconut milk with crab, then swizzled smooth.',
    dietary: 'Contains crab and butter. Leave out the crab for a meat-free pot.', note: 'Swizzle it, don\'t drown it. Callaloo should coat the back of a spoon.', storage: 'Keeps 2 days in the fridge. Reheat gently and add a splash of water.',
    ings: [[450, 'g', 'dasheen_bush', 'stems peeled, chopped', '1 bundle', true], [150, 'g', 'ochro', 'sliced', '8 ochroes', true], [200, 'g', 'pumpkin', 'diced', '1 cup', true],
      [400, 'ml', 'coconut_milk', '', '1 tin', true], [6, 'g', 'shadon_beni', 'chopped', '3 leaves', true], [20, 'g', 'pimento', 'chopped', '2 peppers', true],
      [2, 'whole', 'crab', 'cleaned and broken in pieces', '2 crabs', false], [150, 'g', 'onion', 'chopped', '1 medium', false], [10, 'g', 'garlic', 'crushed', '3 cloves', false],
      [15, 'g', 'butter', '', '1 tbsp', false], [500, 'ml', 'water', '', '2 cups', false], [1, 'whole', 'hot_pepper', 'left whole', '1 pepper', false]],
    steps: [['Clean the greens', 'Strip the tough skin from the dasheen bush stems and chop the leaves. Slice the ochro and dice the pumpkin.', null],
      ['Build the pot', 'Put the greens, ochro, pumpkin, onion, garlic, pimento and shadon beni into a large pot. Lay the crab on top and pour in the coconut milk and water.', null],
      ['Simmer it down', 'Bring to a boil, then cover and simmer for 25 minutes until the leaves are fully soft and the pumpkin breaks apart. Keep the hot pepper whole so it does not burst.', 'img/callaloo-s3.jpg'],
      ['Swizzle smooth', 'Lift out the crab and hot pepper. Swizzle or blend the pot until smooth, then stir in the butter and return the crab.', null]] },

  { key: 'sorrel', title: 'Sorrel Drink', creator: 'asha', category: 'Drinks & sweets', tagline: 'Christmas drink · Make it ahead', prep: 10, cook: 20, time_note: ' + steeping', servings: 6, calories: 140, saves: 31,
    occasions: ['christmas', 'oldyear'], allergens: [], published: '2026-07-02', image: 'img/sorrel.jpg',
    description: 'Deep red sorrel steeped overnight with cinnamon, cloves and ginger. A Christmas fridge staple.',
    dietary: 'No major allergens declared.', note: 'Steep it overnight. Rushing sorrel gives you colour but not flavour.', storage: 'Keeps 2 weeks bottled in the fridge.',
    ings: [[450, 'g', 'sorrel', 'petals removed from the seed', '1 lb', true], [3, 'l', 'water', '', '12 cups', false], [1, 'whole', 'cinnamon', '', '1 stick', true],
      [12, 'whole', 'cloves', '', '12 cloves', true], [20, 'g', 'ginger', 'grated', '1 tbsp', true], [400, 'g', 'sugar', 'or to taste', '2 cups', false]],
    steps: [['Prepare the sorrel', 'Wash the sorrel and pull the red petals away from the seed pods.', null], ['Spice the water', 'Boil the water with the cinnamon, cloves and ginger for five minutes.', null],
      ['Add the petals', 'Add the petals, cover and boil for two minutes more.', null], ['Let it steep', 'Turn off the heat and leave the pot covered overnight.', null],
      ['Strain and sweeten', 'Strain, sweeten to taste and bottle. Serve over ice.', null]] },

  { key: 'ham', title: 'Baked Ham with Mustard Glaze', creator: 'asha', category: 'Bakes & roasts', tagline: 'Christmas table · Centrepiece', prep: 15, cook: 140, servings: 15, calories: 310, saves: 14,
    occasions: ['christmas'], allergens: [], published: '2026-08-09',
    description: 'A Christmas ham studded with cloves and finished with a sweet mustard glaze.', dietary: 'Check the ham label for added ingredients.', note: 'Score the fat in diamonds so the glaze has somewhere to sit.', storage: 'Slice and refrigerate within 2 hours. Keeps 4 days.',
    ings: [[2.3, 'kg', 'ham', 'thawed', '5 lb ham', true], [20, 'whole', 'cloves', '', '20 cloves', true], [110, 'g', 'brown_sugar', '', '½ cup', false],
      [15, 'g', 'mustard', 'prepared', '1 tbsp', true], [30, 'ml', 'pineapple_juice', '', '2 tbsp', true]],
    steps: [['Bake the ham', 'Place the ham skin side up in a roasting pan and bake at 165°C / 325°F for about two hours.', null], ['Score and stud', 'Peel away the skin, score the fat into diamonds and press a clove into each one.', null],
      ['Glaze', 'Mix the brown sugar, mustard and pineapple juice. Brush over the ham and bake 20 to 30 minutes more, basting twice.', null], ['Rest', 'Rest the ham for 15 minutes before slicing.', null]] },

  { key: 'stewpeas', title: 'Stewed Pigeon Peas', creator: 'asha', category: 'Sides & provisions', tagline: 'Side pot · Christmas table', prep: 10, cook: 35, servings: 6, calories: 240, saves: 9,
    occasions: ['christmas', 'sunday'], allergens: [], published: '2026-11-04',
    description: 'Fresh pigeon peas stewed with pumpkin and coconut milk for the Christmas table.', dietary: 'Meat-free. Contains coconut.', note: 'Mash a little pumpkin into the gravy to thicken it.', storage: 'Keeps 3 days in the fridge.',
    ings: [[340, 'g', 'pigeon_peas', 'fresh or cooked', '2 cups', true], [200, 'g', 'pumpkin', 'diced', '1 cup', true], [250, 'ml', 'coconut_milk', '', '1 cup', true],
      [150, 'g', 'onion', 'chopped', '1 medium', false], [10, 'g', 'garlic', '', '2 cloves', false], [20, 'g', 'pimento', '', '2 peppers', false],
      [12, 'g', 'brown_sugar', 'to brown', '1 tbsp', false], [15, 'ml', 'oil', '', '1 tbsp', false], [250, 'ml', 'water', '', '1 cup', false]],
    steps: [['Brown', 'Heat the oil, add the brown sugar and let it caramelise.', null], ['Season', 'Add the onion, garlic and pimento, then the peas, and stir to coat.', null],
      ['Simmer', 'Add the pumpkin, coconut milk and water, cover and simmer for 30 minutes.', null], ['Finish', 'Mash some of the pumpkin into the gravy and season to taste.', null]] },

  { key: 'goat', title: 'Curried Goat', creator: 'devon', category: 'Curries & stews', tagline: 'Curry pot · Weekend favourite', prep: 20, cook: 90, servings: 6, calories: 420, saves: 8,
    occasions: ['eid', 'independence', 'family'], allergens: [], published: '2026-07-19',
    description: 'Lean goat simmered in curry with potatoes until it pulls apart. Best with roti or rice.', dietary: 'No major allergens declared.', note: 'Burn the curry properly before the meat goes in. That is where the flavour lives.', storage: 'Tastes better the next day. Keeps 3 days.',
    ings: [[900, 'g', 'goat', 'trimmed and cubed', '2 lb', true], [300, 'g', 'potato', 'peeled and cubed', '2 medium', true], [25, 'g', 'curry_powder', '', '3 tbsp', true],
      [3, 'g', 'masala', '', '1 tsp', true], [45, 'ml', 'green_seasoning', '', '3 tbsp', false], [75, 'g', 'onion', 'chopped', '½ cup', false], [10, 'g', 'garlic', 'minced', '2 tsp', false],
      [30, 'ml', 'oil', '', '2 tbsp', false], [1, 'l', 'water', '', '4 cups', false], [1, 'whole', 'hot_pepper', '', '1 pepper', false], [6, 'g', 'salt', '', '1 tsp', false]],
    steps: [['Season', 'Wash the goat and season with green seasoning, onion, garlic and salt.', null], ['Burn the curry', 'Heat the oil and fry the curry powder and masala, mixed with a little water, for one minute.', null],
      ['Coat', 'Add the goat and stir for ten minutes so every piece is coated.', null], ['Simmer', 'Add the water and hot pepper. Cover and simmer for 1 hour, then add the potatoes and cook 30 minutes more.', null]] },

  { key: 'accra', title: 'Saltfish Accra', creator: 'devon', category: 'Snacks & street food', tagline: 'Fritters · Good Friday and Carnival', prep: 20, cook: 15, servings: 6, calories: 260, saves: 6,
    occasions: ['easter', 'carnival'], allergens: ['fish', 'gluten'], published: '2026-08-16',
    description: 'Crisp little saltfish fritters, fried by the spoonful and eaten hot.', dietary: 'Contains fish and wheat.', note: 'Keep the batter soft. Stiff batter gives you heavy accra.', storage: 'Best eaten the same day.',
    ings: [[115, 'g', 'saltfish', 'boned and flaked', '¼ lb', true], [250, 'g', 'flour', '', '2 cups', true], [10, 'g', 'baking_powder', '', '2 tsp', false],
      [30, 'ml', 'green_seasoning', 'finely chopped', '2 tbsp', false], [5, 'g', 'garlic', 'minced', '1 tsp', false], [15, 'g', 'onion', 'grated', '1 tbsp', false],
      [0.5, 'whole', 'hot_pepper', 'or to taste', '½ pepper', false], [180, 'ml', 'water', 'about', '¾ cup', false], [250, 'ml', 'oil', 'for frying', '1 cup', false]],
    steps: [['Prepare the saltfish', 'Scald the saltfish, remove the bones and flake it finely.', null], ['Make the batter', 'Mix the flour, baking powder, seasoning, garlic and onion. Add the fish and beat in water to a soft batter.', null],
      ['Fry', 'Drop teaspoons into hot oil and fry three to four minutes until golden.', null], ['Serve', 'Drain on paper towel and serve hot with a dip.', null]] },

  { key: 'buljol', title: 'Saltfish Buljol', creator: 'devon', category: 'Sides & provisions', tagline: 'Breakfast · With hot bake', prep: 15, cook: 10, servings: 4, calories: 210, saves: 5,
    occasions: ['easter'], allergens: ['fish'], published: '2026-09-05',
    description: 'Flaked saltfish tossed with tomato, onion and peppers. Breakfast with hot bake.', dietary: 'Contains fish.', note: 'Taste the fish after boiling. Boil again if it is still too salty.', storage: 'Keeps 1 day in the fridge.',
    ings: [[225, 'g', 'saltfish', 'boned', '½ lb', true], [240, 'g', 'tomato', 'diced', '2 medium', true], [150, 'g', 'onion', 'thinly sliced', '1 medium', true],
      [75, 'g', 'sweet_pepper', 'diced', '½ pepper', false], [0.5, 'whole', 'hot_pepper', 'minced', '½ pepper', false], [10, 'g', 'chive', 'chopped', '2 tbsp', false],
      [30, 'ml', 'oil', '', '2 tbsp', false], [15, 'ml', 'lime', 'juice', '1 tbsp', false]],
    steps: [['Boil the fish', 'Boil the saltfish for ten minutes, drain and repeat if needed.', null], ['Shred', 'Remove bones and skin, then shred finely with a fork.', null], ['Toss', 'Toss with tomato, onion, peppers and chive. Dress with oil and lime.', null]] },

  { key: 'cornsoup', title: 'Corn Soup', creator: 'devon', category: 'One-pot favourites', tagline: 'Soup pot · Carnival night', prep: 20, cook: 70, servings: 8, calories: 330, saves: 4,
    occasions: ['carnival'], allergens: ['gluten'], published: '2026-11-05',
    description: 'Thick split pea soup loaded with corn, pumpkin and dumplings. A Carnival night favourite.', dietary: 'Contains wheat in the dumplings. Meat-free.', note: 'Let the pumpkin melt right down. That is what makes it thick.', storage: 'Keeps 3 days. Thin with water when reheating.',
    ings: [[200, 'g', 'split_peas', 'washed', '1 cup', true], [4, 'whole', 'corn', 'cut in rounds', '4 cobs', true], [200, 'g', 'pumpkin', 'diced', '1 cup', true],
      [80, 'g', 'carrot', 'diced', '1 medium', false], [150, 'g', 'onion', 'chopped', '1 medium', false], [20, 'g', 'pimento', '', '2 peppers', false],
      [6, 'g', 'shadon_beni', 'chopped', '3 leaves', false], [250, 'ml', 'coconut_milk', '', '1 cup', false], [125, 'g', 'flour', 'for dumplings', '1 cup', false], [2, 'l', 'water', '', '8 cups', false]],
    steps: [['Cook the peas', 'Boil the split peas in the water until soft and falling apart.', null], ['Add vegetables', 'Add pumpkin, carrot, onion and pimento and cook until the pumpkin melts in.', null],
      ['Corn and coconut', 'Pour in the coconut milk and add the corn.', null], ['Dumplings', 'Knead the flour with a little water, pinch off small dumplings and drop them in. Simmer 15 minutes and finish with shadon beni.', null]] },

  { key: 'sancoche', title: 'Sancoche', creator: 'devon', category: 'One-pot favourites', tagline: 'Soup pot · Saturday heavy food', prep: 30, cook: 90, servings: 8, calories: 450, saves: 2,
    occasions: ['emancipation', 'family'], allergens: [], published: '2026-09-19',
    description: 'A heavy Saturday soup of split peas, salted beef and ground provision.', dietary: 'No major allergens declared.', note: 'Soak the salted beef overnight or the pot will be too salty.', storage: 'Keeps 3 days in the fridge.',
    ings: [[200, 'g', 'split_peas', '', '1 cup', true], [450, 'g', 'salted_beef', 'soaked and cut', '1 lb', true], [450, 'g', 'dasheen', 'peeled and cubed', '1 lb', true],
      [225, 'g', 'eddoes', 'peeled', '½ lb', false], [225, 'g', 'cassava', 'peeled', '½ lb', false], [2, 'whole', 'green_fig', 'peeled', '2 figs', false],
      [200, 'g', 'pumpkin', 'diced', '1 cup', false], [250, 'ml', 'coconut_milk', '', '1 cup', false], [50, 'g', 'chive', '', '1 bundle', false], [2.5, 'l', 'water', '', '10 cups', false]],
    steps: [['Prepare the beef', 'Soak the salted beef overnight, boil for 20 minutes and drain.', null], ['Cook the peas', 'Boil the split peas until soft, then add the beef.', null],
      ['Add provision', 'Add the dasheen, eddoes, cassava, fig and pumpkin and cook until tender.', null], ['Finish', 'Stir in coconut milk and chive and simmer ten minutes more.', null]] },

  { key: 'dhalpurie', title: 'Dhalpurie Roti', creator: 'leela', category: 'Sides & provisions', tagline: 'Roti · Divali and every Sunday', prep: 45, cook: 45, servings: 8, calories: 340, saves: 7,
    occasions: ['divali', 'eid', 'sunday'], allergens: ['gluten'], published: '2026-07-26',
    description: 'Soft roti filled with ground seasoned split peas, cooked on a hot tawa.', dietary: 'Contains wheat. Meat-free.', note: 'Boil the peas just tender. Mushy peas will tear the dough.', storage: 'Wrap in a cloth to keep soft. Best the same day.',
    ings: [[500, 'g', 'flour', '', '4 cups', true], [10, 'g', 'baking_powder', '', '2 tsp', false], [200, 'g', 'split_peas', '', '1 cup', true], [3, 'g', 'geera', 'roasted and ground', '1 tsp', true],
      [15, 'g', 'garlic', '', '3 cloves', false], [1, 'whole', 'hot_pepper', '', '1 pepper', false], [1, 'g', 'turmeric', '', '¼ tsp', false], [120, 'ml', 'oil', 'for cooking', '½ cup', false], [360, 'ml', 'water', 'about', '1½ cups', false]],
    steps: [['Make the dough', 'Mix flour, baking powder and water to a soft dough. Cover and rest 30 minutes.', null], ['Cook the peas', 'Boil the split peas with the saffron until just tender. Drain and dry.', null],
      ['Grind the filling', 'Grind the peas with garlic and pepper, then mix in the geera.', null], ['Fill and cook', 'Fill each dough ball, roll gently and cook on a hot tawa, brushing with oil.', null]] },

  { key: 'channa', title: 'Curried Channa and Potato', creator: 'leela', category: 'Curries & stews', tagline: 'Curry pot · Meat-free', prep: 10, cook: 35, servings: 6, calories: 280, saves: 6,
    occasions: ['divali', 'eid'], allergens: [], published: '2026-08-23',
    description: 'Channa and potato curried together until thick. Good with roti or as a doubles filling.', dietary: 'Meat-free. No major allergens declared.', note: 'Crush a few potatoes at the end to thicken the gravy.', storage: 'Keeps 3 days in the fridge.',
    ings: [[360, 'g', 'channa', 'cooked', '2 cups', true], [300, 'g', 'potato', 'peeled and cubed', '2 medium', true], [15, 'g', 'curry_powder', '', '2 tbsp', true], [3, 'g', 'geera', '', '1 tsp', true],
      [150, 'g', 'onion', 'sliced', '1 medium', false], [15, 'g', 'garlic', 'minced', '3 cloves', false], [6, 'g', 'shadon_beni', 'chopped', '3 leaves', false], [30, 'ml', 'oil', '', '2 tbsp', false], [500, 'ml', 'water', '', '2 cups', false]],
    steps: [['Soften', 'Fry the onion and garlic in oil until soft.', null], ['Burn the curry', 'Stir in curry powder and geera with a splash of water for one minute.', null],
      ['Simmer', 'Add channa, potato and water. Cover and simmer 20 to 25 minutes.', null], ['Finish', 'Crush some potato to thicken and finish with shadon beni.', null]] },

  { key: 'parsad', title: 'Parsad', creator: 'leela', category: 'Drinks & sweets', tagline: 'Sweet · Divali offering', prep: 5, cook: 25, servings: 10, calories: 360, saves: 5,
    occasions: ['divali'], allergens: ['gluten', 'milk'], published: '2026-09-12',
    description: 'Flour roasted in ghee and cooked with milk, raisins and elychee.', dietary: 'Contains wheat and milk.', note: 'Keep stirring. The flour goes from golden to burnt very quickly.', storage: 'Best warm on the day.',
    ings: [[125, 'g', 'flour', '', '1 cup', true], [160, 'g', 'ghee', '', '¾ cup', true], [200, 'g', 'sugar', '', '1 cup', false], [750, 'ml', 'milk', '', '3 cups', true],
      [40, 'g', 'raisins', '', '¼ cup', false], [1, 'g', 'cardamom', 'ground', '½ tsp', true]],
    steps: [['Roast the flour', 'Melt the ghee and stir in the flour until golden and nutty.', null], ['Add the milk', 'Warm the milk with the sugar and pour it in slowly, stirring all the time.', null],
      ['Finish', 'Add raisins and elychee and cook until it pulls from the sides of the pot.', null]] },

  { key: 'phulourie', title: 'Phulourie', creator: 'leela', category: 'Snacks & street food', tagline: 'Street food · With chutney', prep: 70, cook: 15, servings: 8, calories: 230, saves: 4,
    occasions: ['divali', 'carnival'], allergens: ['gluten'], published: '2026-09-26',
    description: 'Golden split pea fritters served with tamarind or mango chutney.', dietary: 'Contains wheat. Meat-free.', note: 'Rest the batter a full hour so it puffs.', storage: 'Best eaten warm.',
    ings: [[200, 'g', 'split_peas', 'ground into flour', '1 cup', true], [125, 'g', 'flour', '', '1 cup', true], [10, 'g', 'baking_powder', '', '2 tsp', false], [2, 'g', 'turmeric', '', '½ tsp', true],
      [3, 'g', 'geera', '', '1 tsp', false], [10, 'g', 'garlic', 'minced', '2 cloves', false], [0.5, 'whole', 'hot_pepper', 'minced', '½ pepper', false], [250, 'ml', 'water', 'about', '1 cup', false], [250, 'ml', 'oil', 'for frying', '1 cup', false]],
    steps: [['Mix', 'Mix the pea flour, flour, baking powder, saffron and geera.', null], ['Rest the batter', 'Add garlic, pepper and water to a thick batter. Rest for an hour.', null], ['Fry', 'Fry small spoonfuls until puffed and golden. Serve with chutney.', null]] },

  { key: 'hotcross', title: 'Hot Cross Buns', creator: 'leela', category: 'Bakes & roasts', tagline: 'Bake · Good Friday', prep: 120, cook: 20, servings: 12, calories: 250, saves: 2,
    occasions: ['easter'], allergens: ['gluten', 'eggs', 'milk'], published: '2026-11-03',
    description: 'Spiced Good Friday buns with raisins and a flour paste cross.', dietary: 'Contains wheat, eggs and milk.', note: 'A warm spot helps the dough rise. The top of the fridge works.', storage: 'Keeps 2 days in a tin.',
    ings: [[500, 'g', 'flour', '', '4 cups', true], [10, 'g', 'yeast', '', '1 tbsp', true], [50, 'g', 'sugar', '', '¼ cup', false], [6, 'g', 'mixed_spice', '', '2 tsp', true],
      [55, 'g', 'butter', '', '¼ cup', false], [1, 'whole', 'eggs', '', '1 egg', false], [250, 'ml', 'milk', 'warm', '1 cup', false], [110, 'g', 'raisins', '', '¾ cup', true]],
    steps: [['Wake the yeast', 'Dissolve the yeast in warm milk with a little sugar and leave it to froth.', null], ['Knead', 'Rub butter into the flour, sugar and spice. Add yeast and egg and knead smooth. Work in the raisins.', null],
      ['Rise and shape', 'Rise until doubled, shape 12 buns and rise again.', null], ['Bake', 'Pipe a cross on each and bake at 190°C / 375°F for 20 minutes.', null]] },

  { key: 'macpie', title: 'Macaroni Pie', creator: 'creator', category: 'Sides & provisions', tagline: 'Side · Sunday lunch must-have', prep: 20, cook: 45, servings: 6, calories: 430, saves: 9,
    occasions: ['sunday', 'christmas', 'easter'], allergens: ['gluten', 'milk', 'eggs'], published: '2026-08-30', image: 'img/macpie.jpg', hero: 'img/macpie-wide.jpg',
    description: 'Firm baked macaroni and cheese that slices clean, the way it is served at Sunday lunch.', dietary: 'Contains wheat, milk and eggs.', note: 'Rest it ten minutes before cutting or it will not hold its shape.', storage: 'Keeps 3 days in the fridge.',
    ings: [[225, 'g', 'macaroni', '', '1 pack (8 oz)', true], [200, 'g', 'cheese', 'grated', '2 cups', true], [375, 'ml', 'evaporated_milk', '', '1½ cups', true], [2, 'whole', 'eggs', 'beaten', '2 eggs', true],
      [30, 'g', 'onion', 'grated', '2 tbsp', true], [6, 'g', 'salt', '', '1 tsp', false], [1, 'g', 'white_pepper', '', '¼ tsp', false]],
    steps: [['Boil the macaroni', 'Boil the macaroni in salted water until just tender. Drain well.', null], ['Make the custard', 'Beat the eggs until fluffy and stir in the evaporated milk, onion, salt and pepper.', null],
      ['Combine', 'Mix the macaroni with most of the cheese, then pour in the egg mixture.', null], ['Bake', 'Spread in a greased dish, top with the rest of the cheese and bake at 180°C / 350°F for 30 minutes until firm.', null]] },

  { key: 'coconutbake', title: 'Coconut Bake', creator: 'creator', category: 'Bakes & roasts', tagline: 'Bake · Breakfast with buljol', prep: 20, cook: 30, servings: 8, calories: 290, saves: 6,
    occasions: ['emancipation', 'sunday'], allergens: ['gluten', 'milk'], published: '2026-09-02',
    description: 'A soft round bread made rich with grated coconut. Split and eat with buljol.', dietary: 'Contains wheat and milk.', note: 'Tap the bottom. If it sounds hollow, it is done.', storage: 'Keeps 2 days wrapped.',
    ings: [[4, 'cup', 'flour', '', '', true], [1, 'cup', 'coconut', 'grated', '', true], [20, 'g', 'baking_powder', '', '4 tsp', false], [25, 'g', 'sugar', '', '2 tbsp', false],
      [45, 'g', 'butter', '', '3 tbsp', false], [300, 'ml', 'coconut_milk', 'or water', '1¼ cups', true], [6, 'g', 'salt', '', '1 tsp', false]],
    steps: [['Rub in', 'Mix the flour, baking powder, sugar and salt, then rub in the butter.', null], ['Make the dough', 'Stir in the coconut and enough coconut milk to make a soft dough.', null],
      ['Shape', 'Knead lightly and shape into a round about an inch thick.', null], ['Bake', 'Bake at 190°C / 375°F for 30 minutes.', null]] },

  { key: 'figpie', title: 'Green Fig and Saltfish Pie', creator: 'creator', category: 'Sides & provisions', tagline: 'Provision · Baked under cheese', prep: 25, cook: 45, servings: 6, calories: 380, saves: 4,
    occasions: ['emancipation'], allergens: ['fish', 'milk', 'eggs'], published: '2026-09-20',
    description: 'Mashed green fig layered with seasoned saltfish and baked under cheese.', dietary: 'Contains fish, milk and eggs.', note: 'Oil your hands before peeling the figs to stop the sap staining.', storage: 'Keeps 2 days in the fridge.',
    ings: [[10, 'whole', 'green_fig', 'peeled', '10 figs', true], [225, 'g', 'saltfish', 'boned and flaked', '½ lb', true], [30, 'g', 'butter', '', '2 tbsp', false], [125, 'ml', 'milk', '', '½ cup', false],
      [150, 'g', 'onion', 'chopped', '1 medium', false], [240, 'g', 'tomato', 'chopped', '2 medium', false], [10, 'g', 'chive', '', '2 tbsp', false], [1, 'whole', 'eggs', 'beaten', '1 egg', false], [50, 'g', 'cheese', 'grated', '½ cup', false]],
    steps: [['Mash the fig', 'Boil the figs until tender and mash with butter, milk and egg.', null], ['Cook the fish', 'Fry the onion, tomato and chive, then add the saltfish for five minutes.', null],
      ['Layer and bake', 'Layer fig, fish, then fig. Top with cheese and bake at 180°C / 350°F for 30 minutes.', null]] },

  { key: 'pone', title: 'Cassava Pone', creator: 'creator', category: 'Drinks & sweets', tagline: 'Sweet · Christmas tin', prep: 30, cook: 60, servings: 12, calories: 330, saves: 3,
    occasions: ['christmas'], allergens: ['milk'], published: '2026-11-02',
    description: 'Dense, sticky cassava and coconut cake spiced with cinnamon and nutmeg.', dietary: 'Contains milk.', note: 'Use sweet cassava only. Bitter cassava needs special processing.', storage: 'Keeps 4 days covered.',
    ings: [[900, 'g', 'cassava', 'peeled and grated', '2 lb', true], [80, 'g', 'coconut', 'grated', '1 cup', true], [150, 'g', 'pumpkin', 'grated', '1 cup', true], [330, 'g', 'brown_sugar', '', '1½ cups', false],
      [410, 'ml', 'evaporated_milk', '', '1 tin', false], [55, 'g', 'butter', 'melted', '¼ cup', false], [3, 'g', 'cinnamon', 'ground', '1 tsp', true], [1, 'g', 'nutmeg', '', '½ tsp', false]],
    steps: [['Grate', 'Grate the cassava, coconut and pumpkin into a large bowl.', null], ['Mix', 'Stir in the sugar, milk, butter and spices.', null], ['Bake', 'Bake in a greased tin at 180°C / 350°F for about an hour until dark golden.', null]] },

  { key: 'fritters', title: 'Pumpkin Fritters', creator: 'joel', category: 'Snacks & street food', tagline: 'Snack · Sweet and spiced', prep: 15, cook: 15, servings: 6, calories: 220, saves: 11,
    occasions: ['family'], allergens: ['gluten', 'eggs'], published: '2026-11-06',
    description: 'Soft spiced pumpkin fritters, crisp at the edges and dusted with sugar.', dietary: 'Contains wheat and eggs.', note: 'Drain the pumpkin well or the fritters will soak up oil.', storage: 'Best eaten warm.',
    ings: [[450, 'g', 'pumpkin', 'boiled and mashed', '2 cups', true], [125, 'g', 'flour', '', '1 cup', true], [50, 'g', 'sugar', '', '¼ cup', false], [3, 'g', 'cinnamon', '', '1 tsp', true],
      [1, 'g', 'nutmeg', '', '¼ tsp', false], [1, 'whole', 'eggs', '', '1 egg', false], [5, 'g', 'baking_powder', '', '1 tsp', false], [125, 'ml', 'oil', 'for frying', '½ cup', false]],
    steps: [['Mix', 'Mix the pumpkin, flour, sugar, spices, egg and baking powder.', null], ['Fry', 'Fry spoonfuls in shallow oil until browned on both sides.', null], ['Serve', 'Drain and dust with sugar.', null]] },

  /* ---------- creator submissions in the workflow (not part of the 20 published placeholders) ---------- */
  { key: 'duck', title: 'Curry Duck', creator: 'creator', category: 'Curries & stews', tagline: 'Curry pot · Weekend lime', prep: 20, cook: 65, servings: 6, calories: 580, status: 'Submitted', submitted: '2026-11-07T19:20:00',
    occasions: ['sunday', 'family'], allergens: ['milk'], image: 'img/duck.jpg', hero: 'img/duck-table.jpg', video: 'https://www.youtube.com/results?search_query=trinidad+curry+duck',
    description: 'A slow-simmered curry duck with potatoes and coconut milk for a weekend lime with plenty roti.', dietary: 'Contains coconut. Check curry powder ingredients for your household.',
    note: 'Cook it down until the oil comes back up. That is how you know the curry is done.', storage: 'Keeps 3 days in the fridge.',
    ings: [[1.2, 'kg', 'duck', 'jointed', '1 duck', true], [300, 'g', 'potato', 'cubed', '2 medium', true], [30, 'g', 'curry_powder', '', '3 tbsp', true], [20, 'g', 'garlic', '', '5 cloves', true],
      [150, 'g', 'onion', '', '1 medium', true], [10, 'g', 'shadon_beni', '', '6 leaves', true], [40, 'g', 'pimento', '', '4 peppers', true], [400, 'ml', 'coconut_milk', '', '1 tin', true],
      [30, 'g', 'ghee', '', '2 tbsp', false], [400, 'ml', 'water', '', '1⅔ cups', false], [6, 'g', 'salt', '', '1 tsp', false]],
    steps: [['Season the duck', 'Toss duck with garlic, shadon beni, pimento and salt. Cover and marinate in the refrigerator for 20 minutes.', null],
      ['Toast the curry', 'Warm ghee in a heavy pot. Soften the onion for 3 minutes. Mix curry powder with 3 tbsp water; add and cook for 2 minutes until fragrant.', null],
      ['Coat and brown', 'Add the duck, turn well in the curry paste and cook for 10 minutes, stirring to prevent sticking.', null],
      ['Simmer gently', 'Add coconut milk and the remaining water. Cover and simmer for 35 minutes. Stir occasionally and add a splash of water if needed.', null],
      ['Add the potatoes', 'Add the potato pieces and simmer for another 15 minutes, until duck and potatoes are tender. Check duck reaches at least 74°C / 165°F.', null],
      ['Finish and serve', 'Taste for salt, rest for 5 minutes and serve hot with roti or rice. Keep pepper sauce on the side for each person to add.', null]] },

  { key: 'callaloo2', title: 'Callaloo', creator: 'creator', category: 'One-pot favourites', tagline: 'Soup pot · Sunday must-have', prep: 15, cook: 30, servings: 6, calories: 180, status: 'Returned', submitted: '2026-11-03T15:05:00', returned: '2026-11-04T10:40:00',
    returnReason: 'Add a clear simmering time for dasheen bush and update the total cooking time. The current method says only ‘cook until ready’, which isn’t enough guidance for home cooks.', returnCategory: 'Method steps unclear',
    occasions: ['sunday'], allergens: ['milk'], image: 'img/callaloo-wide.jpg',
    description: 'My grandmother\'s callaloo with dasheen bush, okra and pumpkin, finished with butter.', dietary: 'Contains butter.', note: 'Use a swizzle stick if you have one.', storage: 'Keeps 2 days in the fridge.',
    ings: [[450, 'g', 'dasheen_bush', 'chopped', '1 bundle', true], [150, 'g', 'ochro', 'sliced', '8 ochroes', true], [200, 'g', 'pumpkin', 'diced', '1 cup', true], [400, 'ml', 'coconut_milk', '', '1 tin', true],
      [15, 'g', 'butter', '', '1 tbsp', false], [500, 'ml', 'water', '', '2 cups', false]],
    steps: [['Prepare the greens', 'Wash and chop the dasheen bush, okra and pumpkin.', null], ['Into the pot', 'Put everything except the butter into a pot with the coconut milk and water.', null],
      ['Cook it down', 'Bring to the boil and cook until ready.', 'img/callaloo-s3.jpg'], ['Swizzle', 'Swizzle smooth and stir in the butter.', null]] },

  { key: 'aloopie', title: 'Aloo Pie', creator: 'nisha', category: 'Snacks & street food', tagline: 'Street food · Fried and filled', prep: 40, cook: 20, servings: 9, calories: 270, status: 'Submitted', submitted: '2026-11-06T12:15:00',
    occasions: ['carnival'], allergens: ['gluten'],
    description: 'Soft fried dough filled with seasoned crushed potato and geera.', dietary: 'Contains wheat. Meat-free.', note: 'Seal the edges well or the filling will escape in the oil.', storage: 'Best eaten warm.',
    ings: [[250, 'g', 'flour', '', '2 cups', true], [10, 'g', 'baking_powder', '', '2 tsp', false], [450, 'g', 'potato', 'boiled and crushed', '1 lb', true], [3, 'g', 'geera', 'roasted and ground', '1 tsp', true],
      [5, 'g', 'garlic', 'minced', '1 tsp', false], [0.5, 'whole', 'hot_pepper', '', '½ pepper', false], [250, 'ml', 'oil', 'for frying', '1 cup', false]],
    steps: [['Dough', 'Mix flour, baking powder, a little salt and water. Knead lightly and rest.', null], ['Filling', 'Crush the boiled potatoes with geera, garlic, pepper and salt.', null],
      ['Fill', 'Divide into 9 balls, flatten, fill with potato and fold into crescents.', null], ['Fry', 'Fry until golden and drain on paper towel.', null]] },

  { key: 'stewfish', title: 'Stew Fish', creator: 'joel', category: 'Curries & stews', tagline: 'Stew pot · Friday dinner', prep: 20, cook: 25, servings: 6, calories: 290, status: 'Submitted', submitted: '2026-11-05T17:45:00',
    occasions: ['family'], allergens: ['fish'],
    description: 'Kingfish steaks seasoned with lime and green seasoning, then stewed in a quick tomato gravy.', dietary: 'Contains fish.', note: 'Do not stir once the fish is in. Shake the pot instead.', storage: 'Best the same day.',
    ings: [[900, 'g', 'fish', 'steaks', '6 steaks', true], [240, 'g', 'tomato', 'chopped', '2 medium', true], [150, 'g', 'onion', 'sliced', '1 medium', true], [20, 'g', 'pimento', '', '2 peppers', true],
      [75, 'g', 'sweet_pepper', 'sliced', '½ pepper', false], [15, 'g', 'garlic', '', '3 cloves', false], [30, 'ml', 'lime', 'juice', '2 tbsp', false], [30, 'ml', 'oil', '', '2 tbsp', false]],
    steps: [['Season', 'Wash the fish with lime and season with garlic and pimento.', null], ['Fry', 'Fry the fish lightly on both sides and set aside.', null],
      ['Gravy', 'Soften onion, pepper and tomato in the same pot with a little water.', null], ['Stew', 'Return the fish, cover and simmer 10 minutes without stirring.', null]] }
];

/* Words people searched for that are not yet in the local name list (Unmatched Search Report) */
SEED.unmatchedTerms = [['bhaji', 14], ['pastelle', 11], ['black cake', 9], ['kuchela', 7], ['sweetbread', 6], ['bodi', 5], ['souse', 4], ['tamarind', 4], ['zaboca', 3], ['mauby', 3]];

SEED.returnReasons = ['Method steps unclear', 'Quantities missing', 'Allergen information missing', 'Photo does not show the dish', 'Restricted ingredient needs a note'];

/* Creator messages (Round 1 feedback F5: messaging portal) */
SEED.messages = [
  { from: 'creator', category: 'Suggestion', subject: 'Add Harvest as an occasion', at: '2026-11-07T09:42:00', reply: null,
    body: 'Hi Priya,\nI’d love to see Harvest added as an occasion option in the recipe editor. Many seasonal recipes would fit better there than under Sunday lunch or Family gathering.\nThanks,\nNicholas Chin' },
  { from: 'asha', category: 'Issue', subject: 'Missing ingredient quantity', at: '2026-11-06T16:10:00', reply: 'Thanks Asha. The quantity field now accepts decimals like 0.5. Please try saving the recipe again.', replied_at: '2026-11-06T18:02:00',
    body: 'The upload form would not take half a hot pepper as a quantity. I had to type 1 instead.' },
  { from: 'devon', category: 'Question', subject: 'Badge eligibility', at: '2026-11-05T20:41:00', reply: null,
    body: 'I think I have reached 5 recipes and 25 saves now. How long before the badge shows on my recipes?' }
];

/* ---------- families, family_links and family recipes (Final Project) ----------
   A family is one household unit. Recipes marked Family are seen only by the family and the families it connects to.
   The Chin and Ramdial families are connected. The Ramdial and Ali families are connected.
   The Chin family does not see Ali family recipes, because connections are direct only. */
SEED.families = [
  { key: 'chin', name: 'Chin Family', owner: 'creator', code: 'CHIN-4821', members: ['creator', 'cook2', 'cook5'], since: '2026-11-20' },
  { key: 'ramdial', name: 'Ramdial Family', owner: 'homecook', code: 'RAMD-7350', members: ['homecook', 'cook8'], since: '2026-11-21' },
  { key: 'ali', name: 'Ali Family', owner: 'cook12', code: 'ALIF-2694', members: ['cook12', 'cook13'], since: '2026-11-22' },
  { key: 'mohammed', name: 'Mohammed Family', owner: 'cook20', code: 'MOHD-5108', members: ['cook20'], since: '2026-11-24' }
];
SEED.familyLinks = [['chin', 'ramdial', '2026-11-22T18:00:00'], ['ramdial', 'ali', '2026-11-23T12:30:00']];
SEED.familyRequests = [{ from: 'mohammed', to: 'chin', at: '2026-11-27T16:10:00' }];
SEED.recipeRows.push(
  { key: 'granny_blackcake', title: 'Granny Chin’s Black Cake', creator: 'creator', family: 'chin', status: 'Family', submitted: '2026-11-25T19:00:00', category: 'Bakes & roasts', tagline: 'Family recipe · Christmas', prep: 30, cook: 150, servings: 16, calories: 410,
    occasions: ['christmas'], allergens: ['gluten', 'eggs', 'milk'],
    description: 'The black cake Granny made every December, written down before the recipe card faded.', dietary: 'Contains wheat, eggs and milk. Contains rum.', note: 'Granny soaked the fruit from October. Two weeks is the least you can get away with.', storage: 'Wrap well; keeps for weeks.',
    ings: [[450, 'g', 'raisins', 'soaked in rum', '3 cups', true], [250, 'g', 'flour', '', '2 cups', true], [250, 'g', 'butter', 'softened', '1 cup', true], [6, 'whole', 'eggs', '', '6 eggs', true],
      [250, 'ml', 'rum', 'for soaking', '1 cup', false], [3, 'g', 'mixed_spice', '', '1 tsp', false]],
    steps: [['Soak the fruit', 'Blend the soaked fruit until it is almost smooth.', null], ['Cream and fold', 'Cream the butter and sugar, beat in the eggs one at a time, then fold in the flour, spice and fruit.', null], ['Bake low and slow', 'Bake at 150°C / 300°F for about two and a half hours. Brush with rum while warm.', null]] },
  { key: 'ramdial_coconutbake', title: 'Kezia’s Saturday Coconut Bake', creator: 'homecook', family: 'ramdial', status: 'Family', submitted: '2026-11-26T08:30:00', category: 'Bakes & roasts', tagline: 'Family recipe · Saturday breakfast', prep: 20, cook: 35, servings: 8, calories: 260,
    occasions: ['sunday'], allergens: ['gluten', 'milk'],
    description: 'The bake the Ramdial house wakes up to on a Saturday, best with buljol on the side.', dietary: 'Contains wheat and milk.', note: 'Grate the coconut fresh if you can. The bake is softer for it.', storage: 'Best eaten the same day.',
    ings: [[500, 'g', 'flour', '', '4 cups', true], [100, 'g', 'coconut', 'freshly grated', '1 cup', true], [55, 'g', 'butter', 'cold', '¼ cup', false], [10, 'g', 'baking_powder', '', '2 tsp', false]],
    steps: [['Rub in', 'Rub the butter into the flour and baking powder, then stir in the coconut.', null], ['Knead and rest', 'Add water a little at a time to make a soft dough. Rest for 15 minutes.', null], ['Bake', 'Press into a round and bake at 190°C / 375°F until golden underneath.', null]] },
  { key: 'ali_sawine', title: 'Ali Family Sawine', creator: 'cook12', family: 'ali', status: 'Family', submitted: '2026-11-26T15:00:00', category: 'Drinks & sweets', tagline: 'Family recipe · Eid', prep: 10, cook: 25, servings: 10, calories: 300,
    occasions: ['eid'], allergens: ['gluten', 'milk'],
    description: 'Vermicelli simmered in spiced milk, the way the Ali family serves it at Eid.', dietary: 'Contains wheat and milk.', note: 'Toast the vermicelli in ghee until it smells nutty.', storage: 'Refrigerate and eat within 2 days.',
    ings: [[200, 'g', 'macaroni', 'fine vermicelli', '1 pack', true], [410, 'ml', 'evaporated_milk', '', '1 tin', true], [395, 'g', 'condensed_milk', '', '1 tin', false], [3, 'g', 'cardamom', 'crushed', '1 tsp', false]],
    steps: [['Toast', 'Toast the vermicelli in a little ghee until golden.', null], ['Simmer', 'Add the milks and cardamom. Simmer gently until thick.', null]] }
);
