  // Phase 5 Stage 2 (v0.4.5): Fandom · SNS · Blog · Creator CSS (<= 15 KB, Zero-Lag, Full x-risu-)
  const FANDOM_BLOG_CSS = `/* CNUI v0.4.5: Fandom/SNS/Blog/Creator (Weverse, Threads, Bluesky, Naver/Tistory/Brunch, Postype/Pixiv) */
:is(.cnui-fb,.x-risu-cnui-fb){--fb-accent:#111111;--fb-bg:#ffffff;--fb-head-bg:#ffffff;--fb-head-fg:#111827;--fb-border:#e5e7eb;--fb-text:#1f2937;--fb-muted:#6b7280;--fb-soft:#f8fafc;display:block;position:relative;width:100%;max-width:100%;box-sizing:border-box;margin:14px 0 18px;border:1px solid var(--fb-border);border-radius:12px;overflow:hidden;background:var(--fb-bg)!important;color:var(--fb-text)!important;font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.6!important;text-align:left!important;overflow-wrap:break-word;content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint;}
:is(.cnui-fb,.x-risu-cnui-fb) *{box-sizing:border-box;font-family:inherit!important;text-shadow:none!important;}
:is(.cnui-fb,.x-risu-cnui-fb):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)),
:is(.cnui-fb,.x-risu-cnui-fb):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)){contain:none!important;overflow:visible!important;}
:is(.cnui-fb,.x-risu-cnui-fb) :is(.cnui-sp,.x-risu-cnui-sp){width:15px!important;height:15px!important;}
/* Brand Tokens */
:is(.cnui-fb.cnui-fb-weverse,.x-risu-cnui-fb.x-risu-cnui-fb-weverse){--fb-accent:#0ae2c0;--fb-head-bg:#0f172a;--fb-head-fg:#ffffff;--fb-border:#dbe4ea;border-top:3px solid #0ae2c0!important;}
:is(.cnui-fb.cnui-fb-threads,.x-risu-cnui-fb.x-risu-cnui-fb-threads){--fb-accent:#111111;--fb-head-bg:#111111;--fb-head-fg:#ffffff;--fb-border:#e2e5ea;}
:is(.cnui-fb.cnui-fb-bluesky,.x-risu-cnui-fb.x-risu-cnui-fb-bluesky){--fb-accent:#1185fe;--fb-head-bg:#f0f7ff;--fb-head-fg:#0b3b75;--fb-border:#cfe2fb;border-top:3px solid #1185fe!important;}
:is(.cnui-fb.cnui-fb-naverblog,.x-risu-cnui-fb.x-risu-cnui-fb-naverblog){--fb-accent:#03c75a;--fb-head-bg:#f4fbf7;--fb-head-fg:#046b32;--fb-border:#ccead8;border-top:3px solid #03c75a!important;}
:is(.cnui-fb.cnui-fb-tistory,.x-risu-cnui-fb.x-risu-cnui-fb-tistory){--fb-accent:#ff5a4a;--fb-head-bg:#fff6f5;--fb-head-fg:#9a261b;--fb-border:#f4d8d5;border-top:3px solid #ff5a4a!important;}
:is(.cnui-fb.cnui-fb-brunch,.x-risu-cnui-fb.x-risu-cnui-fb-brunch){--fb-accent:#1a1a1a;--fb-head-bg:#ffffff;--fb-head-fg:#1a1a1a;--fb-border:#e5e5e5;border-top:3px solid #1a1a1a!important;}
:is(.cnui-fb.cnui-fb-postype,.x-risu-cnui-fb.x-risu-cnui-fb-postype){--fb-accent:#3478ff;--fb-head-bg:#f5f8ff;--fb-head-fg:#1d4ed8;--fb-border:#d5e2fc;border-top:3px solid #3478ff!important;}
:is(.cnui-fb.cnui-fb-pixiv,.x-risu-cnui-fb.x-risu-cnui-fb-pixiv){--fb-accent:#0096fa;--fb-head-bg:#f2f9ff;--fb-head-fg:#0063a8;--fb-border:#cce7fb;border-top:3px solid #0096fa!important;}
:is(.cnui-fb.cnui-fb-note,.x-risu-cnui-fb.x-risu-cnui-fb-note){--fb-accent:#41c9b4;--fb-head-bg:#f4fcfa;--fb-head-fg:#0f766e;--fb-border:#cdebe6;border-top:3px solid #41c9b4!important;}
:is(.cnui-fb.cnui-fb-booth,.x-risu-cnui-fb.x-risu-cnui-fb-booth){--fb-accent:#fc4d50;--fb-head-bg:#fff5f5;--fb-head-fg:#b91c1c;--fb-border:#f8d2d3;border-top:3px solid #fc4d50!important;}
:is(.cnui-fb.cnui-fb-ao3,.x-risu-cnui-fb.x-risu-cnui-fb-ao3){--fb-accent:#990000;--fb-head-bg:#990000;--fb-head-fg:#ffffff;--fb-border:#d8c4c4;}
:is(.cnui-fb.cnui-fb-dark,.x-risu-cnui-fb.x-risu-cnui-fb-dark){--fb-bg:#14171c;--fb-head-bg:#1b2028;--fb-head-fg:#f8fafc;--fb-border:#2c3340;--fb-text:#e5e7eb;--fb-muted:#94a3b8;--fb-soft:#1d232c;}
/* Header */
:is(.cnui-fb-head,.x-risu-cnui-fb-head){display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px;background:var(--fb-head-bg)!important;color:var(--fb-head-fg)!important;border-bottom:1px solid var(--fb-border);}
:is(.cnui-fb-brand,.x-risu-cnui-fb-brand){display:inline-flex;align-items:center;gap:6px;}
:is(.cnui-fb-brand,.x-risu-cnui-fb-brand) strong{font-size:14px!important;font-weight:800!important;color:var(--fb-head-fg)!important;}
:is(.cnui-fb-sub,.x-risu-cnui-fb-sub){font-size:12px!important;font-weight:700!important;opacity:.82;}
:is(.cnui-fb-pill,.x-risu-cnui-fb-pill){margin-left:auto;padding:3px 10px;border-radius:999px;background:var(--fb-accent)!important;color:#ffffff!important;font-size:11px!important;font-weight:800!important;}
:is(.cnui-fb-moment,.x-risu-cnui-fb-moment){margin-left:auto;padding:2px 8px;border-radius:999px;background:#0ae2c0!important;color:#052e27!important;font-size:10.5px!important;font-weight:800!important;}
:is(.cnui-fb-artist,.x-risu-cnui-fb-artist){display:inline-block;padding:1px 6px;border-radius:999px;background:#0ae2c0!important;color:#052e27!important;font-size:10px!important;font-weight:800!important;letter-spacing:.03em;}
/* Feed & Thread Connector */
:is(.cnui-fb-feed,.x-risu-cnui-fb-feed){display:block;}
:is(.cnui-fb-card,.x-risu-cnui-fb-card),:is(.cnui-fb-thread,.x-risu-cnui-fb-thread){padding:12px 14px;border-bottom:1px solid var(--fb-border);}
:is(.cnui-fb-card,.x-risu-cnui-fb-card):last-child,:is(.cnui-fb-thread,.x-risu-cnui-fb-thread):last-child{border-bottom:0;}
:is(.cnui-fb-author-row,.x-risu-cnui-fb-author-row){display:flex;align-items:center;gap:9px;margin-bottom:8px;}
:is(.cnui-fb-av,.x-risu-cnui-fb-av){width:32px;height:32px;flex:0 0 32px;border-radius:999px;background:var(--fb-accent)!important;color:#ffffff!important;display:inline-flex;align-items:center;justify-content:center;font-size:13px!important;font-weight:800!important;}
:is(.cnui-fb-author-info,.x-risu-cnui-fb-author-info){display:flex;flex-direction:column;min-width:0;}
:is(.cnui-fb-author-top,.x-risu-cnui-fb-author-top){display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:13px!important;}
:is(.cnui-fb-author-top,.x-risu-cnui-fb-author-top) b{color:var(--fb-text)!important;font-weight:800!important;}
:is(.cnui-fb-handle,.x-risu-cnui-fb-handle),:is(.cnui-fb-time,.x-risu-cnui-fb-time){font-size:11.5px!important;color:var(--fb-muted)!important;}
:is(.cnui-fb-trow,.x-risu-cnui-fb-trow){display:flex;gap:10px;padding-bottom:10px;}
:is(.cnui-fb-trow,.x-risu-cnui-fb-trow):last-child{padding-bottom:0;}
:is(.cnui-fb-tcol-av,.x-risu-cnui-fb-tcol-av){display:flex;flex-direction:column;align-items:center;flex:0 0 32px;}
:is(.cnui-fb-thread-line,.x-risu-cnui-fb-thread-line){width:2px;flex:1;min-height:14px;margin-top:5px;border-radius:2px;background:var(--fb-border)!important;}
:is(.cnui-fb-tcol-main,.x-risu-cnui-fb-tcol-main){flex:1;min-width:0;}
/* Body, Media, Quote, Tags, Actions */
:is(.cnui-fb-body,.x-risu-cnui-fb-body),:is(.cnui-fb-ed-body,.x-risu-cnui-fb-ed-body){margin:6px 0 9px;color:var(--fb-text)!important;}
:is(.cnui-fb-text,.x-risu-cnui-fb-text){margin-bottom:6px;line-height:1.65!important;}
:is(.cnui-fb-text,.x-risu-cnui-fb-text):last-child{margin-bottom:0;}
:is(.cnui-fb-media,.x-risu-cnui-fb-media){display:flex;align-items:center;gap:8px;margin:8px 0;padding:10px 12px;border:1px solid var(--fb-border);border-radius:8px;background:var(--fb-soft)!important;}
:is(.cnui-fb-media-kind,.x-risu-cnui-fb-media-kind){padding:2px 7px;border-radius:4px;background:var(--fb-accent)!important;color:#ffffff!important;font-size:10.5px!important;font-weight:800!important;flex-shrink:0;}
:is(.cnui-fb-media-cap,.x-risu-cnui-fb-media-cap){font-size:12.5px!important;color:var(--fb-text)!important;}
:is(.cnui-fb-quote,.x-risu-cnui-fb-quote){margin:8px 0;padding:9px 12px;border:1px solid var(--fb-border);border-left:3px solid var(--fb-accent)!important;border-radius:8px;background:var(--fb-soft)!important;}
:is(.cnui-fb-quote-who,.x-risu-cnui-fb-quote-who){font-size:11.5px!important;font-weight:800!important;color:var(--fb-muted)!important;margin-bottom:2px;}
:is(.cnui-fb-quote-body,.x-risu-cnui-fb-quote-body){font-size:12.5px!important;color:var(--fb-text)!important;}
:is(.cnui-fb-tags,.x-risu-cnui-fb-tags){display:flex;flex-wrap:wrap;gap:5px;margin:8px 0;}
:is(.cnui-fb-tag,.x-risu-cnui-fb-tag){padding:2px 8px;border-radius:999px;background:var(--fb-soft)!important;border:1px solid var(--fb-border);color:var(--fb-accent)!important;font-size:11.5px!important;font-weight:700!important;}
:is(.cnui-fb-actions,.x-risu-cnui-fb-actions){display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:12px!important;font-weight:700!important;color:var(--fb-muted)!important;}
:is(.cnui-fb-actions,.x-risu-cnui-fb-actions) span{display:inline-flex;align-items:center;gap:4px;}
:is(.cnui-fb-tip,.x-risu-cnui-fb-tip){padding:2px 9px;border-radius:999px;background:#eaf1ff!important;color:#1d4ed8!important;}
:is(.cnui-fb-pt-lock,.x-risu-cnui-fb-pt-lock){margin-left:auto;display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;background:#3478ff!important;color:#ffffff!important;font-size:11px!important;font-weight:800!important;}
:is(.cnui-fb-pt-free,.x-risu-cnui-fb-pt-free){margin-left:auto;padding:2px 8px;border-radius:999px;background:#e2e8f0!important;color:#334155!important;font-size:11px!important;font-weight:700!important;}
/* Editorial (Blog & Creator) */
:is(.cnui-fb-editorial,.x-risu-cnui-fb-editorial){padding:16px 18px;}
:is(.cnui-fb-ed-cat,.x-risu-cnui-fb-ed-cat){font-size:11.5px!important;font-weight:800!important;color:var(--fb-accent)!important;margin-bottom:4px;}
:is(.cnui-fb-ed-title,.x-risu-cnui-fb-ed-title){margin:0 0 8px!important;font-size:17px!important;font-weight:800!important;color:var(--fb-text)!important;line-height:1.4!important;}
:is(.cnui-fb-ed-meta,.x-risu-cnui-fb-ed-meta){display:flex;align-items:center;gap:6px;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid var(--fb-border);font-size:12px!important;color:var(--fb-muted)!important;}
:is(.cnui-fb-ed-meta,.x-risu-cnui-fb-ed-meta) b{color:var(--fb-text)!important;}
/* Zero-Lag Comments <details> */
:is(.cnui-fb-cmt-box,.x-risu-cnui-fb-cmt-box){border-top:1px solid var(--fb-border);background:var(--fb-soft)!important;}
:is(.cnui-fb-cmt-sum,.x-risu-cnui-fb-cmt-sum){cursor:pointer;list-style:none;padding:8px 14px;font-size:12px!important;font-weight:800!important;color:var(--fb-muted)!important;user-select:none;}
:is(.cnui-fb-cmt-sum,.x-risu-cnui-fb-cmt-sum)::-webkit-details-marker{display:none;}
:is(.cnui-fb-cmt-list,.x-risu-cnui-fb-cmt-list){border-top:1px solid var(--fb-border);}
:is(.cnui-fb-cmt,.x-risu-cnui-fb-cmt){padding:9px 14px;border-bottom:1px solid var(--fb-border);background:var(--fb-bg)!important;}
:is(.cnui-fb-cmt,.x-risu-cnui-fb-cmt):last-child{border-bottom:0;}
:is(.cnui-fb-cmt.is-reply,.x-risu-cnui-fb-cmt.x-risu-is-reply){padding-left:28px;background:var(--fb-soft)!important;}
:is(.cnui-fb-cmt.is-artist,.x-risu-cnui-fb-cmt.x-risu-is-artist){background:rgba(10,226,192,.08)!important;}
:is(.cnui-fb-cmt-head,.x-risu-cnui-fb-cmt-head){display:flex;align-items:center;gap:5px;margin-bottom:3px;font-size:12px!important;}
:is(.cnui-fb-cmt-body,.x-risu-cnui-fb-cmt-body){font-size:13px!important;line-height:1.55!important;color:var(--fb-text)!important;}
/* Wave 1 Post Detail Views (Weverse, Threads, Bluesky) */
:is(.cnui-fb-post-detail,.x-risu-cnui-fb-post-detail){padding:15px 16px 13px;}
:is(.cnui-fb-post-title,.x-risu-cnui-fb-post-title){margin:2px 0 9px!important;font-size:15.5px!important;font-weight:800!important;color:var(--fb-text)!important;line-height:1.4!important;}
:is(.cnui-fb-fan,.x-risu-cnui-fb-fan){display:inline-block;padding:1px 6px;border-radius:999px;background:var(--fb-soft)!important;border:1px solid var(--fb-border);color:var(--fb-muted)!important;font-size:10px!important;font-weight:800!important;letter-spacing:.03em;}
:is(.cnui-fb-body.cnui-fb-detail-body,.x-risu-cnui-fb-body.x-risu-cnui-fb-detail-body){font-size:14px!important;line-height:1.65!important;margin:8px 0 11px;}
:is(.cnui-fb-detail-time,.x-risu-cnui-fb-detail-time){padding:8px 0;border-top:1px solid var(--fb-border);font-size:12px!important;color:var(--fb-muted)!important;}
:is(.cnui-fb-detail-metrics,.x-risu-cnui-fb-detail-metrics){display:flex;align-items:center;flex-wrap:wrap;gap:12px;padding:8px 0;border-top:1px solid var(--fb-border);border-bottom:1px solid var(--fb-border);margin-bottom:9px;font-size:12px!important;color:var(--fb-muted)!important;}
:is(.cnui-fb-detail-metrics,.x-risu-cnui-fb-detail-metrics) b{color:var(--fb-text)!important;font-weight:800!important;}
:is(.cnui-fb-actions.cnui-fb-detail-acts,.x-risu-cnui-fb-actions.x-risu-cnui-fb-detail-acts){padding-top:4px;}
:is(.cnui-fb-detail-div,.x-risu-cnui-fb-detail-div){padding:7px 14px;background:var(--fb-soft)!important;border-top:1px solid var(--fb-border);border-bottom:1px solid var(--fb-border);font-size:12px!important;font-weight:800!important;color:var(--fb-muted)!important;}
/* Mobile / PC Dual View */
:is(.cnui-fb.cnui-fb-mobile-default,.x-risu-cnui-fb.x-risu-cnui-fb-mobile-default),
:is(.cnui-fb.cnui-view-mobile,.x-risu-cnui-fb.x-risu-cnui-view-mobile){max-width:440px;margin-left:auto;margin-right:auto;}
:is(.cnui-fb.cnui-view-pc,.x-risu-cnui-fb.x-risu-cnui-view-pc){max-width:100%!important;}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-fb,.x-risu-cnui-fb){max-width:100%!important;margin:0!important;border-radius:0!important;border-left:0!important;border-right:0!important;}
@media(max-width:600px){
  :is(.cnui-fb-editorial,.x-risu-cnui-fb-editorial){padding:12px 13px;}
  :is(.cnui-fb-card,.x-risu-cnui-fb-card),:is(.cnui-fb-thread,.x-risu-cnui-fb-thread){padding:10px 12px;}
}
`;
