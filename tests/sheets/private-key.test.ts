import { expect, test } from "vitest";
import { normalizePrivateKey } from "@/lib/sheets/private-key";

const pem = "-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----\n";

test("turns escaped \\n into real line breaks", () => {
  expect(normalizePrivateKey("-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----\\n")).toBe(pem);
});

test("strips surrounding double quotes pasted from the JSON file", () => {
  expect(normalizePrivateKey('"-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----\\n"')).toBe(pem);
});

test("leaves a key that already has real line breaks alone", () => {
  expect(normalizePrivateKey(pem)).toBe(pem);
});
