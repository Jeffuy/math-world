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
  assert.match(html, /Build ideas that/);
  assert.match(html, /Reveal the pattern/);
  assert.doesNotMatch(html, /codex-preview|signin-with-chatgpt/i);
});

test("the guest learning route renders without external infrastructure", async () => {
  const response = await fetch(`${baseUrl}/learn`);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Continue learning/);
  assert.match(html, /See small groups at a glance/);
  assert.match(html, /Arrival Meadow/);
  assert.match(html, /Mibble Lookout/);
  assert.match(html, /Explore the lesson library/);
  assert.match(html, /Progress stays on this device/);
  assert.doesNotMatch(html, /sign in|create account|password/i);
});

test("the curriculum atlas renders truthful roadmap status without an authentication gate", async () => {
  const response = await fetch(`${baseUrl}/curriculum`);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /From first quantities to the/);
  assert.match(html, /Available now/);
  assert.match(html, /Research frontier/);
  assert.match(html, /1,880/);
  assert.match(html, /Search mathematics/);
  assert.doesNotMatch(html, /sign in|create account|password/i);
});

test("the first learning world renders its graph-aware map without an authentication gate", async () => {
  const response = await fetch(`${baseUrl}/world`);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /The Counting Wilds/);
  assert.match(html, /counting-wilds-background\.webp/);
  assert.match(html, /Map view/);
  assert.match(html, /List view/);
  assert.match(html, /16.*playable stages/);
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
