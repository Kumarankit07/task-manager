/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#4F46E5",
        background: "#F9FAFB",
        success: "#10B981",
        warning: "#F59E0B",
        danger: "#EF4444",
        dark: "#1F2937",
        light: "#F3F4F6",
      }
    },
  },
  plugins: [],
}
