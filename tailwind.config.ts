import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-oswald)", "Oswald", "sans-serif"],
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
        // Landing (mundo Dock, D-56): una sola familia para títulos y texto.
        dock: ["var(--font-figtree)", "Figtree", "Inter", "sans-serif"],
        // Mundo Panel "Dovetail" (D-57, docs/DESIGN.md §12): Inter para todo, mono para etiquetas técnicas.
        pd: ["var(--font-inter)", "Inter", "sans-serif"],
        "pd-mono": ["var(--font-jetbrains-mono)", "JetBrains Mono", "monospace"],
      },
      colors: {
        // Alias históricos de `brand` y `background`. Deuda: eliminar cuando la Fase C de D-57
        // reemplace los colores escritos a mano (docs/DESIGN.md §10).
        gold: "#C5A880",
        ink: "#0F0F0F",
        // Mundo Dock de la landing (D-56). Solo se usan dentro de `.mundo-dock` (app/page.tsx).
        dock: {
          canvas: "#faf9f7",
          surface: "#fbfaf7",
          ink: "#121722",
          slate: "#5c6270", // texto secundario: 5,9:1 sobre el canvas (el #777c86 de Dock no llega a AA)
          steel: "#8a8f99",
          hairline: "#efefef",
          faint: "#e2e2e2",
          cobalt: "#0068f9",
          "cobalt-deep": "#024bb1",
          violet: "#6736eb",
          lavender: "#f4f0ff",
          powder: "#d6e4f1",
          forest: "#046645",
        },
        // Mundo Panel "Dovetail" (D-57). Leen las variables de `.panel-dovetail` (app/globals.css); el
        // segundo valor es el respaldo si un componente se monta fuera de ese contenedor.
        "pd-canvas": "var(--pd-canvas, #0a0a0a)",
        "pd-surface-1": "var(--pd-surface-1, #141414)",
        "pd-surface-2": "var(--pd-surface-2, #1e1e1e)",
        "pd-surface-3": "var(--pd-surface-3, #313131)",
        "pd-border-subtle": "var(--pd-border-subtle, #1e1e1e)",
        "pd-border-default": "var(--pd-border-default, #454545)",
        "pd-border-strong": "var(--pd-border-strong, #313131)",
        "pd-border-input": "var(--pd-border-input, #6b6b6b)",
        "pd-text-primary": "var(--pd-text-primary, #ffffff)",
        "pd-text-secondary": "var(--pd-text-secondary, #a7a7a7)",
        "pd-text-disabled": "var(--pd-text-disabled, #7c7c7c)",
        "pd-accent": "var(--pd-accent, #6798ff)",
        "pd-danger": "var(--pd-danger, #f87171)",
        "pd-danger-fill": "var(--pd-danger-fill, #7f1d1d)",
        // Tokens de diseño (docs/DESIGN.md). Las variables guardan canales HSL opacos.
        surface: {
          1: "hsl(var(--surface-1) / <alpha-value>)",
          2: "hsl(var(--surface-2) / <alpha-value>)",
          3: "hsl(var(--surface-3) / <alpha-value>)",
        },
        "border-strong": "hsl(var(--border-strong) / <alpha-value>)",
        "subtle-foreground": "hsl(var(--subtle-foreground) / <alpha-value>)",
        brand: {
          DEFAULT: "hsl(var(--brand) / <alpha-value>)",
          foreground: "hsl(var(--brand-foreground) / <alpha-value>)",
        },
        tenant: {
          DEFAULT: "hsl(var(--tenant) / <alpha-value>)",
          foreground: "hsl(var(--tenant-foreground) / <alpha-value>)",
        },
        success: {
          DEFAULT: "hsl(var(--success) / <alpha-value>)",
          foreground: "hsl(var(--success-foreground) / <alpha-value>)",
        },
        warning: {
          DEFAULT: "hsl(var(--warning) / <alpha-value>)",
          foreground: "hsl(var(--warning-foreground) / <alpha-value>)",
        },
        danger: {
          DEFAULT: "hsl(var(--danger) / <alpha-value>)",
          foreground: "hsl(var(--danger-foreground) / <alpha-value>)",
        },
        info: {
          DEFAULT: "hsl(var(--info) / <alpha-value>)",
          foreground: "hsl(var(--info-foreground) / <alpha-value>)",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          border: "hsl(var(--sidebar-border))",
          accent: "hsl(var(--sidebar-accent))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "pd-tag": "4px",
        pd: "8px",
      },
      boxShadow: {
        1: "0 1px 2px rgb(0 0 0 / 0.4)",
        2: "0 8px 24px rgb(0 0 0 / 0.5)",
        3: "0 24px 64px rgb(0 0 0 / 0.6)",
      },
      transitionDuration: {
        fast: "var(--duration-fast)",
        base: "var(--duration-base)",
        slow: "var(--duration-slow)",
      },
      // Nombres propios para no pisar `ease-out` / `ease-in-out` de Tailwind.
      transitionTimingFunction: {
        enter: "var(--ease-enter)",
        state: "var(--ease-state)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
