import { useState, useEffect } from "react";
import {
  LuLock,
  LuUser,
  LuEye,
  LuEyeOff,
  LuArrowRight,
  LuShieldAlert,
} from "react-icons/lu";
import { authApi } from "../../utils/api";

const LOGIN_LOCKOUT_KEY = "simkeu.loginBlockedUntil";

function getStoredLockout() {
  const blockedUntil = Number(sessionStorage.getItem(LOGIN_LOCKOUT_KEY));
  const secondsRemaining = Number.isFinite(blockedUntil)
    ? Math.ceil((blockedUntil - Date.now()) / 1000)
    : 0;
  if (secondsRemaining <= 0) {
    sessionStorage.removeItem(LOGIN_LOCKOUT_KEY);
    return { until: 0, seconds: 0 };
  }
  return { until: blockedUntil, seconds: secondsRemaining };
}

export default function LoginPage({
  onLoginSuccess,
  onForgotPassword,
  showToast,
}) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lockout, setLockout] = useState(getStoredLockout);
  const blockedSeconds = lockout.seconds;

  const isBlocked = blockedSeconds > 0;

  useEffect(() => {
    if (!lockout.until) return undefined;

    const timer = setInterval(() => {
      const secondsRemaining = Math.max(
        0,
        Math.ceil((lockout.until - Date.now()) / 1000),
      );
      if (secondsRemaining === 0) {
        sessionStorage.removeItem(LOGIN_LOCKOUT_KEY);
      }
      setLockout({
        until: secondsRemaining > 0 ? lockout.until : 0,
        seconds: secondsRemaining,
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockout.until]);

  const formatDuration = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes} menit ${String(seconds).padStart(2, "0")} detik`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isBlocked) return;

    if (!identifier.trim() || !password) {
      showToast("Email/username dan kata sandi wajib diisi!", "error");
      return;
    }

    setSubmitting(true);
    try {
      const authData = await authApi.login(identifier.trim(), password);
      onLoginSuccess(authData);
    } catch (error) {
      if (error.status === 429) {
        const retryAfter = Number(error.retryAfter);
        const seconds = Number.isFinite(retryAfter) && retryAfter > 0
          ? Math.ceil(retryAfter)
          : 900;
        const lockoutUntil = Date.now() + seconds * 1000;
        sessionStorage.setItem(LOGIN_LOCKOUT_KEY, String(lockoutUntil));
        setLockout({ until: lockoutUntil, seconds });
      }
      showToast(error.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-7">
          <img
            src="/logo.png"
            alt="Logo Yayasan Pendidikan Islam Nur Nabawiy"
            className="w-16 h-16 object-contain mx-auto mb-3"
          />
          <h1 className="text-xl font-extrabold text-ink-primary">
            Masuk ke SIMKEU MI & TK
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Sistem Informasi Keuangan Sekolah
          </p>
        </div>

        {/* Banner peringatan saat akun/IP diblokir */}
        {isBlocked && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-2.5 text-xs">
            <LuShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Akses Login Diblokir Sementara</p>
              <p className="mt-0.5">
                Terlalu banyak percobaan gagal. Silakan coba lagi dalam{" "}
                <span className="font-bold">
                  {formatDuration(blockedSeconds)}
                </span>
                .
              </p>
            </div>
          </div>
        )}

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
                disabled={isBlocked || submitting}
                placeholder="admin@sekolah.sch.id / admin"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-line bg-surface text-sm text-ink-primary focus:outline-none focus:border-brand disabled:opacity-50 disabled:cursor-not-allowed"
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
                disabled={isBlocked || submitting}
                placeholder="Masukkan kata sandi"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-line bg-surface text-sm text-ink-primary focus:outline-none focus:border-brand disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
              <button
                type="button"
                disabled={isBlocked}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary disabled:opacity-50"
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
            disabled={submitting || isBlocked}
            className="w-full py-2.5 px-4 rounded-xl bg-brand text-surface font-bold text-sm hover:opacity-95 transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span>
              {isBlocked
                ? `Terkunci (${formatDuration(blockedSeconds)})`
                : submitting
                  ? "Memproses..."
                  : "Masuk"}
            </span>
            {!isBlocked && <LuArrowRight className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
