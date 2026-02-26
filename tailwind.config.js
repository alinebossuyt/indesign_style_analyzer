/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0f0e0d',
        card: '#2a2825',
        text: '#f0ebe3',
        accent: '#c4622d',
        muted: '#3a3835',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'serif'],
        mono: ['DM Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
