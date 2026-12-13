  // Phase 6 (v0.6.0) Realtime CSS (<= 10 KB, full x-risu- pairs)
  const REALTIME_CSS = `:is(.cnui-rt,.x-risu-cnui-rt){--rt-bg:#14171f;--rt-sf:#1c212c;--rt-bd:#2c3342;--rt-text:#eef2f7;--rt-mt:#94a3b8;--rt-ac:#3b82f6;--rt-up:#ef4444;--rt-dn:#3b82f6;display:block;width:100%;max-width:680px;margin:14px auto 18px;border-radius:14px;overflow:hidden;border:1px solid var(--rt-bd);background:var(--rt-bg);color:var(--rt-text)!important;font-family:'Pretendard','Noto Sans KR','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.48!important;text-align:left;box-sizing:border-box;overflow-wrap:break-word;box-shadow:0 3px 10px rgba(0,0,0,.22);content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint}
:is(.cnui-rt,.x-risu-cnui-rt) *{box-sizing:border-box;text-shadow:none!important}
:is(.cnui-rt.cnui-rt-theme-light,.x-risu-cnui-rt.x-risu-cnui-rt-theme-light){--rt-bg:#fff;--rt-sf:#f5f7fa;--rt-bd:#dfe4ec;--rt-text:#141821;--rt-mt:#5c667a}
:is(.cnui-rt.cnui-rt-theme-light,.x-risu-cnui-rt.x-risu-cnui-rt-theme-light) :is(strong,b,h3){color:var(--rt-text)!important}
:is(.cnui-rt.cnui-view-mobile,.x-risu-cnui-rt.x-risu-cnui-view-mobile){max-width:440px}
:is(.cnui-rt-market.is-global,.x-risu-cnui-rt-market.x-risu-is-global){--rt-up:#22c55e;--rt-dn:#ef4444}
:is(.cnui-rt-head,.x-risu-cnui-rt-head),:is(.cnui-rt-khero,.x-risu-cnui-rt-khero){display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px}
:is(.cnui-rt-head,.x-risu-cnui-rt-head){background:var(--rt-sf);border-bottom:1px solid var(--rt-bd);border-top:3px solid var(--rt-ac)}
:is(.cnui-rt-brand,.x-risu-cnui-rt-brand),:is(.cnui-rt-hmeta,.x-risu-cnui-rt-hmeta){display:inline-flex;align-items:center;gap:7px}
:is(.cnui-rt-brand,.x-risu-cnui-rt-brand){font-weight:800;min-width:0}
:is(.cnui-rt-hmeta,.x-risu-cnui-rt-hmeta){font-size:11.5px;color:var(--rt-mt)!important;flex-shrink:0;font-variant-numeric:tabular-nums}
:is(.cnui-rt-rec,.x-risu-cnui-rt-rec){font-style:normal;color:#ef4444!important;font-weight:800}
:is(.cnui-rt-title,.x-risu-cnui-rt-title){margin:0!important;font-size:16px!important;font-weight:800!important;line-height:1.3!important}
:is(.cnui-rt-sec,.x-risu-cnui-rt-sec){border-top:1px solid var(--rt-bd);padding:9px 14px 11px;background:var(--rt-sf)}
:is(.cnui-rt-sec-btn,.x-risu-cnui-rt-sec-btn){cursor:pointer;list-style:none;font-size:12px;font-weight:800;user-select:none}
:is(.cnui-rt-sec-btn,.x-risu-cnui-rt-sec-btn)::-webkit-details-marker{display:none}
:is(.cnui-rt,.x-risu-cnui-rt) img{max-width:100%!important;height:auto;border-radius:8px;display:block}
:is(.cnui-rt-vshare,.x-risu-cnui-rt-vshare){margin:10px 12px 0;padding:9px 12px;border-radius:8px;background:rgba(59,130,246,.12);border:1px solid rgba(59,130,246,.35);font-size:12.5px}
:is(.cnui-rt-vshare,.x-risu-cnui-rt-vshare) b{display:block;font-size:11px;color:#60a5fa!important;margin-bottom:3px}
:is(.cnui-rt-vgrid,.x-risu-cnui-rt-vgrid){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:12px}
:is(.cnui-rt-vgrid.is-grid1,.x-risu-cnui-rt-vgrid.x-risu-is-grid1){grid-template-columns:1fr}
:is(.cnui-rt-vgrid.is-grid6,.x-risu-cnui-rt-vgrid.x-risu-is-grid6){grid-template-columns:repeat(3,minmax(0,1fr))}
:is(.cnui-rt-vtile,.x-risu-cnui-rt-vtile){display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:90px;padding:10px;border-radius:10px;background:var(--rt-sf);border:2px solid var(--rt-bd);text-align:center}
:is(.cnui-rt-vtile.is-speak,.x-risu-cnui-rt-vtile.x-risu-is-speak){border-color:#22c55e}
:is(.cnui-rt-vtile.is-camoff,.x-risu-cnui-rt-vtile.x-risu-is-camoff){opacity:.78}
:is(.cnui-rt-vav,.x-risu-cnui-rt-vav){width:34px;height:34px;border-radius:50%;background:var(--rt-ac);color:#fff!important;font-weight:800;display:inline-flex;align-items:center;justify-content:center}
:is(.cnui-rt-vstat,.x-risu-cnui-rt-vstat),:is(.cnui-rt-martist,.x-risu-cnui-rt-martist),:is(.cnui-rt-mfull,.x-risu-cnui-rt-mfull),:is(.cnui-rt-knote,.x-risu-cnui-rt-knote){font-size:12px;color:var(--rt-mt)!important}
:is(.cnui-rt-vfoot,.x-risu-cnui-rt-vfoot){display:flex;flex-wrap:wrap;justify-content:center;gap:4px;font-size:11.5px}
:is(.cnui-rt-vtag,.x-risu-cnui-rt-vtag){padding:1px 5px;border-radius:4px;font-size:10px;font-weight:800;background:rgba(148,163,184,.2)}
:is(.cnui-rt-vtag.is-mute,.x-risu-cnui-rt-vtag.x-risu-is-mute){background:rgba(239,68,68,.2);color:#f87171!important}
:is(.cnui-rt-vtag.is-host,.x-risu-cnui-rt-vtag.x-risu-is-host){background:rgba(59,130,246,.2);color:#60a5fa!important}
:is(.cnui-rt-vcap,.x-risu-cnui-rt-vcap){display:flex;gap:8px;margin:0 12px 10px;padding:7px 10px;border-radius:8px;background:rgba(0,0,0,.35);font-size:12.5px}
:is(.cnui-rt-vcap,.x-risu-cnui-rt-vcap) span{font-size:10px;font-weight:900;padding:1px 5px;border-radius:4px;background:var(--rt-ac);color:#fff!important}
:is(.cnui-rt-clist,.x-risu-cnui-rt-clist),:is(.cnui-rt-mlist,.x-risu-cnui-rt-mlist),:is(.cnui-rt-klist,.x-risu-cnui-rt-klist),:is(.cnui-rt-ob,.x-risu-cnui-rt-ob){display:flex;flex-direction:column}
:is(.cnui-rt-clist,.x-risu-cnui-rt-clist){gap:5px;margin-top:8px;font-size:12.5px}
:is(.cnui-rt-crow,.x-risu-cnui-rt-crow) b{margin-right:6px;color:var(--rt-ac)!important}
:is(.cnui-rt-cbar,.x-risu-cnui-rt-cbar){display:flex;justify-content:center;gap:8px;padding:9px 12px;background:var(--rt-sf);border-top:1px solid var(--rt-bd);font-size:11.5px;font-weight:700}
:is(.cnui-rt-cbar,.x-risu-cnui-rt-cbar) span{padding:5px 11px;border-radius:999px;background:rgba(148,163,184,.16)}
:is(.cnui-rt-cbar,.x-risu-cnui-rt-cbar) :is(span.is-end,span.x-risu-is-end){background:#dc2626;color:#fff!important}
:is(.cnui-rt-mnow,.x-risu-cnui-rt-mnow){display:flex;align-items:center;gap:14px;padding:14px}
:is(.cnui-rt-mart-ph,.x-risu-cnui-rt-mart-ph){width:70px;height:70px;flex:0 0 70px;border-radius:10px;background:var(--rt-sf);border:1px solid var(--rt-bd);display:inline-flex;align-items:center;justify-content:center}
:is(.cnui-rt-mart-img,.x-risu-cnui-rt-mart-img){width:80px;flex:0 0 80px;border-radius:10px;overflow:hidden}
:is(.cnui-rt-mmeta,.x-risu-cnui-rt-mmeta),:is(.cnui-rt-minfo,.x-risu-cnui-rt-minfo),:is(.cnui-rt-kleft,.x-risu-cnui-rt-kleft){flex:1;min-width:0;display:flex;flex-direction:column}
:is(.cnui-rt-mmeta,.x-risu-cnui-rt-mmeta){gap:5px}
:is(.cnui-rt-mbar,.x-risu-cnui-rt-mbar){width:100%;height:5px;border-radius:999px;background:rgba(148,163,184,.25);overflow:hidden}
:is(.cnui-rt-mbar,.x-risu-cnui-rt-mbar) i{display:block;height:100%;background:var(--rt-ac);border-radius:999px}
:is(.cnui-rt-mtime,.x-risu-cnui-rt-mtime){display:flex;justify-content:space-between;font-size:10.5px;color:var(--rt-mt)!important;margin-top:3px;font-variant-numeric:tabular-nums}
:is(.cnui-rt-mctrls,.x-risu-cnui-rt-mctrls){display:flex;gap:14px;font-size:14px}
:is(.cnui-rt-mctrls,.x-risu-cnui-rt-mctrls) :is(span.is-play,span.x-risu-is-play){color:var(--rt-ac)!important;font-weight:900}
:is(.cnui-rt-mlyric,.x-risu-cnui-rt-mlyric){margin:0 14px 12px;padding:8px 12px;border-radius:8px;background:var(--rt-sf);border-left:3px solid var(--rt-ac);font-size:13px;font-weight:700;text-align:center}
:is(.cnui-rt-mrow,.x-risu-cnui-rt-mrow),:is(.cnui-rt-krow,.x-risu-cnui-rt-krow){display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 14px;border-bottom:1px solid var(--rt-bd)}
:is(.cnui-rt-mrow,.x-risu-cnui-rt-mrow):last-child,:is(.cnui-rt-krow,.x-risu-cnui-rt-krow):last-child{border-bottom:0}
:is(.cnui-rt-mrank,.x-risu-cnui-rt-mrank){width:24px;text-align:center;font-weight:900;font-variant-numeric:tabular-nums;color:var(--rt-ac)!important}
:is(.cnui-rt-minfo,.x-risu-cnui-rt-minfo) small,:is(.cnui-rt-kleft,.x-risu-cnui-rt-kleft) small,:is(.cnui-rt-kvol,.x-risu-cnui-rt-kvol){font-size:11px;color:var(--rt-mt)!important}
:is(.cnui-rt-mdelta,.x-risu-cnui-rt-mdelta){font-size:11px;font-weight:800;color:var(--rt-mt)!important;flex-shrink:0}
:is(.cnui-rt-mdelta.is-up,.x-risu-cnui-rt-mdelta.x-risu-is-up){color:#ef4444!important}
:is(.cnui-rt-mdelta.is-dn,.x-risu-cnui-rt-mdelta.x-risu-is-dn){color:#3b82f6!important}
:is(.cnui-rt-mdelta.is-new,.x-risu-cnui-rt-mdelta.x-risu-is-new){color:var(--rt-ac)!important}
:is(.cnui-rt-mfull,.x-risu-cnui-rt-mfull){padding:8px 2px;line-height:1.6}
:is(.cnui-rt-market,.x-risu-cnui-rt-market){font-variant-numeric:tabular-nums}
:is(.cnui-rt-kprice,.x-risu-cnui-rt-kprice),:is(.cnui-rt-kright,.x-risu-cnui-rt-kright){text-align:right;display:flex;flex-direction:column}
:is(.cnui-rt-kprice,.x-risu-cnui-rt-kprice) strong{font-size:19px!important;font-weight:900}
:is(.cnui-rt-kprice,.x-risu-cnui-rt-kprice) span,:is(.cnui-rt-kright,.x-risu-cnui-rt-kright) span{font-size:12px;font-weight:800}
:is(.cnui-rt-kprice.is-up,.x-risu-cnui-rt-kprice.x-risu-is-up),:is(.cnui-rt-kright.is-up,.x-risu-cnui-rt-kright.x-risu-is-up) span,:is(.cnui-rt-obrow.is-bid,.x-risu-cnui-rt-obrow.x-risu-is-bid) b{color:var(--rt-up)!important}
:is(.cnui-rt-kprice.is-dn,.x-risu-cnui-rt-kprice.x-risu-is-dn),:is(.cnui-rt-kright.is-dn,.x-risu-cnui-rt-kright.x-risu-is-dn) span,:is(.cnui-rt-obrow.is-ask,.x-risu-cnui-rt-obrow.x-risu-is-ask) b{color:var(--rt-dn)!important}
:is(.cnui-rt-ob,.x-risu-cnui-rt-ob),:is(.cnui-rt-klist,.x-risu-cnui-rt-klist),:is(.cnui-rt-knote,.x-risu-cnui-rt-knote){border-top:1px solid var(--rt-bd)}
:is(.cnui-rt-ob,.x-risu-cnui-rt-ob),:is(.cnui-rt-knote,.x-risu-cnui-rt-knote){padding:8px 14px;gap:4px}
:is(.cnui-rt-obrow,.x-risu-cnui-rt-obrow){position:relative;display:flex;justify-content:space-between;padding:4px 8px;border-radius:5px;overflow:hidden;font-size:12px}
:is(.cnui-rt-obbar,.x-risu-cnui-rt-obbar){position:absolute;top:0;right:0;bottom:0;opacity:.18;pointer-events:none}
:is(.cnui-rt-obrow.is-ask,.x-risu-cnui-rt-obrow.x-risu-is-ask) :is(.cnui-rt-obbar,.x-risu-cnui-rt-obbar){background:var(--rt-dn)}
:is(.cnui-rt-obrow.is-bid,.x-risu-cnui-rt-obrow.x-risu-is-bid) :is(.cnui-rt-obbar,.x-risu-cnui-rt-obbar){background:var(--rt-up)}
:is(.cnui-rt-chart,.x-risu-cnui-rt-chart){--rt-lc:var(--rt-mut);padding:8px 14px 10px;border-top:1px solid var(--rt-bd)}
:is(.cnui-rt-chart.is-up,.x-risu-cnui-rt-chart.x-risu-is-up){--rt-lc:var(--rt-up)}
:is(.cnui-rt-chart.is-dn,.x-risu-cnui-rt-chart.x-risu-is-dn){--rt-lc:var(--rt-dn)}
:is(.cnui-rt-cplot,.x-risu-cnui-rt-cplot){position:relative;height:86px;border-radius:8px;overflow:hidden;background:repeating-linear-gradient(to bottom,rgba(148,163,184,.12) 0 1px,transparent 1px 28px)}
:is(.cnui-rt-carea,.x-risu-cnui-rt-carea){position:absolute;inset:0;background:linear-gradient(180deg,var(--rt-lc),transparent);opacity:.22;clip-path:polygon(0% 100%,0% var(--y0),9.09% var(--y1),18.18% var(--y2),27.27% var(--y3),36.36% var(--y4),45.45% var(--y5),54.55% var(--y6),63.64% var(--y7),72.73% var(--y8),81.82% var(--y9),90.91% var(--y10),100% var(--y11),100% 100%)}
:is(.cnui-rt-cline,.x-risu-cnui-rt-cline){position:absolute;inset:0;background:var(--rt-lc);clip-path:polygon(0% var(--y0),9.09% var(--y1),18.18% var(--y2),27.27% var(--y3),36.36% var(--y4),45.45% var(--y5),54.55% var(--y6),63.64% var(--y7),72.73% var(--y8),81.82% var(--y9),90.91% var(--y10),100% var(--y11),100% calc(var(--y11) + 2.5px),90.91% calc(var(--y10) + 2.5px),81.82% calc(var(--y9) + 2.5px),72.73% calc(var(--y8) + 2.5px),63.64% calc(var(--y7) + 2.5px),54.55% calc(var(--y6) + 2.5px),45.45% calc(var(--y5) + 2.5px),36.36% calc(var(--y4) + 2.5px),27.27% calc(var(--y3) + 2.5px),18.18% calc(var(--y2) + 2.5px),9.09% calc(var(--y1) + 2.5px),0% calc(var(--y0) + 2.5px))}
:is(.cnui-rt-cdot,.x-risu-cnui-rt-cdot){position:absolute;right:0;width:7px;height:7px;border-radius:50%;background:var(--rt-lc);transform:translate(2px,-3px);border:1.5px solid var(--rt-bg)}
:is(.cnui-rt-caxis,.x-risu-cnui-rt-caxis){display:flex;justify-content:space-between;font-size:11px;color:var(--rt-mut)!important;margin-top:5px}
:is(.cnui-rt-ctabs,.x-risu-cnui-rt-ctabs){display:flex;gap:6px;margin-top:6px;font-size:11px;font-weight:700;color:var(--rt-mut)!important}
:is(.cnui-rt-ctabs,.x-risu-cnui-rt-ctabs) span{padding:2px 8px;border-radius:6px;background:var(--rt-sf)}
:is(.cnui-rt-ctabs,.x-risu-cnui-rt-ctabs) :is(.is-on,.x-risu-is-on){background:var(--rt-lc);color:#fff!important}
@media(max-width:600px){:is(.cnui-rt,.x-risu-cnui-rt){max-width:100%;border-radius:12px}:is(.cnui-rt-vgrid.is-grid6,.x-risu-cnui-rt-vgrid.x-risu-is-grid6){grid-template-columns:repeat(2,minmax(0,1fr))}}`;
