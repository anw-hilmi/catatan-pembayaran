import ClientError from "./clientError.js";

class AuthorizationError extends ClientError {
  constructor(message) {
    super(message, 403);

    this.name = "AuthorizationError";
  }
}

export default AuthorizationError;
