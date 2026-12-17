
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    noDiscovery: command === "build",
    include: [],
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
}));
