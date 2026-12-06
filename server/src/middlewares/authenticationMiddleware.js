import TokenManager from "../security/tokenManager.js";

import response from "../utils/response.js";

async function authenticateMiddleware(req, res, next) {
  const token = req.headers.authorization;

  if (token?.startsWith("Bearer ")) {
    try {
      req.user = TokenManager.verifyAccessToken(token.slice(7));
      return next();
    } catch (error) {
      if (error.statusCode !== 401) return next(error);
      return response(res, 401, error.message, null);
    }
  }

  return response(res, 401, "Unauthorized", null);
}

export default authenticateMiddleware;
