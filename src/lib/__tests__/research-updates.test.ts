import assert from "node:assert/strict";
import fs from "node:fs";
import {
  clientResearchEmailMessage,
  normalizeResearchEmail,
  readResearchSignup,
  RESEARCH_SIGNUP_FORBIDDEN_FIELDS,
  RESEARCH_UPDATE_COPY,
} from "@/lib/research-updates";

let count = 0;
const test = (name: string, run: () => void) => { run(); count++; console.log(`PASS research updates: ${name}`); };

const CLAIM = /\b(doses?|dosing|dosage|medical|medicine|health|treat(?:ment|ing)?|cures?|inject(?:ion|ing)?|clinical(?:ly)?|symptoms?|benefits?|recommend(?:ed|ation)?s?\b|safe|effective)\b/i;

function form(entries: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

test("a normal address is stored in lowercase", () => {
  assert.equal(normalizeResearchEmail("  Lab.Reader@Example.com "), "lab.reader@example.com");
  assert.equal(clientResearchEmailMessage("lab.reader@example.com"), "");
});

for (const value of ["", " ", "not-an-email", "a@b", "reader@", "@example.com", "reader@example", "reader @example.com", "reader@example.com,extra", `${"a".repeat(65)}@example.com`, `${"a".repeat(250)}@example.com`]) {
  test(`rejects ${JSON.stringify(value)}`, () => {
    assert.equal(normalizeResearchEmail(value), null);
    assert.equal(clientResearchEmailMessage(value), RESEARCH_UPDATE_COPY.invalid);
  });
}

test("signup keeps the address, the fixed source, and the honeypot flag", () => {
  const saved = readResearchSignup(form({ email: "Reader@Example.com", source: "homepage", bwc_hp: "" }));
  assert.deepEqual(saved, { ok: true, email: "reader@example.com", source: "homepage", honeypot: false });
  const trapped = readResearchSignup(form({ email: "reader@example.com", source: "homepage", bwc_hp: "filled" }));
  assert.equal(trapped.ok && trapped.honeypot, true);
});

test("a missing source still means the homepage label", () => {
  const saved = readResearchSignup(form({ email: "reader@example.com" }));
  assert.equal(saved.ok && saved.source, "homepage");
});

test("a tampered source or calculator field is refused and not returned", () => {
  const leaked = "plan_9f3 secret-note semaglutide";
  const badSource = readResearchSignup(form({ email: "reader@example.com", source: leaked }));
  assert.deepEqual(badSource, { ok: false, reason: "payload" });
  for (const key of RESEARCH_SIGNUP_FORBIDDEN_FIELDS) {
    const bad = readResearchSignup(form({ email: "reader@example.com", source: "homepage", [key]: leaked }));
    assert.deepEqual(bad, { ok: false, reason: "payload" }, key);
    assert.equal(JSON.stringify(bad).includes(leaked), false, key);
  }
});

test("public copy stays plain and research-only", () => {
  const copy = Object.values(RESEARCH_UPDATE_COPY).join("\n");
  assert.doesNotMatch(copy, /[—–]/);
  assert.doesNotMatch(copy, CLAIM);
  assert.match(copy, /reference sheets/i);
  assert.match(copy, /storage guides/i);
  assert.match(copy, /lab calculation updates/i);
});

test("the homepage heading stays the calculator title and the form sits below it", () => {
  const hero = fs.readFileSync("src/components/brand/research-hero.tsx", "utf8");
  const home = fs.readFileSync("src/components/brand/research-home.tsx", "utf8");
  assert.match(hero, /<h1 id="home-title">BAC water <em>calculator\.<\/em><\/h1>/);
  const heroAt = home.indexOf("<ResearchHero");
  const formAt = home.indexOf("<ResearchUpdates");
  assert.ok(heroAt >= 0 && formAt > heroAt);
});

test("the form does not report the address or calculator fields to analytics", () => {
  const component = fs.readFileSync("src/components/brand/research-updates.tsx", "utf8");
  const reader = fs.readFileSync("src/lib/research-updates.ts", "utf8");
  const action = fs.readFileSync("src/lib/research-updates-action.ts", "utf8");
  assert.doesNotMatch(component + action, /trackUsage|gtag|dataLayer|sendBeacon|planId|peptideName|peptideSlug/);
  assert.match(component, /href="\/privacy#research-updates" prefetch=\{false\}/);
  const reads = [...reader.matchAll(/formData\.get\("([^"]+)"\)/g)].map((match) => match[1]).sort();
  assert.deepEqual(reads, ["bwc_hp", "email", "source"]);
  assert.match(action, /email: signup\.email, source: signup\.source/);
  assert.doesNotMatch(action, /select:\s*\{\s*email/);
});

test("the table script only creates the address table", () => {
  const sql = fs.readFileSync("prisma/sql/add-research-subscriber.sql", "utf8");
  const schema = fs.readFileSync("prisma/schema.prisma", "utf8");
  assert.match(sql, /CREATE TABLE IF NOT EXISTS "ResearchSubscriber"/);
  assert.match(sql, /CREATE UNIQUE INDEX IF NOT EXISTS "ResearchSubscriber_email_key"/);
  assert.doesNotMatch(sql, /\b(DROP|TRUNCATE|DELETE|ALTER)\b/i);
  assert.match(schema, /model ResearchSubscriber \{[\s\S]*email\s+String\s+@unique/);
  assert.doesNotMatch(schema, /\bDROP\b/);
});

test("privacy copy says the address list stays off the public site", () => {
  const privacy = fs.readFileSync("src/app/privacy/page.tsx", "utf8");
  const section = privacy.split('id="research-updates"')[1]?.split("<h2")[0] ?? "";
  assert.ok(section.includes("not shown on the public site"));
  assert.ok(section.includes("does not send calculator values"));
  assert.doesNotMatch(section, /[—–]/);
  assert.doesNotMatch(section, CLAIM);
});

console.log(`${count} research update checks passed.`);
