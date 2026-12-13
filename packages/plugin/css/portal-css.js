  // Phase 5 Stage 3 (v0.5.0): Portal · Wiki · News · Search · Knowledge iN CSS (<= 14 KB, Zero-Lag, Full x-risu-)
  const PORTAL_CSS = `/* CNUI v0.5.0: Portal/Wiki/News/Search/Kin (.cnui-pt, Zero-Lag, Full x-risu-) */
:is(.cnui-pt,.x-risu-cnui-pt){--pt-accent:#00a495;--pt-bg:#fff;--pt-head-bg:#00a495;--pt-head-fg:#fff;--pt-border:#e2e8f0;--pt-text:#1f2937;--pt-muted:#64748b;--pt-soft:#f8fafc;display:block;position:relative;width:100%;max-width:100%;box-sizing:border-box;margin:14px 0 18px;border:1px solid var(--pt-border);border-radius:10px;overflow:hidden;background:var(--pt-bg)!important;color:var(--pt-text)!important;font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.65!important;text-align:left!important;overflow-wrap:break-word;content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint}
:is(.cnui-pt,.x-risu-cnui-pt) *{box-sizing:border-box;font-family:inherit!important;text-shadow:none!important}
:is(.cnui-pt,.x-risu-cnui-pt):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)),
:is(.cnui-pt,.x-risu-cnui-pt):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)){contain:none!important;overflow:visible!important}
:is(.cnui-pt,.x-risu-cnui-pt) :is(.cnui-sp,.x-risu-cnui-sp){width:15px!important;height:15px!important}
:is(.cnui-pt.cnui-pt-namuwiki,.x-risu-cnui-pt.x-risu-cnui-pt-namuwiki){--pt-accent:#00a495;--pt-head-bg:#00a495;--pt-head-fg:#fff;--pt-border:#cfe4e1}
:is(.cnui-pt.cnui-pt-news,.x-risu-cnui-pt.x-risu-cnui-pt-news){--pt-accent:#03c75a;--pt-head-bg:#fff;--pt-head-fg:#111827;--pt-border:#dce3ec;border-top:3px solid #03c75a!important}
:is(.cnui-pt.cnui-pt-news.cnui-pt-daum,.x-risu-cnui-pt.x-risu-cnui-pt-news.x-risu-cnui-pt-daum){--pt-accent:#1d4ed8;border-top-color:#1d4ed8!important}
:is(.cnui-pt.cnui-pt-naver-search,.x-risu-cnui-pt.x-risu-cnui-pt-naver-search){--pt-accent:#03c75a;--pt-head-bg:#f4fbf7;--pt-head-fg:#03a94d;--pt-border:#ccead8;border-top:3px solid #03c75a!important}
:is(.cnui-pt.cnui-pt-google,.x-risu-cnui-pt.x-risu-cnui-pt-google){--pt-accent:#4285f4;--pt-head-bg:#f8fafd;--pt-head-fg:#1a73e8;--pt-border:#d2e3fc;border-top:3px solid #4285f4!important}
:is(.cnui-pt.cnui-pt-kin,.x-risu-cnui-pt.x-risu-cnui-pt-kin){--pt-accent:#00c73c;--pt-head-bg:#f3fcf5;--pt-head-fg:#008a29;--pt-border:#c8ebd1;border-top:3px solid #00c73c!important}
:is(.cnui-pt.cnui-pt-wiki,.x-risu-cnui-pt.x-risu-cnui-pt-wiki){--pt-accent:#3366cc;--pt-head-bg:#f8f9fa;--pt-head-fg:#1f2937;--pt-border:#cbd5e1;border-top:3px solid #3366cc!important}
:is(.cnui-pt.cnui-pt-wiki,.x-risu-cnui-pt.x-risu-cnui-pt-wiki) :is(.cnui-pt-toc-head,.x-risu-cnui-pt-toc-head),:is(.cnui-pt.cnui-pt-wiki,.x-risu-cnui-pt.x-risu-cnui-pt-wiki) :is(.cnui-pt-ib-head,.x-risu-cnui-pt-ib-head){background:#3366cc!important}
:is(.cnui-pt.cnui-pt-chie,.x-risu-cnui-pt.x-risu-cnui-pt-chie){--pt-accent:#e60033;--pt-head-bg:#fff5f6;--pt-head-fg:#be123c;--pt-border:#f5c2c7;border-top:3px solid #e60033!important}
:is(.cnui-pt.cnui-pt-dark,.x-risu-cnui-pt.x-risu-cnui-pt-dark){--pt-bg:#14171d;--pt-head-bg:#1b2028;--pt-head-fg:#f8fafc;--pt-border:#2c3442;--pt-text:#e5e7eb;--pt-muted:#94a3b8;--pt-soft:#1d232d}
:is(.cnui-pt-head,.x-risu-cnui-pt-head),:is(.cnui-pt-sbar-wrap,.x-risu-cnui-pt-sbar-wrap){display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px;background:var(--pt-head-bg)!important;color:var(--pt-head-fg)!important;border-bottom:1px solid var(--pt-border)}
:is(.cnui-pt-brand,.x-risu-cnui-pt-brand),:is(.cnui-pt-sbrand,.x-risu-cnui-pt-sbrand){display:inline-flex;align-items:center;gap:6px}
:is(.cnui-pt-brand,.x-risu-cnui-pt-brand) strong{font-size:14px!important;font-weight:800!important;color:var(--pt-head-fg)!important}
:is(.cnui-pt-sbrand,.x-risu-cnui-pt-sbrand){color:var(--pt-accent)!important;font-size:15px!important;font-weight:900!important}
:is(.cnui-pt-stamp,.x-risu-cnui-pt-stamp){margin-left:auto;font-size:11px!important;opacity:.88}
:is(.cnui-pt-press,.x-risu-cnui-pt-press),:is(.cnui-pt-rank,.x-risu-cnui-pt-rank),:is(.cnui-pt-sres-kind,.x-risu-cnui-pt-sres-kind){padding:1px 7px;border-radius:4px;background:var(--pt-soft)!important;border:1px solid var(--pt-border);color:var(--pt-text)!important;font-size:11px!important;font-weight:800!important}
:is(.cnui-pt-sres-kind,.x-risu-cnui-pt-sres-kind){color:var(--pt-accent)!important}
:is(.cnui-pt-sec-pill,.x-risu-cnui-pt-sec-pill){margin-left:auto;padding:2px 8px;border-radius:999px;background:var(--pt-soft)!important;border:1px solid var(--pt-border);font-size:11px!important;font-weight:700!important;color:var(--pt-muted)!important}
:is(.cnui-pt-doc,.x-risu-cnui-pt-doc),:is(.cnui-pt-kin-q,.x-risu-cnui-pt-kin-q){padding:14px 16px}
:is(.cnui-pt-para,.x-risu-cnui-pt-para){margin:0 0 9px!important;line-height:1.7!important}
:is(.cnui-pt-photo,.x-risu-cnui-pt-photo){display:flex;align-items:center;gap:8px;margin:10px 0;padding:10px 12px;border:1px solid var(--pt-border);border-radius:8px;background:var(--pt-soft)!important;font-size:12.5px!important}
:is(.cnui-pt-photo-tag,.x-risu-cnui-pt-photo-tag){padding:2px 7px;border-radius:4px;background:var(--pt-accent)!important;color:#fff!important;font-size:10.5px!important;font-weight:800!important;flex-shrink:0}
:is(.cnui-pt-doc-title,.x-risu-cnui-pt-doc-title){margin:0 0 8px!important;font-size:20px!important;font-weight:800!important;line-height:1.3!important;color:var(--pt-text)!important}
:is(.cnui-pt-cats,.x-risu-cnui-pt-cats){display:flex;align-items:center;flex-wrap:wrap;gap:5px;padding:6px 10px;margin-bottom:12px;border:1px solid var(--pt-border);border-radius:6px;background:var(--pt-soft)!important;font-size:12px!important}
:is(.cnui-pt-cat-lbl,.x-risu-cnui-pt-cat-lbl),:is(.cnui-pt-rel-lbl,.x-risu-cnui-pt-rel-lbl){font-weight:800!important;color:var(--pt-muted)!important}
:is(.cnui-pt-cat,.x-risu-cnui-pt-cat){color:#007a6e!important;font-weight:700!important}
:is(.cnui-pt-wiki-top,.x-risu-cnui-pt-wiki-top){display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:12px;align-items:start}
:is(.cnui-pt-toc,.x-risu-cnui-pt-toc),:is(.cnui-pt-infobox,.x-risu-cnui-pt-infobox){border:1px solid var(--pt-border);border-radius:6px;overflow:hidden;background:var(--pt-soft)!important}
:is(.cnui-pt-toc-head,.x-risu-cnui-pt-toc-head),:is(.cnui-pt-ib-head,.x-risu-cnui-pt-ib-head){cursor:pointer;list-style:none;padding:7px 11px;background:#00a495!important;color:#fff!important;font-size:12.5px!important;font-weight:800!important;user-select:none}
:is(.cnui-pt-toc-head,.x-risu-cnui-pt-toc-head)::-webkit-details-marker,:is(.cnui-pt-ib-head,.x-risu-cnui-pt-ib-head)::-webkit-details-marker,:is(.cnui-pt-fn-num,.x-risu-cnui-pt-fn-num)::-webkit-details-marker,:is(.cnui-pt-cmt-sum,.x-risu-cnui-pt-cmt-sum)::-webkit-details-marker{display:none}
:is(.cnui-pt-toc-list,.x-risu-cnui-pt-toc-list){padding:8px 11px;display:flex;flex-direction:column;gap:4px;font-size:12.5px!important}
:is(.cnui-pt-toc-item.is-sub,.x-risu-cnui-pt-toc-item.x-risu-is-sub){padding-left:14px;font-size:12px!important;color:var(--pt-muted)!important}
:is(.cnui-pt-ib-row,.x-risu-cnui-pt-ib-row){display:grid;grid-template-columns:92px minmax(0,1fr);border-top:1px solid var(--pt-border);font-size:12px!important}
:is(.cnui-pt-ib-k,.x-risu-cnui-pt-ib-k){padding:6px 8px;background:rgba(0,164,149,.09)!important;font-weight:800!important;color:#007a6e!important}
:is(.cnui-pt-ib-v,.x-risu-cnui-pt-ib-v){padding:6px 9px;background:var(--pt-bg)!important}
:is(.cnui-pt-h,.x-risu-cnui-pt-h){margin:14px 0 6px!important;padding-bottom:4px;border-bottom:1px solid var(--pt-border);font-size:15.5px!important;font-weight:800!important;color:var(--pt-text)!important}
:is(.cnui-pt-h.is-sub,.x-risu-cnui-pt-h.x-risu-is-sub){font-size:14px!important;border-bottom-style:dashed}
:is(.cnui-pt-hnum,.x-risu-cnui-pt-hnum){color:#00a495!important;margin-right:4px;font-weight:800!important}
:is(.cnui-pt-del,.x-risu-cnui-pt-del){color:var(--pt-muted)!important;text-decoration:line-through}
:is(.cnui-pt-fn,.x-risu-cnui-pt-fn){display:inline}
:is(.cnui-pt-fn-num,.x-risu-cnui-pt-fn-num){display:inline;cursor:pointer;list-style:none;color:#0275d8!important;font-size:11.5px!important;font-weight:800!important;vertical-align:super;padding:0 2px}
:is(.cnui-pt-fn-body,.x-risu-cnui-pt-fn-body){display:inline-block;margin:2px 4px;padding:2px 8px;border:1px solid #b7dfd9;border-radius:5px;background:#f0faf8!important;color:#1f2937!important;font-size:12px!important;line-height:1.45!important}
:is(.cnui-pt-breaking,.x-risu-cnui-pt-breaking){display:flex;align-items:center;gap:7px;padding:7px 14px;background:#dc2626!important;color:#fff!important;font-size:12px!important}
:is(.cnui-pt-breaking,.x-risu-cnui-pt-breaking) strong{font-weight:900!important}
:is(.cnui-pt-news-title,.x-risu-cnui-pt-news-title){margin:0 0 8px!important;font-size:17.5px!important;font-weight:800!important;line-height:1.4!important;color:var(--pt-text)!important}
:is(.cnui-pt-news-meta,.x-risu-cnui-pt-news-meta){display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid var(--pt-border);font-size:11.5px!important;color:var(--pt-muted)!important}
:is(.cnui-pt-react,.x-risu-cnui-pt-react){display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding-top:10px;margin-top:10px;border-top:1px dashed var(--pt-border);font-size:12px!important;font-weight:700!important;color:var(--pt-muted)!important}
:is(.cnui-pt-cmt-box,.x-risu-cnui-pt-cmt-box){border-top:1px solid var(--pt-border);background:var(--pt-soft)!important}
:is(.cnui-pt-cmt-sum,.x-risu-cnui-pt-cmt-sum){cursor:pointer;list-style:none;padding:8px 14px;font-size:12.5px!important;font-weight:800!important;color:var(--pt-text)!important;user-select:none}
:is(.cnui-pt-cmt-list,.x-risu-cnui-pt-cmt-list){border-top:1px solid var(--pt-border)}
:is(.cnui-pt-cmt,.x-risu-cnui-pt-cmt),:is(.cnui-pt-sres,.x-risu-cnui-pt-sres),:is(.cnui-pt-ans,.x-risu-cnui-pt-ans){padding:10px 14px;border-bottom:1px solid var(--pt-border);background:var(--pt-bg)!important}
:is(.cnui-pt-cmt,.x-risu-cnui-pt-cmt):last-child,:is(.cnui-pt-sres,.x-risu-cnui-pt-sres):last-child,:is(.cnui-pt-ans,.x-risu-cnui-pt-ans):last-child{border-bottom:0}
:is(.cnui-pt-cmt.is-reply,.x-risu-cnui-pt-cmt.x-risu-is-reply){padding-left:28px;background:var(--pt-soft)!important}
:is(.cnui-pt-cmt-head,.x-risu-cnui-pt-cmt-head),:is(.cnui-pt-ans-head,.x-risu-cnui-pt-ans-head){display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;font-size:12px!important}
:is(.cnui-pt-cmt-head,.x-risu-cnui-pt-cmt-head) b,:is(.cnui-pt-ans-head,.x-risu-cnui-pt-ans-head) b{color:var(--pt-text)!important}
:is(.cnui-pt-cmt-stat,.x-risu-cnui-pt-cmt-stat){margin-left:auto;font-size:11px!important;color:var(--pt-muted)!important}
:is(.cnui-pt-cmt-body,.x-risu-cnui-pt-cmt-body){font-size:13px!important;line-height:1.55!important}
:is(.cnui-pt-sinput,.x-risu-cnui-pt-sinput){flex:1;min-width:170px;display:flex;align-items:center;justify-content:space-between;padding:5px 10px 5px 13px;border:2px solid var(--pt-accent);border-radius:999px;background:var(--pt-bg)!important;color:var(--pt-text)!important;font-size:13px!important;font-weight:700!important}
:is(.cnui-pt-sbtn,.x-risu-cnui-pt-sbtn){padding:2px 9px;border-radius:999px;background:var(--pt-accent)!important;color:#fff!important;font-size:11px!important;font-weight:800!important}
:is(.cnui-pt-scount,.x-risu-cnui-pt-scount){padding:6px 14px;font-size:11.5px!important;color:var(--pt-muted)!important;border-bottom:1px solid var(--pt-border)}
:is(.cnui-pt-rel,.x-risu-cnui-pt-rel){display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:7px 14px;background:var(--pt-soft)!important;border-bottom:1px solid var(--pt-border);font-size:11.5px!important}
:is(.cnui-pt-rel-chip,.x-risu-cnui-pt-rel-chip){padding:2px 8px;border-radius:999px;background:var(--pt-bg)!important;border:1px solid var(--pt-border);color:var(--pt-text)!important;font-weight:600!important}
:is(.cnui-pt-sres-top,.x-risu-cnui-pt-sres-top){display:flex;align-items:center;gap:6px;margin-bottom:3px;font-size:11.5px!important;color:var(--pt-muted)!important}
:is(.cnui-pt-sres-title,.x-risu-cnui-pt-sres-title){margin:0 0 4px!important;font-size:14.5px!important;font-weight:800!important;color:#1a0dab!important;line-height:1.35!important}
:is(.cnui-pt-sres-snip,.x-risu-cnui-pt-sres-snip){font-size:12.5px!important;color:var(--pt-muted)!important;line-height:1.5!important}
:is(.cnui-pt-bounty,.x-risu-cnui-pt-bounty){padding:2px 8px;border-radius:999px;background:#fef3c7!important;color:#b45309!important;font-size:11px!important;font-weight:800!important}
:is(.cnui-pt-kin-q,.x-risu-cnui-pt-kin-q){border-bottom:1px solid var(--pt-border)}
:is(.cnui-pt-kin-qhead,.x-risu-cnui-pt-kin-qhead){display:flex;align-items:flex-start;gap:8px;margin-bottom:8px}
:is(.cnui-pt-qmark,.x-risu-cnui-pt-qmark){width:24px;height:24px;flex:0 0 24px;border-radius:999px;background:#00c73c!important;color:#fff!important;display:inline-flex;align-items:center;justify-content:center;font-size:13px!important;font-weight:900!important}
:is(.cnui-pt-qmark.is-a,.x-risu-cnui-pt-qmark.x-risu-is-a){background:#2563eb!important}
:is(.cnui-pt-kin-title,.x-risu-cnui-pt-kin-title){margin:0!important;font-size:16px!important;font-weight:800!important;line-height:1.4!important;color:var(--pt-text)!important}
:is(.cnui-pt-ans.is-adopted,.x-risu-cnui-pt-ans.x-risu-is-adopted){background:#f4fcf6!important}
:is(.cnui-pt-adopted,.x-risu-cnui-pt-adopted){margin-left:auto;padding:2px 8px;border-radius:999px;background:#00c73c!important;color:#fff!important;font-size:11px!important;font-weight:800!important}
:is(.cnui-pt-kin-reps,.x-risu-cnui-pt-kin-reps){margin-top:8px;padding-top:7px;border-top:1px dashed var(--pt-border);display:flex;flex-direction:column;gap:4px;font-size:12px!important;color:var(--pt-muted)!important}
:is(.cnui-pt-kin-rep,.x-risu-cnui-pt-kin-rep) b{color:var(--pt-text)!important;margin-right:4px}
:is(.cnui-pt-empty,.x-risu-cnui-pt-empty){padding:14px;text-align:center;font-size:12.5px!important;color:var(--pt-muted)!important}
:is(.cnui-pt.cnui-view-mobile,.x-risu-cnui-pt.x-risu-cnui-view-mobile) :is(.cnui-pt-wiki-top,.x-risu-cnui-pt-wiki-top){grid-template-columns:1fr!important}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-pt,.x-risu-cnui-pt){margin:0!important;border-radius:0!important;border-left:0!important;border-right:0!important}
@media(max-width:600px){:is(.cnui-pt-doc,.x-risu-cnui-pt-doc),:is(.cnui-pt-kin-q,.x-risu-cnui-pt-kin-q),:is(.cnui-pt-ans,.x-risu-cnui-pt-ans){padding:11px 12px}:is(.cnui-pt-wiki-top,.x-risu-cnui-pt-wiki-top){grid-template-columns:1fr!important}}
`;
