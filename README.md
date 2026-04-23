# FPL Strategist

A personal Fantasy Premier League dashboard. Pulls live data from the official
FPL API and surfaces captain picks, transfer suggestions, chip strategy,
fixture difficulty, differentials, and mini-league rival analysis for the
upcoming gameweek.

- **Frontend:** single static `index.html` (vanilla JS, no build step).
- **Backend:** one Vercel edge function in `api/fpl/[...path].js` that proxies
  the FPL API so the browser doesn't hit CORS.

## Deploy in 5 minutes

You will need a (free) GitHub account and a (free) Vercel account. Neither
requires a credit card for this tier.

### 1. Create the GitHub repo

1. Go to <https://github.com/new>.
2. Name it `fpl-strategist`. Public or private, both work.
3. Don't add a README / .gitignore / license yet — we already have them.
4. Create the repo.

Then, from a terminal:

```bash
cd path/to/this/folder
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/fpl-strategist.git
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to <https://vercel.com/signup> and sign in with GitHub.
2. Click **Add New → Project**.
3. Select your `fpl-strategist` repo.
4. Leave all settings at default (Vercel auto-detects the static + edge function setup).
5. Click **Deploy**.

Wait ~30 seconds. You'll get a URL like `fpl-strategist-xxxx.vercel.app`.

### 3. Add to iPhone home screen

1. Open the URL in Safari on your iPhone.
2. Tap the Share button → **Add to Home Screen**.
3. Tap the icon like any other app.

## Configure your team

Open the deployed URL and enter:

- **Team ID** — the number in your FPL URL at
  `fantasy.premierleague.com/entry/XXXXXXX/event/YY`.
- **League IDs** — the number in each league's standings URL at
  `fantasy.premierleague.com/leagues/XXXXXX/standings/c`. Comma-separated.

Settings persist in your browser's `localStorage` (per-device).

## Local development

```bash
npx vercel dev
```

Visit `http://localhost:3000`. The serverless function runs locally and
proxies the FPL API exactly as it will in production.

## How recommendations are computed

- **Captain score:** `form × fixture-ease × xGI/90 × minutes-reliability ×
  availability`, doubled for DGWs. Ranks top 8.
- **Transfers out:** sorted by a composite of low form + tough upcoming
  fixtures + low minutes per game + injury flags.
- **Transfers in:** for each "out" candidate, suggests two replacements in the
  same position within +£1.0m, ranked by `form + fixture-ease + xGI/90`.
- **Differentials:** players under 10% selected with form > 3.5, playing
  regularly, strong composite score.
- **Chip advice:** scans the next 8 GWs for double/blank gameweeks and makes
  chip-specific recommendations.
- **League analysis:** fetches picks for the top 10 rivals, aggregates captain
  frequency, shows what rivals own that you don't and vice versa.

The "Copy AI analysis prompt" button packages everything into a Claude/GPT
prompt for deeper written analysis.

## Files

```
.
├── index.html                 # the web app
├── api/
│   └── fpl/
│       └── [...path].js       # Vercel edge function — FPL API proxy
├── vercel.json                # edge caching + routing
├── package.json
├── .gitignore
└── README.md
```

## Privacy

No data leaves your browser except calls to the FPL API (via the proxy). No
analytics, no tracking, no cookies. Your team/league IDs are stored only in
your own browser's `localStorage`.

Not affiliated with the Premier League or Fantasy Premier League.
