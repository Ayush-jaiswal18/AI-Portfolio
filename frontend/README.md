# AyushAI frontend

This directory contains the React, TypeScript, and Vite portfolio frontend.
See the project [README](../README.md) for architecture, local setup, API
configuration, and Netlify deployment instructions.

## Commands

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Set `VITE_API_URL` in `.env.local` to the FastAPI origin for local development.
For production, configure `VITE_API_URL` in Netlify; frontend environment
variables are public and must not contain API secrets.

```powershell
npm run lint
npm run build
npm run preview
```
