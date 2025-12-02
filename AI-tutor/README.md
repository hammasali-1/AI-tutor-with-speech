# AI Tutor with Speech

- A Next.js 16 + React 19 app that provides an English tutor with chat, speech synthesis (Text‑to‑Speech), and basic user management. Data is stored locally in JSON files under `data/` for easy development.

## Features
- Chat with an English tutor backed by Groq API
- Speech synthesis via Groq TTS (returns `audio/wav`)
- Simple auth: signup, login, profile, admin sections
- Local JSON storage: `data/users.json`, `data/chats.json`
- Tailwind CSS v4 UI with shadcn‑style components

## Tech Stack
- Next.js 16 (App Router) and React 19
- TypeScript 5
- Tailwind CSS v4
- Groq SDK / HTTP APIs

## Prerequisites
- Node.js `>=18.18` (Node 20+ recommended; Node 22 works)
- npm `>=10`
- A Groq API key

## Quick Start (Dev)
- Clone or open the project
- In the project root, create `.env.local` with at least:
  ```
  GROQ_API_KEY=your_groq_api_key_here
  # Optional (defaults shown):
  ENCRYPTION_KEY=ai-tutor-secret-2024
  GROQ_CHAT_MODEL=openai/gpt-oss-20b
  GROQ_TTS_MODEL=playai-tts
  GROQ_TTS_VOICE=Fritz-PlayAI
  GROQ_TRANSCRIBE_MODEL=whisper-large-v3-turbo
  ```
- Install dependencies: `npm install`
- Start dev server: `npm run dev`
- Open `http://localhost:3000`

## Production
- Build: `npm run build`
- Start: `npm start`

## Scripts
- `npm run dev` — start Next dev server
- `npm run build` — build production assets
- `npm start` — run production server
- `npm run lint` — lint with ESLint
- `npm run typecheck` — TypeScript type check

## Accounts & Data
- On first run, an admin user is seeded into `data/users.json`:
  - Email: `admin132@gmail.com`
  - Password: `Admin132@#$` (hashed with `ENCRYPTION_KEY` on the server)
- You can sign up new users via the UI. Passwords are hashed server‑side using SHA‑256 with the `ENCRYPTION_KEY` salt.
- Chat history persists to `data/chats.json`.
- If you change `ENCRYPTION_KEY`, existing hashed passwords will not match. Update user passwords or delete `data/users.json` to reseed.

## API Endpoints
- `POST /api/generate` — chat completion via Groq (`GROQ_API_KEY` required)
- `POST /api/synthesize` — returns base64 `audio/wav` from text via Groq TTS
- `GET/POST/PUT/DELETE /api/users` — user management (stores to `data/users.json`)
- `GET/POST/PUT/DELETE /api/chats` — chat storage (stores to `data/chats.json`)
- `POST /api/auth/login` — server‑side password verification

## Troubleshooting
- Missing `GROQ_API_KEY` will throw at runtime from `lib/env.ts`.
- Ensure the `data/` folder is writable; files are created automatically.
- If TTS returns rate‑limit errors, the UI will show audio unavailable.
- Node 20+ is recommended for best compatibility with Next.js 16.

## Notes
- Environment files like `.env.local` are ignored by Git (`.gitignore`).
- This project uses the Next.js App Router under `app/`.
