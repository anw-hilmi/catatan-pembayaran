import pool from "../../config/database.js";

const AuthRepository = {
  async findUserByIdentifier(identifier) {
    const result = await pool.query(
      "SELECT * FROM users WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1) LIMIT 1",
      [identifier],
    );
    return result.rows[0] || null;
  },

  async findUserByEmail(email) {
    const result = await pool.query(
      "SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [email],
    );
    return result.rows[0] || null;
  },

  async saveRefreshToken(token) {
    await pool.query("INSERT INTO authentications (token) VALUES ($1)", [
      token,
    ]);
  },

  async verifyRefreshTokenExists(token) {
    const result = await pool.query(
      "SELECT token FROM authentications WHERE token = $1",
      [token],
    );
    return result.rowCount > 0;
  },

  async deleteRefreshToken(token) {
    await pool.query("DELETE FROM authentications WHERE token = $1", [token]);
  },

  async saveOtp(email, otpCode, expiresAt) {
    await pool.query(
      "UPDATE users SET otp_code = $1, otp_expires_at = $2 WHERE LOWER(email) = LOWER($3)",
      [otpCode, expiresAt, email],
    );
  },

  async updatePasswordAndClearOtp(email, hashedPassword) {
    await pool.query(
      "UPDATE users SET password = $1, otp_code = NULL, otp_expires_at = NULL WHERE LOWER(email) = LOWER($2)",
      [hashedPassword, email],
    );
  },
};

export default AuthRepository;
