# Purpose Progress Perspective

**Live app:** https://hello-idea.vercel.app  

Red-on-white PPP tool. Type an idea, press **Go**. No login, nothing saved.

**GitHub:** https://github.com/Goodcitizens/hello-idea  

Pushing to `main` updates the live site (Vercel).

## Run on your computer (optional)

Only if you want to change the code:

```bash
git clone https://github.com/Goodcitizens/hello-idea.git
cd hello-idea
npm install
npm run dev
```

Open http://localhost:3000. If **Go** says the API key is missing, add the same `OPENAI_API_KEY` you use on Vercel to a file called `.env.local` in the project folder.