  // Phase 5 / v0.4.0: Extended Korean Communities CSS (8 platforms)
  // Shared .cnui-krc archetype + CSS custom properties + PC/Mobile dual view + full x-risu- pairs.
  const KR_COMMUNITY_EXT_CSS = `/* CNUI v0.4.0: Extended KR Communities (8 platforms, Zero-Lag, Full x-risu-) */
:is(.cnui-krc,.x-risu-cnui-krc){--krc-accent:#3b4869;--krc-bg:#ffffff;--krc-head-bg:#3b4869;--krc-head-fg:#ffffff;--krc-sub-fg:rgba(255,255,255,.82);--krc-border:#e2e6ec;--krc-text:#1f2937;--krc-muted:#64748b;--krc-row-alt:#f8fafc;--krc-tab-bg:#f1f5f9;--krc-tab-fg:#475569;--krc-tag-bg:#eef2f7;--krc-tag-fg:#334155;display:block;position:relative;width:100%;max-width:100%;box-sizing:border-box;margin:14px 0 18px;border:1px solid var(--krc-border);border-radius:10px;overflow:hidden;background:var(--krc-bg)!important;color:var(--krc-text)!important;font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.55!important;text-align:left!important;overflow-wrap:break-word;content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint;}
:is(.cnui-krc,.x-risu-cnui-krc) *{box-sizing:border-box;font-family:inherit!important;text-shadow:none!important;}
:is(.cnui-krc,.x-risu-cnui-krc):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)),
:is(.cnui-krc,.x-risu-cnui-krc):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)){contain:none!important;overflow:visible!important;}
:is(.cnui-krc,.x-risu-cnui-krc) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
/* Platform Custom Properties */
:is(.cnui-krc.cnui-krc-blind,.x-risu-cnui-krc.x-risu-cnui-krc-blind){--krc-accent:#da3238;--krc-head-bg:#1e2126;--krc-head-fg:#ffffff;--krc-sub-fg:#b8c0cc;--krc-border:#e3e5e8;--krc-tag-bg:#fdecec;--krc-tag-fg:#c4242a;border-top:3px solid #da3238!important;}
:is(.cnui-krc.cnui-krc-everytime,.x-risu-cnui-krc.x-risu-cnui-krc-everytime){--krc-accent:#c62917;--krc-head-bg:#ffffff;--krc-head-fg:#222222;--krc-sub-fg:#c62917;--krc-border:#e6e0df;--krc-tab-bg:#faf6f5;--krc-tag-bg:#fceceb;--krc-tag-fg:#c62917;border-top:3px solid #c62917!important;}
:is(.cnui-krc.cnui-krc-theqoo,.x-risu-cnui-krc.x-risu-cnui-krc-theqoo){--krc-accent:#3b4869;--krc-head-bg:#3b4869;--krc-head-fg:#ffffff;--krc-sub-fg:#d8dfef;--krc-border:#d7dce6;--krc-tag-bg:#edf0f7;--krc-tag-fg:#3b4869;}
:is(.cnui-krc.cnui-krc-pann,.x-risu-cnui-krc.x-risu-cnui-krc-pann){--krc-accent:#e52822;--krc-head-bg:#e52822;--krc-head-fg:#ffffff;--krc-sub-fg:#ffe2e0;--krc-border:#ecd9d8;--krc-tag-bg:#fdeceb;--krc-tag-fg:#c81f1a;}
:is(.cnui-krc.cnui-krc-inven,.x-risu-cnui-krc.x-risu-cnui-krc-inven){--krc-accent:#00a86b;--krc-head-bg:#1e293b;--krc-head-fg:#ffffff;--krc-sub-fg:#7de8be;--krc-border:#d4dde6;--krc-tag-bg:#e6f7f0;--krc-tag-fg:#007d50;border-top:3px solid #00a86b!important;}
:is(.cnui-krc.cnui-krc-bobae,.x-risu-cnui-krc.x-risu-cnui-krc-bobae){--krc-accent:#0054a6;--krc-head-bg:#0054a6;--krc-head-fg:#ffffff;--krc-sub-fg:#cfe4ff;--krc-border:#d2dfee;--krc-tag-bg:#e8f1fb;--krc-tag-fg:#0054a6;}
:is(.cnui-krc.cnui-krc-clien,.x-risu-cnui-krc.x-risu-cnui-krc-clien){--krc-accent:#232f3e;--krc-head-bg:#232f3e;--krc-head-fg:#ffffff;--krc-sub-fg:#b7c5d8;--krc-border:#d8dee6;--krc-tag-bg:#eef2f7;--krc-tag-fg:#232f3e;}
:is(.cnui-krc.cnui-krc-ppomppu,.x-risu-cnui-krc.x-risu-cnui-krc-ppomppu){--krc-accent:#2563eb;--krc-head-bg:#f0f6ff;--krc-head-fg:#1e3a8a;--krc-sub-fg:#2563eb;--krc-border:#cbd9f0;--krc-tab-bg:#e8f0fe;--krc-tag-bg:#e0ecff;--krc-tag-fg:#1d4ed8;border-top:3px solid #2563eb!important;}
/* Header & Tabs */
:is(.cnui-krc-head,.x-risu-cnui-krc-head){display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:var(--krc-head-bg)!important;color:var(--krc-head-fg)!important;border-bottom:1px solid var(--krc-border);}
:is(.cnui-krc-head-top,.x-risu-cnui-krc-head-top){display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap;}
:is(.cnui-krc-brand,.x-risu-cnui-krc-brand){display:inline-flex;align-items:center;padding:2px 7px;border-radius:4px;background:var(--krc-accent)!important;color:#ffffff!important;font-size:11px!important;font-weight:800!important;letter-spacing:.02em;flex-shrink:0;}
:is(.cnui-krc-sec,.x-risu-cnui-krc-sec){margin:0!important;font-size:15px!important;font-weight:800!important;color:var(--krc-head-fg)!important;line-height:1.3!important;}
:is(.cnui-krc-sub,.x-risu-cnui-krc-sub){font-size:11px!important;font-weight:700!important;color:var(--krc-sub-fg)!important;flex-shrink:0;}
:is(.cnui-krc-tabs,.x-risu-cnui-krc-tabs){display:flex;align-items:center;gap:4px;padding:6px 12px;background:var(--krc-tab-bg)!important;border-bottom:1px solid var(--krc-border);overflow-x:auto;}
:is(.cnui-krc-tab,.x-risu-cnui-krc-tab){padding:3px 9px;border-radius:999px;font-size:11.5px!important;font-weight:700!important;color:var(--krc-tab-fg)!important;white-space:nowrap;}
:is(.cnui-krc-tab.is-active,.x-risu-cnui-krc-tab.x-risu-is-active){background:var(--krc-accent)!important;color:#ffffff!important;}
:is(.cnui-krc-search,.x-risu-cnui-krc-search){padding:6px 14px;background:var(--krc-row-alt)!important;border-bottom:1px solid var(--krc-border);font-size:12px!important;color:var(--krc-muted)!important;}
:is(.cnui-krc-search,.x-risu-cnui-krc-search) b{color:var(--krc-accent)!important;}
/* PC Web Table Grid (Default & .cnui-view-pc) */
:is(.cnui-krc-list,.x-risu-cnui-krc-list){display:block;width:100%;}
:is(.cnui-krc-thead,.x-risu-cnui-krc-thead){display:grid;grid-template-columns:52px minmax(0,1fr) 114px 48px 46px 56px;align-items:center;gap:6px;padding:7px 12px;background:var(--krc-row-alt)!important;border-bottom:1px solid var(--krc-border);font-size:11.5px!important;font-weight:700!important;color:var(--krc-muted)!important;text-align:center;}
:is(.cnui-krc-thead,.x-risu-cnui-krc-thead) span:nth-child(2){text-align:left;}
:is(.cnui-krc-row,.x-risu-cnui-krc-row){display:grid;grid-template-columns:52px minmax(0,1fr) 114px 48px 46px 56px;align-items:center;gap:6px;padding:8px 12px;border-bottom:1px solid var(--krc-border);background:var(--krc-bg)!important;}
:is(.cnui-krc-row,.x-risu-cnui-krc-row):last-child{border-bottom:0;}
:is(.cnui-krc-row.is-notice,.x-risu-cnui-krc-row.x-risu-is-notice){background:var(--krc-row-alt)!important;font-weight:700!important;}
:is(.cnui-krc-no,.x-risu-cnui-krc-no){font-size:11px!important;color:var(--krc-muted)!important;text-align:center;white-space:nowrap;}
:is(.cnui-krc-main,.x-risu-cnui-krc-main){display:flex;align-items:center;flex-wrap:wrap;gap:4px 5px;min-width:0;line-height:1.45!important;}
:is(.cnui-krc-title,.x-risu-cnui-krc-title){color:var(--krc-text)!important;font-weight:600!important;font-size:13.5px!important;}
:is(.cnui-krc-pic,.x-risu-cnui-krc-pic){font-size:11.5px!important;line-height:1!important;}
:is(.cnui-krc-cmt-cnt,.x-risu-cnui-krc-cmt-cnt){font-size:11.5px!important;font-weight:800!important;color:var(--krc-accent)!important;}
:is(.cnui-krc-cmt-cnt,.x-risu-cnui-krc-cmt-cnt)::before{content:'[';}
:is(.cnui-krc-cmt-cnt,.x-risu-cnui-krc-cmt-cnt)::after{content:']';}
:is(.cnui-krc-meta,.x-risu-cnui-krc-meta){display:contents;}
:is(.cnui-krc-author,.x-risu-cnui-krc-author){display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;font-size:12px!important;color:var(--krc-text)!important;min-width:0;}
:is(.cnui-krc-time,.x-risu-cnui-krc-time),:is(.cnui-krc-views,.x-risu-cnui-krc-views),:is(.cnui-krc-likes,.x-risu-cnui-krc-likes){font-size:11.5px!important;color:var(--krc-muted)!important;text-align:center;white-space:nowrap;}
:is(.cnui-krc-foot,.x-risu-cnui-krc-foot){padding:7px 14px;background:var(--krc-row-alt)!important;border-top:1px solid var(--krc-border);font-size:11px!important;color:var(--krc-muted)!important;text-align:right;}
/* Platform Signature Chips & Badges */
:is(.cnui-krc-tag,.x-risu-cnui-krc-tag){display:inline-block;padding:1px 6px;border-radius:4px;background:var(--krc-tag-bg)!important;color:var(--krc-tag-fg)!important;font-size:10.5px!important;font-weight:750!important;line-height:1.4!important;}
:is(.cnui-krc-tag-notice,.x-risu-cnui-krc-tag-notice){background:var(--krc-accent)!important;color:#ffffff!important;}
:is(.cnui-krc-tag-auth,.x-risu-cnui-krc-tag-auth){background:#00a86b!important;color:#ffffff!important;}
:is(.cnui-krc-tag-hot,.x-risu-cnui-krc-tag-hot){background:#f97316!important;color:#ffffff!important;}
:is(.cnui-krc-co,.x-risu-cnui-krc-co){display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border-radius:4px;background:#fdecec!important;color:#b91c1c!important;font-size:10.5px!important;font-weight:800!important;}
:is(.cnui-krc-lv,.x-risu-cnui-krc-lv){display:inline-block;padding:1px 5px;border-radius:4px;background:#e2e8f0!important;color:#0f172a!important;font-size:10px!important;font-weight:800!important;}
:is(.cnui-krc-rank,.x-risu-cnui-krc-rank){display:inline-block;padding:1px 5px;border-radius:4px;background:#e6f0fc!important;color:#0054a6!important;font-size:10px!important;font-weight:800!important;}
:is(.cnui-krc-rec-strong,.x-risu-cnui-krc-rec-strong){color:#0054a6!important;font-weight:800!important;}
:is(.cnui-krc-empathy,.x-risu-cnui-krc-empathy){display:inline-flex;align-items:center;padding:1px 8px;border-radius:999px;background:#ebf3ff!important;color:#1d4ed8!important;font-size:11px!important;font-weight:800!important;}
:is(.cnui-krc-shop,.x-risu-cnui-krc-shop){display:inline-block;padding:1px 6px;border-radius:4px;background:#1e3a8a!important;color:#ffffff!important;font-size:10.5px!important;font-weight:800!important;}
:is(.cnui-krc-deal,.x-risu-cnui-krc-deal){display:inline-flex;align-items:center;gap:4px;padding:1px 7px;border-radius:999px;background:#eff6ff!important;border:1px solid #bfdbfe;color:#1d4ed8!important;font-size:11px!important;font-weight:750!important;}
:is(.cnui-krc-deal,.x-risu-cnui-krc-deal) em{font-style:normal!important;color:#475569!important;font-weight:600!important;}
:is(.cnui-krc-et-bar,.x-risu-cnui-krc-et-bar){display:inline-flex;align-items:center;gap:7px;font-size:11px!important;}
:is(.cnui-krc-et-bar,.x-risu-cnui-krc-et-bar) em{font-style:normal!important;font-weight:700!important;}
:is(.cnui-krc-et-like,.x-risu-cnui-krc-et-like){color:#c62917!important;font-weight:700!important;}
:is(.cnui-krc-et-cmt,.x-risu-cnui-krc-et-cmt){color:#0ca5af!important;font-weight:700!important;}
:is(.cnui-krc-et-scrap,.x-risu-cnui-krc-et-scrap){color:#d97706!important;font-weight:700!important;}
:is(.cnui-krc-op,.x-risu-cnui-krc-op){display:inline-block;padding:0 5px;border-radius:4px;background:#fdecec!important;color:#c62917!important;font-size:11px!important;font-weight:800!important;}
:is(.cnui-krc-tq-num,.x-risu-cnui-krc-tq-num){font-weight:800!important;color:#3b4869!important;margin-right:2px;}
:is(.cnui-krc-tq-ref,.x-risu-cnui-krc-tq-ref){color:#3b4869!important;font-weight:800!important;background:#edf0f7!important;padding:0 4px;border-radius:3px;}
:is(.cnui-krc-best,.x-risu-cnui-krc-best){display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border-radius:4px;background:#e52822!important;color:#ffffff!important;font-size:10.5px!important;font-weight:800!important;}
/* Blind Zero-Lag Poll Card */
:is(.cnui-krc-poll,.x-risu-cnui-krc-poll){margin:12px 0;padding:12px 14px;border:1px solid var(--krc-border);border-radius:8px;background:#f8f9fb!important;}
:is(.cnui-krc-poll-head,.x-risu-cnui-krc-poll-head){display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:9px;}
:is(.cnui-krc-poll-title,.x-risu-cnui-krc-poll-title){font-size:13.5px!important;font-weight:800!important;color:#111827!important;}
:is(.cnui-krc-poll-meta,.x-risu-cnui-krc-poll-meta){margin-left:auto;font-size:11px!important;color:var(--krc-muted)!important;font-weight:600!important;}
:is(.cnui-krc-poll-list,.x-risu-cnui-krc-poll-list){display:flex;flex-direction:column;gap:7px;}
:is(.cnui-krc-poll-row,.x-risu-cnui-krc-poll-row){display:flex;justify-content:space-between;align-items:center;font-size:12.5px!important;margin-bottom:3px;}
:is(.cnui-krc-poll-pct,.x-risu-cnui-krc-poll-pct){color:#475569!important;font-weight:800!important;}
:is(.cnui-krc-poll-opt.is-top,.x-risu-cnui-krc-poll-opt.x-risu-is-top) :is(.cnui-krc-poll-pct,.x-risu-cnui-krc-poll-pct){color:#da3238!important;}
:is(.cnui-krc-poll-track,.x-risu-cnui-krc-poll-track){height:7px;width:100%;border-radius:999px;background:#e2e8f0!important;overflow:hidden;}
:is(.cnui-krc-poll-fill,.x-risu-cnui-krc-poll-fill){height:100%;border-radius:999px;background:#94a3b8!important;}
:is(.cnui-krc-poll-opt.is-top,.x-risu-cnui-krc-poll-opt.x-risu-is-top) :is(.cnui-krc-poll-fill,.x-risu-cnui-krc-poll-fill){background:#da3238!important;}
/* Post Detail View */
:is(.cnui-krc-article,.x-risu-cnui-krc-article){padding:14px 16px;border-bottom:1px solid var(--krc-border);}
:is(.cnui-krc-post-title-wrap,.x-risu-cnui-krc-post-title-wrap){display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;}
:is(.cnui-krc-post-title,.x-risu-cnui-krc-post-title){margin:0!important;font-size:16px!important;font-weight:800!important;color:#111827!important;line-height:1.4!important;}
:is(.cnui-krc-post-meta,.x-risu-cnui-krc-post-meta){display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid var(--krc-border);font-size:12px!important;color:var(--krc-muted)!important;}
:is(.cnui-krc-post-author,.x-risu-cnui-krc-post-author){display:inline-flex;align-items:center;gap:5px;font-weight:700!important;color:var(--krc-text)!important;}
:is(.cnui-krc-post-body,.x-risu-cnui-krc-post-body){font-size:14px!important;line-height:1.7!important;color:var(--krc-text)!important;margin-bottom:14px;}
:is(.cnui-krc-body-seg,.x-risu-cnui-krc-body-seg){margin-bottom:8px;}
:is(.cnui-krc-react,.x-risu-cnui-krc-react){display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding-top:10px;border-top:1px dashed var(--krc-border);font-size:12.5px!important;font-weight:700!important;color:var(--krc-muted)!important;}
:is(.cnui-krc-pann-vote,.x-risu-cnui-krc-pann-vote){display:flex;justify-content:center;gap:16px;padding:12px 0 4px;}
:is(.cnui-krc-vote-btn,.x-risu-cnui-krc-vote-btn){display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:68px;height:68px;border-radius:999px;border:2px solid var(--krc-border);background:#ffffff!important;line-height:1.2!important;}
:is(.cnui-krc-vote-btn,.x-risu-cnui-krc-vote-btn) b{font-size:11.5px!important;}
:is(.cnui-krc-vote-btn,.x-risu-cnui-krc-vote-btn) em{font-style:normal!important;font-size:13px!important;font-weight:800!important;}
:is(.cnui-krc-vote-btn.is-up,.x-risu-cnui-krc-vote-btn.x-risu-is-up){border-color:#e52822!important;color:#e52822!important;}
:is(.cnui-krc-vote-btn.is-down,.x-risu-cnui-krc-vote-btn.x-risu-is-down){border-color:#64748b!important;color:#475569!important;}
/* Comments */
:is(.cnui-krc-cmt-heading,.x-risu-cnui-krc-cmt-heading){padding:8px 16px;background:var(--krc-row-alt)!important;border-bottom:1px solid var(--krc-border);font-size:12.5px!important;font-weight:800!important;color:var(--krc-text)!important;}
:is(.cnui-krc-cmt-list,.x-risu-cnui-krc-cmt-list){display:block;}
:is(.cnui-krc-cmt,.x-risu-cnui-krc-cmt){padding:10px 16px;border-bottom:1px solid var(--krc-border);background:var(--krc-bg)!important;}
:is(.cnui-krc-cmt,.x-risu-cnui-krc-cmt):last-child{border-bottom:0;}
:is(.cnui-krc-cmt.is-reply,.x-risu-cnui-krc-cmt.x-risu-is-reply){padding-left:32px;background:var(--krc-row-alt)!important;}
:is(.cnui-krc-cmt.cnui-krc-cmt-best,.x-risu-cnui-krc-cmt.x-risu-cnui-krc-cmt-best){background:#fff5f5!important;}
:is(.cnui-krc-cmt-head,.x-risu-cnui-krc-cmt-head){display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-bottom:4px;font-size:12px!important;}
:is(.cnui-krc-cmt-stat,.x-risu-cnui-krc-cmt-stat){margin-left:auto;font-size:11px!important;color:var(--krc-muted)!important;font-weight:600!important;}
:is(.cnui-krc-cmt-mod,.x-risu-cnui-krc-cmt-mod){padding:1px 6px;border-radius:4px;background:#fee2e2!important;color:#b91c1c!important;font-size:10px!important;font-weight:700!important;}
:is(.cnui-krc-cmt-body,.x-risu-cnui-krc-cmt-body){font-size:13.5px!important;line-height:1.55!important;color:var(--krc-text)!important;}
:is(.cnui-krc-empty,.x-risu-cnui-krc-empty){padding:14px 16px;font-size:12.5px!important;color:var(--krc-muted)!important;text-align:center;}
/* Mobile App 2-Line Card View (.cnui-view-mobile, .cnui-krc-mobile-default, .cnui-phone-screen) */
:is(.cnui-krc.cnui-view-mobile,.x-risu-cnui-krc.x-risu-cnui-view-mobile) :is(.cnui-krc-thead,.x-risu-cnui-krc-thead),
:is(.cnui-krc.cnui-krc-mobile-default,.x-risu-cnui-krc.x-risu-cnui-krc-mobile-default) :is(.cnui-krc-thead,.x-risu-cnui-krc-thead),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-krc-thead,.x-risu-cnui-krc-thead){display:none!important;}
:is(.cnui-krc.cnui-view-mobile,.x-risu-cnui-krc.x-risu-cnui-view-mobile) :is(.cnui-krc-no,.x-risu-cnui-krc-no),
:is(.cnui-krc.cnui-krc-mobile-default,.x-risu-cnui-krc.x-risu-cnui-krc-mobile-default) :is(.cnui-krc-no,.x-risu-cnui-krc-no),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-krc-no,.x-risu-cnui-krc-no){display:none!important;}
:is(.cnui-krc.cnui-view-mobile,.x-risu-cnui-krc.x-risu-cnui-view-mobile) :is(.cnui-krc-row,.x-risu-cnui-krc-row),
:is(.cnui-krc.cnui-krc-mobile-default,.x-risu-cnui-krc.x-risu-cnui-krc-mobile-default) :is(.cnui-krc-row,.x-risu-cnui-krc-row),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-krc-row,.x-risu-cnui-krc-row){display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:4px!important;padding:10px 12px!important;}
:is(.cnui-krc.cnui-view-mobile,.x-risu-cnui-krc.x-risu-cnui-view-mobile) :is(.cnui-krc-meta,.x-risu-cnui-krc-meta),
:is(.cnui-krc.cnui-krc-mobile-default,.x-risu-cnui-krc.x-risu-cnui-krc-mobile-default) :is(.cnui-krc-meta,.x-risu-cnui-krc-meta),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-krc-meta,.x-risu-cnui-krc-meta){display:flex!important;align-items:center!important;flex-wrap:wrap!important;gap:4px 8px!important;font-size:11.5px!important;}
:is(.cnui-krc.cnui-view-mobile,.x-risu-cnui-krc.x-risu-cnui-view-mobile) :is(.cnui-krc-views,.x-risu-cnui-krc-views)::before,
:is(.cnui-krc.cnui-krc-mobile-default,.x-risu-cnui-krc.x-risu-cnui-krc-mobile-default) :is(.cnui-krc-views,.x-risu-cnui-krc-views)::before,
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-krc-views,.x-risu-cnui-krc-views)::before{content:'조회 ';}
:is(.cnui-krc.cnui-view-mobile,.x-risu-cnui-krc.x-risu-cnui-view-mobile) :is(.cnui-krc-likes,.x-risu-cnui-krc-likes)::before,
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-krc-likes,.x-risu-cnui-krc-likes)::before{content:'추천 ';}
:is(.cnui-krc.cnui-krc-everytime,.x-risu-cnui-krc.x-risu-cnui-krc-everytime) :is(.cnui-krc-likes,.x-risu-cnui-krc-likes)::before,
:is(.cnui-krc.cnui-krc-clien,.x-risu-cnui-krc.x-risu-cnui-krc-clien) :is(.cnui-krc-likes,.x-risu-cnui-krc-likes)::before{content:''!important;}
/* PC Override for mobile-default platforms (e.g. everytime with |PC or PC frame) */
:is(.cnui-krc.cnui-krc-mobile-default.cnui-view-pc,.x-risu-cnui-krc.x-risu-cnui-krc-mobile-default.x-risu-cnui-view-pc) :is(.cnui-krc-thead,.x-risu-cnui-krc-thead){display:grid!important;grid-template-columns:52px minmax(0,1fr) 86px 48px 46px 144px!important;}
:is(.cnui-krc.cnui-krc-mobile-default.cnui-view-pc,.x-risu-cnui-krc.x-risu-cnui-krc-mobile-default.x-risu-cnui-view-pc) :is(.cnui-krc-no,.x-risu-cnui-krc-no){display:block!important;}
:is(.cnui-krc.cnui-krc-mobile-default.cnui-view-pc,.x-risu-cnui-krc.x-risu-cnui-krc-mobile-default.x-risu-cnui-view-pc) :is(.cnui-krc-row,.x-risu-cnui-krc-row){display:grid!important;grid-template-columns:52px minmax(0,1fr) 86px 48px 46px 144px!important;padding:8px 12px!important;}
:is(.cnui-krc.cnui-krc-mobile-default.cnui-view-pc,.x-risu-cnui-krc.x-risu-cnui-krc-mobile-default.x-risu-cnui-view-pc) :is(.cnui-krc-meta,.x-risu-cnui-krc-meta){display:contents!important;}
:is(.cnui-krc.cnui-krc-mobile-default.cnui-view-pc,.x-risu-cnui-krc.x-risu-cnui-krc-mobile-default.x-risu-cnui-view-pc) :is(.cnui-krc-views,.x-risu-cnui-krc-views)::before{content:''!important;}
/* Responsive Mobile 2-Line Card for .cnui-view-auto on narrow screens */
@media(max-width:600px){
  :is(.cnui-krc.cnui-view-auto,.x-risu-cnui-krc.x-risu-cnui-view-auto) :is(.cnui-krc-thead,.x-risu-cnui-krc-thead),
  :is(.cnui-krc.cnui-view-auto,.x-risu-cnui-krc.x-risu-cnui-view-auto) :is(.cnui-krc-no,.x-risu-cnui-krc-no){display:none!important;}
  :is(.cnui-krc.cnui-view-auto,.x-risu-cnui-krc.x-risu-cnui-view-auto) :is(.cnui-krc-row,.x-risu-cnui-krc-row){display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:4px!important;padding:10px 12px!important;}
  :is(.cnui-krc.cnui-view-auto,.x-risu-cnui-krc.x-risu-cnui-view-auto) :is(.cnui-krc-meta,.x-risu-cnui-krc-meta){display:flex!important;align-items:center!important;flex-wrap:wrap!important;gap:4px 8px!important;font-size:11.5px!important;}
  :is(.cnui-krc.cnui-view-auto,.x-risu-cnui-krc.x-risu-cnui-view-auto) :is(.cnui-krc-views,.x-risu-cnui-krc-views)::before{content:'조회 ';}
  :is(.cnui-krc.cnui-view-auto,.x-risu-cnui-krc.x-risu-cnui-view-auto) :is(.cnui-krc-likes,.x-risu-cnui-krc-likes)::before{content:'추천 ';}
  :is(.cnui-krc-article,.x-risu-cnui-krc-article),:is(.cnui-krc-cmt,.x-risu-cnui-krc-cmt){padding:10px 12px;}
  :is(.cnui-krc-cmt.is-reply,.x-risu-cnui-krc-cmt.x-risu-is-reply){padding-left:22px;}
}
`;
