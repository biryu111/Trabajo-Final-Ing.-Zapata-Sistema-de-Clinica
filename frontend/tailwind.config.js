/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: 'var(--color-primary-50, #ecfdf5)',
          100: 'var(--color-primary-100, #d1fae5)',
          200: 'var(--color-primary-200, #a7f3d0)',
          300: 'var(--color-primary-300, #6ee7b7)',
          400: 'var(--color-primary-400, #34d399)',
          500: 'var(--color-primary-500, #10b981)',
          600: 'var(--color-primary-600, #059669)',
          700: 'var(--color-primary-700, #047857)',
          800: 'var(--color-primary-800, #065f46)',
          900: 'var(--color-primary-900, #064e3b)',
          950: 'var(--color-primary-950, #022c22)',
          DEFAULT: 'var(--color-primary-600, #059669)',
        },
        secondary: {
          500: 'var(--color-secondary-500, #14b8a6)',
          600: 'var(--color-secondary-600, #0d9488)',
          700: 'var(--color-secondary-700, #0f766e)',
          DEFAULT: 'var(--color-secondary-600, #0d9488)',
        },
        brand: {
          green: {
            DEFAULT: "#2ECC71",
            dark: "#16A34A",
            light: "#A7F3D0",
            soft: "#F0FDF4",
          },
          yellow: {
            DEFAULT: "#FACC15",
            light: "#FDE047",
            soft: "#FEFCE8",
          },
          pink: {
            DEFAULT: "#F472B6",
            light: "#FB7185",
            soft: "#FDF2F8",
          },
          turquesa: "#14B8A6",
          cielo: "#38BDF8",
          lavanda: "#A78BFA",
          coral: "#FB7185",
          coralLight: "#FB923C",
          darkBg: "#0B1120",
          darkCard: "#111827",
          darkCard2: "#1E293B",
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      }
    },
  },
  plugins: [],
}
