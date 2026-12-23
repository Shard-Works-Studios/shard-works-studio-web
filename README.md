# Shard Works Studios — Official Site

Static site for Shard Works Studios: Off-Brand Studio (website and downloads), Shardfall, OBSTcut, games, and channels.

- Plain HTML, CSS and vanilla JavaScript. No build step, no dependencies.
- Fonts (Space Grotesk, JetBrains Mono) and the shard logo are self-hosted in `assets/`.
- `app.js` refreshes each download's version, date, size and direct link from GitHub's public Releases API. The HTML already contains the release that was current at publish time, so downloads still work without JavaScript or when GitHub rate-limits a visitor.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page content and baked-in release fallbacks |
| `styles.css` | All styling |
| `app.js` | Live release lookup |
| `assets/` | Logo mark, favicon, fonts |
| `vercel.json` | Static hosting settings |

## Local preview

    python3 -m http.server 8000
