  // Phase 5 Stage 4 (v0.5.5): Work & Dev Collaboration CSS (Slack, Notion, GitHub — <= 12 KB, Full x-risu-)
  const WORK_CSS = `/* CNUI v0.5.5: Work & Dev (.cnui-wk: Slack, Notion, GitHub, Zero-Lag, Full x-risu-) */
:is(.cnui-wk,.x-risu-cnui-wk){--wk-accent:#4a154b;--wk-bg:#1a1d21;--wk-head-bg:#350d36;--wk-head-fg:#fff;--wk-border:#2e333b;--wk-text:#e2e8f0;--wk-muted:#94a3b8;--wk-soft:#222529;display:block;position:relative;width:100%;max-width:100%;box-sizing:border-box;margin:14px 0 18px;border:1px solid var(--wk-border);border-radius:10px;overflow:hidden;background:var(--wk-bg)!important;color:var(--wk-text)!important;font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.6!important;text-align:left!important;overflow-wrap:break-word;content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint}
:is(.cnui-wk,.x-risu-cnui-wk) *{box-sizing:border-box;font-family:inherit!important;text-shadow:none!important}
:is(.cnui-wk,.x-risu-cnui-wk):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)),
:is(.cnui-wk,.x-risu-cnui-wk):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)){contain:none!important;overflow:visible!important}
:is(.cnui-wk,.x-risu-cnui-wk) :is(.cnui-sp,.x-risu-cnui-sp){width:15px!important;height:15px!important}
/* Brand Tokens */
:is(.cnui-wk.cnui-wk-slack,.x-risu-cnui-wk.x-risu-cnui-wk-slack){--wk-accent:#4a154b;--wk-head-bg:#4a154b;--wk-head-fg:#fff;--wk-bg:#1a1d21;--wk-soft:#222529;--wk-border:#2f343c}
:is(.cnui-wk.cnui-wk-notion,.x-risu-cnui-wk.x-risu-cnui-wk-notion){--wk-accent:#37352f;--wk-head-bg:#fbfbfa;--wk-head-fg:#37352f;--wk-bg:#fff;--wk-soft:#f7f6f3;--wk-border:#e6e5e1;--wk-text:#2f2e2b;--wk-muted:#787774}
:is(.cnui-wk.cnui-wk-notion.cnui-wk-dark,.x-risu-cnui-wk.x-risu-cnui-wk-notion.x-risu-cnui-wk-dark){--wk-head-bg:#191919;--wk-head-fg:#e6e6e6;--wk-bg:#1f1f1f;--wk-soft:#2a2a2a;--wk-border:#333;--wk-text:#e6e6e6;--wk-muted:#9b9b9b}
:is(.cnui-wk.cnui-wk-github,.x-risu-cnui-wk.x-risu-cnui-wk-github){--wk-accent:#238636;--wk-head-bg:#161b22;--wk-head-fg:#f0f6fc;--wk-bg:#0d1117;--wk-soft:#161b22;--wk-border:#30363d;--wk-text:#e6edf3;--wk-muted:#8b949e}
:is(.cnui-wk.cnui-wk-light,.x-risu-cnui-wk.x-risu-cnui-wk-light){--wk-bg:#fff;--wk-soft:#f6f8fa;--wk-border:#d0d7de;--wk-text:#1f2328;--wk-muted:#656d76}
/* Header */
:is(.cnui-wk-head,.x-risu-cnui-wk-head){display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px;background:var(--wk-head-bg)!important;color:var(--wk-head-fg)!important;border-bottom:1px solid var(--wk-border)}
:is(.cnui-wk-brand,.x-risu-cnui-wk-brand){display:inline-flex;align-items:center;gap:6px}
:is(.cnui-wk-brand,.x-risu-cnui-wk-brand) strong{font-size:13.5px!important;font-weight:800!important;color:var(--wk-head-fg)!important}
:is(.cnui-wk-chan,.x-risu-cnui-wk-chan),:is(.cnui-wk-path,.x-risu-cnui-wk-path){font-size:12px!important;opacity:.85;font-weight:700!important}
:is(.cnui-wk-pill,.x-risu-cnui-wk-pill){margin-left:auto;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.14)!important;font-size:11px!important;font-weight:700!important}
:is(.cnui-wk-code,.x-risu-cnui-wk-code){margin:6px 0;padding:8px 10px;border:1px solid var(--wk-border);border-radius:6px;background:var(--wk-soft)!important;color:var(--wk-text)!important;font-family:ui-monospace,SFMono-Regular,Consolas,monospace!important;font-size:12px!important;white-space:pre-wrap;overflow-x:auto}
/* Slack */
:is(.cnui-wk-body,.x-risu-cnui-wk-body){padding:6px 0}
:is(.cnui-wk-msg,.x-risu-cnui-wk-msg){display:flex;gap:10px;padding:8px 14px;border-bottom:1px solid rgba(148,163,184,.12)}
:is(.cnui-wk-msg,.x-risu-cnui-wk-msg):last-child{border-bottom:0}
:is(.cnui-wk-av,.x-risu-cnui-wk-av){width:34px;height:34px;flex:0 0 34px;border-radius:6px;background:var(--wk-accent)!important;color:#fff!important;display:inline-flex;align-items:center;justify-content:center;font-size:14px!important;font-weight:800!important}
:is(.cnui-wk-av.is-sm,.x-risu-cnui-wk-av.x-risu-is-sm){width:24px;height:24px;flex:0 0 24px;font-size:11px!important;border-radius:5px}
:is(.cnui-wk-mcol,.x-risu-cnui-wk-mcol){flex:1;min-width:0}
:is(.cnui-wk-mhead,.x-risu-cnui-wk-mhead){display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:2px;font-size:12.5px!important}
:is(.cnui-wk-mhead,.x-risu-cnui-wk-mhead) b{font-weight:800!important;color:var(--wk-text)!important}
:is(.cnui-wk-mhead,.x-risu-cnui-wk-mhead) span{font-size:11px!important;color:var(--wk-muted)!important}
:is(.cnui-wk-text,.x-risu-cnui-wk-text){margin-bottom:4px;line-height:1.55!important}
:is(.cnui-wk-reacts,.x-risu-cnui-wk-reacts){display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}
:is(.cnui-wk-react,.x-risu-cnui-wk-react){padding:1px 7px;border-radius:999px;background:var(--wk-soft)!important;border:1px solid var(--wk-border);font-size:11.5px!important;font-weight:700!important}
:is(.cnui-wk-thread,.x-risu-cnui-wk-thread){margin-top:6px;border-left:2px solid #36c5f0;padding-left:10px}
:is(.cnui-wk-thread-sum,.x-risu-cnui-wk-thread-sum),:is(.cnui-wk-toggle-sum,.x-risu-cnui-wk-toggle-sum){cursor:pointer;list-style:none;font-size:12px!important;font-weight:800!important;color:#36c5f0!important;user-select:none}
:is(.cnui-wk-thread-sum,.x-risu-cnui-wk-thread-sum)::-webkit-details-marker,:is(.cnui-wk-toggle-sum,.x-risu-cnui-wk-toggle-sum)::-webkit-details-marker{display:none}
:is(.cnui-wk-thread-list,.x-risu-cnui-wk-thread-list){display:flex;flex-direction:column;gap:6px;margin-top:6px}
:is(.cnui-wk-tmsg,.x-risu-cnui-wk-tmsg){display:flex;gap:8px}
/* Notion */
:is(.cnui-wk-page,.x-risu-cnui-wk-page){padding:15px 18px}
:is(.cnui-wk-nt-title,.x-risu-cnui-wk-nt-title){margin:0 0 10px!important;font-size:19px!important;font-weight:800!important;color:var(--wk-text)!important;display:flex;align-items:center;gap:8px;line-height:1.35!important}
:is(.cnui-wk-props,.x-risu-cnui-wk-props){display:flex;flex-direction:column;gap:5px;padding:9px 11px;margin-bottom:12px;border:1px solid var(--wk-border);border-radius:6px;background:var(--wk-soft)!important;font-size:12px!important}
:is(.cnui-wk-prop,.x-risu-cnui-wk-prop){display:grid;grid-template-columns:76px minmax(0,1fr);align-items:center;gap:8px}
:is(.cnui-wk-pk,.x-risu-cnui-wk-pk){color:var(--wk-muted)!important;font-weight:700!important}
:is(.cnui-wk-status,.x-risu-cnui-wk-status){display:inline-block;padding:1px 7px;border-radius:4px;background:#dbeafe!important;color:#1d4ed8!important;font-size:11px!important;font-weight:800!important}
:is(.cnui-wk-callout,.x-risu-cnui-wk-callout){margin:8px 0;padding:10px 12px;border-radius:6px;background:var(--wk-soft)!important;border-left:3px solid var(--wk-accent);font-size:13px!important}
:is(.cnui-wk-chk,.x-risu-cnui-wk-chk){display:flex;align-items:flex-start;gap:7px;margin:4px 0;cursor:pointer;font-size:13px!important}
:is(.cnui-wk-chk.is-done,.x-risu-cnui-wk-chk.x-risu-is-done) span{text-decoration:line-through;color:var(--wk-muted)!important}
:is(.cnui-wk-toggle,.x-risu-cnui-wk-toggle){margin:6px 0;padding:7px 10px;border:1px solid var(--wk-border);border-radius:6px;background:var(--wk-soft)!important}
:is(.cnui-wk-toggle-sum,.x-risu-cnui-wk-toggle-sum){color:var(--wk-text)!important}
:is(.cnui-wk-toggle-body,.x-risu-cnui-wk-toggle-body){margin-top:6px;padding-top:6px;border-top:1px dashed var(--wk-border);font-size:12.5px!important}
:is(.cnui-wk-h1,.x-risu-cnui-wk-h1){margin:12px 0 5px!important;font-size:16px!important;font-weight:800!important;color:var(--wk-text)!important}
:is(.cnui-wk-h2,.x-risu-cnui-wk-h2){margin:10px 0 4px!important;font-size:14.5px!important;font-weight:800!important;color:var(--wk-text)!important}
:is(.cnui-wk-li,.x-risu-cnui-wk-li){padding-left:6px;margin:2px 0;font-size:13px!important}
:is(.cnui-wk-tbl-wrap,.x-risu-cnui-wk-tbl-wrap){overflow-x:auto;margin:8px 0}
:is(.cnui-wk-table,.x-risu-cnui-wk-table){width:100%;border-collapse:collapse;font-size:12px!important}
:is(.cnui-wk-table,.x-risu-cnui-wk-table) th,:is(.cnui-wk-table,.x-risu-cnui-wk-table) td{padding:6px 8px;border:1px solid var(--wk-border);color:var(--wk-text)!important;text-align:left}
:is(.cnui-wk-table,.x-risu-cnui-wk-table) th{background:var(--wk-soft)!important;font-weight:800!important}
/* GitHub */
:is(.cnui-wk-state,.x-risu-cnui-wk-state){margin-left:auto;padding:2px 9px;border-radius:999px;font-size:11px!important;font-weight:800!important;color:#fff!important}
:is(.cnui-wk-state.is-open,.x-risu-cnui-wk-state.x-risu-is-open){background:#238636!important}
:is(.cnui-wk-state.is-merged,.x-risu-cnui-wk-state.x-risu-is-merged){background:#8957e5!important}
:is(.cnui-wk-state.is-closed,.x-risu-cnui-wk-state.x-risu-is-closed){background:#da3633!important}
:is(.cnui-wk-gh-top,.x-risu-cnui-wk-gh-top){padding:12px 14px;border-bottom:1px solid var(--wk-border)}
:is(.cnui-wk-gh-title,.x-risu-cnui-wk-gh-title){margin:0 0 4px!important;font-size:16px!important;font-weight:800!important;color:var(--wk-text)!important;line-height:1.35!important}
:is(.cnui-wk-gh-meta,.x-risu-cnui-wk-gh-meta){font-size:11.5px!important;color:var(--wk-muted)!important;margin-bottom:7px}
:is(.cnui-wk-labels,.x-risu-cnui-wk-labels){display:flex;flex-wrap:wrap;gap:5px;margin-bottom:7px}
:is(.cnui-wk-lbl,.x-risu-cnui-wk-lbl){padding:1px 8px;border-radius:999px;background:rgba(56,139,253,.16)!important;border:1px solid rgba(56,139,253,.4);color:#58a6ff!important;font-size:11px!important;font-weight:700!important}
:is(.cnui-wk-diff,.x-risu-cnui-wk-diff){display:inline-flex;align-items:center;gap:8px;padding:3px 9px;border-radius:6px;background:var(--wk-soft)!important;border:1px solid var(--wk-border);font-family:ui-monospace,Consolas,monospace!important;font-size:11.5px!important;font-weight:800!important}
:is(.cnui-wk-add,.x-risu-cnui-wk-add){color:#3fb950!important}
:is(.cnui-wk-del,.x-risu-cnui-wk-del){color:#f85149!important}
:is(.cnui-wk-files,.x-risu-cnui-wk-files){color:var(--wk-muted)!important;font-weight:600!important}
:is(.cnui-wk-gh-desc,.x-risu-cnui-wk-gh-desc){padding:11px 14px;border-bottom:1px solid var(--wk-border)}
:is(.cnui-wk-gh-cmt,.x-risu-cnui-wk-gh-cmt){padding:10px 14px;border-bottom:1px solid var(--wk-border)}
:is(.cnui-wk-gh-cmt,.x-risu-cnui-wk-gh-cmt):last-child{border-bottom:0}
:is(.cnui-wk-gh-cmt.is-reply,.x-risu-cnui-wk-gh-cmt.x-risu-is-reply){padding-left:28px;background:var(--wk-soft)!important}
:is(.cnui-wk-verdict,.x-risu-cnui-wk-verdict){padding:1px 7px;border-radius:999px;background:var(--wk-soft)!important;border:1px solid var(--wk-border);font-size:10.5px!important;font-weight:800!important}
:is(.cnui-wk-verdict.is-ok,.x-risu-cnui-wk-verdict.x-risu-is-ok){background:rgba(35,134,54,.2)!important;border-color:#238636;color:#3fb950!important}
:is(.cnui-wk-verdict.is-req,.x-risu-cnui-wk-verdict.x-risu-is-req){background:rgba(218,54,51,.2)!important;border-color:#da3633;color:#f85149!important}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-wk,.x-risu-cnui-wk){margin:0!important;border-radius:0!important;border-left:0!important;border-right:0!important}
@media(max-width:600px){:is(.cnui-wk-page,.x-risu-cnui-wk-page){padding:11px 12px}:is(.cnui-wk-msg,.x-risu-cnui-wk-msg),:is(.cnui-wk-gh-top,.x-risu-cnui-wk-gh-top),:is(.cnui-wk-gh-cmt,.x-risu-cnui-wk-gh-cmt){padding:9px 11px}}
`;
