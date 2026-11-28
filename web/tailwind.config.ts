import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,json}'],
  theme: {
    extend: {
      colors: {
        ink: '#070a16',
        panel: '#0d1226',
        card: '#111832',
        line: '#202a4a',
        gold: '#f0b930',
        blue: '#4a9eff',
        planet: {
          sun: '#ffd166',
          saturn: '#38bdf8',
          mars: '#ef5350',
          venus: '#a78bfa',
          jupiter: '#f59e0b',
          mercury: '#cbd5e1',
          moon: '#e2e8f0',
        },
      },
      fontFamily: {
        sans: ['Tahoma', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
