import { defineConfig, loadEnv } from "vite";

// VITE_BASE dibaca dari .env supaya app bisa di-deploy di subfolder
// (contoh: /todo-kuliah/ di GitHub Pages atau di website pribadi).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return { base: env.VITE_BASE || "/" };
});
