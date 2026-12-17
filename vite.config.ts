import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// base "./" so the build works from any sub-path (GitHub Pages serves it under /tapri-store/).
export default defineConfig({
  base: "./",
  plugins: [react()],
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
