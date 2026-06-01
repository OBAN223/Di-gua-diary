import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FDFBF7',
        'warm-gray': '#332E2C',
        'warm-gray-light': '#6B6360',
        tangerine: {
          DEFAULT: '#FF8C42',
          light: '#FFA96B',
          dark: '#E6732A',
          50: '#FFF5EF',
          100: '#FFE8D8',
        },
      },
      fontFamily: {
        heading: ['var(--font-nunito)', 'Quicksand', 'sans-serif'],
        body: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        soft: '0 2px 24px rgba(51, 46, 44, 0.06)',
        'soft-lg': '0 8px 40px rgba(51, 46, 44, 0.08)',
        card: '0 1px 3px rgba(51, 46, 44, 0.04), 0 4px 16px rgba(51, 46, 44, 0.04)',
      },
      animation: {
        'paw-spin': 'paw-spin 1.2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        'paw-spin': {
          '0%, 100%': { transform: 'rotate(0deg) scale(1)' },
          '50%': { transform: 'rotate(10deg) scale(1.1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
