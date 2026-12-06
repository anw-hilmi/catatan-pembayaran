import AuthorizationError from "../exceptions/authorizationError.js";

const authorizationMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(
        new AuthorizationError("Anda tidak memiliki hak akses untuk fitur ini"),
      );
    }
    return next();
  };
};

export default authorizationMiddleware;
