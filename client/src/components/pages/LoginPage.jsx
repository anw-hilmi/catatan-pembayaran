import { useState } from "react";
import {
  FaSchoolFlag,
  FaUser,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaRightToBracket,
} from "react-icons/fa6";

export default function LoginPage({
  accounts = [],
  onLoginSuccess,
  onForgotPassword,
  showToast,
}) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const query = identifier.trim().toLowerCase();

    const matchedAccount = accounts.find(
      (acc) =>
        (acc.username.toLowerCase() === query ||
          acc.email.toLowerCase() === query) &&
        acc.password === password,
    );

    if (matchedAccount) {
      onLoginSuccess(matchedAccount);
    } else {
      showToast("username atau sandi salah!", "error");
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-6">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-brand text-surface flex items-center justify-center mx-auto shadow-sm">
            <FaSchoolFlag className="text-2xl" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand block">
              Satu Portal Administrasi
            </span>
            <h1 className="text-2xl font-extrabold text-ink-primary mt-0.5">
              SIMKEU MI & TK
            </h1>
            <p className="text-xs text-ink-secondary mt-1">
              Masuk menggunakan akun Admin atau Guru
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
              Username
            </label>
            <div className="relative">
              <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted text-xs" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Masukkan username"
                className="w-full rounded-xl border border-line pl-10 pr-4 py-3 text-sm font-medium text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary">
                Sandi
              </label>
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-xs font-semibold text-brand hover:text-brand-hover transition"
              >
                Lupa Sandi?
              </button>
            </div>
            <div className="relative">
              <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted text-xs" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan sandi"
                className="w-full rounded-xl border border-line pl-10 pr-11 py-3 text-sm font-medium text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary transition"
                aria-label="Tampilkan atau sembunyikan sandi"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-surface font-bold text-sm shadow-sm transition active:scale-95 mt-2"
          >
            <FaRightToBracket />
            <span>Masuk</span>
          </button>
        </form>

        <div className="p-3 rounded-xl bg-surface-subtle border border-line text-center text-xs text-ink-secondary space-y-0.5">
          <p>
            Admin: <strong className="text-ink-primary">admin</strong> /{" "}
            <strong className="text-ink-primary">123</strong>
          </p>
          <p>
            Guru: <strong className="text-ink-primary">guru</strong> /{" "}
            <strong className="text-ink-primary">123</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
