  // Phase 5 Extension Module 3: Pass · Transit · Ticket · Mobile ID · Alert CSS (<= 10 KB, Full x-risu-)
  const PASS_CSS = `/* CNUI Pass/Transit/Ticket/MobileID (.cnui-ps, Zero-Lag, Full x-risu-) */
:is(.cnui-ps,.x-risu-cnui-ps){--ps-accent:#1d4ed8;--ps-bg:#fff;--ps-head-bg:#1d4ed8;--ps-head-fg:#fff;--ps-border:#dbe2ec;--ps-text:#111827;--ps-muted:#64748b;--ps-soft:#f8fafc;display:block;position:relative;width:100%;max-width:460px;box-sizing:border-box;margin:14px auto 18px;border:1px solid var(--ps-border);border-radius:12px;overflow:hidden;background:var(--ps-bg)!important;color:var(--ps-text)!important;font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif!important;font-size:13px!important;line-height:1.55!important;text-align:left!important;overflow-wrap:break-word;content-visibility:auto;contain-intrinsic-size:auto 240px;contain:layout style paint}
:is(.cnui-ps,.x-risu-cnui-ps) *{box-sizing:border-box;font-family:inherit!important;text-shadow:none!important}
:is(.cnui-ps,.x-risu-cnui-ps) b,:is(.cnui-ps,.x-risu-cnui-ps) strong,:is(.cnui-ps,.x-risu-cnui-ps) h3{color:var(--ps-text)!important}
:is(.cnui-ps,.x-risu-cnui-ps):has(:is([role="dialog"],.is-menu,.x-risu-is-menu,.argon-modal-overlay,.x-risu-argon-modal-overlay)),
:is(.cnui-ps,.x-risu-cnui-ps):has(:is(.argon-result-overlay,.x-risu-argon-result-overlay,.argon-nai-editor-overlay,.x-risu-argon-nai-editor-overlay)){contain:none!important;overflow:visible!important}
:is(.cnui-ps,.x-risu-cnui-ps) :is(.cnui-sp,.x-risu-cnui-sp){width:15px!important;height:15px!important}
:is(.cnui-ps.cnui-ps-flight,.x-risu-cnui-ps.x-risu-cnui-ps-flight){--ps-accent:#0284c7;--ps-head-bg:#0c4a6e}
:is(.cnui-ps.cnui-ps-train,.x-risu-cnui-ps.x-risu-cnui-ps-train){--ps-accent:#1d4ed8;--ps-head-bg:#1e3a8a}
:is(.cnui-ps.cnui-ps-taxi,.x-risu-cnui-ps.x-risu-cnui-ps-taxi){--ps-accent:#1a1f36;--ps-head-bg:#fee500;--ps-head-fg:#1a1f36}
:is(.cnui-ps.cnui-ps-parcel,.x-risu-cnui-ps.x-risu-cnui-ps-parcel){--ps-accent:#0f766e;--ps-head-bg:#0f766e}
:is(.cnui-ps.cnui-ps-ticket,.x-risu-cnui-ps.x-risu-cnui-ps-ticket){--ps-accent:#7c3aed;--ps-head-bg:#5b21b6}
:is(.cnui-ps.cnui-ps-receipt,.x-risu-cnui-ps.x-risu-cnui-ps-receipt){--ps-accent:#334155;--ps-head-bg:#f8fafc;--ps-head-fg:#111827;--ps-bg:#fffdf8;font-family:ui-monospace,SFMono-Regular,Consolas,monospace!important}
:is(.cnui-ps.cnui-ps-id,.x-risu-cnui-ps.x-risu-cnui-ps-id){--ps-accent:#0369a1;--ps-head-bg:#0369a1}
:is(.cnui-ps.cnui-ps-alert,.x-risu-cnui-ps.x-risu-cnui-ps-alert){--ps-accent:#b91c1c;--ps-head-bg:#b91c1c;--ps-border:#fca5a5;--ps-bg:#fef2f2}
:is(.cnui-ps.cnui-ps-dark,.x-risu-cnui-ps.x-risu-cnui-ps-dark){--ps-bg:#151821;--ps-border:#2c3342;--ps-text:#f1f5f9;--ps-muted:#94a3b8;--ps-soft:#1e2330}
:is(.cnui-ps-head,.x-risu-cnui-ps-head){display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:var(--ps-head-bg)!important;color:var(--ps-head-fg)!important;border-bottom:1px solid var(--ps-border)}
:is(.cnui-ps-brand,.x-risu-cnui-ps-brand){display:inline-flex;align-items:center;gap:6px}
:is(.cnui-ps-brand,.x-risu-cnui-ps-brand) strong{font-size:13.5px!important;font-weight:800!important;color:var(--ps-head-fg)!important}
:is(.cnui-ps-chip,.x-risu-cnui-ps-chip){padding:2px 8px;border-radius:999px;font-size:11px!important;font-weight:800;background:rgba(255,255,255,.2)!important;color:var(--ps-head-fg)!important}
:is(.cnui-ps-verified,.x-risu-cnui-ps-verified){padding:2px 8px;border-radius:999px;font-size:11px!important;font-weight:800;background:#16a34a!important;color:#fff!important}
:is(.cnui-ps-body,.x-risu-cnui-ps-body){padding:13px 15px}
:is(.cnui-ps-title,.x-risu-cnui-ps-title){margin:0 0 8px!important;font-size:16px!important;font-weight:800;line-height:1.35}
:is(.cnui-ps-route,.x-risu-cnui-ps-route){display:flex;align-items:center;justify-content:center;gap:12px;padding:8px 0 12px;font-size:18px!important;font-weight:900}
:is(.cnui-ps-route.is-hero,.x-risu-cnui-ps-route.x-risu-is-hero){font-size:21px!important}
:is(.cnui-ps-arrow,.x-risu-cnui-ps-arrow){color:var(--ps-accent)!important;font-size:16px!important}
:is(.cnui-ps-grid,.x-risu-cnui-ps-grid){display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:8px;margin-bottom:10px}
:is(.cnui-ps-cell,.x-risu-cnui-ps-cell),:is(.cnui-ps-queue,.x-risu-cnui-ps-queue),:is(.cnui-ps-seatwrap,.x-risu-cnui-ps-seatwrap){padding:8px 10px;border:1px solid var(--ps-border);border-radius:7px;background:var(--ps-soft)!important}
:is(.cnui-ps-cell,.x-risu-cnui-ps-cell),:is(.cnui-ps-tl,.x-risu-cnui-ps-tl),:is(.cnui-ps-rc-list,.x-risu-cnui-ps-rc-list),:is(.cnui-ps-id-fields,.x-risu-cnui-ps-id-fields){display:flex;flex-direction:column;gap:4px}
:is(.cnui-ps-cell,.x-risu-cnui-ps-cell) span{font-size:10.5px!important;color:var(--ps-muted)!important;font-weight:700}
:is(.cnui-ps-cell,.x-risu-cnui-ps-cell) b{font-size:12.5px!important;font-weight:800}
:is(.cnui-ps-subbar,.x-risu-cnui-ps-subbar),:is(.cnui-ps-qtop,.x-risu-cnui-ps-qtop),:is(.cnui-ps-rc-row,.x-risu-cnui-ps-rc-row),:is(.cnui-ps-rc-total,.x-risu-cnui-ps-rc-total){display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px}
:is(.cnui-ps-subbar,.x-risu-cnui-ps-subbar){padding-bottom:8px;margin-bottom:10px;border-bottom:1px dashed var(--ps-border);font-size:11.5px!important;color:var(--ps-muted)!important}
:is(.cnui-ps-steps,.x-risu-cnui-ps-steps){display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px;text-align:center}
:is(.cnui-ps-step,.x-risu-cnui-ps-step){display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px!important;color:var(--ps-muted)!important;font-weight:700!important}
:is(.cnui-ps-dot,.x-risu-cnui-ps-dot){width:12px;height:12px;border-radius:999px;background:#cbd5e1!important}
:is(.cnui-ps-step.is-done,.x-risu-cnui-ps-step.x-risu-is-done) :is(.cnui-ps-dot,.x-risu-cnui-ps-dot),:is(.cnui-ps-step.is-now,.x-risu-cnui-ps-step.x-risu-is-now) :is(.cnui-ps-dot,.x-risu-cnui-ps-dot){background:#0f766e!important}
:is(.cnui-ps-step.is-now,.x-risu-cnui-ps-step.x-risu-is-now){color:#0f766e!important}
:is(.cnui-ps-tl,.x-risu-cnui-ps-tl){padding-top:8px;border-top:1px solid var(--ps-border)}
:is(.cnui-ps-tl-row,.x-risu-cnui-ps-tl-row),:is(.cnui-ps-alert-meta,.x-risu-cnui-ps-alert-meta){display:flex;flex-wrap:wrap;gap:6px;font-size:12px!important;align-items:center}
:is(.cnui-ps-tl-t,.x-risu-cnui-ps-tl-t),:is(.cnui-ps-rc-qty,.x-risu-cnui-ps-rc-qty),:is(.cnui-ps-notes,.x-risu-cnui-ps-notes),:is(.cnui-ps-note,.x-risu-cnui-ps-note){color:var(--ps-muted)!important;font-size:11.5px!important}
:is(.cnui-ps-rc-qty,.x-risu-cnui-ps-rc-qty){margin-left:auto}
:is(.cnui-ps-queue,.x-risu-cnui-ps-queue),:is(.cnui-ps-seatwrap,.x-risu-cnui-ps-seatwrap){margin:8px 0;text-align:center}
:is(.cnui-ps-qtop,.x-risu-cnui-ps-qtop){font-size:12px!important;margin-bottom:6px;text-align:left}
:is(.cnui-ps-qtrack,.x-risu-cnui-ps-qtrack){height:7px;border-radius:999px;background:#e2e8f0!important;overflow:hidden}
:is(.cnui-ps-qfill,.x-risu-cnui-ps-qfill){height:100%;background:var(--ps-accent)!important;border-radius:999px}
:is(.cnui-ps-stage,.x-risu-cnui-ps-stage){margin-bottom:8px;padding:3px;border-radius:4px;background:#cbd5e1!important;color:#1e293b!important;font-size:10px!important;font-weight:800!important;letter-spacing:.08em}
:is(.cnui-ps-seatgrid,.x-risu-cnui-ps-seatgrid){display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:5px}
:is(.cnui-ps-seat,.x-risu-cnui-ps-seat){padding:4px 2px;border-radius:4px;font-size:10.5px!important;font-weight:800!important;text-align:center}
:is(.cnui-ps-seat.is-sel,.x-risu-cnui-ps-seat.x-risu-is-sel){background:#7c3aed!important;color:#fff!important}
:is(.cnui-ps-seat.is-open,.x-risu-cnui-ps-seat.x-risu-is-open){background:#dbeafe!important;color:#1e40af!important}
:is(.cnui-ps-seat.is-sold,.x-risu-cnui-ps-seat.x-risu-is-sold){background:#e2e8f0!important;color:#94a3b8!important;text-decoration:line-through}
:is(.cnui-ps-rc-total,.x-risu-cnui-ps-rc-total){margin-top:8px;padding-top:8px;border-top:1px dashed var(--ps-border);font-size:14.5px!important;font-weight:900!important}
:is(.cnui-ps-id-top,.x-risu-cnui-ps-id-top){display:flex;gap:10px;align-items:flex-start;margin-bottom:10px}
:is(.cnui-ps-id-foot,.x-risu-cnui-ps-id-foot){display:flex;gap:10px;align-items:center;padding-top:10px;border-top:1px dashed var(--ps-border)}
:is(.cnui-ps-id-av,.x-risu-cnui-ps-id-av){width:56px;height:68px;flex:0 0 56px;border-radius:8px;background:var(--ps-accent)!important;color:#fff!important;display:inline-flex;align-items:center;justify-content:center;font-size:22px!important;font-weight:800}
:is(.cnui-ps-id-img,.x-risu-cnui-ps-id-img){width:64px;flex:0 0 64px;border-radius:8px;overflow:hidden}
:is(.cnui-ps-id-info,.x-risu-cnui-ps-id-info){flex:1;min-width:0;font-size:12px!important}
:is(.cnui-ps-id-fields,.x-risu-cnui-ps-id-fields) span{color:var(--ps-muted)!important;margin-right:6px}
:is(.cnui-ps-qr,.x-risu-cnui-ps-qr){width:40px;height:40px;flex:0 0 40px;border:2px solid var(--ps-text);border-radius:4px;background:repeating-conic-gradient(var(--ps-text) 0% 25%,transparent 0% 50%) 0 0/8px 8px}
:is(.cnui-ps-achip,.x-risu-cnui-ps-achip){padding:1px 7px;border-radius:4px;background:#fee2e2!important;color:#991b1b!important;font-size:11px!important;font-weight:800}
:is(.cnui-ps-alert-body,.x-risu-cnui-ps-alert-body){margin-top:6px;font-size:13.5px!important;font-weight:700;line-height:1.6;color:#7f1d1d!important}
:is(.cnui-ps-perf,.x-risu-cnui-ps-perf){margin:10px -15px;border-top:2px dashed var(--ps-border)}
:is(.cnui-ps-barcode,.x-risu-cnui-ps-barcode){height:28px;flex:1;border-radius:3px;background:repeating-linear-gradient(90deg,var(--ps-text) 0 2px,transparent 2px 4px,var(--ps-text) 4px 5px,transparent 5px 8px,var(--ps-text) 8px 11px,transparent 11px 13px)}
:is(.cnui-ps-bcode-txt,.x-risu-cnui-ps-bcode-txt){margin-top:4px;text-align:center;font-size:10.5px!important;letter-spacing:.12em;color:var(--ps-muted)!important}
:is(.cnui-phone-screen,.x-risu-cnui-phone-screen) :is(.cnui-ps,.x-risu-cnui-ps){max-width:100%!important;margin:0!important;border-radius:0!important;border-inline:0!important}
`;
