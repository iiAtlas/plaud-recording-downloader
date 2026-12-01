# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.6.0] - 2026-12-01

- Convert Opus recordings to MP3 locally before download by default. Turn off **Convert Opus to MP3 before download** in the popup to keep the original audio.
- Save the original Opus file if conversion fails. Converted MP3s support optional Plaud metadata tags, and **Stop** cancels in-progress conversion.

## [1.5.0] - 2026-11-09

- Restore recording scans, audio downloads, and post-download move and trash for accounts migrated to Plaud Web 4.0. The new scan lists the full recording library.

## [1.4.4] - 2026-10-13

- Preserve the supplied audio format instead of naming every recording `.mp3`; inspect a bounded audio prefix and use known format information as a fallback.
- Only embed ID3 metadata in verified MP3 audio, leaving M4A, Opus, and other formats unchanged.

## [1.4.3] - 2026-06-08

- Prefer Plaud's active workspace token when requesting recording download URLs.
- Retry once with a refreshed token when Plaud returns a successful temp-url response without a usable download URL.
- Recognize encoded and protocol-relative signed download URLs in Plaud temp-url responses.

## [1.4.2] - 2026-06-01

- Made Plaud temporary download URL extraction more tolerant of regional API response shapes, including signed S3 URLs returned directly as `data`.
- Added safer debug output when Plaud returns a successful response without a recognized download URL.

## [1.4.1] - 2026-03-31

- Fixed "Include Plaud metadata" not embedding ID3 tags when downloading via the background service worker. Metadata was only fetched in the old content-script batch path but was never wired up for the background job path introduced in 1.4.0.  Thank you [/u/imorangemonkey](https://www.reddit.com/user/imorangemonkey/) for the bug report!

## [1.4.0] - 2026-03-05

- Added configurable download batch size in the popup UI to avoid large one-shot download bursts.
- Moved batch orchestration into the background service worker.
- Added resumable download checkpoints with a popup "Resume" action after interruption, cancellation, or error.
- Updated progress behavior to wait for each batch's downloads to reach terminal states before continuing.
- Updated "Resume" and "Download all" to automatically run a scan when needed instead of requiring a separate manual scan click.
- Added a contextual "Cancel bulk download" action that appears only for resumable paused batches and clears the persisted resume checkpoint.
- Refined popup action layout so cancel is presented as a secondary destructive action below the primary controls.

## [1.3.2] - 2026-02-06

- Add better (better) support for Plaud API URLs

## [1.3.1] - 2026-02-05

- Add better support for Plaud API URLs

## [1.3.0] - 2026-01-01

- Fix 401 from selecting the incorrect JWT. Thank you @skinnyandbald !

## [1.2.0] - 2025-12-24

- Added support for "web.plaud.com" in addition to "app.plaud.com"

## [1.1.0] - 2025-10-17

- Update to support the new [https://app.plaud.ai/file-list](https://app.plaud.ai/file-list) dashboard
- Added a "Include Plaud Metadata" option. This is awesome! If checked, it will bake in the recording date and other ID3v2 tags into the file. Nice! See [METATAGS.md](METATAGS.md) for more info.

## [1.0.0] - 2025-10-01

### Initial Release

- Background download queue for Plaud recordings triggered from the content script.
- Popup UI for scanning Plaud pages, configuring download behavior, and starting jobs.
- Toolbar badge updates reflecting download progress and completion.
- Optional post-download actions to move recordings into a Plaud folder or send them to trash.
- Settings synced via `chrome.storage` to remember download subfolders and post-download options.
