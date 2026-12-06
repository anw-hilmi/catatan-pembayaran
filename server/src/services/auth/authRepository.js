import pool from "../../config/database.js";

const AuthRepository = {
  async findUserByIdentifier(identifier) {
    const result = await pool.query(
      "SELECT id, role, email, username, password FROM users WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1) LIMIT 1",
      [identifier],
    );
    return result.rows[0] || null;
  },

  async findUserById(id) {
    const result = await pool.query(
      "SELECT id, role, email, username FROM users WHERE id = $1",
      [id],
    );
    return result.rows[0] || null;
  },

  async saveRefreshToken(tokenHash, userId, expiresAt) {
    await pool.query(
      `WITH expired AS (
         DELETE FROM authentications WHERE expires_at <= NOW() RETURNING token
       )
       INSERT INTO authentications (token, user_id, expires_at)
       VALUES ($1, $2, $3)`,
      [tokenHash, userId, expiresAt],
    );
  },

  async rotateRefreshToken(oldTokenHash, newTokenHash, userId, expiresAt) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const deleted = await client.query(
        `DELETE FROM authentications
         WHERE token = $1 AND user_id = $2 AND expires_at > NOW()
         RETURNING token`,
        [oldTokenHash, userId],
      );
      if (deleted.rowCount === 0) {
        await client.query("ROLLBACK");
        return false;
      }

      await client.query(
        "INSERT INTO authentications (token, user_id, expires_at) VALUES ($1, $2, $3)",
        [newTokenHash, userId, expiresAt],
      );
      await client.query("COMMIT");
      return true;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },

  async deleteRefreshToken(tokenHash) {
    await pool.query("DELETE FROM authentications WHERE token = $1", [
      tokenHash,
    ]);
  },

  async saveOtp(email, otpCode) {
    const result = await pool.query(
      `UPDATE users
       SET otp_code = $1,
           otp_expires_at = NOW() + INTERVAL '5 minutes',
           otp_sent_at = NOW(),
           otp_attempts = 0
       WHERE LOWER(email) = LOWER($2)
         AND (otp_sent_at IS NULL OR otp_sent_at <= NOW() - INTERVAL '1 minute')
       RETURNING otp_sent_at`,
      [otpCode, email],
    );
    return result.rows[0] || null;
  },

  async clearOtpAfterDeliveryFailure(email, otpCode, sentAt) {
    await pool.query(
      `UPDATE users
       SET otp_code = NULL, otp_expires_at = NULL, otp_sent_at = NULL,
           otp_attempts = 0
       WHERE LOWER(email) = LOWER($1) AND otp_code = $2 AND otp_sent_at = $3`,
      [email, otpCode, sentAt],
    );
  },

  async checkOtp(email, otpCode) {
    const result = await pool.query(
      `UPDATE users
       SET otp_attempts = CASE
             WHEN otp_code = $2 AND otp_expires_at > NOW() AND otp_attempts < 5
               THEN otp_attempts
             ELSE LEAST(otp_attempts + 1, 5)
           END,
           otp_code = CASE
             WHEN otp_code = $2 AND otp_expires_at > NOW() AND otp_attempts < 5
               THEN otp_code
             WHEN otp_attempts >= 4 THEN NULL
             ELSE otp_code
           END,
           otp_expires_at = CASE
             WHEN otp_code = $2 AND otp_expires_at > NOW() AND otp_attempts < 5
               THEN otp_expires_at
             WHEN otp_attempts >= 4 THEN NULL
             ELSE otp_expires_at
           END
       WHERE LOWER(email) = LOWER($1) AND otp_code IS NOT NULL
       RETURNING otp_code = $2 AND otp_expires_at > NOW() AND otp_attempts < 5 AS valid`,
      [email, otpCode],
    );
    return result.rows[0]?.valid === true;
  },

  async updatePasswordAndClearOtp(email, otpCode, hashedPassword) {
    const result = await pool.query(
      `WITH updated AS (
         UPDATE users
         SET password = $1, otp_code = NULL, otp_expires_at = NULL,
             otp_sent_at = NULL, otp_attempts = 0
         WHERE LOWER(email) = LOWER($2) AND otp_code = $3
           AND otp_expires_at > NOW() AND otp_attempts < 5
         RETURNING id
       ),
       revoked AS (
         DELETE FROM authentications
         WHERE user_id IN (SELECT id FROM updated)
         RETURNING user_id
       )
       SELECT updated.id FROM updated
       CROSS JOIN (SELECT COUNT(*) FROM revoked) AS revoked_sessions`,
      [hashedPassword, email, otpCode],
    );
    return result.rowCount > 0;
  },
};

export default AuthRepository;
