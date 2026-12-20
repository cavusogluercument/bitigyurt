# Verification

- Unit tests: 8 passed (`npm test`).
- Browser: dashboard and all 9 work tabs, notebook library, settings, and source/new notebook forms rendered.
- Verified a demo query produces source-tagged passages.
- Created new notebook and pasted source, flipped flashcard, wrote note and reloaded browser; note persisted.
- Captured 13 actual browser screenshots under `dist/screenshots/`; displayed via `dist/gallery.html`.
- Browser speech depends upon availability of native platform TTS. Audio sound was not verified.
- Full mobile viewport and every backup/export edge case were not verified.

- v0.1.1 rebrand: all 13 screenshots recaptured; existing storage key preserved, 8 tests pass.
