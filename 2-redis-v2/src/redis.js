import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const config = {
  host: process.env.REDIS_HOST || "localhost",
  port: process.env.REDIS_PORT || 6379,
};

export const redisPublisher = new Redis(config);
export const redisSubscriber = new Redis(config);

redisPublisher.on("connect", () => {
  console.log("Redis Publisher Connected");
});

redisSubscriber.on("connect", () => {
  console.log("Redis Subscriber Connected");
});

redisPublisher.on("error", (err) => {
  console.error("Redis Publisher Error:", err);
});

redisSubscriber.on("error", (err) => {
  console.error("Redis Subscriber Error:", err);
});