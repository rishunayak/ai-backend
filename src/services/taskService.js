import Task from "../models/Task.js";
import { addTaskToQueue } from "../queues/taskQueue.js";
import ApiError from "../utils/ApiError.js";

export const createTask = async (userId, { title, inputText, operationType }) => {
  const task = await Task.create({
    user: userId,
    title,
    inputText,
    operationType,
  });

  task.logs.push({ timestamp: new Date(), message: "Task created, queued for processing" });
  await task.save();

  await addTaskToQueue(task._id);
  return task;
};

export const getUserTasks = async (userId, { status, page = 1, limit = 20 }) => {
  const filter = { user: userId };
  if (status) filter.status = status;

  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select("-logs"),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getTaskById = async (taskId, userId) => {
  const task = await Task.findOne({ _id: taskId, user: userId });
  if (!task) throw new ApiError(404, "Task not found");
  return task;
};

export const getTaskLogs = async (taskId, userId) => {
  const task = await Task.findOne({ _id: taskId, user: userId }).select("logs status title");
  if (!task) throw new ApiError(404, "Task not found");
  return task;
};
