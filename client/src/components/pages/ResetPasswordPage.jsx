import { useState } from "react";
import {
  FaShieldHalved,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaFloppyDisk,
  FaArrowLeft,
} from "react-icons/fa6";

export default function ResetPasswordPage({
  account,
  onSavePassword,
  onBackToLogin,
  showToast,
}) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  if (!account) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newPassword.trim().length < 3) {
      showToast("Sandi baru minimal 3 karakter!", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("Konfirmasi sandi tidak cocok!", "error");
      return;
    }

    onSavePassword(account.id, newPassword.trim());
  };

  return (
    <div className="min-h-screen bg-canvas text-ink-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-6">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mx-auto">
            <FaShieldHalved className="text-2xl" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand block">
              Langkah 2 dari 2
            </span>
            <h1 className="text-2xl font-extrabold text-ink-primary mt-0.5">
              Buat Sandi Baru
            </h1>
            <p className="text-xs text-ink-secondary mt-1">
              Atur ulang sandi untuk akun{" "}
              <strong className="text-ink-primary">{account.username}</strong> (
              {account.email})
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
              Sandi Baru
            </label>
            <div className="relative">
              <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted text-xs" />
              <input
                type={showNew ? "text" : "password"}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Masukkan sandi baru"
                className="w-full rounded-xl border border-line pl-10 pr-11 py-3 text-sm font-medium text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary transition"
                aria-label="Tampilkan atau sembunyikan sandi"
              >
                {showNew ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
              Konfirmasi Sandi Baru
            </label>
            <div className="relative">
              <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted text-xs" />
              <input
                type={showConfirm ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi sandi baru"
                className="w-full rounded-xl border border-line pl-10 pr-11 py-3 text-sm font-medium text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary transition"
                aria-label="Tampilkan atau sembunyikan konfirmasi sandi"
              >
                {showConfirm ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-surface font-bold text-sm shadow-sm transition active:scale-95 mt-2"
          >
            <FaFloppyDisk />
            <span>Simpan Sandi & Masuk</span>
          </button>
        </form>

        <button
          type="button"
          onClick={onBackToLogin}
          className="w-full inline-flex items-center justify-center gap-2 text-xs font-bold text-ink-secondary hover:text-ink-primary transition pt-1"
        >
          <FaArrowLeft />
          <span>Batal & Kembali ke Login</span>
        </button>
      </div>
    </div>
  );
}
