/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        alpine: {
          bg: '#f4f7f2',
          card: '#ffffff',
          soft: '#ebf2ea',
          line: '#d6e3d7',
          ink: '#1a2720',
          muted: '#5e6e64',
          forest: '#2d5a45',
          'forest-dark': '#1f4232',
          sage: '#5b846d',
          ochre: '#c98a2c',
        },
      },
      boxShadow: {
        card: '0 14px 36px rgba(29, 54, 40, 0.07)',
        'card-hover': '0 18px 44px rgba(29, 54, 40, 0.12)',
      },
    },
  },
  plugins: [],
}
