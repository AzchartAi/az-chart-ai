'use client';

import { useState } from 'react';

const STAGES = [
  { id: 'analyze', title: 'تحليل', caption: '5 مدارس + 3 وحدات مؤسسية', glyph: '⌁' },
  { id: 'confluence', title: 'توافق', caption: '75%–99% توافق ذكي', glyph: '✦' },
  { id: 'execute', title: 'تسجيل / محاكاة', caption: 'تسجيل يدوي + محاكاة $100K · لا أوامر بروكر', glyph: '➜' },
] as const;

export default function TradePipeline() {
  const [active, setActive] = useState<string>('confluence');

  return (
    <section className="trade-pipeline four-d-card" data-trade-pipeline dir="rtl">
      <div className="pipeline-head">
        <p className="orbital-kicker">خط أنابيب الصفقة</p>
        <h2>تحليل ← توافق ← تسجيل / محاكاة</h2>
      </div>
      <div className="pipeline-track">
        {STAGES.map((stage, index) => (
          <div className="pipeline-unit" key={stage.id}>
            <button
              type="button"
              className={`pipeline-stage ${active === stage.id ? 'is-active' : ''}`}
              data-pipeline-stage={stage.id}
              onClick={() => setActive(stage.id)}
              onMouseEnter={() => setActive(stage.id)}
            >
              <span className="pipeline-glyph" translate="no">{stage.glyph}</span>
              <b>{stage.title}</b>
              <small>{stage.caption}</small>
            </button>
            {index < STAGES.length - 1 && <span className="pipeline-beam" aria-hidden="true" />}
          </div>
        ))}
      </div>
      <div className="pipeline-readout" data-pipeline-readout>
        {STAGES.find((stage) => stage.id === active)?.caption}
      </div>
    </section>
  );
}
