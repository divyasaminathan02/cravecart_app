/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#FAF5EF',
          alt: '#F3EADF',
        },
        choco: {
          DEFAULT: '#3D2014',
          dark: '#2C150C',
          mid: '#5C3220',
        },
        caramel: {
          DEFAULT: '#C98A4B',
          light: '#E7C59C',
        },
        muted: '#6B5246',
        borderSoft: '#E6D8C8',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
