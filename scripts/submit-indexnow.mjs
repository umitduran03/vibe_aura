// ============================================================
// VibeCheckr — Official IndexNow Bulk URL Submission Script
// Submits all live sitemap URLs to IndexNow (Bing, ChatGPT Search,
// DuckDuckGo, Copilot, Yandex, Seznam, Naver).
// Usage: npm run seo:indexnow
// ============================================================

const HOST = "thevibecheckr.com";
const KEY = "f4b8e291c7d340a695e18b2d74c03a6f";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

async function main() {
  // 1. Verify the key file is live on production first
  const keyRes = await fetch(`${KEY_LOCATION}?cb=${Date.now()}`, {
    headers: { "Cache-Control": "no-cache" },
  });
  const keyBody = keyRes.status === 200 ? (await keyRes.text()).trim() : "";

  if (keyRes.status !== 200 || keyBody !== KEY) {
    console.error(
      `[IndexNow] Key file not yet live at ${KEY_LOCATION} (status=${keyRes.status}). Waiting for Vercel deploy...`
    );
    process.exit(2);
  }
  console.log(`✅ Key verified live at ${KEY_LOCATION}`);

  // 2. Fetch live sitemap.xml and extract all canonical URLs
  const smRes = await fetch(`${SITEMAP_URL}?cb=${Date.now()}`, {
    headers: { "Cache-Control": "no-cache" },
  });
  if (smRes.status !== 200) {
    throw new Error(`Failed to fetch ${SITEMAP_URL}: HTTP ${smRes.status}`);
  }
  const smXml = await smRes.text();
  const urlList = [
    ...new Set(
      [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
    ),
  ];

  if (urlList.length === 0) {
    throw new Error("No <loc> URLs found in sitemap.xml");
  }
  console.log(`📄 Extracted ${urlList.length} live URLs from sitemap.xml`);

  // 3. Submit batch to IndexNow API
  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });

  const respText = await res.text();
  if (res.status === 200 || res.status === 202) {
    console.log(
      `🚀 IndexNow submission accepted! HTTP ${res.status} — ${urlList.length} URLs syndicated to Bing / ChatGPT Search / DuckDuckGo / Yandex.`
    );
  } else {
    console.error(
      `❌ IndexNow returned HTTP ${res.status}: ${respText || "(empty body)"}`
    );
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("❌ IndexNow error:", err);
  process.exit(1);
});
