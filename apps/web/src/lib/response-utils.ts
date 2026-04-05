function getResponseMessage(payload: unknown, fallbackMessage: string): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string" &&
    payload.message.trim()
  ) {
    return payload.message;
  }

  return fallbackMessage;
}

export async function readJsonOrThrow<T>(
  response: Response,
  fallbackMessage: string
): Promise<T> {
  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(getResponseMessage(payload, fallbackMessage));
  }

  return payload as T;
}
