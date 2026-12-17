/** Indicators library metadata (owner: TradingView-style floating window). */
export interface IndicatorDef {
  id: string;
  nameAr: string;
  nameEn: string;
  /** false = shown greyed with a "soon" tag (not drawable yet). */
  supported: boolean;
  /** Has its own settings drawer (existing IndicatorsDrawer). */
  hasSettings?: boolean;
}

export const INDICATOR_DEFS: IndicatorDef[] = [
  { id: 'macd', nameAr: 'الماكد', nameEn: 'MACD', supported: true, hasSettings: true },
  { id: 'rsi', nameAr: 'مؤشر القوة النسبية', nameEn: 'Relative Strength Index', supported: true, hasSettings: true },
  { id: 'emaCross', nameAr: 'تقاطع المتوسطات (EMA 20/50)', nameEn: 'MA with EMA Cross', supported: true },
  { id: 'vwma', nameAr: 'متوسط مرجح بالحجم', nameEn: 'VWMA', supported: true },
  { id: 'vwap', nameAr: 'السعر المرجح بالحجم', nameEn: 'VWAP', supported: true },
  { id: 'seb', nameAr: 'نطاقات الخطأ المعياري', nameEn: 'Standard Error Bands', supported: true },
  { id: 'stochRsi', nameAr: 'RSI العشوائي', nameEn: 'Stochastic RSI', supported: true },
  { id: 'adx', nameAr: 'مؤشر الاتجاه (ADX)', nameEn: 'Directional Movement', supported: true },
  { id: 'fractal', nameAr: 'فركتلات ويليامز', nameEn: 'Williams Fractal', supported: true },
  { id: 'vrProfile', nameAr: 'بروفايل الحجم للنطاق المرئي', nameEn: 'Volume Profile Visible Range', supported: true },
  { id: 'mcginley', nameAr: 'ماكجينلي الديناميكي', nameEn: 'McGinley Dynamic', supported: false },
  { id: 'accelerator', nameAr: 'مذبذب التسارع', nameEn: 'Accelerator Oscillator', supported: false },
  { id: 'asi', nameAr: 'مؤشر التأرجح التراكمي', nameEn: 'Accumulative Swing Index', supported: false },
];

export interface IndicatorPrefs {
  emaCross: boolean;
  vwma: boolean;
  vwap: boolean;
  seb: boolean;
  fractal: boolean;
  stochRsi: boolean;
  adx: boolean;
  vrProfile: boolean;
}

export const DEFAULT_IND_PREFS: IndicatorPrefs = {
  emaCross: false,
  vwma: false,
  vwap: false,
  seb: false,
  fractal: false,
  stochRsi: false,
  adx: false,
  vrProfile: false,
};
