// pm2 設定檔
//   啟動：  pm2 start ecosystem.config.js
//   查看：  pm2 list / pm2 logs threads-backend
//   重啟：  pm2 restart threads-backend
//   開機自啟：pm2 startup  (照它印出的指令執行一次)  ->  pm2 save
module.exports = {
  apps: [
    {
      name: "threads-backend",
      script: "index.js",
      cwd: __dirname,
      instances: 1, // 資料存在記憶體裡，開多個 instance 資料會不同步，所以只開 1 個
      autorestart: true,
      watch: false,
      max_memory_restart: "200M",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
