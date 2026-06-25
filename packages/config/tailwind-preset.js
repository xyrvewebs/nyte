/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        nyte: {
          bg: "#0A0908",
          surface: {
            DEFAULT: "#13110F",
            raised: "#1B1815",
            overlay: "#242019",
          },
          border: "#2A2620",
          gold: {
            DEFAULT: "#C9A227",
            soft: "#E3C567",
            muted: "#8C6F1A",
          },
          offwhite: "#F4EFE6",
          muted: "#A8A29B",
          tier: {
            silver: "#C7CBD1",
            gold: "#D4AF37",
            platinum: "#9FB3C8",
            diamond: "#BFE3F0",
          },
        },
      },
      fontFamily: {
        display: ["var(--font-cinzel)", "serif"],
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(201,162,39,0.4), 0 8px 30px -10px rgba(201,162,39,0.45)",
      },
    },
  },
  plugins: [],
};
