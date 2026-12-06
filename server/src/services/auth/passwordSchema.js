import Joi from "joi";

const passwordSchema = Joi.string().min(8).max(40).pattern(/\S/).messages({
  "string.min": "Kata sandi minimal 8 karakter",
  "string.max": "Kata sandi maksimal 40 karakter",
  "string.pattern.base": "Kata sandi tidak boleh hanya berisi spasi",
});

export default passwordSchema;
