'use client';

import { useMemo, useState } from 'react';

const EVENTS = [
  { id: 'cpi', title: 'مؤشر أسعار المستهلك CPI', at: '2026-11-27T13:30:00Z', kind: 'economic', impact: 'عالي' },
  { id: 'nfp', title: 'تقرير الوظائف NFP', at: '2026-12-04T13:30:00Z', kind: 'economic', impact: 'عالي' },
  { id: 'fomc', title: 'قرار الفيدرالي FOMC', at: '2026-12-10T19:00:00Z', kind: 'economic', impact: 'مرتفع جدًا' },
  { id: 'mercury', title: 'عطارد التراجعي', at: '2026-12-05T06:00:00Z', kind: 'astro', impact: 'متوسط' },
  { id: 'fullmoon', title: 'اكتمال القمر', at: '2026-12-05T02:00:00Z', kind: 'astro', impact: 'متوسط' },
  { id: 'gann', title: 'تقريب زمني 144 (Gann)', at: '2026-12-12T00:00:00Z', kind: 'astro', impact: 'مرتفع' },
] as const;

const ZONES = [
  { id: 'cairo', label: 'القاهرة', tz: 'Africa/Cairo' },
  { id: 'riyadh', label: 'الرياض', tz: 'Asia/Riyadh' },
  { id: 'dubai', label: 'دبي', tz: 'Asia/Dubai' },
  { id: 'utc', label: 'UTC', tz: 'UTC' },
] as const;

export default function UnifiedCalendar() {
  const [zone, setZone] = useState<string>('Africa/Cairo');

  const formatted = useMemo(() => EVENTS.map((event) => {
    try {
      return {
        ...event,
        local: new Intl.DateTimeFormat('ar-EG', {
          timeZone: zone, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
        }).format(new Date(event.at)),
      };
    } catch {
      return { ...event, local: event.at };
    }
  }), [zone]);

  return (
    <section className="calendar-panel four-d-card" data-unified-calendar dir="rtl">
      <div className="calendar-head">
        <div>
          <p className="orbital-kicker">التقويم الموحّد</p>
          <h2>الأحداث الفلكية والاقتصادية القادمة</h2>
        </div>
        <div className="calendar-zones" data-calendar-zones>
          {ZONES.map((item) => (
            <button
              type="button"
              key={item.id}
              className={zone === item.tz ? 'is-active' : ''}
              data-calendar-zone={item.tz}
              onClick={() => setZone(item.tz)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="calendar-track">
        {formatted.map((event) => (
          <article className={`calendar-event calendar-${event.kind}`} key={event.id} data-calendar-event={event.id}>
            <span className="calendar-pulse" />
            <div>
              <b>{event.title}</b>
              <small>{event.local} · {event.impact}</small>
            </div>
            <span className="calendar-kind">{event.kind === 'astro' ? 'فلكي' : 'اقتصادي'}</span>
          </article>
        ))}
      </div>
      <div className="calendar-killzones" data-calendar-killzones>
        <span>آسيا 00:00–07:00</span>
        <span>لندن 07:00–12:00</span>
        <span>نيويورك 12:00–17:00</span>
      </div>
    </section>
  );
}
