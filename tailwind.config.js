/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/**/*.{js,jsx,mdx}',
    './components/**/*.{js,jsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#060A16',
        navy: {
          950: '#080D1D',
          900: '#0B1226',
          850: '#0F1730',
          800: '#131D3B',
          700: '#1B2850',
          600: '#27386B',
        },
        cloud: {
          blue: '#3B82F6',
          cyan: '#22D3EE',
          indigo: '#6366F1',
          violet: '#8B5CF6',
          emerald: '#10B981',
          amber: '#F59E0B',
          rose: '#F43F5E',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 8px 30px rgba(2, 6, 23, 0.45), inset 0 1px 0 rgba(148, 163, 184, 0.08)',
        glowBlue: '0 0 24px rgba(59, 130, 246, 0.25)',
        glowViolet: '0 0 24px rgba(139, 92, 246, 0.25)',
      },
      backgroundImage: {
        'cloud-gradient': 'linear-gradient(135deg, #3B82F6 0%, #6366F1 50%, #8B5CF6 100%)',
        'surface-gradient': 'linear-gradient(180deg, rgba(19, 29, 59, 0.72) 0%, rgba(11, 18, 38, 0.9) 100%)',
      },
    },
  },
  plugins: [],
};
