/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro Text"', 'system-ui', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      colors: {
        ink: '#000000',
        surface: { DEFAULT: '#1c1c1e', 2: '#2c2c2e', 3: '#3a3a3c' },
        label: { DEFAULT: '#ffffff', 2: 'rgba(235,235,245,0.6)', 3: 'rgba(235,235,245,0.3)' },
        accent: '#0a84ff',
      },
      borderRadius: { tile: '22%', card: '28px' },
      keyframes: {
        'sheet-in': { from: { opacity: '0', transform: 'translateY(28px) scale(.98)' }, to: { opacity: '1', transform: 'none' } },
        'toast-in': { from: { opacity: '0', transform: 'translate(-50%, 12px)' }, to: { opacity: '1', transform: 'translate(-50%, 0)' } },
        'pulse-ring': { '0%': { transform: 'scale(1)', opacity: '.55' }, '100%': { transform: 'scale(1.35)', opacity: '0' } },
      },
      animation: {
        'sheet-in': 'sheet-in .32s cubic-bezier(.2,.8,.2,1) both',
        'toast-in': 'toast-in .25s ease-out both',
        'pulse-ring': 'pulse-ring 2.2s ease-out infinite',
      },
    },
  },
  plugins: [],
};
