import { FaXmark, FaTrashCan } from "react-icons/fa6";

export default function DeleteAccountModal({ account, onClose, onConfirm }) {
  if (!account) return null;

  const isAdmin = account.role === "admin";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-xs p-4">
      <div className="bg-surface rounded-2xl max-w-md w-full p-6 shadow-xl border border-line">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-danger-soft text-danger-ink flex items-center justify-center shrink-0">
              <FaTrashCan className="text-base" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-ink-primary leading-tight">
                Hapus Akun Pengguna
              </h3>
              <p className="text-xs text-ink-secondary mt-0.5">
                Tindakan ini tidak dapat dibatalkan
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
            Apakah Anda yakin ingin menghapus akun berikut? Pengguna tidak akan
            bisa lagi masuk menggunakan akun ini.
          </p>

          <div className="p-3.5 rounded-xl bg-surface-subtle border border-line space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-ink-primary">
                {account.username}
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase ${
                  isAdmin ? "bg-mi-soft text-mi-ink" : "bg-tk-soft text-tk-ink"
                }`}
              >
                {account.role}
              </span>
            </div>
            <p className="text-xs text-ink-secondary">{account.email}</p>
          </div>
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-danger hover:bg-danger-hover text-surface text-sm font-bold shadow-xs transition active:scale-95"
          >
            <FaTrashCan />
            <span>Ya, Hapus Akun</span>
          </button>
        </div>
      </div>
    </div>
  );
}
