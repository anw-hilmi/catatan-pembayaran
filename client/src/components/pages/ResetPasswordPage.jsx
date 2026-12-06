import { useState } from "react";
import { LuLock, LuArrowLeft } from "react-icons/lu";
import { authApi } from "../../utils/api";
import { clearPasswordResetRequest } from "../../utils/passwordResetRequest";

export default function ResetPasswordPage({
  email,
  otp,
  onSuccessReset,
  onBackToLogin,
  showToast,
}) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8 || !newPassword.trim()) {
      showToast("Kata sandi minimal 8 karakter!", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("Konfirmasi kata sandi tidak cocok!", "error");
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword(email, otp, newPassword);
      clearPasswordResetRequest();
      onSuccessReset();
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    clearPasswordResetRequest();
    onBackToLogin();
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-sm">
        <button
          type="button"
          onClick={handleBackToLogin}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-secondary hover:text-ink-primary mb-5"
        >
          <LuArrowLeft className="w-4 h-4" />
          <span>Kembali ke Login</span>
        </button>

        <h1 className="text-xl font-extrabold text-ink-primary">
          Buat Kata Sandi Baru
        </h1>
        <p className="text-xs text-ink-secondary mt-1 mb-6">
          Akun: <strong>{email}</strong>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
              Kata Sandi Baru
            </label>
            <div className="relative">
              <LuLock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value.slice(0, 40))}
                minLength={8}
                maxLength={40}
                placeholder="8–40 karakter"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-line bg-surface text-sm text-ink-primary"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
              Konfirmasi Kata Sandi Baru
            </label>
            <div className="relative">
              <LuLock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi baru"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-line bg-surface text-sm text-ink-primary"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-brand text-surface font-bold text-sm hover:opacity-95 transition disabled:opacity-60"
          >
            {loading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
          </button>
        </form>
      </div>
    </div>
  );
}
