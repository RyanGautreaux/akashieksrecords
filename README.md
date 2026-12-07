# ✦ Gabriel's Intern

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24957644.svg)](https://doi.org/10.5281/zenodo.24957644)

**The Weight of Every Word Ever Written**

**Live app:** https://gabrielsintern.netlify.app

An AI-powered sacred texts oracle that searches and retrieves wisdom from [sacred-texts.com](https://www.sacred-texts.com) the internet's archive of religious and esoteric texts.

Covers 24 traditions: Bible, Quran, Hinduism, Buddhism, Taoism, Egyptian, Gnostic, Kabbalah, Zoroastrian, Norse, Greek, Celtic, Freemasonry, Alchemy, Native American, African, Pacific/Oceanic, Shinto, Jainism, Sikhism, Confucianism, Bahá'í, Sumerian/Babylonian — and all traditions combined.

## How It Works

1. You ask a question about any sacred tradition
2. The serverless function **scrapes sacred-texts.com** for relevant pages
3. Scraped content is sent as context to a Groq-hosted open-weight language model
4. The AI responds with authoritative answers, citing specific texts and URLs
5. Send up gratitude for me and you and all of us
   
**Cost:** $0 on Groq's and Netlify's free tiers.

---

## Deploy to Netlify (3 Steps)

### Step 1: Get a Free Groq API Key
1. Go to [console.groq.com](https://console.groq.com)
2. Create a free account
3. Go to **API Keys** → **Create API Key**
4. Copy the key

### Step 2: Deploy to Netlify
1. Go to [app.netlify.com](https://app.netlify.com)
2. **Drag and drop this entire folder** onto the Netlify deploy area
   - OR connect a GitHub repo if you push this there
3. Go to **Site configuration** → **Environment variables**
4. Add: `GROQ_API_KEY` = your Groq API key from Step 1

### Step 3: Trigger Redeploy
1. Go to **Deploys** tab
2. Click **Trigger deploy** → **Deploy site**
3. Wait ~30 seconds — your site is live!

Share the URL with anyone. It works immediately, no setup needed for visitors.

---

## Project Structure

```
gabriels-intern/
├── netlify.toml              # Netlify config (routing, functions)
├── package.json              # Dependencies (groq-sdk, cheerio, node-fetch)
├── public/
│   └── index.html            # Complete frontend (vanilla HTML/CSS/JS)
├── netlify/
│   └── functions/
│       └── ask.js            # Serverless function (scraper + Groq)
└── README.md
```

## Tech Stack

| Component | Technology |
|-----------|-----------|
| **AI Model** | Groq-hosted open-weight model (free tier) |
| **Scraping** | Cheerio + node-fetch |
| **Hosting** | Netlify (free tier) |
| **Frontend** | Vanilla HTML/CSS/JS |
| **Functions** | Netlify Serverless Functions |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | Yes | Free API key from [console.groq.com](https://console.groq.com) |

---

*"Every hymn, every sutra, every tablet, every revelation — I have read them all."*

## License

MIT. See `LICENSE`. The texts the app retrieves come from sacred-texts.com and are not part of this repository.

## Citation

Gautreaux, R. J. (2026). *Gabriel's Intern: A question-answering archive of the world's sacred texts* [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.24957644
