import transporter from "../config/mailer.js";

export const sendOtpEmail = async (toEmail, otpCode) => {
  await transporter.sendMail({
    from: `"SIMKEU MI & TK" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Kode Verifikasi Reset Sandi - SIMKEU MI & TK",
    text: `Kode verifikasi reset sandi SIMKEU MI & TK Anda adalah: ${otpCode}. Berlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun.`,
    html: `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body style="margin: 0; padding: 0; background-color: #f3f6f4; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f3f6f4; padding: 32px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 480px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);">
                
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #0a6e3f 0%, #0d8a50 100%); padding: 24px 28px; text-align: center;">
                    <p style="margin: 0; font-size: 12px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; color: #bbf7d0;">
                      Sistem Informasi Keuangan
                    </p>
                    <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 700; color: #ffffff;">
                      SIMKEU MI &amp; TK
                    </h1>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td style="padding: 28px 28px 20px;">
                    <h2 style="margin: 0 0 12px; font-size: 18px; font-weight: 700; color: #0f172a;">
                      Verifikasi Reset Kata Sandi
                    </h2>
                    <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #475569;">
                      Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda. Masukkan kode OTP berikut pada halaman verifikasi:
                    </p>

                    <!-- OTP Box -->
                    <div style="background-color: #f0fdf4; border: 1.5px dashed #16a34a; border-radius: 12px; padding: 18px 16px; text-align: center; margin: 0 0 20px;">
                      <span style="display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #15803d; margin-bottom: 6px;">
                        Kode Verifikasi Anda
                      </span>
                      <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #0a6e3f; padding-left: 8px;">
                        ${otpCode}
                      </span>
                    </div>

                    <!-- Info & Warning -->
                    <p style="margin: 0 0 12px; font-size: 13px; line-height: 1.5; color: #475569;">
                      ⏳ Kode ini hanya berlaku selama <strong>5 menit</strong>.
                    </p>
                    <div style="background-color: #fffbeb; border-left: 3px solid #f59e0b; border-radius: 6px; padding: 10px 12px; font-size: 12px; line-height: 1.5; color: #92400e;">
                      <strong>Keamanan Akun:</strong> Jangan berikan kode ini kepada siapa pun. Jika Anda tidak merasa meminta reset sandi, abaikan email ini.
                    </div>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 16px 28px; border-top: 1px solid #e2e8f0; text-align: center;">
                    <p style="margin: 0; font-size: 11px; color: #94a3b8;">
                      Email ini dikirim otomatis oleh <strong>SIMKEU MI &amp; TK</strong>.<br />
                      Mohon tidak membalas email ini.
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
};
