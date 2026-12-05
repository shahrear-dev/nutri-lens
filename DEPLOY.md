# Deploying Nutri-Lens to Vercel

Nutri-Lens is a standard Next.js app with no environment variables, so deployment needs no configuration.

## Option A: GitHub and the Vercel dashboard (recommended)

1. Create a new GitHub repository and push the project:

   ```bash
   git init
   git add .
   git commit -m "Nutri-Lens prototype"
   git branch -M main
   git remote add origin https://github.com/<your-username>/nutri-lens.git
   git push -u origin main
   ```

2. Go to https://vercel.com/new and sign in with GitHub.
3. Import the `nutri-lens` repository.
4. Leave the defaults: Framework Preset **Next.js**, build command `next build`, output set by the framework.
5. Select **Deploy**.
6. When it finishes, Vercel shows your public URL, for example `https://nutri-lens.vercel.app`. Share that link with judges.

Every push to `main` redeploys automatically.

## Option B: Vercel CLI

```bash
npm install -g vercel
vercel login
vercel          # preview deployment
vercel --prod   # production deployment, prints the public URL
```

Accept the defaults when asked. The CLI prints the URL at the end.

## After deploying

- Open the public URL on a phone and a laptop.
- Visit `/scan`, `/explore`, `/compare` and a product page directly, to confirm deep links work.
- Camera barcode scanning needs HTTPS and a browser that supports the BarcodeDetector API (Chrome on Android, for example). Vercel provides HTTPS. On browsers without support, the app shows manual barcode entry instead.
- Product data is demo data, and saved items live in each visitor's own browser, so judges will not see each other's saves.

## Troubleshooting

- **Build fails fetching fonts:** `next/font` downloads Google Fonts at build time. Vercel allows this. If your own network blocks fonts.googleapis.com, build on Vercel instead.
- **Node version errors:** use Node 18.17 or newer. In Vercel, set it under Project Settings, then General, then Node.js Version.
- **A page shows stale data:** hard refresh. Saved data is per browser, so use a private window for a clean first-run view.
