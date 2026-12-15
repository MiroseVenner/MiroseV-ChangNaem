  // Phase 5 Stage 2 (v0.4.5): Dark Web (.onion) Dedicated UI CSS (x-risu- complete, lightweight <= 13 KB)
  const DARKWEB_CSS = `/* CNUI Dark Web (.onion) Shared Archetype & 3 Variants */
:is(.cnui-dw,.x-risu-cnui-dw){--dw-accent:#9333ea;--dw-accent2:#10b981;--dw-bg:#0d0b14;--dw-panel:#151221;--dw-border:#2d2542;--dw-text:#e6e3f0;--dw-muted:#9b94b2;display:block;width:100%;max-width:100%;margin:14px auto 18px;box-sizing:border-box;text-align:left;background:var(--dw-bg);color:var(--dw-text);border:1px solid var(--dw-border);border-radius:10px;overflow:hidden;box-shadow:0 4px 10px rgba(0,0,0,.32);font-family:system-ui,-apple-system,'Malgun Gothic','Apple SD Gothic Neo',sans-serif;font-size:13.5px;line-height:1.6;overflow-wrap:break-word;word-break:keep-all;content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint;}
:is(.cnui-dw,.x-risu-cnui-dw) *{box-sizing:border-box;}
:is(.cnui-dw,.x-risu-cnui-dw) :is(.cnui-sp,.x-risu-cnui-sp){width:14px;height:14px;}
:is(.cnui-dw.cnui-dw-forum,.x-risu-cnui-dw.x-risu-cnui-dw-forum){--dw-accent:#a855f7;--dw-accent2:#10b981;--dw-border:#332652;}
:is(.cnui-dw.cnui-dw-market,.x-risu-cnui-dw.x-risu-cnui-dw-market){--dw-accent:#c084fc;--dw-accent2:#f59e0b;--dw-border:#3b2957;}
:is(.cnui-dw.cnui-dw-leak,.x-risu-cnui-dw.x-risu-cnui-dw-leak){--dw-accent:#ef4444;--dw-accent2:#f59e0b;--dw-bg:#100d10;--dw-panel:#191418;--dw-border:#46252a;}
:is(.cnui-dw,.x-risu-cnui-dw):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)){contain:none!important;overflow:visible!important;}
:is(.cnui-dw,.x-risu-cnui-dw):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)){contain:none!important;overflow:visible!important;}
:is(.cnui-dw-onionbar,.x-risu-cnui-dw-onionbar){display:flex;align-items:center;gap:7px;padding:6px 12px;background:#09070f;border-bottom:1px solid var(--dw-border);font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px;color:#c4b5fd;}
:is(.cnui-pcframe.cnui-pcframe-tor,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-tor) :is(.cnui-dw-onionbar,.x-risu-cnui-dw-onionbar){display:none!important;}
:is(.cnui-dw-onion-url,.x-risu-cnui-dw-onion-url){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#d8b4fe;}
:is(.cnui-dw-sec-tag,.x-risu-cnui-dw-sec-tag){flex-shrink:0;padding:1px 6px;border-radius:4px;background:rgba(147,51,234,.18);border:1px solid rgba(168,85,247,.38);color:#e9d5ff;font-size:10px;font-weight:700;letter-spacing:.04em;}
:is(.cnui-dw-head,.x-risu-cnui-dw-head){padding:12px 15px;background:var(--dw-panel);border-bottom:1px solid var(--dw-border);}
:is(.cnui-dw-head-top,.x-risu-cnui-dw-head-top){display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-bottom:6px;}
:is(.cnui-dw-board,.x-risu-cnui-dw-board){font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11.5px;font-weight:700;color:var(--dw-accent);letter-spacing:.03em;}
:is(.cnui-dw-title,.x-risu-cnui-dw-title){margin:2px 0 6px!important;padding:0!important;font-size:16px!important;font-weight:800!important;line-height:1.4!important;color:#f5f3ff!important;border:0!important;background:none!important;}
:is(.cnui-dw-byline,.x-risu-cnui-dw-byline){display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:11.5px;color:var(--dw-muted);}
:is(.cnui-dw-handle,.x-risu-cnui-dw-handle){font-weight:700;color:#e2d9f3;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px;}
:is(.cnui-dw-fp,.x-risu-cnui-dw-fp){font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;padding:1px 5px;border-radius:4px;background:rgba(255,255,255,.06);color:#a7f3d0;}
:is(.cnui-dw-time,.x-risu-cnui-dw-time){margin-left:auto;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;color:var(--dw-muted);}
:is(.cnui-dw-badge,.x-risu-cnui-dw-badge){display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:4px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;font-weight:700;letter-spacing:.03em;}
:is(.cnui-dw-badge.cnui-dw-badge-pgp,.x-risu-cnui-dw-badge.x-risu-cnui-dw-badge-pgp){background:rgba(16,185,129,.16);border:1px solid rgba(16,185,129,.45);color:#6ee7b7;}
:is(.cnui-dw-badge.cnui-dw-badge-escrow,.x-risu-cnui-dw-badge.x-risu-cnui-dw-badge-escrow){background:rgba(168,85,247,.18);border:1px solid rgba(192,132,252,.45);color:#e9d5ff;}
:is(.cnui-dw-badge.cnui-dw-badge-muted,.x-risu-cnui-dw-badge.x-risu-cnui-dw-badge-muted){background:rgba(148,163,184,.14);border:1px solid rgba(148,163,184,.3);color:#cbd5e1;}
:is(.cnui-dw-cur-xmr,.x-risu-cnui-dw-cur-xmr){background:rgba(249,115,22,.16);border:1px solid rgba(251,146,60,.45);color:#fdba74;}
:is(.cnui-dw-cur-btc,.x-risu-cnui-dw-cur-btc){background:rgba(245,158,11,.16);border:1px solid rgba(251,191,36,.48);color:#fde68a;}
:is(.cnui-dw-body,.x-risu-cnui-dw-body){padding:13px 15px;color:var(--dw-text);font-size:13.5px;line-height:1.68;}
:is(.cnui-dw-para,.x-risu-cnui-dw-para){margin:0 0 9px!important;padding:0!important;}
:is(.cnui-dw-para,.x-risu-cnui-dw-para):last-child{margin-bottom:0!important;}
:is(.cnui-dw-illust,.x-risu-cnui-dw-illust){margin:9px 0;}
:is(.cnui-dw-illust,.x-risu-cnui-dw-illust):first-child{margin-top:0;}
:is(.cnui-dw-illust,.x-risu-cnui-dw-illust):last-child{margin-bottom:0;}
:is(.cnui-dw-forum.cnui-dw-forum-list,.x-risu-cnui-dw-forum.x-risu-cnui-dw-forum-list) :is(.cnui-dw-head-top,.x-risu-cnui-dw-head-top){margin-bottom:0;}
:is(.cnui-dw-thread-count,.x-risu-cnui-dw-thread-count){margin-left:auto;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;font-weight:700;color:var(--dw-muted);letter-spacing:.05em;}
:is(.cnui-dw-forum-row,.x-risu-cnui-dw-forum-row):hover{background:rgba(168,85,247,.06);}
:is(.cnui-dw-reply-cnt,.x-risu-cnui-dw-reply-cnt){flex-shrink:0;padding:1px 6px;border-radius:4px;background:rgba(168,85,247,.16);border:1px solid rgba(168,85,247,.38);color:#d8b4fe;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px;font-weight:700;}
:is(.cnui-dw-op-tag,.x-risu-cnui-dw-op-tag){padding:0 5px;border-radius:3px;background:rgba(168,85,247,.22);border:1px solid rgba(168,85,247,.48);color:#e9d5ff;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:9.5px;font-weight:800;letter-spacing:.05em;}
:is(.cnui-dw-pgp,.x-risu-cnui-dw-pgp){margin:0 15px 12px;border:1px solid rgba(16,185,129,.35);border-radius:6px;background:#0a1210;overflow:hidden;}
:is(.cnui-dw-pgp-btn,.x-risu-cnui-dw-pgp-btn){list-style:none;cursor:pointer;display:flex;align-items:center;gap:6px;padding:6px 10px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px;font-weight:700;color:#6ee7b7;user-select:none;}
:is(.cnui-dw-pgp-btn,.x-risu-cnui-dw-pgp-btn)::-webkit-details-marker{display:none;}
:is(.cnui-dw-pgp-body,.x-risu-cnui-dw-pgp-body){margin:0;padding:8px 10px;border-top:1px solid rgba(16,185,129,.22);font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px;line-height:1.45;color:#a7f3d0;white-space:pre-wrap;overflow-wrap:break-word;background:#070d0b;}
:is(.cnui-dw-list,.x-risu-cnui-dw-list){display:flex;flex-direction:column;}
:is(.cnui-dw-item,.x-risu-cnui-dw-item){padding:11px 15px;border-bottom:1px solid var(--dw-border);background:transparent;}
:is(.cnui-dw-item,.x-risu-cnui-dw-item):last-child{border-bottom:0;}
:is(.cnui-dw-item-top,.x-risu-cnui-dw-item-top){display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:5px;}
:is(.cnui-dw-item-title,.x-risu-cnui-dw-item-title){font-weight:700;font-size:13.5px;color:#f3f0ff;flex:1;min-width:0;}
:is(.cnui-dw-price-pill,.x-risu-cnui-dw-price-pill){flex-shrink:0;padding:2px 8px;border-radius:999px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11.5px;font-weight:800;}
:is(.cnui-dw-item-meta,.x-risu-cnui-dw-item-meta){display:flex;flex-wrap:wrap;align-items:center;gap:7px;font-size:11.5px;color:var(--dw-muted);}
:is(.cnui-dw-trust,.x-risu-cnui-dw-trust){padding:1px 6px;border-radius:4px;background:rgba(16,185,129,.15);color:#6ee7b7;font-size:11px;font-weight:700;}
:is(.cnui-dw-escrow-mini,.x-risu-cnui-dw-escrow-mini){display:inline-flex;align-items:center;gap:3px;color:#d8b4fe;font-size:10.5px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;}
:is(.cnui-dw-price-hero,.x-risu-cnui-dw-price-hero){display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:11px 15px;background:#120e1d;border-bottom:1px solid var(--dw-border);}
:is(.cnui-dw-price-val,.x-risu-cnui-dw-price-val){font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:18px;font-weight:800;color:#fbbf24;}
:is(.cnui-dw-escrow-note,.x-risu-cnui-dw-escrow-note){display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#d8b4fe;font-weight:600;}
:is(.cnui-dw-vendor-bar,.x-risu-cnui-dw-vendor-bar){display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 15px;background:#100c19;border-bottom:1px solid var(--dw-border);font-size:12px;}
:is(.cnui-dw-stamp,.x-risu-cnui-dw-stamp){display:inline-block;padding:2px 8px;border:2px solid #ef4444;border-radius:4px;color:#fca5a5;background:rgba(239,68,68,.16);font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px;font-weight:900;letter-spacing:.1em;}
:is(.cnui-dw-meta,.x-risu-cnui-dw-meta){display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px 12px;margin-top:8px;padding:8px 10px;border-radius:6px;background:rgba(0,0,0,.28);border:1px solid rgba(239,68,68,.22);font-size:11.5px;}
:is(.cnui-dw-meta-row,.x-risu-cnui-dw-meta-row){display:flex;flex-direction:column;gap:1px;min-width:0;}
:is(.cnui-dw-meta-row,.x-risu-cnui-dw-meta-row) span{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10px;color:#fca5a5;letter-spacing:.06em;}
:is(.cnui-dw-meta-row,.x-risu-cnui-dw-meta-row) b{color:#f5f3ff;font-weight:700;}
:is(.cnui-dw-meta-row.cnui-dw-meta-hash,.x-risu-cnui-dw-meta-row.x-risu-cnui-dw-meta-hash){grid-column:1 / -1;}
:is(.cnui-dw-meta-row.cnui-dw-meta-hash,.x-risu-cnui-dw-meta-row.x-risu-cnui-dw-meta-hash) code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;color:#a7f3d0;word-break:break-all;background:none;padding:0;}
:is(.cnui-dw-redact,.x-risu-cnui-dw-redact){display:inline-block;vertical-align:baseline;margin:0 2px;}
:is(.cnui-dw-redact-mask,.x-risu-cnui-dw-redact-mask){display:inline-block;list-style:none;cursor:pointer;padding:0 5px;border-radius:3px;background:#070709;border:1px solid #44403c;color:#1c1917;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px;line-height:1.35;user-select:none;}
:is(.cnui-dw-redact-mask,.x-risu-cnui-dw-redact-mask)::-webkit-details-marker{display:none;}
:is(.cnui-dw-redact,.x-risu-cnui-dw-redact)[open] > :is(.cnui-dw-redact-mask,.x-risu-cnui-dw-redact-mask){display:none;}
:is(.cnui-dw-redact-text,.x-risu-cnui-dw-redact-text){display:inline;padding:1px 5px;border-radius:3px;background:rgba(239,68,68,.18);border:1px dashed rgba(248,113,113,.55);color:#fecaca;font-weight:600;}
:is(.cnui-dw-replies,.x-risu-cnui-dw-replies){border-top:1px solid var(--dw-border);background:#0f0c18;}
:is(.cnui-dw-sec-title,.x-risu-cnui-dw-sec-title){padding:8px 15px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;font-weight:700;letter-spacing:.08em;color:var(--dw-muted);border-bottom:1px solid var(--dw-border);background:rgba(255,255,255,.02);}
:is(.cnui-dw-reply,.x-risu-cnui-dw-reply){padding:10px 15px;border-bottom:1px solid rgba(255,255,255,.05);}
:is(.cnui-dw-reply,.x-risu-cnui-dw-reply):last-child{border-bottom:0;}
:is(.cnui-dw-reply.cnui-dw-reply-nested,.x-risu-cnui-dw-reply.x-risu-cnui-dw-reply-nested){padding-left:30px;background:rgba(147,51,234,.05);border-left:2px solid var(--dw-accent);}
:is(.cnui-dw-reply-meta,.x-risu-cnui-dw-reply-meta){display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:4px;}
:is(.cnui-dw-reply-text,.x-risu-cnui-dw-reply-text){font-size:13px;line-height:1.58;color:#e8e5f2;overflow-wrap:break-word;}
:is(.cnui-dw-reply-text,.x-risu-cnui-dw-reply-text) :is(.cnui-nai-box,.x-risu-cnui-nai-box,.cnui-nai-placeholder,.x-risu-cnui-nai-placeholder){margin-top:7px;}
@media (max-width: 600px){
:is(.cnui-dw-head,.x-risu-cnui-dw-head),:is(.cnui-dw-body,.x-risu-cnui-dw-body),:is(.cnui-dw-item,.x-risu-cnui-dw-item),:is(.cnui-dw-reply,.x-risu-cnui-dw-reply){padding-left:12px;padding-right:12px;}
:is(.cnui-dw-reply.cnui-dw-reply-nested,.x-risu-cnui-dw-reply.x-risu-cnui-dw-reply-nested){padding-left:22px;}
}
`;
