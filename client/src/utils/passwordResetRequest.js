const STORAGE_KEY = "simkeu.passwordResetOtpRequest";

const emptyRequest = () => ({
  email: "",
  requestedAt: 0,
  resendCooldown: 0,
});

export function loadPasswordResetRequest() {
  const rawRequest = sessionStorage.getItem(STORAGE_KEY);
  if (!rawRequest) return emptyRequest();

  try {
    const request = JSON.parse(rawRequest);
    const requestedAt = Number(request.requestedAt);
    if (
      typeof request.email !== "string" ||
      !request.email.trim() ||
      !Number.isFinite(requestedAt) ||
      requestedAt <= 0
    ) {
      sessionStorage.removeItem(STORAGE_KEY);
      return emptyRequest();
    }

    return {
      email: request.email,
      requestedAt,
      resendCooldown: Math.max(
        0,
        Math.ceil((requestedAt + 60_000 - Date.now()) / 1000),
      ),
    };
  } catch {
    sessionStorage.removeItem(STORAGE_KEY);
    return emptyRequest();
  }
}

export function savePasswordResetRequest(email, requestedAt) {
  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ email, requestedAt }),
  );
}

export function clearPasswordResetRequest() {
  sessionStorage.removeItem(STORAGE_KEY);
}
