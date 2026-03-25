/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Inter'", 'sans-serif'],
        mono: ["'JetBrains Mono'", 'monospace'],
      },
      colors: {
        page:    '#f0f4f8',
        surface: '#ffffff',
        border:  '#e2e8f0',
        muted:   '#64748b',
        label:   '#334155',
        head:    '#0f172a',
        primary: { DEFAULT:'#2563eb', light:'#eff6ff', dark:'#1e40af' },
        success: { DEFAULT:'#16a34a', light:'#f0fdf4' },
        warning: { DEFAULT:'#d97706', light:'#fffbeb' },
        danger:  { DEFAULT:'#dc2626', light:'#fef2f2' },
        cc1:     { DEFAULT:'#7c3aed', light:'#f5f3ff', border:'#ddd6fe' },
        cts:     { DEFAULT:'#0891b2', light:'#ecfeff', border:'#a5f3fc' },
        cc2:     { DEFAULT:'#059669', light:'#ecfdf5', border:'#6ee7b7' },
      },
      fontSize: {
        'xs':   ['13px','1.5'],
        'sm':   ['14px','1.6'],
        'base': ['16px','1.7'],
        'lg':   ['18px','1.5'],
        'xl':   ['20px','1.4'],
        '2xl':  ['24px','1.3'],
        '3xl':  ['30px','1.2'],
        '4xl':  ['38px','1.1'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.07),0 4px 16px rgba(0,0,0,0.04)',
        pop:  '0 8px 40px rgba(37,99,235,0.18)',
      },
      keyframes: {
        fadeUp:  { from:{opacity:0,transform:'translateY(14px)'}, to:{opacity:1,transform:'none'} },
        slideIn: { from:{opacity:0,transform:'translateX(-10px)'}, to:{opacity:1,transform:'none'} },
        blink:   { '0%,100%':{opacity:1}, '50%':{opacity:0.25} },
        ripple:  { '0%':{transform:'scale(1)',opacity:.7}, '100%':{transform:'scale(2.6)',opacity:0} },
        barGrow: { from:{width:0}, to:{width:'var(--w)'} },
        spin:    { to:{transform:'rotate(360deg)'} },
      },
      animation: {
        fadeUp:  'fadeUp .35s ease both',
        slideIn: 'slideIn .25s ease both',
        blink:   'blink 1.5s ease-in-out infinite',
        barGrow: 'barGrow .9s cubic-bezier(.4,0,.2,1) both',
        spin:    'spin .7s linear infinite',
      },
    },
  },
  plugins: [],
}
