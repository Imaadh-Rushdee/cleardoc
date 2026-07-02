# ClearDoc

Plain-language translator for confusing official documents (medical bills, leases, government notices) — built for the CTRL-V Hackathon.

## How it works
- The React frontend (`src/ClearDoc.jsx`) sends the document text to a Netlify serverless function.
- The function (`netlify/functions/simplify.js`) calls Anthropic's Claude API using a server-side API key — your key is never exposed to the browser.

## 1. Get an Anthropic API key
1. Go to https://console.anthropic.com
2. Sign up / log in, go to **API Keys**, create a new key
3. Anthropic gives new accounts free trial credits — plenty for a hackathon demo

## 2. Run it locally (optional, to test first)
```bash
npm install
npm install -g netlify-cli   # only needed once
netlify dev
```
`netlify dev` runs both the frontend and the serverless function together at `http://localhost:8888`.
It will ask you to set `ANTHROPIC_API_KEY` — you can create a `.env` file:
```
ANTHROPIC_API_KEY=sk-ant-...
```

## 3. Deploy to Netlify

### Option A — Netlify CLI (fastest)
```bash
npm install -g netlify-cli
netlify login
netlify init          # follow prompts, create a new site
netlify env:set ANTHROPIC_API_KEY sk-ant-your-key-here
netlify deploy --prod
```

### Option B — Netlify website (no terminal needed after setup)
1. Push this folder to a new GitHub repo
2. Go to https://app.netlify.com → **Add new site → Import an existing project**
3. Connect your GitHub repo
4. Build command: `npm run build`, Publish directory: `dist` (already set in `netlify.toml`)
5. Go to **Site configuration → Environment variables** → add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your key from console.anthropic.com
6. Click **Deploy site**

Either way, Netlify gives you a live URL (e.g. `https://cleardoc-yourname.netlify.app`) — that's your **Project Link** for the Devpost submission.

## Project structure
```
cleardoc-app/
├── index.html
├── netlify.toml
├── package.json
├── vite.config.js
├── netlify/
│   └── functions/
│       └── simplify.js      # holds the API key, calls Claude
└── src/
    ├── main.jsx
    └── ClearDoc.jsx          # the app UI
```
