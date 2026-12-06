import { Router } from "express";
import AuthController from "./authController.js";
import validate from "../../middlewares/validateMiddleware.js";
import {
  loginRateLimitMiddleware,
  otpRateLimitMiddleware,
} from "../../middlewares/authRateLimitMiddleware.js";
import {
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  verifyOtpSchema,
  resetPasswordSchema,
} from "./authValidator.js";

const router = Router();

router.post(
  "/login",
  validate(loginSchema),
  loginRateLimitMiddleware,
  AuthController.login,
);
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
router.post(
  "/verify-otp",
  validate(verifyOtpSchema),
  otpRateLimitMiddleware,
  AuthController.verifyOtp,
);
router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  otpRateLimitMiddleware,
  AuthController.resetPassword,
);

export default router;
