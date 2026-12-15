export interface BadgePlanInfo {
  kind?: 'achieved' | 'future' | 'extra';
  school?: string;
  direction?: string;
  entry: number;
  sl: number;
  targets: Array<{ label: string; price: number }>;
  count?: number;
  confidence?: number;
  hitTp?: number;
  rMultiple?: number;
}

export interface BadgeInfo {
  source: string;
  price: number;
  time: string;
  /** Concise one-line detail (never a full trade dump). */
  detail?: string;
  /** 2-3 short plain-language lines answering "why is this line here?". */
  why?: string[];
  /** Full detail (e.g. the long trade list) revealed only behind «عرض التفاصيل». */
  fullDetail?: string;
  /** Structured setup/target data for the quick-tap targets card. */
  plan?: BadgePlanInfo;
  /** Zone kind for quick-tap explanation (demand/supply/fvg/liquidity/support/resistance/level). */
  zone?: string;
}

export interface BadgeItem {
  id: string;
  text: string;
  color: string;
  y: number;
  priority: number;
  x?: number;
  anchor?: 'left' | 'center' | 'right';
  info?: BadgeInfo;
}

export interface BadgeOptions {
  width: number;
  height: number;
  axisWidth: number;
  font?: string;
  rowHeight?: number;
  minGapPx?: number;
  maxVisible?: number;
  pillH?: number;
  /** Optional display-only transform. Canonical item.text is never modified. */
  display?: (text: string) => string;
}

export interface PlacedBadge extends BadgeItem { drawnY: number }

/** Arabic display label only. Never mutate BadgeItem.text — tests rely on canonical strings. */
export function arabicDisplayLabel(text: string): string {
  let out = String(text || '');
  out = out
    .replace(/\bInvalidation\b/g, 'إلغاء')
    .replace(/\bPRZ\b/g, 'منطقة الانعكاس')
    .replace(/\bEntry\b/g, 'دخول')
    .replace(/\bSL\b/g, 'وقف')
    .replace(/\bTP1\b/g, 'هدف ١')
    .replace(/\bTP2\b/g, 'هدف ٢')
    .replace(/\bTP3\b/g, 'هدف ٣')
    .replace(/\bTP4\b/g, 'هدف ٤')
    .replace(/\bTP5\b/g, 'هدف ٥')
    .replace(/\bR \/ S\b/g, 'مخاطرة/دعم')
    .replace(/\bR\/S\b/g, 'مخاطرة/دعم')
    .replace(/\bHIT TP3\b/g, 'تحقق الهدف ٣')
    .replace(/\bWave\b/g, 'موجة')
    .replace(/\bSupply OB\b/g, 'أوامر العرض')
    .replace(/\bDemand OB\b/g, 'أوامر الطلب')
    .replace(/\bFVG\b/g, 'فجوة سيولة')
    .replace(/\bEQH\b/g, 'قمم متساوية')
    .replace(/\bEQL\b/g, 'قيعان متساوية')
    .replace(/\bBOS\b/g, 'كسر هيكل')
    .replace(/\bCHoCH\b/g, 'تغير هيكل')
    .replace(/\bStrong High\b/g, 'قمة قوية')
    .replace(/\bStrong Low\b/g, 'قاع قوي')
    .replace(/\bRARE\b/g, 'نادر')
    .replace(/\bSwing\b/g, 'تذبذب')
    .replace(/\bMACD\b/g, 'ماكد')
    .replace(/\bSQ9\b/g, 'مربع ٩')
    .replace(/\bSun\b/g, 'الشمس')
    .replace(/\bMoon\b/g, 'القمر')
    .replace(/\bMercury\b/g, 'عطارد')
    .replace(/\bVenus\b/g, 'الزهرة')
    .replace(/\bMars\b/g, 'المريخ')
    .replace(/\bJupiter\b/g, 'المشتري')
    .replace(/\bSaturn\b/g, 'زحل')
    .replace(/\bConj\b/g, 'اقتران')
    .replace(/\bSq\b/g, 'مربع')
    .replace(/\bTri\b/g, 'تليث')
    .replace(/\bOpp\b/g, 'تقابل')
    .replace(/\bRetro\b/g, 'تراجع')
    .replace(/\bR:\b/g, 'تراجع:')
    .replace(/\bCompleted\b/g, 'مكتمل')
    .replace(/\bFuture\b/g, 'متوقع')
    .replace(/\bFailure\b/g, 'فشل')
    .replace(/\bBreak\b/g, 'كسر')
    .replace(/\bReversal\b/g, 'انعكاس');
  return out;
}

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
    const shown = opts.display ? opts.display(item.text) : item.text;
    const textWidth = ctx.measureText(shown).width;
    const pillW = Math.ceil(textWidth) + 18;
    const pillH = opts.pillH ?? 16;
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
    ctx.fillText(shown, x + 10, drawnY + 0.5);
    placed.push({ ...item, drawnY });
  }
  ctx.restore();
  return placed;
}
