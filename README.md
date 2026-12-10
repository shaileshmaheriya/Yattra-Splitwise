# Yaatra Split: install on iPhone and Android (free)

This folder is the whole app. It needs no build step and no server code.
Put the folder on any free web host, open the link on each phone, and add it to the home screen.
After the first visit it works offline.

## 1. Put it online (pick one, all free)

**Netlify Drop (quickest, no account tricks)**
1. Go to app.netlify.com/drop and sign in.
2. Drag this whole folder onto the page.
3. You get a link like https://something.netlify.app. That is your app link.

**GitHub Pages**
1. Create a free GitHub account and a new public repository.
2. Upload every file in this folder to the repository root.
3. Settings > Pages > Deploy from a branch > main > / (root) > Save.
4. After a minute your link is https://YOURNAME.github.io/REPONAME/

**Cloudflare Pages**
1. Workers and Pages > Create > Pages > Upload assets.
2. Upload this folder. You get a https://something.pages.dev link.

The link must start with https:// or phones will not offer installing.

## 2. Install on a phone

**Android (Chrome):** open the link, tap the menu (three dots), then Install app (or Add to Home screen).

**iPhone (Safari only):** open the link in Safari, tap Share, then Add to Home Screen, then Add.
Use Safari. Chrome on iPhone cannot install it the same way.

## 3. Things to know

- **Install first, then use.** On iPhone, the installed app keeps its own storage, separate from the Safari tab. Do not enter trip data in Safari and then expect it in the home screen app.
- **Data stays on that phone.** Use Trip & backup > Copy code to move a trip to another phone (Restore on the other side). Live sharing between friends needs the shared-trips backend, which is the next step.
- **Updating the app:** upload the new files over the old ones. In sw.js change VERSION (for example yaatra-split-v2) so phones pick up the update. Phones fetch updates the next time they open the app with internet.
- **PDF download** works in the installed app. On iPhone it opens in the share sheet or a preview, from where you can Save to Files.

## 4. Files

- index.html: the app
- manifest.webmanifest: name, colours and icons for installing
- sw.js: offline support
- jspdf.umd.min.js: PDF maker, bundled so PDFs work offline
- icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png: app icons

## 5. Later: real store apps (optional)

The same files can be wrapped with Capacitor (free tool) into an Android app (APK/AAB) and an iOS app.
Android: sideloading the APK is free; the Play Store has a one-time fee.
iOS: needs a Mac with Xcode, and the App Store needs a paid Apple developer account.
For a friends' trip group, the home screen install above is usually enough.


---

# Part B: Share trips with friends (free, one-time setup, about 10 minutes)

Until you do this, the app works on one phone only. After it, you and your friends can all open the same trip, add expenses, and see who added what. Nobody can see a trip until the trip admin approves them.

It uses Firebase (Google), free "Spark" plan, no card needed. Limits are far above what a group of friends will use.

1. Go to https://console.firebase.google.com and sign in with a Google account. Click **Create a project**, give it a name (for example `yaatra-split`), and turn Google Analytics off.
2. In the project, click the **</>** (Web) icon to add a web app. Give it any name. Skip "Firebase Hosting". Firebase then shows a block of settings (`apiKey`, `authDomain`, `projectId`, `appId`). Keep this page open.
3. Left menu, **Build > Authentication > Get started > Email/Password**: switch **Enable** on, then Save.
4. Left menu, **Build > Firestore Database > Create database**. Choose **Start in production mode**. For location pick **asia-south1 (Mumbai)**. Click Enable.
5. In Firestore, open the **Rules** tab. Delete everything there, paste the full contents of `firestore.rules` from this folder, and click **Publish**. (This is what keeps trips private. Do not skip it.)
6. **Authentication > Settings > Authorized domains > Add domain**: add `shaileshmaheriya.github.io` (your own site address, without https and without the path).
7. Open `firebase-config.js` in this folder and replace `window.YAATRA_FIREBASE = null;` with the block of settings from step 2, like this:
   ```
   window.YAATRA_FIREBASE = {
     apiKey: "AIza...", authDomain: "yourproject.firebaseapp.com",
     projectId: "yourproject", appId: "1:123:web:abc"
   };
   ```
   These values are not secrets. The rules in step 5 are what protect your data.
8. Upload **all files of this folder** to GitHub (replace the old ones; the new files are `cloud.js`, `firebase-config.js`, `firestore.rules`). Wait a minute for GitHub Pages to update, then open the app and reopen it once more so the new version loads.
9. Optional safety: Google Cloud console > APIs & Services > Credentials > your Browser key > Application restrictions > Websites > add `https://shaileshmaheriya.github.io/*`.

## How your group uses it
1. Everyone opens the app, goes to the **Team** tab, and creates a free account (name, email, password). The name appears next to every expense they add.
2. The person who owns the trip (the admin) opens the trip, goes to **Team**, and taps **Share this trip**. A code like `AB3D-EF4G` appears. Tap **Copy invite message** and send it to the group.
3. A friend signs in, goes to **Team > Join a friend's trip**, enters the code, and taps **Ask to join**.
4. The admin sees "Team (1)" at the top, opens it, and taps **Approve**. Only then does the trip appear on the friend's phone.
5. From then on everyone's changes show up live, with "Added by ...". It also works offline; changes upload when the phone is back online.
6. The admin can **Remove** a person at any time, make a **New code**, or **Turn code off**.

## Good to know
- Every approved member can add and edit expenses. Only the admin can approve or remove people.
- Data is protected by sign-in and the rules, but it is not end-to-end encrypted: you (the Firebase project owner) can see it in the Firebase console. Do not put anything secret in a trip.
- Shared trips cannot be deleted from the app (so nobody loses history by accident).
- If you ever see "Email sign-in is not switched on", redo step 3. If sharing says "Not allowed", redo steps 5 and 6.
