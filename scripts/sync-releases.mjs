import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const CONSTANTS_PATH = path.join(ROOT_DIR, "src", "constants", "index.js");
const OUTPUT_PATH = path.join(ROOT_DIR, "public", "releases.json");

const DEFAULT_REPOS = [
  "Srishanth-023/Charm-Hangly",
  "Srishanth-023/TrackX",
  "Srishanth-023/quirewise",
];

const REQUEST_HEADERS = {
  "User-Agent": "Portfolio-Release-Sync",
};

const extractReposFromConstants = async () => {
  try {
    const content = await fs.readFile(CONSTANTS_PATH, "utf8");
    const matches = [...content.matchAll(/repoUrl:\s*["']https:\/\/github\.com\/([^/"']+\/[^/"']+)["']/g)];
    const slugs = [...new Set(matches.map((m) => m[1].replace(/\.git$/i, "")))];
    return slugs.length > 0 ? slugs : DEFAULT_REPOS;
  } catch {
    return DEFAULT_REPOS;
  }
};

const fetchFromGitHubApi = async (slug) => {
  const headers = {
    ...REQUEST_HEADERS,
    Accept: "application/vnd.github+json",
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`https://api.github.com/repos/${slug}/releases?per_page=15`, {
    headers,
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`GitHub API HTTP ${res.status}`);
  }

  const data = await res.json();
  if (!Array.isArray(data)) {
    throw new Error("GitHub API returned non-array payload");
  }

  return data
    .filter((release) => !release?.draft && !release?.prerelease)
    .map((release) => ({
      tag_name: release.tag_name,
      published_at: release.published_at || null,
      assets: Array.isArray(release.assets)
        ? release.assets.map((asset) => ({
            name: asset.name,
            browser_download_url: asset.browser_download_url,
            size: asset.size || 0,
          }))
        : [],
    }));
};

const fetchAssetSizeViaHead = async (url) => {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      headers: REQUEST_HEADERS,
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });
    const length = Number(res.headers.get("content-length") || 0);
    return Number.isFinite(length) && length > 0 ? length : 0;
  } catch {
    return 0;
  }
};

const fetchExpandedAssets = async (slug, tag) => {
  const res = await fetch(
    `https://github.com/${slug}/releases/expanded_assets/${encodeURIComponent(tag)}`,
    {
      headers: REQUEST_HEADERS,
      signal: AbortSignal.timeout(15000),
    }
  );
  if (!res.ok) {
    throw new Error(`expanded_assets HTTP ${res.status}`);
  }

  const html = await res.text();
  const blocks = html.split(/<li\b/i).slice(1);
  const assets = [];

  for (const block of blocks) {
    const linkMatch = block.match(
      new RegExp(`href="(\\/${slug.replace("/", "\\/")}\\/releases\\/download\\/[^"]+)"`, "i")
    );
    if (!linkMatch) continue;

    const relativeUrl = linkMatch[1];
    const browserDownloadUrl = `https://github.com${relativeUrl}`;
    const rawName = relativeUrl.split("/").pop() || "";
    const name = decodeURIComponent(rawName);
    if (!name) continue;

    const sizeMatch = block.match(/>\s*(\d+(?:\.\d+)?\s*(?:Bytes|KB|MB|GB))\s*</i);
    const sizeLabel = sizeMatch ? sizeMatch[1].replace(/\s+/g, " ").trim() : null;
    const size = sizeLabel ? 0 : await fetchAssetSizeViaHead(browserDownloadUrl);

    assets.push({
      name,
      browser_download_url: browserDownloadUrl,
      size,
      ...(sizeLabel ? { sizeLabel } : {}),
    });
  }

  return assets;
};

const fetchFromAtomFallback = async (slug) => {
  const res = await fetch(`https://github.com/${slug}/releases.atom`, {
    headers: REQUEST_HEADERS,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`releases.atom HTTP ${res.status}`);
  }

  const xml = await res.text();
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 12);
  const tags = [];

  for (const match of entries) {
    const entry = match[1];
    const linkMatch = entry.match(/href="https:\/\/github\.com\/[^"]+\/releases\/tag\/([^"]+)"/);
    if (!linkMatch) continue;
    const tag = decodeURIComponent(linkMatch[1]);
    const updatedMatch = entry.match(/<updated>([^<]+)<\/updated>/);
    tags.push({
      tag,
      published_at: updatedMatch ? updatedMatch[1] : null,
    });
  }

  const releases = [];
  for (const { tag, published_at } of tags) {
    try {
      const assets = await fetchExpandedAssets(slug, tag);
      releases.push({
        tag_name: tag,
        published_at,
        assets,
      });
    } catch {
      // Skip unreadable tag assets and continue
    }
  }

  if (releases.length === 0) {
    throw new Error("No releases parsed from Atom fallback");
  }

  return releases;
};

const readExistingSnapshot = async () => {
  try {
    const raw = await fs.readFile(OUTPUT_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && parsed.repos ? parsed.repos : {};
  } catch {
    return {};
  }
};

const main = async () => {
  const slugs = await extractReposFromConstants();
  const existingRepos = await readExistingSnapshot();
  const repos = { ...existingRepos };
  let updatedCount = 0;

  await Promise.all(
    slugs.map(async (slug) => {
      try {
        repos[slug] = await fetchFromGitHubApi(slug);
        updatedCount += 1;
        console.log(`[sync-releases] ${slug}: synced via GitHub API (${repos[slug].length} releases)`);
      } catch (apiError) {
        try {
          repos[slug] = await fetchFromAtomFallback(slug);
          updatedCount += 1;
          console.log(
            `[sync-releases] ${slug}: synced via Atom fallback (${repos[slug].length} releases, API: ${apiError.message})`
          );
        } catch (fallbackError) {
          console.warn(
            `[sync-releases] ${slug}: kept existing snapshot (${fallbackError.message})`
          );
        }
      }
    })
  );

  if (updatedCount > 0 || Object.keys(repos).length > 0) {
    await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
    await fs.writeFile(
      OUTPUT_PATH,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          repos,
        },
        null,
        2
      ) + "\n",
      "utf8"
    );
  }
};

main().catch((err) => {
  console.warn(`[sync-releases] Non-fatal error: ${err.message}`);
  process.exit(0);
});
