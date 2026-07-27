# AI Task Platform - Backend & Worker

This is the backend service for the AI Task Platform. It provides a robust REST API with secure authentication, and a background task processing system powered by Redis and BullMQ. The background worker spawns a Python script to handle intensive tasks.

## 🚀 Tech Stack

- **Runtime:** [Node.js](https://nodejs.org/)
- **Framework:** [Express.js](https://expressjs.com/)
- **Database:** [MongoDB](https://www.mongodb.com/) (via Mongoose)
- **Queue/Worker:** [BullMQ](https://docs.bullmq.io/) & [Redis](https://redis.io/)
- **Authentication:** JWT (JSON Web Tokens) with Refresh Token rotation
- **Background Worker:** Python 3 (spawned via `child_process`)

## 📁 Project Structure

```text
backend project/
├── src/
│   ├── config/       # Database and environment configurations
│   ├── controllers/  # Route handlers (auth, tasks)
│   ├── middleware/   # Express middlewares (auth, error handling, rate limiting)
│   ├── models/       # Mongoose database schemas (User, Task)
│   ├── queues/       # BullMQ setup and Python task worker
│   ├── routes/       # API route definitions
│   ├── services/     # Core business logic
│   ├── utils/        # Helper classes (ApiError)
│   └── validators/   # Request validation logic
├── worker/           # Python background worker scripts
├── .env              # Environment variables
└── server.js         # Application entry point
```

## 🛠️ Setup & Installation

### Prerequisites
- Node.js installed
- Python 3 installed
- A MongoDB database (e.g., MongoDB Atlas)
- A Redis instance (e.g., Upstash or local Docker)

### Installation
1. **Navigate to the backend directory and install dependencies:**
   ```bash
   cd "backend project"
   npm install
   ```

2. **Configure Environment Variables:**
   Copy the example environment file and update it with your credentials:
   ```bash
   cp .env.example .env
   ```
   **Required `.env` variables:**
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_ACCESS_SECRET=your_access_secret
   JWT_REFRESH_SECRET=your_refresh_secret
   REDIS_HOST=your_redis_host
   REDIS_PORT=your_redis_port
   REDIS_PASSWORD=your_redis_password
   ```

3. **Start the server (Development Mode):**
   ```bash
   npm run dev
   ```
   This will start the Express API on port `5000` and automatically spin up the BullMQ task worker to listen for incoming jobs.

## ⚙️ Background Task Architecture

When a user submits a task via the API:
1. The `taskController` saves the task to MongoDB with a `pending` status.
2. The task ID is pushed onto the **BullMQ Redis Queue**.
3. The `taskWorker.js` process picks up the job from Redis.
4. The worker spawns a **Python process** (`worker/processor.py`) using the OS-appropriate command (`py` on Windows, `python3` on Linux).
5. The Python script executes the intensive operation and returns the result via standard output.
6. The Node.js worker parses the result, updates the database status to `success`, and saves the output.

## 🔐 Security Features

- **JWT Rotation:** Refresh tokens are rotated upon use to prevent replay attacks.
- **Helmet:** Sets secure HTTP headers.
- **Rate Limiting:** Protects auth endpoints against brute-force attacks.
- **Express Validator:** Sanitizes and validates all incoming user input.

## 🛳️ Deployment

When deploying this backend, ensure the hosting environment supports **both Node.js and Python**. 
If deploying via Docker, use a multi-stage Dockerfile or a base image like `node:alpine` and explicitly install `python3`.
