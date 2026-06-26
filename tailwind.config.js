/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "outline-variant": "#c3c6d7",
        "inverse-surface": "#283044",
        "surface-container": "#eaedff",
        "background": "#faf8ff",
        "surface-container-lowest": "#ffffff",
        "surface": "#faf8ff",
        "surface-container-low": "#f2f3ff",
        "on-secondary-container": "#684000",
        "on-primary-fixed-variant": "#003ea8",
        "inverse-primary": "#b4c5ff",
        "inverse-on-surface": "#eef0ff",
        "on-primary-fixed": "#00174b",
        "on-tertiary-fixed": "#0b1c30",
        "secondary-container": "#fea619",
        "on-primary": "#ffffff",
        "on-primary-container": "#eeefff",
        "primary": "#004ac6",
        "surface-dim": "#d2d9f4",
        "on-tertiary-fixed-variant": "#38485d",
        "on-tertiary": "#ffffff",
        "on-secondary-fixed-variant": "#653e00",
        "on-error": "#ffffff",
        "tertiary-fixed": "#d3e4fe",
        "primary-fixed-dim": "#b4c5ff",
        "error-container": "#ffdad6",
        "surface-container-highest": "#dae2fd",
        "on-secondary": "#ffffff",
        "surface-bright": "#faf8ff",
        "outline": "#737686",
        "secondary": "#855300",
        "on-error-container": "#93000a",
        "on-surface-variant": "#434655",
        "tertiary": "#46566c",
        "on-surface": "#131b2e",
        "secondary-fixed-dim": "#ffb95f",
        "primary-fixed": "#dbe1ff",
        "tertiary-container": "#5e6e85",
        "on-background": "#131b2e",
        "primary-container": "#2563eb",
        "error": "#ba1a1a",
        "surface-variant": "#dae2fd",
        "surface-container-high": "#e2e7ff",
        "surface-tint": "#0053db",
        "on-secondary-fixed": "#2a1700",
        "tertiary-fixed-dim": "#b7c8e1",
        "on-tertiary-container": "#e9f0ff",
        "secondary-fixed": "#ffddb8"
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      spacing: {
        "gutter": "16px",
        "stack-lg": "40px",
        "container-padding-desktop": "40px",
        "stack-sm": "12px",
        "stack-md": "24px",
        "base": "8px",
        "container-padding-mobile": "24px"
      },
      fontFamily: {
        "body-lg": ["Inter"],
        "headline-lg": ["Inter"],
        "headline-md": ["Inter"],
        "label-sm": ["Inter"],
        "headline-lg-mobile": ["Inter"],
        "body-md": ["Inter"],
        "label-md": ["Inter"],
        "headline-sm": ["Inter"]
      },
      fontSize: {
        "body-lg": [
          "18px",
          {
            lineHeight: "28px",
            fontWeight: "400"
          }
        ],
        "headline-lg": [
          "32px",
          {
            lineHeight: "40px",
            letterSpacing: "-0.02em",
            fontWeight: "700"
          }
        ],
        "headline-md": [
          "24px",
          {
            lineHeight: "32px",
            letterSpacing: "-0.01em",
            fontWeight: "600"
          }
        ],
        "label-sm": [
          "12px",
          {
            lineHeight: "16px",
            fontWeight: "600"
          }
        ],
        "headline-lg-mobile": [
          "28px",
          {
            lineHeight: "36px",
            letterSpacing: "-0.02em",
            fontWeight: "700"
          }
        ],
        "body-md": [
          "16px",
          {
            lineHeight: "24px",
            fontWeight: "400"
          }
        ],
        "label-md": [
          "14px",
          {
            lineHeight: "20px",
            letterSpacing: "0.01em",
            fontWeight: "500"
          }
        ],
        "headline-sm": [
          "20px",
          {
            lineHeight: "28px",
            letterSpacing: "-0.01em",
            fontWeight: "600"
          }
        ]
      }
    },
  },
  plugins: [],
}
