/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      // Every colour is a CSS variable so light and dark are one set of
      // classes. The variables flip in styles.css; nothing here knows about
      // the theme.
      colors: {
        canvas:     'var(--bg)',
        surface:    'var(--shell)',
        line:       'var(--line)',
        'line-soft':'var(--line-soft)',
        ink:        'var(--ink)',
        'ink-2':    'var(--ink-2)',
        'ink-3':    'var(--ink-3)',
        accent:     'var(--accent)',
        'accent-ink':'var(--accent-ink)',
        'accent-soft':'var(--accent-soft)',
        ok:         'var(--ok)',
        err:        'var(--err)',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Inter', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', '"SF Mono"', 'Menlo', 'monospace'],
      },
      fontSize: {
        '2xs': ['11px', '1.4'],
        xs:    ['12px', '1.5'],
        sm:    ['13px', '1.55'],
        base:  ['15px', '1.6'],
      },
      maxWidth: { thread: '820px' },
      keyframes: {
        pulse7: { '0%,100%': { opacity: '.25' }, '50%': { opacity: '1' } },
        rise:   { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        pulse7: 'pulse7 1s ease-in-out infinite',
        rise:   'rise .18s ease-out both',
      },
    },
  },
  plugins: [],
};
