import pool from "../../config/database.js";

const AdminRepository = {
  async findAll() {
    const result = await pool.query(
      "SELECT id, role, email, username, created_at FROM users ORDER BY created_at ASC",
    );
    return result.rows;
  },

  async findById(id) {
    const result = await pool.query(
      "SELECT id, role, email, username, created_at FROM users WHERE id = $1",
      [id],
    );
    return result.rows[0] || null;
  },

  async checkDuplicate(email, username, excludeId = null) {
    if (excludeId) {
      const result = await pool.query(
        "SELECT id FROM users WHERE (LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($2)) AND id != $3 LIMIT 1",
        [email, username, excludeId],
      );
      return result.rowCount > 0;
    }

    const result = await pool.query(
      "SELECT id FROM users WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($2) LIMIT 1",
      [email, username],
    );
    return result.rowCount > 0;
  },

  async create({ id, role, email, username, hashedPassword }) {
    const result = await pool.query(
      "INSERT INTO users (id, role, email, username, password) VALUES ($1, $2, $3, $4, $5) RETURNING id, role, email, username, created_at",
      [id, role, email, username, hashedPassword],
    );
    return result.rows[0];
  },

  async update(id, { role, email, username, hashedPassword }) {
    if (hashedPassword) {
      const result = await pool.query(
        `WITH updated AS (
           UPDATE users SET role = $1, email = $2, username = $3, password = $4
           WHERE id = $5
           RETURNING id, role, email, username, created_at
         ),
         revoked AS (
           DELETE FROM authentications
           WHERE user_id IN (SELECT id FROM updated)
           RETURNING user_id
         )
         SELECT updated.*
         FROM updated
         CROSS JOIN (SELECT COUNT(*) FROM revoked) AS revoked_sessions`,
        [role, email, username, hashedPassword, id],
      );
      return result.rows[0];
    }

    const result = await pool.query(
      "UPDATE users SET role = $1, email = $2, username = $3 WHERE id = $4 RETURNING id, role, email, username, created_at",
      [role, email, username, id],
    );
    return result.rows[0];
  },

  async delete(id) {
    await pool.query("DELETE FROM users WHERE id = $1", [id]);
  },
};

export default AdminRepository;
