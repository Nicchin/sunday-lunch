# Sunday Lunch – 2nd Solution Prototype

Sunday Lunch is a recipe sharing web application for home cooks in Trinidad and Tobago, developed as a proposed partnership with Massy Stores. This repository holds the 2nd Solution Prototype for INFO 0412 Senior Seminar 2 (Nicholas Chin, 20220094).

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

The **Prototype only** button at the bottom left signs in as any account, sets a test date for the seasonal banner and restores the sample data. It is an evaluation aid and is not part of the product.

## How data works in this version

Data is kept in the browser of each visitor. Actions carry across roles in the same browser: a recipe submitted as the creator appears in the administrator's queue. Each new visitor starts with the same sample data. Supabase (database and sign in) and Vercel (hosting) replace this in the Final Project.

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
