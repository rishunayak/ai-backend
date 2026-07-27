import { Worker } from "bullmq";
import IORedis from "ioredis";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import Task from "../models/Task.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PYTHON_SCRIPT = path.resolve(__dirname, "../../worker/processor.py");

const addLog = async (task, message) => {
  
  task.logs.push({ timestamp: new Date(), message });
  await task.save();
};

const runPythonWorker = (inputData) => {
  return new Promise((resolve, reject) => {
    const pythonCmd = process.platform === "win32" ? "py" : "python3";
    const py = spawn(pythonCmd, [PYTHON_SCRIPT], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    py.stdout.on("data", (chunk) => { stdout += chunk.toString(); });
    py.stderr.on("data", (chunk) => { stderr += chunk.toString(); });

    py.on("close", (code) => {
      if (code === 0) {
        resolve({ output: stdout.trim(), logs: stderr.trim() });
      } else {
        reject(new Error(stderr.trim() || `Python exited with code ${code}`));
      }
    });

    py.on("error", (err) => {
      reject(new Error(`Failed to start Python: ${err.message}`));
    });

    py.stdin.write(JSON.stringify(inputData));
    py.stdin.end();
  });
};

const processJob = async (job) => {
  const { taskId } = job.data;
  const task = await Task.findById(taskId);

  if (!task) {
    throw new Error(`Task ${taskId} not found`);
  }

  // mark running
  task.status = "running";
  task.startedAt = new Date();
  await addLog(task, "Task picked up by worker");

  try {
    const input = {
      taskId: task._id.toString(),
      title: task.title,
      inputText: task.inputText,
      operationType: task.operationType,
    };

    await addLog(task, `Running operation: ${task.operationType}`);
    const { output, logs } = await runPythonWorker(input);

    // parse worker logs
    if (logs) {
      const logLines = logs.split("\n").filter(Boolean);
      for (const line of logLines) {
        task.logs.push({ timestamp: new Date(), message: `[worker] ${line}` });
      }
    }

    // save result
    task.result = output;
    task.status = "success";
    task.completedAt = new Date();
    await addLog(task, "Task completed successfully");
  } catch (err) {
    task.status = "failed";
    task.error = err.message;
    task.completedAt = new Date();
    await addLog(task, `Task failed: ${err.message}`);
  }
};

export const startWorker = () => {
  const connection = new IORedis({
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379"),
    password: process.env.REDIS_PASSWORD || undefined,
    maxRetriesPerRequest: null,
  });

  const worker = new Worker("ai-tasks", processJob, {
    connection,
    concurrency: 3,
  });

  worker.on("completed", (job) => {
    console.log(`Job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(`Job ${job?.id} failed:`, err.message);
  });

  console.log("Task worker started, waiting for jobs...");
  return worker;
};
