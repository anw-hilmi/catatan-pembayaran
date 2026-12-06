import { createHmac } from "node:crypto";
import AuthRateLimitRepository from "../services/auth/authRateLimitRepository.js";
import response from "../utils/response.js";

const WINDOW_MS = 15 * 60 * 1000;

const createRateLimitMiddleware = ({
  keyPrefix,
  getIdentifier,
  limits,
  message,
}) =>
  async function authRateLimitMiddleware(req, res, next) {
    try {
      const secret = process.env.ACCESS_TOKEN_KEY;
      if (!secret) throw new Error("ACCESS_TOKEN_KEY is not configured");

      const identifier = getIdentifier(req).trim().toLowerCase();
      const ipAddress = req.ip || req.socket.remoteAddress || "unknown";
      const results = await Promise.all(
        limits.map(async ({ scope, maxAttempts }) => {
          const value = scope === "ip" ? ipAddress : identifier;
          const keyHash = createHmac("sha256", secret)
            .update(`${keyPrefix}:${scope}:${value}`)
            .digest("hex");
          const bucket = await AuthRateLimitRepository.consume(
            keyHash,
            WINDOW_MS,
          );
          return { ...bucket, maxAttempts };
        }),
      );
      const exceeded = results.filter(
        ({ attempts, maxAttempts }) => attempts > maxAttempts,
      );

      if (exceeded.length > 0) {
        const retryAt = Math.max(
          ...exceeded.map(
            ({ window_started_at }) =>
              new Date(window_started_at).getTime() + WINDOW_MS,
          ),
        );
        res.set(
          "Retry-After",
          String(Math.max(1, Math.ceil((retryAt - Date.now()) / 1000))),
        );
        return response(res, 429, message, null);
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };

export const loginRateLimitMiddleware = createRateLimitMiddleware({
  keyPrefix: "login",
  getIdentifier: (req) => req.validated.identifier,
  limits: [
    { scope: "identifier", maxAttempts: 10 },
    { scope: "ip", maxAttempts: 30 },
  ],
  message: "Terlalu banyak percobaan login. Silakan coba lagi nanti.",
});

export const otpRateLimitMiddleware = createRateLimitMiddleware({
  keyPrefix: "otp",
  getIdentifier: (req) => req.validated.email,
  limits: [
    { scope: "identifier", maxAttempts: 10 },
    { scope: "ip", maxAttempts: 30 },
  ],
  message:
    "Terlalu banyak percobaan verifikasi OTP. Silakan coba lagi nanti.",
});
