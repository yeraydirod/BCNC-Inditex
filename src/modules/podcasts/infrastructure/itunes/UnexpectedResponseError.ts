/** An iTunes response did not have the shape the mappers rely on. */
export class UnexpectedResponseError extends Error {
  override readonly name = 'UnexpectedResponseError';
}
