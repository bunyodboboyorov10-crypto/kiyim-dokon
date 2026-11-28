/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#111111',
          light: '#222222',
          muted: '#444444',
        },
        gold: {
          DEFAULT: '#C5A46D',
          hover: '#B5945D',
          light: '#EADBC3',
          dark: '#9E7D47',
        },
        cream: {
          DEFAULT: '#FFF8EA',
          light: '#FFFBF2',
          accent: '#FFEFD2',
          border: '#E8D8BC',
          borderSoft: '#EFE2C8',
        },
        soft: '#FFFBF2',
        bodyText: '#333333',
        subtle: '#777777',
        borderSoft: '#EFE2C8',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      letterSpacing: {
        widest: '.2em',
        luxury: '.15em',
      },
    },
  },
  plugins: [],
};
