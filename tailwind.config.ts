import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b0f1a",
        mist: "#f6f4ef",
        tealish: "#3fb6a8",
        deep: "#0d1f3c"
      },
      boxShadow: {
        glow: "0 0 40px rgba(59, 130, 246, 0.15)"
      }
    }
  },
  plugins: []
};

export default config;
