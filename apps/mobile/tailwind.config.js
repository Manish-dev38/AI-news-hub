/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#0A0A0A",
        surface: "#111111",
        card: "#171717",
        accent: "#FF6B00",
        accent2: "#FF8A00",
        ink: "#FFFFFF",
        muted: "#A1A1AA",
        line: "#262626",
      },
    },
  },
  plugins: [],
};
