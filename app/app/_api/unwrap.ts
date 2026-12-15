/**
 * The API wraps most responses as `{ isOk, message, payload }` (GeneralResponse).
 * Return the payload for those, and the body unchanged for endpoints that do
 * not use the envelope, so callers always get the data itself.
 */
export function unwrap<T>(body: unknown): T {
  if (
    body !== null &&
    typeof body === 'object' &&
    'isOk' in body &&
    'payload' in body
  ) {
    return (body as { payload: T }).payload;
  }
  return body as T;
}
