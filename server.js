import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import mongoose from "mongoose";
import connectDB from "./src/config/db.js";
import authRoutes from "./src/routes/authRoutes.js";
import taskRoutes from "./src/routes/taskRoutes.js";
import { globalLimiter } from "./src/middleware/rateLimiter.js";
import errorHandler from "./src/middleware/errorHandler.js";
import { startWorker } from "./src/queues/taskWorker.js";

const app = express();

// security & parsing
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10kb" }));
app.use(morgan("dev"));
app.use(globalLimiter);

// health check for k8s liveness probe
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// readiness check for k8s readiness probe
app.get("/ready", (req, res) => {
  const mongoReady = mongoose.connection.readyState === 1;
  if (mongoReady) {
    res.json({ status: "ready", mongo: "connected" });
  } else {
    res.status(503).json({ status: "not ready", mongo: "disconnected" });
  }
});

// routes
app.get("/", (req, res) => {
  res.json({ message: "API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// error handler
app.use(errorHandler);

// start
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  startWorker();
});
