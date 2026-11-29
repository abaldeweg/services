export type UtilErrorCode =
  | "PATH_TRAVERSAL"
  | "ENOENT"
  | "INVALID_INPUT"
  | "TEMPLATE_RENDER"
  | "COMMAND_FAILED"
  | "COMMAND_TIMEOUT"
  | "COMMAND_NOT_FOUND"
  | "IO_ERROR"

export class UtilError extends Error {
  readonly code: UtilErrorCode

  constructor(
    code: UtilErrorCode,
    message: string,
    options?: { cause?: unknown },
  ) {
    super(message, options)
    this.code = code
    this.name = "UtilError"
  }
}
