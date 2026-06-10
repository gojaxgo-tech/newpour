import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        black: '#0D0D0D',
        blackSoft: '#141414',
        blackBorder: '#222222',
        blackDeep: '#0A0A0A',
        greenNight: '#0D1410',
        copper: '#C17F3E',
        copperLight: '#D4965A',
        copperDark: '#8F5A25',
        cream: '#F2EBD9',
        creamMuted: '#A89880'
      },
      fontFamily: {
        display: ['var(--font-display)', 'Cormorant Garamond', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'DM Sans', 'system-ui', 'sans-serif']
      },
      fontSize: {
        hero: ['clamp(3.5rem,8vw,7rem)', { lineHeight: '1.05' }],
        display: ['clamp(2.5rem,5vw,4.5rem)', { lineHeight: '1.1' }],
        h1: ['clamp(2rem,3.5vw,3rem)', { lineHeight: '1.15' }],
        h2: ['clamp(1.5rem,2.5vw,2rem)', { lineHeight: '1.2' }],
        body: ['1.125rem', { lineHeight: '1.7' }],
        caption: ['0.875rem', { lineHeight: '1.5' }],
        eyebrow: ['0.7rem', { lineHeight: '1' }]
      },
      maxWidth: {
        site: '1280px',
        article: '740px'
      },
      borderRadius: {
        DEFAULT: '2px'
      }
    }
  },
  plugins: []
};

export default config;
