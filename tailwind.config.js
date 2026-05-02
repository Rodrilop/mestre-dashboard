/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)'],
        mono: ['var(--font-mono)'],
      },
      colors: {
        concrete: { 50: '#F7F6F3', 100: '#EDEBE4', 200: '#D8D4C8', 300: '#BDB7A7', 400: '#9E9787', 500: '#7E7869', 600: '#625E53', 700: '#47443C', 800: '#2E2C26', 900: '#1A1916' },
        orange:   { 400: '#F97316', 500: '#EA6C0A', 600: '#C85A00' },
        green:    { 400: '#4ADE80', 500: '#22C55E', 600: '#16A34A' },
        red:      { 400: '#F87171', 500: '#EF4444' },
        amber:    { 400: '#FBBF24', 500: '#F59E0B' },
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(16px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
