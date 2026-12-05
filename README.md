# Nutri-Lens
 
**Scan Before You Eat. Understand Before You Buy.**
 
Nutri-Lens is a Bangla-first food label explainer for packaged food in Bangladesh. It turns nutrition facts, ingredients and declared allergens into plain Bangla and English, and lets people compare products side by side.
 
- **Team:** ByteStrom
- **Competition:** Aethermind 2026, Round 1 (organised by BRAC University Computer Club)
- **Category:** 2.3 Daily Goods (FMCG) and Retail
- **SDG:** 12, Responsible Consumption and Production, **Target 12.8** (people have the relevant information and awareness to make responsible choices). Secondary, indirect link: SDG 3, Target 3.4.
- **Live prototype:** (https://nutri-lens1-gamma.vercel.app/)
- **Pitch video:** (https://youtu.be/uv9knFAy9yo)
 
> **Honest status: this is a frontend-only Round 1 prototype.** All 13 product records are invented demo data. Reading a label photo is **simulated** (it returns a sample record that the user can edit, and the app says so on screen). There is no real OCR, no product verification, no backend, no database and no AI/ML model. Nothing here is medical advice. Details: [SIMULATED.md](./SIMULATED.md).
 
## 1. Project overview
 
**Problem.** Packaged food is eaten widely in Bangladesh, but studies of Bangladeshi consumers (Islam et al., *Food Science & Nutrition*, 2024; Choudhury et al., *Nutrients*, 2024) report limited understanding of nutrition labels, unfamiliar technical terms and low trust in label information.
 
**Solution.** A browser app that explains what a label says, in simple language, without hidden scores.
 
**Who it is for.** Urban young adults first (starting with university campuses), then parents and family shoppers, people watching sugar or sodium, and people avoiding declared allergens.
 
### What works today (runs in the browser)
 
| Feature | Notes |
| --- | --- |
| Nutrition facts per serving and per 100 g | Bangla and English labels. A missing value shows "Not declared", never zero |
| Rule-based insights | Declared values compared with published reference levels (UK FSA front-of-pack bands). The rule is shown, no hidden score |
| Ingredient decoder | 41 hand-written Bangla/English entries, including INS additive numbers |
| Declared-allergen matching | Word lists for 9 allergen groups. "May contain" kept separate. The app never says a product is safe |
| Product comparison | Only values both products declare. Shows both serving sizes. No "winner" |
| Barcode entry | Digit and GTIN check-digit validation |
| Camera barcode scan | Uses the browser BarcodeDetector API. Works only in supported browsers, otherwise manual entry |
| Label photo upload | Type and size check, client-side compression |
| Saved items, preferences, basket, PDF comparison report | Stored in the browser; PDF built in the browser |
 
### Simulated or not built (not claimed as working)
 
| Item | Status |
| --- | --- |
| Reading text from a label photo (OCR) | **Simulated.** Returns a sample record, labelled as such |
| Product records | **Fictional** (invented brands, test barcodes, invented prices) |
| Product verification, accounts, cloud sync, database | Not built |
| AI/ML, Bangla OCR, label parser | **Proposed for the building phase only** |
 
## 2. Tech stack
 
| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router), React 18 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3, PostCSS, Autoprefixer |
| Icons | lucide-react |
| Fonts | Bricolage Grotesque and Hind Siliguri (Google Fonts via `next/font`) |
| Logic | Client-side rule engine (`src/lib/insights.ts`), allergen matcher, glossary, barcode helpers |
| Storage | Browser `localStorage` only |
| Browser APIs | BarcodeDetector (camera scan), Canvas (image compression, PDF pages), File API |
| Tooling | ESLint, `tsc` type-check |
 
No server code, no database, no API routes, no environment variables.
 
## 3. Prototype instructions
 
Requires Node.js 18.17 or newer.
 
```bash
npm install
npm run dev        # http://localhost:3000
```
 
Other commands: `npm run build`, `npm start`, `npm run lint`, `npm run typecheck`.
 
`next/font` downloads Google Fonts at build time, so build on a machine (or on Vercel) that can reach fonts.googleapis.com. Deployment steps: [DEPLOY.md](./DEPLOY.md).
 
### Suggested demo path (about 2 minutes)
 
1. `/scan`: enter the demo barcode `2990000010018` and select **Look up**. Try **Run demo analysis** to see the labelled simulation.
2. `/preferences`: tick **Milk** and **Wheat (gluten)**.
3. `/products/shorishar-masala-noodles`: view nutrition, insights, ingredient explanations and the allergen warning.
4. `/ingredients`: search "MSG" or "INS 621".
5. `/compare?a=kashful-glucose-biscuit&b=rupsha-choco-cream-biscuit`: compare two products.
 
Other routes: `/` · `/dashboard` · `/explore` · `/submit` · `/saved` · `/basket` · `/about`.
 
### Project structure
 
```
src/app/          Routes (App Router)
src/components/   UI and screen views
src/data/         products.ts (13 demo records), glossary.ts (41 entries)
src/lib/          insights, allergens, halal, barcode, nutrition, image, report, pdf, types
```
 
## 4. Round 1 rules compliance
 
- This repository contains **only the static frontend prototype and documentation** (rule 5.3). No backend, database schema, API integration or AI/ML code is included before 11 December 2026, 12:00 PM.
- Repository created on or after 25 November 2026. Commit history is real and unedited.
- All code is released under the [MIT License](./LICENSE) (rule 7.1).
- Any image or video made fully by AI carries a visible AI label or watermark. **None are used in this repository.** [TEAM: update if this changes]
 
## 5. AI, API and library disclosure (rule 7.2)
 
**AI tools**
 
| Tool | Used for | Where |
| --- | --- | --- |
| Claude (Anthropic) | Drafting the pitch deck, video script, market-research notes and this README | Documents only, not part of the app |

 
The running app contains **no AI/ML model and calls no AI API**. All insights come from visible rules in `src/lib/insights.ts`.
 
**External APIs and services**
 
| Service | Use |
| --- | --- |
| Google Fonts (via `next/font`) | Downloads two font files at build time |
| None other | The app makes no network requests at run time |
 
**Open-source libraries** (all unmodified)
 
| Library | License |
| --- | --- |
| Next.js, React, React DOM | MIT |
| Tailwind CSS, PostCSS, Autoprefixer | MIT |
| lucide-react | ISC |
| TypeScript | Apache-2.0 |
| ESLint, eslint-config-next | MIT |
| Bricolage Grotesque, Hind Siliguri fonts | SIL Open Font License 1.1 |
 
**Data and content**
 
- Product records: invented by the team. No real brand data is used.
- Ingredient glossary and allergen word lists: written by the team. They have **not** been reviewed by a nutrition professional or Bangla language reviewer.
- Reference levels for sugar, fat, saturated fat and salt/sodium follow the publicly published UK Food Standards Agency front-of-pack bands, as noted in `src/lib/insights.ts`. They are not Bangladeshi regulatory limits.
- Market statistics in the pitch materials are cited in the pitch deck. No survey or user data was collected.
 
## 6. Roadmap (proposed, not built)
 
Bangla and English OCR with a label parser feeding the existing review screen, a product database with barcode lookup, a reviewed ingredient knowledge base, a verification workflow, and impact analytics. Accuracy will be measured on real labels before any number is published.
 
## 7. Safety note
 
Nutri-Lens explains label information and does not give medical, dietary or allergy advice. It never states that a product is safe. Always check the physical packaging.
 
## License
 
MIT. Copyright (c) 2026 ByteStrom.
 
