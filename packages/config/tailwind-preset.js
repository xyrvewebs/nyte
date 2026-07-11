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
      // Elevation: bg (page) -> surface (card) -> surface-raised (focal
      // card) -> surface-overlay (modal/popover) is the existing 4-step
      // color ladder; these shadows are the matching depth cue for each
      // step above the page background. Spacing intentionally uses
      // Tailwind's stock scale (already 4px-based, so every other step
      // lands on an 8px multiple: 2=8px, 4=16px, 6=24px, 8=32px, 12=48px,
      // 16=64px) rather than a parallel custom scale.
      boxShadow: {
        gold: "0 0 0 1px rgba(201,162,39,0.4), 0 8px 30px -10px rgba(201,162,39,0.45)",
        "elevation-1": "0 1px 2px rgba(0,0,0,0.4), inset 0 1px 0 0 rgba(255,255,255,0.03)",
        "elevation-2":
          "0 8px 24px -8px rgba(0,0,0,0.55), inset 0 1px 0 0 rgba(255,255,255,0.05)",
        "elevation-3":
          "0 20px 50px -25px rgba(0,0,0,0.7), inset 0 1px 0 0 rgba(255,255,255,0.06)",
      },
      // Named radii for semantic roles rather than reaching for whichever
      // of Tailwind's stock sizes looks close — chip covers pills/badges/
      // buttons, card/card-lg cover the two card elevation tiers used
      // throughout (plain card vs. the one or two focal cards per page).
      borderRadius: {
        chip: "9999px",
        card: "1rem",
        "card-lg": "1.25rem",
      },
      // 150ms for immediate feedback (press/active), 250ms for anything
      // perceptible as movement (hover lift) — both within the
      // micro-interaction window, never crossing into "sluggish."
      transitionDuration: {
        snap: "150ms",
        smooth: "250ms",
      },
      transitionTimingFunction: {
        nyte: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
