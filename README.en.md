# BitigYurt — v0.2.1

An original Turkish-language, local-first study and research workspace. The name joins *bitig* (writing/book/document in Old Turkic) and *yurt* (homeland or home).

![Dashboard](dist/screenshots/bitigyurt-01-dashboard.jpg)

## Quick start

Requires Node.js 22.13+.

```sh
git clone https://github.com/cavusogluercument/bitigyurt.git
cd bitigyurt
npm ci
npm start
```

Open http://127.0.0.1:8000. Local study does not require an API key. Installation prepares the local PDF.js files. Run `npm test` for the 28 automated tests.

## Features

Multiple notebooks, editable and selectable sources, PDF/DOCX/PPTX and plain-text import, cited local retrieval, passage-based summaries, flashcards, fill-in-the-blank quizzes, persistent spaced repetition and quiz performance, source hierarchy mind maps, browser speech synthesis, notes, JSON backup, responsive light/dark themes.

## Security update

PDF.js is pinned to 6.5.438, addressing [GHSA-hq66-cqwq-w95j](https://github.com/advisories/GHSA-hq66-cqwq-w95j). A restrictive content security policy and removal of stale generated assets add defense in depth. Back up any untracked package-lock.json before pulling and use npm ci. Existing .env.local and browser storage are unchanged.

## Optional OpenAI integration

Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY` locally; never commit or share the key. Default model: `gpt-5.4-mini`. A restricted key with write access to Responses is sufficient. API usage is billed separately from ChatGPT. Restart the local server, check connection status in Settings, and explicitly consent to sending source excerpts and the question before enabling AI chat or summaries. The static hosted site does not provide this backend. The connection indicator confirms configuration, not key validity. The real service was not called during QA; the adapter was tested with mocked responses.

## Limitations

Text-layer PDF files and Office XML text are supported; no OCR, legacy Office formats or password-protected documents. File and page limits apply. No automatic web fetching, transcription, generated podcasts or cloud sync. Local storage is not an encrypted vault. Do not upload sensitive personal or patient data. Native TTS availability varies. Local mode is deterministic, not generative AI. AI responses require verification.

See the [Turkish README](README.md) for all 18 actual module screenshots and the roadmap, and [QA](docs/QA.md) for verification.
