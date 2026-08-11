import assert from "node:assert/strict";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${pathname}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the Mathworld landing route", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html[^>]+lang="en"/i);
  assert.match(html, /Make every idea/);
  assert.match(html, /Try a tiny lesson/);
  assert.match(html, /Mastery-led/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|signin-with-chatgpt/i);
});

test("server-renders a guest learning route", async () => {
  const response = await render("/learn");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /Recognise quantities/);
  assert.match(html, /How many sparks do you see/);
  assert.match(html, /Effort XP/);
  assert.match(html, /Progress stays on this device/);
  assert.doesNotMatch(html, /sign in|create account|password/i);
});
