# MediCare AI

Doctor appointment platform (React frontend + Express/Mongo backend) with an AI chatbot ("MediBot") and an emerald-green themed UI.

## Structure
- `/` – React (CRA) frontend, deploys to Vercel
- `/api/chat.js` – Vercel serverless function for the AI chatbot (Anthropic API)
- `/server` – Express + MongoDB backend (deploy as a separate Vercel project, Root Directory = `server`)

## Local run
```bash
npm install
cp .env.example .env   # fill values
npm start              # frontend on :3000
```
Chatbot locally: run `npx vercel dev` (serves `/api/chat`), or set `REACT_APP_CHAT_URL` to a deployed URL.

## Deploy frontend on Vercel
1. Import this GitHub repo, framework = Create React App (auto-detected via `vercel.json`).
2. Environment variables: `REACT_APP_API_BASE_URL`, `ANTHROPIC_API_KEY` (and optional `ANTHROPIC_MODEL`).
3. Deploy. Deploy `/server` separately (Root Directory = `server`) and put its URL in `REACT_APP_API_BASE_URL`.
