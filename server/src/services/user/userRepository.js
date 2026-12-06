import pool from "../../config/database.js";

const UserRepository = {
  async findById(id) {
    const result = await pool.query(
      "SELECT id, role, email, username, created_at FROM users WHERE id = $1",
      [id],
    );
    return result.rows[0] || null;
  },

  async checkDuplicate(id, email, username) {
    const result = await pool.query(
      "SELECT id FROM users WHERE (LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($2)) AND id != $3 LIMIT 1",
      [email, username, id],
    );
    return result.rowCount > 0;
  },

  async updateCredentials(id, { email, username, hashedPassword }) {
    if (hashedPassword) {
      const result = await pool.query(
        `WITH updated AS (
           UPDATE users SET email = $1, username = $2, password = $3
           WHERE id = $4
           RETURNING id, role, email, username
         ),
         revoked AS (
           DELETE FROM authentications
           WHERE user_id IN (SELECT id FROM updated)
           RETURNING user_id
         )
         SELECT updated.*
         FROM updated
         CROSS JOIN (SELECT COUNT(*) FROM revoked) AS revoked_sessions`,
        [email, username, hashedPassword, id],
      );
      return result.rows[0];
    }

    const result = await pool.query(
      "UPDATE users SET email = $1, username = $2 WHERE id = $3 RETURNING id, role, email, username",
      [email, username, id],
    );
    return result.rows[0];
  },
};

export default UserRepository;
