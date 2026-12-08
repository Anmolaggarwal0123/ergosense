/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        black: {
          900: '#000000',
          850: '#0A0A0A',
          800: '#111111',
          700: '#1A1A1A',
        },
        orange: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          glow: 'rgba(249, 115, 22, 0.15)',
          glowStrong: 'rgba(249, 115, 22, 0.3)',
        },
        bone: {
          DEFAULT: '#F1F5F9',
          muted: '#94A3B8',
          dim: '#64748B',
        },
        slate: {
          950: '#020617',
          900: '#0F172A',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'orange-glow': '0 0 50px -15px rgba(249, 115, 22, 0.25)',
        'black-glass': '0 4px 30px rgba(0, 0, 0, 0.4)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'pulse-orange': 'pulseOrange 2s infinite ease-in-out',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseOrange: {
          '0%, 100%': { boxShadow: '0 0 25px -10px rgba(249, 115, 22, 0.3)' },
          '50%': { boxShadow: '0 0 45px -10px rgba(249, 115, 22, 0.6)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        }
      }
    },
  },
  plugins: [],
}
