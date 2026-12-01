# Plaud Recording Downloader

An open-source Chrome extension that helps you scan your Plaud dashboard, queue multiple recordings, and download the audio in the background with one click.

![GitHub License](https://img.shields.io/github/license/iiatlas/plaud-recording-downloader) ![GitHub Release](https://img.shields.io/github/v/release/iiatlas/plaud-recording-downloader) ![Chrome Web Store Version](https://img.shields.io/chrome-web-store/v/bfffbhoeicjedhiiapglbajpgdcbcoik) ![Chrome Web Store Users](https://img.shields.io/chrome-web-store/users/bfffbhoeicjedhiiapglbajpgdcbcoik)

## Why you might want it

- Scan Plaud recordings and queue everything or pick individual items
- See live progress in the popup and on the toolbar badge while downloads run
- Automatically generate safe filenames and subfolders inside your Downloads directory
- Optionally embed Plaud timestamps (start/end time, timezone offset, duration) directly into MP3 metadata
- Optional post-download cleanup: move recordings into a Plaud folder or send them to trash
- Stop an in-progress batch instantly if you change your mind

![Plaud Recording Downloader popup showing scan results and settings](screenshots/primary.png)

![Toolbar badge and popup progress while downloads run in the background](screenshots/secondary.png)

## Install

- **Chrome Web Store**: [Plaud Recording Downloader](https://chromewebstore.google.com/detail/plaud-recording-downloade/bfffbhoeicjedhiiapglbajpgdcbcoik)
- **Manual ZIP**: Download the latest release from the [Releases](https://github.com/iiAtlas/plaud-recording-downloader/releases) page and load it via `chrome://extensions` → Developer mode → **Load unpacked** (select the extracted `extension/` folder).
- **Build**: Clone the repo, run `npm ci` and `npm run build`, and load the `extension/` directory unpacked in Chrome.

## Using the popup

1. Click **Scan** to collect recordings. On Plaud 4.0 this lists the full recording library. Older dashboards scan the current view.
2. Adjust settings (optional folder, post-download action) in the lower section.
3. Use **Download all** (or the per-item buttons) to queue audio. The button switches to **Stop** while a background job is active.
4. Keep the Plaud tab open; downloads continue even if you close the popup.
5. Watch progress in the popup and toolbar badge. You can cancel at any time with **Stop**.
6. Enable **Include metadata tags** when you want each MP3 to include Plaud timing info (start/end time, timezone offset, duration).

## FAQ

**Do I need to refresh Plaud after installing?**  
Yes. The content script loads when Plaud first opens. If you add the extension while Plaud is already open, refresh the tab before scanning.

**Where do files save?**  
By default, Chrome uses your regular Downloads folder. Set a subfolder in the popup (e.g., `plaud-audio`) if you want the files grouped.

**What audio format do downloads use?**

**Convert Opus to MP3 before download** is enabled by default. Conversion runs locally in Chrome. Turn it off to keep the original Opus audio. If conversion fails, the extension downloads the original Opus file. Other formats keep their original encoding, and optional Plaud metadata tags can be added to MP3 files, including converted files.

The extension identifies the original format from the audio header, response type, download URL, or recording format. If it cannot identify the format, it uses `.bin`.

MP3 conversion uses [Mediabunny and its MP3 encoder](https://github.com/Vanilagy/mediabunny/tree/v1.66.5/packages/mp3-encoder), which bundles [LAME 3.100 source](https://sourceforge.net/projects/lame/files/lame/3.100/). License files are included under `extension/vendor/` in the source build and `vendor/` in the packaged extension.

**Does this extension send my recordings anywhere else?**  
No. All processing happens locally. The extension only speaks to Plaud on your behalf. See the [privacy policy](PRIVACY.md) for details.

**Can I stop a running batch?**  
Yes. While downloads are running, **Download all** turns into a red **Stop** button. Click it to cancel the queue and remaining browser downloads.

**Why does the popup sometimes ask me to open Plaud?**  
Open [Plaud Web](https://web.plaud.ai/) in the active tab and sign in before scanning. The older `app.plaud.ai` dashboard is also supported.

**Where do I find the Plaud folder (tag) ID?**  
On Plaud 4.0, find the destination folder’s `node_id` in the `folders/children` response in Chrome’s Network panel. On older dashboards, copy the folder’s `tagId` from the URL or from a `tagInfo` request. Paste the ID into **Destination folder ID**.

## Resources

- [Getting involved (CONTRIBUTING.md)](CONTRIBUTING.md)
- [Privacy policy (PRIVACY.md)](PRIVACY.md)
- [Changelog (CHANGELOG.md)](CHANGELOG.md)
- [Metadata tag reference (METATAGS.md)](METATAGS.md)
- [MIT License (LICENSE.md)](LICENSE.md)
- [Issue tracker](https://github.com/atlas/plaud-recording-downloader/issues)

Plaud Recording Downloader is free and open source. Contributions are welcome!
