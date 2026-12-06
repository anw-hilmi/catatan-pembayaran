import pool from "../../config/database.js";

const mapRow = (row) => ({
  id: row.id,
  receiptNo: row.receipt_no,
  academicYear: row.academic_year,
  unit: row.unit,
  studentName: row.student_name,
  studentClass: row.student_class,
  month: row.month,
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
      isDeleted ? "deleted_at IS NOT NULL" : "deleted_at IS NULL",
    ];
    const params = [];

    if (academicYear) {
      params.push(academicYear);
      conditions.push(`academic_year = $${params.length}`);
    }
    if (unit) {
      params.push(unit);
      conditions.push(`unit = $${params.length}`);
    }
    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(
        `(student_name ILIKE $${idx} OR student_class ILIKE $${idx} OR month ILIKE $${idx} OR category ILIKE $${idx} OR note ILIKE $${idx})`,
      );
    }

    const query = `
      SELECT * FROM transactions
      WHERE ${conditions.join(" AND ")}
      ORDER BY date DESC, created_at DESC
    `;
    const result = await pool.query(query, params);
    return result.rows.map(mapRow);
  },

  async findById(id) {
    const result = await pool.query(
      "SELECT * FROM transactions WHERE id = $1",
      [id],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  },

  async create(data) {
    const result = await pool.query(
      `INSERT INTO transactions (
        id, receipt_no, academic_year, unit, student_name, student_class,
        month, category, amount, date, note
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING *`,
      [
        data.id,
        data.receiptNo,
        data.academicYear,
        data.unit,
        data.studentName,
        data.studentClass,
        data.month,
        data.category,
        data.amount,
        data.date,
        data.note,
      ],
    );
    return mapRow(result.rows[0]);
  },

  async update(id, data) {
    const result = await pool.query(
      `UPDATE transactions SET
        academic_year = $1,
        unit = $2,
        student_name = $3,
        student_class = $4,
        month = $5,
        category = $6,
        amount = $7,
        date = $8,
        note = $9
      WHERE id = $10 AND deleted_at IS NULL
      RETURNING *`,
      [
        data.academicYear,
        data.unit,
        data.studentName,
        data.studentClass,
        data.month,
        data.category,
        data.amount,
        data.date,
        data.note,
        id,
      ],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  },

  async softDelete(id) {
    const result = await pool.query(
      "UPDATE transactions SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
      [id],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  },

  async restore(id) {
    const result = await pool.query(
      "UPDATE transactions SET deleted_at = NULL WHERE id = $1 AND deleted_at IS NOT NULL RETURNING *",
      [id],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  },

  async restoreAll() {
    await pool.query(
      "UPDATE transactions SET deleted_at = NULL WHERE deleted_at IS NOT NULL",
    );
  },

  async permanentDelete(id) {
    await pool.query("DELETE FROM transactions WHERE id = $1", [id]);
  },

  async emptyTrash() {
    await pool.query("DELETE FROM transactions WHERE deleted_at IS NOT NULL");
  },

  async deleteExpiredSoftDeleted() {
    const result = await pool.query(
      "DELETE FROM transactions WHERE deleted_at < NOW() - INTERVAL '30 days'",
    );
    return result.rowCount;
  },
};

export default TransactionRepository;
