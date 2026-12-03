const assert = require("node:assert/strict");
const { test } = require("node:test");

const { check, normalizePhone } = require("../workflows/normalize.js");
const { summarize } = require("../workflows/summary.js");

test("Moldovan phone numbers in any usual form become +373...", () => {
  for (const raw of ["069 000 123", "+373 69 000 123", "0037369000123", "373-69-000-123"]) assert.equal(normalizePhone(raw), "+37369000123");
  assert.equal(normalizePhone("12345"), null);
});

test("a good request passes and gets a priority", () => {
  const r = check({ name: "Elena Rusu", phone: "069000123", email: "Elena@Example.com", service: "bucatarie", message: "Vreau o bucătărie, cât mai repede" });
  assert.equal(r.valid, true);
  assert.equal(r.email, "elena@example.com");
  assert.equal(r.priority, "mare");
  assert.equal(r.serviceLabel, "Bucătărie la comandă");
});

test("bots and broken forms are stopped with reasons", () => {
  assert.deepEqual(check({ name: "x", phone: "069000123", website: "http://spam" }).problems, ["spam: honeypot"]);
  assert.deepEqual(check({ name: "", phone: "abc", email: "no" }).problems, ["lipsește numele", "telefon invalid", "e-mail invalid"]);
  assert.equal(check({ name: "x", phone: "069000123", message: "http://a http://b" }).valid, false);
});

test("the morning summary counts yesterday only and lists who still waits for a call", () => {
  const now = new Date("2026-12-02T07:00:00Z");
  const rows = [
    { "Primită": "2026-12-01T09:00:00Z", "Ce vrea": "Bucătărie la comandă", Nume: "Ana", Telefon: "+37369000001", Stare: "nouă" },
    { "Primită": "2026-12-01T12:00:00Z", "Ce vrea": "Bucătărie la comandă", Nume: "Ion", Telefon: "+37369000002", Stare: "sunat" },
    { "Primită": "2026-11-30T12:00:00Z", "Ce vrea": "Dulap / dressing", Nume: "Vechi", Telefon: "+37369000003", Stare: "nouă" },
  ];
  const text = summarize(rows, now);
  assert.match(text, /2 cereri/);
  assert.match(text, /Bucătărie la comandă: 2/);
  assert.match(text, /Nesunate încă: 1\n– Ana/);
  assert.doesNotMatch(text, /Vechi/);
});
