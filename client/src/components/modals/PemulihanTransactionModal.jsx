import { FaXmark, FaRotateLeft } from "react-icons/fa6";
import { formatRupiah } from "../../utils/formatters";

export default function PemulihanTransactionModal({
  isOpen,
  onClose,
  onConfirm,
  transaction = null,
  bulkCount = 0,
}) {
  if (!isOpen) return null;

  const isBulk = bulkCount > 0 && !transaction;
  const isMI = transaction?.unit === "MI";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-xs p-4">
      <div className="bg-surface rounded-2xl max-w-md w-full p-6 shadow-xl border border-line">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-soft text-brand-ink flex items-center justify-center shrink-0">
              <FaRotateLeft className="text-base" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-ink-primary leading-tight">
                {isBulk ? "Pulihkan Semua Transaksi" : "Pulihkan Transaksi"}
              </h3>
              <p className="text-xs text-ink-secondary mt-0.5">
                Kembalikan data ke Laporan
              </p>
            </div>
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

        <div className="mt-4 space-y-3">
          <p className="text-sm text-ink-secondary leading-relaxed">
            {isBulk ? (
              <>
                Apakah Anda yakin ingin memulihkan semua{" "}
                <strong className="text-ink-primary">
                  {bulkCount} transaksi
                </strong>{" "}
                yang Anda catat ke daftar laporan utama? Total kas di dashboard
                akan otomatis diperbarui.
              </>
            ) : (
              <>
                Transaksi ini akan dikembalikan ke{" "}
                <strong className="text-ink-primary">Laporan</strong> dan
                kembali dihitung dalam ringkasan keuangan.
              </>
            )}
          </p>

          {transaction && (
            <div className="p-3.5 rounded-xl bg-surface-subtle border border-line space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-primary">
                  {transaction.studentName || "-"}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                    isMI ? "bg-mi-soft text-mi-ink" : "bg-tk-soft text-tk-ink"
                  }`}
                >
                  Unit {transaction.unit}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-ink-secondary">
                <span>{transaction.category}</span>
                <span className="font-extrabold text-brand-ink">
                  {formatRupiah(transaction.amount)}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-surface-subtle hover:bg-surface-hover text-ink-primary text-sm font-semibold transition"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-surface text-sm font-bold shadow-xs transition active:scale-95"
          >
            <FaRotateLeft />
            <span>{isBulk ? "Pulihkan Semua" : "Ya, Pulihkan"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
