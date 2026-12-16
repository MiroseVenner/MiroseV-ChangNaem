  const AI_CSS = `/* Phase 1.9-B: Dedicated AI Services CSS (ChatGPT, Gemini, Claude, Grok — Full x-risu- compound selectors) */
:is(.cnui-ai,.x-risu-cnui-ai){display:block;position:relative;width:100%;max-width:620px;box-sizing:border-box;margin:16px auto 20px;border-radius:16px;overflow:hidden;border:1px solid #2b2f38;background:#17171a!important;color:#eceef2!important;font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.58!important;text-align:left!important;overflow-wrap:break-word;}
:is(.cnui-ai,.x-risu-cnui-ai) *{box-sizing:border-box;font-family:inherit!important;text-shadow:none!important;}
:is(.cnui-ai-head,.x-risu-cnui-ai-head){display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 15px;background:#1f2026!important;border-bottom:1px solid #2c2f3a;}
:is(.cnui-ai-brand,.x-risu-cnui-ai-brand){display:inline-flex;align-items:center;gap:8px;min-width:0;}
:is(.cnui-ai-brand,.x-risu-cnui-ai-brand) strong{font-size:14px!important;font-weight:800!important;color:#ffffff!important;}
:is(.cnui-ai-head-model,.x-risu-cnui-ai-head-model){padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.09)!important;color:#c2c9d6!important;font-size:11px!important;font-weight:700!important;}
:is(.cnui-ai-title,.x-risu-cnui-ai-title){font-size:12px!important;color:#9aa3b2!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
:is(.cnui-ai-body,.x-risu-cnui-ai-body){padding:14px 15px;display:flex;flex-direction:column;gap:14px;}
:is(.cnui-ai-turn-user,.x-risu-cnui-ai-turn-user){display:flex;justify-content:flex-end;}
:is(.cnui-ai-user-bubble,.x-risu-cnui-ai-user-bubble){max-width:85%;padding:9px 14px;border-radius:18px;border-bottom-right-radius:5px;background:#2b2e38!important;color:#f4f6fa!important;font-size:13.5px!important;line-height:1.5!important;white-space:pre-wrap;}
:is(.cnui-ai-turn-bot,.x-risu-cnui-ai-turn-bot){display:flex;flex-direction:column;gap:7px;}
:is(.cnui-ai-bot-head,.x-risu-cnui-ai-bot-head){display:flex;align-items:center;gap:7px;}
:is(.cnui-ai-bot-name,.x-risu-cnui-ai-bot-name){font-size:13px!important;font-weight:800!important;color:#ffffff!important;}
:is(.cnui-ai-model-chip,.x-risu-cnui-ai-model-chip){font-size:10.5px!important;font-weight:700!important;padding:1px 7px;border-radius:999px;background:rgba(255,255,255,.08)!important;color:#aeb7c6!important;}
:is(.cnui-ai-think,.x-risu-cnui-ai-think){border:1px solid #303444;border-radius:10px;background:#1e2029!important;overflow:hidden;}
:is(.cnui-ai-think-btn,.x-risu-cnui-ai-think-btn){display:flex;align-items:center;gap:6px;padding:7px 11px;font-size:12px!important;font-weight:700!important;color:#c4b5fd!important;cursor:pointer;list-style:none;user-select:none;}
:is(.cnui-ai-think-btn,.x-risu-cnui-ai-think-btn)::-webkit-details-marker{display:none;}
:is(.cnui-ai-think-btn,.x-risu-cnui-ai-think-btn) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
:is(.cnui-ai-think-body,.x-risu-cnui-ai-think-body){padding:8px 12px 10px;border-top:1px solid #2b2f3e;font-size:12.5px!important;line-height:1.55!important;color:#b8c0d0!important;white-space:pre-wrap;}
:is(.cnui-ai-bot-body,.x-risu-cnui-ai-bot-body){font-size:13.5px!important;line-height:1.62!important;color:#eef1f6!important;white-space:pre-wrap;padding-left:2px;}
:is(.cnui-ai-actions,.x-risu-cnui-ai-actions){display:flex;align-items:center;gap:12px;margin-top:2px;font-size:11px!important;color:#8e97a8!important;}
:is(.cnui-ai-actions,.x-risu-cnui-ai-actions) span{display:inline-flex;align-items:center;gap:4px;}
:is(.cnui-ai-actions,.x-risu-cnui-ai-actions) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important;}
:is(.cnui-ai-foot,.x-risu-cnui-ai-foot){display:flex;align-items:center;justify-content:space-between;padding:9px 14px;background:#1f2026!important;border-top:1px solid #2c2f3a;color:#838c9c!important;font-size:12px!important;}
/* Brand Accents */
:is(.cnui-ai.cnui-ai-chatgpt,.x-risu-cnui-ai.x-risu-cnui-ai-chatgpt){border-color:#26463d;}
:is(.cnui-ai.cnui-ai-chatgpt,.x-risu-cnui-ai.x-risu-cnui-ai-chatgpt) :is(.cnui-ai-head-model,.x-risu-cnui-ai-head-model){background:rgba(16,163,127,.2)!important;color:#6ee7b7!important;}
:is(.cnui-ai.cnui-ai-gemini,.x-risu-cnui-ai.x-risu-cnui-ai-gemini){border-color:#34385c;}
:is(.cnui-ai.cnui-ai-gemini,.x-risu-cnui-ai.x-risu-cnui-ai-gemini) :is(.cnui-ai-head-model,.x-risu-cnui-ai-head-model){background:rgba(143,124,251,.2)!important;color:#c4b5fd!important;}
:is(.cnui-ai.cnui-ai-claude,.x-risu-cnui-ai.x-risu-cnui-ai-claude){background:#1f1c19!important;border-color:#4a372c;}
:is(.cnui-ai.cnui-ai-claude,.x-risu-cnui-ai.x-risu-cnui-ai-claude) :is(.cnui-ai-head,.x-risu-cnui-ai-head),:is(.cnui-ai.cnui-ai-claude,.x-risu-cnui-ai.x-risu-cnui-ai-claude) :is(.cnui-ai-foot,.x-risu-cnui-ai-foot){background:#27231f!important;border-color:#3c322b;}
:is(.cnui-ai.cnui-ai-claude,.x-risu-cnui-ai.x-risu-cnui-ai-claude) :is(.cnui-ai-head-model,.x-risu-cnui-ai-head-model){background:rgba(217,119,87,.22)!important;color:#f5b097!important;}
:is(.cnui-ai.cnui-ai-grok,.x-risu-cnui-ai.x-risu-cnui-ai-grok){background:#0d0e11!important;border-color:#2a2d34;}
:is(.cnui-ai.cnui-ai-grok,.x-risu-cnui-ai.x-risu-cnui-ai-grok) :is(.cnui-ai-head,.x-risu-cnui-ai-head),:is(.cnui-ai.cnui-ai-grok,.x-risu-cnui-ai.x-risu-cnui-ai-grok) :is(.cnui-ai-foot,.x-risu-cnui-ai-foot){background:#14161a!important;border-color:#262930;}
/* Stage 4 AI: Character.AI, NovelAI Story/Image, RisuAI */
:is(.cnui-ai-xbar,.x-risu-cnui-ai-xbar){display:flex;flex-wrap:wrap;gap:6px;padding:7px 15px;background:rgba(255,255,255,.03);border-bottom:1px solid rgba(255,255,255,.07);}
:is(.cnui-ai-xchip,.x-risu-cnui-ai-xchip){padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.09);color:#cbd5e1!important;font-size:11px!important;font-weight:700!important;}
:is(.cnui-ai-act,.x-risu-cnui-ai-act){font-style:italic;color:#a5b4fc!important;}
:is(.cnui-ai.cnui-ai-characterai,.x-risu-cnui-ai.x-risu-cnui-ai-characterai){border-color:#353a4a;}
:is(.cnui-ai.cnui-ai-novelstory,.x-risu-cnui-ai.x-risu-cnui-ai-novelstory),:is(.cnui-ai.cnui-ai-novelimage,.x-risu-cnui-ai.x-risu-cnui-ai-novelimage){background:#13152c!important;border-color:#3a3e6b;}
:is(.cnui-ai.cnui-ai-novelstory,.x-risu-cnui-ai.x-risu-cnui-ai-novelstory) :is(.cnui-ai-head-model,.x-risu-cnui-ai-head-model),:is(.cnui-ai.cnui-ai-novelimage,.x-risu-cnui-ai.x-risu-cnui-ai-novelimage) :is(.cnui-ai-head-model,.x-risu-cnui-ai-head-model){background:rgba(245,243,194,.16)!important;color:#f5f3c2!important;}
:is(.cnui-ai-nai-prose,.x-risu-cnui-ai-nai-prose){font-size:13.5px!important;line-height:1.68!important;color:#e2e6f5!important;}
:is(.cnui-ai-nai-gen,.x-risu-cnui-ai-nai-gen){padding:8px 11px;border-radius:8px;background:rgba(245,243,194,.1);border-left:3px solid #f5f3c2;color:#fefce8!important;font-size:13.5px!important;line-height:1.68!important;}
:is(.cnui-ai-nai-box,.x-risu-cnui-ai-nai-box){padding:8px 10px;border-radius:8px;background:#1b1e3b;border:1px solid #353966;}
:is(.cnui-ai-nai-box,.x-risu-cnui-ai-nai-box) span{display:block;font-size:10px!important;font-weight:900!important;color:#f5f3c2!important;margin-bottom:3px;}
:is(.cnui-ai-nai-box.is-neg,.x-risu-cnui-ai-nai-box.x-risu-is-neg) span{color:#fda4af!important;}
:is(.cnui-ai-nai-box,.x-risu-cnui-ai-nai-box) code{font-family:ui-monospace,Consolas,monospace!important;font-size:12px!important;color:#dbe4ff!important;white-space:pre-wrap;}
:is(.cnui-ai-nai-canvas,.x-risu-cnui-ai-nai-canvas){border:1px solid #3c4275;border-radius:10px;overflow:hidden;background:#0e1024;}
:is(.cnui-ai-nai-canvas-tag,.x-risu-cnui-ai-nai-canvas-tag){padding:5px 10px;font-size:10.5px!important;font-weight:800!important;color:#f5f3c2!important;background:#1a1e3d;}
:is(.cnui-ai-nai-canvas-body,.x-risu-cnui-ai-nai-canvas-body){padding:10px;font-size:12.5px!important;color:#cbd5e1!important;}
:is(.cnui-ai.cnui-ai-risuai,.x-risu-cnui-ai.x-risu-cnui-ai-risuai){background:#0f172a!important;border-color:#1e3a5f;}
:is(.cnui-ai.cnui-ai-risuai,.x-risu-cnui-ai.x-risu-cnui-ai-risuai) :is(.cnui-ai-head-model,.x-risu-cnui-ai-head-model){background:rgba(56,189,248,.18)!important;color:#38bdf8!important;}
:is(.cnui-ai,.x-risu-cnui-ai) img{max-width:100%!important;height:auto;border-radius:8px;display:block;margin:4px 0;}
:is(.cnui-ai-p,.x-risu-cnui-ai-p){margin:0 0 4px;white-space:pre-wrap;}
:is(.cnui-ai-p,.x-risu-cnui-ai-p):last-child{margin-bottom:0;}
:is(.cnui-ai-ol,.x-risu-cnui-ai-ol){list-style:decimal outside!important;margin:6px 0 4px!important;padding:0 0 0 22px!important;white-space:normal;display:block;}
:is(.cnui-ai-ul,.x-risu-cnui-ai-ul){list-style:disc outside!important;margin:6px 0 4px!important;padding:0 0 0 20px!important;white-space:normal;display:block;}
:is(.cnui-ai-ul.cnui-ai-list-sub,.x-risu-cnui-ai-ul.x-risu-cnui-ai-list-sub){list-style-type:circle!important;margin:2px 0 4px!important;padding-left:36px!important;}
:is(.cnui-ai-ol.cnui-ai-list-sub,.x-risu-cnui-ai-ol.x-risu-cnui-ai-list-sub){margin:2px 0 4px!important;padding-left:38px!important;}
:is(.cnui-ai-li,.x-risu-cnui-ai-li){display:list-item!important;margin:3px 0!important;line-height:1.58!important;overflow-wrap:break-word;}
:is(.cnui-ai-icode,.x-risu-cnui-ai-icode){font-family:ui-monospace,Consolas,monospace!important;font-size:12px!important;padding:1px 5px;border-radius:4px;background:rgba(255,255,255,.1)!important;color:#e2e8f0!important;}
/* Light Theme */
:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light){background:#ffffff!important;color:#1b1f26!important;border-color:#d8dde6;}
:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light) :is(.cnui-ai-head,.x-risu-cnui-ai-head),:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light) :is(.cnui-ai-foot,.x-risu-cnui-ai-foot){background:#f7f8fa!important;border-color:#e2e6ee;color:#4a5568!important;}
:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light) :is(.cnui-ai-brand,.x-risu-cnui-ai-brand) strong,:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light) :is(.cnui-ai-bot-name,.x-risu-cnui-ai-bot-name){color:#111827!important;}
:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light) :is(.cnui-ai-user-bubble,.x-risu-cnui-ai-user-bubble){background:#eef2f7!important;color:#111827!important;}
:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light) :is(.cnui-ai-bot-body,.x-risu-cnui-ai-bot-body){color:#1f2937!important;}
:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light) :is(.cnui-ai-think,.x-risu-cnui-ai-think){background:#f5f3ff!important;border-color:#ddd6fe;}
:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light) :is(.cnui-ai-think-btn,.x-risu-cnui-ai-think-btn){color:#6d28d9!important;}
:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light) :is(.cnui-ai-think-body,.x-risu-cnui-ai-think-body){color:#374151!important;border-top-color:#e5e7eb;}
:is(.cnui-ai.cnui-ai-theme-light,.x-risu-cnui-ai.x-risu-cnui-ai-theme-light) :is(.cnui-ai-icode,.x-risu-cnui-ai-icode){background:rgba(15,23,42,.08)!important;color:#1e293b!important;}
@media(max-width:600px){:is(.cnui-ai,.x-risu-cnui-ai){border-radius:12px;}:is(.cnui-ai-body,.x-risu-cnui-ai-body){padding:12px;}}
`;
