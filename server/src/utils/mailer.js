import transporter from "../config/mailer.js";

export const sendOtpEmail = async (toEmail, otpCode) => {
  await transporter.sendMail({
    from: `"SIMKEU MI & TK" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Kode Verifikasi Reset Sandi - SIMKEU MI & TK",
    html: `
      <div style="font-family: sans-serif; padding: 16px;">
        <h2>Reset Sandi SIMKEU MI & TK</h2>
        <p>Gunakan kode verifikasi berikut untuk mengatur ulang sandi Anda:</p>
        <h1 style="letter-spacing: 6px; color: #0a6e3f;">${otpCode}</h1>
        <p>Kode ini berlaku selama 10 menit.</p>
      </div>
    `,
  });
};
