import { defineConfig } from "vite";
export default defineConfig({
  build: {
    rollupOptions: { input: { chapter: "index.html", studio: "studio.html" } },
  },
});
