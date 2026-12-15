  const WORLD_COMMUNITY_CSS = `/* Phase 1.9-D: World Communities (Reddit, 4chan, A-Channel) + KR Community Polish (Naver Cafe, Ruliweb, 360px) — Full x-risu- selectors */
:is(.cnui-wc,.x-risu-cnui-wc){display:block;position:relative;width:100%;max-width:100%;box-sizing:border-box;margin:16px 0 20px;border-radius:12px;overflow:hidden;font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.5!important;text-align:left!important;overflow-wrap:break-word;}
:is(.cnui-wc,.x-risu-cnui-wc) *{box-sizing:border-box;font-family:inherit!important;text-shadow:none!important;}
:is(.cnui-wc-hit,.x-risu-cnui-wc-hit){background:rgba(255,193,7,.3)!important;color:inherit!important;padding:0 2px;border-radius:3px;font-weight:700!important;}
/* 1. Reddit (#0B1416 Dark) */
:is(.cnui-wc.cnui-wc-reddit,.x-risu-cnui-wc.x-risu-cnui-wc-reddit){background:#0b1416!important;color:#d7dadc!important;border:1px solid #273238;}
:is(.cnui-wc-rd-head,.x-risu-cnui-wc-rd-head){display:flex;align-items:center;justify-content:space-between;padding:11px 15px;background:#131f23!important;border-bottom:1px solid #273238;}
:is(.cnui-wc-rd-brand,.x-risu-cnui-wc-rd-brand){display:inline-flex;align-items:center;gap:8px;}
:is(.cnui-wc-rd-brand,.x-risu-cnui-wc-rd-brand) strong{font-size:15px!important;font-weight:800!important;color:#ffffff!important;}
:is(.cnui-wc-rd-join,.x-risu-cnui-wc-rd-join){padding:4px 12px;border-radius:999px;background:#0045ac!important;color:#ffffff!important;font-size:11.5px!important;font-weight:700!important;}
:is(.cnui-wc-sbar,.x-risu-cnui-wc-sbar){padding:7px 15px;background:#162328!important;border-bottom:1px solid #273238;font-size:12px!important;color:#93a5ae!important;}
:is(.cnui-wc-sbar,.x-risu-cnui-wc-sbar) b{color:#ff6a33!important;}
:is(.cnui-wc-rd-post,.x-risu-cnui-wc-rd-post){padding:13px 15px;border-bottom:1px solid #1f2b30;}
:is(.cnui-wc-rd-post,.x-risu-cnui-wc-rd-post):last-child{border-bottom:0;}
:is(.cnui-wc-rd-meta,.x-risu-cnui-wc-rd-meta){display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px!important;color:#8ba2ad!important;margin-bottom:5px;}
:is(.cnui-wc-rd-u,.x-risu-cnui-wc-rd-u){font-weight:700!important;color:#c8d6dc!important;}
:is(.cnui-wc-rd-flair,.x-risu-cnui-wc-rd-flair){padding:1px 8px;border-radius:999px;background:#24353c!important;color:#9ad1ec!important;font-size:11px!important;font-weight:700!important;}
:is(.cnui-wc-rd-title,.x-risu-cnui-wc-rd-title){font-size:14.5px!important;font-weight:750!important;color:#f2f4f5!important;line-height:1.45!important;margin-bottom:9px;}
:is(.cnui-wc-rd-bar,.x-risu-cnui-wc-rd-bar){display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
:is(.cnui-wc-rd-pill,.x-risu-cnui-wc-rd-pill){display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;background:#1a282d!important;color:#d7dadc!important;font-size:12px!important;font-weight:700!important;}
:is(.cnui-wc-rd-pill,.x-risu-cnui-wc-rd-pill) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
:is(.cnui-wc-replies,.x-risu-cnui-wc-replies){margin-top:9px;}
:is(.cnui-wc-replies-btn,.x-risu-cnui-wc-replies-btn){cursor:pointer;list-style:none;font-size:12px!important;color:#74b9ff!important;font-weight:700!important;user-select:none;}
:is(.cnui-wc-replies-btn,.x-risu-cnui-wc-replies-btn)::-webkit-details-marker{display:none;}
:is(.cnui-wc-rd-tree,.x-risu-cnui-wc-rd-tree){margin-top:6px;padding-left:12px;border-left:2px solid #2b3e46;display:flex;flex-direction:column;gap:8px;}
:is(.cnui-wc-rd-cmt-meta,.x-risu-cnui-wc-rd-cmt-meta){display:flex;gap:6px;font-size:11.5px!important;color:#8ba2ad!important;margin-bottom:2px;}
:is(.cnui-wc-rd-cmt-meta,.x-risu-cnui-wc-rd-cmt-meta) b{color:#d7dadc!important;}
:is(.cnui-wc-rd-cmt-body,.x-risu-cnui-wc-rd-cmt-body){font-size:13px!important;color:#e4e8ea!important;margin-bottom:4px;}
:is(.cnui-wc-rd-cmt-acts,.x-risu-cnui-wc-rd-cmt-acts){display:flex;align-items:center;gap:10px;font-size:11.5px!important;color:#8ba2ad!important;}
:is(.cnui-wc-rd-cmt-acts,.x-risu-cnui-wc-rd-cmt-acts) span{display:inline-flex;align-items:center;gap:3px;}
:is(.cnui-wc-rd-cmt-acts,.x-risu-cnui-wc-rd-cmt-acts) :is(.cnui-sp,.x-risu-cnui-sp){width:12px!important;height:12px!important;}
/* 2. 4chan Classic (#EEF2FF / #D6DAF0 + Greentext #789922) */
:is(.cnui-wc.cnui-wc-4chan,.x-risu-cnui-wc.x-risu-cnui-wc-4chan){background:#eef2ff!important;color:#000000!important;border:1px solid #b7c5d9;border-radius:4px;}
:is(.cnui-wc-4c-head,.x-risu-cnui-wc-4c-head){display:flex;align-items:center;gap:8px;padding:9px 14px;background:#d6daf0!important;border-bottom:1px solid #b7c5d9;color:#af0a0f!important;}
:is(.cnui-wc-4c-head,.x-risu-cnui-wc-4c-head) strong{font-size:16px!important;font-weight:900!important;color:#af0a0f!important;}
:is(.cnui-wc-4c-sub,.x-risu-cnui-wc-4c-sub){margin-left:auto;font-size:11px!important;color:#4a5568!important;font-weight:700!important;}
:is(.cnui-wc-4c-sbar,.x-risu-cnui-wc-4c-sbar){padding:6px 14px;background:#e2e6f7!important;border-bottom:1px solid #b7c5d9;font-size:12px!important;color:#333!important;}
:is(.cnui-wc-4c-list,.x-risu-cnui-wc-4c-list){padding:10px 12px;display:flex;flex-direction:column;gap:8px;}
:is(.cnui-wc-4c-post,.x-risu-cnui-wc-4c-post){padding:9px 12px;background:#d6daf0!important;border:1px solid #b7c5d9;border-radius:2px;}
:is(.cnui-wc-4c-post.cnui-wc-4c-op,.x-risu-cnui-wc-4c-post.x-risu-cnui-wc-4c-op){background:#eef2ff!important;border:0;border-bottom:1px solid #b7c5d9;padding:6px 4px 10px;}
:is(.cnui-wc-4c-file,.x-risu-cnui-wc-4c-file){font-size:11px!important;color:#444!important;margin-bottom:4px;}
:is(.cnui-wc-4c-file,.x-risu-cnui-wc-4c-file) b{color:#34345c!important;text-decoration:underline;}
:is(.cnui-wc-4c-meta,.x-risu-cnui-wc-4c-meta){display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:12px!important;margin-bottom:5px;}
:is(.cnui-wc-4c-name,.x-risu-cnui-wc-4c-name){color:#117743!important;font-weight:800!important;}
:is(.cnui-wc-4c-date,.x-risu-cnui-wc-4c-date),:is(.cnui-wc-4c-no,.x-risu-cnui-wc-4c-no){color:#333333!important;font-size:11.5px!important;}
:is(.cnui-wc-4c-body,.x-risu-cnui-wc-4c-body){font-size:13.5px!important;line-height:1.5!important;color:#000000!important;}
:is(.cnui-wc-gt,.x-risu-cnui-wc-gt){color:#789922!important;font-weight:600!important;}
:is(.cnui-wc-anchor,.x-risu-cnui-wc-anchor){color:#dd0000!important;text-decoration:underline;font-weight:600!important;}
:is(.cnui-wc-4c-foot,.x-risu-cnui-wc-4c-foot){margin-top:6px;font-size:11.5px!important;color:#555555!important;}
/* 3. A-Channel (5ch/2ch style) */
:is(.cnui-wc.cnui-wc-achan,.x-risu-cnui-wc.x-risu-cnui-wc-achan){background:#efefef!important;color:#222222!important;border:1px solid #cccccc;border-radius:4px;}
:is(.cnui-wc-ach-head,.x-risu-cnui-wc-ach-head){display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#e4ded6!important;border-bottom:2px solid #a85a6b;color:#800000!important;}
:is(.cnui-wc-ach-head,.x-risu-cnui-wc-ach-head) strong{font-size:15px!important;font-weight:800!important;color:#800000!important;}
:is(.cnui-wc-ach-head,.x-risu-cnui-wc-ach-head) span{font-size:11.5px!important;color:#555!important;font-weight:700!important;}
:is(.cnui-wc-ach-sbar,.x-risu-cnui-wc-ach-sbar){padding:6px 14px;background:#f7f4ef!important;border-bottom:1px solid #d4cfc7;font-size:12px!important;}
:is(.cnui-wc-ach-list,.x-risu-cnui-wc-ach-list){padding:10px 14px;display:flex;flex-direction:column;gap:10px;}
:is(.cnui-wc-ach-post,.x-risu-cnui-wc-ach-post){padding-bottom:9px;border-bottom:1px dashed #cccccc;}
:is(.cnui-wc-ach-post,.x-risu-cnui-wc-ach-post):last-child{border-bottom:0;padding-bottom:0;}
:is(.cnui-wc-ach-meta,.x-risu-cnui-wc-ach-meta){font-size:12px!important;color:#444444!important;margin-bottom:4px;line-height:1.4!important;}
:is(.cnui-wc-ach-num,.x-risu-cnui-wc-ach-num){color:#222!important;font-weight:800!important;}
:is(.cnui-wc-ach-name,.x-risu-cnui-wc-ach-name){color:#008000!important;font-weight:800!important;}
:is(.cnui-wc-ach-id,.x-risu-cnui-wc-ach-id){color:#666666!important;font-size:11px!important;}
:is(.cnui-wc-ach-body,.x-risu-cnui-wc-ach-body){padding-left:14px;font-size:13.5px!important;line-height:1.55!important;color:#111111!important;white-space:pre-wrap;}
:is(.cnui-wc-ach-anchor,.x-risu-cnui-wc-ach-anchor){color:#0000cc!important;text-decoration:underline;font-weight:700!important;}
/* 4. KR Community Polish: Naver Cafe & Ruliweb & 360px mobile */
:is(.cnui11-soc-board.cnui11-soc-naver,.x-risu-cnui11-soc-board.x-risu-cnui11-soc-naver){border-color:#b8dfc8!important;}
:is(.cnui11-soc-board.cnui11-soc-naver,.x-risu-cnui11-soc-board.x-risu-cnui11-soc-naver) :is(.cnui11-soc-board-head,.x-risu-cnui11-soc-board-head){border-top:3px solid #03c75a!important;background:#f4fbf7!important;}
:is(.cnui11-soc-board.cnui11-soc-naver,.x-risu-cnui11-soc-board.x-risu-cnui11-soc-naver) :is(.cnui11-soc-board-brand,.x-risu-cnui11-soc-board-brand){color:#03a94d!important;display:inline-flex;align-items:center;gap:6px;}
:is(.cnui11-soc-board.cnui11-soc-naver,.x-risu-cnui11-soc-board.x-risu-cnui11-soc-naver) :is(.cnui11-soc-board-tabs,.x-risu-cnui11-soc-board-tabs){background:#03c75a!important;border-bottom-color:#02a64b!important;}
:is(.cnui11-soc-board.cnui11-soc-naver,.x-risu-cnui11-soc-board.x-risu-cnui11-soc-naver) :is(.cnui11-soc-selected,.x-risu-cnui11-soc-selected){background:#028f40!important;}
:is(.cnui-kr-grade,.x-risu-cnui-kr-grade){display:inline-block;margin-right:4px;padding:1px 5px;border-radius:4px;background:#e3f7eb!important;color:#028f40!important;font-size:10px!important;font-weight:800!important;vertical-align:middle;}
:is(.cnui11-soc-board.cnui11-soc-ruli,.x-risu-cnui11-soc-board.x-risu-cnui11-soc-ruli){border-color:#bfd2ee!important;}
:is(.cnui11-soc-board.cnui11-soc-ruli,.x-risu-cnui11-soc-board.x-risu-cnui11-soc-ruli) :is(.cnui11-soc-board-head,.x-risu-cnui11-soc-board-head){border-top:3px solid #1a70dc!important;background:#f3f7fd!important;}
:is(.cnui11-soc-board.cnui11-soc-ruli,.x-risu-cnui11-soc-board.x-risu-cnui11-soc-ruli) :is(.cnui11-soc-board-brand,.x-risu-cnui11-soc-board-brand){color:#1a70dc!important;}
:is(.cnui11-soc-board.cnui11-soc-ruli,.x-risu-cnui11-soc-board.x-risu-cnui11-soc-ruli) :is(.cnui11-soc-board-tabs,.x-risu-cnui11-soc-board-tabs){background:#1a70dc!important;border-bottom-color:#1559b0!important;}
:is(.cnui11-soc-board.cnui11-soc-ruli,.x-risu-cnui11-soc-board.x-risu-cnui11-soc-ruli) :is(.cnui11-soc-selected,.x-risu-cnui11-soc-selected){background:#124a94!important;}
:is(.cnui-ruli-tag,.x-risu-cnui-ruli-tag){display:inline-block;padding:1px 6px;border-radius:4px;background:#e6f0ff!important;color:#1a70dc!important;font-size:10.5px!important;font-weight:750!important;}
:is(.cnui11-soc-id-explicit,.x-risu-cnui11-soc-id-explicit)::before{content:none!important;}
/* SOOP v0.1.9.1: Unified SOOP Blue Palette for Mission, Fund, Sub Gift & balanced margins */
:is(.cnui-soop-art,.x-risu-cnui-soop-art){width:120px!important;min-width:120px!important;max-width:120px!important;height:92px!important;flex:0 0 120px!important;transform:none!important;margin-bottom:0!important;overflow:hidden!important;}
:is(.cnui-soop-donation-bar,.x-risu-cnui-soop-donation-bar){align-items:center!important;gap:10px!important;padding:6px 10px!important;}
:is(.cnui-soop-chat,.x-risu-cnui-soop-chat) :is(.cnui-soop-mission.cnui-soop-inside,.x-risu-cnui-soop-mission.x-risu-cnui-soop-inside),
:is(.cnui-soop-chat,.x-risu-cnui-soop-chat) :is(.cnui-soop-mission-group,.x-risu-cnui-soop-mission-group),
:is(.cnui-soop-chat,.x-risu-cnui-soop-chat) :is(.cnui-soop-fund.cnui-soop-inside,.x-risu-cnui-soop-fund.x-risu-cnui-soop-inside),
:is(.cnui-soop-chat,.x-risu-cnui-soop-chat) :is(.cnui-soop-sub-gift.cnui-soop-inside,.x-risu-cnui-soop-sub-gift.x-risu-cnui-soop-inside){margin:8px 10px!important;width:auto!important;max-width:calc(100% - 20px)!important;border:1px solid #24578a!important;border-radius:10px!important;}
:is(.cnui11-soop-ui.cnui-soop-mission,.x-risu-cnui11-soop-ui.x-risu-cnui-soop-mission),
:is(.cnui11-soop-ui.cnui-soop-fund,.x-risu-cnui11-soop-ui.x-risu-cnui-soop-fund),
:is(.cnui11-soop-ui.cnui-soop-sub-gift,.x-risu-cnui11-soop-ui.x-risu-cnui-soop-sub-gift){background:linear-gradient(145deg,#0c1f36,#0a1728)!important;border-color:#24578a!important;color:#eef6ff!important;}
:is(.cnui11-soop-ui.cnui-soop-mission,.x-risu-cnui11-soop-ui.x-risu-cnui-soop-mission) :is(.cnui-soop-premium-bar,.x-risu-cnui-soop-premium-bar),
:is(.cnui11-soop-ui.cnui-soop-fund,.x-risu-cnui11-soop-ui.x-risu-cnui-soop-fund) :is(.cnui-soop-premium-bar,.x-risu-cnui-soop-premium-bar){background:#0d2c4d!important;color:#7cc8ff!important;border-bottom-color:#1f4b78!important;}
:is(.cnui11-soop-ui.cnui-soop-mission,.x-risu-cnui11-soop-ui.x-risu-cnui-soop-mission) :is(.cnui-soop-premium-amount,.x-risu-cnui-soop-premium-amount),
:is(.cnui11-soop-ui.cnui-soop-fund,.x-risu-cnui11-soop-ui.x-risu-cnui-soop-fund) :is(.cnui-soop-premium-progress-label,.x-risu-cnui-soop-premium-progress-label) b{color:#49b3ff!important;}
:is(.cnui11-soop-ui.cnui-soop-fund,.x-risu-cnui11-soop-ui.x-risu-cnui-soop-fund) :is(.cnui-soop-premium-progress,.x-risu-cnui-soop-premium-progress) i{background:linear-gradient(90deg,#1d7ce0,#49b3ff)!important;}
:is(.cnui-soop-gift-symbol,.x-risu-cnui-soop-gift-symbol){background:#1d7ce0!important;color:#ffffff!important;}
:is(.cnui-soop-gift-line,.x-risu-cnui-soop-gift-line) b,:is(.cnui-soop-gift-line,.x-risu-cnui-soop-gift-line) em{color:#6ec3ff!important;}
/* 5. Wave 1 World Community Post Detail (.cnui-wc-detail) */
:is(.cnui-wc-rd-detail-post,.x-risu-cnui-wc-rd-detail-post){padding:14px 16px;border-bottom:1px solid #273238;}
:is(.cnui-wc-rd-detail-title,.x-risu-cnui-wc-rd-detail-title){margin:4px 0 10px!important;font-size:17px!important;font-weight:800!important;line-height:1.4!important;color:#ffffff!important;}
:is(.cnui-wc-rd-detail-body,.x-risu-cnui-wc-rd-detail-body){font-size:13.8px!important;line-height:1.65!important;color:#e3e8eb!important;margin-bottom:12px;}
:is(.cnui-wc-rd-comments,.x-risu-cnui-wc-rd-comments){padding:12px 16px 14px;background:#0e191c!important;display:flex;flex-direction:column;gap:12px;}
:is(.cnui-wc-rd-cmt-head,.x-risu-cnui-wc-rd-cmt-head){font-size:12px!important;font-weight:750!important;color:#93a5ae!important;padding-bottom:6px;border-bottom:1px solid #1f2b30;}
:is(.cnui-wc-rd-thread,.x-risu-cnui-wc-rd-thread){padding-bottom:10px;border-bottom:1px solid #1a262b;}
:is(.cnui-wc-rd-thread,.x-risu-cnui-wc-rd-thread):last-child{border-bottom:0;padding-bottom:0;}
:is(.cnui-wc-rd-op,.x-risu-cnui-wc-rd-op){display:inline-block;padding:0 5px;border-radius:3px;background:#0045ac!important;color:#ffffff!important;font-size:10px!important;font-weight:800!important;letter-spacing:.3px;}
:is(.cnui-wc-empty,.x-risu-cnui-wc-empty){font-size:12.5px!important;color:#8ba2ad!important;padding:6px 0;}
:is(.cnui-wc-4c-subj,.x-risu-cnui-wc-4c-subj){color:#0f0c5d!important;font-weight:800!important;font-size:13px!important;}
:is(.cnui-wc-ach-title,.x-risu-cnui-wc-ach-title){padding:9px 14px;background:#f4f0e8!important;border-bottom:1px solid #d4cfc7;font-size:15.5px!important;font-weight:800!important;color:#cc0000!important;line-height:1.4!important;}
:is(.cnui-wc-ach-post.cnui-wc-ach-op,.x-risu-cnui-wc-ach-post.x-risu-cnui-wc-ach-op){padding-bottom:12px;border-bottom:1px solid #c5bfb5;}
:is(.cnui-wc.cnui-wc-detail,.x-risu-cnui-wc.x-risu-cnui-wc-detail) :is(.cnui-mod-details,.x-risu-cnui-mod-details){margin:8px 14px 12px;}
@media(max-width:420px){
  :is(.cnui-wc-rd-post,.x-risu-cnui-wc-rd-post),:is(.cnui-wc-ach-list,.x-risu-cnui-wc-ach-list),:is(.cnui-wc-rd-detail-post,.x-risu-cnui-wc-rd-detail-post),:is(.cnui-wc-rd-comments,.x-risu-cnui-wc-rd-comments){padding:10px;}
  :is(.cnui-wc-4c-list,.x-risu-cnui-wc-4c-list){padding:8px;}
}
`;
