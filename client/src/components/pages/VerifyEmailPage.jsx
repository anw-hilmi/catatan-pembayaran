import { useState } from "react";
import {
  FaEnvelopeCircleCheck,
  FaEnvelope,
  FaKey,
  FaArrowLeft,
  FaPaperPlane,
  FaCircleCheck,
} from "react-icons/fa6";

export default function VerifyEmailPage({
  accounts = [],
  onVerified,
  onBackToLogin,
  showToast,
}) {
  const [email, setEmail] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [targetAccount, setTargetAccount] = useState(null);
  const [generatedCode, setGeneratedCode] = useState("");

  const handleSendCode = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;

    const found = accounts.find(
      (acc) => acc.email.toLowerCase() === cleanEmail,
    );

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setTargetAccount(found || null);
    setGeneratedCode(found ? code : "");
    setOtpInput("");

    const genericMsg =
      "Jika email terdaftar, kode verifikasi sudah terkirim ke email Anda.";
    showToast(genericMsg);

    // Simulasi log kode di console browser untuk keperluan pengujian lokal
    if (found) {
      console.info(
        `[SIMULASI OTP] Kode verifikasi untuk ${cleanEmail}: ${code}`,
      );
    }
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    if (!targetAccount || !generatedCode || otpInput.trim() !== generatedCode) {
      showToast("Kode verifikasi tidak valid atau sudah kedaluwarsa!", "error");
      return;
    }

    showToast("Verifikasi berhasil!");
    onVerified(targetAccount);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-6">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mx-auto">
            <FaEnvelopeCircleCheck className="text-2xl" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand block">
              Langkah 1 dari 2
            </span>
            <h1 className="text-2xl font-extrabold text-ink-primary mt-0.5">
              Verifikasi Email
            </h1>
            <p className="text-xs text-ink-secondary mt-1">
              Masukkan email untuk menerima kode verifikasi pemulihan sandi
            </p>
          </div>
        </div>

        {/* Form Kirim Kode */}
        <form onSubmit={handleSendCode} className="space-y-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
              Alamat Email
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted text-xs" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@sekolah.sch.id"
                  className="w-full rounded-xl border border-line pl-10 pr-3.5 py-3 text-sm font-medium text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-dark hover:bg-dark-hover text-surface font-bold text-xs sm:text-sm shrink-0 transition active:scale-95"
              >
                <FaPaperPlane />
                <span>Kirim Kode</span>
              </button>
            </div>
          </div>
        </form>

        {/* Form Input Kode Verifikasi (Langsung tampil di bawahnya) */}
        <form
          onSubmit={handleVerifyCode}
          className="space-y-4 pt-4 border-t border-line-subtle"
        >
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
              Kode Verifikasi
            </label>
            <div className="relative">
              <FaKey className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted text-xs" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                placeholder="Masukkan 6 digit kode verifikasi"
                className="w-full rounded-xl border border-line pl-10 pr-4 py-3 text-sm font-bold tracking-widest text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-surface font-bold text-sm shadow-sm transition active:scale-95"
          >
            <FaCircleCheck />
            <span>Verifikasi Email</span>
          </button>
        </form>

        <button
          type="button"
          onClick={onBackToLogin}
          className="w-full inline-flex items-center justify-center gap-2 text-xs font-bold text-ink-secondary hover:text-ink-primary transition pt-1"
        >
          <FaArrowLeft />
          <span>Kembali ke Halaman Login</span>
        </button>
      </div>
    </div>
  );
}
