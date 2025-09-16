/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#ee7c2b',
        'primary-dark': '#d66a1f',
        'cream': '#FEFBF6',
        'text-primary': '#181411',
        'text-secondary': '#5D5754',
        'text-muted': '#897261',
        'border-light': '#E6E0DB',
      },
      fontFamily: {
        'epilogue': ['Epilogue', 'Noto Sans', 'sans-serif'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}

