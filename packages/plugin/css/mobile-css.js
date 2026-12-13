  // Phase 4 (v0.3.0): Mobile Daily Display CSS (Lockscreen/Push, Phone/CallLog, Finance, Memo/Calendar/Map/Delivery)
  // Pure PNG icons, lightweight CSS, full RisuAI x-risu- composite selectors, responsive 360px+ safe.
  const MOBILE_CSS = `/* CNUI v0.3.0 Mobile Daily UI */
:is(.cnui-mob,.x-risu-cnui-mob){display:block;width:100%;max-width:420px;margin:12px auto 16px;border-radius:16px;overflow:hidden;border:1px solid #2b3444;background:#121722;color:#eef2f7!important;font-family:'Pretendard','Noto Sans KR','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.48!important;text-align:left;box-sizing:border-box;overflow-wrap:break-word;content-visibility:auto;contain-intrinsic-size:auto 220px;contain:layout style paint;}
:is(.cnui-mob,.x-risu-cnui-mob) *{box-sizing:border-box;text-shadow:none!important;}
:is(.cnui-mob.cnui-mob-theme-light,.x-risu-cnui-mob.x-risu-cnui-mob-theme-light){background:#f8fafc!important;color:#0f172a!important;border-color:#cbd5e1!important;}
:is(.cnui-mob-card-head,.x-risu-cnui-mob-card-head){display:flex;align-items:center;gap:8px;padding:11px 14px;background:#192130;border-bottom:1px solid rgba(255,255,255,.08);}
:is(.cnui-mob.cnui-mob-theme-light,.x-risu-cnui-mob.x-risu-cnui-mob-theme-light) :is(.cnui-mob-card-head,.x-risu-cnui-mob-card-head){background:#eef2f7;border-bottom-color:#dbe3ee;}
:is(.cnui-mob-card-head,.x-risu-cnui-mob-card-head) strong{font-size:14px!important;font-weight:800!important;color:inherit!important;flex:1;min-width:0;}
:is(.cnui-mob-card-head,.x-risu-cnui-mob-card-head) small{font-size:11.5px!important;color:#94a3b8!important;flex-shrink:0;}
/* Lockscreen & Push */
:is(.cnui-mob.cnui-mob-lock,.x-risu-cnui-mob.x-risu-cnui-mob-lock){background:linear-gradient(165deg,#10192b,#1b2840 55%,#131a29);}
:is(.cnui-mob.cnui-mob-lock.cnui-mob-theme-light,.x-risu-cnui-mob.x-risu-cnui-mob-lock.x-risu-cnui-mob-theme-light){background:linear-gradient(165deg,#dbeafe,#eff6ff 55%,#e2e8f0)!important;}
:is(.cnui-mob-lock-bar,.x-risu-cnui-mob-lock-bar){display:flex;justify-content:space-between;align-items:center;padding:8px 14px 2px;font-size:11px!important;font-weight:700!important;color:#cbd5e1!important;}
:is(.cnui-mob.cnui-mob-theme-light,.x-risu-cnui-mob.x-risu-cnui-mob-theme-light) :is(.cnui-mob-lock-bar,.x-risu-cnui-mob-lock-bar){color:#334155!important;}
:is(.cnui-mob-lock-bat,.x-risu-cnui-mob-lock-bat){display:inline-flex;align-items:center;gap:4px;}
:is(.cnui-mob-lock-hero,.x-risu-cnui-mob-lock-hero){display:flex;flex-direction:column;align-items:center;padding:12px 16px 14px;gap:2px;}
:is(.cnui-mob-lock-date,.x-risu-cnui-mob-lock-date){font-size:12.5px!important;font-weight:600!important;opacity:.85;}
:is(.cnui-mob-lock-clock,.x-risu-cnui-mob-lock-clock){font-size:40px!important;font-weight:800!important;letter-spacing:-1px;line-height:1.05!important;}
:is(.cnui-mob-notif-list,.x-risu-cnui-mob-notif-list){display:flex;flex-direction:column;gap:8px;padding:0 12px 14px;}
:is(.cnui-mob-notif,.x-risu-cnui-mob-notif){background:rgba(15,23,42,.82);border:1px solid rgba(255,255,255,.12);border-radius:13px;padding:10px 12px;}
:is(.cnui-mob.cnui-mob-theme-light,.x-risu-cnui-mob.x-risu-cnui-mob-theme-light) :is(.cnui-mob-notif,.x-risu-cnui-mob-notif){background:rgba(255,255,255,.94);border-color:#cbd5e1;}
:is(.cnui-mob-notif-row,.x-risu-cnui-mob-notif-row){display:flex;align-items:flex-start;gap:10px;}
:is(.cnui-mob-app-ic,.x-risu-cnui-mob-app-ic){width:30px;height:30px;flex:0 0 30px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;color:#fff!important;font-weight:800!important;font-size:13px!important;}
:is(.cnui-mob-notif-main,.x-risu-cnui-mob-notif-main){flex:1;min-width:0;}
:is(.cnui-mob-notif-top,.x-risu-cnui-mob-notif-top){display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px!important;}
:is(.cnui-mob-notif-top,.x-risu-cnui-mob-notif-top) strong{font-weight:800!important;color:inherit!important;}
:is(.cnui-mob-notif-top,.x-risu-cnui-mob-notif-top) small{font-size:11px!important;color:#94a3b8!important;}
:is(.cnui-mob-notif-title,.x-risu-cnui-mob-notif-title){font-size:13px!important;font-weight:700!important;margin-top:2px;}
:is(.cnui-mob-notif-body,.x-risu-cnui-mob-notif-body){font-size:12.5px!important;opacity:.92;margin-top:2px;}
:is(.cnui-mob-stack,.x-risu-cnui-mob-stack){margin-top:8px;border-top:1px solid rgba(255,255,255,.1);padding-top:6px;}
:is(.cnui-mob-stack-btn,.x-risu-cnui-mob-stack-btn){cursor:pointer;list-style:none;font-size:11.5px!important;font-weight:700!important;color:#93c5fd!important;user-select:none;}
:is(.cnui-mob-stack-btn,.x-risu-cnui-mob-stack-btn)::-webkit-details-marker{display:none;}
:is(.cnui-mob-stack-list,.x-risu-cnui-mob-stack-list){display:flex;flex-direction:column;gap:6px;margin-top:6px;padding-left:10px;border-left:2px solid rgba(147,197,253,.35);}
:is(.cnui-mob-empty,.x-risu-cnui-mob-empty){text-align:center;font-size:12px!important;color:#94a3b8!important;padding:12px 0;}
:is(.cnui-mob.cnui-mob-push,.x-risu-cnui-mob.x-risu-cnui-mob-push){display:flex;align-items:flex-start;gap:10px;padding:11px 13px;background:#1a2232;border-color:#334155;}
:is(.cnui-mob-push-ic,.x-risu-cnui-mob-push-ic){width:32px;height:32px;flex:0 0 32px;border-radius:10px;background:rgba(251,191,36,.16);display:inline-flex;align-items:center;justify-content:center;}
:is(.cnui-mob-push-main,.x-risu-cnui-mob-push-main){flex:1;min-width:0;}
/* Phone Call & Call Log */
:is(.cnui-mob.cnui-mob-call,.x-risu-cnui-mob.x-risu-cnui-mob-call){background:linear-gradient(165deg,#0f1f1c,#14252f 60%,#111827);padding:16px 14px 14px;text-align:center;}
:is(.cnui-mob.cnui-mob-call.is-missed,.x-risu-cnui-mob.x-risu-cnui-mob-call.x-risu-is-missed){background:linear-gradient(165deg,#2a1216,#1b141a);}
:is(.cnui-mob-call-top,.x-risu-cnui-mob-call-top){display:flex;justify-content:center;align-items:center;gap:8px;margin-bottom:12px;}
:is(.cnui-mob-call-pill,.x-risu-cnui-mob-call-pill){padding:3px 10px;border-radius:999px;font-size:11.5px!important;font-weight:700!important;background:rgba(74,222,128,.16);color:#86efac!important;}
:is(.cnui-mob.cnui-mob-call.is-missed,.x-risu-cnui-mob.x-risu-cnui-mob-call.x-risu-is-missed) :is(.cnui-mob-call-pill,.x-risu-cnui-mob-call-pill){background:rgba(248,113,113,.2);color:#fca5a5!important;}
:is(.cnui-mob-call-timer,.x-risu-cnui-mob-call-timer){font-size:13px!important;font-weight:700!important;color:#cbd5e1!important;font-variant-numeric:tabular-nums;}
:is(.cnui-mob-call-who,.x-risu-cnui-mob-call-who){display:flex;flex-direction:column;align-items:center;gap:4px;margin-bottom:14px;}
:is(.cnui-mob-call-av,.x-risu-cnui-mob-call-av){width:54px;height:54px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:22px!important;font-weight:800!important;background:#1e3a5f;color:#e0f2fe!important;margin-bottom:4px;}
:is(.cnui-mob-call-who,.x-risu-cnui-mob-call-who) strong{font-size:18px!important;font-weight:800!important;}
:is(.cnui-mob-call-who,.x-risu-cnui-mob-call-who) small{font-size:12px!important;color:#94a3b8!important;}
:is(.cnui-mob-call-log,.x-risu-cnui-mob-call-log){text-align:left;background:rgba(0,0,0,.24);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:8px 10px;margin-bottom:14px;}
:is(.cnui-mob-call-log-btn,.x-risu-cnui-mob-call-log-btn){cursor:pointer;list-style:none;font-size:12px!important;font-weight:700!important;color:#93c5fd!important;user-select:none;}
:is(.cnui-mob-call-log-btn,.x-risu-cnui-mob-call-log-btn)::-webkit-details-marker{display:none;}
:is(.cnui-mob-call-log-body,.x-risu-cnui-mob-call-log-body){display:flex;flex-direction:column;gap:5px;margin-top:8px;font-size:12.5px!important;}
:is(.cnui-mob-call-line,.x-risu-cnui-mob-call-line) b{color:#7dd3fc!important;margin-right:6px;}
:is(.cnui-mob-call-btns,.x-risu-cnui-mob-call-btns){display:flex;justify-content:center;gap:18px;padding-top:4px;}
:is(.cnui-mob-call-btn,.x-risu-cnui-mob-call-btn){display:inline-flex;flex-direction:column;align-items:center;gap:5px;font-size:11px!important;color:#cbd5e1!important;}
:is(.cnui-mob-call-ic,.x-risu-cnui-mob-call-ic){width:40px;height:40px;border-radius:50%;background-color:rgba(255,255,255,.14);display:inline-flex;align-items:center;justify-content:center;}
:is(.cnui-mob-call-ic,.x-risu-cnui-mob-call-ic) :is(.cnui-sp,.x-risu-cnui-sp){width:20px!important;height:20px!important;}
:is(.cnui-mob-call-btn.is-accept,.x-risu-cnui-mob-call-btn.x-risu-is-accept) :is(.cnui-mob-call-ic,.x-risu-cnui-mob-call-ic){background-color:#15803d;}
:is(.cnui-mob-call-btn.is-decline,.x-risu-cnui-mob-call-btn.x-risu-is-decline) :is(.cnui-mob-call-ic,.x-risu-cnui-mob-call-ic){background-color:#b91c1c;}
:is(.cnui-mob-call-btn.is-on,.x-risu-cnui-mob-call-btn.x-risu-is-on) :is(.cnui-mob-call-ic,.x-risu-cnui-mob-call-ic){background-color:#2563eb;}
:is(.cnui-mob-clog-list,.x-risu-cnui-mob-clog-list){display:flex;flex-direction:column;}
:is(.cnui-mob-clog-row,.x-risu-cnui-mob-clog-row){display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.07);}
:is(.cnui-mob-clog-row,.x-risu-cnui-mob-clog-row):last-child{border-bottom:0;}
:is(.cnui-mob-clog-info,.x-risu-cnui-mob-clog-info){flex:1;min-width:0;display:flex;flex-direction:column;}
:is(.cnui-mob-clog-info,.x-risu-cnui-mob-clog-info) strong{font-size:13.5px!important;font-weight:700!important;}
:is(.cnui-mob-clog-row.is-missed,.x-risu-cnui-mob-clog-row.x-risu-is-missed) :is(.cnui-mob-clog-info,.x-risu-cnui-mob-clog-info) strong{color:#f87171!important;}
:is(.cnui-mob-clog-info,.x-risu-cnui-mob-clog-info) small,:is(.cnui-mob-clog-time,.x-risu-cnui-mob-clog-time){font-size:11.5px!important;color:#94a3b8!important;}
/* Finance */
:is(.cnui-mob-bank-tag,.x-risu-cnui-mob-bank-tag){padding:2px 8px;border-radius:999px;font-size:11px!important;font-weight:800!important;background:rgba(56,189,248,.18);color:#7dd3fc!important;}
:is(.cnui-mob.cnui-mob-bank.is-in,.x-risu-cnui-mob.x-risu-cnui-mob-bank.x-risu-is-in) :is(.cnui-mob-bank-tag,.x-risu-cnui-mob-bank-tag){background:rgba(34,197,94,.2);color:#86efac!important;}
:is(.cnui-mob.cnui-mob-bank.is-out,.x-risu-cnui-mob.x-risu-cnui-mob-bank.x-risu-is-out) :is(.cnui-mob-bank-tag,.x-risu-cnui-mob-bank-tag){background:rgba(248,113,113,.2);color:#fca5a5!important;}
:is(.cnui-mob-bank-hero,.x-risu-cnui-mob-bank-hero){padding:16px 14px 12px;text-align:center;}
:is(.cnui-mob-bank-amt,.x-risu-cnui-mob-bank-amt){font-size:24px!important;font-weight:800!important;letter-spacing:-.4px;}
:is(.cnui-mob.cnui-mob-bank.is-in,.x-risu-cnui-mob.x-risu-cnui-mob-bank.x-risu-is-in) :is(.cnui-mob-bank-amt,.x-risu-cnui-mob-bank-amt){color:#4ade80!important;}
:is(.cnui-mob.cnui-mob-bank.is-out,.x-risu-cnui-mob.x-risu-cnui-mob-bank.x-risu-is-out) :is(.cnui-mob-bank-amt,.x-risu-cnui-mob-bank-amt){color:#f87171!important;}
:is(.cnui-mob.cnui-mob-bank.is-pay,.x-risu-cnui-mob.x-risu-cnui-mob-bank.x-risu-is-pay) :is(.cnui-mob-bank-amt,.x-risu-cnui-mob-bank-amt){color:#fbbf24!important;}
:is(.cnui-mob-kv-list,.x-risu-cnui-mob-kv-list){display:flex;flex-direction:column;gap:6px;padding:10px 14px 14px;border-top:1px solid rgba(255,255,255,.08);}
:is(.cnui-mob-kv,.x-risu-cnui-mob-kv){display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:12.5px!important;}
:is(.cnui-mob-kv,.x-risu-cnui-mob-kv) span{color:#94a3b8!important;flex-shrink:0;}
:is(.cnui-mob-kv,.x-risu-cnui-mob-kv) b{font-weight:700!important;text-align:right;min-width:0;}
:is(.cnui-mob-bal-bar,.x-risu-cnui-mob-bal-bar){display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(56,189,248,.1);font-size:13px!important;}
:is(.cnui-mob-bal-bar,.x-risu-cnui-mob-bal-bar) strong{font-size:16px!important;font-weight:800!important;color:#38bdf8!important;}
:is(.cnui-mob-tx-list,.x-risu-cnui-mob-tx-list){display:flex;flex-direction:column;}
:is(.cnui-mob-tx-row,.x-risu-cnui-mob-tx-row){display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.07);}
:is(.cnui-mob-tx-row,.x-risu-cnui-mob-tx-row):last-child{border-bottom:0;}
:is(.cnui-mob-tx-left,.x-risu-cnui-mob-tx-left),:is(.cnui-mob-tx-right,.x-risu-cnui-mob-tx-right){display:flex;flex-direction:column;gap:2px;}
:is(.cnui-mob-tx-right,.x-risu-cnui-mob-tx-right){text-align:right;flex-shrink:0;}
:is(.cnui-mob-tx-left,.x-risu-cnui-mob-tx-left) small,:is(.cnui-mob-tx-right,.x-risu-cnui-mob-tx-right) small{font-size:11px!important;color:#94a3b8!important;}
:is(.cnui-mob-tx-right,.x-risu-cnui-mob-tx-right) :is(b.is-in,b.x-risu-is-in){color:#4ade80!important;}
:is(.cnui-mob-tx-right,.x-risu-cnui-mob-tx-right) :is(b.is-out,b.x-risu-is-out){color:#f87171!important;}
/* Memo */
:is(.cnui-mob.cnui-mob-memo,.x-risu-cnui-mob.x-risu-cnui-mob-memo){background:#fffdf5!important;color:#292524!important;border-color:#e7d5a8!important;}
:is(.cnui-mob.cnui-mob-memo.cnui-mob-theme-dark,.x-risu-cnui-mob.x-risu-cnui-mob-memo.x-risu-cnui-mob-theme-dark){background:#1c1917!important;color:#f5f5f4!important;border-color:#44403c!important;}
:is(.cnui-mob-memo-head,.x-risu-cnui-mob-memo-head){display:flex;justify-content:space-between;align-items:center;padding:10px 14px 6px;border-bottom:1px solid rgba(217,119,6,.22);font-size:12px!important;color:#b45309!important;}
:is(.cnui-mob-memo-folder,.x-risu-cnui-mob-memo-folder){display:inline-flex;align-items:center;gap:6px;font-weight:700!important;}
:is(.cnui-mob-memo-title,.x-risu-cnui-mob-memo-title){margin:0!important;padding:10px 14px 4px!important;font-size:16px!important;font-weight:800!important;color:inherit!important;}
:is(.cnui-mob-memo-body,.x-risu-cnui-mob-memo-body){padding:6px 14px 14px;display:flex;flex-direction:column;gap:5px;font-size:13.5px!important;}
:is(.cnui-mob-memo-gap,.x-risu-cnui-mob-memo-gap){height:6px;}
:is(.cnui-mob-check,.x-risu-cnui-mob-check){display:flex;align-items:flex-start;gap:8px;cursor:pointer;}
:is(.cnui-mob-check,.x-risu-cnui-mob-check) input{margin:3px 0 0;accent-color:#d97706;flex-shrink:0;}
:is(.cnui-mob-check,.x-risu-cnui-mob-check) input:checked + span{text-decoration:line-through;opacity:.62;}
/* Calendar */
:is(.cnui-mob-cal-list,.x-risu-cnui-mob-cal-list){display:flex;flex-direction:column;gap:8px;padding:12px 14px;}
:is(.cnui-mob-cal-item,.x-risu-cnui-mob-cal-item){display:flex;align-items:flex-start;gap:10px;padding:9px 11px;border-radius:10px;background:rgba(255,255,255,.04);border-left:3px solid #ef4444;}
:is(.cnui-mob-cal-time,.x-risu-cnui-mob-cal-time){font-size:12px!important;font-weight:700!important;color:#fca5a5!important;flex:0 0 auto;white-space:nowrap;}
:is(.cnui-mob-cal-main,.x-risu-cnui-mob-cal-main){flex:1;min-width:0;}
:is(.cnui-mob-cal-meta,.x-risu-cnui-mob-cal-meta){display:flex;flex-wrap:wrap;gap:8px;margin-top:3px;font-size:11.5px!important;color:#94a3b8!important;}
/* Map */
:is(.cnui-mob-chip-row,.x-risu-cnui-mob-chip-row){display:flex;flex-wrap:wrap;gap:6px;padding:10px 14px 6px;}
:is(.cnui-mob-chip,.x-risu-cnui-mob-chip){padding:3px 9px;border-radius:999px;font-size:11.5px!important;font-weight:700!important;background:rgba(148,163,184,.16);color:#e2e8f0!important;}
:is(.cnui-mob-chip.is-accent,.x-risu-cnui-mob-chip.x-risu-is-accent){background:rgba(34,197,94,.2);color:#86efac!important;}
:is(.cnui-mob-map-steps,.x-risu-cnui-mob-map-steps){display:flex;flex-direction:column;gap:8px;padding:8px 14px 14px;}
:is(.cnui-mob-map-step,.x-risu-cnui-mob-map-step){display:flex;align-items:flex-start;gap:9px;}
:is(.cnui-mob-map-num,.x-risu-cnui-mob-map-num){width:20px;height:20px;flex:0 0 20px;border-radius:50%;background:#16a34a;color:#fff!important;font-size:11px!important;font-weight:800!important;display:inline-flex;align-items:center;justify-content:center;margin-top:1px;}
:is(.cnui-mob-map-step,.x-risu-cnui-mob-map-step) p{margin:2px 0 0!important;font-size:12.5px!important;opacity:.9;}
:is(.cnui-mob-map-meta,.x-risu-cnui-mob-map-meta){display:block;margin-top:2px;font-size:11px!important;color:#94a3b8!important;}
/* Delivery */
:is(.cnui-mob-deliv-status,.x-risu-cnui-mob-deliv-status){display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;padding:12px 14px 6px;}
:is(.cnui-mob-deliv-status,.x-risu-cnui-mob-deliv-status) strong{font-size:17px!important;font-weight:800!important;color:#2dd4bf!important;}
:is(.cnui-mob-deliv-status,.x-risu-cnui-mob-deliv-status) span{font-size:12.5px!important;color:#cbd5e1!important;}
:is(.cnui-mob-deliv-status,.x-risu-cnui-mob-deliv-status) b{margin-left:auto;font-size:13.5px!important;font-weight:800!important;}
:is(.cnui-mob-deliv-track,.x-risu-cnui-mob-deliv-track){display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:6px 14px 12px;}
:is(.cnui-mob-deliv-st,.x-risu-cnui-mob-deliv-st){text-align:center;font-size:11px!important;font-weight:700!important;padding:5px 2px;border-radius:6px;background:rgba(148,163,184,.12);color:#94a3b8!important;}
:is(.cnui-mob-deliv-st.is-done,.x-risu-cnui-mob-deliv-st.x-risu-is-done){background:rgba(45,212,191,.18);color:#5eead4!important;}
:is(.cnui-mob-deliv-st.is-now,.x-risu-cnui-mob-deliv-st.x-risu-is-now){background:#0d9488;color:#fff!important;}
:is(.cnui-mob-deliv-note,.x-risu-cnui-mob-deliv-note){display:flex;gap:8px;padding:8px 14px 12px;border-top:1px solid rgba(255,255,255,.08);font-size:12px!important;}
:is(.cnui-mob-deliv-note,.x-risu-cnui-mob-deliv-note) b{color:#5eead4!important;flex-shrink:0;}
:is(.cnui-mob,.x-risu-cnui-mob) img{max-width:100%!important;height:auto;border-radius:8px;display:block;margin-top:4px;}
@media(max-width:440px){:is(.cnui-mob,.x-risu-cnui-mob){max-width:100%;font-size:13px!important;}:is(.cnui-mob-lock-clock,.x-risu-cnui-mob-lock-clock){font-size:34px!important;}}
`;
