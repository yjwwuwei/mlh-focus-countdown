const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

const page = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const inlineScript = page.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(inlineScript, "index.html should contain its timer script");
const timerModule = { exports: {} };
vm.runInNewContext(inlineScript[1], { module: timerModule });
const { CountdownTimer } = timerModule.exports;

test("counts down from a monotonic deadline and completes when queried", () => {
  let now = 100;
  const timer = new CountdownTimer(() => now);
  timer.setDuration(2);
  assert.equal(timer.start(), "running");

  now += 1_250;
  assert.equal(timer.remaining(), 750);
  now += 750;
  assert.equal(timer.remaining(), 0);
  assert.equal(timer.state, "complete");
});

test("pause freezes remaining time and resume establishes a new deadline", () => {
  let now = 0;
  const timer = new CountdownTimer(() => now);
  timer.setDuration(10);
  timer.start();
  now = 3_000;

  assert.equal(timer.pause(), "paused");
  assert.equal(timer.remaining(), 7_000);
  now = 40_000;
  assert.equal(timer.remaining(), 7_000);

  timer.resume();
  now += 6_999;
  assert.equal(timer.remaining(), 1);
  now += 1;
  assert.equal(timer.remaining(), 0);
  assert.equal(timer.state, "complete");
});

test("rejects zero, negative, fractional, and unsafe durations", () => {
  const timer = new CountdownTimer(() => 0);
  for (const duration of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => timer.setDuration(duration), { name: "RangeError" });
  }
});

test("reset restores the configured duration", () => {
  let now = 0;
  const timer = new CountdownTimer(() => now);
  timer.setDuration(5);
  timer.start();
  now = 2_000;
  timer.reset();

  assert.equal(timer.state, "idle");
  assert.equal(timer.remaining(), 5_000);
  assert.equal(timer.start(), "running");
});
