  // Phase 5 Stage 3 (v0.5.0): Media, Gaming & Career CSS (Steam / Webtoon / OTT / Jobplanet & Job Posting)
  // Lightweight shared .cnui-md archetype + brand CSS custom properties + Mobile/PC Dual View + full x-risu- pairs.
  const MEDIA_CSS = `/* CNUI v0.5.0 Media, Gaming & Career UI */
:is(.cnui-md,.x-risu-cnui-md){--md-bg:#141820;--md-surface:#1c222d;--md-border:#2c3546;--md-fg:#eef2f7;--md-muted:#94a3b8;--md-accent:#66c0f4;--md-chip-bg:rgba(255,255,255,.08);display:block;width:100%;max-width:680px;margin:14px auto 18px;border-radius:14px;overflow:hidden;border:1px solid var(--md-border);background:var(--md-bg);color:var(--md-fg)!important;font-family:'Pretendard','Noto Sans KR','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.52!important;text-align:left;box-sizing:border-box;overflow-wrap:break-word;box-shadow:0 3px 10px rgba(0,0,0,.22);content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint;}
:is(.cnui-md,.x-risu-cnui-md) *{box-sizing:border-box;text-shadow:none!important;}
:is(.cnui-md.cnui-md-theme-light,.x-risu-cnui-md.x-risu-cnui-md-theme-light){--md-bg:#ffffff;--md-surface:#f7f8fa;--md-border:#e2e6ee;--md-fg:#141821;--md-muted:#647084;--md-chip-bg:rgba(15,23,42,.06);}
:is(.cnui-md.cnui-view-mobile,.x-risu-cnui-md.x-risu-cnui-view-mobile){max-width:440px;}
:is(.cnui-md.cnui-view-pc,.x-risu-cnui-md.x-risu-cnui-view-pc){max-width:720px;}
/* Brand Variants */
:is(.cnui-md-steam,.x-risu-cnui-md-steam){--md-bg:#1b2838;--md-surface:#171a21;--md-border:#2a475e;--md-fg:#c7d5e0;--md-muted:#8f98a0;--md-accent:#66c0f4;}
:is(.cnui-md-webtoon.is-naver,.x-risu-cnui-md-webtoon.x-risu-is-naver){--md-accent:#00dc64;}
:is(.cnui-md-webtoon.is-kakao,.x-risu-cnui-md-webtoon.x-risu-is-kakao){--md-accent:#f59e0b;}
:is(.cnui-md-webtoon.is-blue,.x-risu-cnui-md-webtoon.x-risu-is-blue){--md-accent:#38bdf8;}
:is(.cnui-md-webtoon.is-purple,.x-risu-cnui-md-webtoon.x-risu-is-purple){--md-accent:#a855f7;}
:is(.cnui-md-ott,.x-risu-cnui-md-ott){--md-bg:#111111;--md-surface:#181818;--md-border:#2a2a2a;--md-fg:#f5f5f5;--md-muted:#a3a3a3;--md-accent:#e50914;}
:is(.cnui-md-ott.is-tving,.x-risu-cnui-md-ott.x-risu-is-tving){--md-accent:#ff153c;}
:is(.cnui-md-ott.is-watcha,.x-risu-cnui-md-ott.x-risu-is-watcha){--md-accent:#ff0558;}
:is(.cnui-md-ott.is-disney,.x-risu-cnui-md-ott.x-risu-is-disney){--md-accent:#1d6cf2;}
:is(.cnui-md-career,.x-risu-cnui-md-career){--md-accent:#00c362;}
:is(.cnui-md-job,.x-risu-cnui-md-job){--md-accent:#2563eb;}
:is(.cnui-md-linkedin,.x-risu-cnui-md-linkedin){--md-accent:#0a66c2;}
:is(.cnui-md-li-mark,.x-risu-cnui-md-li-mark){display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:4px;background:#0a66c2;color:#fff!important;font-size:11px!important;font-weight:900!important;line-height:1;}
/* Shared Layout */
:is(.cnui-md-head,.x-risu-cnui-md-head){display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:var(--md-surface);border-bottom:1px solid var(--md-border);border-top:3px solid var(--md-accent);}
:is(.cnui-md-brand,.x-risu-cnui-md-brand){display:inline-flex;align-items:center;gap:7px;font-size:13.5px!important;font-weight:900!important;letter-spacing:.03em;color:var(--md-fg)!important;}
:is(.cnui-md-htag,.x-risu-cnui-md-htag){font-size:11.5px!important;font-weight:700!important;color:var(--md-muted)!important;}
:is(.cnui-md-body,.x-risu-cnui-md-body){padding:13px 14px;display:flex;flex-direction:column;gap:8px;}
:is(.cnui-md-title,.x-risu-cnui-md-title){margin:0!important;padding:0!important;font-size:17px!important;font-weight:800!important;line-height:1.32!important;color:var(--md-fg)!important;}
:is(.cnui-md-sub,.x-risu-cnui-md-sub){display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:12px!important;color:var(--md-muted)!important;}
:is(.cnui-md-sub,.x-risu-cnui-md-sub) b{color:var(--md-accent)!important;font-weight:800!important;}
:is(.cnui-md-chips,.x-risu-cnui-md-chips){display:flex;flex-wrap:wrap;gap:5px;}
:is(.cnui-md-chip,.x-risu-cnui-md-chip){padding:2px 8px;border-radius:6px;background:var(--md-chip-bg);font-size:11px!important;font-weight:700!important;color:var(--md-fg)!important;}
:is(.cnui-md-chip.is-due,.x-risu-cnui-md-chip.x-risu-is-due){background:rgba(239,68,68,.18);color:#f87171!important;}
:is(.cnui-md-desc,.x-risu-cnui-md-desc){display:flex;flex-direction:column;gap:5px;font-size:13.5px!important;}
:is(.cnui-md-p,.x-risu-cnui-md-p){margin:0!important;}
:is(.cnui-md-media,.x-risu-cnui-md-media){border-radius:10px;overflow:hidden;border:1px solid var(--md-border);}
:is(.cnui-md,.x-risu-cnui-md) img{max-width:100%!important;height:auto;display:block;border-radius:8px;}
/* Collapsible Sections & Lists */
:is(.cnui-md-sec,.x-risu-cnui-md-sec){border-top:1px solid var(--md-border);padding:10px 14px 12px;background:var(--md-surface);}
:is(.cnui-md-sec-btn,.x-risu-cnui-md-sec-btn){cursor:pointer;list-style:none;font-size:12.5px!important;font-weight:800!important;color:var(--md-fg)!important;user-select:none;}
:is(.cnui-md-sec-btn,.x-risu-cnui-md-sec-btn)::-webkit-details-marker{display:none;}
:is(.cnui-md-list,.x-risu-cnui-md-list){display:flex;flex-direction:column;gap:8px;margin-top:9px;}
/* Steam */
:is(.cnui-md-steam-meta,.x-risu-cnui-md-steam-meta){display:flex;align-items:center;gap:6px;font-size:12px!important;color:var(--md-muted)!important;}
:is(.cnui-md-sent.is-pos,.x-risu-cnui-md-sent.x-risu-is-pos){color:#66c0f4!important;}
:is(.cnui-md-sent.is-mix,.x-risu-cnui-md-sent.x-risu-is-mix){color:#d9a74a!important;}
:is(.cnui-md-sent.is-neg,.x-risu-cnui-md-sent.x-risu-is-neg){color:#e05252!important;}
:is(.cnui-md-steam-buy,.x-risu-cnui-md-steam-buy){display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:8px;background:#101822;border:1px solid #2a475e;}
:is(.cnui-md-steam-disc,.x-risu-cnui-md-steam-disc){padding:4px 8px;border-radius:4px;background:#4c6b22;color:#beee11!important;font-size:15px!important;font-weight:900!important;}
:is(.cnui-md-steam-prices,.x-risu-cnui-md-steam-prices){flex:1;display:flex;flex-direction:column;line-height:1.2!important;}
:is(.cnui-md-steam-prices,.x-risu-cnui-md-steam-prices) small{font-size:11px!important;color:#738895!important;text-decoration:line-through;}
:is(.cnui-md-steam-prices,.x-risu-cnui-md-steam-prices) strong{font-size:14.5px!important;font-weight:800!important;color:#beee11!important;}
:is(.cnui-md-steam-cart,.x-risu-cnui-md-steam-cart){padding:6px 12px;border-radius:5px;background:#5c7e10;color:#fff!important;font-size:12px!important;font-weight:800!important;}
:is(.cnui-md-srev,.x-risu-cnui-md-srev){padding:9px 11px;border-radius:8px;background:#16202d;border-left:3px solid #66c0f4;}
:is(.cnui-md-srev.is-neg,.x-risu-cnui-md-srev.x-risu-is-neg){border-left-color:#e05252;}
:is(.cnui-md-srev-top,.x-risu-cnui-md-srev-top){display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-bottom:5px;font-size:12px!important;}
:is(.cnui-md-srev-thumb,.x-risu-cnui-md-srev-thumb){padding:2px 7px;border-radius:4px;background:rgba(102,192,244,.16);color:#66c0f4!important;font-weight:800!important;font-size:11px!important;}
:is(.cnui-md-srev.is-neg,.x-risu-cnui-md-srev.x-risu-is-neg) :is(.cnui-md-srev-thumb,.x-risu-cnui-md-srev-thumb){background:rgba(224,82,82,.18);color:#f87171!important;}
:is(.cnui-md-srev-top,.x-risu-cnui-md-srev-top) small{color:var(--md-muted)!important;margin-left:auto;}
:is(.cnui-md-srev-body,.x-risu-cnui-md-srev-body){font-size:13px!important;line-height:1.52!important;}
/* Webtoon & Webnovel */
:is(.cnui-md-star-pill,.x-risu-cnui-md-star-pill){padding:2px 8px;border-radius:999px;background:rgba(245,158,11,.18);color:#fbbf24!important;font-size:11.5px!important;font-weight:800!important;}
:is(.cnui-md-scene,.x-risu-cnui-md-scene){padding:9px 11px;border-radius:8px;background:var(--md-surface);border-left:3px solid var(--md-accent);}
:is(.cnui-md-scene,.x-risu-cnui-md-scene) span{display:block;font-size:10px!important;font-weight:900!important;color:var(--md-accent)!important;letter-spacing:.08em;margin-bottom:3px;}
:is(.cnui-md-scene,.x-risu-cnui-md-scene) p{margin:0!important;font-size:13px!important;}
:is(.cnui-md-eplist,.x-risu-cnui-md-eplist){display:flex;flex-direction:column;border:1px solid var(--md-border);border-radius:8px;overflow:hidden;}
:is(.cnui-md-eprow,.x-risu-cnui-md-eprow){display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 11px;border-bottom:1px solid var(--md-border);}
:is(.cnui-md-eprow,.x-risu-cnui-md-eprow):last-child{border-bottom:0;}
:is(.cnui-md-epmeta,.x-risu-cnui-md-epmeta){display:flex;align-items:center;gap:8px;font-size:11.5px!important;flex-shrink:0;}
:is(.cnui-md-star,.x-risu-cnui-md-star){color:#fbbf24!important;font-weight:800!important;}
:is(.cnui-md-anote,.x-risu-cnui-md-anote){padding:9px 11px;border-radius:8px;background:var(--md-surface);border:1px solid var(--md-border);font-size:12.5px!important;}
:is(.cnui-md-anote,.x-risu-cnui-md-anote) b{display:block;font-size:11px!important;color:var(--md-accent)!important;margin-bottom:3px;}
:is(.cnui-md-anote,.x-risu-cnui-md-anote) p{margin:0!important;}
:is(.cnui-md-cmt,.x-risu-cnui-md-cmt){padding:8px 10px;border-radius:8px;background:var(--md-bg);border:1px solid var(--md-border);}
:is(.cnui-md-cmt-top,.x-risu-cnui-md-cmt-top){display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:4px;font-size:12px!important;}
:is(.cnui-md-best,.x-risu-cnui-md-best){padding:1px 6px;border-radius:4px;background:#ef4444;color:#fff!important;font-size:10px!important;font-weight:900!important;}
:is(.cnui-md-cmt-top,.x-risu-cnui-md-cmt-top) small{color:var(--md-muted)!important;margin-left:auto;}
:is(.cnui-md-reply,.x-risu-cnui-md-reply){margin-top:6px;padding:6px 8px;border-left:2px solid var(--md-accent);background:var(--md-surface);border-radius:0 6px 6px 0;font-size:12px!important;}
:is(.cnui-md-reply,.x-risu-cnui-md-reply) b{margin-right:6px;}
/* OTT */
:is(.cnui-md-ott-rank,.x-risu-cnui-md-ott-rank){padding:2px 8px;border-radius:4px;background:var(--md-accent);color:#fff!important;font-size:11px!important;font-weight:800!important;}
:is(.cnui-md-ott-meta,.x-risu-cnui-md-ott-meta){display:flex;flex-wrap:wrap;align-items:center;gap:7px;font-size:12px!important;color:var(--md-muted)!important;}
:is(.cnui-md-ott-match,.x-risu-cnui-md-ott-match){color:#46d369!important;font-weight:800!important;}
:is(.cnui-md-ott-pill,.x-risu-cnui-md-ott-pill){padding:1px 6px;border-radius:4px;border:1px solid #525252;font-size:10.5px!important;font-weight:700!important;color:#e5e5e5!important;}
:is(.cnui-md-ott-acts,.x-risu-cnui-md-ott-acts){display:flex;gap:8px;}
:is(.cnui-md-ott-play,.x-risu-cnui-md-ott-play){padding:6px 16px;border-radius:6px;background:#fff;color:#111!important;font-size:12.5px!important;font-weight:900!important;}
:is(.cnui-md-ott-sub,.x-risu-cnui-md-ott-sub){padding:6px 12px;border-radius:6px;background:rgba(255,255,255,.14);color:#fff!important;font-size:12px!important;font-weight:700!important;}
:is(.cnui-md-ott-cast,.x-risu-cnui-md-ott-cast){font-size:12px!important;color:var(--md-muted)!important;display:flex;flex-direction:column;gap:2px;}
:is(.cnui-md-ott-cast,.x-risu-cnui-md-ott-cast) span{color:#d4d4d4!important;font-weight:700!important;}
:is(.cnui-md-ottep,.x-risu-cnui-md-ottep){display:flex;align-items:flex-start;gap:10px;padding:8px 10px;border-radius:8px;background:#141414;border:1px solid #262626;}
:is(.cnui-md-ott-num,.x-risu-cnui-md-ott-num){width:24px;height:24px;flex:0 0 24px;border-radius:50%;background:rgba(255,255,255,.1);display:inline-flex;align-items:center;justify-content:center;font-size:12px!important;font-weight:800!important;}
:is(.cnui-md-ottep-main,.x-risu-cnui-md-ottep-main){flex:1;min-width:0;}
:is(.cnui-md-ottep-top,.x-risu-cnui-md-ottep-top){display:flex;justify-content:space-between;gap:8px;font-size:13px!important;}
:is(.cnui-md-ottep-top,.x-risu-cnui-md-ottep-top) small{color:var(--md-muted)!important;flex-shrink:0;}
:is(.cnui-md-ottep-main,.x-risu-cnui-md-ottep-main) p{margin:3px 0 0!important;font-size:12px!important;color:var(--md-muted)!important;}
/* Career & Job Posting */
:is(.cnui-md-c-hero,.x-risu-cnui-md-c-hero){display:flex;justify-content:space-between;align-items:flex-start;gap:12px;}
:is(.cnui-md-c-score,.x-risu-cnui-md-c-score){padding:6px 11px;border-radius:10px;background:rgba(0,195,98,.16);text-align:center;flex-shrink:0;}
:is(.cnui-md-c-score,.x-risu-cnui-md-c-score) strong{display:block;font-size:16px!important;font-weight:900!important;color:#00c362!important;}
:is(.cnui-md-c-score,.x-risu-cnui-md-c-score) small{font-size:10px!important;color:var(--md-muted)!important;}
:is(.cnui-md-crev,.x-risu-cnui-md-crev){padding:10px 11px;border-radius:9px;background:var(--md-surface);border:1px solid var(--md-border);display:flex;flex-direction:column;gap:6px;}
:is(.cnui-md-crev-top,.x-risu-cnui-md-crev-top){display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12.5px!important;}
:is(.cnui-md-crev-top,.x-risu-cnui-md-crev-top) small{color:var(--md-muted)!important;}
:is(.cnui-md-pros,.x-risu-cnui-md-pros),:is(.cnui-md-cons,.x-risu-cnui-md-cons){padding:7px 9px;border-radius:7px;font-size:12.5px!important;display:flex;flex-direction:column;gap:2px;}
:is(.cnui-md-pros,.x-risu-cnui-md-pros){background:rgba(34,197,94,.12);border-left:3px solid #22c55e;}
:is(.cnui-md-pros,.x-risu-cnui-md-pros) b{color:#4ade80!important;font-size:11px!important;}
:is(.cnui-md-cons,.x-risu-cnui-md-cons){background:rgba(239,68,68,.12);border-left:3px solid #ef4444;}
:is(.cnui-md-cons,.x-risu-cnui-md-cons) b{color:#f87171!important;font-size:11px!important;}
:is(.cnui-md-jsec,.x-risu-cnui-md-jsec){font-size:12.5px!important;font-weight:800!important;color:var(--md-accent)!important;margin-top:4px;}
:is(.cnui-md-jbullet,.x-risu-cnui-md-jbullet){font-size:13px!important;padding-left:4px;}
:is(.cnui-md-jbar,.x-risu-cnui-md-jbar){display:flex;gap:8px;padding:10px 14px;background:var(--md-surface);border-top:1px solid var(--md-border);}
:is(.cnui-md-jbm,.x-risu-cnui-md-jbm){padding:7px 14px;border-radius:8px;border:1px solid var(--md-border);font-size:12.5px!important;font-weight:700!important;}
:is(.cnui-md-japply,.x-risu-cnui-md-japply){flex:1;text-align:center;padding:7px 14px;border-radius:8px;background:var(--md-accent);color:#fff!important;font-size:12.5px!important;font-weight:800!important;}
@media(max-width:600px){:is(.cnui-md,.x-risu-cnui-md){max-width:100%;border-radius:12px;font-size:13px!important;}}
`;
