// tailwind.config.ts
import { createConfig } from "@tailwindcss/v4"

export default createConfig({
  theme: {
    extend: {
      colors: {
        primary: "hsl(var(--primary))",
        accent: "hsl(var(--accent))",
        muted: "hsl(var(--muted))",
      },
      borderRadius: {
        lg: "var(--radius)",
      },
    },
  },
})
