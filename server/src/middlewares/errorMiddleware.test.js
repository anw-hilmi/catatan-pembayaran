import assert from "node:assert/strict";
import { test } from "node:test";
import errorMiddleware from "./errorMiddleware.js";

test("internal errors are logged but their details are not returned", (t) => {
  const errorSpy = t.mock.method(console, "error", () => {});
  const res = {
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    end() {
      return this;
    },
  };

  errorMiddleware(
    new Error("database password leaked"),
    { method: "GET", originalUrl: "/api/private" },
    res,
    () => assert.fail("next should not be called"),
  );

  assert.equal(res.statusCode, 500);
  assert.equal(
    res.body.message,
    "Terjadi kesalahan internal. Silakan coba lagi.",
  );
  assert.equal(errorSpy.mock.calls.length, 1);
  assert.match(errorSpy.mock.calls[0].arguments[1].error.message, /database/);
});
