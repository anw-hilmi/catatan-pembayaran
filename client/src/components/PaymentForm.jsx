import { useState } from "react";
import { FaCircleCheck } from "react-icons/fa6";
import {
  UNIT_CATEGORIES,
  ACADEMIC_YEARS,
  DEFAULT_ACADEMIC_YEAR,
  MONTHS,
  WEEKS,
} from "../constants/schoolConfig";

const FIELD_CLASS =
  "w-full rounded-xl border border-line px-3.5 py-3 text-sm font-medium text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand";

function InputField({ label, className = "", ...props }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
        {label}
      </label>
      <input {...props} className={`${FIELD_CLASS} ${className}`.trim()} />
    </div>
  );
}

function SelectField({ label, options = [], className = "", ...props }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
        {label}
      </label>
      <select {...props} className={`${FIELD_CLASS} ${className}`.trim()}>
        {options.map((opt) => {
          const value = typeof opt === "object" ? opt.value : opt;
          const text = typeof opt === "object" ? opt.label : opt;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </div>
  );
}

export default function PaymentForm({ onSubmitPayment, showToast }) {
  const [saving, setSaving] = useState(false);
  const [academicYear, setAcademicYear] = useState(DEFAULT_ACADEMIC_YEAR);
  const [unit, setUnit] = useState("MI");
  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [month, setMonth] = useState("");
  const [week, setWeek] = useState(WEEKS[0]);
  const [category, setCategory] = useState(UNIT_CATEGORIES.MI[0]);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [note, setNote] = useState("");

  const handleUnitChange = (newUnit) => {
    setUnit(newUnit);
    setCategory(UNIT_CATEGORIES[newUnit][0]);
    setWeek(newUnit === "TK" ? WEEKS[0] : "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!studentName.trim()) {
      showToast("Silakan isi nama siswa terlebih dahulu!", "error");
      return;
    }
    if (!studentClass.trim()) {
      showToast("Silakan isi kelas terlebih dahulu!", "error");
      return;
    }
    if (!month) {
      showToast("Silakan isi Bulan terlebih dahulu!", "error");
      return;
    }
    if (!amount || Number(amount) < 1000) {
      showToast("Nominal pembayaran minimal Rp 1.000", "error");
      return;
    }

    setSaving(true);
    try {
      const created = await onSubmitPayment({
        academicYear,
        studentName: studentName.trim(),
        studentClass: studentClass.trim(),
        month,
        week: unit === "TK" && category === "Tabungan" ? week : null,
        unit,
        category,
        amount: Number(amount),
        date,
        note: note.trim(),
      });

      if (!created) return;

      setStudentName("");
      setStudentClass("");
      setMonth("");
      setWeek(WEEKS[0]);
      setAmount("");
      setNote("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-surface rounded-2xl border border-line p-5 sm:p-6 shadow-2xs">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SelectField
            label="Tahun Ajaran"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            options={ACADEMIC_YEARS}
            required
          />
          <SelectField
            label="Pilih Unit Pendidikan"
            value={unit}
            onChange={(e) => handleUnitChange(e.target.value)}
            options={["MI", "TK"]}
            required
          />
          <SelectField
            label="Jenis Pembayaran"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              if (e.target.value !== "Tabungan") setWeek("");
              else setWeek(WEEKS[0]);
            }}
            options={UNIT_CATEGORIES[unit]}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Nama Siswa"
            type="text"
            required
            maxLength={30}
            value={studentName}
            onChange={(e) => setStudentName(e.target.value.slice(0, 30))}
            placeholder="Masukkan nama lengkap siswa"
          />
          <InputField
            label="Kelas"
            type="text"
            required
            maxLength={4}
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value.slice(0, 4))}
            placeholder="Contoh: 1A / TK B"
          />
        </div>

        <div
          className={`grid grid-cols-1 gap-4 ${
            unit === "TK" && category === "Tabungan"
              ? "sm:grid-cols-3"
              : "sm:grid-cols-2"
          }`}
        >
          <SelectField
            label="Bulan"
            required
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            options={[
              { value: "", label: "Pilih bulan" },
              ...MONTHS.map((value) => ({ value, label: value })),
            ]}
          />
          {unit === "TK" && category === "Tabungan" && (
            <SelectField
              label="Pekan"
              required
              value={week}
              onChange={(e) => setWeek(e.target.value)}
              options={WEEKS}
            />
          )}
          <InputField
            label="Nominal Pembayaran (Rp)"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={9}
            required
            value={amount}
            onKeyDown={(e) => {
              if ([".", ",", "-", "+", "e", "E"].includes(e.key))
                e.preventDefault();
            }}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            placeholder="Contoh: 150000"
            className="font-bold"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Tanggal Transaksi"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <InputField
            label="Keterangan"
            type="text"
            value={note}
            required
            onChange={(e) => setNote(e.target.value)}
            placeholder="Misal: LKS Semester 1 / SPP Des"
            className="font-normal"
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-surface font-bold text-sm shadow-sm transition active:scale-95"
          >
            <FaCircleCheck />
            <span>{saving ? "Menyimpan..." : "Simpan Pembayaran"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
