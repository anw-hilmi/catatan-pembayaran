import Joi from "joi";
import passwordSchema from "./passwordSchema.js";

export const loginSchema = Joi.object({
  identifier: Joi.string().trim().required().messages({
    "any.required": "Email atau username wajib diisi",
    "string.empty": "Email atau username wajib diisi",
  }),
  password: Joi.string().required().messages({
    "any.required": "Kata sandi wajib diisi",
    "string.empty": "Kata sandi wajib diisi",
  }),
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().trim().required().messages({
    "any.required": "Refresh token wajib diisi",
    "string.empty": "Refresh token wajib diisi",
  }),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required().messages({
    "string.email": "Format email tidak valid",
    "string.empty": "Email wajib diisi",
    "any.required": "Email wajib diisi",
  }),
});

export const verifyOtpSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required().messages({
    "string.email": "Format email tidak valid",
    "string.empty": "Email wajib diisi",
    "any.required": "Email wajib diisi",
  }),
  otp: Joi.string()
    .trim()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      "string.pattern.base": "Kode OTP harus terdiri dari 6 angka",
      "string.empty": "Kode OTP wajib diisi",
      "any.required": "Kode OTP wajib diisi",
    }),
});

export const resetPasswordSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required().messages({
    "string.email": "Format email tidak valid",
    "string.empty": "Email wajib diisi",
    "any.required": "Email wajib diisi",
  }),
  otp: Joi.string()
    .trim()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      "string.pattern.base": "Kode OTP harus terdiri dari 6 angka",
      "string.empty": "Kode OTP wajib diisi",
      "any.required": "Kode OTP wajib diisi",
    }),
  newPassword: passwordSchema.required().messages({
    "any.required": "Kata sandi baru wajib diisi",
  }),
});
