import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  cacheDir: path.resolve(
    process.env.LOCALAPPDATA || process.cwd(),
    "invoice-generator-vite-cache"
  ),
  plugins: [react()]
});
