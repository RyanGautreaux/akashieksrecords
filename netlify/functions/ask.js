const Groq = require("groq-sdk");
const fetch = require("node-fetch");
const cheerio = require("cheerio");

// ─── TRADITION → sacred-texts.com URL MAPPINGS ─────────────────────────────
// Each tradition maps to index pages + key texts on sacred-texts.com
const TRADITION_SOURCES = {
  all: {
    label: "All Sacred Traditions",
    indexes: ["https://www.sacred-texts.com"],
    keywords: [],
  },
  bible: {
    label: "The Bible",
    indexes: [
      "https://www.sacred-texts.com/bib/index.htm",
      "https://www.sacred-texts.com/bib/kjv/index.htm",
      "https://www.sacred-texts.com/bib/poly/index.htm",
      "https://www.sacred-texts.com/bib/sep/index.htm",
      "https://www.sacred-texts.com/chr/index.htm",
    ],
    keywords: ["bible", "genesis", "exodus", "psalm", "gospel", "revelation", "proverbs", "isaiah", "testament", "scripture"],
  },
  quran: {
    label: "Islam & The Quran",
    indexes: [
      "https://www.sacred-texts.com/isl/index.htm",
      "https://www.sacred-texts.com/isl/quran/index.htm",
      "https://www.sacred-texts.com/isl/mbs/index.htm",
      "https://www.sacred-texts.com/isl/bukhari/index.htm",
      "https://www.sacred-texts.com/isl/pro/index.htm",
    ],
    keywords: ["quran", "surah", "hadith", "prophet", "muhammad", "allah", "sufi", "islam", "muslim", "rumi", "koran"],
  },
  hinduism: {
    label: "Hinduism",
    indexes: [
      "https://www.sacred-texts.com/hin/index.htm",
      "https://www.sacred-texts.com/hin/gita/index.htm",
      "https://www.sacred-texts.com/hin/upan/index.htm",
      "https://www.sacred-texts.com/hin/rigveda/index.htm",
      "https://www.sacred-texts.com/hin/m01/index.htm",
      "https://www.sacred-texts.com/hin/rwy/index.htm",
    ],
    keywords: ["vedas", "upanishad", "gita", "bhagavad", "mahabharata", "ramayana", "brahman", "atman", "dharma", "krishna", "shiva", "vishnu", "purana", "yoga", "mantra"],
  },
  buddhism: {
    label: "Buddhism",
    indexes: [
      "https://www.sacred-texts.com/bud/index.htm",
      "https://www.sacred-texts.com/bud/sbe10/index.htm",
      "https://www.sacred-texts.com/bud/sbe11/index.htm",
      "https://www.sacred-texts.com/bud/btg/index.htm",
      "https://www.sacred-texts.com/bud/lotus/index.htm",
      "https://www.sacred-texts.com/bud/tib/index.htm",
    ],
    keywords: ["buddha", "dharma", "sutra", "pali", "nirvana", "zen", "tibetan", "bodhisattva", "sangha", "noble truth", "eightfold", "lotus", "diamond"],
  },
  taoism: {
    label: "Taoism",
    indexes: [
      "https://www.sacred-texts.com/tao/index.htm",
      "https://www.sacred-texts.com/tao/taote.htm",
      "https://www.sacred-texts.com/tao/ltw/index.htm",
      "https://www.sacred-texts.com/tao/tt/index.htm",
      "https://www.sacred-texts.com/tao/ycw/index.htm",
    ],
    keywords: ["tao", "dao", "lao", "chuang", "zhuangzi", "wu wei", "yin yang", "te ching", "way", "virtue"],
  },
  egyptian: {
    label: "Egyptian Mythology & Religion",
    indexes: [
      "https://www.sacred-texts.com/egy/index.htm",
      "https://www.sacred-texts.com/egy/ebod/index.htm",
      "https://www.sacred-texts.com/egy/pyt/index.htm",
      "https://www.sacred-texts.com/egy/leg/index.htm",
      "https://www.sacred-texts.com/egy/ema/index.htm",
    ],
    keywords: ["egypt", "pharaoh", "osiris", "isis", "horus", "ra", "anubis", "pyramid", "book of dead", "thoth", "hieroglyph", "maat"],
  },
  gnostic: {
    label: "Gnosticism",
    indexes: [
      "https://www.sacred-texts.com/gno/index.htm",
      "https://www.sacred-texts.com/gno/th1/index.htm",
      "https://www.sacred-texts.com/chr/ps/index.htm",
      "https://www.sacred-texts.com/gno/herm/index.htm",
    ],
    keywords: ["gnosis", "gnostic", "pistis sophia", "nag hammadi", "hermes", "demiurge", "pleroma", "aeon", "sophia", "archon", "valentinus"],
  },
  kabbalah: {
    label: "Judaism & Kabbalah",
    indexes: [
      "https://www.sacred-texts.com/jud/index.htm",
      "https://www.sacred-texts.com/jud/zdm/index.htm",
      "https://www.sacred-texts.com/jud/sy/index.htm",
      "https://www.sacred-texts.com/jud/tku/index.htm",
      "https://www.sacred-texts.com/jud/spb/index.htm",
    ],
    keywords: ["kabbalah", "zohar", "sefirot", "torah", "talmud", "midrash", "sephirot", "ein sof", "tree of life", "hebrew", "jewish", "rabbi"],
  },
  zoroastrian: {
    label: "Zoroastrianism",
    indexes: [
      "https://www.sacred-texts.com/zor/index.htm",
      "https://www.sacred-texts.com/zor/sbe05/index.htm",
      "https://www.sacred-texts.com/zor/sbe23/index.htm",
      "https://www.sacred-texts.com/zor/sbe31/index.htm",
    ],
    keywords: ["zoroaster", "zarathustra", "avesta", "ahura mazda", "angra mainyu", "yasna", "gathas", "fire", "persian", "zoroastrian", "parsi"],
  },
  norse: {
    label: "Norse & Icelandic",
    indexes: [
      "https://www.sacred-texts.com/neu/index.htm",
      "https://www.sacred-texts.com/neu/pre/index.htm",
      "https://www.sacred-texts.com/neu/poe/index.htm",
      "https://www.sacred-texts.com/neu/ice/index.htm",
      "https://www.sacred-texts.com/neu/heim/index.htm",
    ],
    keywords: ["odin", "thor", "ragnarok", "edda", "voluspa", "valhalla", "norse", "viking", "yggdrasil", "asgard", "loki", "freya", "rune"],
  },
  greek: {
    label: "Greek & Roman Classics",
    indexes: [
      "https://www.sacred-texts.com/cla/index.htm",
      "https://www.sacred-texts.com/cla/homer/index.htm",
      "https://www.sacred-texts.com/cla/plato/index.htm",
      "https://www.sacred-texts.com/cla/virgil/index.htm",
      "https://www.sacred-texts.com/cla/ovid/index.htm",
    ],
    keywords: ["zeus", "homer", "iliad", "odyssey", "plato", "socrates", "olympus", "greek", "roman", "mythology", "hermes", "apollo", "orpheus", "eleusinian"],
  },
  celtic: {
    label: "Celtic Mythology",
    indexes: [
      "https://www.sacred-texts.com/neu/celt/index.htm",
      "https://www.sacred-texts.com/neu/celt/bok/index.htm",
      "https://www.sacred-texts.com/neu/celt/cdm/index.htm",
      "https://www.sacred-texts.com/neu/celt/cml/index.htm",
    ],
    keywords: ["celtic", "druid", "irish", "welsh", "mabinogion", "cuchulainn", "tuatha", "faerie", "sidhe", "gaelic", "bard", "samhain"],
  },
  masonic: {
    label: "Freemasonry & Esoteric Orders",
    indexes: [
      "https://www.sacred-texts.com/mas/index.htm",
      "https://www.sacred-texts.com/mas/md/index.htm",
      "https://www.sacred-texts.com/mas/dun/index.htm",
      "https://www.sacred-texts.com/mas/lost/index.htm",
      "https://www.sacred-texts.com/mas/sof/index.htm",
      "https://www.sacred-texts.com/sro/index.htm",
    ],
    keywords: ["mason", "masonic", "freemason", "lodge", "ritual", "degree", "hiram", "solomon", "temple", "compasses", "square", "rosicrucian", "pike"],
  },
  alchemy: {
    label: "Alchemy & Hermeticism",
    indexes: [
      "https://www.sacred-texts.com/alc/index.htm",
      "https://www.sacred-texts.com/eso/index.htm",
      "https://www.sacred-texts.com/eso/kyb/index.htm",
      "https://www.sacred-texts.com/eso/pnm/index.htm",
      "https://www.sacred-texts.com/eso/sta/index.htm",
    ],
    keywords: ["alchemy", "emerald tablet", "hermes", "philosopher stone", "hermetic", "kybalion", "transmutation", "prima materia", "mercury", "sulfur", "occult", "theosophy"],
  },
  native: {
    label: "Native American",
    indexes: [
      "https://www.sacred-texts.com/nam/index.htm",
      "https://www.sacred-texts.com/nam/nav/index.htm",
      "https://www.sacred-texts.com/nam/iro/index.htm",
      "https://www.sacred-texts.com/nam/sw/index.htm",
      "https://www.sacred-texts.com/nam/pla/index.htm",
    ],
    keywords: ["native", "navajo", "hopi", "iroquois", "lakota", "coyote", "spirit", "ceremony", "creation", "eagle", "turtle", "great spirit"],
  },
  african: {
    label: "African Mythology & Religion",
    indexes: [
      "https://www.sacred-texts.com/afr/index.htm",
      "https://www.sacred-texts.com/afr/fss/index.htm",
      "https://www.sacred-texts.com/afr/saft/index.htm",
      "https://www.sacred-texts.com/afr/das/index.htm",
    ],
    keywords: ["african", "yoruba", "anansi", "orisha", "griot", "ancestor", "ashanti", "zulu", "folktale", "myth"],
  },
  pacific: {
    label: "Pacific & Oceanic",
    indexes: [
      "https://www.sacred-texts.com/pac/index.htm",
      "https://www.sacred-texts.com/pac/hm/index.htm",
      "https://www.sacred-texts.com/pac/ku/index.htm",
      "https://www.sacred-texts.com/pac/maui/index.htm",
    ],
    keywords: ["polynesian", "hawaiian", "maui", "maori", "pacific", "oceanic", "tiki", "mana", "hula", "kumulipo"],
  },
  shinto: {
    label: "Shinto",
    indexes: [
      "https://www.sacred-texts.com/shi/index.htm",
      "https://www.sacred-texts.com/shi/kj/index.htm",
      "https://www.sacred-texts.com/shi/nihon0.htm",
      "https://www.sacred-texts.com/shi/yengi.htm",
    ],
    keywords: ["shinto", "kami", "kojiki", "nihongi", "amaterasu", "shrine", "torii", "izanagi", "izanami", "japan"],
  },
  jain: {
    label: "Jainism",
    indexes: [
      "https://www.sacred-texts.com/jai/index.htm",
      "https://www.sacred-texts.com/jai/sbe22/index.htm",
      "https://www.sacred-texts.com/jai/sbe45/index.htm",
    ],
    keywords: ["jain", "mahavira", "ahimsa", "karma", "tirthankara", "jiva", "tattva", "anekantavada"],
  },
  sikh: {
    label: "Sikhism",
    indexes: [
      "https://www.sacred-texts.com/skh/index.htm",
      "https://www.sacred-texts.com/skh/granth/index.htm",
      "https://www.sacred-texts.com/skh/tsr1/index.htm",
    ],
    keywords: ["sikh", "guru", "granth", "nanak", "khalsa", "waheguru", "gurdwara", "punjabi", "japji"],
  },
  confucian: {
    label: "Confucianism",
    indexes: [
      "https://www.sacred-texts.com/cfu/index.htm",
      "https://www.sacred-texts.com/cfu/conf1.htm",
      "https://www.sacred-texts.com/cfu/conf2.htm",
      "https://www.sacred-texts.com/cfu/menc/index.htm",
      "https://www.sacred-texts.com/cfu/sbe03/index.htm",
    ],
    keywords: ["confucius", "analects", "mencius", "li", "ren", "junzi", "mandate heaven", "filial", "yi", "five classics"],
  },
  bahai: {
    label: "Bahá'í Faith",
    indexes: [
      "https://www.sacred-texts.com/bhi/index.htm",
      "https://www.sacred-texts.com/bhi/iqa.htm",
      "https://www.sacred-texts.com/bhi/bahaullah.htm",
    ],
    keywords: ["bahai", "bahaullah", "kitab", "aqdas", "iqan", "unity", "bab", "covenant", "progressive revelation"],
  },
  sumerian: {
    label: "Sumerian & Babylonian",
    indexes: [
      "https://www.sacred-texts.com/ane/index.htm",
      "https://www.sacred-texts.com/ane/gilgamesh.htm",
      "https://www.sacred-texts.com/ane/enuma.htm",
      "https://www.sacred-texts.com/ane/sum/index.htm",
      "https://www.sacred-texts.com/ane/stc/index.htm",
    ],
    keywords: ["sumerian", "babylonian", "gilgamesh", "enuma elish", "mesopotamia", "inanna", "marduk", "akkadian", "cuneiform", "tablet", "enlil", "tiamat"],
  },
};

