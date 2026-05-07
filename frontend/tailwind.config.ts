import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.08), 0 24px 80px rgba(0,0,0,0.55)',
      },
      backgroundImage: {
        'studio-gradient': 'radial-gradient(circle at top, rgba(59,130,246,0.18), transparent 35%), radial-gradient(circle at bottom right, rgba(16,185,129,0.14), transparent 28%), linear-gradient(180deg, #08111f 0%, #050814 100%)',
      },
    },
  },
  plugins: [],
};
export default config;
