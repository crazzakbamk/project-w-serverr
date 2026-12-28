
const http = require("http");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;
const players = new Map();

const server = http.createServer((req, res) => {
  const path = req.url.split("?")[0];

  if (path === "/health") {
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    });

    res.end(JSON.stringify({
      status: "online",
      game: "Project W",
      players: players.size,
      maxPlayers: 20
    }));
    return;
  }

  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Project W Server is running!");
});

const wss = new WebSocket.Server({ server });

wss.on("connection", (ws) => {
  const id = Math.random().toString(36).slice(2);
  players.set(id, { id, name: "Player" });

  ws.send(JSON.stringify({
    type: "welcome",
    id,
    message: "Welcome to Project W!"
  }));

  ws.on("message", (message) => {
    ws.send(JSON.stringify({
      type: "received",
      message: message.toString()
    }));
  });

  ws.on("close", () => players.delete(id));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("PROJECT W SERVER V2 ONLINE - PORT " + PORT);
});
