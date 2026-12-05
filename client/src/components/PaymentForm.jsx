import { useState } from "react";
import { FaCircleCheck } from "react-icons/fa6";
import {
  UNIT_CATEGORIES,
  ACADEMIC_YEARS,
  DEFAULT_ACADEMIC_YEAR,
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
  const [academicYear, setAcademicYear] = useState(DEFAULT_ACADEMIC_YEAR);
  const [unit, setUnit] = useState("MI");
  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [payerName, setPayerName] = useState("");
  const [category, setCategory] = useState(UNIT_CATEGORIES.MI[0]);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [note, setNote] = useState("");

  const handleUnitChange = (newUnit) => {
    setUnit(newUnit);
    setCategory(UNIT_CATEGORIES[newUnit][0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!studentName.trim()) {
      showToast("Silakan isi nama siswa terlebih dahulu!", "error");
      return;
    }
    if (!studentClass.trim()) {
      showToast("Silakan isi kelas terlebih dahulu!", "error");
      return;
    }
    if (!payerName.trim()) {
      showToast("Silakan isi nama pembayar terlebih dahulu!", "error");
      return;
    }
    if (!amount || Number(amount) < 1000) {
      showToast("Nominal pembayaran minimal Rp 1.000", "error");
      return;
    }

    onSubmitPayment({
      academicYear,
      studentName: studentName.trim(),
      studentClass: studentClass.trim(),
      payerName: payerName.trim(),
      unit,
      category,
      amount: Number(amount),
      date,
      note: note.trim() || category,
    });

    setStudentName("");
    setStudentClass("");
    setPayerName("");
    setAmount("");
    setNote("");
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
            onChange={(e) => setCategory(e.target.value)}
            options={UNIT_CATEGORIES[unit]}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Nama Siswa"
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Masukkan nama lengkap siswa"
          />
          <InputField
            label="Kelas"
            type="text"
            required
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value)}
            placeholder="Contoh: 1A / TK B"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Nama Pembayar"
            type="text"
            required
            value={payerName}
            onChange={(e) => setPayerName(e.target.value)}
            placeholder="Masukkan nama orang tua / pembayar"
          />
          <InputField
            label="Nominal Pembayaran (Rp)"
            type="number"
            min="1000"
            required
            value={amount}
            onWheel={(e) => e.target.blur()}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Contoh: 150000"
            className="font-bold [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
            onChange={(e) => setNote(e.target.value)}
            placeholder="Misal: LKS Semester 1 / SPP Des"
            className="font-normal"
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="submit"
            className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-surface font-bold text-sm shadow-sm transition active:scale-95"
          >
            <FaCircleCheck />
            <span>Simpan Pembayaran</span>
          </button>
        </div>
      </form>
    </div>
  );
}
