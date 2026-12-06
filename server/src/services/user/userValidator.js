import Joi from "joi";

export const updateProfileSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Format email tidak valid",
    "any.required": "Email wajib diisi",
  }),
  username: Joi.string().min(3).required().messages({
    "string.min": "Username minimal 3 karakter",
    "any.required": "Username wajib diisi",
  }),
  password: Joi.string().min(3).allow("", null).optional(),
});
