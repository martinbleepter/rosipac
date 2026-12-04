export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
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
};
