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
    },
  ],
};
