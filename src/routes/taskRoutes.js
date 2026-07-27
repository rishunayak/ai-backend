import { Router } from "express";
import * as taskController from "../controllers/taskController.js";
import protect from "../middleware/authMiddleware.js";
import { createTaskRules } from "../validators/taskValidator.js";
import { validate } from "../validators/authValidator.js";

const router = Router();

// all task routes require auth
router.use(protect);

router.post("/", createTaskRules, validate, taskController.createTask);
router.get("/", taskController.getTasks);
router.get("/:id", taskController.getTask);
router.get("/:id/logs", taskController.getTaskLogs);

export default router;
