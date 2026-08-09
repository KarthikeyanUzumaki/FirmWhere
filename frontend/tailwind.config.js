/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          dark: '#0A0D10',
          surface: '#11161B',
          elevated: '#171D23',
          card: '#141A21',
        },
        border: {
          subtle: '#1E252D',
          DEFAULT: '#252C33',
          strong: '#36414E',
        },
        tech: {
          blue: '#2563EB',
          cyan: '#00E5FF',
          accent: '#3B82F6',
          darkBlue: '#1E3A8A',
        },
        status: {
          critical: '#EF4444',
          warning: '#F59E0B',
          success: '#10B981',
          info: '#3B82F6',
          passed: '#059669',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
      }
    },
  },
  plugins: [],
}
