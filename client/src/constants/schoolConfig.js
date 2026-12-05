export const STORAGE_KEYS = {
  AUTH: "simkeu_auth_v2",
  ACCOUNTS: "simkeu_accounts_v1",
  TRANSACTIONS: "simkeu_transactions_v3",
  RECEIPT_COUNTER: "simkeu_receipt_counter_v3",
};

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

  return {
    id: `trx-init-${num}`,
    receiptNo: `KW-2026-${String(num).padStart(4, "0")}`,
    unit,
    studentName: `Siswa ${unit} ${num}`,
    studentClass,
    payerName: `Wali Siswa ${num}`,
    category,
    amount: 50000 * ((index % 4) + 1),
    date: `2026-12-${String((index % 28) + 1).padStart(2, "0")}`,
    note: `${category} Bulan Desember`,
    deletedAt: null,
  };
});