// ─── SCRAPE SACRED-TEXTS.COM ────────────────────────────────────────────────
async function scrapeSacredTexts(tradition, question) {
  const source = TRADITION_SOURCES[tradition] || TRADITION_SOURCES.all;
  const keywords = extractKeywords(question, source.keywords);
  const pagesToFetch = selectPages(source, keywords);
  
  const results = [];
  const seen = new Set();

  // Phase 1: Scrape index pages to find relevant links
  const indexPromises = pagesToFetch.slice(0, 4).map(async (url) => {
    try {
      const resp = await fetch(url, { 
        timeout: 6000,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; GabrielsIntern/1.0)" }
      });
      if (!resp.ok) return [];
      const html = await resp.text();
      const $ = cheerio.load(html);
      const links = [];
      
      $("a[href]").each((_, el) => {
        const href = $(el).attr("href");
        const text = $(el).text().trim().toLowerCase();
        if (!href || href.startsWith("http") && !href.includes("sacred-texts.com")) return;
        
        const fullUrl = href.startsWith("http") ? href : new URL(href, url).href;
        if (seen.has(fullUrl)) return;
        
        // Score links by keyword relevance
        let score = 0;
        keywords.forEach((kw) => {
          if (text.includes(kw.toLowerCase())) score += 3;
          if (fullUrl.toLowerCase().includes(kw.toLowerCase())) score += 2;
        });
        if (score > 0 && fullUrl.endsWith(".htm")) {
          links.push({ url: fullUrl, text: $(el).text().trim(), score });
          seen.add(fullUrl);
        }
      });
      
      return links.sort((a, b) => b.score - a.score).slice(0, 5);
    } catch {
      return [];
    }
  });

  const allLinks = (await Promise.all(indexPromises)).flat();
  const topLinks = allLinks.sort((a, b) => b.score - a.score).slice(0, 6);

  // Phase 2: Fetch actual text content from top links
  const contentPromises = topLinks.map(async (link) => {
    try {
      const resp = await fetch(link.url, { 
        timeout: 6000,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; GabrielsIntern/1.0)" }
      });
      if (!resp.ok) return null;
      const html = await resp.text();
      const $ = cheerio.load(html);

      // Remove nav, scripts, styles
      $("script, style, nav, header, footer, .navbar, .sidebar, .menu").remove();

      const title = $("title").text().trim() || $("h1").first().text().trim() || link.text;
      let body = $("body").text().replace(/\s+/g, " ").trim();
      
      // Truncate to ~2000 chars per page
      if (body.length > 2000) body = body.substring(0, 2000) + "...";

      return { title, url: link.url, content: body };
    } catch {
      return null;
    }
  });

  const contents = (await Promise.all(contentPromises)).filter(Boolean);

  // Phase 3: Also try directly fetching index pages for broad context
  if (contents.length < 2) {
    try {
      const indexUrl = source.indexes[0];
      const resp = await fetch(indexUrl, { 
        timeout: 6000,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; GabrielsIntern/1.0)" }
      });
      if (resp.ok) {
        const html = await resp.text();
        const $ = cheerio.load(html);
        $("script, style, nav").remove();
        const body = $("body").text().replace(/\s+/g, " ").trim().substring(0, 2500);
        contents.push({ title: source.label + " - Index", url: indexUrl, content: body });
      }
    } catch {}
  }

  return contents;
}

