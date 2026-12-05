# Upgrade notes

## New dependencies
None. `package.json` is unchanged.

## Run locally (Node.js 18.17+)
    npm install
    npm run typecheck
    npm run lint
    npm run build
    npm run dev        # http://localhost:3000

## Deploy to Vercel
    npm install -g vercel
    vercel login
    vercel --prod
Or push to GitHub and import the repository at https://vercel.com/new with the default settings. See DEPLOY.md.

## How this upgrade was tested
Next.js could not be installed where the changes were made, so `npm run build`, `lint` and `typecheck` have NOT been run.
The components were bundled with esbuild, with stand-ins for next/link, next/navigation and icons, and a Tailwind v4
compiler instead of the project's v3, then exercised in Chromium. Logic was covered by separate unit tests.
Run the commands above, and check the site on a real phone, before sharing it.

## Works
Sugar teaspoons; serving and package totals; ingredient dictionary; similar-product sorting; shopping basket and lists;
PDF report; allergen avoid list and warnings; halal label display; "May contain" and halal fields on the submit form;
disclaimers.

## Needs a backend or external verification
- Real product data, label reading (OCR) and barcode database
- Halal certificate verification (no record is shown as verified; the display rule for it is only unit tested)
- Reliable prices (demo prices are invented)
- Review of Bangla text, ingredient entries and allergen word lists by qualified people
- Accounts, sync, shared submissions and moderation

## Limits
- PDF pages are images (so Bangla renders correctly): text in them cannot be selected, searched or read by screen readers.
- Bangla and English are shown together; there is no language switch.
- Submissions can record a halal mark and photo, but not certificate details or prices.

## Modified files
- README.md
- SIMULATED.md
- src/components/AboutView.tsx
- src/components/AppProvider.tsx
- src/components/CompareView.tsx
- src/components/Feedback.tsx
- src/components/Footer.tsx
- src/components/Header.tsx
- src/components/IngredientList.tsx
- src/components/InsightsPanel.tsx
- src/components/PreferencesView.tsx
- src/components/ProductCard.tsx
- src/components/ProductDetail.tsx
- src/components/ProductForm.tsx
- src/data/glossary.ts
- src/data/products.ts
- src/lib/insights.ts
- src/lib/productForm.ts
- src/lib/types.ts

## New files
- CHANGES.md
- src/app/basket/page.tsx
- src/app/ingredients/page.tsx
- src/components/AllergyWarning.tsx
- src/components/BasketButton.tsx
- src/components/BasketView.tsx
- src/components/HalalPanel.tsx
- src/components/IngredientInfo.tsx
- src/components/IngredientsView.tsx
- src/components/Modal.tsx
- src/components/PackageReality.tsx
- src/components/ReportBuilder.tsx
- src/components/SimilarProducts.tsx
- src/components/SugarTeaspoons.tsx
- src/lib/allergens.ts
- src/lib/halal.ts
- src/lib/nutrition.ts
- src/lib/pdf.ts
- src/lib/report.ts
