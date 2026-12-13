  // Phase 4 Stage 2 (v0.3.0): Shortform 4-Platform CSS
  // Pure PNG icons, lightweight layout, full RisuAI x-risu- composite selectors, responsive 360px+ safe.
  const SHORTFORM_CSS = `/* CNUI v0.3.0 Shortform 4-Platform UI */
:is(.cnui-sf,.x-risu-cnui-sf){--sf-accent:#ff0033;--sf-accent-ink:#ffffff;--sf-stage-a:#181118;--sf-stage-b:#0c0f16;display:block;width:min(100%,390px);max-width:100%;margin:14px auto 18px;border-radius:16px;overflow:hidden;border:1px solid #2b3240;background:#10141c;color:#f1f5f9!important;font-family:Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Malgun Gothic',sans-serif!important;font-size:13px!important;line-height:1.48!important;text-align:left!important;box-sizing:border-box;overflow-wrap:break-word;}
:is(.cnui-sf,.x-risu-cnui-sf) *{box-sizing:border-box;text-shadow:none!important;font-family:inherit!important;}
:is(.cnui-sf.cnui-sf-ytshorts,.x-risu-cnui-sf.x-risu-cnui-sf-ytshorts){--sf-accent:#ff0033;--sf-accent-ink:#ffffff;--sf-stage-a:#260d14;--sf-stage-b:#0d1016;}
:is(.cnui-sf.cnui-sf-tiktokshort,.x-risu-cnui-sf.x-risu-cnui-sf-tiktokshort){--sf-accent:#fe2c55;--sf-accent-ink:#ffffff;--sf-stage-a:#171022;--sf-stage-b:#0a181c;}
:is(.cnui-sf.cnui-sf-chzzkclip,.x-risu-cnui-sf.x-risu-cnui-sf-chzzkclip){--sf-accent:#00ffa3;--sf-accent-ink:#071a12;--sf-stage-a:#0a241b;--sf-stage-b:#0d131a;}
:is(.cnui-sf.cnui-sf-soopclip,.x-risu-cnui-sf.x-risu-cnui-sf-soopclip){--sf-accent:#29b6f6;--sf-accent-ink:#061726;--sf-stage-a:#0b223a;--sf-stage-b:#0d121c;}
:is(.cnui-sf-stage,.x-risu-cnui-sf-stage){position:relative;display:flex;flex-direction:column;justify-content:space-between;min-height:310px;background:linear-gradient(165deg,var(--sf-stage-a) 0%,var(--sf-stage-b) 72%,#090b10 100%);color:#f8fafc!important;}
:is(.cnui-sf-top,.x-risu-cnui-sf-top){display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 13px 8px;flex-wrap:wrap;}
:is(.cnui-sf-brand,.x-risu-cnui-sf-brand){display:inline-flex;align-items:center;gap:6px;}
:is(.cnui-sf-brand,.x-risu-cnui-sf-brand) strong{font-size:13px!important;font-weight:900!important;letter-spacing:.02em;color:#ffffff!important;}
:is(.cnui-sf-meta,.x-risu-cnui-sf-meta){display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;}
:is(.cnui-sf-cat,.x-risu-cnui-sf-cat),:is(.cnui-sf-views,.x-risu-cnui-sf-views),:is(.cnui-sf-dur,.x-risu-cnui-sf-dur){font-size:11px!important;font-weight:700!important;padding:2px 7px;border-radius:999px;background:rgba(15,23,42,.66);border:1px solid rgba(255,255,255,.14);color:#e2e8f0!important;}
:is(.cnui-sf-cat,.x-risu-cnui-sf-cat){border-color:var(--sf-accent);color:#ffffff!important;}
:is(.cnui-sf-visual,.x-risu-cnui-sf-visual){padding:8px 14px 10px;display:flex;flex-direction:column;gap:8px;min-height:110px;justify-content:center;}
:is(.cnui-sf-visual.cnui-sf-visual-min,.x-risu-cnui-sf-visual.x-risu-cnui-sf-visual-min){align-items:center;min-height:132px;}
:is(.cnui-sf-play-badge,.x-risu-cnui-sf-play-badge){width:50px;height:50px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgba(0,0,0,.46);border:2px solid var(--sf-accent);color:#ffffff!important;font-size:20px!important;padding-left:3px;}
:is(.cnui-sf-visual-hint,.x-risu-cnui-sf-visual-hint){font-size:11.5px!important;color:#94a3b8!important;font-weight:700!important;}
:is(.cnui-sf-scene,.x-risu-cnui-sf-scene){padding:10px 12px;border-radius:10px;background:rgba(0,0,0,.34);border:1px solid rgba(255,255,255,.1);color:#e2e8f0!important;font-size:12.5px!important;line-height:1.58!important;}
:is(.cnui-sf-caption,.x-risu-cnui-sf-caption){padding:0 14px 8px;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;}
:is(.cnui-sf-caption,.x-risu-cnui-sf-caption) span{display:inline-block;padding:4px 10px;border-radius:6px;background:rgba(0,0,0,.72);color:#fef08a!important;font-size:13px!important;font-weight:800!important;line-height:1.45!important;}
:is(.cnui-sf-bottom,.x-risu-cnui-sf-bottom){display:flex;align-items:flex-end;justify-content:space-between;gap:10px;padding:10px 12px 12px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.68) 45%,rgba(0,0,0,.86));}
:is(.cnui-sf-overlay,.x-risu-cnui-sf-overlay){flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;}
:is(.cnui-sf-creator-row,.x-risu-cnui-sf-creator-row){display:flex;align-items:center;gap:7px;flex-wrap:wrap;}
:is(.cnui-sf-av,.x-risu-cnui-sf-av){width:28px;height:28px;flex:0 0 28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--sf-accent);color:var(--sf-accent-ink)!important;font-weight:900!important;font-size:13px!important;}
:is(.cnui-sf-creator,.x-risu-cnui-sf-creator){font-size:13px!important;font-weight:800!important;color:#ffffff!important;}
:is(.cnui-sf-cta,.x-risu-cnui-sf-cta){padding:2px 9px;border-radius:999px;background:var(--sf-accent);color:var(--sf-accent-ink)!important;font-size:11px!important;font-weight:800!important;}
:is(.cnui-sf-title,.x-risu-cnui-sf-title){font-size:13.5px!important;font-weight:700!important;color:#f8fafc!important;line-height:1.45!important;}
:is(.cnui-sf-tag,.x-risu-cnui-sf-tag){color:#7dd3fc!important;font-weight:700!important;}
:is(.cnui-sf-clipper,.x-risu-cnui-sf-clipper){font-size:11.5px!important;color:#94a3b8!important;}
:is(.cnui-sf-audio,.x-risu-cnui-sf-audio){display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.1);color:#e2e8f0!important;font-size:11.5px!important;}
:is(.cnui-sf-audio,.x-risu-cnui-sf-audio) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
:is(.cnui-sf-audio,.x-risu-cnui-sf-audio) span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
:is(.cnui-sf-rail,.x-risu-cnui-sf-rail){display:flex;flex-direction:column;align-items:center;gap:9px;flex:0 0 46px;}
:is(.cnui-sf-act,.x-risu-cnui-sf-act){display:flex;flex-direction:column;align-items:center;gap:2px;}
:is(.cnui-sf-act-ic,.x-risu-cnui-sf-act-ic){width:34px;height:34px;border-radius:50%;background:rgba(15,23,42,.72);border:1px solid rgba(255,255,255,.16);display:inline-flex;align-items:center;justify-content:center;}
:is(.cnui-sf-act-ic,.x-risu-cnui-sf-act-ic) :is(.cnui-sp,.x-risu-cnui-sp){width:18px!important;height:18px!important;}
:is(.cnui-sf-act,.x-risu-cnui-sf-act) b{font-size:10.5px!important;font-weight:700!important;color:#e2e8f0!important;white-space:nowrap;}
:is(.cnui-sf-progress,.x-risu-cnui-sf-progress){height:3px;width:100%;background:rgba(255,255,255,.18);}
:is(.cnui-sf-progress,.x-risu-cnui-sf-progress) span{display:block;height:100%;width:42%;background:var(--sf-accent);}
/* Comments drawer (Zero-Lag <details>) */
:is(.cnui-sf-comments,.x-risu-cnui-sf-comments){background:#121722;border-top:1px solid rgba(255,255,255,.1);}
:is(.cnui-sf-comments-btn,.x-risu-cnui-sf-comments-btn){cursor:pointer;list-style:none;display:flex;align-items:center;gap:7px;padding:9px 13px;font-size:12.5px!important;font-weight:800!important;color:#cbd5e1!important;user-select:none;}
:is(.cnui-sf-comments-btn,.x-risu-cnui-sf-comments-btn)::-webkit-details-marker{display:none;}
:is(.cnui-sf-comments-btn,.x-risu-cnui-sf-comments-btn) :is(.cnui-sp,.x-risu-cnui-sp){width:15px!important;height:15px!important;}
:is(.cnui-sf-cmt-list,.x-risu-cnui-sf-cmt-list){display:flex;flex-direction:column;border-top:1px solid rgba(255,255,255,.07);}
:is(.cnui-sf-cmt,.x-risu-cnui-sf-cmt){padding:9px 13px;border-bottom:1px solid rgba(255,255,255,.06);}
:is(.cnui-sf-cmt,.x-risu-cnui-sf-cmt):last-child{border-bottom:0;}
:is(.cnui-sf-cmt.is-reply,.x-risu-cnui-sf-cmt.x-risu-is-reply){padding-left:26px;background:rgba(255,255,255,.03);border-left:2px solid var(--sf-accent);}
:is(.cnui-sf-cmt-head,.x-risu-cnui-sf-cmt-head){display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;}
:is(.cnui-sf-cmt-head,.x-risu-cnui-sf-cmt-head) strong{font-size:12px!important;font-weight:800!important;color:#f8fafc!important;}
:is(.cnui-sf-cmt-head,.x-risu-cnui-sf-cmt-head) small{font-size:11px!important;color:#94a3b8!important;}
:is(.cnui-sf-c-badge,.x-risu-cnui-sf-c-badge){font-size:10px!important;font-weight:800!important;padding:1px 6px;border-radius:999px;background:rgba(148,163,184,.2);color:#e2e8f0!important;}
:is(.cnui-sf-c-badge.is-pin,.x-risu-cnui-sf-c-badge.x-risu-is-pin){background:rgba(56,189,248,.22);color:#7dd3fc!important;}
:is(.cnui-sf-c-badge.is-creator,.x-risu-cnui-sf-c-badge.x-risu-is-creator){background:var(--sf-accent);color:var(--sf-accent-ink)!important;}
:is(.cnui-sf-c-badge.is-heart,.x-risu-cnui-sf-c-badge.x-risu-is-heart){background:rgba(244,63,94,.22);color:#fda4af!important;}
:is(.cnui-sf-c-like,.x-risu-cnui-sf-c-like){margin-left:auto;font-size:11px!important;color:#fda4af!important;font-weight:700!important;}
:is(.cnui-sf-cmt-body,.x-risu-cnui-sf-cmt-body){font-size:12.5px!important;color:#e2e8f0!important;line-height:1.5!important;}
:is(.cnui-sf.cnui-sf-theme-light,.x-risu-cnui-sf.x-risu-cnui-sf-theme-light) :is(.cnui-sf-comments,.x-risu-cnui-sf-comments){background:#f8fafc;border-top-color:#e2e8f0;}
:is(.cnui-sf.cnui-sf-theme-light,.x-risu-cnui-sf.x-risu-cnui-sf-theme-light) :is(.cnui-sf-comments-btn,.x-risu-cnui-sf-comments-btn),:is(.cnui-sf.cnui-sf-theme-light,.x-risu-cnui-sf.x-risu-cnui-sf-theme-light) :is(.cnui-sf-cmt-head,.x-risu-cnui-sf-cmt-head) strong,:is(.cnui-sf.cnui-sf-theme-light,.x-risu-cnui-sf.x-risu-cnui-sf-theme-light) :is(.cnui-sf-cmt-body,.x-risu-cnui-sf-cmt-body){color:#0f172a!important;}
:is(.cnui-sf.cnui-sf-theme-light,.x-risu-cnui-sf.x-risu-cnui-sf-theme-light) :is(.cnui-sf-cmt,.x-risu-cnui-sf-cmt){border-bottom-color:#e2e8f0;}
`;
