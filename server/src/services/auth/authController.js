import { randomInt } from "node:crypto";
import bcrypt from "bcrypt";
import AuthRepository from "./authRepository.js";
import TokenManager from "../../security/tokenManager.js";
import AuthenticationError from "../../exceptions/authenticationError.js";
import InvariantError from "../../exceptions/invariantError.js";
import response from "../../utils/response.js";
import { sendOtpEmail } from "../../utils/mailer.js";

const AuthController = {
  async login(req, res, next) {
    try {
      const { identifier, password } = req.validated;
      const user = await AuthRepository.findUserByIdentifier(identifier);

      if (!user) {
        throw new AuthenticationError("Email/username atau kata sandi salah");
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throw new AuthenticationError("Email/username atau kata sandi salah");
      }

      const payload = {
        id: user.id,
        role: user.role,
        username: user.username,
        email: user.email,
      };
      const accessToken = TokenManager.generateAccessToken(payload);
      const refreshToken = TokenManager.generateRefreshToken(payload);
      const refreshClaims = TokenManager.verifyRefreshToken(refreshToken);

      await AuthRepository.saveRefreshToken(
        TokenManager.hashRefreshToken(refreshToken),
        user.id,
        new Date(refreshClaims.exp * 1000),
      );

      return response(res, 200, "Login berhasil", {
        user: payload,
        accessToken,
        refreshToken,
      });
    } catch (error) {
      next(error);
    }
  },

  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.validated;
      const decoded = TokenManager.verifyRefreshToken(refreshToken);
      const user = await AuthRepository.findUserById(decoded.id);
      if (!user) {
        throw new AuthenticationError("Refresh token tidak valid atau kedaluwarsa");
      }

      const payload = {
        id: user.id,
        role: user.role,
        username: user.username,
        email: user.email,
      };
      const accessToken = TokenManager.generateAccessToken(payload);
      const nextRefreshToken = TokenManager.generateRefreshToken(payload);
      const nextRefreshClaims =
        TokenManager.verifyRefreshToken(nextRefreshToken);
      const rotated = await AuthRepository.rotateRefreshToken(
        TokenManager.hashRefreshToken(refreshToken),
        TokenManager.hashRefreshToken(nextRefreshToken),
        user.id,
        new Date(nextRefreshClaims.exp * 1000),
      );

      if (!rotated) {
        throw new AuthenticationError("Refresh token tidak valid atau kedaluwarsa");
      }

      return response(res, 200, "Sesi diperbarui", {
        accessToken,
        refreshToken: nextRefreshToken,
      });
    } catch (error) {
      next(error);
    }
  },

  async logout(req, res, next) {
    try {
      const { refreshToken } = req.validated;
      await AuthRepository.deleteRefreshToken(
        TokenManager.hashRefreshToken(refreshToken),
      );
      return response(res, 200, "Logout berhasil", null);
    } catch (error) {
      next(error);
    }
  },

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.validated;
      const otpCode = String(randomInt(100000, 1000000));
      const issuedOtp = await AuthRepository.saveOtp(email, otpCode);

      if (issuedOtp) {
        try {
          await sendOtpEmail(email, otpCode);
        } catch (error) {
          try {
            await AuthRepository.clearOtpAfterDeliveryFailure(
              email,
              otpCode,
              issuedOtp.otp_sent_at,
            );
          } catch (cleanupError) {
            console.error(
              "Gagal menghapus OTP yang tidak terkirim:",
              cleanupError.code || "database-error",
            );
          }
          console.error("Pengiriman email OTP gagal:", {
            code: error.code || "mail-delivery-error",
            responseCode: error.responseCode,
            command: error.command,
          });
        }
      }

      return response(
        res,
        200,
        "Jika email terdaftar, kode OTP akan dikirim jika permintaan memenuhi batas pengiriman.",
        null,
      );
    } catch (error) {
      next(error);
    }
  },

  async verifyOtp(req, res, next) {
    try {
      const { email, otp } = req.validated;
      const isValid = await AuthRepository.checkOtp(email, otp);
      if (!isValid) {
        throw new InvariantError("Kode OTP tidak valid atau sudah kedaluwarsa");
      }

      return response(res, 200, "Kode OTP valid", null);
    } catch (error) {
      next(error);
    }
  },

  async resetPassword(req, res, next) {
    try {
      const { email, otp, newPassword } = req.validated;
      const isValid = await AuthRepository.checkOtp(email, otp);
      if (!isValid) {
        throw new InvariantError("Kode OTP tidak valid atau sudah kedaluwarsa");
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      const updated = await AuthRepository.updatePasswordAndClearOtp(
        email,
        otp,
        hashedPassword,
      );
      if (!updated) {
        throw new InvariantError("Kode OTP tidak valid atau sudah kedaluwarsa");
      }

      return response(res, 200, "Kata sandi berhasil diperbarui", null);
    } catch (error) {
      next(error);
    }
  },
};

export default AuthController;
