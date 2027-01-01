"use strict";
/**
 * Realistic paper-execution engine (pure, erasable types, no React/network).
 *
 * Audit findings this closes:
 *  - TP/SL used to fill at the exact level with zero costs; now exits apply
 *    exchange fee (5 bps/side) + spread/slippage on market exits, respect
 *    intrabar high/low, and fill gaps at the worse open.
 *  - Pending orders only checked the last print and never expired; now they
 *    use candle high/low when available, fill at limit-or-better, and expire.
 *  - No margin reservation / correlation awareness; now orders reserve margin
 *    and batch sizing is correlation-cluster capped (allAtOnce.ts).
 *  - Trailing was a single unarmed distance; now it is a small state machine:
 *    pending -> open -> trail armed at +1R (stop to breakeven) -> trail by
 *    trailDist -> closed (TP/SL/Manual/Expired).
 *
 * All functions are deterministic and testable under plain node.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PAPER_PENDING_TTL_MS = exports.DEFAULT_PAPER_LEVERAGE = exports.PAPER_MARKET_ADVERSE_BPS = exports.PAPER_SLIPPAGE_BPS_TOTAL = exports.PAPER_SPREAD_BPS_TOTAL = exports.PAPER_FEE_BPS_PER_SIDE = void 0;
exports.demoMultiplier = demoMultiplier;
exports.demoEffectiveLots = demoEffectiveLots;
exports.orderNotional = orderNotional;
exports.applyMarketImpact = applyMarketImpact;
exports.paperFee = paperFee;
exports.demoOrderPnl = demoOrderPnl;
exports.orderMargin = orderMargin;
exports.usedMargin = usedMargin;
exports.canReserveMargin = canReserveMargin;
exports.stepPaperOrder = stepPaperOrder;
exports.closePaperOrder = closePaperOrder;
exports.correlationFromCloses = correlationFromCloses;
exports.PAPER_FEE_BPS_PER_SIDE = 5;
exports.PAPER_SPREAD_BPS_TOTAL = 2;
exports.PAPER_SLIPPAGE_BPS_TOTAL = 4;
/** Market orders cross half the spread + half the slippage allowance. */
exports.PAPER_MARKET_ADVERSE_BPS = (exports.PAPER_SPREAD_BPS_TOTAL + exports.PAPER_SLIPPAGE_BPS_TOTAL) / 2;
exports.DEFAULT_PAPER_LEVERAGE = 10;
/** Default limit-order lifetime (48h). */
exports.PAPER_PENDING_TTL_MS = 48 * 60 * 60 * 1000;
function demoMultiplier(symbol) {
    const s = symbol.toLowerCase();
    if (s.includes('gold') || s.includes('xau'))
        return 100;
    if (s.includes('btc'))
        return 1;
    if (s.includes('eth'))
        return 10;
    if (s.includes('sol'))
        return 100;
    return 1000;
}
/** Effective lots snapshot: mult mode => sizeValue × 0.01 lots; legacy = order.lot. */
function demoEffectiveLots(order) {
    if (order.sizeMode === 'mult')
        return Math.max(0, (Number(order.sizeValue) || 1) * 0.01);
    return Number(order.lot) || 0;
}
function orderNotional(order, price) {
    if (!(price > 0) || !Number.isFinite(price))
        return 0;
    return demoEffectiveLots(order) * demoMultiplier(order.symbol) * price;
}
function adverseBps() {
    return exports.PAPER_MARKET_ADVERSE_BPS / 1e4;
}
/** Apply adverse market-fill impact: buys pay up, sells receive less. */
function applyMarketImpact(price, side, phase) {
    if (!(price > 0) || !Number.isFinite(price))
        return 0;
    const up = (side === 'buy') === (phase === 'entry');
    return up ? price * (1 + adverseBps()) : price * (1 - adverseBps());
}
function paperFee(order, entryPrice, exitPrice) {
    const feeRate = exports.PAPER_FEE_BPS_PER_SIDE / 1e4;
    return orderNotional(order, entryPrice) * feeRate + orderNotional(order, exitPrice) * feeRate;
}
/**
 * Net P&L at `price`, including estimated fees and market-exit impact.
 * Closed orders store their final net `pnl`; callers should display that
 * directly rather than recomputing it from a stale price.
 */
