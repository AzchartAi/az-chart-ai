'use client';

import AdSlot from '@/components/AdSlot';

type Translate = (key: string) => string;

const PARTNERS = [
  { id: 'binance', label: 'BINANCE', url: 'https://www.binance.com/en/affiliate' },
  { id: 'bybit', label: 'BYBIT', url: 'https://www.bybit.com/en-US/affiliate' },
  { id: 'okx', label: 'OKX', url: 'https://www.okx.com/affiliate' },
];

const CRYPTO = ['USDT', 'BTC', 'ETH', 'BNB'];

/** Monetization surfaces: exchange affiliates, private VIP group and crypto checkout. */
export default function RevenueSections({ t }: { t: Translate }) {
  return (
    <>
      <section className="obsidian-section" id="affiliate">
        <div className="obsidian-section-head" data-reveal="true">
          <span className="obsidian-kicker">⌁</span>
          <h2>{t('rev.affiliate.title')}</h2>
          <p>{t('rev.affiliate.subtitle')}</p>
        </div>
        <div className="revenue-grid" data-affiliate-links="true">
          {PARTNERS.map((partner) => (
            <a
              key={partner.id}
              className="revenue-card glass-3d tilt-card"
              data-affiliate={partner.id}
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <b translate="no">{partner.label}</b>
              <span translate="no">↗</span>
            </a>
          ))}
        </div>
        <p className="revenue-disclosure" translate="no" data-affiliate-disclosure="true">{t('rev.disclosure')}</p>
      </section>

      <section className="obsidian-section" id="vip">
        <div className="revenue-lock-grid">
          <article className="revenue-card glass-3d" data-vip-lock="true">
            <span className="revenue-lock-badge" translate="no">🔒 VIP</span>
            <h2>{t('rev.vip.title')}</h2>
            <p>{t('rev.vip.subtitle')}</p>
            <div className="vip-offer-line" translate="no">
              <span className="anchor-price">$29</span>
              <b className="vip-offer-price">$0</b>
              <span className="vip-offer-badge" data-vip-offer="true">VIP DEMO</span>
            </div>
            <a className="obsidian-cta gold-3d" href="/app-next/vip/" data-vip-cta="true">{t('rev.vip.cta')}</a>
          </article>
          <article className="revenue-card glass-3d" data-crypto-card="true">
            <span className="revenue-lock-badge" translate="no">₿</span>
            <h2>{t('rev.crypto.title')}</h2>
            <p>{t('rev.crypto.subtitle')}</p>
            <div className="crypto-chips" translate="no">
              {CRYPTO.map((coin) => <span key={coin} data-crypto={coin}>{coin}</span>)}
            </div>
            <a className="obsidian-cta obsidian-cta-glass glass-3d" href="/app-next/checkout/" data-checkout-cta="true">{t('rev.crypto.cta')}</a>
          </article>
        </div>
        <AdSlot slot="landing-mid" />
      </section>
    </>
  );
}
