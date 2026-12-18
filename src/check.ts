export type Result = { ok: boolean; status: number | null; ms: number };

export async function checkUrl(url: string, fetcher: typeof fetch = (i, o) => fetch(i, o)): Promise<Result> {
  const start = Date.now();
  try {
    const res = await fetcher(url, { signal: AbortSignal.timeout(10_000) });
    await res.body?.cancel();
    return { ok: res.ok, status: res.status, ms: Date.now() - start };
  } catch {
    return { ok: false, status: null, ms: Date.now() - start };
  }
}
