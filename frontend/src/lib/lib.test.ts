import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { safeNext } from "./safe-next.ts";
import { passwordError, usernameError, type PasswordRules, type UsernameRules } from "./validation.ts";

const limits = JSON.parse(
  readFileSync(new URL("../../../shared/limits.json", import.meta.url), "utf8"),
) as { username: UsernameRules; password: PasswordRules };

test("safeNext allows same-site paths", () => {
  assert.equal(safeNext("/dashboard"), "/dashboard");
  assert.equal(safeNext("/add-sample?x=1#top"), "/add-sample?x=1#top");
});

test("safeNext falls back for anything that could leave the site", () => {
  for (const bad of [
    null,
    undefined,
    "",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "evil",
    "/ok\nHeader: x",
  ]) {
    assert.equal(safeNext(bad), "/dashboard", String(bad));
  }
  assert.equal(safeNext("//x", "/home"), "/home");
});

test("username rules match the backend", () => {
  const u = limits.username;
  for (const ok of ["abc", "Asha_01", "a".repeat(20), "user_9"]) assert.equal(usernameError(u, ok), null, ok);
  assert.equal(usernameError(u, "ab"), "Use 3 to 20 characters.");
  assert.equal(usernameError(u, "a".repeat(21)), "Use 3 to 20 characters.");
  for (const bad of ["bad name", "a-b-c", "abc\n", "नमस्ते1"]) {
    assert.equal(usernameError(u, bad), "Use only letters, numbers and underscores.", bad);
  }
});

test("password rules match the backend", () => {
  const p = limits.password;
  assert.equal(passwordError(p, "12345678"), null);
  assert.equal(passwordError(p, "short"), "Must be at least 8 characters.");
  assert.equal(passwordError(p, "x".repeat(129)), "Must be at most 128 characters.");
});
