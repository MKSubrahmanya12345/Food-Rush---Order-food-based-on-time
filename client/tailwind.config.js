/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        'zomato': '#E23744',
        'zomato-dark': '#CB202D',
        'zomato-orange': '#FF6B00',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0,0,0,0.08)',
        'card-hover': '0 8px 24px rgba(0,0,0,0.16)',
        'navbar': '0 2px 12px rgba(0,0,0,0.08)',
      },
      borderRadius: {
        'card': '16px',
      },
    },
  },
  plugins: [],
}
