import { useEffect, useState } from "react";
import { LuMail, LuKeyRound, LuArrowLeft } from "react-icons/lu";
import { authApi } from "../../utils/api";
import {
  clearPasswordResetRequest,
  loadPasswordResetRequest,
  savePasswordResetRequest,
} from "../../utils/passwordResetRequest";

export default function VerifyEmailPage({
  onVerified,
  onBackToLogin,
  showToast,
}) {
  const [request, setRequest] = useState(loadPasswordResetRequest);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const email = request.email;
  const otpSent = request.requestedAt > 0;
  const resendCooldown = request.resendCooldown;

  useEffect(() => {
    if (!request.requestedAt) return undefined;
    const requestedAt = request.requestedAt;
    const timer = setInterval(() => {
      const cooldown = Math.max(
        0,
        Math.ceil((requestedAt + 60_000 - Date.now()) / 1000),
      );
      setRequest((current) =>
        current.requestedAt === requestedAt
          ? { ...current, resendCooldown: cooldown }
          : current,
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [request.requestedAt]);

  const handleBackToLogin = () => {
    clearPasswordResetRequest();
    onBackToLogin();
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) return;

    setLoading(true);
    try {
      await authApi.forgotPassword(cleanEmail);
      const requestedAt = Date.now();
      savePasswordResetRequest(cleanEmail, requestedAt);
      setRequest({
        email: cleanEmail,
        requestedAt,
        resendCooldown: 60,
      });
      setOtp("");
      showToast(
        "Jika email terdaftar, kode OTP akan dikirim jika permintaan memenuhi batas pengiriman.",
      );
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.trim().length !== 6) {
      showToast("Masukkan 6 digit kode OTP!", "error");
      return;
    }

    setLoading(true);
    try {
      await authApi.verifyOtp(email.trim(), otp.trim());
      onVerified({ email: email.trim(), otp: otp.trim() });
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailChange = (value) => {
    setRequest((current) => ({ ...current, email: value }));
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
          Verifikasi Email
        </h1>
        <p className="text-xs text-ink-secondary mt-1 mb-6">
          Masukkan email terdaftar untuk menerima kode OTP reset kata sandi.
        </p>

        <form
          onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
              Alamat Email
            </label>
            <div className="relative">
              <LuMail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                disabled={otpSent}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder="nama@sekolah.sch.id"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-line bg-surface text-sm text-ink-primary disabled:opacity-60"
                required
              />
            </div>
          </div>

          {otpSent && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
                Kode OTP (6 Digit)
              </label>
              <div className="relative">
                <LuKeyRound className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-line bg-surface text-sm tracking-widest font-bold text-ink-primary"
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-brand text-surface font-bold text-sm hover:opacity-95 transition disabled:opacity-60"
          >
            {loading
              ? "Memproses..."
              : otpSent
                ? "Verifikasi Kode OTP"
                : "Kirim Kode OTP"}
          </button>
          {otpSent && (
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={loading || resendCooldown > 0}
              className="w-full py-2.5 px-4 rounded-xl border border-line text-ink-secondary font-semibold text-sm hover:bg-surface-subtle transition disabled:opacity-60"
            >
              {resendCooldown > 0
                ? `Kirim ulang kode OTP dalam ${resendCooldown} detik`
                : "Kirim ulang kode OTP"}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
