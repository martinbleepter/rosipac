/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        display: ['"Playfair Display"', 'serif'],
      },
      colors: {
        ink: '#0E1428',
        brand: '#0A369D',
        paper: '#FCFFFC',
      },
    },
  },
  plugins: [],
}
