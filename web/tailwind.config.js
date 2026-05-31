/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      colors: {
        pitch: {
          950: '#041a0f',
          900: '#0a2e1a',
          800: '#0f3d24',
          700: '#165532',
          600: '#1e6b3f',
        },
        gold: {
          400: '#e8c547',
          500: '#d4a017',
        },
        cream: {
          DEFAULT: '#f4f0e6',
          muted: '#b8b0a0',
        },
        ball: '#c41e3a',
      },
    },
  },
  plugins: [],
}
