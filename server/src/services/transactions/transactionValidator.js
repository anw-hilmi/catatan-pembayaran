import Joi from "joi";

export const transactionPayloadSchema = Joi.object({
  academicYear: Joi.string().required().messages({
    "any.required": "Tahun ajaran wajib diisi",
  }),
  unit: Joi.string().valid("MI", "TK").required().messages({
    "any.only": "Unit harus MI atau TK",
    "any.required": "Unit wajib diisi",
  }),
  studentName: Joi.string().trim().required().messages({
    "any.required": "Nama siswa wajib diisi",
  }),
  studentClass: Joi.string().trim().required().messages({
    "any.required": "Kelas wajib diisi",
  }),
  payerName: Joi.string().trim().required().messages({
    "any.required": "Nama pembayar wajib diisi",
  }),
  category: Joi.string().trim().required().messages({
    "any.required": "Kategori pembayaran wajib diisi",
  }),
  amount: Joi.number().integer().min(1000).required().messages({
    "number.min": "Nominal minimal Rp 1.000",
    "any.required": "Nominal wajib diisi",
  }),
  date: Joi.string().required().messages({
    "any.required": "Tanggal transaksi wajib diisi",
  }),
  note: Joi.string().allow("", null).optional(),
});

export const transactionQuerySchema = Joi.object({
  academicYear: Joi.string().optional(),
  unit: Joi.string().valid("MI", "TK").optional(),
  category: Joi.string().optional(),
  search: Joi.string().allow("").optional(),
  deleted: Joi.string().valid("true", "false").optional(),
});
