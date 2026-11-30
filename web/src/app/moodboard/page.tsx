import type { Metadata } from 'next';
import type { CSSProperties } from 'react';

export const metadata: Metadata = {
  title: 'AZ Moodboard — Inspiration Board',
  description: 'Pinterest-style moodboard merging 3D crypto, gold fintech, global growth and cinematic studio aesthetics.',
};

const PALETTE = [
  { name: 'Gold', hex: '#F5C542' },
  { name: 'Cream', hex: '#FDE68A' },
  { name: 'Deep navy', hex: '#0B1220' },
  { name: 'Cyan', hex: '#38BDF8' },
  { name: 'Emerald', hex: '#34D399' },
  { name: 'Crimson', hex: '#FB3B53' },
];

const REFERENCES = [
  { label: '3D Looping Coins Animation', url: 'https://www.pinterest.com/pin/313070611620292520/', tag: 'Pinterest · coins' },
  { label: 'Bitcoin Coin 3D ideas', url: 'https://in.pinterest.com/ideas/bitcoin-coin-3d/936432156768/', tag: 'Pinterest · BTC' },
  { label: 'Bitcoin Orbit 3D icon', url: 'https://craftwork.design/asset/a700b-illustration-bitcoin-orbit-icon', tag: 'Craftwork · orbit' },
  { label: 'Gold Coin Crypto Wallet Hero', url: 'https://we.inc/templates/orbit-web3', tag: 'Template · hero' },
  { label: 'Gold Coin 3D shots', url: 'https://dribbble.com/search/gold-coin-3d', tag: 'Dribbble · gold' },
  { label: '3D Fintech shots', url: 'https://dribbble.com/search/3d-fintech', tag: 'Dribbble · fintech' },
  { label: 'Global Growth visualization', url: 'https://clipart-library.com/clipart/summary-cliparts-13.htm', tag: 'Data · globe' },
  { label: 'Animated Bar Chart + Map', url: 'https://elements.envato.com/business-growth-W6YENJ8', tag: 'Envato · motion' },
  { label: 'Dark room computer setup', url: 'https://mx.pinterest.com/ideas/dark-room-computer-setup/909125006057/', tag: 'Pinterest · studio' },
  { label: '4K gradient inspiration', url: 'https://www.pinterest.com/ideas/4k-gradient/914271016775/', tag: 'Pinterest · gradient' },
  { label: 'Plexus tech background', url: 'https://in.pinterest.com/pin/abstract-plexus-tech-background-with-glowing-blue-lines-and-dots--1112881757904788115', tag: 'Pinterest · nodes' },
  { label: 'Blockchain network wallpapers', url: 'https://wallpapers.com/blockchain-background', tag: 'Wallpapers · blue net' },
  { label: 'Neon Crypto Dashboard', url: 'https://dribbble.com/shots/26769442-Neon-Crypto-Dashboard-Cyberpunk-Trading-Interface', tag: 'Dribbble · HUD' },
  { label: 'Web3 Neon Trading Dashboard', url: 'https://dribbble.com/shots/26269301-Web3-Crypto-Trading-Dashboard-Neon-Dark-Mode-UI-Design', tag: 'Dribbble · neon' },
  { label: 'Dark Neon Dashboard', url: 'https://dribbble.com/shots/24384860-Dark-Neon-Dashboard-Design-for-Crypto-Trading', tag: 'Dribbble · glass' },
  { label: 'Crypto Dashboard Dark Neon', url: 'https://dribbble.com/shots/25670242-Crypto-Dashboard-UI-Dark-Mode-with-Neon-Glow', tag: 'Dribbble · glow' },
];

const COINS = ['B', 'Ξ', '◎', '₿', '◆', '◈', '✕', '⊕', 'Ⓓ', '◎'];

