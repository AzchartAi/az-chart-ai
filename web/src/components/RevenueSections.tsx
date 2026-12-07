'use client';

import AdSlot from '@/components/AdSlot';

type Translate = (key: string) => string;

const PARTNERS = [
  { id: 'binance', label: 'BINANCE', rank: '01', logo: '/app-next/partners/binance.svg', url: 'https://www.binance.com/en/affiliate' },
  { id: 'bybit', label: 'BYBIT', rank: '02', logo: '/app-next/partners/bybit.svg', url: 'https://www.bybit.com/en-US/affiliate' },
  { id: 'okx', label: 'OKX', rank: '03', logo: '/app-next/partners/okx.svg', url: 'https://www.okx.com/affiliate' },
];

const CRYPTO = ['USDT', 'BTC', 'ETH', 'BNB'];

/** Monetization surfaces: exchange affiliates, private VIP group and crypto checkout. */
export default function RevenueSections({ t }: { t: Translate }) {
  return (
    <>
      <section className="obsidian-section" id="affiliate">
        <img className="partner-ambient" src="/app-next/brand/inspiration/insp-03.jpg" alt="" aria-hidden="true" loading="lazy" />
        <div className="obsidian-section-head" data-reveal="true">
          <span className="obsidian-kicker">⌁</span>
          <h2>{t('rev.affiliate.title')}</h2>
          <p>{t('rev.affiliate.subtitle')}</p>
        </div>
        <div className="partner-marquee" data-affiliate-links="true">
          <div className="partner-track">
            {[...PARTNERS, ...PARTNERS].map((partner, index) => (
              <a
                key={`${partner.id}-${index}`}
                className="partner-bubble glass-3d"
                data-affiliate={partner.id}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={partner.label}
              >
                <span className="partner-solar-halo" aria-hidden="true" />
                <img src={partner.logo} alt={partner.label} width="64" height="64" />
                <svg className="partner-spark" viewBox="0 0 54 16" aria-hidden="true" preserveAspectRatio="none">
                  <polyline points="0,12 8,9 16,11 24,5 32,7 40,3 48,6 54,2" fill="none" stroke={index % 2 ? '#34d399' : '#f5c542'} strokeWidth="1.4" />
                </svg>
                <span className="partner-name" translate="no">{partner.label}</span>
              </a>
            ))}
          </div>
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