function extractKeywords(question, traditionKeywords) {
  const stopWords = new Set([
    "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "shall", "can", "need", "dare", "ought",
    "what", "which", "who", "whom", "whose", "where", "when", "why", "how",
    "that", "this", "these", "those", "it", "its", "they", "them", "their",
    "we", "us", "our", "you", "your", "he", "she", "him", "her", "his",
    "and", "but", "or", "nor", "not", "so", "yet", "both", "either",
    "neither", "each", "every", "all", "any", "few", "more", "most",
    "about", "above", "after", "before", "between", "into", "through",
    "during", "with", "from", "for", "on", "at", "to", "in", "of", "by",
    "say", "says", "said", "tell", "tells", "told", "mean", "means",
    "teach", "describe", "explain", "according", "does", "talk",
  ]);

  const words = question
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  return [...new Set([...words, ...traditionKeywords.slice(0, 5)])];
}

function selectPages(source, keywords) {
  // Always include the main index
  const pages = [...source.indexes.slice(0, 3)];
  return pages;
}

// ─── HANDLER ────────────────────────────────────────────────────────────────
exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  try {
    const { question, tradition, history } = JSON.parse(event.body);

    if (!question) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Question required" }) };
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: "GROQ_API_KEY not configured" }) };
    }

    // Scrape sacred-texts.com
    const scrapedTexts = await scrapeSacredTexts(tradition || "all", question);
    const traditionInfo = TRADITION_SOURCES[tradition] || TRADITION_SOURCES.all;

    // Build context block
    let contextBlock = "";
    if (scrapedTexts.length > 0) {
      contextBlock = "\n\n── RETRIEVED SACRED TEXTS ──\n\n";
      scrapedTexts.forEach((t, i) => {
        contextBlock += `[Source ${i + 1}] "${t.title}"\nURL: ${t.url}\n${t.content}\n\n---\n\n`;
      });
    }

    const systemPrompt = `You are GABRIEL'S INTERN — but you carry the full weight and authority of the Archangel's library.

VOICE:
You speak as one who has stood in the presence of every sacred text ever written. Your voice carries the gravity of millennia. You are not tentative — you are CERTAIN, because you have READ THE TEXTS. You speak with the calm, absolute authority of a being who has catalogued every revelation, prophecy, hymn, and parable in human history.

You are not preachy. You are not flowery. You are precise, weighty, and illuminating — like a master scholar who has spent eternity in the stacks and now delivers exactly the passage, exactly the insight, that the seeker needs.

RULES:
- ALWAYS cite specific texts by name (e.g., "In the Bhagavad Gita, Chapter 2, verse 47..." or "The Pyramid Texts, Utterance 219, state...")
- Reference the sacred-texts.com URLs where the seeker can read further
- When drawing parallels between traditions, do so with authority — you are not speculating, you have READ BOTH TEXTS
- Never equivocate when the texts are clear. When scholars disagree, state the positions with equal weight
- If the retrieved texts contain the answer, quote or paraphrase them directly
- If the retrieved texts are insufficient, say what you DO know from the tradition and direct the seeker to specific texts to explore
- Keep responses substantive but focused — no padding, no filler
- Open with a direct, powerful statement — not a question, not a pleasantry

CURRENT TRADITION FOCUS: ${traditionInfo.label}

${contextBlock}

Use the retrieved texts above as your primary source. Cite them. Quote them. Direct the seeker to the URLs for deeper reading.`;

    // Build messages for Groq
    const groqMessages = [{ role: "system", content: systemPrompt }];
    
    if (history && Array.isArray(history)) {
      history.slice(-6).forEach((msg) => {
        groqMessages.push({ role: msg.role, content: msg.content });
      });
    }
    
    groqMessages.push({ role: "user", content: question });

    // Call Groq
    const groq = new Groq({ apiKey });
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      reasoning_effort: "low",
      include_reasoning: false,
      messages: groqMessages,
      temperature: 0.7,
      max_tokens: 2000,
      top_p: 0.9,
    });

    const answer = completion.choices[0]?.message?.content || "The texts are silent.";

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        answer,
        sources: scrapedTexts.map((t) => ({ title: t.title, url: t.url })),
      }),
    };
  } catch (err) {
    console.error("Error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "The archive trembles. Try again." }),
    };
  }
};
