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
4. After a minute your link is https://shaileshmaheriya.github.io/Yattra-Splitwise/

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