function demoOrderPnl(order, price, exitKind = 'market') {
    if (!(price > 0) || !Number.isFinite(price) || !(order.entry > 0))
        return 0;
    const exitPrice = exitKind === 'market' ? applyMarketImpact(price, order.side, 'exit') : price;
    const move = order.side === 'buy' ? exitPrice - order.entry : order.entry - exitPrice;
    const gross = move * demoEffectiveLots(order) * demoMultiplier(order.symbol);
    return gross - paperFee(order, order.entry, exitPrice);
}
/** Reserved margin for an order: explicit margin first, else notional / leverage. */
function orderMargin(order) {
    const explicit = Number(order.margin);
    if (Number.isFinite(explicit) && explicit > 0)
        return explicit;
    const lev = Number(order.leverage) > 0 ? Number(order.leverage) : exports.DEFAULT_PAPER_LEVERAGE;
    return orderNotional(order, order.entry) / lev;
}
function usedMargin(orders) {
    return orders.reduce((sum, o) => (o.status === 'closed' ? sum : sum + orderMargin(o)), 0);
}
function canReserveMargin(balance, orders, newMargin) {
    if (!Number.isFinite(newMargin) || newMargin <= 0)
        return false;
    const free = balance - usedMargin(orders);
    return free > 0 && newMargin <= free + 1e-9;
}
function round2(value) {
    return Math.round(value * 100) / 100;
}
function priceFinite(value) {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : null;
}
/**
 * Advance one paper order by one market observation.
 *
 * Conservative intrabar rule: when both TP and SL are inside the same candle,
 * the stop is assumed to fill first. Gap through a stop fills at the open.
 */
