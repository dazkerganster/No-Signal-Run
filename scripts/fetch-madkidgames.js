const fs = require("fs");
const path = require("path");
const https = require("https");

const ROOT = path.resolve(__dirname, "..");
const SITEMAP_PATH = path.join(ROOT, "_vendor", "madkidgames-sitemap.xml");
const OUTPUT_PATH = path.join(ROOT, "_vendor", "madkidgames-scraped.json");
const TARGET_COUNT = 128;
const CONCURRENCY = 6;

const PRIORITY_PATTERNS = [
  /(minecraft|craft|block|voxel|sandbox|world|open-world|survival|farm|city|builder|tycoon)/i,
  /(3d|racing|car|drift|bike|pool|chess|pinball|bubble|snake|mahjong|sudoku|puzzle|sort)/i,
];

function readSitemapGameUrls() {
  const xml = fs.readFileSync(SITEMAP_PATH, "utf8").replace(/^\uFEFF/, "");
  return [...xml.matchAll(/<loc>https:\/\/www\.madkidgames\.com\/game\/([^<]+)<\/loc>/g)]
    .map((match) => match[1].trim())
    .filter(Boolean);
}

function prioritizeSlugs(slugs) {
  const unique = Array.from(new Set(slugs));
  const picked = [];
  const seen = new Set();

  function take(list) {
    list.forEach((slug) => {
      if (!seen.has(slug) && picked.length < TARGET_COUNT) {
        seen.add(slug);
        picked.push(slug);
      }
    });
  }

  PRIORITY_PATTERNS.forEach((pattern) => {
    take(unique.filter((slug) => pattern.test(slug)));
  });

  take(unique);

  return picked.slice(0, TARGET_COUNT);
}

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https
      .get(
        url,
        {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Codex/1.0",
            Accept: "text/html,application/xhtml+xml",
          },
        },
        (response) => {
          if (response.statusCode && response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
            resolve(fetchText(response.headers.location));
            return;
          }

          if (response.statusCode !== 200) {
            reject(new Error("HTTP " + response.statusCode + " for " + url));
            response.resume();
            return;
          }

          const chunks = [];
          response.on("data", (chunk) => chunks.push(chunk));
          response.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
        }
      )
      .on("error", reject);
  });
}

function decodeHtml(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function slugToTitle(slug) {
  return String(slug || "")
    .split("-")
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : ""))
    .join(" ")
    .replace(/\bRpg\b/g, "RPG")
    .replace(/\b3d\b/gi, "3D")
    .replace(/\bGta\b/g, "GTA")
    .replace(/\bWcc\b/g, "WCC");
}

function cleanTitle(title) {
  return decodeHtml(title).replace(/\s*\|\s*Play Free Online on MadKidGames.*$/i, "").trim();
}

function normalizeCategory(category) {
  const value = decodeHtml(category);
  const lower = value.toLowerCase();

  if (/puzzle|mahjong|sudoku|match|sort|logic|word/.test(lower)) return "Puzzle";
  if (/card|board|chess|casino|solitaire/.test(lower)) return "Mesa";
  if (/race|driving|bike|car|parking/.test(lower)) return "Carreras";
  if (/simulator|tycoon|idle|farm|city|management/.test(lower)) return "Simulacion";
  if (/adventure|rpg|story/.test(lower)) return "Aventura";
  if (/strategy|defense/.test(lower)) return "Estrategia";
  if (/sports|football|soccer|basketball|cricket|pool/.test(lower)) return "Deportes";
  if (/3d|action|arcade|shooter|survival|zombie|platform/.test(lower)) return "Arcade";

  return value || "Arcade";
}

function toTagline(description, fallbackTitle) {
  const firstSentence = decodeHtml(description)
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)[0]
    .trim();

  if (firstSentence && firstSentence.length <= 130) {
    return firstSentence;
  }

  return fallbackTitle + " listo para jugar desde el catalogo interno.";
}

function extractPageData(html, slug) {
  const title =
    cleanTitle((html.match(/<title>([^<]+)<\/title>/i) || [])[1]) ||
    cleanTitle((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1]) ||
    slugToTitle(slug);
  const description = decodeHtml((html.match(/<meta\s+name="description"\s+content="([^"]+)"/i) || [])[1]);
  const image = decodeHtml((html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i) || [])[1]);
  const categoryBlock = html.match(/<!-- Categories -->([\s\S]*?)<!-- Tags -->/i);
  const categoryMatch = categoryBlock
    ? categoryBlock[1].match(/<a[^>]*>\s*(?:<span[^>]*>[\s\S]*?<\/span>\s*)?([^<]+?)\s*<\/a>/i)
    : null;
  const category = normalizeCategory(categoryMatch ? categoryMatch[1] : "");

  return {
    id: "madkid-" + slug,
    title,
    category,
    provider: "MadKidGames",
    playUrl: "https://www.madkidgames.com/game/" + slug,
    thumbnail: image || "https://www.madkidgames.com/games/" + slug + "/thumb_1.jpg",
    tagline: toTagline(description, title),
    description:
      description ||
      title + " es un juego HTML5 gratuito disponible para jugar dentro del catalogo de No Signal Run.",
    note: "Cargado dentro del sitio desde MadKidGames.",
    featured: false,
    launchMode: "player",
  };
}

async function runPool(items, worker, concurrency) {
  const results = [];
  let index = 0;

  async function runner() {
    while (index < items.length) {
      const currentIndex = index;
      index += 1;
      results[currentIndex] = await worker(items[currentIndex], currentIndex);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, runner));
  return results;
}

async function main() {
  const slugs = prioritizeSlugs(readSitemapGameUrls());
  const games = await runPool(
    slugs,
    async (slug, index) => {
      const html = await fetchText("https://www.madkidgames.com/game/" + slug);
      const data = extractPageData(html, slug);
      data.order = index + 1;
      return data;
    },
    CONCURRENCY
  );

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(games, null, 2), "utf8");
  console.log("madkidgames-scraped.json generated");
  console.log("Games:", games.length);
  console.log(games.slice(0, 20).map((game) => game.title).join("\n"));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
