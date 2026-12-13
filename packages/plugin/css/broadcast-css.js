  // Phase 6 (v0.6.0): Broadcast · Security · Clinical Telemetry CSS (<= 10 KB, Zero-Lag, Full x-risu-)
  const BROADCAST_CSS = `/* CNUI .cnui-bc */
:is(.cnui-bc,.x-risu-cnui-bc){--bg:#0c0f14;--pn:#131822;--bd:#273042;--tx:#e5ebf4;--mu:#94a3b8;--m:ui-monospace,SFMono-Regular,Consolas,monospace;display:block;position:relative;width:100%;max-width:100%;margin:14px 0 18px;border:1px solid var(--bd);border-radius:10px;overflow:hidden;background:var(--bg)!important;color:var(--tx)!important;font:13px/1.58 'Pretendard','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif!important;text-align:left!important;overflow-wrap:break-word;content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint}
:is(.cnui-bc,.x-risu-cnui-bc) *{box-sizing:border-box;text-shadow:none!important}
:is(.cnui-bc,.x-risu-cnui-bc) img{max-width:100%!important;height:auto!important;border-radius:4px}
:is(.cnui-bc,.x-risu-cnui-bc) :is(.cnui-sp,.x-risu-cnui-sp){width:15px!important;height:15px!important}
:is(.cnui-bc,.x-risu-cnui-bc):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)),
:is(.cnui-bc,.x-risu-cnui-bc):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)){contain:none!important;overflow:visible!important}
:is(.cnui-bc-hud-top,.x-risu-cnui-bc-hud-top),:is(.cnui-bc-med-head,.x-risu-cnui-bc-med-head){display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 12px;border-bottom:1px solid var(--bd);background:#080b10!important;font:11.5px/1.4 var(--m)!important}
:is(.cnui-bc-hud-top,.x-risu-cnui-bc-hud-top)>span:first-child,:is(.cnui-bc-med-head,.x-risu-cnui-bc-med-head)>span:first-child{display:inline-flex;align-items:center;gap:5px;font-weight:800!important}
:is(.cnui-bc-hud-top,.x-risu-cnui-bc-hud-top)>span:last-child,:is(.cnui-bc-med-head,.x-risu-cnui-bc-med-head)>span:last-child{margin-left:auto;color:#cbd5e1!important;font-size:11px!important}
:is(.cnui-bc-rec,.x-risu-cnui-bc-rec){color:#f87171!important}
:is(.cnui-bc-camid,.x-risu-cnui-bc-camid){padding:1px 6px;border-radius:4px;background:rgba(255,255,255,.08)!important;color:#f8fafc!important;font-weight:700!important}
:is(.cnui-bc-loc,.x-risu-cnui-bc-loc){color:var(--mu)!important}
:is(.cnui-bc-alert,.x-risu-cnui-bc-alert),:is(.cnui-bc-live-pill,.x-risu-cnui-bc-live-pill){padding:1px 7px;border-radius:3px;background:#dc2626!important;color:#fff!important;font-weight:900!important;font-size:10.5px!important}
:is(.cnui-bc-frame,.x-risu-cnui-bc-frame){position:relative;aspect-ratio:16/9;min-height:146px;background:#0a0e12!important;display:flex;align-items:center;justify-content:center;overflow:hidden}
:is(.cnui-bc-scanlines,.x-risu-cnui-bc-scanlines){position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(255,255,255,.03) 0 1px,transparent 1px 4px);z-index:2}
:is(.cnui-bc-frame,.x-risu-cnui-bc-frame)>div:last-child{position:relative;z-index:1;width:100%;padding:14px 16px;display:flex;flex-direction:column;gap:8px}
:is(.cnui-bc-caption,.x-risu-cnui-bc-caption){width:100%;padding:8px 11px;border-radius:6px;background:rgba(10,14,18,.78)!important;border:1px solid rgba(148,163,184,.22);color:#e2e8f0!important;font:12.5px/1.5 var(--m)!important}
:is(.cnui-bc-multicam,.x-risu-cnui-bc-multicam){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px;background:#1e293b}
:is(.cnui-bc-camcell,.x-risu-cnui-bc-camcell){position:relative;min-height:100px;padding:24px 10px 10px;background:#090d11!important;font:11.5px/1.45 var(--m)!important;color:#cbd5e1!important}
:is(.cnui-bc-camcell,.x-risu-cnui-bc-camcell)>span{position:absolute;top:6px;left:7px;z-index:3;padding:1px 6px;border-radius:3px;background:rgba(0,0,0,.72)!important;color:#38bdf8!important;font-size:10px!important;font-weight:800!important}
:is(.cnui-bc-tele,.x-risu-cnui-bc-tele),:is(.cnui-bc-log,.x-risu-cnui-bc-log){display:flex;padding:7px 12px;border-top:1px solid var(--bd);font:11.5px/1.45 var(--m)!important}
:is(.cnui-bc-tele,.x-risu-cnui-bc-tele){flex-wrap:wrap;gap:12px;background:#0f172a!important;color:#38bdf8!important}
:is(.cnui-bc-log,.x-risu-cnui-bc-log){flex-direction:column;gap:4px;background:#0d121a!important;color:#cbd5e1!important}
:is(.cnui-bc-log,.x-risu-cnui-bc-log)>div{padding-left:8px;border-left:2px solid #475569}
:is(.cnui-bc-tv,.x-risu-cnui-bc-tv){--bd:#1e3a5f;background:#0b1526!important}
:is(.cnui-bc-station,.x-risu-cnui-bc-station){color:#f8fafc!important;font-size:13px!important;font-family:inherit!important}
:is(.cnui-bc-tv-stage,.x-risu-cnui-bc-tv-stage){min-height:130px;padding:14px 16px;background:linear-gradient(160deg,#0f2038,#091220)!important;display:flex;flex-direction:column;gap:8px;justify-content:center}
:is(.cnui-bc-tv-line,.x-risu-cnui-bc-tv-line){padding:8px 11px;border-radius:6px;background:rgba(15,23,42,.72)!important;border-left:3px solid #38bdf8;color:#f1f5f9!important;font-size:13.5px!important}
:is(.cnui-bc-tv-line,.x-risu-cnui-bc-tv-line)>span{display:inline-block;margin-bottom:3px;font-size:11px!important;font-weight:800!important;color:#7dd3fc!important}
:is(.cnui-bc-chyron,.x-risu-cnui-bc-chyron){display:flex;background:#0f172a!important;border-top:2px solid #dc2626}
:is(.cnui-bc-chyron,.x-risu-cnui-bc-chyron)>span{display:flex;align-items:center;padding:8px 13px;background:#dc2626!important;color:#fff!important;font-weight:900!important;flex-shrink:0}
:is(.cnui-bc-chyron,.x-risu-cnui-bc-chyron)>div{padding:8px 13px;min-width:0;flex:1}
:is(.cnui-bc-chyron,.x-risu-cnui-bc-chyron)>div>div:first-child{font-size:15.5px!important;font-weight:900!important;color:#fff!important;line-height:1.35!important}
:is(.cnui-bc-chyron,.x-risu-cnui-bc-chyron)>div>div+div{margin-top:2px;font-size:12px!important;color:#cbd5e1!important}
:is(.cnui-bc-ticker,.x-risu-cnui-bc-ticker){display:flex;align-items:center;gap:8px;padding:6px 12px;background:#020617!important;border-top:1px solid #1e293b;font-size:11.5px!important;color:#e2e8f0!important}
:is(.cnui-bc-ticker,.x-risu-cnui-bc-ticker)>span:first-child{padding:1px 6px;border-radius:3px;background:#1d4ed8!important;color:#fff!important;font-weight:800!important;font-size:10.5px!important;flex-shrink:0}
:is(.cnui-bc-icu,.x-risu-cnui-bc-icu){background:#05080c!important;border-color:#1e293b}
:is(.cnui-bc-icu-brand,.x-risu-cnui-bc-icu-brand){color:#34d399!important}
:is(.cnui-bc-alarm,.x-risu-cnui-bc-alarm){padding:7px 12px;background:#991b1b!important;color:#fef2f2!important;font-weight:800!important;font-size:12px!important;border-bottom:1px solid #dc2626}
:is(.cnui-bc-ecg,.x-risu-cnui-bc-ecg){height:40px;background:repeating-linear-gradient(90deg,rgba(34,197,94,.09) 0 1px,transparent 1px 16px),repeating-linear-gradient(180deg,rgba(34,197,94,.09) 0 1px,transparent 1px 10px),#03070b!important;border-bottom:1px solid #1e293b;display:flex;align-items:center;padding:0 10px}
:is(.cnui-bc-ecg,.x-risu-cnui-bc-ecg)>span{font:10px/1.2 var(--m)!important;color:#4ade80!important;background:rgba(3,7,11,.78)!important;padding:1px 5px;border-radius:3px}
:is(.cnui-bc-ecg,.x-risu-cnui-bc-ecg)>div{flex:1;height:2px;margin-left:8px;background:repeating-linear-gradient(90deg,#22c55e 0 18px,transparent 18px 20px,#4ade80 20px 26px,#22c55e 26px 46px)}
:is(.cnui-bc-vitals,.x-risu-cnui-bc-vitals){display:grid;grid-template-columns:repeat(auto-fit,minmax(106px,1fr));gap:1px;background:#1e293b}
:is(.cnui-bc-vitals,.x-risu-cnui-bc-vitals)>div{padding:10px 12px;background:#070c12!important;display:flex;flex-direction:column;gap:2px;font-family:var(--m)!important}
:is(.cnui-bc-vitals,.x-risu-cnui-bc-vitals)>div>span{font-size:10.5px!important;color:#94a3b8!important;font-weight:700!important}
:is(.cnui-bc-vitals,.x-risu-cnui-bc-vitals)>div>b{font-size:21px!important;font-weight:900!important;line-height:1.15!important;color:#f8fafc!important}
:is(.cnui-bc-vitals,.x-risu-cnui-bc-vitals)>div:nth-child(1)>b{color:#4ade80!important}
:is(.cnui-bc-vitals,.x-risu-cnui-bc-vitals)>div:nth-child(2)>b{color:#38bdf8!important}
:is(.cnui-bc-vitals,.x-risu-cnui-bc-vitals)>div:nth-child(3)>b{color:#fb923c!important}
:is(.cnui-bc-vitals,.x-risu-cnui-bc-vitals)>div:nth-child(4)>b{color:#fde047!important}
:is(.cnui-bc-meddoc,.x-risu-cnui-bc-meddoc){--bg:#fff;--pn:#f8fafc;--bd:#cbd5e1;--tx:#111827;--mu:#475569;border-top:3px solid #0284c7!important}
:is(.cnui-bc-meddoc,.x-risu-cnui-bc-meddoc) :is(b,th,td,p){color:var(--tx)!important}
:is(.cnui-bc-med-head,.x-risu-cnui-bc-med-head){padding:11px 14px;background:var(--pn)!important;font:inherit!important}
:is(.cnui-bc-med-head,.x-risu-cnui-bc-med-head)>span:first-child{font-size:15px!important;color:var(--tx)!important}
:is(.cnui-bc-med-head,.x-risu-cnui-bc-med-head)>span:last-child{color:var(--mu)!important}
:is(.cnui-bc-med-hosp,.x-risu-cnui-bc-med-hosp){padding:2px 8px;border-radius:4px;background:#e0f2fe!important;color:#0369a1!important;font-size:11.5px!important;font-weight:800!important}
:is(.cnui-bc-med-meta,.x-risu-cnui-bc-med-meta){display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px 12px;padding:10px 14px;border-bottom:1px solid var(--bd);background:#fff!important}
:is(.cnui-bc-med-meta,.x-risu-cnui-bc-med-meta)>div{display:flex;flex-direction:column;gap:2px}
:is(.cnui-bc-med-meta,.x-risu-cnui-bc-med-meta) span{font-size:11px!important;font-weight:700!important;color:var(--mu)!important}
:is(.cnui-bc-mcell-wide,.x-risu-cnui-bc-mcell-wide){grid-column:1/-1}
:is(.cnui-bc-tbl-wrap,.x-risu-cnui-bc-tbl-wrap){width:100%;overflow-x:auto;padding:10px 14px 4px}
:is(.cnui-bc-meddoc,.x-risu-cnui-bc-meddoc) table{width:100%;border-collapse:collapse;font-size:12.5px!important}
:is(.cnui-bc-meddoc,.x-risu-cnui-bc-meddoc) :is(th,td){padding:7px 8px;text-align:left;border-bottom:1px solid #e2e8f0}
:is(.cnui-bc-meddoc,.x-risu-cnui-bc-meddoc) th{background:#f1f5f9!important;font-weight:800!important;border-bottom:2px solid #cbd5e1}
:is(.cnui-bc-med-body,.x-risu-cnui-bc-med-body){padding:10px 14px 13px}
:is(.cnui-bc-med-body,.x-risu-cnui-bc-med-body) p{margin:0 0 6px!important}
:is(.cnui-bc-med-body,.x-risu-cnui-bc-med-body) p:last-child{margin-bottom:0!important}
@media(max-width:600px){:is(.cnui-bc-multicam,.x-risu-cnui-bc-multicam){grid-template-columns:1fr}}
`;
