import { afterEach, expect, it, vi } from "vitest";
import { childTagAction } from "../childTagActions";
import { createUuid } from "../uuid";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// Browsers define crypto.randomUUID only on secure pages, so Cove opened over plain HTTP on a
// LAN address has crypto.getRandomValues but no randomUUID.
const withoutRandomUuid = () => {
  const { getRandomValues } = globalThis.crypto;
  vi.stubGlobal("crypto", { getRandomValues: getRandomValues.bind(globalThis.crypto) });
};

afterEach(() => {
  vi.unstubAllGlobals();
});

it("creates distinct version 4 UUIDs on LAN HTTP where crypto.randomUUID is unavailable", () => {
  withoutRandomUuid();
  const first = createUuid();
  const second = createUuid();
  expect(first).toMatch(UUID_PATTERN);
  expect(second).toMatch(UUID_PATTERN);
  expect(first).not.toBe(second);
});

it("adds an action for a child tag on LAN HTTP where crypto.randomUUID is unavailable", () => {
  withoutRandomUuid();
  expect(childTagAction({ id: 4, name: "Child" }, []).id).toMatch(UUID_PATTERN);
});

it("creates every UUID through the helper that works on LAN HTTP", () => {
  const sources = import.meta.glob<string>(["../**/*.ts", "../**/*.tsx", "!../test/**", "!../uuid.ts"], {
    query: "?raw",
    import: "default",
    eager: true,
  });
  expect(Object.keys(sources).length).toBeGreaterThan(10);
  const offenders = Object.entries(sources)
    .filter(([, source]) => /randomUUID/.test(source))
    .map(([path]) => path);
  expect(offenders).toEqual([]);
});
