import { describe, expect, it } from "vitest";
import { checkUrl } from "../src/check";

const reply = (status: number) => (async () => new Response("", { status })) as typeof fetch;

describe("checkUrl (unit)", () => {
  it("marks 200 as up", async () => expect((await checkUrl("https://a.test", reply(200))).ok).toBe(true));
  it("marks 500 as down", async () => expect(await checkUrl("https://a.test", reply(500))).toMatchObject({ ok: false, status: 500 }));
  it("handles network errors", async () => {
    const fail = (async () => { throw new Error("offline"); }) as typeof fetch;
    expect(await checkUrl("https://a.test", fail)).toMatchObject({ ok: false, status: null });
  });
});
