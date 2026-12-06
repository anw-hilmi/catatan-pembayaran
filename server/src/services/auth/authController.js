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

      await AuthRepository.saveRefreshToken(refreshToken);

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
      const exists =
        await AuthRepository.verifyRefreshTokenExists(refreshToken);
      if (!exists) {
        throw new InvariantError("Refresh token tidak terdaftar");
      }

      const decoded = TokenManager.verifyRefreshToken(refreshToken);
      const accessToken = TokenManager.generateAccessToken({
        id: decoded.id,
        role: decoded.role,
        username: decoded.username,
        email: decoded.email,
      });

      return response(res, 200, "Access token diperbarui", { accessToken });
    } catch (error) {
      next(error);
    }
  },

  async logout(req, res, next) {
    try {
      const { refreshToken } = req.validated;
      await AuthRepository.deleteRefreshToken(refreshToken);
      return response(res, 200, "Logout berhasil", null);
    } catch (error) {
      next(error);
    }
  },

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.validated;
      const user = await AuthRepository.findUserByEmail(email);

      // Pesan seragam agar tidak membocorkan status terdaftar/tidaknya email
      if (user) {
        const otpCode = String(Math.floor(100000 + Math.random() * 900000));
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await AuthRepository.saveOtp(email, otpCode, expiresAt);
        await sendOtpEmail(email, otpCode);
      }

      return response(
        res,
        200,
        "Jika email terdaftar, kode verifikasi OTP telah dikirim ke email Anda.",
        null,
      );
    } catch (error) {
      next(error);
    }
  },

  async verifyOtp(req, res, next) {
    try {
      const { email, otp } = req.validated;
      const user = await AuthRepository.findUserByEmail(email);

      if (
        !user ||
        user.otp_code !== otp ||
        !user.otp_expires_at ||
        new Date(user.otp_expires_at) < new Date()
      ) {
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
      const user = await AuthRepository.findUserByEmail(email);

      if (
        !user ||
        user.otp_code !== otp ||
        !user.otp_expires_at ||
        new Date(user.otp_expires_at) < new Date()
      ) {
        throw new InvariantError("Kode OTP tidak valid atau sudah kedaluwarsa");
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await AuthRepository.updatePasswordAndClearOtp(email, hashedPassword);

      return response(res, 200, "Kata sandi berhasil diperbarui", null);
    } catch (error) {
      next(error);
    }
  },
};

export default AuthController;
