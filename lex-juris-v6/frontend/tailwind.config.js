/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1e3a5f',
          dark: '#142845',
          light: '#2d5485',
        },
        gold: {
          DEFAULT: '#d4af37',
          dark: '#b8941f',
          light: '#e8c860',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'gold': '0 4px 14px 0 rgba(212, 175, 55, 0.3)',
        'navy': '0 4px 14px 0 rgba(30, 58, 95, 0.2)',
      },
    },
  },
  plugins: [],
};
