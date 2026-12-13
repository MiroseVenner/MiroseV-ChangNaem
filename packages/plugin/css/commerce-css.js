  // Phase 5 (v0.4.0): Commerce & Karrot CSS (Karrot Used-goods/Life + Coupang/Naver Shopping/Musinsa)
  // Lightweight shared .cnui-com archetype + brand CSS custom properties + Mobile/PC Dual Layout + full x-risu- compound selectors.
  const COMMERCE_CSS = `/* CNUI v0.4.0 Commerce & Karrot UI */
:is(.cnui-com,.x-risu-cnui-com){--com-bg:#16191f;--com-surface:#1e222b;--com-border:#2c3240;--com-fg:#eef2f7;--com-muted:#98a2b3;--com-accent:#ff6f0f;--com-accent-fg:#fff;--com-chip-bg:rgba(255,255,255,.08);display:block;width:100%;max-width:680px;margin:14px auto 18px;border-radius:14px;overflow:hidden;border:1px solid var(--com-border);background:var(--com-bg);color:var(--com-fg)!important;font-family:'Pretendard','Noto Sans KR','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.5!important;text-align:left;box-sizing:border-box;overflow-wrap:break-word;box-shadow:0 3px 10px rgba(0,0,0,.2);content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint;}
:is(.cnui-com,.x-risu-cnui-com) *{box-sizing:border-box;text-shadow:none!important;}
:is(.cnui-com.cnui-com-theme-light,.x-risu-cnui-com.x-risu-cnui-com-theme-light){--com-bg:#ffffff;--com-surface:#f7f8fa;--com-border:#e2e6ee;--com-fg:#14171f;--com-muted:#647084;--com-chip-bg:rgba(15,23,42,.06);}
/* Brand custom properties */
:is(.cnui-com-karrot,.x-risu-cnui-com-karrot){--com-accent:#ff6f0f;--com-accent-fg:#fff;}
:is(.cnui-com-coupang,.x-risu-cnui-com-coupang){--com-accent:#0074e9;--com-accent-fg:#fff;}
:is(.cnui-com-navershop,.x-risu-cnui-com-navershop){--com-accent:#03c75a;--com-accent-fg:#052e16;}
:is(.cnui-com-musinsa,.x-risu-cnui-com-musinsa){--com-bg:#111111;--com-surface:#1a1a1a;--com-border:#2d2d2d;--com-accent:#ffffff;--com-accent-fg:#111111;}
:is(.cnui-com-musinsa.cnui-com-theme-light,.x-risu-cnui-com-musinsa.x-risu-cnui-com-theme-light){--com-bg:#ffffff;--com-surface:#f5f5f5;--com-border:#e5e5e5;--com-accent:#111111;--com-accent-fg:#ffffff;}
:is(.cnui-com-mercari,.x-risu-cnui-com-mercari){--com-accent:#ff0211;--com-accent-fg:#fff;}
:is(.cnui-com-zigbang,.x-risu-cnui-com-zigbang){--com-accent:#ffa400;--com-accent-fg:#111;}
:is(.cnui-com-dabang,.x-risu-cnui-com-dabang){--com-accent:#0066ff;--com-accent-fg:#fff;}
:is(.cnui-com-amazon,.x-risu-cnui-com-amazon){--com-accent:#ff9900;--com-accent-fg:#111;}
:is(.cnui-com-amazon,.x-risu-cnui-com-amazon) :is(.cnui-com-head,.x-risu-cnui-com-head){background:#232f3e;color:#fff!important;border-bottom-color:#37475a;}
/* Mobile/PC Dual Layout */
:is(.cnui-com.cnui-com-mobile-default,.x-risu-cnui-com.x-risu-cnui-com-mobile-default){max-width:440px;}
:is(.cnui-com.cnui-view-mobile,.x-risu-cnui-com.x-risu-cnui-view-mobile){max-width:440px;}
:is(.cnui-com.cnui-view-pc,.x-risu-cnui-com.x-risu-cnui-view-pc){max-width:720px;}
:is(.cnui-com-grid,.x-risu-cnui-com-grid){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px;padding:14px;}
:is(.cnui-com.cnui-com-mobile-default,.x-risu-cnui-com.x-risu-cnui-com-mobile-default) :is(.cnui-com-grid,.x-risu-cnui-com-grid){grid-template-columns:1fr;gap:10px;padding:12px;}
:is(.cnui-com.cnui-com-mobile-default.cnui-view-pc,.x-risu-cnui-com.x-risu-cnui-com-mobile-default.x-risu-cnui-view-pc) :is(.cnui-com-grid,.x-risu-cnui-com-grid){grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px;padding:14px;}
:is(.cnui-com.cnui-view-mobile,.x-risu-cnui-com.x-risu-cnui-view-mobile) :is(.cnui-com-grid,.x-risu-cnui-com-grid){grid-template-columns:1fr;gap:10px;padding:12px;}
:is(.cnui-com-stack,.x-risu-cnui-com-stack){padding:14px;}
/* Shared Header */
:is(.cnui-com-head,.x-risu-cnui-com-head){display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;background:var(--com-surface);border-bottom:1px solid var(--com-border);}
:is(.cnui-com-brand,.x-risu-cnui-com-brand){display:inline-flex;align-items:center;gap:7px;font-size:14.5px!important;font-weight:800!important;color:var(--com-fg)!important;min-width:0;}
:is(.cnui-com-musinsa,.x-risu-cnui-com-musinsa) :is(.cnui-com-head,.x-risu-cnui-com-head){background:#000;color:#fff!important;border-bottom-color:#262626;}
:is(.cnui-com-musinsa,.x-risu-cnui-com-musinsa) :is(.cnui-com-brand,.x-risu-cnui-com-brand){letter-spacing:.08em!important;color:#fff!important;}
:is(.cnui-com-head-tag,.x-risu-cnui-com-head-tag){font-size:11.5px!important;font-weight:700!important;color:var(--com-muted)!important;flex-shrink:0;}
/* Chips & Badges */
:is(.cnui-com-chip,.x-risu-cnui-com-chip){display:inline-flex;align-items:center;padding:2px 7px;border-radius:6px;font-size:11px!important;font-weight:800!important;background:var(--com-chip-bg);color:var(--com-fg)!important;flex-shrink:0;}
:is(.cnui-com-chip.is-sale,.x-risu-cnui-com-chip.x-risu-is-sale){background:rgba(255,111,15,.18);color:#ff8a3d!important;}
:is(.cnui-com-chip.is-reserved,.x-risu-cnui-com-chip.x-risu-is-reserved){background:rgba(34,197,94,.2);color:#4ade80!important;}
:is(.cnui-com-chip.is-sold,.x-risu-cnui-com-chip.x-risu-is-sold){background:rgba(148,163,184,.2);color:#94a3b8!important;}
:is(.cnui-com-chip.is-free,.x-risu-cnui-com-chip.x-risu-is-free){background:rgba(251,146,60,.22);color:#fdba74!important;}
:is(.cnui-com-topic-chip,.x-risu-cnui-com-topic-chip){display:inline-block;padding:2px 8px;border-radius:6px;font-size:11px!important;font-weight:700!important;background:rgba(255,111,15,.16);color:#ff8a3d!important;margin-bottom:6px;}
:is(.cnui-com-badges,.x-risu-cnui-com-badges){display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:6px;}
:is(.cnui-com-badge,.x-risu-cnui-com-badge){display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font-size:11px!important;font-weight:800!important;background:var(--com-chip-bg);color:var(--com-fg)!important;}
:is(.cnui-com-badge.is-rocket,.x-risu-cnui-com-badge.x-risu-is-rocket){background:rgba(0,116,233,.18);color:#60a5fa!important;}
:is(.cnui-com-badge.is-npay,.x-risu-cnui-com-badge.x-risu-is-npay){background:rgba(3,199,90,.18);color:#4ade80!important;}
:is(.cnui-com-badge.is-musinsa,.x-risu-cnui-com-badge.x-risu-is-musinsa){background:var(--com-chip-bg);color:var(--com-fg)!important;border:1px solid var(--com-border);}
:is(.cnui-com-rating,.x-risu-cnui-com-rating){display:inline-flex;align-items:center;gap:4px;font-size:12.5px!important;}
:is(.cnui-com-rating,.x-risu-cnui-com-rating) strong{font-weight:800!important;}
:is(.cnui-com-rating,.x-risu-cnui-com-rating) small{color:var(--com-muted)!important;font-size:11.5px!important;}
/* Typography & Body */
:is(.cnui-com-title,.x-risu-cnui-com-title){margin:0 0 6px!important;padding:0!important;font-size:16px!important;font-weight:800!important;line-height:1.35!important;color:var(--com-fg)!important;}
:is(.cnui-com-submeta,.x-risu-cnui-com-submeta){font-size:11.5px!important;color:var(--com-muted)!important;margin-bottom:8px;}
:is(.cnui-com-desc,.x-risu-cnui-com-desc){display:flex;flex-direction:column;gap:5px;font-size:13.5px!important;line-height:1.55!important;}
:is(.cnui-com-p,.x-risu-cnui-com-p){margin:0!important;}
:is(.cnui-com-gap,.x-risu-cnui-com-gap){height:6px;}
:is(.cnui-com-stats,.x-risu-cnui-com-stats){margin-top:10px;font-size:11.5px!important;color:var(--com-muted)!important;}
:is(.cnui-com-media,.x-risu-cnui-com-media){margin-bottom:10px;border-radius:10px;overflow:hidden;border:1px solid var(--com-border);}
:is(.cnui-com,.x-risu-cnui-com) img{max-width:100%!important;height:auto;display:block;border-radius:8px;}
/* Karrot Used-Goods List */
:is(.cnui-com-klist,.x-risu-cnui-com-klist){display:flex;flex-direction:column;}
:is(.cnui-com-krow,.x-risu-cnui-com-krow){display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-bottom:1px solid var(--com-border);}
:is(.cnui-com-krow,.x-risu-cnui-com-krow):last-child{border-bottom:0;}
:is(.cnui-com-thumb-ph,.x-risu-cnui-com-thumb-ph){width:64px;height:64px;flex:0 0 64px;border-radius:10px;background:var(--com-surface);border:1px solid var(--com-border);display:inline-flex;align-items:center;justify-content:center;}
:is(.cnui-com-thumb-embed,.x-risu-cnui-com-thumb-embed){width:76px;flex:0 0 76px;border-radius:10px;overflow:hidden;}
:is(.cnui-com-krow-main,.x-risu-cnui-com-krow-main){flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;}
:is(.cnui-com-krow-title,.x-risu-cnui-com-krow-title){font-size:14px!important;font-weight:700!important;line-height:1.35!important;}
:is(.cnui-com-krow-meta,.x-risu-cnui-com-krow-meta){font-size:11.5px!important;color:var(--com-muted)!important;}
:is(.cnui-com-krow-price,.x-risu-cnui-com-krow-price){display:flex;align-items:center;gap:6px;margin-top:2px;}
:is(.cnui-com-krow-price,.x-risu-cnui-com-krow-price) strong{font-size:14.5px!important;font-weight:800!important;}
:is(.cnui-com-krow-stats,.x-risu-cnui-com-krow-stats){font-size:11px!important;color:var(--com-muted)!important;text-align:right;margin-top:2px;}
/* Karrot Seller & Manner Temperature */
:is(.cnui-com-kdet-head,.x-risu-cnui-com-kdet-head){display:flex;align-items:flex-start;gap:7px;margin-bottom:4px;}
:is(.cnui-com-seller,.x-risu-cnui-com-seller){display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;background:var(--com-surface);border:1px solid var(--com-border);}
:is(.cnui-com-seller-left,.x-risu-cnui-com-seller-left){display:flex;align-items:center;gap:9px;min-width:0;}
:is(.cnui-com-av,.x-risu-cnui-com-av){width:34px;height:34px;flex:0 0 34px;border-radius:50%;background:var(--com-accent);color:var(--com-accent-fg)!important;font-weight:800!important;font-size:14px!important;display:inline-flex;align-items:center;justify-content:center;}
:is(.cnui-com-seller-left,.x-risu-cnui-com-seller-left) strong{display:block;font-size:13px!important;font-weight:800!important;}
:is(.cnui-com-seller-left,.x-risu-cnui-com-seller-left) small{display:block;font-size:11px!important;color:var(--com-muted)!important;}
:is(.cnui-com-temp,.x-risu-cnui-com-temp){display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex-shrink:0;min-width:74px;}
:is(.cnui-com-temp-top,.x-risu-cnui-com-temp-top){display:inline-flex;align-items:center;gap:4px;font-size:13px!important;font-weight:800!important;}
:is(.cnui-com-temp.is-cool,.x-risu-cnui-com-temp.x-risu-is-cool) :is(.cnui-com-temp-top,.x-risu-cnui-com-temp-top){color:#60a5fa!important;}
:is(.cnui-com-temp.is-normal,.x-risu-cnui-com-temp.x-risu-is-normal) :is(.cnui-com-temp-top,.x-risu-cnui-com-temp-top){color:#2dd4bf!important;}
:is(.cnui-com-temp.is-warm,.x-risu-cnui-com-temp.x-risu-is-warm) :is(.cnui-com-temp-top,.x-risu-cnui-com-temp-top){color:#fbbf24!important;}
:is(.cnui-com-temp.is-hot,.x-risu-cnui-com-temp.x-risu-is-hot) :is(.cnui-com-temp-top,.x-risu-cnui-com-temp-top){color:#ff6f0f!important;}
:is(.cnui-com-temp-bar,.x-risu-cnui-com-temp-bar){width:68px;height:5px;border-radius:999px;background:rgba(148,163,184,.25);overflow:hidden;}
:is(.cnui-com-temp-bar,.x-risu-cnui-com-temp-bar) i{display:block;height:100%;border-radius:999px;background:#2dd4bf;}
:is(.cnui-com-temp.is-cool,.x-risu-cnui-com-temp.x-risu-is-cool) :is(.cnui-com-temp-bar,.x-risu-cnui-com-temp-bar) i{background:#60a5fa;}
:is(.cnui-com-temp.is-warm,.x-risu-cnui-com-temp.x-risu-is-warm) :is(.cnui-com-temp-bar,.x-risu-cnui-com-temp-bar) i{background:#fbbf24;}
:is(.cnui-com-temp.is-hot,.x-risu-cnui-com-temp.x-risu-is-hot) :is(.cnui-com-temp-bar,.x-risu-cnui-com-temp-bar) i{background:#ff6f0f;}
:is(.cnui-com-temp,.x-risu-cnui-com-temp) small{font-size:10px!important;color:var(--com-muted)!important;}
/* Karrot Bottom Bar & Neighborhood Life */
:is(.cnui-com-kbar,.x-risu-cnui-com-kbar),:is(.cnui-com-pbar,.x-risu-cnui-com-pbar){display:flex;align-items:center;gap:10px;padding:10px 14px;background:var(--com-surface);border-top:1px solid var(--com-border);}
:is(.cnui-com-kbar-heart,.x-risu-cnui-com-kbar-heart){font-size:18px!important;color:var(--com-muted)!important;padding-right:10px;border-right:1px solid var(--com-border);}
:is(.cnui-com-kbar-price,.x-risu-cnui-com-kbar-price){flex:1;min-width:0;display:flex;flex-direction:column;}
:is(.cnui-com-kbar-price,.x-risu-cnui-com-kbar-price) strong{font-size:15px!important;font-weight:800!important;}
:is(.cnui-com-kbar-price,.x-risu-cnui-com-kbar-price) small{font-size:11px!important;color:#ff8a3d!important;font-weight:700!important;}
:is(.cnui-com-cta,.x-risu-cnui-com-cta){padding:8px 16px;border-radius:8px;background:var(--com-accent);color:var(--com-accent-fg)!important;font-size:12.5px!important;font-weight:800!important;flex-shrink:0;}
:is(.cnui-com-cart-btn,.x-risu-cnui-com-cart-btn){flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 12px;border-radius:8px;border:1px solid var(--com-border);background:var(--com-bg);font-size:12.5px!important;font-weight:700!important;}
:is(.cnui-com-pbar,.x-risu-cnui-com-pbar) :is(.cnui-com-cta,.x-risu-cnui-com-cta){flex:1.2;text-align:center;}
:is(.cnui-com-klife-list,.x-risu-cnui-com-klife-list){display:flex;flex-direction:column;}
:is(.cnui-com-klife-item,.x-risu-cnui-com-klife-item){padding:12px 14px;border-bottom:1px solid var(--com-border);}
:is(.cnui-com-klife-item,.x-risu-cnui-com-klife-item):last-child{border-bottom:0;}
:is(.cnui-com-klife-title,.x-risu-cnui-com-klife-title){font-size:14px!important;font-weight:700!important;margin-bottom:5px;}
:is(.cnui-com-klife-foot,.x-risu-cnui-com-klife-foot){display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11.5px!important;color:var(--com-muted)!important;}
:is(.cnui-com-klife-foot,.x-risu-cnui-com-klife-foot) b{font-weight:700!important;color:var(--com-fg)!important;}
:is(.cnui-com-klife-post,.x-risu-cnui-com-klife-post){padding:14px;}
:is(.cnui-com-klife-author,.x-risu-cnui-com-klife-author){display:flex;align-items:center;gap:9px;margin-bottom:10px;}
:is(.cnui-com-klife-author,.x-risu-cnui-com-klife-author) strong{display:block;font-size:13px!important;font-weight:800!important;}
:is(.cnui-com-klife-author,.x-risu-cnui-com-klife-author) small{display:block;font-size:11px!important;color:var(--com-muted)!important;}
:is(.cnui-com-klife-bar,.x-risu-cnui-com-klife-bar){display:flex;gap:16px;margin-top:12px;padding-top:10px;border-top:1px solid var(--com-border);font-size:12px!important;color:var(--com-muted)!important;}
:is(.cnui-com-kcmt-list,.x-risu-cnui-com-kcmt-list){border-top:1px solid var(--com-border);background:var(--com-surface);padding:10px 14px;display:flex;flex-direction:column;gap:8px;}
:is(.cnui-com-kcmt-head,.x-risu-cnui-com-kcmt-head){font-size:12px!important;font-weight:800!important;color:var(--com-muted)!important;}
:is(.cnui-com-kcmt,.x-risu-cnui-com-kcmt){padding-bottom:8px;border-bottom:1px solid var(--com-border);}
:is(.cnui-com-kcmt,.x-risu-cnui-com-kcmt):last-child{padding-bottom:0;border-bottom:0;}
:is(.cnui-com-kcmt.is-reply,.x-risu-cnui-com-kcmt.x-risu-is-reply){margin-left:16px;padding-left:10px;border-left:2px solid var(--com-accent);}
:is(.cnui-com-kcmt-top,.x-risu-cnui-com-kcmt-top){display:flex;align-items:center;gap:7px;margin-bottom:3px;font-size:12px!important;}
:is(.cnui-com-kcmt-top,.x-risu-cnui-com-kcmt-top) small{font-size:11px!important;color:var(--com-muted)!important;}
:is(.cnui-com-kcmt-body,.x-risu-cnui-com-kcmt-body){font-size:13px!important;line-height:1.48!important;}
/* Shopping Mall Pricing, Options & Reviews */
:is(.cnui-com-price-box,.x-risu-cnui-com-price-box){padding:10px 12px;border-radius:10px;background:var(--com-surface);border:1px solid var(--com-border);margin:8px 0 10px;}
:is(.cnui-com-orig,.x-risu-cnui-com-orig){font-size:12px!important;color:var(--com-muted)!important;text-decoration:line-through;}
:is(.cnui-com-price-row,.x-risu-cnui-com-price-row){display:flex;align-items:baseline;gap:7px;}
:is(.cnui-com-disc,.x-risu-cnui-com-disc){font-style:normal;font-size:19px!important;font-weight:900!important;color:#ef4444!important;}
:is(.cnui-com-price,.x-risu-cnui-com-price){font-size:20px!important;font-weight:900!important;}
:is(.cnui-com-benefit,.x-risu-cnui-com-benefit){display:flex;flex-wrap:wrap;gap:8px;margin-top:5px;font-size:11.5px!important;color:var(--com-muted)!important;}
:is(.cnui-com-opts,.x-risu-cnui-com-opts){display:flex;align-items:flex-start;gap:8px;margin-bottom:10px;font-size:12px!important;}
:is(.cnui-com-opts,.x-risu-cnui-com-opts) > span{color:var(--com-muted)!important;font-weight:700!important;padding-top:3px;flex-shrink:0;}
:is(.cnui-com-opt-chips,.x-risu-cnui-com-opt-chips){display:flex;flex-wrap:wrap;gap:5px;}
:is(.cnui-com-opt-chip,.x-risu-cnui-com-opt-chip){padding:3px 8px;border-radius:6px;border:1px solid var(--com-border);background:var(--com-surface);font-size:11.5px!important;font-weight:600!important;}
:is(.cnui-com-reviews,.x-risu-cnui-com-reviews){border-top:1px solid var(--com-border);padding:10px 14px 12px;background:var(--com-surface);}
:is(.cnui-com-rev-toggle,.x-risu-cnui-com-rev-toggle){cursor:pointer;list-style:none;font-size:12.5px!important;font-weight:800!important;color:var(--com-fg)!important;user-select:none;}
:is(.cnui-com-rev-toggle,.x-risu-cnui-com-rev-toggle)::-webkit-details-marker{display:none;}
:is(.cnui-com-rev-list,.x-risu-cnui-com-rev-list){display:flex;flex-direction:column;gap:9px;margin-top:10px;}
:is(.cnui-com-rev,.x-risu-cnui-com-rev){padding:9px 11px;border-radius:9px;background:var(--com-bg);border:1px solid var(--com-border);}
:is(.cnui-com-rev-top,.x-risu-cnui-com-rev-top){display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:4px;font-size:12px!important;}
:is(.cnui-com-rev-stars,.x-risu-cnui-com-rev-stars){color:#f59e0b!important;font-weight:800!important;}
:is(.cnui-com-rev-top,.x-risu-cnui-com-rev-top) small{font-size:11px!important;color:var(--com-muted)!important;}
:is(.cnui-com-rev-body,.x-risu-cnui-com-rev-body){font-size:13px!important;line-height:1.5!important;}
:is(.cnui-com-rev-reply,.x-risu-cnui-com-rev-reply){margin-top:7px;padding:7px 9px;border-radius:7px;background:var(--com-surface);border-left:2px solid var(--com-accent);font-size:12px!important;}
:is(.cnui-com-rev-reply,.x-risu-cnui-com-rev-reply) b{display:block;margin-bottom:2px;font-weight:800!important;}
/* Order & Delivery History */
:is(.cnui-com-order-meta,.x-risu-cnui-com-order-meta){display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 14px 6px;font-size:12px!important;font-weight:700!important;}
:is(.cnui-com-order-meta,.x-risu-cnui-com-order-meta) small{color:var(--com-muted)!important;font-weight:500!important;}
:is(.cnui-com-steps,.x-risu-cnui-com-steps){display:grid;grid-template-columns:auto repeat(4,minmax(0,1fr));align-items:center;gap:4px;padding:6px 14px 12px;}
:is(.cnui-com-steps-ic,.x-risu-cnui-com-steps-ic){display:inline-flex;align-items:center;justify-content:center;padding-right:4px;}
:is(.cnui-com-step,.x-risu-cnui-com-step){text-align:center;font-size:11px!important;font-weight:700!important;padding:5px 2px;border-radius:6px;background:var(--com-chip-bg);color:var(--com-muted)!important;}
:is(.cnui-com-step.is-done,.x-risu-cnui-com-step.x-risu-is-done){background:rgba(59,130,246,.16);color:#93c5fd!important;}
:is(.cnui-com-step.is-now,.x-risu-cnui-com-step.x-risu-is-now){background:var(--com-accent);color:var(--com-accent-fg)!important;}
:is(.cnui-com-olist,.x-risu-cnui-com-olist){border-top:1px solid var(--com-border);display:flex;flex-direction:column;}
:is(.cnui-com-orow,.x-risu-cnui-com-orow){display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 14px;border-bottom:1px solid var(--com-border);}
:is(.cnui-com-orow,.x-risu-cnui-com-orow):last-child{border-bottom:0;}
:is(.cnui-com-orow-main,.x-risu-cnui-com-orow-main){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}
:is(.cnui-com-orow-main,.x-risu-cnui-com-orow-main) strong{font-size:13.5px!important;font-weight:700!important;}
:is(.cnui-com-orow-main,.x-risu-cnui-com-orow-main) small{font-size:11.5px!important;color:var(--com-muted)!important;}
:is(.cnui-com-orow-right,.x-risu-cnui-com-orow-right){display:flex;flex-direction:column;align-items:flex-end;gap:3px;flex-shrink:0;}
:is(.cnui-com-orow-right,.x-risu-cnui-com-orow-right) b{font-size:13.5px!important;font-weight:800!important;}
:is(.cnui-com-ost,.x-risu-cnui-com-ost){padding:2px 7px;border-radius:999px;font-size:10.5px!important;font-weight:800!important;background:var(--com-chip-bg);color:var(--com-fg)!important;}
:is(.cnui-com-ost.is-done,.x-risu-cnui-com-ost.x-risu-is-done){background:rgba(34,197,94,.2);color:#4ade80!important;}
:is(.cnui-com-ost.is-shipping,.x-risu-cnui-com-ost.x-risu-is-shipping){background:rgba(59,130,246,.2);color:#60a5fa!important;}
:is(.cnui-com-ost.is-cancel,.x-risu-cnui-com-ost.x-risu-is-cancel){background:rgba(239,68,68,.2);color:#f87171!important;}
:is(.cnui-com-note,.x-risu-cnui-com-note){display:flex;gap:8px;padding:8px 14px 10px;border-top:1px solid var(--com-border);font-size:12px!important;}
:is(.cnui-com-note,.x-risu-cnui-com-note) b{color:var(--com-muted)!important;flex-shrink:0;}
@media(max-width:600px){:is(.cnui-com,.x-risu-cnui-com){max-width:100%;border-radius:12px;font-size:13px!important;}:is(.cnui-com-grid,.x-risu-cnui-com-grid){grid-template-columns:1fr;gap:10px;padding:12px;}}
`;
