import http from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import fs from "node:fs/promises";
import path from "path";

import { redisPublish, redisSubscribe } from "./connection.js";

const PORT = process.env.PORT ?? 9000;
const REDIS_CHANNEL = "chat-messages";

const httpServer = http.createServer(async (req, res) => {
  const html = await fs.readFile(path.resolve("./index.html"), "utf-8");
  res.setHeader("Content-Type", "text/html");
  return res.end(html);
});

const wsServer = new WebSocketServer({ server: httpServer });

// Subscribe to Redis channel
redisSubscribe.subscribe(REDIS_CHANNEL);

// Listen for Redis messages
redisSubscribe.on("message", (channel, message) => {
  if (channel === REDIS_CHANNEL) {
    wsServer.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }
});

wsServer.on("connection", (websocket) => {
  console.log("WebSocket connection...");

  websocket.on("message", async (data) => {
    console.log(`WebSocket Message Received: ${data.toString()}`);

    // Publish the message to Redis
    await redisPublish.publish(REDIS_CHANNEL, data.toString());
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});