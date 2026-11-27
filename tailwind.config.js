/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'var(--primary-color, #8b5cf6)',
        secondary: 'var(--secondary-color, #7c3aed)',
        accent: 'var(--accent-color, #c084fc)',
        surface: 'var(--bg-color, #faf8ff)',
        ink: 'var(--text-main, #1e1b4b)',
        muted: 'var(--text-muted, #6b6684)'
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      }
    }
  },
  plugins: []
};
