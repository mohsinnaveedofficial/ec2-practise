require("dotenv").config({ path: `${__dirname}/.env` });

module.exports = {
  apps: [
    {
      name: "my-backend",
      script: "server.js",
      cwd: __dirname,
      instances: 2,
      exec_mode: "cluster",
      wait_ready: true,
      listen_timeout: 10_000,
      env: {
        SKIP_PM2_READY: process.env.SKIP_PM2_READY || "false",
      },
    },
  ],
};
