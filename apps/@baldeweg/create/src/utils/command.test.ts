import { log } from "@clack/prompts"
import { describe, it, expect, afterEach, vi } from "vitest"
import { run } from "./command.js"

describe("command.run", () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it("resolves when the command exits with 0 and logs stdout", async () => {
    const infoSpy = vi.spyOn(log, "info")
    await expect(
      run("node", ["-e", 'console.log("ok")']),
    ).resolves.toBeUndefined()
    expect(infoSpy).toHaveBeenCalledWith("ok")
  })

  it("throws COMMAND_FAILED on a non-zero exit code", async () => {
    await expect(run("node", ["-e", "process.exit(1)"])).rejects.toMatchObject({
      code: "COMMAND_FAILED",
    })
  })

  it("throws COMMAND_NOT_FOUND when the program does not exist", async () => {
    await expect(run("no-such-cmd-abcdef")).rejects.toMatchObject({
      code: "COMMAND_NOT_FOUND",
    })
  })

  it("throws ENOENT when the working directory is missing", async () => {
    await expect(run("node", ["-v"], "__missing_dir__")).rejects.toMatchObject({
      code: "ENOENT",
    })
  })

  it("rejects working directories that leave the working directory", async () => {
    await expect(run("node", ["-v"], "../..")).rejects.toMatchObject({
      code: "PATH_TRAVERSAL",
    })
  })

  it("throws COMMAND_TIMEOUT after 120 seconds", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })

    let done = false
    const pending = run("node", ["-e", "setInterval(() => {}, 1000)"]).then(
      () => undefined,
      (err: unknown) => err,
    )
    pending.finally(() => {
      done = true
    })

    for (let i = 0; i < 300 && !done; i++) {
      await vi.advanceTimersByTimeAsync(1_000)
      await new Promise<void>((resolve) => setImmediate(resolve))
    }

    expect(await pending).toMatchObject({ code: "COMMAND_TIMEOUT" })
  })
})
