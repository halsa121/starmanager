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
        sans: ['"Patrick Hand"', 'system-ui', 'sans-serif'],
        pixel: ['VT323', '"Patrick Hand"', 'system-ui', 'sans-serif'],
        serif: ['"Patrick Hand"', 'system-ui', 'sans-serif'],
        sign: ['"Dancing Script"', 'cursive'],
      },
    },
  },
  plugins: [],
};
