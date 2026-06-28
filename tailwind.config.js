/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        pokopia: {
          purple: "#A77FFF",
          light: "#DAC9FF",
          dark: "#6353A6",
          bg: "#F8F6FF"
        }
      }
    },
  },
  plugins: [],
}
