  // Phase 5 Stage 2 (v0.4.5): Mail Client CSS (Naver Mail / Gmail / Corporate Mail)
  // Lightweight shared .cnui-mail archetype + brand CSS custom properties + Mobile/PC Dual View + full x-risu- pairs.
  const MAIL_CSS = `/* CNUI v0.4.5 Mail Client UI */
:is(.cnui-mail,.x-risu-cnui-mail){--mail-bg:#161920;--mail-surface:#1d222c;--mail-border:#2c3342;--mail-fg:#eef2f7;--mail-muted:#94a3b8;--mail-accent:#0078d4;--mail-chip-bg:rgba(255,255,255,.08);display:block;width:100%;max-width:680px;margin:14px auto 18px;border-radius:14px;overflow:hidden;border:1px solid var(--mail-border);background:var(--mail-bg);color:var(--mail-fg)!important;font-family:'Pretendard','Noto Sans KR','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.58!important;text-align:left;box-sizing:border-box;overflow-wrap:break-word;box-shadow:0 3px 10px rgba(0,0,0,.2);content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint;}
:is(.cnui-mail,.x-risu-cnui-mail) *{box-sizing:border-box;text-shadow:none!important;}
:is(.cnui-mail.cnui-mail-theme-light,.x-risu-cnui-mail.x-risu-cnui-mail-theme-light){--mail-bg:#ffffff;--mail-surface:#f7f9fc;--mail-border:#dfe4ec;--mail-fg:#141821;--mail-muted:#5c667a;--mail-chip-bg:rgba(15,23,42,.06);}
:is(.cnui-mail-navermail,.x-risu-cnui-mail-navermail){--mail-accent:#03c75a;}
:is(.cnui-mail-gmail,.x-risu-cnui-mail-gmail){--mail-accent:#ea4335;}
:is(.cnui-mail-corpmail,.x-risu-cnui-mail-corpmail){--mail-accent:#0078d4;}
:is(.cnui-mail.cnui-view-mobile,.x-risu-cnui-mail.x-risu-cnui-view-mobile){max-width:440px;}
:is(.cnui-mail.cnui-view-pc,.x-risu-cnui-mail.x-risu-cnui-view-pc){max-width:720px;}
/* Toolbar Header */
:is(.cnui-mail-head,.x-risu-cnui-mail-head){display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:var(--mail-surface);border-bottom:1px solid var(--mail-border);border-top:3px solid var(--mail-accent);}
:is(.cnui-mail-brand,.x-risu-cnui-mail-brand){display:inline-flex;align-items:center;gap:7px;font-size:13.5px!important;font-weight:800!important;color:var(--mail-fg)!important;}
:is(.cnui-mail-tools,.x-risu-cnui-mail-tools){display:flex;align-items:center;gap:6px;font-size:11.5px!important;color:var(--mail-muted)!important;}
:is(.cnui-mail-tools,.x-risu-cnui-mail-tools) span{padding:3px 8px;border-radius:6px;background:var(--mail-chip-bg);font-weight:600!important;}
/* Subject & Badges */
:is(.cnui-mail-subj-wrap,.x-risu-cnui-mail-subj-wrap){padding:12px 14px 8px;}
:is(.cnui-mail-badges,.x-risu-cnui-mail-badges){display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:6px;}
:is(.cnui-mail-pill,.x-risu-cnui-mail-pill),:is(.cnui-mail-label,.x-risu-cnui-mail-label),:is(.cnui-mail-grade,.x-risu-cnui-mail-grade){display:inline-flex;align-items:center;padding:2px 8px;border-radius:6px;font-size:11px!important;font-weight:800!important;background:var(--mail-chip-bg);color:var(--mail-fg)!important;}
:is(.cnui-mail-navermail,.x-risu-cnui-mail-navermail) :is(.cnui-mail-pill,.x-risu-cnui-mail-pill){background:rgba(3,199,90,.16);color:#4ade80!important;}
:is(.cnui-mail-label.is-red,.x-risu-cnui-mail-label.x-risu-is-red){background:rgba(234,67,53,.18);color:#f87171!important;}
:is(.cnui-mail-label.is-blue,.x-risu-cnui-mail-label.x-risu-is-blue){background:rgba(59,130,246,.18);color:#60a5fa!important;}
:is(.cnui-mail-label.is-green,.x-risu-cnui-mail-label.x-risu-is-green){background:rgba(34,197,94,.18);color:#4ade80!important;}
:is(.cnui-mail-grade.is-secret,.x-risu-cnui-mail-grade.x-risu-is-secret){background:rgba(239,68,68,.2);color:#f87171!important;border:1px solid rgba(239,68,68,.35);}
:is(.cnui-mail-grade.is-urgent,.x-risu-cnui-mail-grade.x-risu-is-urgent){background:rgba(245,158,11,.2);color:#fbbf24!important;}
:is(.cnui-mail-grade.is-internal,.x-risu-cnui-mail-grade.x-risu-is-internal){background:rgba(0,120,212,.2);color:#60a5fa!important;}
:is(.cnui-mail-star,.x-risu-cnui-mail-star){color:#f59e0b!important;font-size:14px!important;line-height:1;}
:is(.cnui-mail-subj,.x-risu-cnui-mail-subj){margin:0!important;padding:0!important;font-size:16px!important;font-weight:800!important;line-height:1.35!important;color:var(--mail-fg)!important;}
/* Collapsible Recipients & Meta Grid */
:is(.cnui-mail-rcpt,.x-risu-cnui-mail-rcpt){margin:0 14px 10px;border:1px solid var(--mail-border);border-radius:10px;background:var(--mail-surface);overflow:hidden;}
:is(.cnui-mail-rcpt-sum,.x-risu-cnui-mail-rcpt-sum){display:flex;align-items:center;gap:9px;padding:8px 11px;cursor:pointer;list-style:none;user-select:none;}
:is(.cnui-mail-rcpt-sum,.x-risu-cnui-mail-rcpt-sum)::-webkit-details-marker{display:none;}
:is(.cnui-mail-av,.x-risu-cnui-mail-av){width:30px;height:30px;flex:0 0 30px;border-radius:50%;background:var(--mail-accent);color:#fff!important;font-size:13px!important;font-weight:800!important;display:inline-flex;align-items:center;justify-content:center;}
:is(.cnui-mail-from-line,.x-risu-cnui-mail-from-line){flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px;}
:is(.cnui-mail-from-line,.x-risu-cnui-mail-from-line) strong{font-size:13px!important;font-weight:800!important;color:var(--mail-fg)!important;}
:is(.cnui-mail-from-line,.x-risu-cnui-mail-from-line) small{font-size:11px!important;color:var(--mail-muted)!important;}
:is(.cnui-mail-rcpt-caret,.x-risu-cnui-mail-rcpt-caret){font-size:11px!important;color:var(--mail-muted)!important;flex-shrink:0;}
:is(.cnui-mail-mgrid,.x-risu-cnui-mail-mgrid){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px;padding:8px 11px 9px;border-top:1px solid var(--mail-border);font-size:12px!important;}
:is(.cnui-mail-mrow,.x-risu-cnui-mail-mrow){display:flex;gap:6px;min-width:0;}
:is(.cnui-mail-mrow,.x-risu-cnui-mail-mrow) span{color:var(--mail-muted)!important;flex-shrink:0;min-width:46px;}
:is(.cnui-mail-mrow,.x-risu-cnui-mail-mrow) b{font-weight:600!important;color:var(--mail-fg)!important;min-width:0;overflow-wrap:break-word;}
/* Body, Signature & Attachments */
:is(.cnui-mail-body,.x-risu-cnui-mail-body){padding:4px 14px 14px;display:flex;flex-direction:column;gap:5px;font-size:13.5px!important;line-height:1.62!important;}
:is(.cnui-mail-p,.x-risu-cnui-mail-p){margin:0!important;}
:is(.cnui-mail-gap,.x-risu-cnui-mail-gap){height:7px;}
:is(.cnui-mail,.x-risu-cnui-mail) img{max-width:100%!important;height:auto;border-radius:8px;display:block;margin:4px 0;}
:is(.cnui-mail-sig,.x-risu-cnui-mail-sig){margin-top:10px;padding-top:9px;border-top:1px dashed var(--mail-border);font-size:12px!important;color:var(--mail-muted)!important;line-height:1.5!important;}
:is(.cnui-mail-atts,.x-risu-cnui-mail-atts){padding:10px 14px 12px;border-top:1px solid var(--mail-border);background:var(--mail-surface);}
:is(.cnui-mail-att-head,.x-risu-cnui-mail-att-head){font-size:11.5px!important;font-weight:800!important;color:var(--mail-muted)!important;margin-bottom:6px;}
:is(.cnui-mail-att-list,.x-risu-cnui-mail-att-list){display:flex;flex-wrap:wrap;gap:6px;}
:is(.cnui-mail-att,.x-risu-cnui-mail-att){display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:8px;border:1px solid var(--mail-border);background:var(--mail-bg);font-size:12px!important;font-weight:600!important;}
/* Zero-Lag Quoted Thread */
:is(.cnui-mail-thread,.x-risu-cnui-mail-thread){border-top:1px solid var(--mail-border);padding:9px 14px 11px;background:var(--mail-surface);}
:is(.cnui-mail-thread-btn,.x-risu-cnui-mail-thread-btn){cursor:pointer;list-style:none;font-size:12px!important;font-weight:700!important;color:var(--mail-muted)!important;user-select:none;}
:is(.cnui-mail-thread-btn,.x-risu-cnui-mail-thread-btn)::-webkit-details-marker{display:none;}
:is(.cnui-mail-thread-list,.x-risu-cnui-mail-thread-list){display:flex;flex-direction:column;gap:8px;margin-top:8px;}
:is(.cnui-mail-titem,.x-risu-cnui-mail-titem){padding:8px 10px;border-left:2px solid var(--mail-accent);border-radius:0 8px 8px 0;background:var(--mail-bg);}
:is(.cnui-mail-thead,.x-risu-cnui-mail-thead){display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;font-size:11.5px!important;}
:is(.cnui-mail-thead,.x-risu-cnui-mail-thead) small{color:var(--mail-muted)!important;}
:is(.cnui-mail-tbody,.x-risu-cnui-mail-tbody){font-size:12.5px!important;opacity:.9;display:flex;flex-direction:column;gap:4px;}
/* Mobile Dual-View */
:is(.cnui-mail.cnui-view-mobile,.x-risu-cnui-mail.x-risu-cnui-view-mobile) :is(.cnui-mail-tools,.x-risu-cnui-mail-tools){display:none;}
:is(.cnui-mail.cnui-view-mobile,.x-risu-cnui-mail.x-risu-cnui-view-mobile) :is(.cnui-mail-mgrid,.x-risu-cnui-mail-mgrid){grid-template-columns:1fr;}
@media(max-width:600px){:is(.cnui-mail,.x-risu-cnui-mail){max-width:100%;border-radius:12px;font-size:13px!important;}:is(.cnui-mail-tools,.x-risu-cnui-mail-tools){display:none;}:is(.cnui-mail-mgrid,.x-risu-cnui-mail-mgrid){grid-template-columns:1fr;}}
`;
