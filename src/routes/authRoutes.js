import { Router } from "express";
import * as authController from "../controllers/authController.js";
import protect from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimiter.js";
import { registerRules, loginRules, validate } from "../validators/authValidator.js";

const router = Router();

router.post("/register", authLimiter, registerRules, validate, authController.register);
router.post("/login", authLimiter, loginRules, validate, authController.login);
router.post("/refresh-token", authController.refreshToken);
router.post("/logout", protect, authController.logout);
router.get("/me", protect, authController.getMe);

export default router;
