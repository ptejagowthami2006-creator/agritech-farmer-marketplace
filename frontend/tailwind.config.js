/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0f7f2',
          100: '#daecdf',
          200: '#b7d9c2',
          300: '#88bf9b',
          400: '#569f72',
          500: '#358254',
          600: '#256740',
          700: '#1e5234',
          800: '#19422b',
          900: '#143623',
          950: '#0a1f13',
        },
        harvest: {
          50: '#fdfaf3',
          100: '#f8f2e1',
          200: '#efe2be',
          300: '#e4cc92',
          400: '#d7b060',
          500: '#cb963c',
          600: '#b77d2f',
          700: '#986228',
          800: '#7c4f26',
          900: '#674223',
        },
        cream: {
          50: '#fdfcf8',
          100: '#f9f6ee',
          200: '#f2ecdd',
          300: '#e8dec5',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(20, 54, 35, 0.08)',
        card: '0 2px 12px -2px rgba(20, 54, 35, 0.06)',
        elevated: '0 12px 36px -8px rgba(20, 54, 35, 0.14)',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.5s ease-out both',
        'fade-in': 'fadeIn 0.35s ease-out both',
      },
    },
  },
  plugins: [],
};
