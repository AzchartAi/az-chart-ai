export interface BadgeItem {
  id: string;
  text: string;
  color: string;
  y: number;
  priority: number;
  x?: number;
  anchor?: 'left' | 'center' | 'right';
  info?: { source: string; price: number; time: string; detail?: string };
}

export interface BadgeOptions {
  width: number;
  height: number;
  axisWidth: number;
  font?: string;
  rowHeight?: number;
  minGapPx?: number;
  maxVisible?: number;
}

export interface PlacedBadge extends BadgeItem { drawnY: number }

/**
 * Places compact badges inside the chart area with a strict 18px vertical bounding box.
 * Higher priority labels win; colliding lower priority labels are shifted or hidden.
 */
export function placeBadges(ctx: CanvasRenderingContext2D, items: BadgeItem[], opts: BadgeOptions): PlacedBadge[] {
  const rowHeight = opts.rowHeight ?? opts.minGapPx ?? 18;
  const font = opts.font ?? '11px Tahoma, Arial';
  const maxVisible = opts.maxVisible ?? Math.max(1, Math.floor((opts.height - 20) / rowHeight));
  ctx.save();
  ctx.font = font;
  const occupied = new Set<number>();
  const placed: PlacedBadge[] = [];

  const sorted = [...items].sort((a, b) => b.priority - a.priority || a.y - b.y);
  for (const item of sorted) {
    if (placed.length >= maxVisible) break;
    if (!Number.isFinite(item.y)) continue;
    const y = Math.max(rowHeight, Math.min(opts.height - rowHeight, item.y));
    const preferred = Math.round(y / rowHeight);
    let slot: number | null = null;
    for (let offset = 0; offset < 14; offset++) {
      for (const delta of offset === 0 ? [0] : [-offset, offset]) {
        const candidate = preferred + delta;
        if (candidate < 1 || candidate > Math.floor(opts.height / rowHeight) - 1) continue;
        if (!occupied.has(candidate)) { slot = candidate; break; }
      }
      if (slot != null) break;
    }
    if (slot == null) continue;
    occupied.add(slot);
    const drawnY = slot * rowHeight;
    const textWidth = ctx.measureText(item.text).width;
    const pillW = Math.ceil(textWidth) + 18;
    const pillH = 16;
    const edgeX = Math.max(4, opts.width - opts.axisWidth - 10 - pillW);
    let x = edgeX;
    const inlineX = item.x;
    if (typeof inlineX === 'number' && Number.isFinite(inlineX)) {
      const drawX = item.anchor === 'center'
        ? inlineX - pillW / 2
        : item.anchor === 'right'
          ? inlineX - pillW
          : inlineX + 6;
      x = Math.max(4, Math.min(edgeX, drawX));
    }
    const top = drawnY - pillH / 2;

    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, top, pillW, pillH, 5);
    else ctx.rect(x, top, pillW, pillH);
    ctx.fillStyle = 'rgba(9,13,28,.92)';
    ctx.fill();
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = item.color;
    ctx.fillRect(x + 3, top + 3, 3, pillH - 6);
    ctx.fillStyle = '#e8ecff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.text, x + 10, drawnY + 0.5);
    placed.push({ ...item, drawnY });
  }
  ctx.restore();
  return placed;
}
