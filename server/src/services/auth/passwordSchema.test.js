import assert from "node:assert/strict";
import { test } from "node:test";
import { createAccountSchema } from "../admin/adminValidator.js";
import { resetPasswordSchema } from "./authValidator.js";
import { updateProfileSchema } from "../user/userValidator.js";

test("password changes require at least eight non-whitespace characters", () => {
  const baseReset = { email: "user@example.com", otp: "123456" };
  assert.equal(
    resetPasswordSchema.validate({
      ...baseReset,
      newPassword: "1234567",
    }).error.details[0].type,
    "string.min",
  );
  assert.equal(
    resetPasswordSchema.validate({
      ...baseReset,
      newPassword: "        ",
    }).error.details[0].type,
    "string.pattern.base",
  );
  assert.equal(
    resetPasswordSchema.validate({
      ...baseReset,
      newPassword: "securepass",
    }).error,
    undefined,
  );
});

test("account creation and profile updates use the same password policy", () => {
  const account = {
    role: "guru",
    email: "user@example.com",
    username: "teacher",
    password: "short",
  };
  assert.equal(createAccountSchema.validate(account).error.details[0].type, "string.min");
  assert.equal(
    updateProfileSchema.validate({
      email: "user@example.com",
      username: "teacher",
      password: "        ",
    }).error.details[0].type,
    "string.pattern.base",
  );
  assert.equal(
    updateProfileSchema.validate({
      email: "user@example.com",
      username: "teacher",
      password: "",
    }).error,
    undefined,
  );
});
