import * as taskService from "../services/taskService.js";

export const createTask = async (req, res, next) => {
  try {
    const { title, inputText, operationType } = req.body;
    const task = await taskService.createTask(req.user._id, {
      title,
      inputText,
      operationType,
    });

    res.status(201).json({
      success: true,
      message: "Task created and queued",
      data: task,
    });
  } catch (err) {
    next(err);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const { status, page, limit } = req.query;
    const result = await taskService.getUserTasks(req.user._id, {
      status,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getTask = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user._id);
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

export const getTaskLogs = async (req, res, next) => {
  try {
    const task = await taskService.getTaskLogs(req.params.id, req.user._id);
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};
