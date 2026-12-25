/*
 * Shard Works Studios — live release info.
 *
 * Each download row carries the release that was current when the site was
 * published, so it works with JavaScript off or when GitHub rate-limits a
 * visitor. On load, this asks GitHub's public API for newer releases and
 * updates the version, date, size and direct download links in place.
 */

const RELEASES = [
  {
    id: "obst",
    repo: "Shard-Works-Studios/Off-Brand-Stream-Tools-Releases",
    tagPrefix: "broadcaster-alpha-",
    files: { download: /\.AppImage$/i },
  },
  {
    id: "shardfall",
    repo: "Shard-Works-Studios/Shardfall-Releases",
    tagPrefix: "v",
    files: {
      "download-windows": /^ShardfallLauncher\.exe$/i,
      "download-linux": /^ShardfallLauncher\.x86_64$/i,
    },
  },
  {
    id: "chatterbox",
    repo: "Shard-Works-Studios/Off-Brand-Stream-Tools-Releases",
    tagPrefix: "chatterbox-",
    files: { download: /^Chatterbox-.*\.AppImage$/i },
  },
];

const versionParts = (tag) => (String(tag).match(/\d+(?:\.\d+)*/)?.[0] ?? "").split(".").map(Number);

function compareVersions(a, b) {
  const va = versionParts(a);
  const vb = versionParts(b);
  for (let i = 0; i < Math.max(va.length, vb.length); i++) {
    const diff = (va[i] || 0) - (vb[i] || 0);
    if (diff) return diff;
  }
  return 0;
}

const formatMB = (bytes) => (bytes / (1024 * 1024)).toFixed(1) + " MB";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Chicago",
  });

function newestRelease(releases, prefix) {
  return releases
    .filter((r) => !r.draft && r.tag_name.startsWith(prefix))
    .sort((a, b) => compareVersions(b.tag_name, a.tag_name))[0];
}

async function refresh(product) {
  const row = document.querySelector('[data-release="' + product.id + '"]');
  if (!row) return;

  const res = await fetch("https://api.github.com/repos/" + product.repo + "/releases?per_page=30", {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) return;

  const release = newestRelease(await res.json(), product.tagPrefix);
  if (!release) return;

  const assets = {};
  for (const [field, pattern] of Object.entries(product.files)) {
    const asset = release.assets.find((a) => pattern.test(a.name));
    if (!asset) return; // keep the baked-in release if an expected file is missing
    assets[field] = asset;
  }

  for (const [field, asset] of Object.entries(assets)) {
    const link = row.querySelector('[data-field="' + field + '"]');
    if (link) link.href = asset.browser_download_url;
  }

  const version = row.querySelector('[data-field="version"]');
  if (version) {
    const stage = version.querySelector(".stage");
    version.textContent = versionParts(release.tag_name).join(".");
    if (stage) version.append(" ", stage);
  }

  const date = row.querySelector('[data-field="date"]');
  if (date && release.published_at) date.textContent = formatDate(release.published_at);

  const size = row.querySelector('[data-field="size"]');
  if (size) size.textContent = Object.values(assets).map((a) => formatMB(a.size)).join(" / ");

  const sizeWindows = row.querySelector('[data-field="size-windows"]');
  if (sizeWindows && assets["download-windows"]) sizeWindows.textContent = formatMB(assets["download-windows"].size);

  const sizeLinux = row.querySelector('[data-field="size-linux"]');
  if (sizeLinux && assets["download-linux"]) sizeLinux.textContent = formatMB(assets["download-linux"].size);
}

for (const product of RELEASES) {
  refresh(product).catch(() => {
    /* Network or rate-limit error: the baked-in release stays in place. */
  });
}
