# BitigYurt

An original Turkish-language, local-first research and study workspace. The name joins *bitig* (writing/book/document in Old Turkic) and *yurt* (homeland or home).

## Quick start

```sh
git clone https://github.com/cavusogluercument/bitigyurt.git
cd bitigyurt
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. No API keys or package installation required. Use `npm test` (Node.js 20+) to verify the engine.

## Features

Multiple notebooks, editable and selectable text sources, cited extractive search, passage-based summaries, flashcards, fill-in-the-blank quizzes, source hierarchy mind maps, browser speech synthesis, notes, JSON backup, responsive light/dark themes.

## Limitations

This release runs a deterministic text-retrieval engine, not a generative AI model. PDF/PPTX extraction, URL fetching, transcription, podcast generation and cloud sync are planned, not implemented. Storage is browser localStorage, not an encrypted data vault. Export backups before clearing browser data. Browser TTS depends on native voices.

See the [Turkish README](README.md) for module screenshots and roadmap.
