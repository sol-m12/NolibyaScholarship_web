/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F2F6FA',
          100: '#E4EDF5',
          200: '#C5D8EB',
          300: '#94B8DA',
          400: '#5D91C4',
          500: '#3570AA',
          600: '#1D548B',
          700: '#124171',
          800: '#0B325B',
          900: '#062547',
          950: '#03162B',
        },
        gold: {
          50: '#FEFBF0',
          100: '#FBF3D5',
          200: '#F5E2A3',
          300: '#E8C563',
          400: '#D4AF37',
          500: '#B8921F',
          600: '#967314',
          700: '#765712',
        },
      },
      fontFamily: {
        sans: ['Inter', '"Noto Sans Ethiopic"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Noto Sans Ethiopic"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(6, 37, 71, 0.05), 0 1px 2px rgba(6, 37, 71, 0.03)',
        'card-hover': '0 14px 32px -8px rgba(6, 37, 71, 0.14), 0 4px 10px -4px rgba(6, 37, 71, 0.06)',
        soft: '0 10px 30px -12px rgba(6, 37, 71, 0.12)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s ease-in-out infinite',
        fadeIn: 'fadeIn 0.35s ease-out both',
        scaleIn: 'scaleIn 0.2s ease-out both',
      },
    },
  },
  plugins: [],
};
