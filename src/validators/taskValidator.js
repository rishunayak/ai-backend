import { body } from "express-validator";

export const createTaskRules = [
  body("title")
    .trim()
    .notEmpty().withMessage("Title is required")
    .isLength({ max: 200 }).withMessage("Title too long"),
  body("inputText")
    .notEmpty().withMessage("Input text is required"),
  body("operationType")
    .notEmpty().withMessage("Operation type is required")
    .isIn(["uppercase", "lowercase", "reverse_string", "word_count"])
    .withMessage("Invalid operation type. Allowed: uppercase, lowercase, reverse_string, word_count"),
];
