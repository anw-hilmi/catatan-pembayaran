import Joi from "joi";

export const createAccountSchema = Joi.object({
  role: Joi.string().valid("admin", "bendahara", "guru").required().messages({
    "any.only": "Role harus admin, bendahara, atau guru",
    "any.required": "Role wajib diisi",
  }),
  email: Joi.string().email().required().messages({
    "string.email": "Format email tidak valid",
    "any.required": "Email wajib diisi",
  }),
  username: Joi.string().min(3).required().messages({
    "string.min": "Username minimal 3 karakter",
    "any.required": "Username wajib diisi",
  }),
  password: Joi.string().min(3).required().messages({
    "string.min": "Kata sandi minimal 3 karakter",
    "any.required": "Kata sandi wajib diisi",
  }),
});

export const updateAccountSchema = Joi.object({
  role: Joi.string().valid("admin", "bendahara", "guru").required(),
  email: Joi.string().email().required(),
  username: Joi.string().min(3).required(),
  password: Joi.string().min(3).allow("", null).optional(),
});
