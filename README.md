# Aaram Living

Next.js Pages Router, TypeScript, Tailwind CSS, React, Firebase Admin and Firestore. Designed for Vercel's Node runtime. The public order flow is a quote request. The buyer reviews and sends it in WhatsApp. There is no card capture, automatic order confirmation or saved customer database.

## Local trial

Use Node 24 and npm. Run npm ci. Generate a key with openssl rand -hex 32 and set STORE_ADMIN_KEY in .env.local to the result. Run npm run dev and visit http://localhost:3000 and /admin. Without Firebase credentials the sample catalogue runs locally. Edits use ignored .local files and won't migrate to Firestore. Without a WhatsApp number the site previews the text. Run npm test for type checks and npm run build followed by npm start for production mode.

## Create the Firebase project once

For a new project only, open a terminal in the repository on your laptop with Node 24 and npm installed. Run this command once.

```sh
npm run firebase:setup
```

This uses the official Firebase CLI through npm. Approve Google sign-in in your default browser on that same computer. The browser returns the result to the local CLI without a pasted code. Leave the terminal open until the rules deploy. If a different Firebase account is already signed in, check the account before granting access. Credentials stay on your laptop. This does not log in the chat workspace.

If you already signed in with a globally installed Firebase CLI, use `npm run firebase:create` instead. Do not run both commands.

Save the printed project ID. The script requests a new Aaram Living project with a unique suffix, a default Firestore database in Mumbai and server-only rules. It does not enable billing or generate keys. The database region is permanent. The admin SDK uses IAM and bypasses client rules. No Firebase Web App or client API key is needed.

If creation stops after the project exists, do not run the entire script again. Enable the Firestore API if prompted, replace PROJECT_ID with the printed ID and run only the unfinished steps.

```sh
firebase firestore:databases:create "(default)" --location asia-south1 --project PROJECT_ID
firebase deploy --only firestore:rules --project PROJECT_ID
```

## Connect Firestore and Vercel

Use [.env.sample](.env.sample) as the list of Vercel settings. Keep the committed values empty. For local use, copy it to .env.local. In Vercel paste the credentials directly into sensitive environment variables for Production.

1. In the new project, open Google Cloud IAM & Admin → Service Accounts. Create a dedicated service account with Cloud Datastore User access in that project. Generate a JSON key and keep it private. Never upload it to Git, chat or the public folder.
2. Import this directory as a private Next.js project in Vercel or run npx vercel from this directory. Select Node 24 and a plan suitable for commercial use. Before promoting, configure the server environment variables below in Vercel project settings. Use separate credentials for preview environments or leave them off for read-only samples. Restrict preview access.
3. Deploy with Vercel's Next.js defaults (npm run build), or npx vercel --prod after linking. Redeploy after changing variables. Keep the public domain accessible to social preview crawlers.
4. Sign in at /admin using the admin key. A new database starts empty. Add a collection and description, then add a name, image and optional whole-rupee starting price per design. The first photo becomes the cover. Publish, then sign in again to edit or create more. Keep one editor active at a time. The latest save replaces a collection. Share the View link on Facebook or WhatsApp. Use /custom for custom campaigns.
5. Test an actual phone handoff before promoting. Confirm the recipient and check link previews on both platforms. Customers attach photos inside WhatsApp. No social account access is required. Share controls open a composer and never auto-post.

## Local Firestore test

Run `firebase emulators:start --only firestore --project demo-aaram-living` from this directory to load firestore.rules on port 8185. Set FIRESTORE_EMULATOR_HOST=127.0.0.1:8185 only on the local Next.js process without a service account. Use a fresh emulator and run npm run build, then npm start. In a second terminal run npm run test:firestore with the same STORE_ADMIN_KEY as the local server. This checks publishing, photo retrieval, page rendering and deletion. No real Firebase project is needed for this test.

## Server environment variables

- FIREBASE_SERVICE_ACCOUNT — entire service account JSON as a single JSON string of object text, starting with { and ending with }. Preserve escaped newlines inside private_key. Set as sensitive.
- STORE_ADMIN_KEY — random private secret of at least 32 characters. Use a password manager, HTTPS and Vercel rate limiting on /api/admin. Rotate by changing the variable and redeploying. Single administrator, no separate staff roles.
- WHATSAPP_NUMBER — public business number with country code, digits only, e.g. 91 followed by ten digits.
- STORE_URL — optional public HTTPS origin without a trailing slash, used for social cards and enquiry links.

Never prefix credentials with NEXT_PUBLIC_. Never commit .env files.

## Catalogue and media

The collections and catalogPhotos Firestore collections store catalogue documents and compressed WebP photos. Uploads are public via their URL and cached long term. Use approved public photos only. Unused uploads remain in Firestore after edits or deletion. Review storage periodically and delete only unreferenced documents. Keep an eye on Firestore reads and Vercel bandwidth. For a large catalogue move media to object storage. HTTPS photo URLs are supported too.

Replace public/hero.jpg, window.jpg and room.jpg with approved campaign photos. The sample photos are Unsplash references, not customer work. Source IDs at images.unsplash.com/photo- followed by the ID below.

- hero 1600210492486-724fe5c67fb0
- window 1513694203232-719a280e022f
- room 1600607687939-ce8a6c25118c
- sofa 1555041469-a586c61ea9bc
- bed 1616486338812-3dadae4b4ace
- bedroom 1616594039964-ae9021a400a0
- chair 1567538096630-e0c55bd6374c

## Optional browser checks

Use Python Playwright with Chromium at /usr/bin/chromium. In a disposable local copy with no Firebase or WhatsApp settings, export STORE_ADMIN_KEY, start the built app on port 3010 and run LOCAL_DEMO_TEST=1 python tests/smoke.py with the same key in the shell. This creates and deletes a sample collection. For WhatsApp inspection start another local server on port 3011 with WHATSAPP_NUMBER=910000000000 and run python tests/messages.py. Browser requests to wa.me are intercepted locally.
