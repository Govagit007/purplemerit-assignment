import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatPhone,
  isStrongPassword,
  isValidEmail,
  isValidPhone,
  isValidUsername,
  normalizeUsername,
  parsePhoneInput,
  suggestUsernames,
  validateAvatarFile,
} from "./validation.ts";

test("email", () => {
  assert.ok(isValidEmail("aanya@example.com"));
  assert.ok(isValidEmail("  new.creator@example.co.in "));
  assert.ok(!isValidEmail("aanya.kapoor"));
  assert.ok(!isValidEmail("a@b"));
  assert.ok(!isValidEmail("a b@c.com"));
});

test("password strength", () => {
  assert.ok(isStrongPassword("Creator@123"));
  assert.ok(!isStrongPassword("weak123"), "too short, no symbol");
  assert.ok(!isStrongPassword("abcdefgh1"), "no symbol");
  assert.ok(!isStrongPassword("abcdefg@!"), "no number");
  assert.ok(!isStrongPassword("12345678@"), "no letter");
});

test("phone parsing and formatting", () => {
  assert.equal(parsePhoneInput("9876543210"), "9876543210");
  assert.equal(parsePhoneInput("+91 98765 43210"), "9876543210");
  assert.equal(parsePhoneInput("919876543210"), "9876543210");
  assert.equal(parsePhoneInput("+91 9"), "9", "our own display prefix is not read as digits");
  assert.equal(parsePhoneInput("+91 "), "");
  assert.equal(formatPhone("98765"), "+91 98765");
  assert.equal(formatPhone("9876543210"), "+91 98765 43210");
  assert.equal(formatPhone(""), "");
  assert.ok(isValidPhone("9876543210"));
  assert.ok(!isValidPhone("1234567890"), "must start with 6-9");
  assert.ok(!isValidPhone("98765"));
});

test("usernames", () => {
  assert.equal(normalizeUsername("Aanya Kapoor!"), "aanyakapoor");
  assert.ok(isValidUsername("aanya"));
  assert.ok(isValidUsername("aanya.kapoor"));
  assert.ok(!isValidUsername("aa"), "too short");
  assert.ok(!isValidUsername("aanya."), "cannot end with a dot");
  assert.deepEqual(
    suggestUsernames("Aanya", "Kapoor", () => false),
    ["aanya.kapoor", "aanya_k", "itsaanya"],
  );
  assert.deepEqual(
    suggestUsernames("Aanya", "Kapoor", (u) => u === "aanya_k"),
    ["aanya.kapoor", "itsaanya", "aanyakapoor"],
  );
});

test("avatar file validation", () => {
  assert.equal(validateAvatarFile({ type: "image/png", size: 1000 }), null);
  assert.match(validateAvatarFile({ type: "image/jpeg", size: 6 * 1024 * 1024 }) ?? "", /too large/);
  assert.match(validateAvatarFile({ type: "image/gif", size: 1000 }) ?? "", /PNG or JPG/);
});
