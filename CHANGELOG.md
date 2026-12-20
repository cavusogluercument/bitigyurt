# Changelog

## 0.2.1 — Security hotfix
- Upgraded PDF.js to 6.5.438 to address GHSA-hq66-cqwq-w95j / CVE-2026-16633.
- Added a lockfile, restricted script policy on the static application and local server, and cleaned stale generated PDF.js assets.
- Preserved existing notebooks and local API configuration.

## 0.2.0 — Document Studio and Study Tracking
- Added local PDF, DOCX and PPTX text import with limits and PDF.js.
- Added optional, consent-based OpenAI Responses integration through a loopback Node.js server; API key stays server-side.
- Added sourced AI chat, summary and oral exam mode; live API test awaits user configuration.
- Added persistent spaced repetition, card ratings and quiz performance.
- Updated bilingual setup docs, gallery and 18 real browser screenshots.
- Expanded automated coverage to 25 tests.

## 0.1.1 — BitigYurt
- Introduced a Turkish-culture inspired brand and logo.
- Added bilingual documentation, updated visuals and GitHub project structure.
- Retained the original local storage key for data compatibility.
- Preserved deterministic source and study engine.

## 0.1.0 — Nuvorynth
- Initial responsive, local-first notebook workspace.
- Source selection and editing, cited extractive retrieval, summaries, flashcards, quizzes, mind maps, speech, notes and backup.
