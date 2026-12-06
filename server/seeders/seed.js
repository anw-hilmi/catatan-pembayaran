import bcrypt from "bcrypt";
import pool from "../src/config/database.js";

const seed = async () => {
  const users = [
    [
      "acc-1",
      "admin",
      "admin@sekolah.sch.id",
      "admin",
      process.env.SEED_ADMIN_PASSWORD,
    ],
    [
      "acc-2",
      "bendahara",
      "bendahara@sekolah.sch.id",
      "bendahara",
      process.env.SEED_BENDAHARA_PASSWORD,
    ],
    [
      "acc-3",
      "guru",
      "guru@sekolah.sch.id",
      "guru",
      process.env.SEED_GURU_PASSWORD,
    ],
  ];

  try {
    for (const [id, role, email, username, password] of users) {
      if (!password || password.length < 8 || !password.trim()) {
        throw new Error(
          `SEED_${role.toUpperCase()}_PASSWORD wajib diisi minimal 8 karakter`,
        );
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await pool.query(
        `INSERT INTO users (id, role, email, username, password)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email) DO NOTHING`,
        [id, role, email, username, hashedPassword],
      );
    }

    console.log("Seeder akun berhasil dijalankan.");
  } catch (error) {
    console.error("Seeder akun gagal:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

seed();
