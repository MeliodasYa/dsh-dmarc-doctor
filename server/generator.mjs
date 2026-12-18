function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "domain=example.com spfInclude=_spf.mail.example.com rua=dmarc-reports@example.com policy=reject" } = {}) {
  const kv = parseKv(input);
  const domain = kv.domain || "example.com";
  const includes = String(kv.spfInclude || "_spf.mail.example.com").split(",").map((s) => s.trim()).filter(Boolean);
  const rua = kv.rua || "dmarc-reports@example.com";
  const policy = kv.policy || "reject";
  if (!["quarantine", "reject"].includes(policy)) return { ok: false, error: "DMARC policy must be quarantine or reject." };
  if (includes.length > 8) return { ok: false, error: "Too many SPF include directives (RFC 7208 max 10 DNS lookups)." };

  const spf = `v=spf1 ${includes.map((d) => "include:" + d).join(" ")} -all`;
  const dmarc = `v=DMARC1; p=${policy}; sp=${policy}; pct=100; adkim=s; aspf=s; rua=mailto:${rua}`;
  const code = [
    `# Hardened Email Authentication DNS Records for ${domain}`,
    `${domain}. IN TXT "${spf}"`,
    `_dmarc.${domain}. IN TXT "${dmarc}"`,
  ].join("\n") + "\n";
  return { ok: true, domain, spf, dmarc, code };
}
