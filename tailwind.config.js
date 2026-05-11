/** @type {import('tailwindcss').Config} */
export default {
  // Scan all Vue SFCs and JS files for class names
  content: ['./index.html', './src/**/*.{vue,js,ts}'],
  theme: {
    extend: {
      colors: {
        // F.A.L.C.O.N. Brand Palette — Department of Highways blue
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#1d4ed8',
          600: '#1e40af',
          700: '#1e3a8a',
        },
        surface: {
          DEFAULT: '#f8fafc', // page background
          card: '#ffffff', // card background
          border: '#e2e8f0', // subtle borders
        },
      },
      fontFamily: {
        // Use system Thai-friendly font stack
        sans: ['"Noto Sans Thai"', '"IBM Plex Sans Thai"', 'Sarabun', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.04)',
        'card-hover': '0 4px 12px 0 rgb(0 0 0 / 0.08)',
      },
    },
  },
  plugins: [],
}
