const origin = new URL(process.argv[2] ?? "https://www.ngach.app").origin;
const canonicalOrigin = new URL(process.argv[3] ?? origin).origin;

async function get(url) {
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20_000) });
  if (response.status !== 200) throw new Error(`${url} returned HTTP ${response.status}`);
  return response;
}

const [sitemapResponse, llmsResponse, robotsResponse] = await Promise.all([
  get(`${origin}/sitemap.xml`),
  get(`${origin}/llms.txt`),
  get(`${origin}/robots.txt`),
]);
if (!llmsResponse.headers.get("content-type")?.startsWith("text/plain")) {
  throw new Error("llms.txt must be served as text/plain");
}

const [sitemap, llms, robots] = await Promise.all(
  [sitemapResponse, llmsResponse, robotsResponse].map((response) => response.text()),
);
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const llmsLinks = new Set([...llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map((match) => new URL(match[1]).href));
if (urls.length === 0 || !robots.split(/\r?\n/).includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`)) {
  throw new Error("Expected a nonempty sitemap referenced by robots.txt");
}
if (new Set(urls).size !== urls.length) throw new Error("Sitemap contains duplicate URLs");

for (const url of new Set([...urls, ...llmsLinks])) {
  const page = new URL(url);
  if (page.origin !== canonicalOrigin || /^\/(?:admin|api|auth|go)(?:\/|$)/.test(page.pathname)) {
    throw new Error(`Public index contains a noncanonical or private URL: ${url}`);
  }
}

async function checkPage(url) {
  const page = new URL(url);
  if (page.origin !== canonicalOrigin) throw new Error(`${url} uses a different canonical origin`);
  if (!llmsLinks.has(page.href)) throw new Error(`${url} is missing from llms.txt`);
  const html = await (await get(new URL(page.pathname + page.search, origin))).text();
  if (/<meta\b(?=[^>]*\bname="(?:robots|googlebot)")(?=[^>]*\bcontent="[^"<>]*\bnoindex\b)[^>]*>/i.test(html)) {
    throw new Error(`${url} is in the sitemap with a noindex directive`);
  }
  const canonical = html.match(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"[^>]*>/i)?.[1];
  if (!canonical || new URL(canonical).href !== page.href) {
    throw new Error(`${url} has an unexpected canonical: ${canonical ?? "missing"}`);
  }
}

for (let offset = 0; offset < urls.length; offset += 8) {
  await Promise.all(urls.slice(offset, offset + 8).map(checkPage));
}
console.log(`Verified ${urls.length} sitemap URLs on ${origin}: HTTP 200, canonical, and llms.txt.`);
