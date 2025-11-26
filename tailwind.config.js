/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Deep blacks for backgrounds
        'dark': {
          950: '#0a0a0a',
          900: '#1a1a1a',
          800: '#2a2a2a',
        },
        // Honeycomb golds and ambers
        'gold': {
          500: '#F5A623',
          400: '#FFB84D',
          300: '#FFC857',
        },
        'amber': {
          500: '#FFAB40',
          400: '#FFC068',
          300: '#FFD599',
          200: '#FFE4B3',
          100: '#FFF3DB',
          50: '#FFF9F0',
        },
        // Wood/brown tones
        'wood': {
          700: '#5D4E37',
          600: '#6F5C42',
          500: '#8B7355',
          400: '#A58968',
        },
        // Vibrant blue for contrast
        'hive-blue': {
          500: '#2B7FFF',
          400: '#5B9FFF',
          300: '#85B6FF',
        },
      },
      // Hexagonal clip-path utilities
      clipPath: {
        'hexagon': 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
      },
    },
  },
  plugins: [],
}

