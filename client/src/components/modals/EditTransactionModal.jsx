import { useState } from "react";
import { FaXmark, FaFloppyDisk } from "react-icons/fa6";
import {
  UNIT_CATEGORIES,
  ACADEMIC_YEARS,
  DEFAULT_ACADEMIC_YEAR,
  MONTHS,
  WEEKS,
} from "../../constants/schoolConfig";

function EditTransactionForm({ transaction, onClose, onSave, showToast }) {
  const validUnit = transaction.unit === "TK" ? "TK" : "MI";
  const initialCats = UNIT_CATEGORIES[validUnit];

  const [academicYear, setAcademicYear] = useState(
    transaction.academicYear || DEFAULT_ACADEMIC_YEAR,
  );
  const [unit, setUnit] = useState(validUnit);
  const [category, setCategory] = useState(
    initialCats.includes(transaction.category)
      ? transaction.category
      : initialCats[0],
  );
  const [studentName, setStudentName] = useState(transaction.studentName || "");
  const [studentClass, setStudentClass] = useState(
    transaction.studentClass || "",
  );
  const [month, setMonth] = useState(
    MONTHS.find(
      (item) => item.toLowerCase() === transaction.month?.trim().toLowerCase(),
    ) || "",
  );
  const [week, setWeek] = useState(
    WEEKS.includes(transaction.week) ? transaction.week : WEEKS[0],
  );
  const [amount, setAmount] = useState(String(transaction.amount || ""));
  const [date, setDate] = useState(
    transaction.date || new Date().toISOString().split("T")[0],
  );
  const [note, setNote] = useState(transaction.note || "");

  const handleUnitChange = (newUnit) => {
    setUnit(newUnit);
    setCategory(UNIT_CATEGORIES[newUnit][0]);
    setWeek(newUnit === "TK" ? WEEKS[0] : "");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!studentName.trim()) {
      showToast("Nama siswa wajib diisi!", "error");
      return;
    }
    if (!studentClass.trim()) {
      showToast("Kelas wajib diisi!", "error");
      return;
    }
    if (!month) {
      showToast("Bulan wajib diisi!", "error");
      return;
    }
    if (!amount || Number(amount) < 1000) {
      showToast("Nominal pembayaran minimal Rp 1.000", "error");
      return;
    }

    onSave({
      ...transaction,
      academicYear,
      unit,
      category,
      studentName: studentName.trim(),
      studentClass: studentClass.trim(),
      month,
      week: unit === "TK" && category === "Tabungan" ? week : null,
      amount: Number(amount),
      date,
      note: note.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-xs p-4">
      <div className="bg-surface rounded-2xl max-w-lg w-full p-6 shadow-xl border border-line max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-line-subtle">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand block">
              {transaction.receiptNo}
            </span>
            <h3 className="font-bold text-lg text-ink-primary">
              Edit Transaksi Pembayaran
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-ink-muted hover:bg-surface-subtle hover:text-ink-primary flex items-center justify-center transition"
            aria-label="Tutup Modal"
          >
            <FaXmark />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                Tahun Ajaran
              </label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full rounded-xl border border-line px-3 py-2.5 text-sm font-medium text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              >
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                Unit Sekolah
              </label>
              <select
                value={unit}
                onChange={(e) => handleUnitChange(e.target.value)}
                className="w-full rounded-xl border border-line px-3 py-2.5 text-sm font-medium text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              >
                <option value="MI">Unit MI</option>
                <option value="TK">Unit TK</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (e.target.value !== "Tabungan") setWeek("");
                  else setWeek(WEEKS[0]);
                }}
                className="w-full rounded-xl border border-line px-3 py-2.5 text-sm font-medium text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              >
                {UNIT_CATEGORIES[unit].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 gap-3.5 ${
              unit === "TK" ? "sm:grid-cols-3" : "sm:grid-cols-2"
            }`}
          >
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                Nama Siswa
              </label>
              <input
                type="text"
                required
                maxLength={30}
                value={studentName}
                onChange={(e) => setStudentName(e.target.value.slice(0, 30))}
                className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                Kelas
              </label>
              <input
                type="text"
                required
                maxLength={4}
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value.slice(0, 4))}
                placeholder="Contoh: 1A / TK B"
                className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                Bulan
              </label>
              <select
                required
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              >
                <option value="">Pilih bulan</option>
                {MONTHS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {unit === "TK" && category === "Tabungan" && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                  Pekan
                </label>
                <select
                  required
                  value={week}
                  onChange={(e) => setWeek(e.target.value)}
                  className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
                >
                  {WEEKS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                Nominal (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                required
                maxLength={9}
                value={amount}
                onKeyDown={(e) => {
                  if ([".", ",", "-", "+", "e", "E"].includes(e.key))
                    e.preventDefault();
                }}
                onChange={(e) =>
                  setAmount(e.target.value.replace(/\D/g, "").slice(0, 9))
                }
                className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm font-bold text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                Tanggal Transaksi
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                Keterangan
              </label>
              <input
                type="text"
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-surface-subtle hover:bg-surface-hover text-ink-primary text-sm font-semibold transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-surface text-sm font-bold shadow-xs transition active:scale-95"
            >
              <FaFloppyDisk />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EditTransactionModal({
  transaction,
  onClose,
  onSave,
  showToast,
}) {
  if (!transaction) return null;

  return (
    <EditTransactionForm
      key={transaction.id}
      transaction={transaction}
      onClose={onClose}
      onSave={onSave}
      showToast={showToast}
    />
  );
}
