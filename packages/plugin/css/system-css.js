  // Phase 5 Stage 4 (v0.5.5): PC OS System Window CSS (Windows/macOS Popup + Terminal/Console)
  // Lightweight .cnui-sys archetype + full x-risu- compound selectors (< 9 KB).
  const SYSTEM_CSS = `/* CNUI v0.5.5 OS System Windows UI */
:is(.cnui-sys,.x-risu-cnui-sys){--sys-bg:#1c1f26;--sys-bar:#252a34;--sys-border:#363d4d;--sys-fg:#eef2f7;--sys-muted:#94a3b8;--sys-accent:#2563eb;display:block;width:100%;max-width:520px;margin:14px auto 18px;border-radius:12px;overflow:hidden;border:1px solid var(--sys-border);background:var(--sys-bg);color:var(--sys-fg)!important;font-family:'Pretendard','Noto Sans KR','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.5!important;text-align:left;box-sizing:border-box;overflow-wrap:break-word;box-shadow:0 4px 10px rgba(0,0,0,.28);content-visibility:auto;contain-intrinsic-size:auto 200px;contain:layout style paint;}
:is(.cnui-sys,.x-risu-cnui-sys) *{box-sizing:border-box;text-shadow:none!important;}
:is(.cnui-sys.cnui-sys-theme-light,.x-risu-cnui-sys.x-risu-cnui-sys-theme-light){--sys-bg:#ffffff;--sys-bar:#f3f5f8;--sys-border:#d5dbe5;--sys-fg:#141821;--sys-muted:#5c667a;}
:is(.cnui-sys.cnui-sys-term,.x-risu-cnui-sys.x-risu-cnui-sys-term){max-width:680px;--sys-bg:#0c0d10;--sys-bar:#181a20;--sys-border:#2d313d;--sys-fg:#e2e8f0;}
:is(.cnui-sys.cnui-sys-term.is-ps,.x-risu-cnui-sys.x-risu-cnui-sys-term.x-risu-is-ps){--sys-bg:#012456;--sys-bar:#0b1f44;--sys-border:#1e3a6e;}
/* Titlebars */
:is(.cnui-sys-bar,.x-risu-cnui-sys-bar){display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;background:var(--sys-bar);border-bottom:1px solid var(--sys-border);font-size:12.5px!important;}
:is(.cnui-sys-bar,.x-risu-cnui-sys-bar) strong{font-weight:800!important;color:var(--sys-fg)!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
:is(.cnui-sys-winctrls,.x-risu-cnui-sys-winctrls){display:inline-flex;align-items:center;gap:10px;font-style:normal;font-size:12px!important;color:var(--sys-muted)!important;flex-shrink:0;}
:is(.cnui-sys-winctrls,.x-risu-cnui-sys-winctrls) i{font-style:normal;}
:is(.cnui-sys-winctrls,.x-risu-cnui-sys-winctrls) :is(i.is-x,i.x-risu-is-x){color:#f87171!important;font-weight:700!important;}
:is(.cnui-sys-macdots,.x-risu-cnui-sys-macdots){display:inline-flex;align-items:center;gap:6px;flex-shrink:0;}
:is(.cnui-sys-macdots,.x-risu-cnui-sys-macdots) i{width:11px;height:11px;border-radius:50%;display:inline-block;}
:is(.cnui-sys-macdots,.x-risu-cnui-sys-macdots) :is(i.is-r,i.x-risu-is-r){background:#ff5f56;}
:is(.cnui-sys-macdots,.x-risu-cnui-sys-macdots) :is(i.is-y,i.x-risu-is-y){background:#ffbd2e;}
:is(.cnui-sys-macdots,.x-risu-cnui-sys-macdots) :is(i.is-g,i.x-risu-is-g){background:#27c93f;}
:is(.cnui-sys-macsp,.x-risu-cnui-sys-macsp){width:45px;flex-shrink:0;}
/* Popup Dialog */
:is(.cnui-sys-pop-body,.x-risu-cnui-sys-pop-body){display:flex;align-items:flex-start;gap:13px;padding:16px 16px 14px;}
:is(.cnui-sys-sev-ic,.x-risu-cnui-sys-sev-ic){width:34px;height:34px;flex:0 0 34px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;background:rgba(59,130,246,.16);}
:is(.cnui-sys-popup.is-warn,.x-risu-cnui-sys-popup.x-risu-is-warn) :is(.cnui-sys-sev-ic,.x-risu-cnui-sys-sev-ic){background:rgba(245,158,11,.18);}
:is(.cnui-sys-popup.is-err,.x-risu-cnui-sys-popup.x-risu-is-err) :is(.cnui-sys-sev-ic,.x-risu-cnui-sys-sev-ic){background:rgba(239,68,68,.18);}
:is(.cnui-sys-popup.is-sec,.x-risu-cnui-sys-popup.x-risu-is-sec) :is(.cnui-sys-sev-ic,.x-risu-cnui-sys-sev-ic){background:rgba(16,185,129,.18);}
:is(.cnui-sys-ic-info,.x-risu-cnui-sys-ic-info){font-size:17px!important;font-weight:900!important;color:#60a5fa!important;}
:is(.cnui-sys-pop-main,.x-risu-cnui-sys-pop-main){flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;}
:is(.cnui-sys-p,.x-risu-cnui-sys-p){margin:0!important;}
:is(.cnui-sys-codes,.x-risu-cnui-sys-codes){display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;}
:is(.cnui-sys-code,.x-risu-cnui-sys-code){padding:2px 8px;border-radius:5px;background:rgba(148,163,184,.16);font-family:ui-monospace,'Cascadia Code',Consolas,monospace!important;font-size:11.5px!important;color:#fca5a5!important;}
:is(.cnui-sys-pop-foot,.x-risu-cnui-sys-pop-foot){display:flex;justify-content:flex-end;gap:8px;padding:10px 14px;background:var(--sys-bar);border-top:1px solid var(--sys-border);}
:is(.cnui-sys-btn,.x-risu-cnui-sys-btn){padding:6px 16px;border-radius:7px;border:1px solid var(--sys-border);background:var(--sys-bg);color:var(--sys-fg)!important;font-size:12.5px!important;font-weight:700!important;}
:is(.cnui-sys-btn.is-primary,.x-risu-cnui-sys-btn.x-risu-is-primary){background:var(--sys-accent);border-color:var(--sys-accent);color:#fff!important;}
:is(.cnui-sys-popup.is-err,.x-risu-cnui-sys-popup.x-risu-is-err) :is(.cnui-sys-btn.is-primary,.x-risu-cnui-sys-btn.x-risu-is-primary){background:#dc2626;border-color:#dc2626;}
/* Terminal */
:is(.cnui-sys-tbrand,.x-risu-cnui-sys-tbrand){display:inline-flex;align-items:center;gap:6px;flex-shrink:0;}
:is(.cnui-sys-tpath,.x-risu-cnui-sys-tpath){flex:1;min-width:0;font-family:ui-monospace,'Cascadia Code',Consolas,monospace!important;font-size:11.5px!important;color:var(--sys-muted)!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
:is(.cnui-sys-tbody,.x-risu-cnui-sys-tbody){padding:11px 13px;font-family:ui-monospace,'Cascadia Code',Consolas,'Courier New',monospace!important;font-size:12.5px!important;line-height:1.55!important;display:flex;flex-direction:column;gap:2px;}
:is(.cnui-sys-tline,.x-risu-cnui-sys-tline){white-space:pre-wrap;overflow-wrap:break-word;color:#d8dee9!important;}
:is(.cnui-sys-tline.is-cmd,.x-risu-cnui-sys-tline.x-risu-is-cmd){color:#ffffff!important;font-weight:700!important;}
:is(.cnui-sys-prompt,.x-risu-cnui-sys-prompt){color:#4ade80!important;font-weight:800!important;}
:is(.cnui-sys-term.is-ps,.x-risu-cnui-sys-term.x-risu-is-ps) :is(.cnui-sys-prompt,.x-risu-cnui-sys-prompt){color:#fde047!important;}
:is(.cnui-sys-tline.is-err,.x-risu-cnui-sys-tline.x-risu-is-err){color:#f87171!important;}
:is(.cnui-sys-tline.is-warn,.x-risu-cnui-sys-tline.x-risu-is-warn){color:#fbbf24!important;}
:is(.cnui-sys-tline.is-ok,.x-risu-cnui-sys-tline.x-risu-is-ok){color:#4ade80!important;}
:is(.cnui-sys-tline.is-info,.x-risu-cnui-sys-tline.x-risu-is-info){color:#38bdf8!important;}
:is(.cnui-sys-tgap,.x-risu-cnui-sys-tgap){height:6px;}
:is(.cnui-sys-fold,.x-risu-cnui-sys-fold){margin:4px 0;border:1px solid rgba(148,163,184,.22);border-radius:6px;background:rgba(255,255,255,.03);overflow:hidden;}
:is(.cnui-sys-fold-btn,.x-risu-cnui-sys-fold-btn){cursor:pointer;list-style:none;padding:5px 9px;font-size:11.5px!important;font-weight:700!important;color:#93c5fd!important;user-select:none;}
:is(.cnui-sys-fold-btn,.x-risu-cnui-sys-fold-btn)::-webkit-details-marker{display:none;}
:is(.cnui-sys-fold-body,.x-risu-cnui-sys-fold-body){padding:6px 9px;border-top:1px solid rgba(148,163,184,.16);display:flex;flex-direction:column;gap:2px;}
:is(.cnui-sys,.x-risu-cnui-sys) img{max-width:100%!important;height:auto;border-radius:8px;display:block;margin:4px 0;}
@media(max-width:600px){:is(.cnui-sys,.x-risu-cnui-sys){max-width:100%;border-radius:10px;}}
`;