function stepPaperOrder(order, market) {
    const mark = priceFinite(market.mark);
    if (!mark)
        return { order, changed: false, realized: 0 };
    const now = Number.isFinite(market.now) && Number(market.now) > 0 ? Number(market.now) : Date.now();
    const high = priceFinite(market.high) ?? mark;
    const low = priceFinite(market.low) ?? mark;
    const open = priceFinite(market.open);
    // ---- pending limit order -------------------------------------------------
    if (order.status === 'pending') {
        if (order.expiresAt && now >= order.expiresAt) {
            return {
                order: {
                    ...order, status: 'closed', closeReason: 'Expired', closePrice: order.entry,
                    pnl: 0, fees: 0, closedAt: now,
                },
                changed: true,
                realized: 0,
                event: 'EXPIRED',
            };
        }
        const limit = order.entry;
        if (!(limit > 0))
            return { order, changed: false, realized: 0 };
        const triggered = order.side === 'buy' ? low <= limit : high >= limit;
        if (!triggered)
            return { order, changed: false, realized: 0 };
        // Limit-or-better: a gap through the limit fills at the better open.
        const fill = order.side === 'buy'
            ? (open != null && open < limit ? open : limit)
            : (open != null && open > limit ? open : limit);
        return {
            order: { ...order, status: 'open', entry: fill, filledAt: now },
            changed: true,
            realized: 0,
            event: 'FILLED',
        };
    }
    if (order.status !== 'open')
        return { order, changed: false, realized: 0 };
    let next = order;
    let changed = false;
    let event;
    // ---- trailing state machine ---------------------------------------------
    const trailDist = Number(next.trailDist);
    if (next.trailing && Number.isFinite(trailDist) && trailDist > 0) {
        const profit = next.side === 'buy' ? mark - next.entry : next.entry - mark;
        if (!next.trailArmed && profit >= trailDist) {
            const breakevenSl = next.side === 'buy' ? Math.max(next.sl, next.entry) : Math.min(next.sl, next.entry);
            next = { ...next, trailArmed: true, sl: breakevenSl };
            changed = true;
            event = 'TRAIL';
        }
        if (next.trailArmed) {
            const candidate = next.side === 'buy' ? mark - trailDist : mark + trailDist;
            const better = next.side === 'buy' ? candidate > next.sl : candidate < next.sl;
            if (better) {
                next = { ...next, sl: candidate };
                changed = true;
                event = 'TRAIL';
            }
        }
    }
    // ---- exits ---------------------------------------------------------------
    const hitTp = next.side === 'buy' ? high >= next.tp1 : low <= next.tp1;
    const hitSl = next.side === 'buy' ? low <= next.sl : high >= next.sl;
    if (!hitTp && !hitSl)
        return { order: next, changed, realized: 0, event };
    const closeReason = hitSl ? 'SL' : 'TP';
    let rawExit;
    if (hitSl) {
        // Gap through stop fills at the open (worse than stop).
        if (next.side === 'buy')
            rawExit = open != null && open < next.sl ? open : next.sl;
        else
            rawExit = open != null && open > next.sl ? open : next.sl;
    }
    else if (next.side === 'buy') {
        rawExit = open != null && open > next.tp1 ? open : next.tp1;
    }
    else {
        rawExit = open != null && open < next.tp1 ? open : next.tp1;
    }
    // Stops are market orders; take-profit is a resting limit order.
    const exitPrice = closeReason === 'SL' ? applyMarketImpact(rawExit, next.side, 'exit') : rawExit;
    const move = next.side === 'buy' ? exitPrice - next.entry : next.entry - exitPrice;
    const gross = move * demoEffectiveLots(next) * demoMultiplier(next.symbol);
    const fees = paperFee(next, next.entry, exitPrice);
    const pnl = round2(gross - fees);
    const closed = {
        ...next,
        status: 'closed',
        closePrice: exitPrice,
        pnl,
        fees: round2(fees),
        closedAt: now,
        closeReason,
    };
    return {
        order: closed,
        changed: true,
        realized: pnl,
        event: closeReason === 'TP' ? 'TP' : 'SL',
    };
}
/** Manual close at a live price (market impact + fees applied). */
function closePaperOrder(order, price, now = Date.now()) {
    if (order.status !== 'open')
        return order;
    const mark = priceFinite(price);
    if (!mark)
        return order;
    const exitPrice = applyMarketImpact(mark, order.side, 'exit');
    const move = order.side === 'buy' ? exitPrice - order.entry : order.entry - exitPrice;
    const gross = move * demoEffectiveLots(order) * demoMultiplier(order.symbol);
    const fees = paperFee(order, order.entry, exitPrice);
    return {
        ...order,
        status: 'closed',
        closePrice: exitPrice,
        pnl: round2(gross - fees),
        fees: round2(fees),
        closedAt: now,
        closeReason: 'Manual',
    };
}
/** Pearson correlation of two close series' simple returns (0 when undefined). */
function correlationFromCloses(a, b) {
    const n = Math.min(a.length, b.length);
    if (n < 4)
        return 0;
    const ra = [];
    const rb = [];
    for (let i = 1; i < n; i += 1) {
        const a0 = Number(a[i - 1]);
        const a1 = Number(a[i]);
        const b0 = Number(b[i - 1]);
        const b1 = Number(b[i]);
        if (!(a0 > 0) || !(a1 > 0) || !(b0 > 0) || !(b1 > 0))
            continue;
        ra.push(a1 / a0 - 1);
        rb.push(b1 / b0 - 1);
    }
    if (ra.length < 3)
        return 0;
    const ma = ra.reduce((s, v) => s + v, 0) / ra.length;
    const mb = rb.reduce((s, v) => s + v, 0) / rb.length;
    let cov = 0;
    let va = 0;
    let vb = 0;
    for (let i = 0; i < ra.length; i += 1) {
        const da = ra[i] - ma;
        const db = rb[i] - mb;
        cov += da * db;
        va += da * da;
        vb += db * db;
    }
    if (!(va > 0) || !(vb > 0))
        return 0;
    const corr = cov / Math.sqrt(va * vb);
    return Math.max(-1, Math.min(1, Math.round(corr * 1000) / 1000));
}
