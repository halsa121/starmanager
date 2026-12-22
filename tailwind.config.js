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
        sans: ['"Shantell Sans"', 'system-ui', 'sans-serif'],
        pixel: ['VT323', '"Shantell Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Shantell Sans"', 'system-ui', 'sans-serif'],
        sign: ['"Pinyon Script"', 'cursive'],
      },
    },
  },
  plugins: [],
};
