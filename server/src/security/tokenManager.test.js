import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";

process.env.ACCESS_TOKEN_KEY = "test-access-secret";
process.env.REFRESH_TOKEN_KEY = "test-refresh-secret";

const { default: TokenManager } = await import("./tokenManager.js");

test("generated access and refresh tokens include type and expiration", () => {
  const payload = { id: "test-user", role: "admin" };
  const accessToken = TokenManager.generateAccessToken(payload);
  const refreshToken = TokenManager.generateRefreshToken(payload);
  const accessClaims = jwt.decode(accessToken);
  const refreshClaims = jwt.decode(refreshToken);

  assert.equal(accessClaims.tokenType, "access");
  assert.ok(accessClaims.exp > accessClaims.iat);
  assert.equal(refreshClaims.tokenType, "refresh");
  assert.ok(refreshClaims.exp > refreshClaims.iat);
});

test("expired access tokens are rejected with 401", () => {
  const token = jwt.sign(
    { id: "test-user", tokenType: "access" },
    process.env.ACCESS_TOKEN_KEY,
    { expiresIn: -1, algorithm: "HS256" },
  );

  assert.throws(() => TokenManager.verifyAccessToken(token), {
    statusCode: 401,
  });
});

test("refresh tokens cannot be used as access tokens", () => {
  const token = TokenManager.generateRefreshToken({
    id: "test-user",
    role: "admin",
  });

  assert.throws(() => TokenManager.verifyAccessToken(token), {
    statusCode: 401,
  });
});
