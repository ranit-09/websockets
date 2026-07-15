import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import dotenv from "dotenv";

import { WebSocketServer, WebSocket } from "ws";
import { redisPublisher, redisSubscriber } from "./redis.js";

dotenv.config();

const PORT = process.env.PORT || 9000;
const CHANNEL = "chat-messages";

const server = http.createServer(async (req, res) => {
  const html = await fs.readFile(
    path.resolve("./public/index.html"),
    "utf-8"
  );

  res.writeHead(200, {
    "Content-Type": "text/html",
  });

  res.end(html);
});

const wsServer = new WebSocketServer({
  server,
});

redisSubscriber.subscribe(CHANNEL);

redisSubscriber.on("message", (channel, message) => {
  if (channel !== CHANNEL) return;

  wsServer.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
});

wsServer.on("connection", (socket) => {
  console.log("Client connected");

  socket.on("message", async (data) => {
    const message = data.toString();

    console.log("Received:", message);

    await redisPublisher.publish(
      CHANNEL,
      message
    );
  });

  socket.on("close", () => {
    console.log("Client disconnected");
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});