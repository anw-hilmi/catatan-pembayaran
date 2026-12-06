import bcrypt from "bcrypt";
import pool from "../src/config/database.js";

const seed = async () => {
  const hashedPassword = await bcrypt.hash("123", 10);

  const users = [
    ["acc-1", "admin", "admin@sekolah.sch.id", "admin", hashedPassword],
    [
      "acc-2",
      "bendahara",
      "bendahara@sekolah.sch.id",
      "bendahara",
      hashedPassword,
    ],
    ["acc-3", "guru", "guru@sekolah.sch.id", "guru", hashedPassword],
  ];

  for (const user of users) {
    await pool.query(
      `INSERT INTO users (id, role, email, username, password)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      user,
    );
  }

  console.log("Seeder akun berhasil dijalankan.");
  await pool.end();
};

seed();
