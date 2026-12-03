export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function api(path, { token, method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch("/api" + path, {
      method, signal,
      headers: {
        ...(token && { Authorization: "Bearer " + token }),
        ...(body && { "Content-Type": "application/json" })
      },
      body: body && JSON.stringify(body)
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("The server is unavailable. Check your connection and try again.", 0);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new ApiError(data?.error ?? "The server returned an unexpected response.", response.status);
  }
  return data;
}
