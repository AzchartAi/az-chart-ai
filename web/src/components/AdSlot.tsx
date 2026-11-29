'use client';

import { useEffect } from 'react';

interface Props {
  slot: string;
  network?: 'ezoic' | 'adsterra';
}

/** AdSense alternative slot. The external script is injected only when an ID is configured. */
export default function AdSlot({ slot, network = 'ezoic' }: Props) {
  useEffect(() => {
    const id = process.env.NEXT_PUBLIC_EZOIC_ID || process.env.NEXT_PUBLIC_ADSTERRA_ID;
    if (!id || document.getElementById(`ad-script-${network}`)) return;
    const script = document.createElement('script');
    script.id = `ad-script-${network}`;
    script.async = true;
    script.src = network === 'ezoic'
      ? `https://cdn.ezoic.net/cs/${id}.js`
      : `https://www.adsterra.com/js/${id}.js`;
    document.head.appendChild(script);
  }, [network]);

  return (
    <aside
      className="ad-slot"
      data-ad-slot={slot}
      data-ad-network={network}
      aria-hidden="true"
    >
      <span>ADVERTISEMENT</span>
    </aside>
  );
}
