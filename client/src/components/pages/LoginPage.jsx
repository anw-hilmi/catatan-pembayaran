import { useState } from "react";
import { LuLock, LuUser, LuEye, LuEyeOff, LuArrowRight } from "react-icons/lu";
import { authApi } from "../../utils/api";

export default function LoginPage({
  onLoginSuccess,
  onForgotPassword,
  showToast,
}) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      showToast("Email/username dan kata sandi wajib diisi!", "error");
      return;
    }

    setSubmitting(true);
    try {
      const authData = await authApi.login(identifier.trim(), password);
      onLoginSuccess(authData);
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-brand-soft text-brand-ink flex items-center justify-center mx-auto mb-3 font-black text-lg">
            SK
          </div>
          <h1 className="text-xl font-extrabold text-ink-primary">
            Masuk ke SIMKEU MI & TK
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Sistem Informasi Keuangan Sekolah
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
              Email atau Username
            </label>
            <div className="relative">
              <LuUser className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@sekolah.sch.id / admin"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-line bg-surface text-sm text-ink-primary focus:outline-none focus:border-brand"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary">
                Kata Sandi
              </label>
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-xs font-bold text-brand hover:underline"
              >
                Lupa sandi?
              </button>
            </div>
            <div className="relative">
              <LuLock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-line bg-surface text-sm text-ink-primary focus:outline-none focus:border-brand"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
              >
                {showPassword ? (
                  <LuEyeOff className="w-4 h-4" />
                ) : (
                  <LuEye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl bg-brand text-surface font-bold text-sm hover:opacity-95 transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <span>{submitting ? "Memproses..." : "Masuk"}</span>
            <LuArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
