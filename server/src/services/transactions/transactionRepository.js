import pool from "../../config/database.js";

const mapRow = (row) => ({
  id: row.id,
  receiptNo: row.receipt_no,
  academicYear: row.academic_year,
  unit: row.unit,
  studentName: row.student_name,
  studentClass: row.student_class,
  month: row.month,
  week: row.week,
  createdByUserId: row.created_by_user_id,
  createdByUsername: row.created_by_username || null,
  category: row.category,
  amount: Number(row.amount),
  date: row.date,
  note: row.note,
  deletedAt: row.deleted_at,
  createdAt: row.created_at,
});

const TransactionRepository = {
  async findAll({ academicYear, unit, category, search, isDeleted = false }) {
    const conditions = [
      isDeleted ? "t.deleted_at IS NOT NULL" : "t.deleted_at IS NULL",
    ];
    const params = [];

    if (academicYear) {
      params.push(academicYear);
      conditions.push(`t.academic_year = $${params.length}`);
    }
    if (unit) {
      params.push(unit);
      conditions.push(`t.unit = $${params.length}`);
    }
    if (category) {
      params.push(category);
      conditions.push(`t.category = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(
        `(t.student_name ILIKE $${idx} OR t.student_class ILIKE $${idx} OR t.month ILIKE $${idx} OR t.week ILIKE $${idx} OR t.category ILIKE $${idx} OR t.note ILIKE $${idx})`,
      );
    }

    const query = `
      SELECT t.*, u.username AS created_by_username
      FROM transactions t
      LEFT JOIN users u ON u.id = t.created_by_user_id
      WHERE ${conditions.join(" AND ")}
      ORDER BY t.date DESC, t.created_at DESC
    `;
    const result = await pool.query(query, params);
    return result.rows.map(mapRow);
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT t.*, u.username AS created_by_username
       FROM transactions t
       LEFT JOIN users u ON u.id = t.created_by_user_id
       WHERE t.id = $1`,
      [id],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  },

  async create(data) {
    const result = await pool.query(
      `WITH inserted AS (
        INSERT INTO transactions (
        id, receipt_no, academic_year, unit, student_name, student_class,
        month, week, category, amount, date, note, created_by_user_id
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        RETURNING *
      )
      SELECT inserted.*, users.username AS created_by_username
      FROM inserted
      LEFT JOIN users ON users.id = inserted.created_by_user_id`,
      [
        data.id,
        data.receiptNo,
        data.academicYear,
        data.unit,
        data.studentName,
        data.studentClass,
        data.month,
        data.week,
        data.category,
        data.amount,
        data.date,
        data.note,
        data.createdByUserId,
      ],
    );
    return mapRow(result.rows[0]);
  },

  async update(id, data, userId) {
    const result = await pool.query(
      `WITH updated AS (
        UPDATE transactions SET
          academic_year = $1,
          unit = $2,
          student_name = $3,
          student_class = $4,
          month = $5,
          week = $6,
          category = $7,
          amount = $8,
          date = $9,
          note = $10
        WHERE id = $11
          AND deleted_at IS NULL
          AND created_by_user_id = $12
        RETURNING *
      )
      SELECT updated.*, users.username AS created_by_username
      FROM updated
      LEFT JOIN users ON users.id = updated.created_by_user_id`,
      [
        data.academicYear,
        data.unit,
        data.studentName,
        data.studentClass,
        data.month,
        data.week,
        data.category,
        data.amount,
        data.date,
        data.note,
        id,
        userId,
      ],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  },

  async softDelete(id, userId) {
    const result = await pool.query(
      `WITH deleted AS (
         UPDATE transactions
         SET deleted_at = NOW()
         WHERE id = $1
           AND created_by_user_id = $2
           AND deleted_at IS NULL
         RETURNING *
       )
       SELECT deleted.*, users.username AS created_by_username
       FROM deleted
       LEFT JOIN users ON users.id = deleted.created_by_user_id`,
      [id, userId],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  },

  async restore(id, userId) {
    const result = await pool.query(
      `WITH restored AS (
         UPDATE transactions
         SET deleted_at = NULL
         WHERE id = $1
           AND created_by_user_id = $2
           AND deleted_at IS NOT NULL
         RETURNING *
       )
       SELECT restored.*, users.username AS created_by_username
       FROM restored
       LEFT JOIN users ON users.id = restored.created_by_user_id`,
      [id, userId],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  },

  async restoreAll(userId) {
    const result = await pool.query(
      `UPDATE transactions
       SET deleted_at = NULL
       WHERE deleted_at IS NOT NULL AND created_by_user_id = $1`,
      [userId],
    );
    return result.rowCount;
  },

  async permanentDelete(id, userId) {
    const result = await pool.query(
      "DELETE FROM transactions WHERE id = $1 AND created_by_user_id = $2",
      [id, userId],
    );
    return result.rowCount;
  },

  async emptyTrash(userId) {
    const result = await pool.query(
      `DELETE FROM transactions
       WHERE deleted_at IS NOT NULL AND created_by_user_id = $1`,
      [userId],
    );
    return result.rowCount;
  },

  async deleteExpiredSoftDeleted() {
    const result = await pool.query(
      "DELETE FROM transactions WHERE deleted_at < NOW() - INTERVAL '30 days'",
    );
    return result.rowCount;
  },
};

export default TransactionRepository;
