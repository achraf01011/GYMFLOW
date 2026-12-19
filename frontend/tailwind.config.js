/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gym: {
          black: '#111111',
          surface: '#1A1A1A',
          red: '#E63946',
          'dark-red': '#C62828',
          white: '#FFFFFF',
          secondary: '#A1A1AA',
          border: '#2A2A2A',
        },
        background: '#FFFFFF',
        foreground: '#111111',
        primary: '#E63946',
        'primary-dark': '#C62828',
        border: '#2A2A2A',
      },
    },
  },
  plugins: [],
}
