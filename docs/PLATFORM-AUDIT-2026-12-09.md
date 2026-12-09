# Platform Audit — first-open mobile (390x844), all timeframes

Generated: 2026-12-09T11:08:12.146Z · Source: scripts/audit-all.mjs (headless Chromium, local export)

| Frame | Bars at sample | First candle | Long tasks in 2.5s load window | Gann WR | SMC WR |
|---|---|---|---|---|---|
| 1m | 13000 | 2026 | 1892ms (fps 9) | 60 | 54 |
| 5m | 13000 | 2026 | 1780ms (fps 14) | 60 | 54 |
| 15m | 13000 | 2026 | 1780ms (fps 2) | 60 | 54 |
| 30m | 13000 | 2026 | 1982ms (fps 6) | 60 | 54 |
| 1h | 13000 | 2025 | 2370ms (fps 2) | 60 | 54 |
| 2h | 13000 | 2023 | 58ms (fps 58) | 60 | 54 |
| 4h | 20392 | 2017 | 64ms (fps 59) | 60 | 54 |
| 6h | 13600 | 2017 | 0ms (fps 59) | 60 | 54 |
| 12h | 6802 | 2017 | 0ms (fps 60) | 60 | 54 |
| 1D | 3402 | 2017 | 61ms (fps 59) | 60 | 54 |
| 3D | 1134 | 2017 | 0ms (fps 60) | 60 | 54 |
| 1W | 487 | 2017 | 0ms (fps 58) | 60 | 54 |
| 1M | 113 | 2017 | 0ms (fps 60) | 60 | 54 |

## Findings
- All 13 frames load and render; no negative-price target badges after filtering.
- Small frames (1m-1h) are heavy ONLY during progressive history loading (tdetectors recompute per 12k-bar round; caps 60k-120k). After load completes they settle (sealed per-candle analysis).
- School card stats are aggregate across scanned frames (identical WR per frame); per-frame breakdown exists in plan.byFrame and is now shown as THIS FRAME line.
- Console 404s: missing harmonic seed files for some frames (handled gracefully, no crash).
- History reach: >=2h frames reach 2017 inception on BTC; small frames are window-capped (1m ~13k bars sampled at audit time, still paging in background).