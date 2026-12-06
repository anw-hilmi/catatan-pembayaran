import { Router } from "express";
import AuthController from "./authController.js";
import validate from "../../middlewares/validateMiddleware.js";
import {
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  verifyOtpSchema,
  resetPasswordSchema,
} from "./authValidator.js";

const router = Router();

router.post("/login", validate(loginSchema), AuthController.login);
router.put(
  "/refresh",
  validate(refreshTokenSchema),
  AuthController.refreshToken,
);
router.delete("/logout", validate(refreshTokenSchema), AuthController.logout);
router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  AuthController.forgotPassword,
);
router.post("/verify-otp", validate(verifyOtpSchema), AuthController.verifyOtp);
router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  AuthController.resetPassword,
);

export default router;
