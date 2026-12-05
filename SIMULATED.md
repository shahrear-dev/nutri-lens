# Simulated features and what a real launch needs

Nutri-Lens is a frontend prototype. This list is the honest account of what is real and what is a demonstration.

## Real in the prototype

- Search, category filters and sorting over the demo catalogue
- Rule-based insights, ingredient explanations, and missing-versus-zero handling
- Two-product comparison using only values both products declare
- Save and remove, recently viewed, and focus areas, persisted in `localStorage`
- Label image upload, client-side compression and preview
- Manual barcode entry with length and check-digit validation
- Camera barcode scanning where the browser supports the BarcodeDetector API
- Form validation on submissions and on the scan review form
- Sugar-to-teaspoon and whole-package calculations
- Ingredient dictionary search and panels
- Similar-product table and sorting
- Shopping basket and lists (`localStorage`)
- PDF comparison report, generated in the browser
- Allergen avoid list matched against ingredients, allergen statements and "May contain" statements

## Simulated

| Feature | What the prototype does | What a real version needs |
| --- | --- | --- |
| Label reading (OCR) | Waits a few seconds, then returns a sample record. No text is read from the photo. | An OCR or vision service that reads Bangla and English text, plus a parser that maps it to nutrition fields. Needs a backend or an on-device model. |
| Ingredient explanations | Looks up a small hand-written glossary. Unknown ingredients are shown as unexplained. | A reviewed ingredient knowledge base, kept up to date and checked by nutrition professionals. |
| Product records | 13 invented products (one deliberately incomplete) with fictional brands and GS1 "299" test barcodes. | A real product database with barcode lookup, sources and edit history. |
| Verification status | Demo records are marked Demo data. Submissions are marked Pending verification. | A reviewer workflow, manufacturer claims, and evidence photos. |
| Community submissions | Saved only in the submitter's browser. | A server database, moderation queue, abuse prevention and accounts. |
| Accounts and sync | None. Everything is per browser. | Authentication and a user data store. |
| Image storage | Compressed images in `localStorage`, which is small and per browser. | Object storage such as S3 or Supabase Storage. |
| Halal information | Shows what a record says. Demo entries use a drawn placeholder panel. No record is "verified". | Real packaging photos, certificate evidence from certification bodies, and a reviewer workflow. |
| Prices | Invented prices on three demo biscuits only. | A dated, sourced price feed. |
| "May contain" statements | Invented on demo records, or typed in by a submitter. | Values read from real labels and reviewed. |
| Last updated dates | Fixed dates on demo records. | Real timestamps from the database. |

## Needs a backend or API

1. OCR and label parsing
2. Product database and barcode lookup
3. Submission storage and verification workflow
4. User accounts and synced preferences
5. Image storage
6. Analytics for SDG impact reporting, if real numbers are to be claimed

## Claims the prototype deliberately does not make

- No impact numbers, user counts or accuracy rates are shown, because none exist.
- No product is called safe, unsafe, healthy or unhealthy.
- No allergen-free claim is ever made. Matching uses fixed word lists, which cannot cover every ingredient name.
- No product is certified or classified as halal or non-halal by Nutri-Lens.
