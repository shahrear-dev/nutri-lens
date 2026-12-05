# Pre-submission checklist

Run through this on the deployed URL, on both a phone and a laptop.

## Build
- [ ] `npm install` completes without errors
- [ ] `npm run lint` reports no warnings or errors
- [ ] `npm run typecheck` passes
- [ ] `npm run build` succeeds
- [ ] The Vercel deployment is live and the public URL opens

## Navigation
- [ ] Every header link works on desktop
- [ ] The mobile menu opens, closes with the close button and with Escape, and every link works
- [ ] Footer links all work, including How it works and Mission and impact
- [ ] "Scan a Product" and "Explore Products" on the landing page work
- [ ] A made-up product URL shows the friendly not-found page

## Core flows
- [ ] Explore: search "noodles" returns results, a nonsense search shows an empty state
- [ ] Explore: each category filter changes the list
- [ ] A product page opens from a card and shows nutrition, ingredients, source and last updated
- [ ] A missing nutrient reads "Not declared", never 0
- [ ] Save a product, reload, and it is still saved. Remove it and it disappears
- [ ] Compare two products: serving sizes shown, only shared values compared, no unexplained winner
- [ ] Preferences: turning a focus area on changes which facts are highlighted
- [ ] Scan: upload an image and see the preview. A non-image file is rejected with a clear message
- [ ] Scan: "Run demo analysis" shows the loading steps, then the review form
- [ ] Scan: confirm and save opens the product marked Pending verification
- [ ] Scan: a barcode with a wrong length or check digit shows a specific error
- [ ] Submit: empty form shows errors, a valid form saves and appears in Explore as Pending verification

## Honesty and safety
- [ ] Demo and simulated labels are visible on the scan, product and catalogue screens
- [ ] The not-medical-advice disclaimer appears on product pages
- [ ] No product is called safe, unsafe or allergy-free anywhere
- [ ] No invented impact numbers appear

## Quality
- [ ] Browser console has no errors on any page
- [ ] No horizontal scrolling at 390 px width on any page
- [ ] Tab key reaches every control with a visible focus ring
- [ ] Text is readable and Bangla renders correctly

## Presentation
- [ ] Public URL saved and tested from a phone on mobile data
- [ ] Demo path rehearsed: landing, Scan, demo analysis, product, compare, saved
- [ ] Be ready to say plainly which features are simulated (see SIMULATED.md)
