import { useState } from "react";
import { FaXmark, FaFloppyDisk, FaEye, FaEyeSlash } from "react-icons/fa6";

function AccountFormBody({ account, accounts, onClose, onSave, showToast }) {
  const isEdit = Boolean(account);

  const [role, setRole] = useState(account?.role || "guru");
  const [email, setEmail] = useState(account?.email || "");
  const [username, setUsername] = useState(account?.username || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim();

    if (!cleanEmail || !cleanUsername || (!isEdit && !password.trim())) {
      showToast(
        isEdit
          ? "Email dan username wajib diisi!"
          : "Email, username, dan sandi wajib diisi!",
        "error",
      );
      return;
    }

    if (password.trim() && password.trim().length < 8) {
      showToast("Sandi minimal 8 karakter!", "error");
      return;
    }

    const isEmailUsed = accounts.some(
      (acc) => acc.email.toLowerCase() === cleanEmail && acc.id !== account?.id,
    );
    if (isEmailUsed) {
      showToast("Email sudah digunakan akun lain!", "error");
      return;
    }

    const isUsernameUsed = accounts.some(
      (acc) =>
        acc.username.toLowerCase() === cleanUsername.toLowerCase() &&
        acc.id !== account?.id,
    );
    if (isUsernameUsed) {
      showToast("Username sudah digunakan akun lain!", "error");
      return;
    }

    onSave({
      ...(account?.id ? { id: account.id } : {}),
      role,
      email: cleanEmail,
      username: cleanUsername,
      password: password.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-xs p-4">
      <div className="bg-surface rounded-2xl max-w-md w-full p-6 shadow-xl border border-line">
        <div className="flex items-center justify-between pb-4 border-b border-line-subtle">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand block">
              Manajemen Pengguna
            </span>
            <h3 className="font-bold text-lg text-ink-primary">
              {isEdit ? "Edit Akun Pengguna" : "Tambah Akun Baru"}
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
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
              Peran Akun
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                {
                  value: "admin",
                  label: "Admin",
                  activeClass:
                    "border-brand bg-brand-soft text-brand-ink ring-1 ring-brand",
                },
                {
                  value: "bendahara",
                  label: "Bendahara",
                  activeClass:
                    "border-warning bg-warning-soft text-warning-ink ring-1 ring-warning",
                },
                {
                  value: "guru",
                  label: "Guru",
                  activeClass:
                    "border-tk bg-tk-soft text-tk-ink ring-1 ring-tk",
                },
              ].map((item) => {
                const active = role === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setRole(item.value)}
                    className={`p-3 rounded-xl border text-left transition-all active:scale-95 ${
                      active
                        ? `${item.activeClass} shadow-2xs`
                        : "border-line bg-surface text-ink-secondary hover:bg-surface-subtle hover:border-line-subtle"
                    }`}
                  >
                    <span className="block text-sm font-extrabold leading-tight">
                      {item.label}
                    </span>
                    <span
                      className={`block text-[11px] mt-1 font-medium ${
                        active ? "opacity-90" : "text-ink-muted"
                      }`}
                    >
                      {item.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@sekolah.sch.id"
              className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username"
              className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
              Sandi {isEdit && "(kosongkan jika tidak diubah)"}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required={!isEdit}
                value={password}
                onChange={(e) => setPassword(e.target.value.slice(0, 40))}
                minLength={8}
                maxLength={40}
                placeholder="8–40 karakter"
                className="w-full rounded-xl border border-line px-3.5 pr-10 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary text-xs transition"
                aria-label="Tampilkan atau sembunyikan sandi"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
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
              <span>{isEdit ? "Simpan Perubahan" : "Tambah Akun"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AccountFormModal({
  isOpen,
  account = null,
  accounts = [],
  onClose,
  onSave,
  showToast,
}) {
  if (!isOpen) return null;

  return (
    <AccountFormBody
      key={account?.id || "new-account"}
      account={account}
      accounts={accounts}
      onClose={onClose}
      onSave={onSave}
      showToast={showToast}
    />
  );
}
