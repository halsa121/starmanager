/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        cream: '#FFFDF9',
        ink: '#3B2B2B',
        peach: '#FFD6CC',
        mint: '#CDEFD9',
        butter: '#FFF1B8',
        lav: '#E3D9FF',
        sky2: '#D4ECFF',
        rose: '#E8505B',
      },
      fontFamily: {
        sans: ['"Playpen Sans"', 'system-ui', 'sans-serif'],
        pixel: ['VT323', '"Playpen Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playpen Sans"', 'system-ui', 'sans-serif'],
        sign: ['"Playpen Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
