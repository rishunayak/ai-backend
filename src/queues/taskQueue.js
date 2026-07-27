import { Queue } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379"),
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
});

const taskQueue = new Queue("ai-tasks", { connection });

export const addTaskToQueue = async (taskId) => {
  await taskQueue.add("process-task", { taskId: taskId.toString() }, {
    attempts: 2,
    backoff: { type: "exponential", delay: 3000 },
  });
};

export { taskQueue };
