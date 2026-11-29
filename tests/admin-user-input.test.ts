import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAdminUserCreate, parseAdminUserPassword } from "@/lib/admin-user-input";

test("admin user creation normalizes login fields and ignores client-provided admin flags", () => {
  assert.deepEqual(parseAdminUserCreate({
    credentialLogin: " Henk.Example ",
    displayName: " Example user ",
    email: " E@Example.nl ",
    isAdmin: true,
    password: " temporary test value ",
  }), {
    credentialLogin: "henk.example",
    displayName: "Example user",
    email: "e@example.nl",
    password: " temporary test value ",
  });
});

test("admin user creation rejects invalid email and missing username", () => {
  assert.throws(() => parseAdminUserCreate({ email: "someone" }), /e-mailadres/);
  assert.throws(() => parseAdminUserCreate({ email: "e@example.nl", password: "temporary test value" }), /gebruikersnaam/);
});

test("password resets can keep an existing username or supply a validated one", () => {
  const password = "temporary test value";
  assert.deepEqual(parseAdminUserPassword({ password }), { password });
  assert.deepEqual(parseAdminUserPassword({ credentialLogin: " New-Login ", password }), { credentialLogin: "new-login", password });
  assert.throws(() => parseAdminUserPassword({ credentialLogin: "a b", password }), /gebruikersnaam/);
  assert.throws(() => parseAdminUserPassword({ password: "short" }), /8 tot 128/);
  assert.throws(() => parseAdminUserPassword({ password: "x".repeat(129) }), /8 tot 128/);
});
