import { describe, it, expect } from "vitest"
import { UtilError } from "./errors.js"

describe("shared/errors", () => {
  it("UtilError carries code, message and cause", () => {
    const cause = new Error("root")
    const err = new UtilError("INVALID_INPUT", "bad", { cause })
    expect(err).toBeInstanceOf(Error)
    expect(err.code).toBe("INVALID_INPUT")
    expect(err.message).toBe("bad")
    expect(err.cause).toBe(cause)
  })
})
