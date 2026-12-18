import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".ts", ".py", ".tf", ".yaml", ".yml", ".json", ".txt"]);
export function isEligibleFile(filePath) { return EXTS.has(path.extname(String(filePath || "").toLowerCase())); }

export function scanText(rawText, fileLabel = "dns.tf") {
  const rawLines = String(rawText || "").split(/\r?\n/);
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i];
    if (!line.trim()) continue;

    if (/v=spf1\b/i.test(line)) {
      if (/[+?~]all\b/i.test(line) && /\+all|\?all/.test(line)) {
        push("SPF_PERMISSIVE_ALL_OR_MISSING_HARDFAIL", "CRITICAL", i, 0,
          "SPF uses +all or ?all, allowing any server on the internet to spoof mail from this domain.",
          "End SPF records strictly with -all (or ~all during rollout).");
      }
      const lookups = (line.match(/\b(?:include:|a\b|mx\b|ptr:|exists:|redirect=)/gi) || []).length;
      if (lookups > 10) {
        push("SPF_EXCESSIVE_DNS_LOOKUP_MECHANISMS", "HIGH", i, 0,
          `SPF record declares ${lookups} DNS lookup mechanisms (> 10 RFC 7208 cap), causing PermError.`,
          "Flatten unused include: rules to keep DNS lookups <= 10.");
      }
    }

    if (/v=DMARC1\b/i.test(line) && (/\bp=none\b/i.test(line) || /\bpct=(?:[1-9]?\d)(?:;|$|\s|")/.test(line))) {
      push("DMARC_POLICY_NONE_OR_PARTIAL_PCT", "HIGH", i, 0,
        "DMARC runs in p=none monitor mode or pct < 100, failing to block spoofed mail.",
        "Enforce p=quarantine or p=reject with pct=100 and aggregate rua reporting.");
    }

    if (/\bcreateTransport\s*\(|\bsmtplib\.SMTP\s*\(/.test(line) && /rejectUnauthorized\s*:\s*false|starttls_off/.test(rawLines.slice(i, i + 6).join("\n"))) {
      push("SMTP_TRANSPORT_TLS_DOWNGRADE_OR_NO_DKIM", "HIGH", i, 0,
        "SMTP outbound transport disables TLS certificate verification or encryption.",
        "Keep TLS certificate verification enabled on SMTP connections.");
    }

    if (/v=DKIM1\b/i.test(line) && (/t=y\b/i.test(line) || /k=rsa;[^\n]*p=[A-Za-z0-9+/]{10,120}(?:;|$|")/.test(line))) {
      push("DKIM_WEAK_KEY_OR_TEST_MODE", "MEDIUM", i, 0,
        "DKIM TXT record enables testing flag t=y or carries an undersized RSA public key.",
        "Publish >= 2048-bit DKIM keys without t=y.");
    }
  }
  return findings;
}
