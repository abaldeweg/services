import { describe, it, expect } from "vitest"
import { slug } from "./string.js"

describe("string.slug", () => {
  it.each([
    ["ABC", "abc"],
    ["abc", "abc"],
    ["123", "123"],
    ["_-", "_-"],
    ["/", "_"],
    [" ", "_"],
    ["ÄÖÜ", "aeoeue"],
    ["äöü", "aeoeue"],
    ["ß", "ss"],
    ["___---", "_-"],
    ["abc!", "abc"],
  ])("slug(%j) === %j", (input, expected) => {
    expect(slug(input)).toBe(expected)
  })

  it("throws INVALID_INPUT for an empty string", () => {
    expect(() => slug("")).toThrow(
      expect.objectContaining({ code: "INVALID_INPUT" }),
    )
  })

  it("throws INVALID_INPUT when the result is empty", () => {
    expect(() => slug("!!!")).toThrow(
      expect.objectContaining({ code: "INVALID_INPUT" }),
    )
  })
})
