# EC2 Practice App

A tiny Express web app for practicing deployment to an EC2 instance and checking it over SSH.

## Run locally or on EC2

Requires Node.js 18 or newer.

```bash
npm install
npm start
```

The app listens on port `3000` by default and binds to `0.0.0.0`, so it accepts connections from outside the machine. Set `PORT` to use another port.

- Home page: `http://YOUR_PUBLIC_IP:3000/`
- Health check: `http://YOUR_PUBLIC_IP:3000/health`

In the EC2 security group, allow inbound TCP port 3000 from your own IP while testing. SSH in with your key, then you can check the service using:

```bash
curl http://localhost:3000/health
ps aux | grep '[n]ode server.js'
```

Start it in a persistent terminal session such as `tmux` if you want it to keep running after disconnecting. This is a practice app, not a production service.
