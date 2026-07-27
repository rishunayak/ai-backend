import mongoose from "mongoose";

const logSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    message: String,
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    inputText: {
      type: String,
      required: [true, "Input text is required"],
    },
    operationType: {
      type: String,
      required: true,
      enum: ["uppercase", "lowercase", "reverse_string", "word_count"],
    },
    status: {
      type: String,
      enum: ["pending", "running", "success", "failed"],
      default: "pending",
      index: true,
    },
    result: String,
    error: String,
    logs: [logSchema],
    startedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

// compound index for user's tasks filtered by status
taskSchema.index({ user: 1, status: 1, createdAt: -1 });

export default mongoose.model("Task", taskSchema);
