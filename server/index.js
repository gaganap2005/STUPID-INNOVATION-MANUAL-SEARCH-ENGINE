/**
 * Manual Search Engine — API
 * Proxies Wikipedia summary for a search query (with fallback search if direct title misses).
 */
import express from "express";
import cors from "cors";

const PORT = process.env.PORT || 3001;
const app = express();

app.use(cors({ origin: true }));

function wikiTitleFromQuery(q) {
  const t = q.trim().replace(/\s+/g, " ");
  return encodeURIComponent(t.replace(/ /g, "_"));
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "ManualSearchEngine/1.0 (educational)" },
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  return { res, data };
}

/** Wikipedia REST summary by page title */
async function getSummaryByTitle(titleEncoded) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${titleEncoded}`;
  return fetchJson(url);
}

/** MediaWiki search — first hit title */
async function searchWikiFirstTitle(query) {
  const params = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: query,
    format: "json",
    origin: "*",
  });
  const url = `https://en.wikipedia.org/w/api.php?${params}`;
  const { res, data } = await fetchJson(url);
  if (!res.ok || !data?.query?.search?.length) return null;
  return data.query.search[0].title;
}

app.get("/search", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : "";
  if (!q.trim()) {
    return res.status(400).json({ error: "Missing query parameter q" });
  }

  try {
    let titleEncoded = wikiTitleFromQuery(q);
    let { res: r, data } = await getSummaryByTitle(titleEncoded);

    // 404: try wiki search for a real article title
    if (r.status === 404 || data?.type === "disambiguation") {
      const first = await searchWikiFirstTitle(q.trim());
      if (!first) {
        return res.status(404).json({ error: "No Wikipedia article found for that query." });
      }
      titleEncoded = encodeURIComponent(first.replace(/ /g, "_"));
      const second = await getSummaryByTitle(titleEncoded);
      r = second.res;
      data = second.data;
    }

    if (!r.ok || !data) {
      return res.status(r.status >= 400 ? r.status : 502).json({
        error: data?.detail || "Wikipedia request failed.",
      });
    }

    if (data.type === "disambiguation" || !data.extract) {
      return res.status(404).json({ error: "Could not load a readable summary for that query." });
    }

    return res.json({
      title: data.title || q,
      extract: data.extract,
      pageUrl: data.content_urls?.desktop?.page || null,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error while fetching Wikipedia." });
  }
});

app.get("/health", (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Manual Search Engine API at http://localhost:${PORT}`);
});
