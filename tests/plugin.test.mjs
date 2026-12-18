import assert from "node:assert/strict";
import test from "node:test";
import { apply as applyPlugin } from "../index.mjs";
import { generate } from "../server/generator.mjs";
import { scanText } from "../server/scanner.mjs";

test("Catches SPF +all, >10 SPF lookups, DMARC p=none, SMTP TLS off & DKIM t=y", () => {
  const dirty = `
spf_bad = "v=spf1 include:a.example.com include:b.example.com include:c.example.com include:d.example.com include:e.example.com include:f.example.com include:g.example.com include:h.example.com include:i.example.com include:j.example.com include:k.example.com +all"
dmarc_bad = "v=DMARC1; p=none; pct=25; rua=mailto:dmarc@example.com"
dkim_bad = "v=DKIM1; k=rsa; t=y; p=MIGfMA0GCSqGSIb3DQEBAQUAA4"
const mailer = nodemailer.createTransport({ host: "smtp.example.com", tls: { rejectUnauthorized: false } });
`;
  const rules = new Set(scanText(dirty, "dns.ts").map((f) => f.ruleId));
  for (const r of [
    "SPF_PERMISSIVE_ALL_OR_MISSING_HARDFAIL",
    "SPF_EXCESSIVE_DNS_LOOKUP_MECHANISMS",
    "DMARC_POLICY_NONE_OR_PARTIAL_PCT",
    "DKIM_WEAK_KEY_OR_TEST_MODE",
    "SMTP_TRANSPORT_TLS_DOWNGRADE_OR_NO_DKIM",
  ]) {
    assert.ok(rules.has(r), r);
  }
});

test("Generates strict SPF & DMARC records cleanly and passes self-audit", () => {
  assert.equal(generate({ input: "policy=none" }).ok, false);
  const res = generate({ input: "domain=example.com spfInclude=_spf.mail.example.com rua=dmarc-reports@example.com policy=reject" });
  assert.equal(res.ok, true);
  assert.equal(scanText(res.code, "dns.tf").length, 0);
  assert.match(res.spf, /-all$/);
  assert.match(res.dmarc, /p=reject;.*adkim=s/);
});

test("Cordis plugin registration enforces ownerAdmission 403/200", async () => {
  const routes = []; const tools = [];
  applyPlugin({
    inject(deps, fn) {
      if (deps.includes("tools")) fn({ tools: { register: (t) => tools.push(t) } });
      if (deps.includes("webServer")) fn({ connection: { admit: () => ({ peer: { principal: { kind: "owner" } } }) }, webServer: { register: (r) => routes.push(r) } });
    },
  });
  assert.equal(tools.length, 2);
  let status = 0;
  const res = { headersSent: false, writeHead(s) { status = s; }, end() {} };
  await routes[0].handler({ url: "/dsh-dmarc-doctor/api/state", method: "GET" }, res, { principal: { kind: "guest" } });
  assert.equal(status, 403);
  await routes[0].handler({ url: "/dsh-dmarc-doctor/api/state", method: "GET" }, res, { principal: { kind: "owner" } });
  assert.equal(status, 200);
});
