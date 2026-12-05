# Threads 前端 (React + Vite)

前端只用相對路徑 `/api/posts` 呼叫後端，因此前後端在**同一個網址**下，不需要處理 CORS。

```
瀏覽器 ──> nginx :80
             ├─ /        -> /var/www/threads (React build 後的靜態檔)
             └─ /api/... -> 127.0.0.1:3000 (Node.js 後端，pm2 管理；/api 前綴會被拿掉)
```

## 本機開發

```bash
cd backend && node index.js        # 後端跑在 :3000
cd frontend && npm install && npm run dev   # 前端跑在 :5173
```

`vite.config.js` 的 proxy 會把 `/api/*` 轉給 `localhost:3000`，效果跟 nginx 一樣。

## 部署到伺服器 (Ubuntu)

### 1. 後端用 pm2 管理

```bash
sudo npm install -g pm2
cd backend
npm install
pm2 start ecosystem.config.js
pm2 list                 # 確認 threads-backend 是 online
pm2 startup              # 照它印出的那行 sudo 指令執行
pm2 save                 # 記住目前的程序清單，開機會自動啟動
```

### 2. Build 前端並放到 nginx 的資料夾

```bash
cd frontend
npm install
npm run build            # 產生 dist/
sudo mkdir -p /var/www/threads
sudo cp -r dist/* /var/www/threads/
```

### 3. 設定 nginx

```bash
sudo cp ../nginx/threads.conf /etc/nginx/sites-available/threads
sudo ln -s /etc/nginx/sites-available/threads /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default   # 移除預設站台，避免搶 :80
sudo nginx -t                               # 檢查設定語法
sudo systemctl reload nginx
```

### 4. 測試

```bash
curl http://localhost/api/posts   # 應該回傳 JSON
```

瀏覽器打開 `http://<伺服器 IP>/` 就能看到前端並操作貼文。

> 注意：後端資料存在記憶體，`pm2 restart` 或重開機後貼文會回到預設的 3 篇。
