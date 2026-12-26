/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vault: {
          950: '#090b0e',
          900: '#0e1115',
          850: '#12161b',
          800: '#181d24',
          700: '#252c36',
          600: '#35404d',
          400: '#8793a5',
          300: '#b2bdca',
          100: '#edf0f4',
        },
        accent: {
          DEFAULT: '#929bff',
          soft: '#b5bbff',
          dark: '#626dc4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'SFPro Display', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        panel: '0 18px 60px rgba(0, 0, 0, 0.24)',
        glow: '0 0 0 1px rgba(146, 155, 255, 0.12), 0 12px 40px rgba(98, 109, 196, 0.12)',
      },
      animation: {
        'fade-in': 'fade-in 180ms ease-out',
        'slide-up': 'slide-up 220ms ease-out',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
