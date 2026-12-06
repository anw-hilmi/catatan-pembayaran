import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { after, before, test } from "node:test";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const destructiveTestDatabaseAllowed =
  process.env.ALLOW_DESTRUCTIVE_TEST_DATABASE === "true";
const testDatabaseIsClearlyDisposable = (() => {
  if (!testDatabaseUrl) return false;
  try {
    const url = new URL(testDatabaseUrl);
    const databaseName = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
    return /(^|[-_./])(test|testing|ci|disposable)([-_./]|$)/i.test(
      `${url.hostname}/${databaseName}`,
    );
  } catch {
    return false;
  }
})();

if (!testDatabaseUrl) {
  test(
    "PostgreSQL integration tests require a dedicated TEST_DATABASE_URL",
    { skip: true },
    () => {},
  );
} else if (!destructiveTestDatabaseAllowed) {
  throw new Error(
    "Integration tests drop database tables. Set ALLOW_DESTRUCTIVE_TEST_DATABASE=true only for a dedicated disposable TEST_DATABASE_URL.",
  );
} else if (!testDatabaseIsClearlyDisposable) {
  throw new Error(
    "TEST_DATABASE_URL must use a hostname or database name containing a test, testing, ci, or disposable label.",
  );
} else {
  process.env.DATABASE_URL = testDatabaseUrl;
  process.env.NODE_ENV = "test";
  process.env.CRON_SECRET = "integration-test-cron-secret";
  process.env.ACCESS_TOKEN_KEY = "integration-test-access-secret";
  process.env.REFRESH_TOKEN_KEY = "integration-test-refresh-secret";

  const [
    { default: pool },
    { migrateUp },
    { default: app },
    { default: AuthRepository },
    { default: bcrypt },
    { default: TokenManager },
  ] =
    await Promise.all([
      import("./config/database.js"),
      import("../migrations/migrate.js"),
      import("./server/index.js"),
      import("./services/auth/authRepository.js"),
      import("bcrypt"),
      import("./security/tokenManager.js"),
    ]);

  let server;
  let baseUrl;
  let legacyUserId;
  let legacyTransactionId;

  before(async () => {
    await pool.query(
      "DROP TABLE IF EXISTS login_rate_limits, transactions, authentications, users CASCADE",
    );
    await pool.query(`
      CREATE TABLE users (
        id VARCHAR(50) PRIMARY KEY,
        role VARCHAR(20) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        username VARCHAR(50) NOT NULL UNIQUE,
        password TEXT NOT NULL,
        otp_code VARCHAR(6),
        otp_expires_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE authentications (token TEXT PRIMARY KEY);
      CREATE TABLE transactions (
        id VARCHAR(50) PRIMARY KEY,
        receipt_no VARCHAR(30) NOT NULL UNIQUE,
        academic_year VARCHAR(20) NOT NULL,
        unit VARCHAR(10) NOT NULL,
        student_name VARCHAR(100) NOT NULL,
        student_class VARCHAR(30) NOT NULL,
        payer_name VARCHAR(100) NOT NULL,
        category VARCHAR(50) NOT NULL,
        amount INTEGER NOT NULL,
        date VARCHAR(20) NOT NULL,
        note TEXT,
        deleted_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);
    legacyUserId = `legacy-${randomUUID()}`;
    await pool.query(
      `INSERT INTO users (id, role, email, username, password, otp_code, otp_expires_at)
       VALUES ($1, 'guru', $2, $3, 'legacy-hash', '123456', NOW() + INTERVAL '10 minutes')`,
      [legacyUserId, `${legacyUserId}@example.test`, legacyUserId],
    );
    await pool.query(
      "INSERT INTO authentications (token) VALUES ('legacy-refresh-token')",
    );
    legacyTransactionId = `legacy-${randomUUID()}`;
    await pool.query(
      `INSERT INTO transactions (
         id, receipt_no, academic_year, unit, student_name, student_class,
         payer_name, category, amount, date, note
       ) VALUES ($1, $2, '2026/2027', 'MI', 'Siswa Uji', '1',
                 'Orang Tua Uji', 'LKS', 1000, '2026-07-01', '')`,
      [legacyTransactionId, `legacy-${randomUUID().slice(0, 20)}`],
    );
    await migrateUp();

    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (server) {
      const closed = once(server, "close");
      server.close();
      await closed;
    }
    await pool.end();
  });

  test("migration upgrades the legacy schema and invalidates legacy OTP/session data", async () => {
    const transaction = await pool.query(
      "SELECT month FROM transactions WHERE id = $1",
      [legacyTransactionId],
    );
    assert.equal(transaction.rows[0].month, "Orang Tua Uji");
    const transactionOwner = await pool.query(
      "SELECT created_by_user_id FROM transactions WHERE id = $1",
      [legacyTransactionId],
    );
    assert.equal(transactionOwner.rows[0].created_by_user_id, null);
    const oldColumn = await pool.query(
      `SELECT COUNT(*) FROM information_schema.columns
       WHERE table_schema = current_schema()
         AND table_name = 'transactions'
         AND column_name = 'payer_name'`,
    );
    assert.equal(Number(oldColumn.rows[0].count), 0);

    const user = await pool.query(
      "SELECT otp_code, otp_expires_at, otp_sent_at, otp_attempts FROM users WHERE id = $1",
      [legacyUserId],
    );
    assert.deepEqual(user.rows[0], {
      otp_code: null,
      otp_expires_at: null,
      otp_sent_at: null,
      otp_attempts: 0,
    });

    const sessions = await pool.query("SELECT COUNT(*) FROM authentications");
    assert.equal(Number(sessions.rows[0].count), 0);

    const rateLimitTable = await pool.query(
      "SELECT to_regclass('login_rate_limits') AS table_name",
    );
    assert.equal(rateLimitTable.rows[0].table_name, "login_rate_limits");
  });

  test("OTP storage enforces cooldown, expiry, attempt lockout, and one-time reset", async () => {
    const id = `otp-${randomUUID()}`;
    const email = `${id}@example.test`;
    await pool.query(
      `INSERT INTO users (id, role, email, username, password)
       VALUES ($1, 'guru', $2, $1, 'unused')`,
      [id, email],
    );

    assert.ok(await AuthRepository.saveOtp(email, "123456"));
    assert.equal(await AuthRepository.saveOtp(email, "654321"), null);

    let otpState = await pool.query(
      "SELECT otp_code, otp_expires_at FROM users WHERE id = $1",
      [id],
    );
    assert.equal(otpState.rows[0].otp_code, "123456");
    const remainingMs =
      new Date(otpState.rows[0].otp_expires_at).getTime() - Date.now();
    assert.ok(remainingMs > 4 * 60 * 1000 && remainingMs <= 5 * 60 * 1000);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal(await AuthRepository.checkOtp(email, "000000"), false);
    }
    otpState = await pool.query(
      "SELECT otp_code, otp_attempts FROM users WHERE id = $1",
      [id],
    );
    assert.equal(otpState.rows[0].otp_code, null);
    assert.equal(otpState.rows[0].otp_attempts, 5);

    await pool.query(
      "UPDATE users SET otp_sent_at = NOW() - INTERVAL '61 seconds' WHERE id = $1",
      [id],
    );
    assert.ok(await AuthRepository.saveOtp(email, "654321"));
    assert.equal(await AuthRepository.checkOtp(email, "123456"), false);
    await pool.query(
      "UPDATE users SET otp_expires_at = NOW() - INTERVAL '1 second' WHERE id = $1",
      [id],
    );
    assert.equal(await AuthRepository.checkOtp(email, "654321"), false);
    await pool.query(
      "UPDATE users SET otp_sent_at = NOW() - INTERVAL '61 seconds' WHERE id = $1",
      [id],
    );
    assert.ok(await AuthRepository.saveOtp(email, "654321"));
    assert.equal(await AuthRepository.checkOtp(email, "654321"), true);

    await pool.query(
      `INSERT INTO authentications (token, user_id, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
      ["a".repeat(64), id],
    );
    const hashedPassword = await bcrypt.hash("new-password", 4);
    assert.equal(
      await AuthRepository.updatePasswordAndClearOtp(
        email,
        "654321",
        hashedPassword,
      ),
      true,
    );

    const updatedUser = await pool.query(
      "SELECT password, otp_code FROM users WHERE id = $1",
      [id],
    );
    assert.equal(
      await bcrypt.compare("new-password", updatedUser.rows[0].password),
      true,
    );
    assert.equal(updatedUser.rows[0].otp_code, null);
    const remainingSessions = await pool.query(
      "SELECT COUNT(*) FROM authentications WHERE user_id = $1",
      [id],
    );
    assert.equal(Number(remainingSessions.rows[0].count), 0);
  });

  test("transaction mutations are limited to the creator, regardless of role", async () => {
    const users = await Promise.all(
      ["admin", "bendahara"].map(async (role) => {
        const id = `writer-${randomUUID()}`;
        const username = `${role}-${randomUUID().slice(0, 12)}`;
        const email = `${id}@example.test`;
        await pool.query(
          `INSERT INTO users (id, role, email, username, password)
           VALUES ($1, $2, $3, $4, 'unused')`,
          [id, role, email, username],
        );
        return {
          id,
          role,
          username,
          token: TokenManager.generateAccessToken({
            id,
            role,
            username,
            email,
          }),
        };
      }),
    );

    const payload = {
      academicYear: "2026/2027",
      unit: "MI",
      studentName: "Siswa Uji",
      studentClass: "1A",
      month: "Juli",
      category: "LKS",
      amount: 1000,
      date: "2026-07-01",
      note: "Catatan uji",
    };

    for (const owner of users) {
      const otherUser = users.find((user) => user.id !== owner.id);
      const createdResponse = await fetch(`${baseUrl}/api/transactions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${owner.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      assert.equal(createdResponse.status, 201);
      const created = (await createdResponse.json()).data;
      assert.equal(created.createdByUserId, owner.id);
      assert.equal(created.createdByUsername, owner.username);

      const updatePayload = { ...payload, studentName: "Siswa Diubah" };
      const forbiddenResponse = await fetch(
        `${baseUrl}/api/transactions/${created.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${otherUser.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatePayload),
        },
      );
      assert.equal(forbiddenResponse.status, 403);

      const ownerResponse = await fetch(
        `${baseUrl}/api/transactions/${created.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${owner.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatePayload),
        },
      );
      assert.equal(ownerResponse.status, 200);

      const updatedUsername = `${owner.username}-baru`;
      await pool.query("UPDATE users SET username = $1 WHERE id = $2", [
        updatedUsername,
        owner.id,
      ]);
      const listResponse = await fetch(
        `${baseUrl}/api/transactions?unit=MI`,
        { headers: { Authorization: `Bearer ${owner.token}` } },
      );
      assert.equal(listResponse.status, 200);
      const listed = (await listResponse.json()).data.find(
        (transaction) => transaction.id === created.id,
      );
      assert.equal(listed.createdByUsername, updatedUsername);

      const otherDeleteResponse = await fetch(
        `${baseUrl}/api/transactions/${created.id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${otherUser.token}` },
        },
      );
      assert.equal(otherDeleteResponse.status, 403);

      const ownerDeleteResponse = await fetch(
        `${baseUrl}/api/transactions/${created.id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${owner.token}` },
        },
      );
      assert.equal(ownerDeleteResponse.status, 200);

      const otherRestoreResponse = await fetch(
        `${baseUrl}/api/transactions/${created.id}/restore`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${otherUser.token}` },
        },
      );
      assert.equal(otherRestoreResponse.status, 403);

      const ownerRestoreResponse = await fetch(
        `${baseUrl}/api/transactions/${created.id}/restore`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${owner.token}` },
        },
      );
      assert.equal(ownerRestoreResponse.status, 200);

      await fetch(`${baseUrl}/api/transactions/${created.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${owner.token}` },
      });
      const otherPermanentDeleteResponse = await fetch(
        `${baseUrl}/api/transactions/${created.id}/permanent`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${otherUser.token}` },
        },
      );
      assert.equal(otherPermanentDeleteResponse.status, 403);

      const ownerPermanentDeleteResponse = await fetch(
        `${baseUrl}/api/transactions/${created.id}/permanent`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${owner.token}` },
        },
      );
      assert.equal(ownerPermanentDeleteResponse.status, 200);
    }

    const bulkTransactions = [];
    for (const owner of users) {
      const createdResponse = await fetch(`${baseUrl}/api/transactions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${owner.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      assert.equal(createdResponse.status, 201);
      const created = (await createdResponse.json()).data;
      bulkTransactions.push({ owner, id: created.id });
      const deleted = await fetch(`${baseUrl}/api/transactions/${created.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${owner.token}` },
      });
      assert.equal(deleted.status, 200);
    }

    const admin = users.find((user) => user.role === "admin");
    const bendahara = users.find((user) => user.role === "bendahara");
    const adminTransaction = bulkTransactions.find(
      ({ owner }) => owner.role === "admin",
    );
    const bendaharaTransaction = bulkTransactions.find(
      ({ owner }) => owner.role === "bendahara",
    );
    const restoreAllResponse = await fetch(
      `${baseUrl}/api/transactions/restore-all`,
      {
        method: "PATCH",
        headers: { Authorization: `Bearer ${admin.token}` },
      },
    );
    assert.equal(restoreAllResponse.status, 200);

    const bulkStates = await pool.query(
      "SELECT id, deleted_at FROM transactions WHERE id = ANY($1)",
      [[adminTransaction.id, bendaharaTransaction.id]],
    );
    const stateById = new Map(
      bulkStates.rows.map((row) => [row.id, row.deleted_at]),
    );
    assert.equal(stateById.get(adminTransaction.id), null);
    assert.ok(stateById.get(bendaharaTransaction.id));

    const deleteAdminTransaction = await fetch(
      `${baseUrl}/api/transactions/${adminTransaction.id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${admin.token}` },
      },
    );
    assert.equal(deleteAdminTransaction.status, 200);
    const emptyTrashResponse = await fetch(
      `${baseUrl}/api/transactions/trash/empty`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${admin.token}` },
      },
    );
    assert.equal(emptyTrashResponse.status, 200);

    const remaining = await pool.query(
      "SELECT id FROM transactions WHERE id = ANY($1)",
      [[adminTransaction.id, bendaharaTransaction.id]],
    );
    assert.deepEqual(remaining.rows.map((row) => row.id), [
      bendaharaTransaction.id,
    ]);

    const restoreBendaharaTransaction = await fetch(
      `${baseUrl}/api/transactions/${bendaharaTransaction.id}/restore`,
      {
        method: "PATCH",
        headers: { Authorization: `Bearer ${bendahara.token}` },
      },
    );
    assert.equal(restoreBendaharaTransaction.status, 200);
  });

  test("login rate limits by identifier and returns 429 after ten attempts", async () => {
    const identifier = `limited-${randomUUID()}`;
    const request = () =>
      fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password: "wrong-password" }),
      });

    for (let attempt = 0; attempt < 10; attempt += 1) {
      assert.equal((await request()).status, 401);
    }

    const limited = await request();
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get("retry-after")) > 0);
  });

  test("login rate limits a single IP after thirty attempts across identifiers", async () => {
    const ipAddress = "198.51.100.77";
    const request = (attempt) =>
      fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": ipAddress,
        },
        body: JSON.stringify({
          identifier: `ip-limited-${attempt}-${randomUUID()}`,
          password: "wrong-password",
        }),
      });

    for (let attempt = 0; attempt < 30; attempt += 1) {
      assert.equal((await request(attempt)).status, 401);
    }

    assert.equal((await request(30)).status, 429);
  });

  test("OTP guess limits remain active after issuing a new code and cover reset", async () => {
    const id = `otp-limit-${randomUUID()}`;
    const email = `${id}@example.com`;
    const ipAddress = "198.51.100.91";
    await pool.query(
      `INSERT INTO users (id, role, email, username, password)
       VALUES ($1, 'guru', $2, $1, 'unused')`,
      [id, email],
    );
    assert.ok(await AuthRepository.saveOtp(email, "123456"));

    const verify = () =>
      fetch(`${baseUrl}/api/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": ipAddress,
        },
        body: JSON.stringify({ email, otp: "000000" }),
      });

    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal((await verify()).status, 400);
    }

    await pool.query(
      "UPDATE users SET otp_sent_at = NOW() - INTERVAL '61 seconds' WHERE id = $1",
      [id],
    );
    assert.ok(await AuthRepository.saveOtp(email, "654321"));

    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal((await verify()).status, 400);
    }

    const reset = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Forwarded-For": ipAddress,
      },
      body: JSON.stringify({
        email,
        otp: "654321",
        newPassword: "new-secure-password",
      }),
    });
    assert.equal(reset.status, 429);
    assert.ok(Number(reset.headers.get("retry-after")) > 0);
  });

  test("OTP guess limits apply to an IP across different email addresses", async () => {
    const ipAddress = "198.51.100.92";
    const verify = (attempt) =>
      fetch(`${baseUrl}/api/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": ipAddress,
        },
        body: JSON.stringify({
          email: `otp-ip-${attempt}-${randomUUID()}@example.com`,
          otp: "000000",
        }),
      });

    for (let attempt = 0; attempt < 30; attempt += 1) {
      assert.equal((await verify(attempt)).status, 400);
    }

    const limited = await verify(30);
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get("retry-after")) > 0);
  });

  test("cron endpoint requires its secret and deletes only records older than 30 days", async () => {
    const oldId = `old-${randomUUID()}`;
    const recentId = `recent-${randomUUID()}`;
    const insertTransaction = (id, receiptNo, deletedAt) =>
      pool.query(
        `INSERT INTO transactions (
           id, receipt_no, academic_year, unit, student_name, student_class,
           month, category, amount, date, deleted_at
         ) VALUES ($1, $2, '2026/2027', 'MI', 'Siswa Uji', '1', 'Orang Tua',
                   'LKS', 1000, '2026-01-01', $3)`,
        [id, receiptNo, deletedAt],
      );
    await insertTransaction(
      oldId,
      `old-${randomUUID().slice(0, 20)}`,
      new Date(Date.now() - 31 * 24 * 60 * 60 * 1000),
    );
    await insertTransaction(
      recentId,
      `recent-${randomUUID().slice(0, 20)}`,
      new Date(Date.now() - 29 * 24 * 60 * 60 * 1000),
    );

    const endpoint = `${baseUrl}/api/cron/cleanup-transactions`;
    assert.equal((await fetch(endpoint)).status, 401);

    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
    });
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.data.deletedCount, 1);

    const remaining = await pool.query(
      "SELECT id FROM transactions WHERE id = ANY($1)",
      [[oldId, recentId]],
    );
    assert.deepEqual(remaining.rows.map((row) => row.id), [recentId]);
  });
}
