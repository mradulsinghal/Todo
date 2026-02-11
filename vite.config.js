import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite configuration for a very simple React app.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173
  }
});

