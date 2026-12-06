import { createHash } from "node:crypto";
import jwt from "jsonwebtoken";

import AuthenticationError from "../exceptions/authenticationError.js";

const ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || "15m";
const REFRESH_TOKEN_TTL = process.env.REFRESH_TOKEN_TTL || "7d";

const getSecret = (key) => {
  const secret = process.env[key];
  if (!secret) throw new Error(`${key} is not configured`);
  return secret;
};

const signToken = (payload, secretKey, tokenType, expiresIn) =>
  jwt.sign(
    { ...payload, tokenType },
    getSecret(secretKey),
    { expiresIn, algorithm: "HS256" },
  );

const verifyToken = (token, secretKey, tokenType) => {
  let payload;
  try {
    payload = jwt.verify(token, getSecret(secretKey), {
      algorithms: ["HS256"],
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AuthenticationError("Sesi login tidak valid atau kedaluwarsa");
    }
    throw error;
  }

  if (!payload.exp || payload.tokenType !== tokenType) {
    throw new AuthenticationError("Sesi login tidak valid atau kedaluwarsa");
  }

  return payload;
};

const TokenManager = {
  generateAccessToken: (payload) =>
    signToken(payload, "ACCESS_TOKEN_KEY", "access", ACCESS_TOKEN_TTL),
  generateRefreshToken: (payload) =>
    signToken(payload, "REFRESH_TOKEN_KEY", "refresh", REFRESH_TOKEN_TTL),
  verifyAccessToken: (token) =>
    verifyToken(token, "ACCESS_TOKEN_KEY", "access"),
  verifyRefreshToken: (token) =>
    verifyToken(token, "REFRESH_TOKEN_KEY", "refresh"),
  hashRefreshToken: (token) =>
    createHash("sha256").update(token).digest("hex"),
};

export default TokenManager;
