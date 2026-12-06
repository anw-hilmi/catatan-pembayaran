import pool from "../../config/database.js";

const AuthRateLimitRepository = {
  async consume(keyHash, windowMs) {
    const result = await pool.query(
      `INSERT INTO login_rate_limits (key_hash, attempts, window_started_at)
       VALUES ($1, 1, NOW())
       ON CONFLICT (key_hash) DO UPDATE
       SET attempts = CASE
             WHEN login_rate_limits.window_started_at <=
               NOW() - ($2::bigint * INTERVAL '1 millisecond')
               THEN 1
             ELSE login_rate_limits.attempts + 1
           END,
           window_started_at = CASE
             WHEN login_rate_limits.window_started_at <=
               NOW() - ($2::bigint * INTERVAL '1 millisecond')
               THEN NOW()
             ELSE login_rate_limits.window_started_at
           END
       RETURNING attempts, window_started_at`,
      [keyHash, windowMs],
    );
    return result.rows[0];
  },

  async clearExpired(windowMs) {
    const result = await pool.query(
      `DELETE FROM login_rate_limits
       WHERE window_started_at <=
         NOW() - ($1::bigint * INTERVAL '1 millisecond')`,
      [windowMs],
    );
    return result.rowCount;
  },
};

export default AuthRateLimitRepository;
