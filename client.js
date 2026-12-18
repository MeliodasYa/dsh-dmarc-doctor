/**
 * dsh-dmarc-doctor — Browser UI (Apple HIG DMARC Doctor Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-dmarc-doctor",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-dmarc-doctor-panel";
    const SIDE_ID = "dsh-dmarc-doctor-side";
    const API_BASE = "/dsh-dmarc-doctor/api";
    const STYLE_ID = "dsh-dmarc-doctor-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "DMARC Doctor",
        "subtitle": "SPF +all · >10 Lookups · DMARC p=none · SMTP Verify Off · Weak DKIM",
        "auditTab": "Mail Auth Gaps",
        "guardTab": "DNS Records Gen",
        "hits": "Mail Gaps",
        "scanBtn": "Audit SPF/DMARC",
        "genBtn": "Generate DNS Records",
        "noScan": "Click Audit SPF/DMARC to prevent domain spoofing and broken 11-lookup SPF records.",
        "cleanMsg": "SPF lookup count, DMARC enforcement, DKIM flags, and SMTP TLS are solid."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "DMARC Doctor 邮件防伪造诊断",
        "subtitle": "SPF 宽松放行 · 超 10 次 DNS 解析 · DMARC 仅监控 · SMTP 关证书 · 弱 DKIM",
        "auditTab": "邮件认证缺口",
        "guardTab": "DNS 记录生成",
        "hits": "邮件缺口",
        "scanBtn": "审计 SPF/DMARC",
        "genBtn": "生成严格 DNS 记录",
        "noScan": "点击「审计 SPF/DMARC」，抓出被冒充域名发钓鱼邮件和 SPF 超过 10 次查询失效的问题。",
        "cleanMsg": "SPF、DMARC 拒绝策略、DKIM 与 SMTP TLS 配置均严格规范！"
      }
    };

    const CSS = `
.dm-root { --dm-bg:#f5f5f7; --dm-surface:#ffffff; --dm-glass:rgba(255,255,255,0.78); --dm-fill:rgba(118,118,128,0.12); --dm-border:rgba(60,60,67,0.12); --dm-text:#1d1d1f; --dm-text-2:rgba(29,29,31,0.68); --dm-blue:#0071e3; --dm-green:#248a3d; --dm-red:#d70015; --dm-red-tint:rgba(255,59,48,0.14); --dm-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --dm-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--dm-font); color:var(--dm-text); background:var(--dm-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .dm-root,[data-theme="dark"] .dm-root,[data-color-mode="dark"] .dm-root { --dm-bg:#000000; --dm-surface:#1c1c1e; --dm-glass:rgba(28,28,30,0.78); --dm-fill:rgba(118,118,128,0.24); --dm-border:rgba(255,255,255,0.12); --dm-text:#f5f5f7; --dm-text-2:rgba(245,245,247,0.70); --dm-blue:#0a84ff; --dm-green:#30d158; --dm-red:#ff453a; --dm-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .dm-root { --dm-bg:#000000; --dm-surface:#1c1c1e; --dm-glass:rgba(28,28,30,0.78); --dm-fill:rgba(118,118,128,0.24); --dm-border:rgba(255,255,255,0.12); --dm-text:#f5f5f7; --dm-text-2:rgba(245,245,247,0.70); --dm-blue:#0a84ff; --dm-green:#30d158; --dm-red:#ff453a; --dm-red-tint:rgba(255,69,58,0.18); } }
.dm-num { font-variant-numeric:tabular-nums; }
.dm-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--dm-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--dm-border); flex-wrap:wrap; }
.dm-seg { display:inline-flex; padding:2px; gap:2px; background:var(--dm-fill); border-radius:10px; }
.dm-seg button { border:0; background:transparent; color:var(--dm-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.dm-seg button[aria-selected="true"] { background:var(--dm-surface); color:var(--dm-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.dm-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--dm-fill); color:var(--dm-text); }
.dm-btn-primary { background:var(--dm-blue); color:#fff; }
.dm-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.dm-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.dm-card { background:var(--dm-surface); border:1px solid var(--dm-border); border-radius:14px; padding:13px 15px; }
.dm-kpi-label { font-size:11px; color:var(--dm-text-2); font-weight:500; }
.dm-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.dm-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--dm-border); background:var(--dm-fill); cursor:pointer; }
.dm-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.dm-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--dm-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--dm-text); font-family:var(--dm-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M3 6L21 6L21 18L3 18L3 6M3 7L12 13L21 7" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "dm-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("domain=example.com spfInclude=_spf.mail.example.com rua=dmarc-reports@example.com policy=reject");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "dm-root" },
        h("div", { className: "dm-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--dm-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "dm-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "dm-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "dm-btn dm-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "dm-body" },
          h("div", { className: "dm-bento dm-num" },
            h("div", { className: "dm-card" }, h("div", { className: "dm-kpi-label" }, t.filesScanned), h("div", { className: "dm-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "dm-card" }, h("div", { className: "dm-kpi-label" }, t.hits), h("div", { className: "dm-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--dm-red)" : "var(--dm-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "dm-card" }, h("div", { className: "dm-kpi-label" }, t.critical), h("div", { className: "dm-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--dm-red)" : "var(--dm-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "dm-card" }, h("div", { className: "dm-kpi-label" }, t.liveAlerts), h("div", { className: "dm-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "dm-card", style: { color: "var(--dm-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "dm-card", style: { color: "var(--dm-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "dm-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--dm-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "dm-badge", style: { background: "var(--dm-red-tint)", color: "var(--dm-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--dm-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--dm-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "dm-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "dm-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "dm-btn dm-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--dm-mono)", fontSize: 11.5, background: "var(--dm-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "dm-pill dm-num", onClick, title: "Open DMARC Doctor" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `DMARC · ${c} gaps` : "DMARC · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 110, label: () => "DMARC Doctor" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "DMARC Doctor",
          guide: [{ id: "dmguide", order: 100, title: () => "DMARC Doctor", description: () => "SPF, DKIM, DMARC & SMTP TLS Auditor" }],
        }), "dsh-dmarc-doctor: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-dmarc-doctor-hdr", order: 82 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
