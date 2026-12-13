  // Optional 4-Model PNG Hardware Phone Bezel + PC/Tor Browser Frame + Mobile Board View CSS (x-risu- complete, lightweight)
  const PHONE_FRAME_CSS = `/* CNUI Optional PNG Phone Frame Structural Layout */
:is(.cnui-phone,.x-risu-cnui-phone){display:block;width:100%;max-width:372px;margin:14px auto 18px;box-sizing:border-box;text-align:left;content-visibility:auto;contain-intrinsic-size:auto 740px;contain:layout style paint;}
:is(.cnui-phone,.x-risu-cnui-phone) > :is(.cnui-phone-top,.x-risu-cnui-phone-top),:is(.cnui-phone,.x-risu-cnui-phone) > :is(.cnui-phone-bot,.x-risu-cnui-phone-bot){display:block;width:100%;box-sizing:border-box;line-height:0;font-size:0;}
:is(.cnui-phone,.x-risu-cnui-phone) > :is(.cnui-phone-mid,.x-risu-cnui-phone-mid){display:block;width:100%;box-sizing:border-box;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen){display:flex;flex-direction:column;width:100%;min-width:0;box-sizing:border-box;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:rgba(148,163,184,.35) transparent;border-radius:0;background:#11141c;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen)::-webkit-scrollbar{width:4px;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen)::-webkit-scrollbar-thumb{background:rgba(148,163,184,.35);border-radius:4px;}
:is(.cnui-phone.cnui-phone-iphone-new,.x-risu-cnui-phone.x-risu-cnui-phone-iphone-new) :is(.cnui-phone-screen,.x-risu-cnui-phone-screen){aspect-ratio:360/724;}
:is(.cnui-phone.cnui-phone-iphone-old,.x-risu-cnui-phone.x-risu-cnui-phone-iphone-old) :is(.cnui-phone-screen,.x-risu-cnui-phone-screen){aspect-ratio:358/610;}
:is(.cnui-phone.cnui-phone-galaxy-new,.x-risu-cnui-phone.x-risu-cnui-phone-galaxy-new) :is(.cnui-phone-screen,.x-risu-cnui-phone-screen){aspect-ratio:364/739;}
:is(.cnui-phone.cnui-phone-galaxy-old,.x-risu-cnui-phone.x-risu-cnui-phone-galaxy-old) :is(.cnui-phone-screen,.x-risu-cnui-phone-screen){aspect-ratio:360/683;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) > :is(.cnui-msg,.x-risu-cnui-msg,.cnui-mob,.x-risu-cnui-mob,.cnui-soc-card,.x-risu-cnui-soc-card,.cnui-ai,.x-risu-cnui-ai,.cnui-wc,.x-risu-cnui-wc,.cnui-sf,.x-risu-cnui-sf),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) > :is(.cnui-yt-live,.x-risu-cnui-yt-live,.cnui-yt-comments,.x-risu-cnui-yt-comments,.cnui-kick,.x-risu-cnui-kick,.cnui-tt,.x-risu-cnui-tt,.cnui-community,.x-risu-cnui-community),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) > :is(.cnui-krc,.x-risu-cnui-krc,.cnui-com,.x-risu-cnui-com,.cnui-fb,.x-risu-cnui-fb,.cnui-mail,.x-risu-cnui-mail,.cnui-dw,.x-risu-cnui-dw),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) > :is(.cnui-pt,.x-risu-cnui-pt,.cnui-md,.x-risu-cnui-md,.cnui-wk,.x-risu-cnui-wk,.cnui-sys,.x-risu-cnui-sys),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) > :is(.cnui-rt,.x-risu-cnui-rt,.cnui-bc,.x-risu-cnui-bc,.cnui-ps,.x-risu-cnui-ps,.cnui-lf,.x-risu-cnui-lf),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) > :is(.cnui11-soc-board,.x-risu-cnui11-soc-board,.cnui11-soc-feed,.x-risu-cnui11-soc-feed,.cnui12-panel,.x-risu-cnui12-panel),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) > :is(.cnui-chzzk-chat,.x-risu-cnui-chzzk-chat,.cnui-soop-chat,.x-risu-cnui-soop-chat,.cnui11-twitch-ui,.x-risu-cnui11-twitch-ui){margin:0!important;max-width:100%!important;width:100%!important;min-height:100%!important;flex:1 0 auto;display:flex!important;flex-direction:column!important;border-radius:0!important;border:0!important;box-shadow:none!important;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) > :is(.cnui-mob.cnui-mob-push,.x-risu-cnui-mob.x-risu-cnui-mob-push){flex:0 0 auto!important;min-height:0!important;flex-direction:row!important;margin:14px 10px auto!important;width:calc(100% - 20px)!important;border-radius:14px!important;border:1px solid rgba(255,255,255,.14)!important;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-mob-lock-hero,.x-risu-cnui-mob-lock-hero){padding:26px 16px 24px;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-mob-notif-list,.x-risu-cnui-mob-notif-list){padding-bottom:24px;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-mob-call-top,.x-risu-cnui-mob-call-top){padding-top:18px;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-mob-call-who,.x-risu-cnui-mob-call-who){margin-top:12px;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-mob-call-btns,.x-risu-cnui-mob-call-btns){margin-top:auto;padding:20px 0 26px;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) > :is(.cnui-msg,.x-risu-cnui-msg,.cnui-ai,.x-risu-cnui-ai){height:100%!important;overflow:hidden!important;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-msg-head,.x-risu-cnui-msg-head,.cnui-ai-head,.x-risu-cnui-ai-head,.cnui-ai-xbar,.x-risu-cnui-ai-xbar){flex-shrink:0;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-msg-body,.x-risu-cnui-msg-body,.cnui-ai-body,.x-risu-cnui-ai-body){flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(148,163,184,.35) transparent;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-msg-inputbar,.x-risu-cnui-msg-inputbar,.cnui-ai-foot,.x-risu-cnui-ai-foot){margin-top:auto;flex-shrink:0;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-sf-stage,.x-risu-cnui-sf-stage){flex:1 0 auto;min-height:430px;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-sf-visual,.x-risu-cnui-sf-visual){flex:1 0 auto;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-com-kbar,.x-risu-cnui-com-kbar,.cnui-com-pbar,.x-risu-cnui-com-pbar){margin-top:auto;flex-shrink:0;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-yt-live-rows,.x-risu-cnui-yt-live-rows,.cnui-chzzk-rows,.x-risu-cnui-chzzk-rows,.cnui-tw-rows,.x-risu-cnui-tw-rows){flex:1 0 auto;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-yt-live-foot,.x-risu-cnui-yt-live-foot,.cnui-kick-foot,.x-risu-cnui-kick-foot,.cnui-tt-foot,.x-risu-cnui-tt-foot),
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-chzzk-chat-input,.x-risu-cnui-chzzk-chat-input,.cnui-soop-bottom,.x-risu-cnui-soop-bottom,.cnui-tw-bottom,.x-risu-cnui-tw-bottom){margin-top:auto;flex-shrink:0;}
:is(.cnui-phone,.x-risu-cnui-phone):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)),
:is(.cnui-phone,.x-risu-cnui-phone):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)){contain:none!important;overflow:visible!important;}
:is(.cnui-phone,.x-risu-cnui-phone):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)) :is(.cnui-phone-screen,.x-risu-cnui-phone-screen),
:is(.cnui-phone,.x-risu-cnui-phone):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)) :is(.cnui-phone-screen,.x-risu-cnui-phone-screen){overflow:visible!important;}
@media(max-width:440px){:is(.cnui-phone,.x-risu-cnui-phone){max-width:100%;margin:10px auto 14px;}}
/* CNUI Optional PC / OS / Tor Browser External Frame */
:is(.cnui-pcframe,.x-risu-cnui-pcframe){display:block;width:100%;max-width:100%;margin:14px auto 18px;box-sizing:border-box;text-align:left;border-radius:10px;overflow:hidden;border:1px solid #2e333c;background:#1e2024;color:#e6e8ec;box-shadow:0 4px 10px rgba(0,0,0,.24);font-family:system-ui,-apple-system,'Malgun Gothic','Apple SD Gothic Neo',sans-serif;font-size:13px;line-height:1.45;content-visibility:auto;contain-intrinsic-size:auto 280px;contain:layout style paint;}
:is(.cnui-pcframe,.x-risu-cnui-pcframe) *{box-sizing:border-box;}
:is(.cnui-pcframe,.x-risu-cnui-pcframe) :is(.cnui-sp,.x-risu-cnui-sp){width:14px;height:14px;}
:is(.cnui-pcframe-body,.x-risu-cnui-pcframe-body){display:block;width:100%;min-width:0;overflow:hidden;}
:is(.cnui-pcframe-body,.x-risu-cnui-pcframe-body) > :is(.cnui-msg,.x-risu-cnui-msg,.cnui-mob,.x-risu-cnui-mob,.cnui-soc-card,.x-risu-cnui-soc-card,.cnui-ai,.x-risu-cnui-ai,.cnui-wc,.x-risu-cnui-wc,.cnui-sf,.x-risu-cnui-sf){margin:0!important;max-width:100%!important;width:100%!important;border-radius:0!important;border-left:0!important;border-right:0!important;box-shadow:none!important;}
:is(.cnui-pcframe-body,.x-risu-cnui-pcframe-body) > :is(.cnui-yt-live,.x-risu-cnui-yt-live,.cnui-yt-comments,.x-risu-cnui-yt-comments,.cnui-kick,.x-risu-cnui-kick,.cnui-tt,.x-risu-cnui-tt,.cnui-community,.x-risu-cnui-community){margin:0!important;max-width:100%!important;width:100%!important;border-radius:0!important;border-left:0!important;border-right:0!important;box-shadow:none!important;}
:is(.cnui-pcframe-body,.x-risu-cnui-pcframe-body) > :is(.cnui-krc,.x-risu-cnui-krc,.cnui-com,.x-risu-cnui-com,.cnui11-soc-board,.x-risu-cnui11-soc-board,.cnui11-soc-feed,.x-risu-cnui11-soc-feed,.cnui12-panel,.x-risu-cnui12-panel){margin:0!important;max-width:100%!important;width:100%!important;border-radius:0!important;border-left:0!important;border-right:0!important;box-shadow:none!important;}
:is(.cnui-pcframe-body,.x-risu-cnui-pcframe-body) > :is(.cnui-fb,.x-risu-cnui-fb,.cnui-mail,.x-risu-cnui-mail,.cnui-dw,.x-risu-cnui-dw,.cnui-pt,.x-risu-cnui-pt,.cnui-md,.x-risu-cnui-md,.cnui-wk,.x-risu-cnui-wk,.cnui-sys,.x-risu-cnui-sys){margin:0!important;max-width:100%!important;width:100%!important;border-radius:0!important;border:0!important;box-shadow:none!important;}
:is(.cnui-pcframe-body,.x-risu-cnui-pcframe-body) > :is(.cnui-rt,.x-risu-cnui-rt,.cnui-bc,.x-risu-cnui-bc,.cnui-ps,.x-risu-cnui-ps,.cnui-lf,.x-risu-cnui-lf){margin:0!important;max-width:100%!important;width:100%!important;border-radius:0!important;border:0!important;box-shadow:none!important;}
:is(.cnui-pcframe-body,.x-risu-cnui-pcframe-body) > :is(.cnui-chzzk-chat,.x-risu-cnui-chzzk-chat,.cnui-soop-chat,.x-risu-cnui-soop-chat,.cnui11-twitch-ui,.x-risu-cnui11-twitch-ui){margin:0!important;max-width:100%!important;width:100%!important;border-radius:0!important;border-left:0!important;border-right:0!important;box-shadow:none!important;}
:is(.cnui-pcframe,.x-risu-cnui-pcframe):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)){contain:none!important;overflow:visible!important;}
:is(.cnui-pcframe,.x-risu-cnui-pcframe):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)){contain:none!important;overflow:visible!important;}
:is(.cnui-pcframe,.x-risu-cnui-pcframe):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)) :is(.cnui-pcframe-body,.x-risu-cnui-pcframe-body){overflow:visible!important;}
:is(.cnui-pcframe,.x-risu-cnui-pcframe):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)) :is(.cnui-pcframe-body,.x-risu-cnui-pcframe-body){overflow:visible!important;}
:is(.cnui-pcframe-tabs,.x-risu-cnui-pcframe-tabs){display:flex;align-items:flex-end;justify-content:space-between;gap:6px;padding:6px 8px 0;background:#202124;min-height:34px;line-height:1.2;}
:is(.cnui-pcframe-tabs,.x-risu-cnui-pcframe-tabs) > p{margin:0!important;display:inline-flex!important;align-items:center!important;}
:is(.cnui-pcframe-tab,.x-risu-cnui-pcframe-tab){display:inline-flex;align-items:center;gap:6px;max-width:72%;padding:6px 12px;background:#35363a;color:#e8eaed;font-size:12px;font-weight:600;line-height:1.3;border-radius:8px 8px 0 0;min-width:0;}
:is(.cnui-pcframe-tab-text,.x-risu-cnui-pcframe-tab-text){overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}
:is(.cnui-pcframe-winctrl,.x-risu-cnui-pcframe-winctrl){margin:0 0 0 auto!important;display:inline-flex;align-items:center;gap:2px;font-size:12px;line-height:1;color:#9aa0a6;align-self:center;padding-bottom:3px;flex-shrink:0;user-select:none;}
:is(.cnui-pcframe-winctrl,.x-risu-cnui-pcframe-winctrl) > span{display:inline-flex;align-items:center;justify-content:center;width:24px;height:22px;border-radius:4px;}
:is(.cnui-pcframe-close,.x-risu-cnui-pcframe-close){color:#f0a8a8;}
:is(.cnui-pcframe-addrbar,.x-risu-cnui-pcframe-addrbar){display:flex;align-items:center;gap:8px;padding:6px 10px;background:#35363a;border-bottom:1px solid #484a50;}
:is(.cnui-pcframe-nav,.x-risu-cnui-pcframe-nav){display:inline-flex;align-items:center;gap:7px;color:#9aa0a6;font-size:14px;line-height:1;flex-shrink:0;user-select:none;}
:is(.cnui-pcframe-url,.x-risu-cnui-pcframe-url){flex:1;min-width:0;display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:#202124;border:1px solid #45474d;color:#d8dce2;font-size:12px;}
:is(.cnui-pcframe-url-text,.x-risu-cnui-pcframe-url-text){overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11.5px;min-width:0;}
:is(.cnui-pcframe.cnui-pcframe-win,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-win){border-color:#333842;background:#202020;border-radius:8px;}
:is(.cnui-pcframe.cnui-pcframe-win,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-win) :is(.cnui-pcframe-titlebar,.x-risu-cnui-pcframe-titlebar){display:flex;align-items:center;gap:8px;padding:7px 10px;background:#1f1f1f;border-bottom:1px solid #303030;color:#f3f3f3;font-size:12px;font-weight:600;}
:is(.cnui-pcframe-title,.x-risu-cnui-pcframe-title){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.35;}
:is(.cnui-pcframe.cnui-pcframe-mac,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-mac){border-color:#3a3a3c;background:#1e1e1e;border-radius:11px;}
:is(.cnui-pcframe.cnui-pcframe-mac,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-mac) :is(.cnui-pcframe-titlebar,.x-risu-cnui-pcframe-titlebar){display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:#2c2c2e;border-bottom:1px solid #3d3d40;color:#ebebef;font-size:12px;font-weight:600;}
:is(.cnui-pcframe.cnui-pcframe-mac,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-mac) :is(.cnui-pcframe-title,.x-risu-cnui-pcframe-title){text-align:center;}
:is(.cnui-pcframe-dots,.x-risu-cnui-pcframe-dots){display:inline-flex;align-items:center;gap:6px;flex-shrink:0;}
:is(.cnui-pcframe-dot,.x-risu-cnui-pcframe-dot){display:inline-block;width:11px;height:11px;border-radius:50%;}
:is(.cnui-pcframe-dot.cnui-pcframe-dot-r,.x-risu-cnui-pcframe-dot.x-risu-cnui-pcframe-dot-r){background:#ff5f56;}
:is(.cnui-pcframe-dot.cnui-pcframe-dot-y,.x-risu-cnui-pcframe-dot.x-risu-cnui-pcframe-dot-y){background:#ffbd2e;}
:is(.cnui-pcframe-dot.cnui-pcframe-dot-g,.x-risu-cnui-pcframe-dot.x-risu-cnui-pcframe-dot-g){background:#27c93f;}
:is(.cnui-pcframe-spacer,.x-risu-cnui-pcframe-spacer){width:45px;flex-shrink:0;}
:is(.cnui-pcframe.cnui-pcframe-tor,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-tor){border-color:#4c2d73;background:#171123;}
:is(.cnui-pcframe.cnui-pcframe-tor,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-tor) :is(.cnui-pcframe-tabs,.x-risu-cnui-pcframe-tabs){background:#1b122b;}
:is(.cnui-pcframe.cnui-pcframe-tor,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-tor) :is(.cnui-pcframe-tab,.x-risu-cnui-pcframe-tab){background:#2b1c42;color:#ede7f6;}
:is(.cnui-pcframe.cnui-pcframe-tor,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-tor) :is(.cnui-pcframe-addrbar,.x-risu-cnui-pcframe-addrbar){background:#2b1c42;border-bottom-color:#49316b;}
:is(.cnui-pcframe.cnui-pcframe-tor,.x-risu-cnui-pcframe.x-risu-cnui-pcframe-tor) :is(.cnui-pcframe-url,.x-risu-cnui-pcframe-url){background:#140d21;border-color:#6b46a3;color:#d8b4fe;}
:is(.cnui-pcframe-tor-badge,.x-risu-cnui-pcframe-tor-badge){display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:#3a235e;border:1px solid #6b46a3;color:#e9d5ff;font-size:11px;line-height:1.2;font-weight:700;flex-shrink:0;}
:is(.cnui-tor-circuit,.x-risu-cnui-tor-circuit){display:block;background:#1f1530;border-bottom:1px solid #3d285c;font-size:11.5px;color:#d6c8eb;}
:is(.cnui-tor-circuit-btn,.x-risu-cnui-tor-circuit-btn){list-style:none;cursor:pointer;padding:6px 12px;color:#c4b5fd;font-weight:600;display:flex;align-items:center;gap:6px;user-select:none;}
:is(.cnui-tor-circuit-btn,.x-risu-cnui-tor-circuit-btn)::-webkit-details-marker{display:none;}
:is(.cnui-tor-circuit-btn,.x-risu-cnui-tor-circuit-btn)::before{content:'▸';font-size:10px;color:#a78bfa;}
:is(.cnui-tor-circuit,.x-risu-cnui-tor-circuit)[open] > :is(.cnui-tor-circuit-btn,.x-risu-cnui-tor-circuit-btn)::before{content:'▾';}
:is(.cnui-tor-circuit-body,.x-risu-cnui-tor-circuit-body){padding:7px 12px 9px;background:#160e24;border-top:1px solid #32204d;display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:11px;color:#e2d9f3;line-height:1.5;}
:is(.cnui-tor-hop,.x-risu-cnui-tor-hop){display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:5px;background:#291a42;border:1px solid #4b3170;color:#f3e8ff;}
:is(.cnui-tor-hop,.x-risu-cnui-tor-hop) b{color:#c4b5fd;font-weight:700;}
:is(.cnui-tor-arrow,.x-risu-cnui-tor-arrow){color:#9f7aea;font-weight:700;}
/* CNUI Mobile 2-Line Board Card Transform (.cnui-view-mobile / .cnui-phone-screen / auto @ <=600px) */
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-board-overflow,.x-risu-cnui11-soc-board-overflow){overflow-x:hidden!important;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table){display:block!important;width:100%!important;min-width:0!important;table-layout:auto!important;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) thead{display:none!important;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody{display:block!important;width:100%!important;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody tr{display:flex!important;flex-wrap:wrap!important;align-items:baseline!important;gap:3px 6px!important;width:100%!important;padding:9px 11px!important;box-sizing:border-box!important;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody tr::after{content:'';order:3;flex:0 0 100%;height:0;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody td{display:inline-flex!important;align-items:center!important;order:4;width:auto!important;min-width:0!important;padding:0!important;border:0!important;text-align:left!important;font-size:11px!important;line-height:1.4!important;opacity:.82;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-post-id,.x-risu-cnui11-soc-post-id){display:none!important;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-post-tag,.x-risu-cnui11-soc-post-tag){order:1!important;flex:0 0 auto!important;font-size:11px!important;opacity:.9!important;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-post-title,.x-risu-cnui11-soc-post-title){order:2!important;flex:1 1 0%!important;display:block!important;padding-left:0!important;font-size:13px!important;line-height:1.45!important;opacity:1!important;overflow-wrap:break-word!important;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-post-time,.x-risu-cnui11-soc-post-time)::before{content:'·';margin-right:6px;opacity:.6;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody td:nth-last-child(2)::before{content:'· 조회 ';opacity:.75;}
:is(.cnui-view-mobile,.x-risu-cnui-view-mobile,.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody td:nth-last-child(1)::before{content:'· 추천 ';opacity:.75;}
@media (max-width: 600px){
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-board-overflow,.x-risu-cnui11-soc-board-overflow){overflow-x:hidden!important;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table){display:block!important;width:100%!important;min-width:0!important;table-layout:auto!important;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) thead{display:none!important;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody{display:block!important;width:100%!important;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody tr{display:flex!important;flex-wrap:wrap!important;align-items:baseline!important;gap:3px 6px!important;width:100%!important;padding:9px 11px!important;box-sizing:border-box!important;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody tr::after{content:'';order:3;flex:0 0 100%;height:0;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody td{display:inline-flex!important;align-items:center!important;order:4;width:auto!important;min-width:0!important;padding:0!important;border:0!important;text-align:left!important;font-size:11px!important;line-height:1.4!important;opacity:.82;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-post-id,.x-risu-cnui11-soc-post-id){display:none!important;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-post-tag,.x-risu-cnui11-soc-post-tag){order:1!important;flex:0 0 auto!important;font-size:11px!important;opacity:.9!important;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-post-title,.x-risu-cnui11-soc-post-title){order:2!important;flex:1 1 0%!important;display:block!important;padding-left:0!important;font-size:13px!important;line-height:1.45!important;opacity:1!important;overflow-wrap:break-word!important;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-post-time,.x-risu-cnui11-soc-post-time)::before{content:'·';margin-right:6px;opacity:.6;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody td:nth-last-child(2)::before{content:'· 조회 ';opacity:.75;}
:is(.cnui-view-auto,.x-risu-cnui-view-auto) :is(.cnui11-soc-board-table,.x-risu-cnui11-soc-board-table,.cnui11-soc-fm-table,.x-risu-cnui11-soc-fm-table) tbody td:nth-last-child(1)::before{content:'· 추천 ';opacity:.75;}
}
`;
