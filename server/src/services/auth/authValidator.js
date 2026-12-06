import Joi from "joi";

export const loginSchema = Joi.object({
  identifier: Joi.string().required().messages({
    "any.required": "Email atau username wajib diisi",
    "string.empty": "Email atau username wajib diisi",
  }),
  password: Joi.string().required().messages({
    "any.required": "Kata sandi wajib diisi",
    "string.empty": "Kata sandi wajib diisi",
  }),
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required().messages({
    "any.required": "Refresh token wajib diisi",
  }),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Format email tidak valid",
    "any.required": "Email wajib diisi",
  }),
});

export const verifyOtpSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required().messages({
    "string.length": "Kode OTP harus 6 digit",
  }),
});

export const resetPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required(),
  newPassword: Joi.string().min(3).required().messages({
    "string.min": "Kata sandi baru minimal 3 karakter",
  }),
});
