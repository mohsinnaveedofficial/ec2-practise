require("dotenv").config();

const express = require("express");

const app = express();
const port = Number(process.env.PORT) || 3000;
const instanceId = process.env.NODE_APP_INSTANCE ?? "standalone";
const processLabel = `instance=${instanceId} pid=${process.pid}`;

function pakistanTime(date = new Date()) {
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
}

function log(message) {
  console.log(`[${pakistanTime()} PKT] [${processLabel}] ${message}`);
}

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    version: "v3",
    service: "ec2-practice-app",
    time: pakistanTime(),
  });
});

app.get("/about", (_req, res) => {
  res.json({
    name: "EC2 Practice App",
    service: "ec2-practice-app",
    description: "A lightweight Express app for practicing EC2 deployment.",
  });
});

app.get("/", (_req, res) => {
  res.type("html").send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>EC2 Practice App  </title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1220;color:#e5edf8;font:16px system-ui,sans-serif}
main{max-width:620px;padding:42px;border:1px solid #26364f;border-radius:18px;background:#111d30;box-shadow:0 20px 70px #0005}
.tag{color:#58d6a5;font-size:.8rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase}h1{margin:.5rem 0 1rem;font-size:2.3rem}p{color:#aebbd0;line-height:1.6}.status{display:inline-flex;align-items:center;gap:9px;padding:9px 13px;border-radius:99px;background:#173b36;color:#8af0c5;font-size:.9rem}.dot{width:9px;height:9px;border-radius:50%;background:#43d69a}code{color:#92baff;background:#192944;padding:3px 7px;border-radius:5px}
</style></head><body><main><div class="tag">EC2 deployment practice</div><h1>Your app is running.</h1><div class="status"><span class="dot"></span> Server is online</div><p>This lightweight Express app is listening for requests. Check <code>/health</code> for a JSON health response, or inspect the process and logs over SSH.</p></main></body></html>`);
});

const server = app.listen(port, "0.0.0.0", () => {
  log(`SERVER UP; listening on port ${port}`);

  if (process.env.SKIP_PM2_READY === "true") {
    log("PM2 ready signal intentionally skipped for testing");
  } else if (typeof process.send === "function") {
    process.send("ready");
    log(
      "PM2 ready signal sent; process can receive traffic from the new version",
    );
  }
});

const heartbeat = setInterval(() => {
  log(`HEARTBEAT; server is running (uptime=${Math.floor(process.uptime())}s)`);
}, 30_000);
heartbeat.unref();

let shuttingDown = false;

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  log(
    `SERVER DOWN requested by ${signal}; closing HTTP server after ${Math.floor(process.uptime())}s uptime`,
  );

  server.close((error) => {
    if (error) {
      console.error(
        `[${pakistanTime()} PKT] Error while closing HTTP server:`,
        error,
      );
      process.exitCode = 1;
    } else {
      log("SERVER DOWN; HTTP server closed cleanly");
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
