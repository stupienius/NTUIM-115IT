import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// 開發時 (npm run dev) 用 Vite 內建的 proxy 模擬 nginx 的行為：
//   瀏覽器打 /api/posts  ->  轉給 http://localhost:3000/posts
// 這樣開發環境與上線 (nginx) 的網址規則完全一樣，前端程式不用改。
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
