/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        midnight: {
          950: '#050818',
          900: '#080D22',
          800: '#0E1533',
          700: '#172048',
          600: '#232E5E',
        },
        nova: {
          purple: '#8B5CF6',
          violet: '#A855F7',
          blue: '#3B82F6',
          cyan: '#22D3EE',
          pink: '#EC4899',
        },
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(139, 92, 246, 0.55)',
        'glow-cyan': '0 0 40px -10px rgba(34, 211, 238, 0.45)',
        card: '0 20px 50px -25px rgba(5, 8, 24, 0.7)',
      },
      backgroundImage: {
        'nova-gradient': 'linear-gradient(120deg, #8B5CF6 0%, #3B82F6 48%, #22D3EE 100%)',
        'nova-glow': 'radial-gradient(circle at 20% 20%, rgba(139,92,246,0.28), transparent 55%), radial-gradient(circle at 80% 10%, rgba(34,211,238,0.18), transparent 50%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
        'gradient-shift': 'gradientShift 9s ease infinite',
        'pulse-ring': 'pulseRing 2s ease-out infinite',
      },
    },
  },
  plugins: [],
};
