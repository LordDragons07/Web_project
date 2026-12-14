import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Сборка для разработчика: sourcemaps включены, код не минифицируется.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { sourcemap: true, minify: false }
});
