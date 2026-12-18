# dsh-dmarc-doctor

Zero-token email authentication & transport auditor: flags permissive SPF +all or ?all records, SPF strings exceeding the 10-DNS-lookup RFC 7208 limit, DMARC p=none or pct<100 policies, SMTP transports with rejectUnauthorized:false or missing DKIM signing, and weak/test DKIM keys, plus an SPF/DMARC DNS record generator.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `dmarc_doctor_scan`: Scan DNS zone/YAML/JSON/TS/Py files for permissive SPF +all, >10 DNS lookups, weak DMARC policies, insecure SMTP transport, and test-mode DKIM.
- `dmarc_doctor_generate_records`: Generate RFC-compliant SPF (-all, lookup count <= 10) & strict DMARC DNS records from 'domain=example.com spfInclude=_spf.mail.example.com rua=dmarc-reports@example.com policy=reject'.

## Develop

```bash
npm run check
```

## License

MIT
