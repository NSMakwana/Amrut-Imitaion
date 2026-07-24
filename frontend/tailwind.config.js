/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fffdf0',
          100: '#fffae1',
          200: '#fff4b8',
          300: '#ffe785',
          400: '#ffd447',
          500: '#f5b719',
          600: '#d9940d',
          700: '#ad6c0b',
          800: '#8d5410',
          900: '#744412',
          DEFAULT: '#d4af37',
        },
        champagne: {
          light: '#F7E7CE',
          DEFAULT: '#E6C687',
          dark: '#B89753',
        },
        velvet: {
          900: '#0F0913',
          800: '#180E21',
          700: '#261635',
          600: '#38204C',
        }
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
