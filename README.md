# Best Time Out

Finds the best time for your next walk or run: https://jaimefazackerley-code.github.io/best-time-out/

It is one self-contained web page, published with GitHub Pages from the `main` branch. There is no build step.

| File | Purpose |
|---|---|
| `index.html` | The whole app |
| `sw.js` | Service worker: opens the app offline and brings in new versions |
| `manifest.webmanifest`, `icons/` | Name, colours and icons for the installed app |
| `tools/remove-service-worker.js` | Switches off `sw.js` on every device. Only for rolling back |

## Install

**Android phone (Chrome):** open the site, go to Settings, tap **Install Best Time Out**, then **Install**. If there is no prompt, use Chrome's ⋮ menu, then **Add to Home screen** or **Install app**.

**Mac or PC (Chrome):** open the site, go to Settings, click **Install Best Time Out**, then **Install**. Otherwise use ⋮, **Cast, save and share**, **Install page as app**.

**iPhone or iPad (Safari):** tap Share, then **Add to Home Screen**. The app may start without the places and settings saved in Safari.

## Publish a release

1. Edit `index.html`.
2. Put the same new number in two places: `V19.1` in the `<title>` of `index.html`, and `VERSION = '19.1'` in `sw.js`. Use the form `19.1`, always going up.
3. Add a few lines to `CHANGELOG.md`.
4. Commit all the files together and push to `main`. Tag the commit, for example `v19.1`.
5. After a minute or two, open the site and check the version at the bottom of Settings.

Do not rename or move `sw.js`, and keep the `id` in the manifest the same. Installed apps rely on both.

### How updates reach people

- Online, the app always asks GitHub for the newest page first. The saved copy is used only when offline, or if the connection takes over five seconds.
- The number in `sw.js` names the saved copy. Changing it makes devices save the new page, delete Best Time Out's older copies and tell anyone with the app open that a new version is ready.
- If the two numbers differ, `sw.js` refuses to install. Devices keep the working version and try again later.
- If you forget to change `sw.js`, people still get the new page next time they open the app. They just see no notice.
- Forecasts, places and settings are in the browser's local storage under `best-time-out/`. The service worker never touches them.

## Go back to V18.9

1. Restore the old page: `git checkout v18.9 -- index.html`
2. Switch off offline support: `cp tools/remove-service-worker.js sw.js`
3. Commit both and push.

Each device removes the service worker and its saved page the next time it opens the site online. Places, settings and forecasts stay. An installed icon keeps working and opens V18.9. Remove it like any other app if you don't want it.

**Do not just delete `sw.js`.** Devices that already have it would keep it. Leave the removal version in place for a few months, so devices that are rarely used get it too.

To install offline support again later, publish the normal `sw.js` with a new, higher number.
