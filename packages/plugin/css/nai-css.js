  // Phase 6 (v0.7.0): NovelAI Illustration Slot, Broadcast Frame & Background Layer CSS
  const NAI_CSS = `:is(.cnui-nai-box,.x-risu-cnui-nai-box),:is(.cnui-nai-stream-stage,.x-risu-cnui-nai-stream-stage){display:block;position:relative;border-radius:10px;overflow:hidden;border:1px solid #334155;color:#e2e8f0!important;font-size:12.5px!important;line-height:1.45!important;text-align:left!important;box-sizing:border-box;overflow-wrap:break-word;content-visibility:auto;contain-intrinsic-size:auto 220px;contain:layout style paint}
:is(.cnui-nai-box,.x-risu-cnui-nai-box){margin:8px 0;background:#0f141e}
:is(.cnui-nai-box,.x-risu-cnui-nai-box) *,:is(.cnui-nai-stream-stage,.x-risu-cnui-nai-stream-stage) *{box-sizing:border-box;text-shadow:none!important}
:is(.cnui-nai-frame,.x-risu-cnui-nai-frame){position:relative;width:100%;overflow:hidden;background:#0b1019;border-radius:inherit}
:is(.cnui-nai-ratio-square,.x-risu-cnui-nai-ratio-square){aspect-ratio:1/1}
:is(.cnui-nai-ratio-tall,.x-risu-cnui-nai-ratio-tall){aspect-ratio:9/16;max-height:540px}
:is(.cnui-nai-ratio-portrait,.x-risu-cnui-nai-ratio-portrait){aspect-ratio:2/3;max-height:480px}
:is(.cnui-nai-ratio-mild-wide,.x-risu-cnui-nai-ratio-mild-wide){aspect-ratio:3/2}
:is(.cnui-nai-ratio-wide,.x-risu-cnui-nai-ratio-wide){aspect-ratio:16/9}
:is(.cnui-nai-img,.x-risu-cnui-nai-img,.cnui-nai-frame img,.x-risu-cnui-nai-frame img,.cnui-nai-bg-layer img,.x-risu-cnui-nai-bg-layer img){width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit}
:is(.cnui-sf-stage.has-nai-bg,.x-risu-cnui-sf-stage.x-risu-has-nai-bg),:is(.cnui-mob-lock.has-nai-bg,.x-risu-cnui-mob-lock.x-risu-has-nai-bg){position:relative;overflow:hidden}
:is(.cnui-sf-stage.has-nai-bg,.x-risu-cnui-sf-stage.x-risu-has-nai-bg){min-height:420px}
:is(.cnui-nai-bg-layer,.x-risu-cnui-nai-bg-layer){position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
:is(.cnui-nai-bg-layer,.x-risu-cnui-nai-bg-layer)::after{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(7,10,18,.62),rgba(7,10,18,.18) 38%,rgba(7,10,18,.28) 62%,rgba(7,10,18,.84));pointer-events:none}
:is(.cnui-nai-bg-layer.is-placeholder,.x-risu-cnui-nai-bg-layer.x-risu-is-placeholder){display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(11,16,25,.9);pointer-events:auto}
:is(.cnui-nai-bg-status,.x-risu-cnui-nai-bg-status){position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 14px;border-radius:10px;background:rgba(15,23,42,.9);border:1px solid #334155;color:#e2e8f0!important;font-size:12px!important;text-align:center}
:is(.cnui-sf-stage.has-nai-bg,.x-risu-cnui-sf-stage.x-risu-has-nai-bg)>:not(:is(.cnui-nai-bg-layer,.x-risu-cnui-nai-bg-layer)),:is(.cnui-mob-lock.has-nai-bg,.x-risu-cnui-mob-lock.x-risu-has-nai-bg)>:not(:is(.cnui-nai-bg-layer,.x-risu-cnui-nai-bg-layer)){position:relative;z-index:2}
:is(.cnui-sf-stage.has-nai-bg,.x-risu-cnui-sf-stage.x-risu-has-nai-bg) :is(.cnui-sf-overlay,.x-risu-cnui-sf-overlay,.cnui-sf-rail,.x-risu-cnui-sf-rail,.cnui-sf-caption,.x-risu-cnui-sf-caption){position:relative;z-index:2}
:is(.cnui-nai-stream-stage,.x-risu-cnui-nai-stream-stage){--nai-brand:#ef4444;--nai-brand-ink:#fff;width:100%;margin:0 0 10px;background:#0a0e16;font-size:12px!important;line-height:1.4!important}
:is(.cnui-nai-brand-chzzk,.x-risu-cnui-nai-brand-chzzk){--nai-brand:#00ffa3;--nai-brand-ink:#071a12}
:is(.cnui-nai-brand-soop,.x-risu-cnui-nai-brand-soop){--nai-brand:#29b6f6;--nai-brand-ink:#061726}
:is(.cnui-nai-brand-twitch,.x-risu-cnui-nai-brand-twitch){--nai-brand:#9146ff;--nai-brand-ink:#fff}
:is(.cnui-nai-brand-youtube,.x-risu-cnui-nai-brand-youtube){--nai-brand:#ff0033;--nai-brand-ink:#fff}
:is(.cnui-nai-brand-kick,.x-risu-cnui-nai-brand-kick){--nai-brand:#53fc18;--nai-brand-ink:#061a04}
:is(.cnui-nai-brand-tiktok,.x-risu-cnui-nai-brand-tiktok){--nai-brand:#fe2c55;--nai-brand-ink:#fff}
:is(.cnui-nai-brand-general,.x-risu-cnui-nai-brand-general){--nai-brand:#ef4444;--nai-brand-ink:#fff}
:is(.cnui-nai-stream-viewport,.x-risu-cnui-nai-stream-viewport){position:relative;width:100%;background:#070a10}
:is(.cnui-nai-stream-top,.x-risu-cnui-nai-stream-top){position:absolute;top:8px;left:10px;right:10px;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;pointer-events:none}
:is(.cnui-nai-live-pill,.x-risu-cnui-nai-live-pill){display:inline-flex;align-items:center;padding:2px 8px;border-radius:4px;background:var(--nai-brand);color:var(--nai-brand-ink)!important;font-size:11px!important;font-weight:900!important;letter-spacing:.04em;flex-shrink:0}
:is(.cnui-nai-viewers,.x-risu-cnui-nai-viewers){padding:2px 8px;border-radius:999px;background:rgba(9,13,22,.82);border:1px solid #334155;color:#f1f5f9!important;font-size:11px!important;font-weight:700!important}
:is(.cnui-nai-stream-bar,.x-risu-cnui-nai-stream-bar){display:flex;flex-direction:column;gap:5px;padding:7px 10px 8px;background:#101622;border-top:1px solid #1e293b}
:is(.cnui-nai-stream-title,.x-risu-cnui-nai-stream-title){font-weight:700!important;color:#e2e8f0!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:is(.cnui-nai-stream-prog,.x-risu-cnui-nai-stream-prog){display:block;height:3px;width:100%;border-radius:999px;background:#1e293b;overflow:hidden}
:is(.cnui-nai-stream-prog,.x-risu-cnui-nai-stream-prog) span{display:block;height:100%;width:100%;background:var(--nai-brand)}
:is(.cnui-nai-stream-fallback,.x-risu-cnui-nai-stream-fallback){--nai-brand:#ef4444;--nai-brand-ink:#fff;display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:7px 10px;border-radius:8px;background:#111827;border:1px solid #334155;color:#e2e8f0!important;font-size:12px!important;line-height:1.45!important;overflow-wrap:break-word}
:is(.cnui-nai-stream-fallback-txt,.x-risu-cnui-nai-stream-fallback-txt){flex:1;min-width:0}
:is(.cnui-nai-placeholder,.x-risu-cnui-nai-placeholder){display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;width:100%;min-height:110px;padding:14px 16px;margin:8px 0;border-radius:10px;background:#111723;border:1px dashed #475569;color:#cbd5e1!important;font-size:12.5px!important;line-height:1.48!important;text-align:center;box-sizing:border-box;overflow-wrap:break-word}
:is(.cnui-nai-stream-viewport,.x-risu-cnui-nai-stream-viewport) :is(.cnui-nai-placeholder,.x-risu-cnui-nai-placeholder){margin:0;border-radius:0;border:0}
:is(.cnui-nai-placeholder.is-loading,.x-risu-cnui-nai-placeholder.x-risu-is-loading){border-color:#38bdf8;background:#0f1826}
:is(.cnui-nai-placeholder.is-error,.x-risu-cnui-nai-placeholder.x-risu-is-error){border-color:#f87171;background:#1f1318}
:is(.cnui-nai-placeholder.is-limit,.x-risu-cnui-nai-placeholder.x-risu-is-limit){border-color:#fbbf24;background:#1c1911}
:is(.cnui-nai-status,.x-risu-cnui-nai-status){font-size:11.5px!important;font-weight:800!important;color:#93c5fd!important}
:is(.cnui-nai-placeholder.is-error,.x-risu-cnui-nai-placeholder.x-risu-is-error) :is(.cnui-nai-status,.x-risu-cnui-nai-status){color:#fca5a5!important}
:is(.cnui-nai-placeholder.is-limit,.x-risu-cnui-nai-placeholder.x-risu-is-limit) :is(.cnui-nai-status,.x-risu-cnui-nai-status){color:#fde68a!important}
:is(.cnui-nai-desc,.x-risu-cnui-nai-desc){font-size:12px!important;color:#cbd5e1!important;max-width:440px}
:is(.cnui-nai-act,.x-risu-cnui-nai-act){display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:32px;padding:4px 12px;border-radius:8px;background:#2563eb;border:1px solid #60a5fa;color:#fff!important;font-size:12px!important;font-weight:700!important;cursor:pointer;touch-action:manipulation;user-select:none}
:is(.cnui-nai-act.is-subtle,.x-risu-cnui-nai-act.x-risu-is-subtle){background:#1e293b;border-color:#475569;color:#e2e8f0!important}
:is(.cnui-nai-meta,.x-risu-cnui-nai-meta){background:#121824;border-top:1px solid #1e293b;color:#cbd5e1!important}
:is(.cnui-nai-meta-sum,.x-risu-cnui-nai-meta-sum){cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:32px;padding:5px 11px;font-size:11.5px!important;font-weight:700!important;color:#94a3b8!important;user-select:none;touch-action:manipulation}
:is(.cnui-nai-meta-sum,.x-risu-cnui-nai-meta-sum)::-webkit-details-marker{display:none}
:is(.cnui-nai-meta-body,.x-risu-cnui-nai-meta-body){display:flex;flex-direction:column;gap:6px;padding:7px 11px 10px;border-top:1px solid #1e293b;font-size:11.5px!important}
:is(.cnui-nai-meta-row,.x-risu-cnui-nai-meta-row){display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
:is(.cnui-nai-meta-kv,.x-risu-cnui-nai-meta-kv){color:#94a3b8!important}
:is(.cnui-nai-meta-kv,.x-risu-cnui-nai-meta-kv) b{color:#e2e8f0!important;font-weight:700!important}
:is(.cnui-nai-fallback,.x-risu-cnui-nai-fallback){display:block;margin:6px 0;padding:8px 11px;border-radius:8px;background:#111827;border:1px solid #334155;color:#e2e8f0!important;font-size:12.5px!important;line-height:1.5!important;text-align:left!important;overflow-wrap:break-word}
:is(.cnui-nai-standalone,.x-risu-cnui-nai-standalone){display:block;width:100%;max-width:640px;margin:10px auto}
:is(.cnui-nai-auto-box,.x-risu-cnui-nai-auto-box){display:block;margin:8px 0 0;border-radius:10px;overflow:hidden;background:#0f141e}
:is(.cnui-nai-auto-box,.x-risu-cnui-nai-auto-box)>:is(.cnui-nai-placeholder,.x-risu-cnui-nai-placeholder){margin:0}
:is(.cnui-nai-live-paint,.x-risu-cnui-nai-live-paint),[x-cnui-nai-live]{width:100%;height:100%;background-size:cover;background-position:center;background-repeat:no-repeat;display:block;border-radius:inherit}
`;
