'use client';

import { useState } from 'react';
import { SCHOOL_FAMILIES, SUB_SCHOOL_COUNT, type SchoolId } from '@/lib/schools';
import type { SubSchoolStat } from '@/lib/schoolEngine';

interface Props {
  active: SchoolId;
  onSelect: (id: SchoolId) => void;
  onSettings: (id: SchoolId) => void;
  onAnalyze: (id: SchoolId) => void;
  lang: 'ar' | 'en';
  stats: SubSchoolStat[];
}

const AR_FAMILY: Record<SchoolId, string> = {
  gann: 'الزمن والفلك',
  smc: 'المال الذكي والسيولة',
  elliott: 'الموجات',
  harmonics: 'الأنماط التوافقية',
  volume: 'الحجم وتدفق الأوامر',
  priceAction: 'البرايس أكشن والكلاسيكي',
  quant: 'الكمّ والارتباط العالمي',
  omni: 'الدمج الشامل',
};

const AR_SUB: Record<string, string> = {
  'gann-angles': 'زوايا غان ومربع 9',
  astrology: 'الفلك ودورات القمر',
  hurst: 'دورات هيرست الزمنية',
  ict: 'ICT / SMC · بلوكات · FVG · BOS/CHoCH',
  wyckoff: 'وايكوف · الربيع / UTAD',
  seiden: 'مناطق العرض والطلب',
  'elliott-classic': 'إليوت الكلاسيكي 1-2-3-4-5 / A-B-C',
  neowave: 'قواعد NEoWave لجلين نيلي',
  'harmonics-all': 'أنماط PRZ التوافقية',
  'market-profile': 'Market Profile · POC / VAH / VAL',
  heatmap: 'خريطة السيولة وتدفق الأوامر',
  candlesticks: 'البرايس أكشن بالشموع اليابانية',
  classical: 'رأس وكتفين · مثلثات · قنوات',
  dow: 'مراحل سوق نظرية داو',
  'mean-reversion': 'الانعكاس للمتوسط والانحراف المعياري',
  intermarket: 'DXY · الذهب · العوائد · العملات',
};

/** Seven master families containing sixteen sub-schools with strict isolation. */
export default function SchoolsAccordion({ active, onSelect, onSettings, onAnalyze, lang, stats }: Props) {
  const [open, setOpen] = useState<SchoolId | null>('gann');
  const statMap = new Map(stats.map((stat) => [stat.id, stat]));
  return (
    <div
      dir={lang === 'en' ? 'ltr' : 'rtl'}
      className="schools-accordion"
      data-schools-accordion="true"
      data-family-count="7"
      data-sub-school-count={SUB_SCHOOL_COUNT}
    >
      <div className="schools-accordion-head">
        <b>{lang === 'ar' ? 'المدارس السبع · 16 محركاً' : '7 families · 16 engines'}</b>
        <span>{lang === 'ar' ? 'كل مدرسة تعزل الباقي' : 'Each school isolates the rest'}</span>
      </div>
      {SCHOOL_FAMILIES.map((family) => {
        const expanded = open === family.id;
        const isActive = active === family.id;
        return (
          <section
            key={family.id}
            className={`school-family ${isActive ? 'family-active' : ''}`}
            data-family={family.id}
            data-family-active={isActive ? 'true' : 'false'}
          >
            <div className="family-head">
              <button
                type="button"
                className="family-toggle"
                aria-pressed={isActive}
                data-family-toggle={family.id}
                onClick={() => { onSelect(family.id); setOpen(expanded ? null : family.id); }}
              >
                <span className="family-name">{lang === 'ar' ? AR_FAMILY[family.id] : family.label}</span>
                <span className="family-count" translate="no">{family.subSchools.length}</span>
              </button>
              <button
                type="button"
                className="family-icon-button"
                data-family-settings={family.id}
                aria-label={`${family.id} settings`}
                onClick={() => onSettings(family.id)}
              >
                ⚙️
              </button>
              <button
                type="button"
                className="family-ai-button"
                data-family-ai={family.id}
                onClick={() => onAnalyze(family.id)}
              >
                AI
              </button>
            </div>
            {expanded && (
              <div className="family-body">
                {family.subSchools.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`family-sub ${active === item.family ? 'sub-active' : ''}`}
                    data-subschool={item.id}
                    aria-pressed={active === item.family}
                    onClick={() => onSelect(item.family)}
                  >
                    <span translate="no">{lang === 'ar' ? (AR_SUB[item.id] ?? item.label) : item.label}</span>
                    <em data-subschool-count={item.id} translate="no">{statMap.get(item.id)?.setups ?? 0}</em>
                    <i aria-hidden="true">{active === item.family ? '●' : '○'}</i>
                  </button>
                ))}
                {family.patterns && (
                  <div className="harmonic-chips" data-harmonic-forms="true">
                    {family.patterns.map((pattern) => (
                      <span key={pattern} translate="no" data-harmonic-form={pattern}>{pattern}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
