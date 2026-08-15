/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        court: {
          50: '#f0f4f9',
          100: '#e1e8f2',
          200: '#c3d2e6',
          500: '#1b365d', // Deep Judicial Blue
          600: '#152b4b',
          700: '#102038',
          800: '#0b1525',
          900: '#050a12',
        },
        judicial: {
          gold: '#c5a059',
          crimson: '#991b1b',
          emerald: '#065f46',
          amber: '#b45309'
        }
      }
    },
  },
  plugins: [],
}