export default function MoodboardPage() {
  return (
    <main className="mb-page" dir="rtl">
      <header className="mb-header">
        <a href="/app-next/" className="mb-back">← AZ Chart.ai</a>
        <span className="mb-kicker">✦ AZ MOODBOARD · 2026</span>
        <h1>زوقك بقى لوحة...</h1>
        <p>دمجت الصور اللي بعتها في أربع رؤى بصرية، ولاقيت نماذج مشابهة من Pinterest وDribbble وBehance. اللوحة دي مصدر إلهام للخطوة الجاية في تصميم المنصة.</p>
        <div className="mb-palette">
          {PALETTE.map((color) => (
            <span key={color.hex} title={color.name} style={{ background: color.hex }}>
              <i>{color.name}</i>
            </span>
          ))}
        </div>
      </header>

      <section className="mb-taste">
        <h2>🎯 Taste Profile</h2>
        <div className="mb-taste-grid">
          <article><b>Dark cinematic base</b><p>خلفية سوداء/ناوي داكنة كخشبة مسرح للذهب والنيون.</p></article>
          <article><b>Glossy 3D objects</b><p>عملات وكورات معدنية لامعة بعمق وانعكاسات Redshift-style.</p></article>
          <article><b>Radial orbit</b><p>مركز ذهبي تحيط به عناصر دوّارة — قريب من فكرة المدارس السبع.</p></article>
          <article><b>Growth data</b><p>أعمدة صاعدة، أسهم ذهبية، شبكة عالمية، وأرقام سلطة.</p></article>
          <article><b>Human touch</b><p>إيد بتلمس المنتج + إحساس حرفية زي بوست zon.</p></article>
          <article><b>Motivational type</b><p>«Own your financial future» / «World-class» — كلمات قصيرة قوية.</p></article>
          <article><b>Node networks</b><p>شبكة عقد زرقاء بخطوط مضيئة وBinary — قريبة من فكرة الـ 7 مدارس المتصلة.</p></article>
          <article><b>Neon HUD dashboards</b><p>دوائر قياس، أشرطة سيان، برتقالي/أخضر على أسود — لغة الـ Stats بتاعتنا.</p></article>
          <article><b>Red / Cyan risk maps</b><p>خريطة عالم بنقاط حمرا وخطوط سيان — مثالية لطبقة السيولة/المخاطر.</p></article>
        </div>
      </section>

      <section className="mb-board" aria-label="Moodboard">
        <article className="mb-card mb-card-wide">
          <div className="mb-art mb-art-orbit" aria-hidden="true">
            <span className="mb-orbit-ring" />
            <span className="mb-orbit-ring mb-orbit-ring-2" />
            <span className="mb-core-coin">₿</span>
            {COINS.map((coin, index) => (
              <span key={index} className="mb-mini-coin" style={{ '--i': index } as CSSProperties}>{coin}</span>
            ))}
          </div>
          <div className="mb-card-body">
            <span className="mb-tag">01 · CRYPTO ORBIT</span>
            <h3>ذهب في المنتصف، عملات في مدار</h3>
            <p>باشرة قوية: central coin + orbiting assets. نقلّها لـ School Selector: مدرسة نشطة في النص و٦ مدارس حولها.</p>
          </div>
        </article>

        <article className="mb-card">
          <div className="mb-art mb-art-stacks" aria-hidden="true">
            <span className="mb-globe" />
            {[0, 1, 2, 3, 4].map((i) => <span key={i} className="mb-stack" style={{ '--i': i } as CSSProperties} />)}
            <span className="mb-growth-arrow">↗</span>
          </div>
          <div className="mb-card-body">
            <span className="mb-tag">02 · GOLD STACKS</span>
            <h3>ثروة + عولمة + نمو</h3>
            <p>أعمدة عملات متصاعدة حول كرة أرضية. نقلّها لـ Hero: أرقام 7 · 180 · 70–99% بصريًا كأعمدة ذهبية.</p>
          </div>
        </article>

        <article className="mb-card">
          <div className="mb-art mb-art-grid" aria-hidden="true">
            <span className="mb-grid-globe" />
            <span className="mb-grid-arrow">➤</span>
            <span className="mb-bars"><i /><i /><i /><i /><i /><i /><i /></span>
            <span className="mb-glyphs">$ € ₿ ¥ £ $ € ₿</span>
          </div>
          <div className="mb-card-body">
            <span className="mb-tag">03 · FINTECH GRID</span>
            <h3>أزرق ذهبي + بيانات</h3>
            <p>شبكة، كرة، سهم صاعد، أعمدة. نقلّها لـ MotionBackdrop كطبقة wave-grid + liquidity nodes.</p>
          </div>
        </article>

        <article className="mb-card">
          <div className="mb-art mb-art-studio" aria-hidden="true">
            <span className="mb-studio-screen">
              <b>Another Opportunity</b>
              <b>to be World-class</b>
            </span>
            <span className="mb-studio-glow" />
          </div>
          <div className="mb-card-body">
            <span className="mb-tag">04 · STUDIO MOOD</span>
            <h3>برتقالي/أخضر على داكن</h3>
            <p>إحساس مساحة عمل سينمائية. نقلّها لـ FAQ/VIP: تدرجات دافئة خلف بطاقة العرض.</p>
          </div>
        </article>

        <article className="mb-card">
          <div className="mb-art mb-art-nodes" aria-hidden="true">
            <svg viewBox="0 0 300 180" preserveAspectRatio="none">
              <g stroke="#38BDF8" strokeWidth="1" opacity=".75">
                <path d="M20 40 L90 20 L150 70 L230 35 L280 90 M90 20 L120 130 L200 150 L280 90 M150 70 L120 130 M150 70 L200 150 M20 40 L120 130" />
              </g>
              {[[20,40],[90,20],[150,70],[230,35],[280,90],[120,130],[200,150]].map(([cx,cy],i) => <circle key={i} cx={cx} cy={cy} r={i%2?5:3} fill={i%2?'#fb3b53':'#7dd3fc'} />)}
            </svg>
            <span className="mb-binary">010010 101101 001101 010111</span>
          </div>
          <div className="mb-card-body">
            <span className="mb-tag">05 · NODE NETWORK</span>
            <h3>عقد مضيئة وخطوط بيانات</h3>
            <p>شبكة زرقاء بعقد حمرا/سيان. نقلّها لـ Heatmap والـ 7 مدارس كعقد متصلة بنواة واحدة.</p>
          </div>
        </article>

        <article className="mb-card">
          <div className="mb-art mb-art-hud" aria-hidden="true">
            <span className="mb-hud-ring"><b>70–99%</b></span>
            <span className="mb-hud-bars"><i /><i /><i /><i /><i /><i /><i /><i /></span>
            <span className="mb-hud-pill mb-hud-pill-cyan">AI FUSION</span>
            <span className="mb-hud-pill mb-hud-pill-green">VERIFIED</span>
          </div>
          <div className="mb-card-body">
            <span className="mb-tag">06 · NEON HUD</span>
            <h3>دوائر قياس + أشرطة نيون</h3>
            <p>أزرق/أخضر/برتقالي على أسود. نقلّها لبطاقة الأداء والـ dock السفلي.</p>
          </div>
        </article>

        <article className="mb-card">
          <div className="mb-art mb-art-risk" aria-hidden="true">
            <span className="mb-risk-dots" />
            <span className="mb-risk-line" />
            <span className="mb-risk-panel mb-risk-panel-a">RISK · 1.2%</span>
            <span className="mb-risk-panel mb-risk-panel-b">LIQUIDITY</span>
          </div>
          <div className="mb-card-body">
            <span className="mb-tag">07 · RISK MAP</span>
            <h3>خريطة عالم حمرا/سيان</h3>
            <p>خطوط منحنية ونقاط ساخنة. نقلّها لطبقة Order Flow والـ Governance.</p>
          </div>
        </article>
      </section>

      <section className="mb-refs">
        <h2>🔗 نماذج مشابهة لقيتها</h2>
        <div className="mb-ref-grid">
          {REFERENCES.map((ref) => (
            <a key={ref.url} href={ref.url} target="_blank" rel="noopener noreferrer">
              <span>{ref.tag}</span>
              <b>{ref.label}</b>
              <i>↗</i>
            </a>
          ))}
        </div>
      </section>

      <footer className="mb-footer">
        <p>إخلاء مسؤولية: الصور الأصلية مملوكة لأصحابها والروابط للإلهام فقط. AZ Chart.ai لا تدّعي ملكيتها.</p>
        <a href="/app-next/">ارجع للمنصة ←</a>
      </footer>
    </main>
  );
}
