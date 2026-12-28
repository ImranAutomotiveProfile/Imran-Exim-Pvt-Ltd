# IMRAN EXIM PVT LTD website

This is a Vite + React version of the supplied website code, with Firebase environment configuration and a separate administrator sign-in screen.

## 1. Run locally

Install Node.js 20 or newer, then:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with the Web app configuration from Firebase Console and the admin UID created below. Never commit `.env.local`.

## 2. Create Firebase

1. Open https://console.firebase.google.com/ and create a project (e.g. `imran-exim-corporate`).
2. Add a **Web app** and copy its configuration into `.env.local`.
3. In **Authentication → Sign-in method**, enable **Anonymous** and **Email/Password**.
4. In **Firestore Database**, create a database.
5. Create an admin user under **Authentication → Users → Add user**. Use a strong password and keep it private.
6. Open that user in Authentication and copy its **User UID**. Put that UID in `VITE_FIREBASE_ADMIN_UID` in `.env.local` as well as in the Firestore rules.
7. Replace `REPLACE_WITH_ADMIN_USER_UID` in `firebase/firestore.rules` with that UID.
8. Publish the rules from **Firestore → Rules** (or deploy with Firebase CLI).

The site uses these Firestore paths:
- `artifacts/imran-exim-corporate/public/data/categories`
- `artifacts/imran-exim-corporate/public/data/siteSettings/global`
- `artifacts/imran-exim-corporate/public/data/enquiries`

The admin page is `/#/admin`. It requires the Email/Password admin login. Public visitors can submit enquiries, but cannot read or modify them.

## 3. Publish

Recommended: Vercel.
1. Push this project to a private GitHub repository.
2. Import the repository at https://vercel.com/new.
3. Add all six `VITE_FIREBASE_*` environment variables in Vercel Project Settings → Environment Variables.
4. Build command: `npm run build`; output directory: `dist`.
5. Deploy. Add your custom domain in Vercel → Settings → Domains.

For Firebase Hosting instead, build with `npm run build`, then configure Hosting to serve the `dist` directory and add an SPA rewrite to `/index.html`.

## Before going public

- Replace blank phone, WhatsApp, email, address, social links, logo, and map values in the admin settings.
- Verify all company descriptions, product claims, and contact details.
- Add your production domain to Firebase Authentication → Settings → Authorized domains.
- Add spam protection / App Check and rate limiting before accepting high-volume public traffic.
- The Firestore rules intentionally require an admin UID; do not deploy the placeholder rule without replacing it.
