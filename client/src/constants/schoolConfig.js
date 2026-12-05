export const STORAGE_KEYS = {
  AUTH: "simkeu_auth_v2",
  ACCOUNTS: "simkeu_accounts_v2",
  TRANSACTIONS: "simkeu_transactions_v4",
  RECEIPT_COUNTER: "simkeu_receipt_counter_v4",
};

export const ACADEMIC_YEARS = ["2025/2026", "2026/2027", "2027/2028"];

export const DEFAULT_ACADEMIC_YEAR = "2026/2027";

export const INITIAL_ACCOUNTS = [
  {
    id: "acc-1",
    role: "admin",
    email: "admin@sekolah.sch.id",
    username: "admin",
    password: "123",
  },
  {
    id: "acc-2",
    role: "bendahara",
    email: "bendahara@sekolah.sch.id",
    username: "bendahara",
    password: "123",
  },
  {
    id: "acc-3",
    role: "guru",
    email: "guru@sekolah.sch.id",
    username: "guru",
    password: "123",
  },
];

export const UNIT_CATEGORIES = {
  MI: ["LKS", "Infaq"],
  TK: ["Tabungan", "SPP", "Pembayaran"],
};

export const INITIAL_TRANSACTIONS = Array.from({ length: 25 }, (_, index) => {
  const num = index + 1;
  const unit = index % 2 === 0 ? "MI" : "TK";
  const categories = UNIT_CATEGORIES[unit];
  const category = categories[Math.floor(index / 2) % categories.length];
  const studentClass =
    unit === "MI" ? `${(index % 6) + 1}A` : index % 4 === 1 ? "TK A" : "TK B";
  const isPrevYear = index >= 18;

  return {
    id: `trx-init-${num}`,
    receiptNo: `KW-2026-${String(num).padStart(4, "0")}`,
    academicYear: isPrevYear ? "2025/2026" : "2026/2027",
    unit,
    studentName: `Siswa ${unit} ${num}`,
    studentClass,
    payerName: `Wali Siswa ${num}`,
    category,
    amount: 50000 * ((index % 4) + 1),
    date: `${isPrevYear ? "2026-05" : "2026-12"}-${String((index % 28) + 1).padStart(2, "0")}`,
    note: `${category} ${isPrevYear ? "Semester Genap" : "Bulan Desember"}`,
    deletedAt: null,
  };
});
