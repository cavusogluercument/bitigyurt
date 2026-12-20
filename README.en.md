# BitigYurt — v1.0.0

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

Open http://127.0.0.1:8000. Local study does not require an API key. Installation prepares the local PDF.js files. Run `npm test` for the 42 automated tests.

### Windows one-click startup

Double-click `Start-BitigYurt.cmd` in the repository folder. It switches to the correct directory, checks Node.js, installs missing core dependencies, starts the loopback server, and opens the browser after the health check passes. It never overwrites `.env.local` or downloads a model automatically.

For Windows PowerShell 5.1, use `npm.cmd` instead of `npm` to avoid changing execution policy:

```powershell
cd "$env:USERPROFILE\bitigyurt"
git pull --ff-only
npm.cmd ci
npm.cmd test
npm.cmd run doctor
.\Start-BitigYurt.cmd
```

Stop any running older server first (Ctrl+C). The doctor checks setup, local server identity and Ollama model availability without printing secrets, generating AI output or making paid API requests. Windows launcher and live GPU inference still require device-side verification.

![Release settings](dist/screenshots/bitigyurt-22-release-settings.jpg)

## Features

Multiple notebooks, editable and selectable sources, PDF/DOCX/PPTX and plain-text import, cited local retrieval, passage-based summaries, flashcards, fill-in-the-blank quizzes, persistent spaced repetition and quiz performance, source hierarchy mind maps, browser speech synthesis, notes, JSON backup, responsive light/dark themes.

## Security update

PDF.js is pinned to 6.5.438, addressing [GHSA-hq66-cqwq-w95j](https://github.com/advisories/GHSA-hq66-cqwq-w95j). A restrictive content security policy and removal of stale generated assets add defense in depth. Back up any untracked package-lock.json before pulling and use npm ci. Existing .env.local and browser storage are unchanged.

## Local Ollama (default AI provider)

Install [Ollama](https://ollama.com/download/windows) and run `ollama pull qwen3:4b` (approximately 2.5 GB). Disable Ollama cloud features using [the local-only configuration](https://docs.ollama.com/faq#how-do-i-disable-ollamas-cloud-features), and keep its API on 127.0.0.1:11434. Start BitigYurt with `npm.cmd start` on Windows or `npm start` elsewhere. In Settings, select Ollama and check status. In Research, enable AI mode and confirm that excerpts go to the local model. No OpenAI key is required for Ollama. Optional `OLLAMA_MODEL` values in .env.local: qwen3:1.7b, qwen3:4b, qwen3:8b. No automatic cloud fallback.

![Provider settings](dist/screenshots/bitigyurt-19-provider-settings.jpg)

The local adapter and HTTP routing have been tested against mock responses, not live inference. GPU compatibility and speed require testing on the user's computer.

## Optional OpenAI integration

Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY` locally; never commit or share the key. Default model: `gpt-5.4-mini`. A restricted key with write access to Responses is sufficient. API usage is billed separately from ChatGPT. Restart the local server, select OpenAI and check connection status in Settings, and explicitly consent to sending source excerpts and the question before enabling AI chat or summaries. The static hosted site does not provide this backend. The connection indicator confirms configuration, not key validity. The real service was not called during QA; the adapter was tested with mocked responses.

## Limitations

Text-layer PDF files and Office XML text are supported; no OCR, legacy Office formats or password-protected documents. File and page limits apply. No automatic web fetching, transcription, generated podcasts or cloud sync. Local storage is not an encrypted vault. Do not upload sensitive personal or patient data. Native TTS availability varies. Local source search is deterministic; Ollama is optional generative AI. AI responses require verification.

See the [Turkish README](README.md) for all 22 actual module screenshots and the roadmap, and [QA](docs/QA.md) for verification.
