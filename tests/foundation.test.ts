import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("the repository uses standard Next.js 16 scripts", async () => {
  const packageJson = JSON.parse(
    await readFile(new URL("package.json", root), "utf8"),
  ) as {
    scripts: Record<string, string>;
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };

  assert.equal(packageJson.scripts.dev, "next dev");
  assert.equal(packageJson.scripts.build, "next build");
  assert.equal(packageJson.scripts.start, "next start");
  assert.match(packageJson.dependencies.next ?? "", /^16\./);

  const installedPackages = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  };
  for (const removedPackage of [
    "vinext",
    "vite",
    "wrangler",
    "@cloudflare/vite-plugin",
    "@vitejs/plugin-react",
    "@vitejs/plugin-rsc",
  ]) {
    assert.equal(installedPackages[removedPackage], undefined);
  }
});

test("no OpenAI hosting or Cloudflare Worker runtime is required", async () => {
  for (const removedPath of [
    ".openai/hosting.json",
    "vite.config.ts",
    "worker/index.ts",
    "build/sites-vite-plugin.ts",
  ]) {
    await assert.rejects(access(new URL(removedPath, root)));
  }

  const nextEnvironment = await readFile(new URL("next-env.d.ts", root), "utf8");
  assert.doesNotMatch(nextEnvironment, /vinext|cloudflare|worker|openai/i);
});

test("the learning interface preserves a reduced-motion path", async () => {
  const styles = await readFile(new URL("app/globals.css", root), "utf8");
  const lessonPlayer = await readFile(
    new URL("components/learning/lesson-player.tsx", root),
    "utf8",
  );

  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(styles, /animation-duration:\s*0\.01ms/);
  assert.match(lessonPlayer, /useReducedMotion\(\)/);
  assert.match(lessonPlayer, /initial=\{reduceMotion \? false/);
});

test("number-line placement has explicit keyboard and alternative controls", async () => {
  const numberLine = await readFile(
    new URL("components/learning/number-line.tsx", root),
    "utf8",
  );

  assert.match(numberLine, /type="range"/);
  assert.match(numberLine, /onKeyDown=\{handleKeyDown\}/);
  assert.match(numberLine, /ArrowLeft/);
  assert.match(numberLine, /ArrowRight/);
  assert.match(numberLine, />Move left<\/button>/);
  assert.match(numberLine, />Move right<\/button>/);
});

test("the future catalog stays out of landing and lesson entry modules", async () => {
  const landing = await readFile(new URL("app/page.tsx", root), "utf8");
  const learn = await readFile(new URL("app/learn/page.tsx", root), "utf8");
  const player = await readFile(new URL("components/learning/lesson-player.tsx", root), "utf8");
  for (const source of [landing, learn, player]) {
    assert.doesNotMatch(source, /learning\/catalog|curriculumCatalog|CurriculumBrowser/);
  }
});
