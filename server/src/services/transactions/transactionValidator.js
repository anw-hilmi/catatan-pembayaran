import Joi from "joi";

export const transactionPayloadSchema = Joi.object({
  academicYear: Joi.string().required().messages({
    "any.required": "Tahun ajaran wajib diisi",
  }),
  unit: Joi.string().valid("MI", "TK").required().messages({
    "any.only": "Unit harus MI atau TK",
    "any.required": "Unit wajib diisi",
  }),
  studentName: Joi.string().trim().max(30).required().messages({
    "any.required": "Nama wajib diisi",
    "string.empty": "Nama wajib diisi",
    "string.max": "Nama maksimal 30 karakter",
  }),
  studentClass: Joi.string().trim().max(4).required().messages({
    "any.required": "Kelas wajib diisi",
    "string.empty": "Kelas wajib diisi",
    "string.max": "Kelas maksimal 4 karakter",
  }),
  month: Joi.string()
    .valid(
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
    )
    .required()
    .messages({
      "any.only": "Bulan pembayaran tidak valid",
      "any.required": "Bulan wajib diisi",
    }),
  week: Joi.when("unit", {
    is: "TK",
    then: Joi.when("category", {
      is: "Tabungan",
      then: Joi.string().valid("Pekan 1", "Pekan 2").required().messages({
        "any.only": "Pekan harus Pekan 1 atau Pekan 2",
        "any.required": "Pekan wajib diisi untuk unit TK kategori Tabungan",
      }),
      otherwise: Joi.any().strip(),
    }),
    otherwise: Joi.any().strip(),
  }),
  category: Joi.string().trim().required().messages({
    "any.required": "Kategori pembayaran wajib diisi",
  }),
  amount: Joi.number().integer().min(1000).max(999999999).required().messages({
    "number.base": "Nominal harus berupa angka",
    "number.integer": "Nominal harus bilangan bulat",
    "number.min": "Nominal minimal Rp 1.000",
    "number.max": "Nominal maksimal Rp 999.999.999",
    "any.required": "Nominal wajib diisi",
  }),
  date: Joi.string().required().messages({
    "any.required": "Tanggal transaksi wajib diisi",
  }),
  note: Joi.string().trim().required().messages({
    "any.required": "Keterangan wajib diisi",
  }),
});

export const transactionQuerySchema = Joi.object({
  academicYear: Joi.string().optional(),
  unit: Joi.string().valid("MI", "TK").optional(),
  category: Joi.string().optional(),
  search: Joi.string().allow("").optional(),
  deleted: Joi.string().valid("true", "false").optional(),
});
