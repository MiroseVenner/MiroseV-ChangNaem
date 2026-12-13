  const YOUTUBE_CSS = `/* Phase 1.9-A: YouTube Live Chat & Video Comments (Full x-risu- compound selectors) */
:is(.cnui-yt-live,.x-risu-cnui-yt-live),:is(.cnui-yt-comments,.x-risu-cnui-yt-comments){display:block;position:relative;width:100%;max-width:100%;box-sizing:border-box;margin:14px 0 18px;background:#0f0f0f!important;color:#f1f1f1!important;border:1px solid #2b2b2b;border-radius:12px;overflow:hidden;font-family:'Roboto','Pretendard','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.48!important;text-align:left!important;overflow-wrap:break-word;}
:is(.cnui-yt-live,.x-risu-cnui-yt-live){max-width:420px;margin:16px auto 20px;}
:is(.cnui-yt-live,.x-risu-cnui-yt-live) *,:is(.cnui-yt-comments,.x-risu-cnui-yt-comments) *{box-sizing:border-box;font-family:inherit!important;text-shadow:none!important;}
:is(.cnui-yt-live-head,.x-risu-cnui-yt-live-head){display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:#212121!important;border-bottom:1px solid #303030;}
:is(.cnui-yt-head-left,.x-risu-cnui-yt-head-left){display:inline-flex;align-items:center;gap:8px;min-width:0;}
:is(.cnui-yt-head-left,.x-risu-cnui-yt-head-left) strong{font-size:14px!important;font-weight:700!important;color:#f1f1f1!important;}
:is(.cnui-yt-head-right,.x-risu-cnui-yt-head-right){display:inline-flex;align-items:center;gap:8px;flex-shrink:0;}
:is(.cnui-yt-viewers,.x-risu-cnui-yt-viewers){font-size:11.5px!important;color:#aaaaaa!important;}
:is(.cnui-yt-live-pill,.x-risu-cnui-yt-live-pill){display:inline-flex;align-items:center;padding:2px 7px;border-radius:4px;background:#ff0033!important;color:#ffffff!important;font-size:10.5px!important;font-weight:800!important;letter-spacing:.04em;}
:is(.cnui-yt-pinned,.x-risu-cnui-yt-pinned){display:flex;align-items:flex-start;gap:8px;margin:8px 10px 4px;padding:8px 10px;background:#212121!important;border:1px solid #383838;border-radius:8px;font-size:12.5px!important;}
:is(.cnui-yt-pinned-body,.x-risu-cnui-yt-pinned-body){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}
:is(.cnui-yt-pinned-body,.x-risu-cnui-yt-pinned-body) b{font-size:11px!important;color:#aaaaaa!important;font-weight:700!important;}
:is(.cnui-yt-pinned-body,.x-risu-cnui-yt-pinned-body) span{color:#f1f1f1!important;}
:is(.cnui-yt-live-rows,.x-risu-cnui-yt-live-rows){padding:6px 10px 10px;display:flex;flex-direction:column;gap:5px;background:#0f0f0f!important;}
:is(.cnui-yt-row,.x-risu-cnui-yt-row){display:flex;align-items:flex-start;gap:8px;padding:2px 2px;}
:is(.cnui-yt-av,.x-risu-cnui-yt-av){display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;flex:0 0 36px;border-radius:50%;color:#ffffff!important;font-weight:700!important;font-size:14px!important;}
:is(.cnui-yt-av.cnui-yt-av-sm,.x-risu-cnui-yt-av.x-risu-cnui-yt-av-sm){width:28px;height:28px;flex:0 0 28px;font-size:12px!important;}
:is(.cnui-yt-av.cnui-yt-av-xs,.x-risu-cnui-yt-av.x-risu-cnui-yt-av-xs){width:22px;height:22px;flex:0 0 22px;font-size:11px!important;margin-top:1px;}
:is(.cnui-yt-line,.x-risu-cnui-yt-line){flex:1;min-width:0;line-height:1.45!important;font-size:13px!important;color:#f1f1f1!important;}
:is(.cnui-yt-time,.x-risu-cnui-yt-time){font-size:11px!important;color:#8e8e8e!important;margin-right:6px;}
:is(.cnui-yt-author,.x-risu-cnui-yt-author){display:inline-flex;align-items:center;gap:3px;font-weight:600!important;color:#aaaaaa!important;margin-right:6px;}
:is(.cnui-yt-author.cnui-yt-role-owner,.x-risu-cnui-yt-author.x-risu-cnui-yt-role-owner){background:#ffd600!important;color:#0f0f0f!important;padding:1px 6px;border-radius:4px;font-weight:700!important;font-size:12px!important;}
:is(.cnui-yt-author.cnui-yt-role-mod,.x-risu-cnui-yt-author.x-risu-cnui-yt-role-mod){color:#5e84f1!important;font-weight:700!important;}
:is(.cnui-yt-author.cnui-yt-role-member,.x-risu-cnui-yt-author.x-risu-cnui-yt-role-member){color:#2ba640!important;font-weight:700!important;}
:is(.cnui-yt-author,.x-risu-cnui-yt-author) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
:is(.cnui-yt-msg,.x-risu-cnui-yt-msg){color:#f1f1f1!important;white-space:pre-wrap;}
:is(.cnui-yt-sys,.x-risu-cnui-yt-sys){padding:6px 10px;border-radius:6px;background:#1f1f1f!important;color:#b8b8b8!important;font-size:12px!important;border-left:3px solid #606060;}
:is(.cnui-yt-live-foot,.x-risu-cnui-yt-live-foot){display:flex;align-items:center;justify-content:space-between;padding:9px 14px;background:#212121!important;border-top:1px solid #303030;color:#8e8e8e!important;font-size:12px!important;}
:is(.cnui-yt-foot-sc,.x-risu-cnui-yt-foot-sc){display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#333333!important;color:#f1f1f1!important;font-weight:800!important;font-size:12px!important;}
/* Super Chat 7-tier color cards */
:is(.cnui-yt-sc,.x-risu-cnui-yt-sc){border-radius:8px;overflow:hidden;margin:4px 0;font-family:'Roboto','Pretendard','Malgun Gothic',system-ui,sans-serif!important;}
:is(.cnui-yt-sc.cnui-yt-solo,.x-risu-cnui-yt-sc.x-risu-cnui-yt-solo),:is(.cnui-yt-mem.cnui-yt-solo,.x-risu-cnui-yt-mem.x-risu-cnui-yt-solo),:is(.cnui-yt-goal.cnui-yt-solo,.x-risu-cnui-yt-goal.x-risu-cnui-yt-solo){max-width:420px;margin:14px auto;}
:is(.cnui-yt-sc-head,.x-risu-cnui-yt-sc-head){display:flex;align-items:center;gap:8px;padding:8px 11px;}
:is(.cnui-yt-sc-meta,.x-risu-cnui-yt-sc-meta){flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25!important;}
:is(.cnui-yt-sc-author,.x-risu-cnui-yt-sc-author){font-size:12.5px!important;font-weight:700!important;opacity:.92;}
:is(.cnui-yt-sc-amount,.x-risu-cnui-yt-sc-amount){font-size:14px!important;font-weight:800!important;}
:is(.cnui-yt-sc-tag,.x-risu-cnui-yt-sc-tag){font-size:10px!important;font-weight:700!important;opacity:.82;text-transform:uppercase;letter-spacing:.04em;}
:is(.cnui-yt-sc-body,.x-risu-cnui-yt-sc-body){padding:8px 11px 10px;font-size:13.5px!important;line-height:1.48!important;white-space:pre-wrap;}
:is(.cnui-yt-sticker-chip,.x-risu-cnui-yt-sticker-chip){display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;background:rgba(0,0,0,.22)!important;font-size:12px!important;font-weight:700!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t1,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t1) :is(.cnui-yt-sc-head,.x-risu-cnui-yt-sc-head){background:#1565c0!important;color:#ffffff!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t1,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t1) :is(.cnui-yt-sc-body,.x-risu-cnui-yt-sc-body){background:#1e88e5!important;color:#ffffff!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t2,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t2) :is(.cnui-yt-sc-head,.x-risu-cnui-yt-sc-head){background:#00b8d4!important;color:#0f0f0f!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t2,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t2) :is(.cnui-yt-sc-body,.x-risu-cnui-yt-sc-body){background:#00e5ff!important;color:#0f0f0f!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t3,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t3) :is(.cnui-yt-sc-head,.x-risu-cnui-yt-sc-head){background:#00bfa5!important;color:#0f0f0f!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t3,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t3) :is(.cnui-yt-sc-body,.x-risu-cnui-yt-sc-body){background:#1de9b6!important;color:#0f0f0f!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t4,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t4) :is(.cnui-yt-sc-head,.x-risu-cnui-yt-sc-head){background:#ffb300!important;color:#0f0f0f!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t4,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t4) :is(.cnui-yt-sc-body,.x-risu-cnui-yt-sc-body){background:#ffca28!important;color:#0f0f0f!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t5,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t5) :is(.cnui-yt-sc-head,.x-risu-cnui-yt-sc-head){background:#e65100!important;color:#ffffff!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t5,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t5) :is(.cnui-yt-sc-body,.x-risu-cnui-yt-sc-body){background:#f57c00!important;color:#ffffff!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t6,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t6) :is(.cnui-yt-sc-head,.x-risu-cnui-yt-sc-head){background:#c2185b!important;color:#ffffff!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t6,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t6) :is(.cnui-yt-sc-body,.x-risu-cnui-yt-sc-body){background:#e91e63!important;color:#ffffff!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t7,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t7) :is(.cnui-yt-sc-head,.x-risu-cnui-yt-sc-head){background:#d00000!important;color:#ffffff!important;}
:is(.cnui-yt-sc.cnui-yt-sc-t7,.x-risu-cnui-yt-sc.x-risu-cnui-yt-sc-t7) :is(.cnui-yt-sc-body,.x-risu-cnui-yt-sc-body){background:#e62117!important;color:#ffffff!important;}
/* Membership green card */
:is(.cnui-yt-mem,.x-risu-cnui-yt-mem){border-radius:8px;overflow:hidden;margin:4px 0;background:#0f9d58!important;color:#ffffff!important;}
:is(.cnui-yt-mem-head,.x-risu-cnui-yt-mem-head){display:flex;align-items:center;gap:8px;padding:8px 11px;background:#0b8043!important;color:#ffffff!important;}
:is(.cnui-yt-mem-meta,.x-risu-cnui-yt-mem-meta){flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.3!important;}
:is(.cnui-yt-mem-meta,.x-risu-cnui-yt-mem-meta) strong{font-size:13px!important;font-weight:700!important;color:#ffffff!important;}
:is(.cnui-yt-mem-meta,.x-risu-cnui-yt-mem-meta) span{font-size:11.5px!important;color:#d7f5e4!important;}
:is(.cnui-yt-mem-body,.x-risu-cnui-yt-mem-body){padding:8px 11px 9px;font-size:13px!important;color:#ffffff!important;background:#0f9d58!important;white-space:pre-wrap;}
/* Goal bar */
:is(.cnui-yt-goal,.x-risu-cnui-yt-goal){padding:10px 12px;border-radius:8px;background:#1f1f1f!important;border:1px solid #3a3a3a;margin:4px 0;color:#f1f1f1!important;}
:is(.cnui-yt-goal-top,.x-risu-cnui-yt-goal-top){display:flex;justify-content:space-between;align-items:center;font-size:12.5px!important;margin-bottom:6px;}
:is(.cnui-yt-goal-top,.x-risu-cnui-yt-goal-top) span{color:#ff4e45!important;font-weight:800!important;}
:is(.cnui-yt-goal-track,.x-risu-cnui-yt-goal-track){width:100%;height:7px;border-radius:999px;background:#333333!important;overflow:hidden;}
:is(.cnui-yt-goal-track,.x-risu-cnui-yt-goal-track) i{display:block;height:100%;background:#ff0033!important;border-radius:999px;}
:is(.cnui-yt-goal-foot,.x-risu-cnui-yt-goal-foot){display:flex;justify-content:space-between;font-size:11px!important;color:#aaaaaa!important;margin-top:5px;}
/* YouTube Video Comments */
:is(.cnui-yt-c-head,.x-risu-cnui-yt-c-head){padding:12px 16px 10px;background:#181818!important;border-bottom:1px solid #2b2b2b;}
:is(.cnui-yt-c-title-row,.x-risu-cnui-yt-c-title-row){display:flex;align-items:flex-start;gap:10px;margin-bottom:8px;}
:is(.cnui-yt-c-title-wrap,.x-risu-cnui-yt-c-title-wrap){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}
:is(.cnui-yt-c-title,.x-risu-cnui-yt-c-title){font-size:15px!important;font-weight:700!important;color:#ffffff!important;line-height:1.35!important;}
:is(.cnui-yt-c-sub,.x-risu-cnui-yt-c-sub){font-size:12px!important;color:#aaaaaa!important;}
:is(.cnui-yt-c-bar,.x-risu-cnui-yt-c-bar){display:flex;align-items:center;gap:16px;font-size:13px!important;color:#f1f1f1!important;}
:is(.cnui-yt-c-sort,.x-risu-cnui-yt-c-sort){font-size:12px!important;color:#aaaaaa!important;font-weight:600!important;}
:is(.cnui-yt-search-bar,.x-risu-cnui-yt-search-bar){padding:7px 16px;background:#1f1f1f!important;border-bottom:1px solid #2b2b2b;font-size:12px!important;color:#aaaaaa!important;}
:is(.cnui-yt-search-bar,.x-risu-cnui-yt-search-bar) b{color:#3ea6ff!important;}
:is(.cnui-yt-c-list,.x-risu-cnui-yt-c-list){padding:6px 0;}
:is(.cnui-yt-c-item,.x-risu-cnui-yt-c-item){display:flex;align-items:flex-start;gap:12px;padding:10px 16px;}
:is(.cnui-yt-c-item.cnui-yt-c-reply,.x-risu-cnui-yt-c-item.x-risu-cnui-yt-c-reply){padding:7px 12px 7px 0;}
:is(.cnui-yt-c-main,.x-risu-cnui-yt-c-main){flex:1;min-width:0;}
:is(.cnui-yt-c-pin,.x-risu-cnui-yt-c-pin){display:inline-flex;align-items:center;gap:4px;font-size:11px!important;color:#aaaaaa!important;margin-bottom:3px;}
:is(.cnui-yt-c-pin,.x-risu-cnui-yt-c-pin) :is(.cnui-sp,.x-risu-cnui-sp){width:13px!important;height:13px!important;}
:is(.cnui-yt-c-meta,.x-risu-cnui-yt-c-meta){display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:3px;}
:is(.cnui-yt-c-author,.x-risu-cnui-yt-c-author){font-size:12.5px!important;font-weight:700!important;color:#f1f1f1!important;}
:is(.cnui-yt-c-author.cnui-yt-c-creator,.x-risu-cnui-yt-c-author.x-risu-cnui-yt-c-creator){background:#888888!important;color:#0f0f0f!important;padding:1px 7px;border-radius:999px;font-weight:700!important;}
:is(.cnui-yt-c-time,.x-risu-cnui-yt-c-time){font-size:11.5px!important;color:#aaaaaa!important;}
:is(.cnui-yt-c-body,.x-risu-cnui-yt-c-body){font-size:13.5px!important;line-height:1.52!important;color:#f1f1f1!important;white-space:pre-wrap;margin-bottom:6px;}
:is(.cnui-yt-ts,.x-risu-cnui-yt-ts){color:#3ea6ff!important;font-weight:500!important;}
:is(.cnui-yt-hit,.x-risu-cnui-yt-hit){background:rgba(62,166,255,.24)!important;color:#ffffff!important;padding:0 2px;border-radius:3px;}
:is(.cnui-yt-c-actions,.x-risu-cnui-yt-c-actions){display:flex;align-items:center;gap:14px;font-size:12px!important;color:#aaaaaa!important;}
:is(.cnui-yt-c-act,.x-risu-cnui-yt-c-act){display:inline-flex;align-items:center;gap:4px;}
:is(.cnui-yt-c-act,.x-risu-cnui-yt-c-act) :is(.cnui-sp,.x-risu-cnui-sp){width:15px!important;height:15px!important;}
:is(.cnui-yt-c-heart,.x-risu-cnui-yt-c-heart){display:inline-flex;align-items:center;padding:1px 5px;border-radius:999px;background:rgba(255,0,51,.18)!important;}
:is(.cnui-yt-c-heart,.x-risu-cnui-yt-c-heart) :is(.cnui-sp,.x-risu-cnui-sp){width:13px!important;height:13px!important;}
:is(.cnui-yt-c-reply-lbl,.x-risu-cnui-yt-c-reply-lbl){font-size:11.5px!important;font-weight:600!important;color:#aaaaaa!important;}
/* Zero-Lag <details>/<summary> collapsible replies */
:is(.cnui-yt-replies,.x-risu-cnui-yt-replies){margin:0 16px 8px 64px;}
:is(.cnui-yt-replies-btn,.x-risu-cnui-yt-replies-btn){display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;color:#3ea6ff!important;font-size:12.5px!important;font-weight:700!important;cursor:pointer;list-style:none;user-select:none;}
:is(.cnui-yt-replies-btn,.x-risu-cnui-yt-replies-btn)::-webkit-details-marker{display:none;}
:is(.cnui-yt-replies-list,.x-risu-cnui-yt-replies-list){padding-top:4px;border-left:2px solid #2b2b2b;padding-left:12px;margin-top:4px;}
@media(max-width:600px){
  :is(.cnui-yt-live,.x-risu-cnui-yt-live){max-width:100%;}
  :is(.cnui-yt-c-item,.x-risu-cnui-yt-c-item){padding:9px 12px;gap:9px;}
  :is(.cnui-yt-replies,.x-risu-cnui-yt-replies){margin:0 12px 6px 46px;}
}
`;
