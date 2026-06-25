import type { Config } from "tailwindcss";
import preset from "@nyte/config/tailwind-preset";

const config: Config = {
  presets: [preset],
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
};

export default config;
