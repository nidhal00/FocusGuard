/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        surface: 'hsl(var(--surface))',
        'surface-hover': 'hsl(var(--surface-hover))',
        border: 'hsl(var(--border))',
        primary: {
          400: 'hsl(250 89% 75%)',
          500: 'hsl(var(--primary))',
          600: 'hsl(250 89% 55%)',
        },
        accent: {
          400: 'hsl(280 89% 75%)',
          500: 'hsl(var(--accent))',
          600: 'hsl(280 89% 55%)',
        },
        text: {
          primary: 'hsl(var(--text-primary))',
          secondary: 'hsl(var(--text-secondary))',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
