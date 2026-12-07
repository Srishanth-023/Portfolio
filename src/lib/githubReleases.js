const CACHE_KEY = "portfolio_github_releases_v1";
const CACHE_TTL_MS = 10 * 60 * 1000;

export const extractRepoSlug = (repoUrl) => {
  if (!repoUrl) return null;
  const match = repoUrl.match(/github\.com\/([^/]+\/[^/]+?)(?:\.git|\/)?$/i);
  return match ? match[1] : null;
};

export const formatFileSize = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return null;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const extractVersion = (assetName, tagName) => {
  const assetMatch = assetName?.match(/(?:^|[-_])v?(\d+\.\d+\.\d+)(?=$|[-_.])/i);
  if (assetMatch) return `v${assetMatch[1]}`;

  const tagMatch = tagName?.match(/v?(\d+\.\d+\.\d+)/i);
  if (tagMatch) return `v${tagMatch[1]}`;

  return tagName || null;
};

const sortStableReleasesDesc = (releases) =>
  [...releases]
    .filter((rel) => rel && !rel.draft && !rel.prerelease && Array.isArray(rel.assets))
    .sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));

const findLatestAssetMatch = (releases, matcher) => {
  if (!matcher) return null;

  for (const release of releases) {
    const asset = release.assets.find((item) => matcher.test(item.name));
    if (asset) {
      return {
        url: asset.browser_download_url,
        size: formatFileSize(asset.size),
        version: extractVersion(asset.name, release.tag_name),
      };
    }
  }
  return null;
};

export const hydrateProductsWithReleases = (baseProducts, releasesByRepo) =>
  baseProducts.map((product) => {
    const slug = extractRepoSlug(product.repoUrl);
    const repoReleases = slug ? releasesByRepo[slug] : null;
    if (!repoReleases?.length) return product;

    const sortedReleases = sortStableReleasesDesc(repoReleases);
    let latestMatchedVersion = null;

    const updatedDownloads = product.downloads.map((build) => {
      const match = findLatestAssetMatch(sortedReleases, build.assetPattern);
      if (!match) return build;

      if (!latestMatchedVersion && match.version) {
        latestMatchedVersion = match.version;
      }

      return {
        ...build,
        url: match.url || build.url,
        size: match.size || build.size,
      };
    });

    return {
      ...product,
      version: latestMatchedVersion || product.version,
      downloads: updatedDownloads,
    };
  });

const readCache = () => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.timestamp || Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      return null;
    }
    return parsed.data || null;
  } catch {
    return null;
  }
};

const writeCache = (data) => {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), data })
    );
  } catch {
    // Ignore storage quota or private browsing failures.
  }
};

export const fetchReleasesForProducts = async (baseProducts, signal) => {
  const cached = readCache();
  if (cached) {
    return hydrateProductsWithReleases(baseProducts, cached);
  }

  const slugs = [
    ...new Set(baseProducts.map((p) => extractRepoSlug(p.repoUrl)).filter(Boolean)),
  ];

  const entries = await Promise.all(
    slugs.map(async (slug) => {
      try {
        const res = await fetch(
          `https://api.github.com/repos/${slug}/releases?per_page=10`,
          {
            signal,
            headers: { Accept: "application/vnd.github+json" },
          }
        );
        if (!res.ok) return [slug, null];
        const json = await res.json();
        return [slug, Array.isArray(json) ? json : null];
      } catch {
        return [slug, null];
      }
    })
  );

  const releasesByRepo = Object.fromEntries(
    entries.filter(([, releases]) => Boolean(releases))
  );

  if (Object.keys(releasesByRepo).length > 0) {
    writeCache(releasesByRepo);
  }

  return hydrateProductsWithReleases(baseProducts, releasesByRepo);
};
