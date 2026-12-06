import pool from "../src/config/database.js";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const migrateUpQuery = `
  CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    role VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    username VARCHAR(50) NOT NULL UNIQUE,
    password TEXT NOT NULL,
    otp_code VARCHAR(6),
    otp_expires_at TIMESTAMPTZ,
    otp_sent_at TIMESTAMPTZ,
    otp_attempts INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS authentications (
    token TEXT PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id VARCHAR(50) PRIMARY KEY,
    receipt_no VARCHAR(30) NOT NULL UNIQUE,
    academic_year VARCHAR(20) NOT NULL,
    unit VARCHAR(10) NOT NULL,
    student_name VARCHAR(100) NOT NULL,
    student_class VARCHAR(30) NOT NULL,
    month VARCHAR(20) NOT NULL,
    week VARCHAR(20),
    category VARCHAR(50) NOT NULL,
    amount INTEGER NOT NULL,
    date VARCHAR(20) NOT NULL,
    note TEXT,
    created_by_user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  );

  DO $$
  BEGIN
    IF EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND table_name = 'transactions'
        AND column_name = 'payer_name'
    ) AND NOT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND table_name = 'transactions'
        AND column_name = 'month'
    ) THEN
      ALTER TABLE transactions RENAME COLUMN payer_name TO month;
    END IF;
  END $$;

  ALTER TABLE transactions
    ADD COLUMN IF NOT EXISTS created_by_user_id VARCHAR(50)
    REFERENCES users(id) ON DELETE SET NULL;
  ALTER TABLE transactions ADD COLUMN IF NOT EXISTS week VARCHAR(20);

  CREATE TABLE IF NOT EXISTS login_rate_limits (
    key_hash CHAR(64) PRIMARY KEY,
    attempts INTEGER NOT NULL CHECK (attempts > 0),
    window_started_at TIMESTAMPTZ NOT NULL
  );

  ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_sent_at TIMESTAMPTZ;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_attempts INTEGER DEFAULT 0;
  UPDATE users
  SET otp_code = NULL, otp_expires_at = NULL, otp_attempts = 0
  WHERE otp_code IS NOT NULL AND otp_sent_at IS NULL;
  UPDATE users SET otp_attempts = 0 WHERE otp_attempts IS NULL;
  ALTER TABLE users ALTER COLUMN otp_attempts SET DEFAULT 0;
  ALTER TABLE users ALTER COLUMN otp_attempts SET NOT NULL;

  ALTER TABLE authentications
    ADD COLUMN IF NOT EXISTS user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE;
  ALTER TABLE authentications ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
  DELETE FROM authentications WHERE user_id IS NULL OR expires_at IS NULL;
  ALTER TABLE authentications ALTER COLUMN user_id SET NOT NULL;
  ALTER TABLE authentications ALTER COLUMN expires_at SET NOT NULL;

  CREATE INDEX IF NOT EXISTS idx_transactions_deleted_at
    ON transactions (deleted_at)
    WHERE deleted_at IS NOT NULL;
  CREATE INDEX IF NOT EXISTS idx_transactions_created_by_user_id
    ON transactions (created_by_user_id);
  CREATE INDEX IF NOT EXISTS idx_login_rate_limits_window
    ON login_rate_limits (window_started_at);
`;

const migrateDownQuery = `
  DROP TABLE IF EXISTS transactions CASCADE;
  DROP TABLE IF EXISTS login_rate_limits CASCADE;
  DROP TABLE IF EXISTS authentications CASCADE;
  DROP TABLE IF EXISTS users CASCADE;
`;

export const migrateUp = () => pool.query(migrateUpQuery);
export const migrateDown = () => pool.query(migrateDownQuery);

const runMigration = async () => {
  const action = process.argv[2];

  try {
    if (action === "up") {
      await migrateUp();
      console.log("Migration UP berhasil dijalankan!");
    } else if (action === "down") {
      await migrateDown();
      console.log("Migration DOWN berhasil dijalankan!");
    } else {
      console.log(
        "Gunakan argumen 'up' atau 'down'. Contoh: node migrations/migrate.js up",
      );
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Migration gagal:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  runMigration();
}
