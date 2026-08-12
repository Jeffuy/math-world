import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { after, before, test } from "node:test";

const root = resolve(import.meta.dirname, "..");
let appProcess;
let baseUrl;
let serverOutput = "";

before(async () => {
  const port = await availablePort();
  baseUrl = `http://127.0.0.1:${port}`;
  appProcess = spawn(
    process.execPath,
    [resolve(root, "node_modules/next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      cwd: root,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  appProcess.stdout.on("data", (chunk) => { serverOutput += chunk.toString(); });
  appProcess.stderr.on("data", (chunk) => { serverOutput += chunk.toString(); });
  await waitForServer(`${baseUrl}/`);
});

after(() => {
  appProcess?.kill();
});

test("the landing route renders through the local Next.js server", async () => {
  const response = await fetch(`${baseUrl}/`);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.match(html, /Make every idea/);
  assert.match(html, /Try a tiny lesson/);
  assert.doesNotMatch(html, /codex-preview|signin-with-chatgpt/i);
});

test("the guest learning route renders without external infrastructure", async () => {
  const response = await fetch(`${baseUrl}/learn`);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /How many stays how many/);
  assert.match(html, /See the whole group/);
  assert.match(html, /Three ideas, taught from objects to transfer/);
  assert.match(html, /Progress stays on this device/);
  assert.doesNotMatch(html, /sign in|create account|password/i);
});

async function availablePort() {
  return new Promise((resolvePort, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close((error) => error ? reject(error) : resolvePort(port));
    });
  });
}

async function waitForServer(url) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (appProcess?.exitCode !== null) {
      throw new Error(`Next.js exited before becoming ready.\n${serverOutput}`);
    }
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // The server is still starting.
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 150));
  }
  throw new Error(`Next.js did not become ready.\n${serverOutput}`);
}
