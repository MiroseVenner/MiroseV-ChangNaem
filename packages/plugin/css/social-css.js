  const SOCIAL_CSS = `/* Phase 1.9-C: SNS (Instagram, X) & Adult/Subscription (Patreon, RPlay, Pornhub, OnlyFans) — Full x-risu- selectors */
:is(.cnui-soc-card,.x-risu-cnui-soc-card){display:block;position:relative;width:100%;max-width:560px;box-sizing:border-box;margin:16px auto 20px;border-radius:14px;overflow:hidden;border:1px solid #2b2f36;background:#0e0f12!important;color:#eef1f5!important;font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.5!important;text-align:left!important;overflow-wrap:break-word;}
:is(.cnui-soc-card,.x-risu-cnui-soc-card) *{box-sizing:border-box;font-family:inherit!important;text-shadow:none!important;}
:is(.cnui-soc-head,.x-risu-cnui-soc-head){display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 15px;border-bottom:1px solid rgba(255,255,255,.09);background:#15171c!important;}
:is(.cnui-soc-brand,.x-risu-cnui-soc-brand){display:inline-flex;align-items:center;gap:8px;min-width:0;}
:is(.cnui-soc-brand,.x-risu-cnui-soc-brand) strong{font-size:14.5px!important;font-weight:800!important;color:#ffffff!important;}
:is(.cnui-soc-topic,.x-risu-cnui-soc-topic){font-size:11.5px!important;color:#9aa3b2!important;font-weight:600!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
:is(.cnui-soc-sbar,.x-risu-cnui-soc-sbar){padding:7px 15px;background:#1a1d24!important;border-bottom:1px solid rgba(255,255,255,.08);font-size:12px!important;color:#9aa3b2!important;}
:is(.cnui-soc-sbar,.x-risu-cnui-soc-sbar) b{color:#58b4ff!important;}
:is(.cnui-soc-av,.x-risu-cnui-soc-av){display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;flex:0 0 36px;border-radius:50%;color:#ffffff!important;font-size:14px!important;font-weight:800!important;}
:is(.cnui-soc-av.cnui-soc-av-sm,.x-risu-cnui-soc-av.x-risu-cnui-soc-av-sm){width:30px;height:30px;flex:0 0 30px;font-size:12px!important;}
:is(.cnui-soc-av.cnui-soc-av-ig,.x-risu-cnui-soc-av.x-risu-cnui-soc-av-ig){width:32px;height:32px;flex:0 0 32px;font-size:12.5px!important;border:2px solid #e4405f;}
:is(.cnui-soc-hit,.x-risu-cnui-soc-hit){background:rgba(29,155,240,.28)!important;color:#ffffff!important;padding:0 3px;border-radius:3px;}
:is(.cnui-soc-tag,.x-risu-cnui-soc-tag),:is(.cnui-soc-mention,.x-risu-cnui-soc-mention){color:#4ea8ff!important;font-weight:600!important;}
:is(.cnui-soc-media,.x-risu-cnui-soc-media){display:flex;align-items:center;gap:10px;margin:8px 0;padding:18px 14px;border-radius:10px;background:linear-gradient(135deg,#1d222c,#141820)!important;border:1px solid #2f3644;color:#d6deeb!important;font-size:12.5px!important;font-weight:600!important;}
:is(.cnui-soc-quote,.x-risu-cnui-soc-quote){margin:8px 0;padding:9px 12px;border-radius:10px;border:1px solid #2f3336;background:#111317!important;}
:is(.cnui-soc-quote,.x-risu-cnui-soc-quote) b{display:block;font-size:12px!important;color:#e7e9ea!important;margin-bottom:3px;}
:is(.cnui-soc-quote,.x-risu-cnui-soc-quote) p{margin:0!important;font-size:12.5px!important;color:#c2c9d1!important;line-height:1.45!important;}
/* Instagram */
:is(.cnui-soc-card.cnui-soc-ig,.x-risu-cnui-soc-card.x-risu-cnui-soc-ig){max-width:460px;background:#000000!important;border-color:#262626;}
:is(.cnui-soc-head.cnui-soc-head-ig,.x-risu-cnui-soc-head.x-risu-cnui-soc-head-ig){background:#0a0a0a!important;border-bottom-color:#262626;}
:is(.cnui-soc-ig-post,.x-risu-cnui-soc-ig-post){padding:12px 14px;border-bottom:1px solid #262626;}
:is(.cnui-soc-ig-post,.x-risu-cnui-soc-ig-post):last-child{border-bottom:0;}
:is(.cnui-soc-ig-top,.x-risu-cnui-soc-ig-top){display:flex;align-items:center;gap:10px;margin-bottom:8px;}
:is(.cnui-soc-ig-who,.x-risu-cnui-soc-ig-who){flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25!important;}
:is(.cnui-soc-ig-who,.x-risu-cnui-soc-ig-who) strong{display:inline-flex;align-items:center;gap:4px;font-size:13px!important;font-weight:750!important;color:#ffffff!important;}
:is(.cnui-soc-ig-who,.x-risu-cnui-soc-ig-who) strong :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
:is(.cnui-soc-ig-who,.x-risu-cnui-soc-ig-who) span{font-size:11px!important;color:#a8a8a8!important;}
:is(.cnui-soc-ig-follow,.x-risu-cnui-soc-ig-follow){padding:4px 10px;border-radius:7px;background:#0095f6!important;color:#ffffff!important;font-size:11.5px!important;font-weight:700!important;}
:is(.cnui-soc-ig-acts,.x-risu-cnui-soc-ig-acts){display:flex;align-items:center;justify-content:space-between;padding:7px 0 5px;}
:is(.cnui-soc-ig-act-l,.x-risu-cnui-soc-ig-act-l){display:inline-flex;align-items:center;gap:14px;}
:is(.cnui-soc-ig-acts,.x-risu-cnui-soc-ig-acts) :is(.cnui-sp,.x-risu-cnui-sp){width:18px!important;height:18px!important;}
:is(.cnui-soc-ig-likes,.x-risu-cnui-soc-ig-likes){font-size:12.5px!important;font-weight:750!important;color:#ffffff!important;margin-bottom:4px;}
:is(.cnui-soc-ig-cap,.x-risu-cnui-soc-ig-cap){font-size:13px!important;color:#f5f5f5!important;line-height:1.5!important;white-space:pre-wrap;}
:is(.cnui-soc-ig-cap,.x-risu-cnui-soc-ig-cap) b{color:#ffffff!important;margin-right:4px;}
:is(.cnui-soc-replies,.x-risu-cnui-soc-replies){margin-top:7px;}
:is(.cnui-soc-replies-btn,.x-risu-cnui-soc-replies-btn){cursor:pointer;list-style:none;font-size:12px!important;color:#a8a8a8!important;font-weight:600!important;user-select:none;}
:is(.cnui-soc-replies-btn,.x-risu-cnui-soc-replies-btn)::-webkit-details-marker{display:none;}
:is(.cnui-soc-replies-list,.x-risu-cnui-soc-replies-list){margin-top:5px;padding-left:10px;border-left:2px solid #262626;display:flex;flex-direction:column;gap:4px;}
:is(.cnui-soc-ig-reply,.x-risu-cnui-soc-ig-reply){font-size:12.5px!important;color:#e5e5e5!important;}
:is(.cnui-soc-ig-reply,.x-risu-cnui-soc-ig-reply) b{color:#ffffff!important;margin-right:5px;}
/* X (Twitter) */
:is(.cnui-soc-card.cnui-soc-x,.x-risu-cnui-soc-card.x-risu-cnui-soc-x){background:#000000!important;border-color:#2f3336;}
:is(.cnui-soc-head.cnui-soc-head-x,.x-risu-cnui-soc-head.x-risu-cnui-soc-head-x){background:#000000!important;border-bottom-color:#2f3336;}
:is(.cnui-soc-x-mark,.x-risu-cnui-soc-x-mark){font-size:19px!important;color:#ffffff!important;font-weight:900!important;line-height:1;}
:is(.cnui-soc-x-item,.x-risu-cnui-soc-x-item){display:flex;align-items:flex-start;gap:10px;padding:13px 15px;border-bottom:1px solid #2f3336;}
:is(.cnui-soc-x-item,.x-risu-cnui-soc-x-item):last-child{border-bottom:0;}
:is(.cnui-soc-x-item.cnui-soc-x-reply,.x-risu-cnui-soc-x-item.x-risu-cnui-soc-x-reply){padding-left:32px;background:#07090d!important;}
:is(.cnui-soc-x-main,.x-risu-cnui-soc-x-main){flex:1;min-width:0;}
:is(.cnui-soc-x-meta,.x-risu-cnui-soc-x-meta){display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:4px;}
:is(.cnui-soc-x-meta,.x-risu-cnui-soc-x-meta) strong{font-size:13.5px!important;font-weight:800!important;color:#f7f9f9!important;}
:is(.cnui-soc-x-meta,.x-risu-cnui-soc-x-meta) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
:is(.cnui-soc-x-meta,.x-risu-cnui-soc-x-meta) span{font-size:12px!important;color:#71767b!important;}
:is(.cnui-soc-x-body,.x-risu-cnui-soc-x-body){font-size:13.5px!important;line-height:1.55!important;color:#e7e9ea!important;white-space:pre-wrap;}
:is(.cnui-soc-x-bar,.x-risu-cnui-soc-x-bar){display:flex;align-items:center;justify-content:space-between;max-width:340px;margin-top:9px;font-size:12px!important;color:#71767b!important;}
:is(.cnui-soc-x-bar,.x-risu-cnui-soc-x-bar) span{display:inline-flex;align-items:center;gap:4px;}
:is(.cnui-soc-x-bar,.x-risu-cnui-soc-x-bar) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
:is(.cnui-soc-x-div,.x-risu-cnui-soc-x-div){padding:7px 15px;background:#0d1014!important;border-bottom:1px solid #2f3336;font-size:12px!important;font-weight:700!important;color:#8b98a5!important;}
/* Adult & Subscription 4 Platforms */
:is(.cnui-soc-hero,.x-risu-cnui-soc-hero){padding:12px 15px;border-bottom:1px solid rgba(255,255,255,.08);}
:is(.cnui-soc-hero-row,.x-risu-cnui-soc-hero-row){display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}
:is(.cnui-soc-hero-row,.x-risu-cnui-soc-hero-row) strong{font-size:14.5px!important;font-weight:800!important;color:#ffffff!important;}
:is(.cnui-soc-pill,.x-risu-cnui-soc-pill){display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11px!important;font-weight:800!important;}
:is(.cnui-soc-pill,.x-risu-cnui-soc-pill) :is(.cnui-sp,.x-risu-cnui-sp){width:13px!important;height:13px!important;}
/* Patreon */
:is(.cnui-soc-card.cnui-soc-patreon,.x-risu-cnui-soc-card.x-risu-cnui-soc-patreon){background:#141416!important;border-color:#442327;}
:is(.cnui-soc-head.cnui-soc-head-patreon,.x-risu-cnui-soc-head.x-risu-cnui-soc-head-patreon){background:#221316!important;border-bottom-color:#4a2429;}
:is(.cnui-soc-pill.cnui-soc-pill-pat,.x-risu-cnui-soc-pill.x-risu-cnui-soc-pill-pat){background:#ff424d!important;color:#ffffff!important;}
/* RPlay */
:is(.cnui-soc-card.cnui-soc-rplay,.x-risu-cnui-soc-card.x-risu-cnui-soc-rplay){background:#12131a!important;border-color:#3a2334;}
:is(.cnui-soc-head.cnui-soc-head-rplay,.x-risu-cnui-soc-head.x-risu-cnui-soc-head-rplay){background:#1d1522!important;}
:is(.cnui-soc-rplay-player,.x-risu-cnui-soc-rplay-player){display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:10px;background:#1c1d27!important;border:1px solid #352b40;}
:is(.cnui-soc-rplay-info,.x-risu-cnui-soc-rplay-info){flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;}
:is(.cnui-soc-rplay-info,.x-risu-cnui-soc-rplay-info) strong{font-size:13.5px!important;color:#ffffff!important;}
:is(.cnui-soc-rplay-track,.x-risu-cnui-soc-rplay-track){width:100%;height:5px;border-radius:999px;background:#323548!important;overflow:hidden;}
:is(.cnui-soc-rplay-track,.x-risu-cnui-soc-rplay-track) i{display:block;height:100%;background:#fb6b91!important;border-radius:999px;}
:is(.cnui-soc-rplay-dur,.x-risu-cnui-soc-rplay-dur){font-size:11.5px!important;color:#c7b8d6!important;font-weight:700!important;}
:is(.cnui-soc-rplay-tags,.x-risu-cnui-soc-rplay-tags){display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}
:is(.cnui-soc-rplay-tag,.x-risu-cnui-soc-rplay-tag){padding:2px 8px;border-radius:999px;background:rgba(251,107,145,.16)!important;color:#ff94b2!important;font-size:11px!important;font-weight:700!important;}
/* Pornhub */
:is(.cnui-soc-card.cnui-soc-pornhub,.x-risu-cnui-soc-card.x-risu-cnui-soc-pornhub){background:#0e0e0e!important;border-color:#3a2b12;}
:is(.cnui-soc-head.cnui-soc-head-pornhub,.x-risu-cnui-soc-head.x-risu-cnui-soc-head-pornhub){background:#161616!important;border-bottom-color:#2e2e2e;}
:is(.cnui-soc-ph-logo,.x-risu-cnui-soc-ph-logo){font-size:15px!important;font-weight:900!important;color:#ffffff!important;}
:is(.cnui-soc-ph-logo,.x-risu-cnui-soc-ph-logo) b{display:inline-block;margin-left:2px;padding:1px 5px;border-radius:4px;background:#ff9000!important;color:#000000!important;}
:is(.cnui-soc-pill.cnui-soc-pill-ph,.x-risu-cnui-soc-pill.x-risu-cnui-soc-pill-ph){background:#262626!important;color:#ff9000!important;border:1px solid #ff9000;}
:is(.cnui-soc-ph-rate,.x-risu-cnui-soc-ph-rate){display:flex;align-items:center;gap:10px;margin-top:8px;font-size:12px!important;color:#cccccc!important;}
:is(.cnui-soc-ph-rate,.x-risu-cnui-soc-ph-rate) span{display:inline-flex;align-items:center;gap:4px;}
:is(.cnui-soc-ph-rate,.x-risu-cnui-soc-ph-rate) b{color:#ff9000!important;}
:is(.cnui-soc-ph-bar,.x-risu-cnui-soc-ph-bar){flex:1;height:5px;border-radius:999px;background:#2a2a2a!important;overflow:hidden;}
:is(.cnui-soc-ph-bar,.x-risu-cnui-soc-ph-bar) i{display:block;height:100%;background:#ff9000!important;}
/* OnlyFans */
:is(.cnui-soc-card.cnui-soc-onlyfans,.x-risu-cnui-soc-card.x-risu-cnui-soc-onlyfans){background:#0c151d!important;border-color:#18455e;}
:is(.cnui-soc-head.cnui-soc-head-onlyfans,.x-risu-cnui-soc-head.x-risu-cnui-soc-head-onlyfans){background:#0f202e!important;border-bottom-color:#1b455e;}
:is(.cnui-soc-pill.cnui-soc-pill-of,.x-risu-cnui-soc-pill.x-risu-cnui-soc-pill-of){background:#00aff0!important;color:#05131d!important;}
/* Shared Sub-item Comments */
:is(.cnui-soc-sub-item,.x-risu-cnui-soc-sub-item){display:flex;align-items:flex-start;gap:10px;padding:11px 15px;border-bottom:1px solid rgba(255,255,255,.07);}
:is(.cnui-soc-sub-item,.x-risu-cnui-soc-sub-item):last-child{border-bottom:0;}
:is(.cnui-soc-sub-item.cnui-soc-sub-reply,.x-risu-cnui-soc-sub-item.x-risu-cnui-soc-sub-reply){padding-left:38px;background:rgba(255,255,255,.03)!important;}
:is(.cnui-soc-sub-main,.x-risu-cnui-soc-sub-main){flex:1;min-width:0;}
:is(.cnui-soc-sub-meta,.x-risu-cnui-soc-sub-meta){display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;}
:is(.cnui-soc-sub-meta,.x-risu-cnui-soc-sub-meta) strong{font-size:13px!important;font-weight:750!important;color:#ffffff!important;}
:is(.cnui-soc-mini-chip,.x-risu-cnui-soc-mini-chip){display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border-radius:999px;background:rgba(255,255,255,.1)!important;color:#e5e7eb!important;font-size:10.5px!important;font-weight:700!important;}
:is(.cnui-soc-mini-chip,.x-risu-cnui-soc-mini-chip) :is(.cnui-sp,.x-risu-cnui-sp){width:11px!important;height:11px!important;}
:is(.cnui-soc-mini-chip.cnui-soc-chip-lock,.x-risu-cnui-soc-mini-chip.x-risu-cnui-soc-chip-lock){background:rgba(246,210,122,.18)!important;color:#f6d27a!important;}
:is(.cnui-soc-mini-chip.cnui-soc-chip-tip,.x-risu-cnui-soc-mini-chip.x-risu-cnui-soc-chip-tip){background:rgba(0,175,240,.2)!important;color:#5fd4ff!important;}
:is(.cnui-soc-sub-body,.x-risu-cnui-soc-sub-body){font-size:13px!important;color:#e8ecf2!important;line-height:1.5!important;white-space:pre-wrap;}
:is(.cnui-soc-sub-acts,.x-risu-cnui-soc-sub-acts){display:flex;align-items:center;gap:14px;margin-top:6px;font-size:11.5px!important;color:#9aa3b2!important;}
:is(.cnui-soc-sub-acts,.x-risu-cnui-soc-sub-acts) span{display:inline-flex;align-items:center;gap:4px;}
:is(.cnui-soc-sub-acts,.x-risu-cnui-soc-sub-acts) :is(.cnui-sp,.x-risu-cnui-sp){width:13px!important;height:13px!important;}
/* Wave 1 Post Detail Views (Instagram, X, Patreon, OnlyFans, RPlay) */
:is(.cnui-soc-ig-loc,.x-risu-cnui-soc-ig-loc){font-size:11px!important;color:#c7c7c7!important;font-weight:600!important;}
:is(.cnui-soc-ig-stamp,.x-risu-cnui-soc-ig-stamp){margin-top:6px;font-size:11px!important;color:#8e8e8e!important;}
:is(.cnui-soc-replies.cnui-soc-ig-cmts,.x-risu-cnui-soc-replies.x-risu-cnui-soc-ig-cmts){margin-top:10px;padding-top:8px;border-top:1px solid #262626;}
:is(.cnui-soc-ig-reply.is-reply,.x-risu-cnui-soc-ig-reply.x-risu-is-reply){padding-left:14px;margin-top:2px;border-left:2px solid #333333;}
:is(.cnui-soc-ig-reply-line,.x-risu-cnui-soc-ig-reply-line){display:block;line-height:1.45!important;}
:is(.cnui-soc-ig-reply-line,.x-risu-cnui-soc-ig-reply-line) :is(.cnui-sp,.x-risu-cnui-sp){width:13px!important;height:13px!important;vertical-align:-2px;margin-right:4px;}
:is(.cnui-soc-x-detail,.x-risu-cnui-soc-x-detail){padding:14px 16px 12px;border-bottom:1px solid #2f3336;}
:is(.cnui-soc-x-detail-top,.x-risu-cnui-soc-x-detail-top){display:flex;align-items:center;gap:10px;margin-bottom:12px;}
:is(.cnui-soc-x-detail-who,.x-risu-cnui-soc-x-detail-who){flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25!important;}
:is(.cnui-soc-x-detail-who,.x-risu-cnui-soc-x-detail-who) strong{display:inline-flex;align-items:center;gap:4px;font-size:14.5px!important;font-weight:800!important;color:#f7f9f9!important;}
:is(.cnui-soc-x-detail-who,.x-risu-cnui-soc-x-detail-who) strong :is(.cnui-sp,.x-risu-cnui-sp){width:15px!important;height:15px!important;}
:is(.cnui-soc-x-detail-who,.x-risu-cnui-soc-x-detail-who) span{font-size:12.5px!important;color:#71767b!important;}
:is(.cnui-soc-x-follow,.x-risu-cnui-soc-x-follow){padding:5px 13px;border-radius:999px;background:#eff3f4!important;color:#0f1419!important;font-size:12px!important;font-weight:800!important;}
:is(.cnui-soc-x-detail-body,.x-risu-cnui-soc-x-detail-body){font-size:15px!important;line-height:1.6!important;color:#f7f9f9!important;white-space:pre-wrap;margin-bottom:10px;}
:is(.cnui-soc-x-detail-time,.x-risu-cnui-soc-x-detail-time){padding:10px 0;border-bottom:1px solid #2f3336;font-size:12.5px!important;color:#71767b!important;}
:is(.cnui-soc-x-detail-time,.x-risu-cnui-soc-x-detail-time) b{color:#e7e9ea!important;font-weight:700!important;}
:is(.cnui-soc-x-metrics,.x-risu-cnui-soc-x-metrics){display:flex;align-items:center;flex-wrap:wrap;gap:14px;padding:10px 0;border-bottom:1px solid #2f3336;font-size:12.5px!important;color:#71767b!important;}
:is(.cnui-soc-x-metrics,.x-risu-cnui-soc-x-metrics) b{color:#f7f9f9!important;font-weight:800!important;}
:is(.cnui-soc-x-bar.cnui-soc-x-detail-bar,.x-risu-cnui-soc-x-bar.x-risu-cnui-soc-x-detail-bar){max-width:100%;padding-top:2px;margin-top:8px;}
:is(.cnui-soc-sub-post,.x-risu-cnui-soc-sub-post){padding:14px 15px;border-bottom:1px solid rgba(255,255,255,.08);}
:is(.cnui-soc-sub-post-who,.x-risu-cnui-soc-sub-post-who){display:flex;align-items:center;gap:9px;margin-bottom:10px;}
:is(.cnui-soc-sub-post-meta,.x-risu-cnui-soc-sub-post-meta){display:flex;flex-direction:column;min-width:0;line-height:1.25!important;}
:is(.cnui-soc-sub-post-meta,.x-risu-cnui-soc-sub-post-meta) strong{display:inline-flex;align-items:center;gap:4px;font-size:13.5px!important;font-weight:800!important;color:#ffffff!important;}
:is(.cnui-soc-sub-post-meta,.x-risu-cnui-soc-sub-post-meta) strong :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
:is(.cnui-soc-sub-post-meta,.x-risu-cnui-soc-sub-post-meta) span{font-size:11.5px!important;color:#9aa3b2!important;}
:is(.cnui-soc-sub-post-body,.x-risu-cnui-soc-sub-post-body){font-size:13.5px!important;line-height:1.6!important;color:#edf0f5!important;white-space:pre-wrap;}
:is(.cnui-soc-sub-post-acts,.x-risu-cnui-soc-sub-post-acts){display:flex;align-items:center;gap:14px;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.07);font-size:12px!important;color:#b4bdcc!important;}
:is(.cnui-soc-sub-post-acts,.x-risu-cnui-soc-sub-post-acts) span{display:inline-flex;align-items:center;gap:5px;}
:is(.cnui-soc-sub-post-acts,.x-risu-cnui-soc-sub-post-acts) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
:is(.cnui-soc-sub-cta,.x-risu-cnui-soc-sub-cta){margin-left:auto;padding:4px 11px;border-radius:999px;font-size:11.5px!important;font-weight:800!important;}
:is(.cnui-soc-sub-cta.cnui-soc-cta-of,.x-risu-cnui-soc-sub-cta.x-risu-cnui-soc-cta-of){background:#00aff0!important;color:#05131d!important;}
:is(.cnui-soc-sub-cta.cnui-soc-cta-pat,.x-risu-cnui-soc-sub-cta.x-risu-cnui-soc-cta-pat){background:#ff424d!important;color:#ffffff!important;}
:is(.cnui-soc-sub-cta.cnui-soc-cta-rplay,.x-risu-cnui-soc-sub-cta.x-risu-cnui-soc-cta-rplay){background:#fb6b91!important;color:#ffffff!important;}
:is(.cnui-soc-sub-div,.x-risu-cnui-soc-sub-div){padding:7px 15px;background:rgba(255,255,255,.04)!important;border-bottom:1px solid rgba(255,255,255,.08);font-size:12px!important;font-weight:700!important;color:#9aa3b2!important;}
`;
