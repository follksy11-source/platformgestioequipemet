/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F5F8F6",
        ink: "#1D2924",
        primary: {
          DEFAULT: "#16845B",
          dark: "#116747",
          light: "#35A67D",
        },
        status: {
          disponible: "#3F7D63",
          panne: "#B3432B",
          maintenance: "#C97A1A",
        },
        line: "#E5EBE7",
      },
      fontFamily: {
        display: ["Newsreader", "serif"],
        sans: ["IBM Plex Sans", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
