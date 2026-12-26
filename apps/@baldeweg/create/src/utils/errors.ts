export type UtilErrorCode =
  | "PATH_TRAVERSAL"
  | "ENOENT"
  | "EXISTS"
  | "INVALID_INPUT"
  | "TEMPLATE_RENDER"
  | "COMMAND_FAILED"
  | "COMMAND_TIMEOUT"
  | "COMMAND_NOT_FOUND"
  | "IO_ERROR"

export class UtilError extends Error {
  readonly code: UtilErrorCode
  readonly output?: { stdout: string; stderr: string } | undefined

  constructor(
    code: UtilErrorCode,
    message: string,
    options?: { cause?: unknown; output?: { stdout: string; stderr: string } },
  ) {
    super(message, { cause: options?.cause })
    this.code = code
    this.output = options?.output
    this.name = "UtilError"
  }
}
