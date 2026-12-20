# GT+ Unblocker — Göttinger Tageblatt

A small userscript that shows the full text of paid [Göttinger Tageblatt](https://www.goettinger-tageblatt.de/) (GT+) articles in your browser.

GT embeds the full article as JSON in the page (`#fusion-metadata` / `Fusion.globalContent`) but hides it behind a soft paywall. This script reads that local JSON, renders the article into the page, and optionally applies a dark theme. Nothing is sent to a third-party server and no archive/captcha service is involved.

> **Note:** This script is tested only against `goettinger-tageblatt.de`, not the other Madsack newspapers. GT can change its page structure at any time; if that happens the script may stop working until it is updated.

## Features

- Shows the complete article text, including paragraphs, headings, quotes, lists and images.
- Uses the JSON already present in the page — no external requests except the article's own images.
- Lightweight, dependency-free userscript: no jQuery, no `GM.addStyle` API, no `@require`.
- Optional dark mode on by default (`var DARK = true;`).
- Small status/error badge for diagnostics (`var DEBUG = true;`).
- Works with Violentmonkey, Tampermonkey and compatible userscript managers.

## Repository layout

| File | Purpose |
| --- | --- |
| `gt-unblocker.user.js` | The userscript. This is the file you install. |
| `README.md` | These instructions. |
| `LICENSE` | MIT license and attribution. |

## Quick install

1. Install a userscript manager such as **Violentmonkey** (see below).
2. Open the Violentmonkey dashboard → **+** (New script).
3. Delete the template, paste the entire contents of [`gt-unblocker.user.js`](gt-unblocker.user.js), and save.
4. Open a GT+ article URL (on `https://www.goettinger-tageblatt.de/…`) and reload it.
5. After a moment, the full article should appear and a small dark badge at the bottom left should show `GT+ entsperrt (N Absätze)` for about four seconds.

If the repository is public, you can also install by opening the raw file URL in a browser with Violentmonkey installed:

```
https://raw.githubusercontent.com/JanWaldhorn/greasyfork_gt/main/gt-unblocker.user.js
```

> The repository is currently private. Either make it public for easy raw-file installation, or share `gt-unblocker.user.js` with friends so they can paste it into Violentmonkey.

## For friends: detailed install instructions

### 1. Which browser?

Use **Firefox for Android** (or **IronFox**, the hardened Firefox fork) or Firefox on a computer.

- Firefox supports browser extensions, including userscript managers.
- Chrome for Android does **not** support extensions in the stable version, so Violentmonkey cannot be installed there.
- On **IronFox**, allow add-on installation first: **Settings → IronFox → IronFox settings → Security → Allow installation of add-ons**.
- On GrapheneOS, if an extension fails to load, check that **Settings → Apps → IronFox → Advanced → Dynamic code loading via memory** (or the equivalent "allow dynamic code loading" option) is allowed for IronFox.

### 2. Why Violentmonkey?

Violentmonkey is a free, open-source userscript manager available for Firefox on addons.mozilla.org. It runs the script locally in the browser and shows whether the script matched the current page.

- Install **Violentmonkey** from addons.mozilla.org (Firefox Android and desktop).
- Tampermonkey or Greasemonkey can also run userscripts, but these instructions assume Violentmonkey.
- Make sure the userscript manager is allowed in private tabs if you read GT articles in private browsing.

### 3. Add the script

If the repository is private, the friend needs access to the repo (or you send them the `gt-unblocker.user.js` file directly):

1. Open the file `gt-unblocker.user.js` and copy its full contents.
2. Open the Violentmonkey dashboard → **+** → **New script**.
3. Replace the template with the copied code and save.
4. Check that the script is **enabled** and that its `@match` line is `https://www.goettinger-tageblatt.de/*`.

If the repository is public, simply open the raw `gt-unblocker.user.js` URL with Violentmonkey installed; it should offer to install the script. Alternatively, you can add these lines to the script metadata once the repo is public:

```javascript
// @downloadURL https://raw.githubusercontent.com/JanWaldhorn/greasyfork_gt/main/gt-unblocker.user.js
// @updateURL   https://raw.githubusercontent.com/JanWaldhorn/greasyfork_gt/main/gt-unblocker.user.js
```

### 4. Use it

1. Open a paid GT article, e.g. a link starting with `https://www.goettinger-tageblatt.de/…` and ending in `.html`.
2. Reload the page once after installing the script.
3. Wait a moment: the full text should replace the teaser, and the badge `GT+ entsperrt (N Absätze)` should appear at the bottom left.
4. Dark mode is on by default. To switch to the normal light GT page, edit the script and change `var DARK = true;` to `var DARK = false;`, then save and reload.
5. Once everything works, you can set `var DEBUG = false;` to disable the status badge.

### 5. Troubleshooting

- **No badge at all after a few seconds:** Violentmonkey is not running the script on the page. Check that the script is enabled, the URL starts with `https://www.goettinger-tageblatt.de/`, and Violentmonkey has permission to run on that site. In private tabs, allow the extension in private browsing.
- **Badge shows `GT-Fehler: …` or another `GT: …` message:** copy the exact message when reporting a problem. It tells us which step failed (page structure changed, JSON missing, etc.).
- **GT refuses to load the page ("Please enable JS and disable any ad blocker"):** GT's bot protection (DataDome) can block requests when an ad blocker interferes. Try disabling uBlock Origin for `goettinger-tageblatt.de` or allowing the site.
- **Cookie banner appears:** That is normal; the script does not depend on it. You can still dismiss it.
- **Firefox Reader View only shows the first few lines:** Reader View re-parses the original page and does not see the article injected by the userscript. Read GT articles in the normal page view (with the dark mode provided by the script) instead.
- **Script stopped working after a GT redesign:** GT changed its markup or JSON layout. Check the badge/error message and update the script accordingly.

## Privacy and legal notes

- The script runs entirely in your browser. It sends no article data anywhere and does not use archive sites or captcha-solving services.
- It only reads the page's own embedded article JSON and the article's own images.
- Use it for personal reading only. Redistributing paywalled articles or bypassing paywalls may violate GT's terms of service; check the rules that apply to you.
- If you do not want to rely on the script, GT+ subscriptions or library access are the official alternatives.

## Credits and license

This userscript is a standalone rewrite inspired by and based on **“Paywall Unblocker v2 updated”** by [hazuser](https://greasyfork.org/en/scripts/482316-paywall-unblocker-v2-updated) (MIT license). It removes that script's jQuery and `GM.addStyle` dependencies and adds fixes for the current GT page structure, dark mode and diagnostics.

Released under the MIT license. See [`LICENSE`](LICENSE).
