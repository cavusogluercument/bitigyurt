# Verification — v0.2.0

- 25 automated tests pass: deterministic learning engine, document import guards, spaced repetition and API adapter (mock responses).
- Real browser imports: synthetic PDF (73 extracted characters), DOCX (76 characters), PPTX (74 characters). Each text appeared in the source-entry dialog and was saved to a QA notebook.
- Browser: rated a demo card "İyi"; due count decreased from 12 to 11 and reviewed count increased to 1. Submitted one correct quiz answer; 100% / 1 attempt persisted after reload.
- Local HTTP server without credentials: status unavailable, authorized-origin research request 503, cross-origin request 403, PDF.js asset 200.
- Static hosted interface without backend: AI button gives a clear connection-unavailable message; does not pretend to generate AI answers.
- Recaptured 18 real browser screenshots in `dist/screenshots/`. Document fixtures and visible test data are synthetic.
- v0.1.1 compatibility: same localStorage key. Earlier browser QA covered demo query, source creation, note persistence and cards; original 8 engine tests remain.
- Not verified: actual OpenAI call with a live key, actual audio output, every PDF/Office layout, every mobile viewport and backup edge case.
- No OCR, legacy Office formats, audio transcription, generated podcast or cloud synchronization.

## v0.2.1 security hotfix

- PDF.js 6.5.438 installed; `npm audit --audit-level=high` reported **0 vulnerabilities** at verification time.
- 28/28 tests pass, including three regression checks for the pinned dependency, script policy and importer options.
- Actual browser test (synthetic one-page PDF): extracted 50 characters and saved the PDF as a new source; existing QA notebook sources were retained. This is a normal-file regression test, not a malicious-PDF exploitation test.
- Previous screenshots remain v0.2.0 captures; UI layout is unchanged.
- Live OpenAI authentication is still not verified.

## v0.3.0 — dual AI provider
- 36 automated tests pass, including 8 new provider tests.
- Dependency audit reported 0 vulnerabilities. PDF.js security pin and CSP are unchanged.
- Real local HTTP server with a synthetic Ollama HTTP stub: status, source-grounded normalized response, no OpenAI key required, invalid provider rejection, cross-origin rejection and no automatic fallback all verified.
- Browser static UI: both connection cards, provider switching, persisted preference on reload, unchanged notebook data, explicit connection-unavailable message verified.
- Three new actual browser screenshots show the settings and provider selector; models are not presented as ready in the static web preview. Historical 18 captures preserved.
- Real Ollama inference, GPU performance and real OpenAI completion require user testing. No external model call or API charge was made.

## v1.0.0 — release verification

- 42/42 automated tests passed on Node.js 24.24.0, Linux. Six new tests cover version synchronization, node/port validation, installed assets, health identity, loopback HTTP including CSP and provider/origin guards, and sanitized network failures.
- npm audit reported zero vulnerabilities at verification time; pinned PDF.js 6.5.438 remains installed.
- Doctor reported dependency readiness and correctly identified unconfigured OpenAI and unavailable Ollama. No inference or billable request was made.
- New actual browser screenshot captures updated settings and launcher/diagnostic instructions. Historical 21 captures remain.
- Windows launcher tested only through shared Node-side logic and source inspection; Windows-specific command execution and real local Ollama/GPU inference remain unverified.
- Release scope is the local-first portfolio app. OCR, cloud sync, synthesized podcasts, live URL retrieval and advanced clinical case generation remain future work.
