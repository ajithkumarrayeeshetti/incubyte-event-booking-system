/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#101828',
          crimson: '#C81D35',
          'crimson-hover': '#A9162B',
        },
        bg: {
          page: '#F8F9FB',
          surface: '#FFFFFF',
          muted: '#F2F4F7',
        },
        text: {
          primary: '#171717',
          secondary: '#667085',
        },
        border: '#E4E7EC',
        semantic: {
          success: '#087A55',
          warning: '#92400E',
          error: '#B42318',
          info: '#175CD3',
        }
      },
      fontFamily: {
        heading: ['Manrope', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        body: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: {
        'button': '8px',
        'input': '8px',
        'poster': '12px',
        'featured': '16px',
        'dialog': '16px',
      }
    },
  },
  plugins: [],
}