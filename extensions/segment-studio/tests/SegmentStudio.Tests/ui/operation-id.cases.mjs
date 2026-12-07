import test from "node:test";
import { assert } from "../SegmentStudioUiHarness.mjs";

const { createOperationId } = await import(new URL("../../../src/SegmentStudio/ui/shared/api.js", import.meta.url));

// The server binds operation ids as System.Guid, so every id must be a UUID.
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function withCrypto(cryptoApi, work) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "crypto");
  Object.defineProperty(globalThis, "crypto", { value: cryptoApi, configurable: true, writable: true });
  try {
    return work();
  } finally {
    Object.defineProperty(globalThis, "crypto", original);
  }
}

test("operation ids use crypto.randomUUID when the page is a secure context", () => {
  withCrypto({ randomUUID: () => "11111111-2222-4333-8444-555555555555" }, () => {
    assert.equal(createOperationId(), "11111111-2222-4333-8444-555555555555");
  });
});

test("operation ids stay UUIDs on LAN HTTP where crypto.randomUUID is unavailable", () => {
  const webCrypto = globalThis.crypto;
  withCrypto({ getRandomValues: (bytes) => webCrypto.getRandomValues(bytes) }, () => {
    const first = createOperationId();
    const second = createOperationId();
    assert.match(first, UUID_V4);
    assert.match(second, UUID_V4);
    assert.notEqual(first, second);
  });
});

test("operation ids stay UUIDs without any Web Crypto API", () => {
  withCrypto(undefined, () => {
    assert.match(createOperationId(), UUID_V4);
  });
});
