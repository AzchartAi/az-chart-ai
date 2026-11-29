---
name: financial-ui-patterns
description: Institutional trading UI standards for clean price scales, zero chart-label clutter, and unambiguous risk/reward presentation.
---

# Financial UI Patterns

Use these rules when building trading surfaces such as AZ Chart.ai.

## Price scale
- Keep the right price scale bound to candles only.
- Every overlay series must use `autoscaleInfoProvider: () => null`.
- Never let badges, tags or heatmap labels change the visible price range.

## Label clutter
- Resolve label collisions vertically with an 18px minimum row box.
- Show at most 3 signal badges in a dense area; aggregate the rest.
- Every price label must use the instrument's effective unit and fixed decimals.

## Institutional hierarchy
- Entry, SL and TP levels use separate, stable colours: blue / coral / emerald.
- Risk is always expressed as R:R plus absolute currency risk when available.
- Past verified results must be visually separated from future projections.

## Mobile
- Charts keep at least 60% of the viewport height.
- Controls must be reachable with one thumb and never cover the price scale.
