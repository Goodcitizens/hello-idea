# Purpose Progress Perspective

**Live app:** https://hello-idea.co  

Red-on-white PPP tool. Type an idea, press **Go**. Idea content is not saved.

**GitHub:** https://github.com/Goodcitizens/hello-idea  

Pushing to `main` updates the live site (Vercel).

## Private admin analytics

Hidden dashboard: `/admin` (not linked from the public site).

### Vercel setup

1. **Neon database (free)**  
   Vercel → Project → Storage → Create Database → Neon (or Marketplace).  
   This sets `DATABASE_URL` automatically.

2. **Environment variables** (Project → Settings → Environment Variables):

| Name | Purpose |
|---|---|
| `SITE_PASSWORD_OVERRIDE` | Optional. Defaults to notebook password `Keep` (page 48). |
| `ADMIN_PASSWORD` | Admin dashboard password — set to `Luna` (or anything you prefer). Change anytime in Vercel. |
| `OPENAI_API_KEY` | Existing AI key |
| `DATABASE_URL` or `NEON_POSTGRES_URL` | From Neon (needed for stats; login works with only `ADMIN_PASSWORD`) |

Optional: `ADMIN_SESSION_SECRET` (long random string). If omitted, a secret is derived from `ADMIN_PASSWORD`.

3. Redeploy after adding variables. Then open `/admin` and sign in with that password.

Tracking starts from go-live. No historical data exists before that. Admin visits, localhost and known bots are excluded. Idea text, helper content and AI replies are never stored.

## Run on your computer (optional)

```bash
git clone https://github.com/Goodcitizens/hello-idea.git
cd hello-idea
npm install
npm run dev
```

Open http://localhost:3000. Add secrets to `.env.local` as needed. Localhost traffic is not recorded in analytics.
