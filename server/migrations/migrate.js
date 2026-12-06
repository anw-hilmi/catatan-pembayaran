import pool from "../src/config/database.js";

const migrateUpQuery = `
  CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    role VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    username VARCHAR(50) NOT NULL UNIQUE,
    password TEXT NOT NULL,
    otp_code VARCHAR(6),
    otp_expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS authentications (
    token TEXT PRIMARY KEY
  );

  CREATE TABLE IF NOT EXISTS transactions (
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
`;

const migrateDownQuery = `
  DROP TABLE IF EXISTS transactions CASCADE;
  DROP TABLE IF EXISTS authentications CASCADE;
  DROP TABLE IF EXISTS users CASCADE;
`;

const runMigration = async () => {
  const action = process.argv[2];

  try {
    if (action === "up") {
      await pool.query(migrateUpQuery);
      console.log("Migration UP berhasil dijalankan!");
    } else if (action === "down") {
      await pool.query(migrateDownQuery);
      console.log("Migration DOWN berhasil dijalankan!");
    } else {
      console.log(
        "Gunakan argumen 'up' atau 'down'. Contoh: node migrations/migrate.js up",
      );
    }
  } catch (error) {
    console.error("Migration gagal:", error);
  } finally {
    await pool.end();
  }
};

runMigration();
