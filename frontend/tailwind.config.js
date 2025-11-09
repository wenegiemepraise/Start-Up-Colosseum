/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      fontFamily: {
        'monocraft': ['Monocraft-Black', 'monospace']
      },
    },
  },
  plugins: [],
  corePlugins: {
    preflight: true,
  },
}