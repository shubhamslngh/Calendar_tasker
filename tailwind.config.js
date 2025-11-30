/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        todo: '#38bdf8',
        inprogress: '#f97316',
        review: '#facc15',
        completed: '#22c55e',
      },
    },
  },
  plugins: [],
}
