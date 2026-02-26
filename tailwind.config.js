/** @type {import('tailwindcss').Config} */
module.exports = {
  // Apply to all JS/TS files in app and components
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
}
