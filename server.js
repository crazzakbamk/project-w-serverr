
const http = require("http");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 20;
const players = new Map();

const server = http.createServer((req, res) => {
  if (req.url.split("?")[0] === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({
      status: "online",
      game: "Project W",
      players: players.size,
      maxPlayers: MAX_PLAYERS
    }));
  }

  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Project W Server is running!");
});

const wss = new WebSocket.Server({ server });

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function broadcast(data) {
  for (const client of wss.clients) {
    send(client, data);
  }
}

wss.on("connection", (ws) => {
  if (players.size >= MAX_PLAYERS) {
    send(ws, { type: "error", message: "Server is full" });
    ws.close();
    return;
  }

  const id = Math.random().toString(36).slice(2, 12);

  players.set(id, {
    id,
    name: "Player",
    room: "lobby"
  });

  send(ws, {
    type: "welcome",
    id,
    message: "Welcome to Project W!"
  });

  send(ws, {
    type: "lobby",
    players: Array.from(players.values())
  });

  ws.on("message", (raw) => {
    try {
      const data = JSON.parse(raw.toString());
      const player = players.get(id);
      if (!player || !data || typeof data.type !== "string") return;

      if (data.type === "join") {
        if (typeof data.name === "string") {
          player.name = data.name.slice(0, 16);
        }

        if (typeof data.room === "string") {
          player.room = data.room.slice(0, 24);
        }

        broadcast({
          type: "lobby",
          players: Array.from(players.values())
        });
      }

      if (data.type === "ping") {
        send(ws, { type: "pong" });
      }

    } catch {
      send(ws, { type: "error", message: "Invalid message" });
    }
  });

  ws.on("close", () => {
    players.delete(id);
    broadcast({
      type: "lobby",
      players: Array.from(players.values())
    });
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Project W running on port ${PORT}`);
});
