import { createHash, timingSafeEqual } from "node:crypto";
import response from "../utils/response.js";

function hash(value) {
  return createHash("sha256").update(value).digest();
}

function cronAuthenticationMiddleware(req, res, next) {
  const expectedSecret = process.env.CRON_SECRET;
  if (!expectedSecret) {
    return response(res, 503, "Jadwal pembersihan belum dikonfigurasi", null);
  }

  const authorization = req.get("authorization") || "";
  const providedSecret = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";
  const valid = timingSafeEqual(hash(providedSecret), hash(expectedSecret));

  if (!providedSecret || !valid) {
    return response(res, 401, "Unauthorized", null);
  }

  return next();
}

export default cronAuthenticationMiddleware;
