import type { Config } from 'tailwindcss';

// InterviewVault is a knowledge management tool for someone's career, so the look
// is serious and information dense, closer to a developer's personal wiki than a
// social app. Deep navy surfaces keep the focus on the writing; the only loud
// colours carry real meaning, the performance ratings and the pattern types.
// Every value here mirrors the CSS variables in app/globals.css so each shade has
// one source of truth.
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0F172A',
        surface: '#1E293B',
        raised: '#263347',
        border: '#334155',
        ink: '#F1F5F9',
        muted: '#94A3B8',
        primary: '#6366F1',
        destructive: '#EF4444',
        insight: '#FEF3C7',
        // Self performance ratings, one through five.
        'rating-1': '#EF4444',
        'rating-2': '#F97316',
        'rating-3': '#EAB308',
        'rating-4': '#84CC16',
        'rating-5': '#22C55E',
        // Pattern insight types.
        weakness: '#EF4444',
        strength: '#22C55E',
        timing: '#F59E0B',
        recurring: '#8B5CF6',
        // Question types.
        algorithm: '#3B82F6',
        'system-design': '#8B5CF6',
        behavioral: '#F59E0B',
        sql: '#14B8A6',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
