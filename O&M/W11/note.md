## pm2 list

`pm2 list`發現錯誤用 `pm2 log` 找原因

![](images/error.png)

原來是忘記 `npm install` ，安裝後用 `pm2 restart 0`  重新啟動

![](images/npm_install.png)

把設定檔的 mode 從 cluster 改成 fork ，但 `pm2 restart` 後沒有成功更改，於是整個刪掉再從新開始

![](images/delete_and_start.png)


## reboot

重新開機後連回去看 pm2 有沒有自動啟動
![](images/reboot.png)


## nginx

nginx/threads.conf
```nginx
server {
    listen 80;
    server_name _;   

    root /var/www/threads;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000/;

        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```


## 測試

用瀏覽器開，看前端有沒有正確顯示，以及操作後有沒有正確更新

![](images/browser.png)


也用 curl 試試看

![](images/curl_api.png)

## 路徑

```
瀏覽器
  │  GET http://<server>/api/posts/1
  ▼
nginx  (listen 80, nginx/threads.conf)
  │  location /api/  → proxy_pass http://127.0.0.1:3000/
  ▼
Node.js / Express  (backend/index.js, PORT 3000，由 pm2 的 threads-backend 啟動)
  │  收到的是 GET /posts/1
  ▼
回應原路回到 nginx → 瀏覽器
```