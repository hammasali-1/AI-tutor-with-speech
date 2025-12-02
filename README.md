# AI Tutor Pro

AI Tutor Pro is a Next.js application that provides a focused English tutoring experience with concise, point‑to‑point answers, chat history management, PDF export, profile management, and admin controls. The UI is modern, keyboard‑friendly, and theme‑consistent.

## Features
- Chat with concise, Markdown‑formatted tutor responses
- Chat sessions with titles; reuse of empty "New Conversation" session to prevent duplicates
- Export current chat to PDF via `jsPDF` with Markdown cleaned for readability
- Optional audio synthesis of tutor responses; embedded audio player per message
- Authentication with session persistence (client `sessionStorage`)
- Role‑based navigation: Admin Dashboard vs Tutor view
- Admin management: users, credits, messages, page content (About/Contact)
- Profile page with immutable username and email; password update
- Contact and About pages (content managed via Admin)
- Accessibility and theme‑consistent components via Radix UI
- Modern, themed scrollbars that appear only when needed

## Tech Stack
- Framework: `Next.js 16` (App Router)
- UI: `Tailwind CSS` (v4), Radix UI, `lucide-react`
- Markdown: `react-markdown`
- PDF: `jspdf`
- State/persistence: local JSON files via Next API routes (`/data/users.json`, `/data/chats.json`)
- Audio: Groq API (TTS/transcribe)

## Getting Started
- Prerequisites:
  - Node.js 18+ recommended
  - npm (or pnpm)

- In the project root, create `.env.local` with at least:
  ```
  GROQ_API_KEY=your_groq_api_key_here
  # Optional (defaults shown):
  ENCRYPTION_KEY=your_encryption_key_here
  GROQ_CHAT_MODEL=openai/gpt-oss-20b
  GROQ_TTS_MODEL=playai-tts
  GROQ_TTS_VOICE=Fritz-PlayAI
  GROQ_TRANSCRIBE_MODEL=whisper-large-v3-turbo
  
- Install dependencies:
  - `npm install`
- Run in development:
  - `npm run dev`
  - Open `http://localhost:3000`
- Build for production:
  - `npm run build`
- Start production server:
  - `npm run start`
  


## Scripts
- `dev`: start Next dev server
- `build`: production build
- `start`: start Next server
- `lint`: run ESLint (configure dependencies if desired)
- `typecheck`: TypeScript type checking (no emit)

## Configuration
- Environment variables (recommended):
  - `GROQ_API_KEY`: Groq API key for chat, TTS, and transcription
  - Move API keys to `.env.local` and read via `process.env` in API routes
- Data persistence:
  - Users: `data/users.json`
  - Chats: `data/chats.json`
  - Admin page content (About/Contact) stored in `localStorage` via Admin pages
- Authentication:
  - Session stored in `sessionStorage` as `currentUser`
  - Guards redirect logged‑in users from Login/Signup/Home to Tutor/Admin

## Project Structure
- `app/layout.tsx`: global layout, fonts, analytics
- `app/page.tsx`: Home with auth redirect
- `app/tutor/page.tsx`: Tutor chat UI; chat list, chat area, PDF export, audio, themed scrollbars
- `app/dashboard/page.tsx`: User dashboard; open chats, quick actions
- `app/profile/page.tsx`: Profile view/edit (email, username locked; password update)
- `app/admin/dashboard/page.tsx`: Admin panel for users, credits, messages, About/Contact management
- `app/admin/about/page.tsx`, `app/admin/contact/page.tsx`: Admin content editors
- `app/auth/login/page.tsx`, `app/auth/signup/page.tsx`: Auth pages with guards
- `app/contact/page.tsx`, `app/about/page.tsx`, `app/contact-info/page.tsx`: Public info pages
- `app/api/*`: Next API routes for users, chats, generation, synthesis, transcription
- `lib/auth.ts`: Auth utilities, session helpers
- `lib/chat-storage.ts`: Chat session/message helpers
- `components/ui/*`: UI primitives (Radix‑based) and shared components

## Key Flows
- Chat:
  - Create/open sessions, add messages, receive concise Markdown responses
  - Empty "New Conversation" session is reused when creating new chats to avoid duplicates
  - Export PDF via header action; Markdown cleaned to improve layout and avoid garbled text
- Audio:
  - TTS for responses; audio player per message; rate limit handled with a friendly message
- Auth:
  - On login, redirect Admin → `/admin/dashboard`, user → `/tutor`
  - Logged‑in users are prevented from accessing Login/Signup/Home
- Admin:
  - Manage users/credits/blocking, view support messages, edit About/Contact

## Development Notes
- ESLint
  - If you want linting: install ESLint packages (React 19 may require `--legacy-peer-deps`)
  - Example: `npm i -D eslint eslint-config-next @typescript-eslint/parser @typescript-eslint/eslint-plugin --legacy-peer-deps`
- TypeScript
  - Run `npm run typecheck` to validate types; local module declarations are included for `crypto-js`
- Scrollbars
  - The class `.scrollbar-modern` in `app/globals.css` styles scrollbars to match the dark theme and only shows when content overflows
- PDF Export
  - Uses `jsPDF` directly and cleans Markdown to avoid CSS canvas color parsing issues
- Token Limits
  - Chat generation capped (e.g., `max_tokens: 160`) for concise output

## Security
- Do not hardcode API keys
  - Move keys to `.env.local` and reference via `process.env`
- Do not commit secrets to the repository
- Consider server‑side proxies for third‑party calls if rate limits or CORS become an issue

## Known Limitations
- Local JSON storage is for demonstration; migrate to a real database for multi‑user deployments
- Audio features rely on third‑party rate limits and availability
- Admin content (About/Contact) stored in `localStorage` rather than a backend

