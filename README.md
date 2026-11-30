# Sunday Lunch – Final Solution Prototype

Sunday Lunch is a recipe sharing web application for home cooks in Trinidad and Tobago, developed as a proposed partnership with Massy Stores. This repository holds the Final Solution Prototype for INFO 0412 Senior Seminar 2 (Nicholas Chin, 20220094).

## Open the prototype

- **Live site:** open the GitHub Pages address listed in this repository's About panel.
- **On a computer:** download the repository and open `index.html` in Chrome, Edge, Firefox or Safari. A desktop screen (1280 px wide or more) is recommended.

## Test accounts

Every account uses the password `Test@1234`.

| Role | Email | Name |
|---|---|---|
| Home cook | homecook@sl.test | Kezia Ramdial |
| Content creator | creator@sl.test | Nicholas Chin |
| Platform administrator | admin@sl.test | Priya Ramkissoon |
| Massy administrator | massy@sl.test | Marissa Gomez |

### Families, staff accounts and what changed for the Final Project

- **Family table:** home cooks and creators can start or join a family and share recipes as **Family** instead of **Public**. Family recipes skip the moderation queue, are seen only by the family and the families it connects to directly, and never appear in public search. The sample data has four families: Chin (owner: creator@sl.test, code CHIN-4821), Ramdial (owner: homecook@sl.test, code RAMD-7350), Ali and Mohammed. Chin and Ramdial are connected, Ramdial and Ali are connected, and the Mohammed family has a request waiting for the Chin family.
- **Staff accounts:** only a platform administrator can create Administrator or Massy accounts (Staff accounts page). New staff accounts start with the password `password` and must choose a new one at first sign in.
- **Look and feel:** vine trim, a photo carousel on Home, an animated sprout logo on hover, and clearer hover and focus effects on everything clickable.
- **Speed (issue I2):** Chart.js now loads only on Massy report pages, the fonts are served from the `fonts` folder, and carousel photos load only when shown.

The **Prototype only** button at the bottom left signs in as any account, sets a test date for the seasonal banner and restores the sample data. It is an evaluation aid and is not part of the product.

## How data works in this version

Data is kept in the browser of each visitor. Actions carry across roles in the same browser: a recipe submitted as the creator appears in the administrator's queue. Each new visitor starts with the same sample data. Supabase (database, sign in and row level security) and a host such as Vercel are the next step toward full implementation, so that families and accounts are shared across devices.

## Folders

| Path | Contents |
|---|---|
| `index.html` | Loads the fonts, styles, Chart.js and the scripts |
| `css/styles.css` | Colours, fonts and layouts; a marked section is reserved for the phone layout |
| `js/rules.js` | Business rules: localization, match score, conversion, seasonal trigger, validation, flags, status workflow, badge eligibility, report totals |
| `js/data.js` | Sample data: ingredients and spellings, users, occasions, conversions, recipes |
| `js/store.js` | Builds and saves the data and carries out every action that changes it |
| `js/ui.js`, `js/views-*.js`, `js/app.js` | Screens, router, role access and charts |
| `img/` | Recipe photographs from the Figma design |
| `tests/` | Automated test script, rule tests, recorded results and the evidence screenshots for Section B6 of the report |

Placeholder recipes are adapted from the Naparima Girls' High School Cookbook. Only the dish and its ingredients were used; descriptions and method steps are written in original wording.
