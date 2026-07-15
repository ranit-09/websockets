import { WebSocketServer, WebSocket } from "ws";
import { redisPublisher, redisSubscriber } from "./redis.js";

const CHANNEL = process.env.REDIS_CHANNEL || "chat-messages";

export function createWebSocketServer(server) {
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

    socket.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  return wsServer;
}