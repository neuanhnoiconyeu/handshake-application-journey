import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            /[/\\]node_modules[/\\](motion|framer-motion|motion-dom|motion-utils)[/\\]/.test(
              id,
            )
          )
            return "motion";
        },
      },
    },
  },
  test: {
    include: ["test/**/*.test.{ts,tsx}"],
    coverage: {
      include: ["src/domain/**/*.ts"],
    },
  },
});
