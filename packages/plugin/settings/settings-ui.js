  const CNUI_MENU_ID='cnui-settings';
  const ONBOARDING_KEY = 'cnui.onboarding.v1';
  const CNUI_MANUAL_KEY = 'cnui.manualSeenVersion';
  const SETTINGS_TAB_GROUPS = Object.freeze({video:[],social:[],dm:[],mobile:[],commerce:[],portal:[],adult:[]});
  const SETTINGS_GROUP_HELP = Object.freeze({});

  function cnuiMenuStartIcon(){
    return `<img src="${MENU_ICON_PNG_URI}" width="19" height="19" alt="" style="display:block;width:19px;height:19px;object-fit:contain;">`;
  }
  let cnuiMenuState='';
  let cachedOnboardingState=undefined;
  let cachedManualSeen=undefined;
  async function refreshHostSettingTitle(){
    try{
      let onboarding=cachedOnboardingState;
      if(onboarding===undefined){
        try{onboarding=await API.pluginStorage.getItem(ONBOARDING_KEY);cachedOnboardingState=onboarding;}
        catch(error){console.warn('[CNUI] Onboarding state unreadable',error);onboarding=null;}
      }
      let hasCss=runtimeCssStatus==='active';
      if(!hasCss && onboarding){
        try{
          const db=await API.getDatabase(['customCSS']);
          const report=cssReport(String(db?.customCSS||''));
          hasCss=report.exists&&!report.broken;
        }catch(error){console.warn('[CNUI] CSS status unreadable at menu registration',error);}
      }
      const phase=!onboarding?'before':hasCss?'installed':'ready';
      if(phase===cnuiMenuState)return;
      let label=phase==='before'?'창낼까?':phase==='installed'?'창내는 중 + CSS 테마 🎨':'창내는 중';
      await API.registerSetting(label,showSettings,cnuiMenuStartIcon(),'html',CNUI_MENU_ID);
      cnuiMenuState=phase;
    }catch(error){console.warn('[CNUI] Menu label update failed',error);}
  }

  function uiStyle(){return `<style>
  /* ${PLUGIN_COMMENT_TAG} | CNUI-SETTINGS-CSS-BEGIN | v${VERSION} */
  :root{color-scheme:dark}
  html,body{margin:0;min-height:100%;background:#111318;color:#f1f4f8;font-family:system-ui,-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;-webkit-font-smoothing:antialiased}
  body{overflow-x:hidden}
  #cnui-settings-root{--cn-bg:#111318;--cn-topbar:#151820;--cn-sidebar:#14171f;--cn-surface:#1b1f27;--cn-surface-alt:#222731;--cn-soft:#282f3b;--cn-line:#343c4a;--cn-line-strong:#4a5466;--cn-muted:#b5c0d0;--cn-white:#f1f4f8;--cn-accent:#a6c7ff;--cn-accent-fill:#376dd4;--cn-accent-hover:#467ce3;--cn-bright:#cfe1ff;--cn-gold:#dfc292;--cn-gold-line:#68593f;--cn-gold-bg:#1f1c16;--cn-mint:#67d8c3;--cn-danger:#f5a6a6;--cn-radius:14px;min-height:100vh;background:var(--cn-bg);color:var(--cn-white);font-size:14px;line-height:1.6;letter-spacing:-.015em;overflow-wrap:break-word}
  #cnui-settings-root *,#cnui-settings-root *:before,#cnui-settings-root *:after{box-sizing:border-box}
  #cnui-settings-root [hidden]{display:none!important}
  ${SETTINGS_SPRITE_CSS}
  @media(min-width:641px){#cnui-settings-root{font-size:15.5px!important;line-height:1.65!important}#cnui-settings-root .cnui-btn{font-size:14px!important;padding:9px 16px!important}#cnui-settings-root .cnui-btn-sm{font-size:13px!important;padding:7px 12px!important}#cnui-settings-root input,#cnui-settings-root select,#cnui-settings-root textarea{font-size:14px!important;padding:8px 12px!important}#cnui-settings-root .cnui-field-note{font-size:13px!important}}
  #cnui-settings-root button,#cnui-settings-root select{font:inherit}
  #cnui-settings-root button{cursor:pointer;touch-action:manipulation}
  #cnui-settings-root button:disabled{cursor:not-allowed;opacity:.45}
  #cnui-settings-root button:focus-visible,#cnui-settings-root select:focus-visible,#cnui-settings-root input:focus-visible,#cnui-settings-root summary:focus-visible{outline:2px solid var(--cn-accent);outline-offset:2px}
  #cnui-settings-root .cnui-topbar{position:sticky;top:0;z-index:10;min-height:72px;padding:12px max(24px,calc((100vw - 1350px)/2));display:flex;align-items:center;justify-content:space-between;gap:14px;border-bottom:1px solid var(--cn-line);background:var(--cn-topbar)}
  #cnui-settings-root .cnui-brand{display:flex;align-items:center;gap:12px;min-width:0}
  #cnui-settings-root .cnui-brandmark{width:42px;height:42px;border-radius:11px;flex:0 0 42px;display:grid;place-items:center;background:#101319;border:1px solid var(--cn-gold-line);overflow:hidden}
  #cnui-settings-root .cnui-brand-logo{display:block;width:100%;height:100%;object-fit:cover}
  #cnui-settings-root .cnui-brandname{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:850;font-size:18px;line-height:1.2;letter-spacing:-.03em;color:var(--cn-white)}
  #cnui-settings-root .cnui-brand-pill{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:var(--cn-gold-bg);border:1px solid var(--cn-gold-line);color:var(--cn-gold);font-size:11px;font-weight:800;letter-spacing:.02em}
  #cnui-settings-root .cnui-brandline{font-size:11px;color:var(--cn-muted);font-weight:600;margin-top:3px;letter-spacing:.04em}
  #cnui-settings-root .cnui-header-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}
  #cnui-settings-root .cnui-version{font-size:11px;color:var(--cn-accent);background:#171c26;border:1px solid var(--cn-line-strong);padding:4px 10px;border-radius:999px;font-weight:750}
  #cnui-settings-root .cnui-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:40px;padding:8px 15px;border:1px solid var(--cn-line-strong);border-radius:10px;background:var(--cn-surface-alt);color:var(--cn-white);font-size:13px;font-weight:700;text-align:center;line-height:1.3;white-space:normal;touch-action:manipulation}
  #cnui-settings-root .cnui-btn:hover:not(:disabled){background:var(--cn-soft);border-color:var(--cn-accent)}
  #cnui-settings-root .cnui-btn.primary{color:#ffffff;border-color:var(--cn-accent-fill);background:var(--cn-accent-fill);font-weight:750}
  #cnui-settings-root .cnui-btn.primary:hover:not(:disabled){background:var(--cn-accent-hover);border-color:var(--cn-accent-hover)}
  #cnui-settings-root .cnui-btn.quiet{background:transparent;border-color:var(--cn-line-strong);color:#e4eaf2}
  #cnui-settings-root .cnui-btn.quiet:hover:not(:disabled){background:var(--cn-surface-alt);border-color:var(--cn-muted)}
  #cnui-settings-root .cnui-btn.danger{background:#2b1619;border-color:#7f3c44;color:#ffc4c8}
  #cnui-settings-root .cnui-btn.danger:hover:not(:disabled){border-color:#d16b76;background:#361b1f}
  #cnui-settings-root .cnui-btn-sm{min-height:36px;padding:6px 12px;font-size:12px}
  #cnui-settings-root .cnui-app-shell{display:grid;grid-template-columns:228px minmax(0,1fr);max-width:1350px;margin:0 auto;min-height:calc(100vh - 72px)}
  #cnui-settings-root .cnui-sidebar{position:sticky;top:72px;align-self:start;height:calc(100vh - 72px);overflow-y:auto;border-right:1px solid var(--cn-line);padding:20px 14px 18px;display:flex;flex-direction:column;gap:10px;background:var(--cn-sidebar)}
  #cnui-settings-root .cnui-sidebar-title{padding:0 10px;margin:0 0 2px;color:#93a2b8;font-size:10px;text-transform:uppercase;letter-spacing:.18em;font-weight:850}
  #cnui-settings-root .cnui-tablist{display:flex;flex-direction:column;gap:4px}
  #cnui-settings-root .cnui-tab{min-height:44px;padding:9px 12px;display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--cn-muted);font-size:13.5px;font-weight:680}
  #cnui-settings-root .cnui-tab small{margin-left:auto;font-size:10px;color:#93a2b8;font-weight:750}
  #cnui-settings-root .cnui-tab[aria-selected="true"]{background:rgba(55,109,212,.20);border-color:rgba(166,199,255,.42);color:#ffffff}
  #cnui-settings-root .cnui-tab[aria-selected="true"] small{color:var(--cn-accent)}
  #cnui-settings-root .cnui-tab:hover:not([aria-selected="true"]){background:var(--cn-surface-alt);color:var(--cn-white)}
  #cnui-settings-root .cnui-sidebar-status{width:100%;margin-top:8px;padding-top:12px;border-top:1px solid var(--cn-line)}
  #cnui-settings-root .cnui-sidebar-status-title{color:var(--cn-accent);font-size:10px;letter-spacing:.14em;font-weight:850;text-transform:uppercase;padding-left:2px;margin-bottom:8px}
  #cnui-settings-root .cnui-status-grid{display:grid;grid-template-columns:1fr;gap:6px}
  #cnui-settings-root .cnui-status-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;border:1px solid var(--cn-line);border-radius:10px;background:var(--cn-surface);min-width:0}
  #cnui-settings-root .cnui-status-label{color:var(--cn-muted);font-size:11px}
  #cnui-settings-root .cnui-status-value{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:780;text-align:right;overflow-wrap:break-word;color:var(--cn-white)}
  #cnui-settings-root .cnui-status-dot{width:8px;height:8px;flex:0 0 8px;border-radius:50%;background:#9aa7b8}
  #cnui-settings-root [data-state="good"] .cnui-status-dot{background:var(--cn-mint)}
  #cnui-settings-root [data-state="warn"] .cnui-status-dot{background:#efc98b}
  #cnui-settings-root [data-state="bad"] .cnui-status-dot{background:#f3a6aa}
  #cnui-settings-root .cnui-sidebar-foot{margin-top:auto;padding:13px;border:1px solid var(--cn-line);border-radius:12px;background:var(--cn-surface)}
  #cnui-settings-root .cnui-sidebar-foot strong{display:block;color:var(--cn-white);font-size:12px;margin-bottom:3px}
  #cnui-settings-root .cnui-sidebar-foot p{font-size:11px;color:var(--cn-muted);line-height:1.5;margin:0 0 8px}
  #cnui-settings-root .cnui-sidebar-foot button{color:var(--cn-accent);font-weight:750;font-size:12px;background:none;border:0;padding:0;text-align:left}
  #cnui-settings-root .cnui-workspace{width:100%;min-width:0;padding:24px clamp(16px,3.5vw,42px) 44px;min-height:0!important}
  #cnui-settings-root .cnui-panel{max-width:980px;margin:0 auto}
  #cnui-settings-root .cnui-kicker{font-size:11px;letter-spacing:.14em;color:var(--cn-accent);text-transform:uppercase;font-weight:850}
  #cnui-settings-root .cnui-page-heading{margin:0 0 18px}
  #cnui-settings-root h1,#cnui-settings-root h2,#cnui-settings-root h3,#cnui-settings-root h4,#cnui-settings-root p{margin-top:0}
  #cnui-settings-root .cnui-page-heading h1{font-size:clamp(22px,2.8vw,28px);font-weight:850;line-height:1.25;margin:5px 0 8px;letter-spacing:-.035em;color:var(--cn-white)}
  #cnui-settings-root .cnui-lead{margin:0;color:var(--cn-muted);font-size:13px;line-height:1.65;word-break:keep-all}
  #cnui-settings-root .cnui-brand-hero{position:relative;border:1px solid var(--cn-gold-line);border-radius:var(--cn-radius);overflow:hidden;margin:0 0 18px;background:#14171e;min-height:132px;display:flex;align-items:center}
  #cnui-settings-root .cnui-brand-hero-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:75% 42%;opacity:.52;pointer-events:none}
  #cnui-settings-root .cnui-brand-hero-scrim{position:absolute;inset:0;background:linear-gradient(95deg,rgba(17,19,24,.97) 0%,rgba(17,19,24,.88) 56%,rgba(17,19,24,.36) 100%);pointer-events:none}
  #cnui-settings-root .cnui-brand-hero-body{position:relative;z-index:1;padding:18px 22px;max-width:640px}
  #cnui-settings-root .cnui-brand-hero-kicker{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.1em;color:var(--cn-gold);text-transform:uppercase;margin-bottom:5px}
  #cnui-settings-root .cnui-brand-hero h2{margin:0 0 5px;font-size:19px;font-weight:850;color:#ffffff;letter-spacing:-.03em;line-height:1.3}
  #cnui-settings-root .cnui-brand-hero p{margin:0;font-size:12.5px;color:#d6deea;line-height:1.55;word-break:keep-all}
  #cnui-settings-root .cnui-card{background:var(--cn-surface);border:1px solid var(--cn-line);border-radius:var(--cn-radius);margin:0 0 15px;padding:20px 22px}
  #cnui-settings-root .cnui-card-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:16px}
  #cnui-settings-root .cnui-card-heading h2{font-size:16.5px;font-weight:820;margin:0 0 3px;line-height:1.35;color:var(--cn-white)}
  #cnui-settings-root .cnui-card-heading p{font-size:12.5px;color:var(--cn-muted);margin:0;line-height:1.55}
  #cnui-settings-root .cnui-section-icon{height:36px;width:36px;flex:0 0 36px;border-radius:10px;background:var(--cn-surface-alt);border:1px solid var(--cn-line-strong);display:grid;place-items:center}
  #cnui-settings-root .cnui-heading-text{flex:1;min-width:0}
  #cnui-settings-root .cnui-card-heading .cnui-heading-left{display:flex;gap:11px;align-items:center}
  #cnui-settings-root .cnui-setting-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:13px 0;border-top:1px solid var(--cn-line);min-width:0}
  #cnui-settings-root .cnui-setting-row:first-of-type{border-top:0;padding-top:0}
  #cnui-settings-root .cnui-setting-row > div:first-child{min-width:0}
  #cnui-settings-root .cnui-setting-row strong{display:block;font-size:13.5px;color:var(--cn-white);font-weight:750}
  #cnui-settings-root .cnui-setting-row small{display:block;color:var(--cn-muted);font-size:12px;line-height:1.5;margin-top:2px;word-break:keep-all}
  #cnui-settings-root .cnui-toggle{display:inline-flex;align-items:center;gap:10px;cursor:pointer;flex:0 0 auto;user-select:none;min-height:40px}
  #cnui-settings-root .cnui-toggle input{position:absolute;width:1px;height:1px;opacity:0}
  #cnui-settings-root .cnui-switch{display:block;width:44px;height:26px;border-radius:99px;border:1px solid var(--cn-line-strong);background:#3a4252;position:relative;flex:0 0 auto}
  #cnui-settings-root .cnui-switch:after{content:'';position:absolute;width:18px;height:18px;top:3px;left:3px;border-radius:50%;background:#e9eef5}
  #cnui-settings-root .cnui-toggle input:checked + .cnui-switch{background:var(--cn-accent-fill);border-color:var(--cn-accent)}
  #cnui-settings-root .cnui-toggle input:checked + .cnui-switch:after{transform:translateX(18px);background:#ffffff}
  #cnui-settings-root .cnui-field-grid{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:12px;margin-top:6px}
  #cnui-settings-root .cnui-field label{font-size:12.5px;font-weight:700;color:#e4ebf4;display:block;margin-bottom:5px}
  #cnui-settings-root .cnui-select{display:block;width:100%;min-height:40px;max-width:100%;border:1px solid var(--cn-line-strong);background:var(--cn-surface-alt);color:var(--cn-white);border-radius:9px;padding:7px 12px;font-size:13px}
  #cnui-settings-root .cnui-field-note{font-size:12px;color:var(--cn-muted);margin:8px 0 0;line-height:1.6}
  #cnui-settings-root .cnui-inline-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  #cnui-settings-root .cnui-chip{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--cn-line-strong);color:var(--cn-accent);background:var(--cn-surface-alt);font-size:11px;padding:4px 10px;border-radius:999px;font-weight:700}
  #cnui-settings-root .cnui-status-box{border:1px solid var(--cn-line);border-radius:11px;background:#141820;padding:12px 14px;color:#d2dbe8;font-size:12.5px;line-height:1.68;white-space:pre-line;overflow-wrap:break-word;margin:10px 0}
  #cnui-settings-root .cnui-status-box:empty{display:none}
  #cnui-settings-root .cnui-divider{border:0;border-top:1px solid var(--cn-line);margin:15px 0}
  #cnui-settings-root .cnui-preset-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}
  #cnui-settings-root .cnui-preset-card{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border:1px solid var(--cn-line);border-radius:12px;background:var(--cn-surface-alt);cursor:pointer;min-height:56px}
  #cnui-settings-root .cnui-preset-card:has(input:checked){border-color:var(--cn-accent);background:#1f2a3d}
  #cnui-settings-root .cnui-preset-card strong{display:block;font-size:13px;color:var(--cn-white)}
  #cnui-settings-root .cnui-preset-card small{display:block;font-size:11.5px;color:var(--cn-muted)}
  #cnui-settings-root .cnui-adv-details{border:1px solid var(--cn-line);border-radius:14px;background:#161a22;margin:0 0 14px;overflow:hidden}
  #cnui-settings-root .cnui-adv-details > summary{cursor:pointer;list-style:none;padding:14px 18px;font-size:14px;font-weight:780;color:var(--cn-white);background:var(--cn-surface);display:flex;align-items:center;justify-content:space-between;gap:10px;user-select:none;min-height:46px;touch-action:manipulation}
  #cnui-settings-root .cnui-adv-details > summary::-webkit-details-marker{display:none}
  #cnui-settings-root .cnui-adv-details > summary:after{content:'펼치기 ▾';font-size:11.5px;color:var(--cn-accent);font-weight:700}
  #cnui-settings-root .cnui-adv-details[open] > summary{border-bottom:1px solid var(--cn-line)}
  #cnui-settings-root .cnui-adv-details[open] > summary:after{content:'접기 ▴'}
  #cnui-settings-root .cnui-adv-body{padding:16px 18px}
  #cnui-settings-root .cnui-lore-toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}
  #cnui-settings-root .cnui-lore-search{flex:1 1 200px;min-height:40px;border:1px solid var(--cn-line-strong);background:var(--cn-surface-alt);color:var(--cn-white);border-radius:9px;padding:7px 11px;font-size:13px}
  #cnui-settings-root .cnui-lore-list{max-height:420px;overflow-y:auto;border:1px solid var(--cn-line);border-radius:11px;background:#12151c;padding:8px}
  #cnui-settings-root .cnui-lore-entry{border:1px solid var(--cn-line);border-radius:9px;margin-bottom:6px;background:var(--cn-surface)}
  #cnui-settings-root .cnui-lore-entry > summary{cursor:pointer;padding:8px 11px;font-size:12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;list-style:none}
  #cnui-settings-root .cnui-lore-entry > summary::-webkit-details-marker{display:none}
  #cnui-settings-root .cnui-lore-tag{font-size:10px;font-weight:800;padding:2px 6px;border-radius:5px;background:#1f3252;color:#cfe1ff}
  #cnui-settings-root .cnui-lore-tag.kind-r{background:#31264d;color:#dccfff}
  #cnui-settings-root .cnui-lore-tag.off{background:#3a2025;color:#ffc4c8}
  #cnui-settings-root .cnui-lore-body{padding:10px 12px;border-top:1px solid var(--cn-line);font-size:12px;color:#d2dbe8}
  #cnui-settings-root .cnui-lore-body pre{margin:6px 0 0;white-space:pre-wrap;word-break:break-word;background:#11141b;padding:9px;border-radius:7px;max-height:200px;overflow:auto;font-family:inherit;line-height:1.55}
  #cnui-settings-root #general-activation[data-state="good"],#cnui-settings-root #css-settings[data-state="good"]{border:1.5px solid #2e6649}
  #cnui-settings-root #general-activation[data-state="bad"],#cnui-settings-root #css-settings[data-state="bad"]{border:1.5px solid #8a4950}
  #cnui-settings-root .cnui-warning-card{background:#24171a;border-color:#6e3c44}
  #cnui-settings-root .cnui-warning-card .cnui-card-heading h2{color:#ffc7c8}
  #cnui-settings-root .cnui-brand-footer{max-width:980px;margin:20px auto 0;background:var(--cn-surface);border:1px solid var(--cn-gold-line);border-radius:var(--cn-radius);padding:18px 20px;display:flex;flex-direction:column;gap:14px}
  #cnui-settings-root .cnui-brand-footer-head{display:flex;align-items:center;gap:13px;flex-wrap:wrap}
  #cnui-settings-root .cnui-brand-avatar{width:48px;height:48px;flex:0 0 48px;border-radius:50%;border:1.5px solid var(--cn-gold-line);object-fit:cover;background:#101319}
  #cnui-settings-root .cnui-brand-footer-meta{flex:1;min-width:200px}
  #cnui-settings-root .cnui-brand-footer-title{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:15px;font-weight:820;color:var(--cn-white)}
  #cnui-settings-root .cnui-brand-footer-sub{margin:3px 0 0;font-size:12px;color:var(--cn-muted);line-height:1.5}
  #cnui-settings-root .cnui-url-list{display:flex;flex-direction:column;gap:10px}
  #cnui-settings-root .cnui-url-block{background:#141820;border:1px solid var(--cn-line);border-radius:11px;padding:11px 13px;display:flex;flex-direction:column;gap:8px}
  #cnui-settings-root .cnui-url-label{font-size:12px;font-weight:750;color:#e4ebf4}
  #cnui-settings-root .cnui-url-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  #cnui-settings-root .cnui-url-input{flex:1 1 240px;min-width:0;min-height:40px;border:1px solid var(--cn-line-strong);border-radius:8px;background:#10131a;color:var(--cn-muted);padding:8px 11px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px}
  #cnui-settings-root .cnui-bottom-status{max-width:980px;margin:14px auto 0;display:flex;gap:10px;align-items:flex-start;border:1px solid var(--cn-line);background:#151820;border-radius:12px;padding:12px 14px;color:var(--cn-muted);font-size:12px;line-height:1.6;white-space:pre-wrap;overflow-wrap:break-word}
  #cnui-settings-root .cnui-pending-bar{position:sticky;top:82px;z-index:25;max-width:980px;margin:0 auto 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 16px;border:1.5px solid var(--cn-accent);border-radius:13px;background:#1c2536;color:var(--cn-white)}
  #cnui-settings-root .cnui-pending-bar[hidden]{display:none}
  #cnui-settings-root .cnui-pending-text{flex:1 1 240px;min-width:0;font-size:13px;font-weight:750;color:#eaf2ff}
  #cnui-settings-root .cnui-wizard-backdrop{position:fixed;inset:0;z-index:500;background:rgba(6,8,12,.86);display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto}
  #cnui-settings-root .cnui-wizard-dialog{position:relative;display:flex;flex-direction:column;width:min(100%,640px);max-height:min(92vh,780px);border:1px solid var(--cn-line-strong);border-radius:18px;background:var(--cn-surface);overflow:hidden}
  #cnui-settings-root .cnui-wizard-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:20px 24px 14px;border-bottom:1px solid var(--cn-line);background:var(--cn-topbar)}
  #cnui-settings-root .cnui-wizard-head h2{font-size:19px;line-height:1.3;margin:4px 0 0;color:var(--cn-white)}
  #cnui-settings-root .cnui-wizard-progress{display:flex;gap:6px;margin:0 24px;padding:14px 0 0}
  #cnui-settings-root .cnui-wizard-progress span{height:4px;background:var(--cn-soft);border-radius:99px;flex:1}
  #cnui-settings-root .cnui-wizard-progress span[data-active="true"]{background:var(--cn-accent-fill)}
  #cnui-settings-root .cnui-wizard-body{min-height:240px;overflow-y:auto;padding:18px 24px 20px}
  #cnui-settings-root .cnui-wizard-step h3{font-size:20px;font-weight:840;line-height:1.3;margin:0 0 8px;color:var(--cn-white)}
  #cnui-settings-root .cnui-wizard-step > p{font-size:13px;line-height:1.65;color:var(--cn-muted);margin-bottom:14px}
  #cnui-settings-root .cnui-wizard-foot{padding:14px 24px 18px;border-top:1px solid var(--cn-line);display:flex;align-items:center;gap:8px;justify-content:space-between;background:var(--cn-topbar)}
  #cnui-settings-root .cnui-wizard-counter{display:block;text-align:right;color:var(--cn-muted);font-size:11.5px;margin-bottom:6px}
  #cnui-settings-root .cnui-wizard-choice{border:1px solid var(--cn-line);border-radius:12px;background:var(--cn-surface-alt);padding:14px 16px;margin:10px 0}
  #cnui-settings-root .cnui-wizard-choice .cnui-setting-row{padding:0;border:0}
  #cnui-settings-root .cnui-host-pills{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}
  #cnui-settings-root .cnui-host-pill{display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid var(--cn-line-strong);border-radius:10px;background:var(--cn-surface);cursor:pointer;font-size:12.5px;font-weight:700;min-height:42px}
  #cnui-settings-root .cnui-host-pill:has(input:checked){border-color:var(--cn-accent);background:#1f2a3d}
  #cnui-settings-root .cnui-toast{position:fixed;top:15px;left:50%;transform:translateX(-50%);z-index:1100;max-width:min(95vw,620px);padding:10px 16px;border-radius:10px;border:1px solid var(--cn-accent);background:#1c2536;color:#ffffff;font-weight:750;pointer-events:none}
  #cnui-settings-root .cnui-btn.warn{background:#9a4c09;border-color:#e89b2d;color:#fffbeb;font-weight:800}
  #cnui-settings-root .cnui-btn.warn:hover{background:#7e3e08;border-color:#fcd34d}
  #cnui-settings-root .cnui-reload-banner{max-width:980px;margin:0 auto 18px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:15px 18px;border:1.5px solid #e59a24;border-radius:14px;background:#2a1f10;color:#fff7e0}
  #cnui-settings-root .cnui-reload-banner[hidden]{display:none}
  #cnui-settings-root .cnui-reload-banner-text{flex:1 1 280px;min-width:0}
  #cnui-settings-root .cnui-reload-banner-text strong{display:block;font-size:15px;font-weight:900;color:#fde68a;margin-bottom:3px}
  #cnui-settings-root .cnui-reload-banner-text p{margin:0;font-size:12.5px;line-height:1.55;color:#fef3c7}
  #cnui-settings-root .cnui-reload-backdrop{position:fixed;inset:0;z-index:1200;background:rgba(6,8,12,.88);display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto}
  #cnui-settings-root .cnui-reload-backdrop[hidden]{display:none}
  #cnui-settings-root .cnui-reload-modal{width:min(100%,540px);border:2px solid #e59a24;border-radius:18px;background:#1a1e28;color:#f8fafc;padding:24px 26px 22px}
  #cnui-settings-root .cnui-reload-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:#2b2010;border:1px solid #e59a24;color:#fde68a;font-size:11.5px;font-weight:850;letter-spacing:.04em;margin-bottom:10px}
  #cnui-settings-root .cnui-reload-modal h2{margin:0 0 12px;font-size:22px;font-weight:900;line-height:1.3;color:#fef08a}
  #cnui-settings-root .cnui-reload-callout{background:#251d11;border:1.5px solid #e59a24;border-radius:12px;padding:14px 16px;font-size:14px;line-height:1.72;color:#fff7e0;margin-bottom:14px;white-space:pre-line}
  #cnui-settings-root .cnui-reload-callout strong{color:#fde68a;font-weight:900}
  #cnui-settings-root .cnui-reload-reason{margin:0 0 16px;padding:10px 13px;border-radius:10px;background:#12151d;border:1px solid var(--cn-line);font-size:12.5px;line-height:1.6;color:#d2dbe8;white-space:pre-line}
  #cnui-settings-root .cnui-reload-actions{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:6px}
  #cnui-settings-root .cnui-reload-actions .cnui-btn{min-height:44px;padding:10px 18px;font-size:14px;font-weight:800}
  #cnui-settings-root .cnui-subsection{border:1px solid var(--cn-line);border-radius:14px;margin:14px 0 18px;background:var(--cn-surface);overflow:hidden}
  #cnui-settings-root .cnui-subhead{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:13px 16px;border-bottom:1px solid var(--cn-line);background:var(--cn-surface-alt)}
  #cnui-settings-root .cnui-subhead h2{font-size:15px;margin:0;color:var(--cn-white)}
  #cnui-settings-root .cnui-platform-line{display:grid;grid-template-columns:minmax(170px,1fr) minmax(160px,1.5fr);padding:11px 16px;gap:10px 14px;border-top:1px solid var(--cn-line);align-items:center}
  #cnui-settings-root .cnui-platform-line:first-of-type{border-top:0}
  #cnui-settings-root .cnui-platform-line.cnui-unavailable{opacity:.52}
  #cnui-settings-root .cnui-platform-primary{display:flex;gap:10px;align-items:center;min-width:0}
  #cnui-settings-root .cnui-platform-primary input{width:17px;height:17px;accent-color:var(--cn-accent-fill);flex-shrink:0}
  #cnui-settings-root .cnui-platform-primary strong.cnui-platform-name{display:flex;align-items:center;gap:8px;min-width:0;font-size:13px;color:var(--cn-white)}
  #cnui-settings-root .cnui-platform-name>span{min-width:0;overflow-wrap:break-word}
  #cnui-settings-root .cnui-platform-primary small{display:block;color:var(--cn-muted);font-size:11.5px}
  #cnui-settings-root .cnui-platform-flags{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:10px 14px}
  #cnui-settings-root .cnui-platform-flags label{display:inline-flex;align-items:center;gap:5px;color:#d0d8e4;font-size:11.5px}
  #cnui-settings-root .cnui-custom-fields{grid-column:1 / -1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;background:var(--cn-surface-alt);border-radius:10px;padding:10px}
  #cnui-settings-root .cnui-custom-fields label{font-size:11.5px;color:var(--cn-muted)}
  #cnui-settings-root .cnui-custom-fields input{width:100%;margin-top:4px;min-height:36px;border-radius:7px;border:1px solid var(--cn-line-strong);background:#12151d;color:#fff;padding:5px 8px;font-size:12px}
  #cnui-settings-root .cnui-name-warning{grid-column:1 / -1;font-size:11.5px;color:#f1ca91}
  #cnui-settings-root .cnui-reality{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;padding:14px 16px;border:1px solid #4d456b;background:#1d1b2c;border-radius:12px;margin-bottom:16px}
  #cnui-settings-root .cnui-reality p{font-size:12px;color:#cbc5de;margin:4px 0 0}
  #cnui-settings-root .cnui-feature-label{display:inline-block;font-size:11px;font-weight:600;margin-left:6px;color:#d4c3ff;border:1px solid #6b589e;padding:2px 6px;border-radius:6px}
  #cnui-settings-root .cnui-social-domestic>.cnui-domestic-nested{margin:14px 0 0;border:1px solid var(--cn-line-strong);border-radius:12px;background:#171b24;overflow:hidden}
  #cnui-settings-root .cnui-css-urgent{margin:0 0 12px;padding:10px 14px;border:1px solid #e7ab65;background:#2a1f12;border-radius:10px;color:#ffdbad;font-weight:800;font-size:13px}
  #cnui-settings-root .cnui-css-choices{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px;margin:12px 0}
  #cnui-settings-root .cnui-css-choices .cnui-btn[aria-pressed="true"]{border-color:var(--cn-accent);background:var(--cn-accent-fill);color:#fff}
  #cnui-settings-root .cnui-css-diff{border:1px solid var(--cn-line);border-radius:12px;overflow:hidden;background:#0e1118}
  #cnui-settings-root .cnui-css-diff-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;background:var(--cn-surface-alt);border-bottom:1px solid var(--cn-line)}
  #cnui-settings-root .cnui-css-diff-columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:220px}
  #cnui-settings-root .cnui-css-diff-pane{min-width:0;display:flex;flex-direction:column}
  #cnui-settings-root .cnui-css-diff-pane+.cnui-css-diff-pane{border-left:1px solid var(--cn-line)}
  #cnui-settings-root .cnui-css-pane-head{padding:8px 12px;color:#d4daef;background:#161a24;font-weight:700;font-size:12px;border-bottom:1px solid var(--cn-line)}
  #cnui-settings-root .cnui-css-code{margin:0;padding:10px;white-space:pre;overflow:auto;max-height:280px;height:280px;font:11px/1.55 ui-monospace,Consolas,monospace;color:#d5daeb}
  #cnui-settings-root .cnui-css-code .diff-removed{display:block;background:rgba(177,76,88,.28);color:#ffd9db}
  #cnui-settings-root .cnui-css-code .diff-added{display:block;background:rgba(65,146,103,.27);color:#c9f5db}
  #cnui-settings-root .cnui-css-code .diff-equal{display:block}
  #cnui-settings-root .cnui-css-diff[data-expanded="true"]{position:fixed;inset:12px;z-index:6000;display:flex;flex-direction:column}
  #cnui-settings-root .cnui-css-diff[data-expanded="true"] .cnui-css-diff-columns{flex:1;min-height:0}
  #cnui-settings-root .cnui-css-diff[data-expanded="true"] .cnui-css-code{max-height:none;height:100%}
  #cnui-settings-root .cnui-css-apply-row{margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;gap:10px}
  #cnui-settings-root .cnui-vvfx-box{margin-top:12px;padding:14px;border:1px solid var(--cn-line);border-radius:12px;background:#141820}
  #cnui-settings-root .cnui-vvfx-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}
  #cnui-settings-root .cnui-vvfx-presets{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
  #cnui-settings-root .cnui-vvfx-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;align-items:end}
  #cnui-settings-root .cnui-vvfx-field label{display:block;font-size:11.5px;font-weight:750;color:#e0e7f2;margin-bottom:4px}
  #cnui-settings-root .cnui-vvfx-field input,#cnui-settings-root .cnui-vvfx-field select{width:100%;min-height:38px;border:1px solid var(--cn-line-strong);border-radius:8px;background:var(--cn-surface-alt);color:var(--cn-white);padding:5px 9px;font-size:13px}
  #cnui-settings-root .cnui-nai-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  #cnui-settings-root .cnui-nai-grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  #cnui-settings-root .cnui-nai-input,#cnui-settings-root .cnui-nai-ta{width:100%;border:1px solid var(--cn-line-strong);background:var(--cn-surface-alt);color:var(--cn-white);border-radius:9px;padding:8px 11px;font-size:13px;font-family:inherit}
  #cnui-settings-root .cnui-nai-ta{min-height:72px;resize:vertical;line-height:1.5}
  #cnui-settings-root .cnui-nai-item{border:1px solid var(--cn-line);border-radius:11px;background:#141820;padding:11px 13px;margin-bottom:8px}
  #cnui-settings-root .cnui-nai-item-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px}
  #cnui-settings-root .cnui-nai-log-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-top:10px}
  #cnui-settings-root .cnui-nai-log-card{border:1px solid var(--cn-line);border-radius:12px;background:#141820;overflow:hidden;display:flex;flex-direction:column}
  #cnui-settings-root .cnui-nai-log-thumb{width:100%;aspect-ratio:16/10;background:#0d1016;display:grid;place-items:center;overflow:hidden}
  #cnui-settings-root .cnui-nai-log-thumb img{width:100%;height:100%;object-fit:cover;display:block}
  #cnui-settings-root .cnui-nai-log-body{padding:10px 12px;font-size:11.5px;color:#c9d3e2;display:flex;flex-direction:column;gap:5px;flex:1}
  #cnui-settings-root .cnui-nai-ref-thumb{width:56px;height:56px;border-radius:8px;object-fit:cover;border:1px solid var(--cn-line-strong);background:#0d1016;flex:0 0 56px}
  @media(max-width:940px){#cnui-settings-root .cnui-app-shell{grid-template-columns:186px minmax(0,1fr)}#cnui-settings-root .cnui-platform-line{grid-template-columns:1fr}#cnui-settings-root .cnui-platform-flags{justify-content:flex-start}}
  @media(max-width:690px){#cnui-settings-root .cnui-nai-grid2,#cnui-settings-root .cnui-nai-grid3{grid-template-columns:1fr}#cnui-settings-root .cnui-topbar{padding:11px 13px}#cnui-settings-root .cnui-version{display:none}#cnui-settings-root .cnui-app-shell{display:block}#cnui-settings-root .cnui-sidebar{position:sticky;top:0;z-index:20;height:auto;border-right:0;border-bottom:1px solid var(--cn-line);padding:9px 12px}#cnui-settings-root .cnui-sidebar-title,#cnui-settings-root .cnui-sidebar-foot{display:none}#cnui-settings-root .cnui-tablist{flex-direction:row;overflow-x:auto;gap:6px;padding-bottom:3px}#cnui-settings-root .cnui-tab{width:auto;min-width:max-content;flex:0 0 auto;min-height:40px;padding:7px 11px;font-size:12px}#cnui-settings-root .cnui-sidebar-status{margin-top:6px;padding-top:6px}#cnui-settings-root .cnui-sidebar-status-title{display:none}#cnui-settings-root .cnui-status-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}#cnui-settings-root .cnui-status-item{display:block;padding:6px 7px}#cnui-settings-root .cnui-status-label{font-size:9.5px}#cnui-settings-root .cnui-status-value{font-size:10.5px;justify-content:flex-start;text-align:left}#cnui-settings-root .cnui-workspace{padding:16px 13px 28px}#cnui-settings-root .cnui-pending-bar{top:8px}#cnui-settings-root .cnui-preset-grid,#cnui-settings-root .cnui-custom-fields,#cnui-settings-root .cnui-css-diff-columns,#cnui-settings-root .cnui-vvfx-grid{grid-template-columns:1fr}#cnui-settings-root .cnui-css-choices{grid-template-columns:repeat(2,minmax(0,1fr))}#cnui-settings-root .cnui-brand-hero-body{padding:14px 16px}}
  /* CNUI-SETTINGS-CSS-END v${VERSION} | ${PLUGIN_COMMENT_TAG} */
  </style>`;}

  function settingIcon(name){
    const allowed=new Set(['home','radio','community','sparkle','window','messages','video','lock','sliders','paint','book','shield','check','arrow','info','close','refresh','menu-start','ui-phone','ui-commerce','ui-portal']);
    const safe=allowed.has(name)?name:'info';
    return `<i class="cnui-set-sp cnui-set-sp-${safe}" aria-hidden="true"></i>`;
  }
  function settingsToggle(id,title,detail,checked){
    return `<div class="cnui-setting-row"><div><strong>${esc(title)}</strong>${detail?`<small>${esc(detail)}</small>`:''}</div><label class="cnui-toggle"><input type="checkbox" id="${id}" aria-label="${esc(title)}" ${checked?'checked':''}><span class="cnui-switch" aria-hidden="true"></span></label></div>`;
  }
  const GENERIC_PLATFORM_ICONS = Object.freeze({
    virtualstream:'video',virtualcommunity:'community',generalmsg:'messages',adultgeneral:'lock'
  });
  function platformLogo(id){
    const generic=GENERIC_PLATFORM_ICONS[id];
    if(generic)return `<span class="cnui-platform-generic-icon" aria-hidden="true">${settingIcon(generic)}</span>`;
    return `<i class="cnui-set-sp cnui-set-sp-brand-${esc(id)} cnui-platform-logo" aria-hidden="true"></i>`;
  }
  const SECTION_EMOJIS = Object.freeze({
    'kr-live':'🇰🇷','world-live':'🌐','longform':'🎬','shortform':'📱',
    'kr-social':'🏠','dc-galleries':'🗂️','world-social':'🌍','fandom-creator':'🌟',
    messengers:'💬','social-dm':'✉️','ai-services':'🤖',
    'mobile-daily':'📱','mobile-pass':'🎫','mobile-life':'🎵',
    'kr-commerce':'🛒','mail-services':'📧','darkweb-onion':'🧅',
    'portal-knowledge':'📚','media-career':'🎮','work-collab':'💼','os-system':'🖥️','realtime-broadcast':'📡','pc-lifestyle':'📁',
    'adult-video':'🎞️','adult-support':'💎',other:'🧩'
  });
  function sectionTitle(section){
    const text=section.label.replace(/^(?:🇰🇷|🌐)\s*/, '');
    return `${SECTION_EMOJIS[section.key]||'📁'} ${esc(text)}`;
  }
  function platformNameInputs(item){
    const data=config.customNames[item.id]||{};
    const warning=validateCustomName(item,data);
    return `<div class="cnui-custom-fields" data-custom-panel="${item.page}">
      ${[['ko','한국어 이름'],['en','영어 이름'],['url','URL 주소']].map(([key,name])=>`<label>${name}<input type="text" data-custom-name="${item.id}" data-name-field="${key}" maxlength="130" value="${esc(data[key]||'')}" placeholder="${name}" autocomplete="off"></label>`).join('')}
      <small class="cnui-name-warning" data-name-warning="${item.id}">${esc(warning||'가상 서비스의 이름과 주소를 로어북에 동기화합니다. 토큰이 추가로 사용됩니다.')}</small>
    </div>`;
  }
  function platformLine(item,loreCaps,hideLore=false){
    const supported=!!item.route, fixed=item.flag==='fixed';
    const enabledNow=selectedPlatform(item.id);
    const cap=loreCaps[item.id];
    const availableLore=!!cap?.entryIds?.length&&!fixed;
    const loreChecked=availableLore&&effectiveLoreChoice(item.id);
    const estimate=Number.isSafeInteger(cap?.tokens)?`약 ${cap.tokens} 토큰`:`R ${cap?.entryIds?.length||0}개`;
    const hint=!supported&&!fixed?'출력 기능 미구현':fixed?'항상 활성화':undefined;
    const loreHint=availableLore?`분위기 보강(R) 항목 ${cap.entryIds.length}개 · ${estimate}${cap.shared?' · 공통 로어북 항목 공유':''}`:
      (!supported?'출력 기능 미구현':fixed?'고정 플랫폼은 기본 문법(S)으로 항상 지원':'전용 분위기 로어북(R) 또는 모듈 미연결');
    return `<div class="cnui-platform-line ${!supported?'cnui-unavailable':''}" data-platform-row="${item.id}">
      <label class="cnui-platform-primary"><input type="checkbox" data-platform="${item.id}" ${enabledNow?'checked':''} ${fixed||!supported?'disabled':''} title="${esc(hint||'플랫폼 활성화')}"><span><strong class="cnui-platform-name">${platformLogo(item.id)}<span>${esc(item.ko)}</span></strong><small>${esc(item.en)} ${hint?' · '+esc(hint):''}</small></span></label>
      <div class="cnui-platform-flags">${hideLore?'':`<label title="${esc(loreHint)}"><input type="checkbox" data-lore-choice="${item.id}" ${loreChecked?'checked':''} ${!availableLore||!enabledNow?'disabled':''}>추가 로어북 ${availableLore?`(<span data-lore-token-label="${item.id}">${estimate}</span>)`:''}${cap?.shared?' <small>공통 항목 포함</small>':''}</label>`}</div>
      ${!fixed&&supported?platformNameInputs(item):''}
    </div>`;
  }
  function dcLoreParentLine(loreCaps){
    const cap=loreCaps.dcfamily;
    const available=!!cap?.entryIds?.length;
    const estimate=Number.isSafeInteger(cap?.tokens)?`약 ${cap.tokens} 토큰`:`R ${cap?.entryIds?.length||0}개`;
    return `<div class="cnui-platform-line cnui-dc-parent" data-dc-family><div class="cnui-platform-primary"><span><strong class="cnui-platform-name">${platformLogo('dc')}<span>디시인사이드</span></strong><small>세 유형의 갤러리에 공통 적용되는 분위기 보강</small></span></div><div class="cnui-platform-flags"><label title="기본 문법(S)은 유지합니다. 디시인사이드 관련 분위기 로어북(R) ${cap?.entryIds?.length||0}개"><input type="checkbox" data-lore-dc-family ${available&&effectiveDcFamilyLoreChoice()?'checked':''} ${!available?'disabled':''}>추가 로어북 ${available?`(<span data-lore-token-label="dcfamily">${estimate}</span>)`:''}</label></div></div>`;
  }
  function settingsTabPage(tab,title,description,loreCaps){
    const all=PLATFORM_PAGES[tab];
    return `<section class="cnui-panel" id="cnui-panel-${tab}" data-panel="${tab}" role="tabpanel" aria-labelledby="cnui-tab-${tab}" hidden>
      <div class="cnui-page-heading"><span class="cnui-kicker">PLATFORM SETTINGS</span><h1>${esc(title)}</h1><p class="cnui-lead">${esc(description)} · <strong id="count-${tab}">0/0</strong></p></div>
      <p class="cnui-field-note" data-venus-pause hidden>비너스의 가호가 켜져 있어 다른 플랫폼은 일시 정지되었습니다. 설정은 해제할 때 복원됩니다.</p>
      <section class="cnui-reality"><div><strong>현실 플랫폼 사용 여부 <span class="cnui-feature-label">추가 기능 · 이름 변경</span></strong><p>기본값은 실제 플랫폼 사용입니다. 체크 해제 시 각 플랫폼의 한국어·영어 명칭과 URL을 입력할 수 있습니다.</p></div><label class="cnui-toggle"><input type="checkbox" data-real-names="${tab}" ${config.realNames[tab]?'checked':''} aria-label="${esc(title)} 현실 플랫폼 이름 사용"><span class="cnui-switch"></span></label></section>
      ${all.filter(section=>!(tab==='social'&&section.key==='dc-galleries')).map(section=>{
        const child=tab==='social'&&section.key==='kr-social'?all.find(s=>s.key==='dc-galleries'):null;
        const renderSection=(group,nested=false)=>`<section class="cnui-subsection${nested?' cnui-domestic-nested':''}${child&&!nested?' cnui-social-domestic':''}"><div class="cnui-subhead"><h2>${sectionTitle(group)}</h2><div class="cnui-inline-actions"><span class="cnui-chip" data-section-count="${tab}:${group.key}">0/0</span><button type="button" class="cnui-btn quiet cnui-btn-sm" data-bulk="all" data-bulk-section="${tab}:${group.key}">전체 활성화</button><button type="button" class="cnui-btn quiet cnui-btn-sm" data-bulk="lore" data-bulk-section="${tab}:${group.key}">로어북 전체 활성화</button><button type="button" class="cnui-btn quiet cnui-btn-sm" data-bulk="off" data-bulk-section="${tab}:${group.key}">전부 끄기</button></div></div>${group.key==='dc-galleries'?dcLoreParentLine(loreCaps):''}${group.items.map(([id])=>platformLine(PLATFORM_INDEX[id],loreCaps,group.key==='dc-galleries')).join('')}${child&&!nested?renderSection(child,true):''}</section>`;
        return renderSection(section);
      }).join('')}
    </section>`;
  }

  async function nativeLoreTokenCount(content){
    const countFn=typeof API.getTokenCount==='function'?API.getTokenCount:null;
    if(!countFn)return null;
    try{
      const value=await countFn.call(API,content);
      if(Number.isSafeInteger(value)&&value>=0)return value;
      if(Number.isSafeInteger(value?.tokens)&&value.tokens>=0)return value.tokens;
    }catch(error){console.warn('[CNUI] Native lore token count unavailable',error);}
    return null;
  }
  function buildSyncLoreCaps(entriesOverride=null){
    const caps={};
    const entries=Array.isArray(entriesOverride)&&entriesOverride.length?entriesOverride:CNUI_EMBEDDED_LORE_ENTRIES;
    const contentById=new Map();
    for(const entry of entries){
      const rule=resolveEntryActivation(entry);
      if(rule?.kind!=='R')continue;
      const routes=new Set(rule.scopes.flat());
      contentById.set(entry.id,String(entry.content||''));
      for(const [id,item] of Object.entries(PLATFORM_INDEX)){
        if(!item.route||!routes.has(item.route))continue;
        const cap=caps[id]||(caps[id]={entryIds:[],shared:false,tokens:null});
        cap.entryIds.push(entry.id);
        if(routes.size>1 || PLATFORM_IDS.filter(k=>PLATFORM_INDEX[k].route===item.route).length>1)cap.shared=true;
      }
    }
    const dcIds=[...new Set(['dc','dcminor','dcmini'].flatMap(id=>caps[id]?.entryIds||[]))];
    if(dcIds.length)caps.dcfamily={entryIds:dcIds,shared:true,tokens:null};
    return {caps,contentById};
  }
  async function enrichLoreCapsTokens(caps,contentById){
    if(typeof API.getTokenCount!=='function')return;
    const pairs=Object.entries(caps);
    for(let i=0;i<pairs.length;i+=8){
      const chunk=pairs.slice(i,i+8);
      await Promise.all(chunk.map(async([id,cap])=>{
        if(Number.isSafeInteger(cap.tokens))return;
        const text=cap.entryIds.map(eid=>contentById.get(eid)||'').join('\n');
        const tok=await nativeLoreTokenCount(text);
        if(Number.isSafeInteger(tok)){
          cap.tokens=tok;
          const el=typeof document!=='undefined'?document.querySelector(`[data-lore-token-label="${id}"]`):null;
          if(el)el.textContent=`약 ${tok} 토큰`;
        }
      }));
    }
  }
  async function platformLoreCapabilities(){
    const {caps,contentById}=buildSyncLoreCaps();
    try{
      const db=await readLoreDb();
      const mods=findChangNaemLoreModules(db.modules);
      if(mods.length===1){
        const built=buildSyncLoreCaps(catalogActivation(mods[0].module));
        return built.caps;
      }
    }catch(error){console.warn('[CNUI] Lore capabilities fallback to embedded catalog',error);}
    return caps;
  }

  function settingsWizardMarkup(){
    const host=activeHost();
    const hostKnown=host.kind!=='unknown';
    return `<div class="cnui-wizard-backdrop" id="cnui-wizard" hidden><div class="cnui-wizard-dialog" role="dialog" aria-modal="true" aria-labelledby="cnui-wizard-title" tabindex="-1">
      <header class="cnui-wizard-head"><div><span class="cnui-kicker">EASY SETUP · 3 STEPS · BY ${BRAND_NAME}</span><h2 id="cnui-wizard-title">창냄 간편 설치 마법사</h2></div><button class="cnui-btn cnui-btn-sm quiet" id="wizard-close" type="button">${settingIcon('close')} 닫기</button></header>
      <div class="cnui-wizard-progress" aria-label="진행 단계"><span data-wizard-progress="0"></span><span data-wizard-progress="1"></span><span data-wizard-progress="2"></span></div>
      <div class="cnui-wizard-body"><span class="cnui-wizard-counter" id="wizard-counter">1 / 3 단계</span>
        <section class="cnui-wizard-step" data-wizard-step="0">
          <span class="cnui-kicker">01 · 시작 & 적용 범위</span>
          <h3>창냄을 어디에서 켤까요?</h3>
          <p>플러그인을 켜고 적용 범위를 고른 뒤 다음을 누르세요. 기본 설정 그대로 진행해도 바로 쓸 수 있습니다.</p>
          <div class="cnui-wizard-choice">${settingsToggle('wizard-enabled','플러그인 바로 활성화','완료 시 즉시 채팅창 변환을 시작합니다.',true)}</div>
          <div class="cnui-field" style="margin-top:12px"><label for="wizard-mode">적용 범위</label><select class="cnui-select" id="wizard-mode"><option value="all">모든 봇에 적용 (초심자 권장)</option><option value="auto">자동 · 호환 봇만 적용</option><option value="manual">허용한 봇만 적용</option></select></div>
          <div class="cnui-wizard-choice" style="margin-top:12px">
            <strong style="font-size:13px">실행 환경 확인: <span id="wizard-host-badge">${esc(hostStateLabel())}</span></strong>
            ${hostKnown?`<p>현재 환경(${esc(hostStateLabel())})이 자동 인식되었습니다.</p>`:
              `<p>자동 인식이 불가능한 환경입니다. 사용 중인 앱을 한 번만 선택해 주세요.</p>
              <div class="cnui-host-pills">
                <label class="cnui-host-pill"><input type="radio" name="wizard-host" value="risuai" ${hostPreference==='risuai'?'checked':''}> RisuAI</label>
                <label class="cnui-host-pill"><input type="radio" name="wizard-host" value="pocketrisu" ${hostPreference==='pocketrisu'?'checked':''}> PocketRisu</label>
              </div>`}
          </div>
        </section>
        <section class="cnui-wizard-step" data-wizard-step="1" hidden>
          <span class="cnui-kicker">02 · 사용할 창 & 성능 모드</span>
          <h3>표시할 디스플레이 창을 고르세요.</h3>
          <p>켜고 싶은 창 묶음만 선택하세요. 세부 플랫폼은 나중에 설정창에서 언제든 조절할 수 있습니다.</p>
          <div class="cnui-preset-grid">
            <label class="cnui-preset-card"><div><strong>📺 방송 · 인방</strong><small>치지직·SOOP·트위치·유튜브</small></div><input type="checkbox" data-wizard-cat="streaming" checked></label>
            <label class="cnui-preset-card"><div><strong>🗂️ 커뮤니티 · SNS · 팬덤</strong><small>디시·아카·국내8종·위버스·스레드·블로그</small></div><input type="checkbox" data-wizard-cat="community_social" checked></label>
            <label class="cnui-preset-card"><div><strong>💬 메신저 · AI 대화</strong><small>카톡·라인·텔레그램·당근채팅·버블·AI</small></div><input type="checkbox" data-wizard-cat="messenger" checked></label>
            <label class="cnui-preset-card"><div><strong>📱 모바일 · 일상 · 패스</strong><small>잠금·은행·탑승권·티켓·신분증·음원·데이팅</small></div><input type="checkbox" data-wizard-cat="mobile" checked></label>
            <label class="cnui-preset-card"><div><strong>🛒 쇼핑 · 메일 · 다크웹</strong><small>당근·쇼핑·메루카리·직방·메일·다크웹</small></div><input type="checkbox" data-wizard-cat="commerce" checked></label>
            <label class="cnui-preset-card"><div><strong>📚 포털 · 방송 · 업무 · OS</strong><small>위키·화상·시세·CCTV·의료·탐색기·전적·학사</small></div><input type="checkbox" data-wizard-cat="portal" checked></label>
            <label class="cnui-preset-card"><div><strong>🔞 성인 플랫폼</strong><small>알플레이·페트리온 등</small></div><input type="checkbox" data-wizard-cat="adult" checked></label>
          </div>
          <div class="cnui-wizard-choice">${settingsToggle('wizard-ultralight','초경량 모드','창이 수십 개 쌓일 때 그림자·애니메이션 효과를 꺼서 최고 속도로 표시합니다.',config.ultraLight)}</div>
        </section>
        <section class="cnui-wizard-step" data-wizard-step="2" hidden>
          <span class="cnui-kicker">03 · 자동 설치 및 완료</span>
          <h3>완료 버튼 한 번으로 준비를 끝냅니다.</h3>
          <p>아래 버튼을 누르면 창냄이 다음 작업을 자동으로 순서대로 실행합니다:</p>
          <div class="cnui-status-box">1. 플러그인 활성화 및 선택 설정 저장
2. 디자인 CSS 자동 적용 (새로고침 없는 런타임 주입 우선, 차단 시 customCSS 안전 저장)
3. 창냄 v${VERSION} 로어북 자동 설치 (기존 로어북이 있으면 버전을 확인해 중복 없이 동기화)</div>
          <p class="cnui-field-note">RisuAI에서는 DB 쓰기 권한 확인창이 뜰 수 있습니다. 기존 사용자 CSS와 타 모듈은 안전하게 보존됩니다.</p>
        </section>
        <p id="wizard-feedback" class="cnui-status-box" role="status" aria-live="polite" hidden></p>
      </div>
      <footer class="cnui-wizard-foot"><button class="cnui-btn quiet" type="button" id="wizard-cancel">건너뛰기</button><div class="cnui-inline-actions"><button class="cnui-btn quiet" type="button" id="wizard-back" hidden>이전</button><button class="cnui-btn primary" type="button" id="wizard-next">다음 ${settingIcon('arrow')}</button><button class="cnui-btn primary" type="button" id="wizard-finish" hidden>완료 및 자동 설치 ${settingIcon('check')}</button></div></footer>
    </div></div>`;
  }

  function versionManualMarkup(){
    return `<div class="cnui-wizard-backdrop" id="cnui-manual-modal" hidden><div class="cnui-wizard-dialog" role="dialog" aria-modal="true" aria-labelledby="cnui-manual-title" tabindex="-1">
      <header class="cnui-wizard-head"><div><span class="cnui-kicker">VERSION ${VERSION} GUIDE · BY ${BRAND_NAME}</span><h2 id="cnui-manual-title">창냄 v${VERSION} 사용 설명서</h2></div><button class="cnui-btn cnui-btn-sm quiet" id="manual-close-top" type="button">${settingIcon('close')} 닫기</button></header>
      <div class="cnui-wizard-body">
        <div class="cnui-status-box"><strong>이번 버전(v${VERSION}) 핵심 안내 (NovelAI V5 삽화 엔진)</strong>
• <strong>NovelAI V5 / V4.5 삽화 생성 엔진</strong>이 내장되었습니다! 좌측 <b>🎨 NovelAI 삽화</b> 탭에서 API 키(다중 라운드로빈 지원), 내장 15종 그림체·NAIA 프리셋 불러오기, 플랫폼별 그림체 매트릭스, 봇 카드별 캐릭터 프롬프트·V5 레퍼런스를 설정할 수 있습니다.
• <strong>Zero-Cost 기본 OFF</strong>: NovelAI 기능을 끄면 API 호출·추가 CSS·네트워크 요청이 0이며 기존 70여 종 디스플레이 창은 100% 그대로 동작합니다.
• <strong>통합 로어북 330개</strong>(S 169 / R 161)가 내장되어 있으며 공식 RisuAI 및 PocketRisu를 지원합니다.
• CSS 설치·업데이트 후에는 반드시 <strong>F5 (새로고침) 또는 RisuAI/PocketRisu 재시작</strong>을 1회 실행해 주세요.</div>
        <h4 style="margin:14px 0 6px;font-size:13.5px">빠른 문법 요약 (채팅 출력 예시)</h4>
        <div class="cnui-status-box">[Zoom|긴급 기획 회의|시간=00:24:10|인원=4]
- 김팀장(발언중|화면공유): 3분기 일정표 공유합니다.
- 나(음소거): (고개 끄덕임)

[CCTV|지하주차장 B2|카메라=CAM-04|시각=2026-12-13 02:14:08|경보=움직임 감지]
[장면: 검은 세단이 출구 차단기 앞에서 멈춰 서 있다.]

[보딩패스|대한항공|KE703|출발=ICN|도착=NRT|게이트=24|좌석=12A|탑승=14:20|상태=탑승중]</div>
        <p class="cnui-field-note">세부 플랫폼 토글·로어북 본문 뷰어·수동 CSS 비교·비너스 호환 모드는 기본 설정 아래의 접이식 ‘고급 설정’ 또는 좌측 메뉴에서 확인할 수 있습니다.</p>
      </div>
      <footer class="cnui-wizard-foot"><span class="cnui-field-note" style="margin:0">이 버전에서는 다시 자동으로 뜨지 않습니다.</span><button class="cnui-btn primary" type="button" id="manual-confirm">${settingIcon('check')} 확인했습니다</button></footer>
    </div></div>`;
  }

  function reloadWarningModalMarkup(){
    return `<div class="cnui-reload-backdrop" id="cnui-reload-modal" hidden><div class="cnui-reload-modal" role="dialog" aria-modal="true" aria-labelledby="cnui-reload-title" tabindex="-1">
      <div class="cnui-reload-badge">⚠️ 필수 작업 · REFRESH REQUIRED</div>
      <h2 id="cnui-reload-title">새로고침(F5)이 필요합니다!</h2>
      <div class="cnui-reload-callout">이번 <strong>v${VERSION}</strong> 업데이트에는 대규모 디자인 CSS 변경이 포함되어 있습니다.
플러그인 보안 정책상 자동 새로고침이 차단될 수 있으므로, 아래 <strong>[지금 새로고침 시도]</strong> 버튼을 누르거나 <strong>키보드 F5 (브라우저 새로고침 / RisuAI·PocketRisu 재시작)</strong>를 반드시 1회 실행해 주세요.
새로고침 전에는 채팅창 UI가 이전 디자인으로 보이거나 깨질 수 있습니다.</div>
      <p class="cnui-reload-reason" id="reload-modal-reason">디자인 CSS 및 로어북 설치가 완료되었습니다. 지금 새로고침(F5)하여 변경 사항을 반영하세요.</p>
      <div class="cnui-reload-actions">
        <button type="button" class="cnui-btn warn" id="reload-modal-now">${settingIcon('refresh')} 지금 새로고침 시도</button>
        <button type="button" class="cnui-btn primary" id="reload-modal-ok">${settingIcon('check')} 확인 (직접 F5 누를게요)</button>
      </div>
    </div></div>`;
  }

  function cloneConfig(src){return JSON.parse(JSON.stringify(src));}
  function countDraftDiff(base,next){
    if(!base||!next)return {count:0,cssNeedsUpdate:false,loreNeedsSync:false};
    let count=0;
    const scalars=['enabled','legacy','avoidLegacyModule','svgBadges','socialAvatars','atmosphere','ultraLight','autoRuntimeCss','fullCssCompat','mode','messengerTimeMode','deviceViewMode','venusBlessing','loreChoiceMode'];
    for(const k of scalars)if(base[k]!==next[k])count++;
    for(const id of PLATFORM_IDS){
      if(!!base.platformSelections?.[id]!==!!next.platformSelections?.[id])count++;
      if(!!base.loreChoices?.[id]!==!!next.loreChoices?.[id])count++;
      if(!equal(base.customNames?.[id]||null,next.customNames?.[id]||null))count++;
    }
    if(!!base.loreChoices?.dcFamily!==!!next.loreChoices?.dcFamily)count++;
    for(const page of Object.keys(PLATFORM_PAGES))if(!!base.realNames?.[page]!==!!next.realNames?.[page])count++;
    if(!equal(base.venusVfx,next.venusVfx))count++;
    if(!equal(base.allowedBots,next.allowedBots))count++;
    const naiChanged=!equal(base.nai||null,next.nai||null);
    if(naiChanged)count++;
    const cssNeedsUpdate=base.enabled!==next.enabled||base.autoRuntimeCss!==next.autoRuntimeCss||base.venusBlessing!==next.venusBlessing||!!base.fullCssCompat!==!!next.fullCssCompat||!!base.nai?.enabled!==!!next.nai?.enabled||(!next.fullCssCompat&&!equal(base.platformSelections,next.platformSelections));
    const loreNeedsSync=!equal(base.platformSelections,next.platformSelections)||!equal(base.loreChoices,next.loreChoices)||base.loreChoiceMode!==next.loreChoiceMode||base.atmosphere!==next.atmosphere||!equal(base.realNames,next.realNames)||!equal(base.customNames,next.customNames)||!!base.nai?.enabled!==!!next.nai?.enabled||(base.nai?.promptMode||'aux_convert')!==(next.nai?.promptMode||'aux_convert');
    return {count,cssNeedsUpdate,loreNeedsSync};
  }

  function cnuiCopyTextSync(text, existingEl){
    if(typeof document==='undefined'||typeof document.execCommand!=='function')return false;
    try{
      if(existingEl&&typeof existingEl.select==='function'){
        if(existingEl.focus)existingEl.focus();
        existingEl.select();
        if(typeof existingEl.setSelectionRange==='function')existingEl.setSelectionRange(0,String(existingEl.value||'').length);
        if(document.execCommand('copy'))return true;
      }
      if(document.body&&typeof document.createElement==='function'){
        const ta=document.createElement('textarea');
        ta.value=String(text);
        ta.setAttribute('readonly','');
        ta.style.position='fixed';ta.style.top='-9999px';ta.style.left='-9999px';
        document.body.appendChild(ta);
        if(ta.focus)ta.focus();
        if(ta.select)ta.select();
        const ok=Boolean(document.execCommand('copy'));
        if(ta.parentNode)ta.parentNode.removeChild(ta);
        return ok;
      }
    }catch{}
    return false;
  }
  async function cnuiCopyTextReliable(text, existingEl=null){
    const str=String(text??'');
    if(cnuiCopyTextSync(str,existingEl))return true;
    try{
      if(typeof navigator!=='undefined'&&navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
        await navigator.clipboard.writeText(str);
        return true;
      }
    }catch{}
    return false;
  }
  async function cnuiOpenExternalWithFallback(url,{selectEl=null,label='페이지'}={}){
    const target=String(url||'').trim();
    if(!target)return {opened:false,copied:false,message:'열 수 있는 주소가 없습니다.'};
    let opened=false;
    if(API&&typeof API.openURL==='function'){
      try{const res=await API.openURL(target);if(res!==false)opened=true;}catch{opened=false;}
    }
    if(!opened&&typeof window!=='undefined'&&typeof window.open==='function'){
      try{const win=window.open(target,'_blank','noopener,noreferrer');if(win&&!win.closed)opened=true;}catch{opened=false;}
    }
    if(opened)return {opened:true,copied:false,message:`${label}을(를) 새 창에서 열었습니다. 창이 보이지 않으면 아래 [주소 복사] 버튼을 이용해 주세요.`};
    const copied=await cnuiCopyTextReliable(target,selectEl);
    if(copied)return {opened:false,copied:true,message:`RisuAI 보안 정책상 새 창 열기가 차단되어 ${label} 주소를 클립보드에 자동 복사했습니다! 브라우저 새 탭에 붙여넣어(Ctrl+V) 열어 주세요.`};
    return {opened:false,copied:false,message:`새 창 열기와 자동 복사가 제한된 환경입니다. 아래 주소 칸을 길게 눌러 직접 복사해 주세요.`};
  }

  let settingsMounted=false;
  let settingsApi=null;

  async function showSettings(options={}){
    if(cachedOnboardingState===undefined){
      try{cachedOnboardingState=await API.pluginStorage.getItem(ONBOARDING_KEY);}catch{cachedOnboardingState=null;}
    }
    if(cachedManualSeen===undefined){
      try{cachedManualSeen=String(await API.pluginStorage.getItem(CNUI_MANUAL_KEY)||'');}catch{cachedManualSeen='';}
    }
    const isFirstRun=!cachedOnboardingState;
    const manualSeen=cachedManualSeen;
    if(settingsMounted && settingsApi && document.getElementById('cnui-settings-root')){
      settingsApi.reopen(options,{isFirstRun,manualSeen});
      await API.showContainer('fullscreen');
      settingsApi.scanQuickStatus();
      return;
    }

    syncGroupSelections();
    const syncLore=buildSyncLoreCaps();
    const loreCaps=syncLore.caps;
    const loreContentById=syncLore.contentById;
    let draft=cloneConfig(config);
    const withDraft=fn=>{const saved=config;config=draft;try{return fn();}finally{config=saved;}};
    const tabs=[['general','간편 설정','home'],['nai','🎨 NovelAI 삽화','paint'],['video','영상·스트리밍','video'],['social','소셜·커뮤니티','community'],['dm','DM·메시지','messages'],['mobile','모바일·일상','ui-phone'],['commerce','쇼핑·메일·웹','ui-commerce'],['portal','포털·업무·웹','ui-portal'],['adult','성인·음란물','lock'],['misc','기타 (비너스)','sliders']];
    const groupTabs=tabs.map(([id,name,icon],index)=>`<button class="cnui-tab" id="cnui-tab-${id}" data-tab="${id}" role="tab" aria-selected="${index===0}" aria-controls="cnui-panel-${id}" ${index?'tabindex="-1"':''}>${settingIcon(icon)} <span>${name}</span>${id==='nai'?'<small id="nai-tab-badge">OFF</small>':id!=='general'&&id!=='misc'?`<small class="cnui-tab-count" data-tab-count="${id}"></small>`:index===0?'<small>EASY</small>':''}</button>`).join('');

    const catOn=g=>Object.values(draft.groups[g]||{}).some(Boolean);
    document.body.innerHTML=`<!-- ${PLUGIN_COMMENT_TAG} | CNUI-SETTINGS-HTML-BEGIN | v${VERSION} -->`+uiStyle()+`<div id="cnui-settings-root">
      <header class="cnui-topbar">
        <div class="cnui-brand"><span class="cnui-brandmark"><img class="cnui-brand-logo" src="${BRAND_LOGO_URI}" width="40" height="40" alt="${BRAND_NAME}"></span><div><div class="cnui-brandname">창냄(ChangNaem) <span class="cnui-brand-pill">by ${BRAND_NAME}</span></div><div class="cnui-brandline">IMMERSIVE INTERFACE RENDERER · RISUAI & POCKETRISU</div></div></div>
        <div class="cnui-header-actions"><span class="cnui-version">v${VERSION}</span><button type="button" class="cnui-btn warn" id="cnui-reload-top">${settingIcon('refresh')} 새로고침(F5)</button><button type="button" class="cnui-btn quiet" id="open-manual-btn">${settingIcon('book')} ? 설명서</button><button type="button" class="cnui-btn quiet" data-open-wizard>간편 마법사</button><button type="button" class="cnui-btn quiet" id="close">닫기 ${settingIcon('close')}</button></div>
      </header>
      <div class="cnui-app-shell">
        <aside class="cnui-sidebar">
          <p class="cnui-sidebar-title">Workspace</p>
          <nav class="cnui-tablist" role="tablist" aria-label="설정 분류">${groupTabs}</nav>
          <div class="cnui-sidebar-status" aria-label="상시 작동 상태">
            <div class="cnui-sidebar-status-title">LIVE STATUS</div>
            <div class="cnui-status-grid">
              <div class="cnui-status-item" id="status-enabled"><div class="cnui-status-label">플러그인</div><div class="cnui-status-value"><span class="cnui-status-dot"></span><span id="status-enabled-text">확인 중</span></div></div>
              <div class="cnui-status-item" id="status-css"><div class="cnui-status-label">디자인 CSS</div><div class="cnui-status-value"><span class="cnui-status-dot"></span><span id="status-css-text">검사 중</span></div></div>
              <div class="cnui-status-item" id="status-lore"><div class="cnui-status-label">로어북</div><div class="cnui-status-value"><span class="cnui-status-dot"></span><span id="status-lore-text">확인 중</span></div></div>
            </div>
          </div>
          <div class="cnui-sidebar-foot"><strong>처음이신가요?</strong><p>3단계 간편 마법사로 CSS·로어북까지 한 번에 세팅하세요.</p><button type="button" data-open-wizard>간편 마법사 열기 →</button></div>
        </aside>
        <main class="cnui-workspace">
          <div class="cnui-pending-bar" id="cnui-pending-bar" role="status" aria-live="polite" hidden>
            <div class="cnui-pending-text" id="cnui-pending-text">변경 대기 0건 · [일괄 적용]을 누르면 설정·CSS·로어북이 한 번에 저장됩니다.</div>
            <div class="cnui-inline-actions">
              <button type="button" class="cnui-btn primary cnui-btn-sm" id="cnui-apply-changes">${settingIcon('check')} 일괄 적용</button>
              <button type="button" class="cnui-btn quiet cnui-btn-sm" id="cnui-discard-changes">변경 취소</button>
            </div>
          </div>
          <div class="cnui-reload-banner" id="cnui-reload-banner" role="alert" hidden>
            <div class="cnui-reload-banner-text">
              <strong>⚠️ 디자인 CSS 반영을 위해 새로고침(F5)이 필요합니다!</strong>
              <p>자동 새로고침이 차단되는 환경에서는 키보드 <b>F5</b>를 누르거나 RisuAI / PocketRisu 앱을 재시작해 주세요.</p>
            </div>
            <button type="button" class="cnui-btn warn" id="reload-banner-now">${settingIcon('refresh')} 지금 새로고침</button>
          </div>
          <section class="cnui-panel" id="cnui-panel-general" data-panel="general" role="tabpanel" aria-labelledby="cnui-tab-general">
            <div class="cnui-brand-hero">
              <img class="cnui-brand-hero-bg" src="${BRAND_HEADER_URI}" alt="" aria-hidden="true">
              <div class="cnui-brand-hero-scrim" aria-hidden="true"></div>
              <div class="cnui-brand-hero-body">
                <div class="cnui-brand-hero-kicker">${BRAND_NAME} STUDIO · v${VERSION}</div>
                <h2>창냄(ChangNaem) 디스플레이 렌더러</h2>
                <p>공식 RisuAI · PocketRisu 전용(비공식 포크 미지원) · Zero-Lag 2트랙 UI · 네이티브 자동 업데이트 지원</p>
              </div>
            </div>
            <div class="cnui-page-heading"><span class="cnui-kicker">SIMPLE MODE</span><h1>간편 설정</h1><p class="cnui-lead">복잡한 수동 설정 없이 한 곳에서 창냄을 켜고 CSS·로어북을 자동 설치합니다.</p></div>

            <section class="cnui-card" id="general-activation" data-state="${config.enabled?'good':'bad'}">
              <div class="cnui-card-heading"><div class="cnui-heading-left"><span class="cnui-section-icon">${settingIcon('sliders')}</span><div class="cnui-heading-text"><h2>기본 작동 및 성능</h2><p>플러그인 전원, 적용 범위, 초경량 렌더링 옵션</p></div></div><span class="cnui-chip">간편 모드</span></div>
              ${settingsToggle('enabled','플러그인 활성화','채팅창의 방송·커뮤니티·메신저 문법을 UI로 변환합니다.',config.enabled)}
              ${settingsToggle('ultraLight','초경량 모드 (Zero-Lag 극대화)','창이 수십 개 이상일 때 그림자·애니메이션 효과를 꺼서 반응 속도를 최대로 높입니다.',config.ultraLight)}
              ${settingsToggle('autoRuntimeCss','새로고침 없는 런타임 CSS 우선 적용','지원 환경에서 DB 수정·F5 없이 CSS를 즉시 주입합니다.',config.autoRuntimeCss)}
              ${settingsToggle('fullCssCompat','비활성 플랫폼 CSS도 함께 포함 (구 로그 호환)','끄면 활성화된 플랫폼의 CSS만 경량 조립해 모바일 파싱 속도를 높입니다. 꺼둔 플랫폼의 이전 채팅 로그도 깨지지 않게 보려면 켜세요.',config.fullCssCompat)}
              <div class="cnui-divider"></div>
              <div class="cnui-field-grid"><div class="cnui-field"><label for="mode">렌더러 적용 범위</label><select class="cnui-select" id="mode"><option value="auto" ${config.mode==='auto'?'selected':''}>자동 · 인식된 UI 표시</option><option value="all" ${config.mode==='all'?'selected':''}>모든 봇에 적용</option><option value="manual" ${config.mode==='manual'?'selected':''}>허용한 봇만</option></select></div><button class="cnui-btn quiet" type="button" id="allowbot">현재 봇 허용 / 해제</button></div>
              <div class="cnui-field" style="margin-top:10px"><label for="messengerTimeMode">메신저 헤더 시각 표시(YYMMDD HH:mm:ss)</label><select class="cnui-select" id="messengerTimeMode"><option value="auto24" ${config.messengerTimeMode==='auto24'?'selected':''}>자동 24시간 분기 (24h 이내 시각 · 과거 날짜)</option><option value="alwaysTime" ${config.messengerTimeMode==='alwaysTime'?'selected':''}>항상 시각(HH:mm)만 표시</option><option value="alwaysDate" ${config.messengerTimeMode==='alwaysDate'?'selected':''}>항상 날짜(YY.MM.DD) 표시</option></select></div>
              <div class="cnui-field" style="margin-top:10px"><label for="deviceViewMode">기본 화면 디자인 (모바일/PC 뷰)</label><select class="cnui-select" id="deviceViewMode"><option value="auto" ${config.deviceViewMode==='auto'?'selected':''}>스마트 자동 (권장)</option><option value="mobile" ${config.deviceViewMode==='mobile'?'selected':''}>모바일 앱 뷰 우선</option><option value="pc" ${config.deviceViewMode==='pc'?'selected':''}>PC 웹 뷰 우선</option></select></div>
              <p class="cnui-field-note" id="bot-summary">현재 봇: ${esc(currentBot?.name||'선택되지 않음')} · 허용 봇 ${config.allowedBots.length}개</p>
            </section>

            <section class="cnui-card">
              <div class="cnui-card-heading"><div class="cnui-heading-left"><span class="cnui-section-icon">${settingIcon('paint')}</span><div class="cnui-heading-text"><h2>원클릭 자동 설치 (CSS · 로어북)</h2><p>자동으로 디자인 CSS를 적용하고 내장 v${VERSION} 로어북을 설치/동기화합니다.</p></div></div></div>
              <div class="cnui-inline-actions">
                <button type="button" class="cnui-btn primary" id="quick-auto-css">${settingIcon('paint')} 디자인 CSS 자동 적용</button>
                <button type="button" class="cnui-btn primary" id="quick-auto-lore">${settingIcon('book')} 로어북 자동 설치 · 동기화</button>
                <button type="button" class="cnui-btn quiet" data-open-wizard>3단계 마법사</button>
              </div>
              <div id="scanstatus" class="cnui-status-box" aria-live="polite">CSS 상태 확인 중...</div>
              <div id="lorestatus" class="cnui-status-box" aria-live="polite">${esc(loreSyncState)}</div>
            </section>

            <section class="cnui-card">
              <div class="cnui-card-heading"><div class="cnui-heading-left"><span class="cnui-section-icon">${settingIcon('community')}</span><div class="cnui-heading-text"><h2>창 카테고리 간편 켜기/끄기</h2><p>세부 플랫폼은 좌측 탭에서 조절할 수 있습니다.</p></div></div></div>
              <div class="cnui-preset-grid">
                <label class="cnui-preset-card"><div><strong>📺 방송 · 인방</strong><small>치지직·SOOP·트위치·유튜브</small></div><input type="checkbox" data-quick-cat="streaming" ${catOn('streaming')?'checked':''}></label>
                <label class="cnui-preset-card"><div><strong>🗂️ 커뮤니티 · SNS · 팬덤</strong><small>디시·아카·국내8종·위버스·스레드·블로그</small></div><input type="checkbox" data-quick-cat="community_social" ${catOn('community')||catOn('social')?'checked':''}></label>
                <label class="cnui-preset-card"><div><strong>💬 메신저 · AI 대화</strong><small>카톡·라인·텔레그램·당근채팅·버블·AI</small></div><input type="checkbox" data-quick-cat="messenger" ${catOn('messenger')?'checked':''}></label>
                <label class="cnui-preset-card"><div><strong>📱 모바일 · 일상 · 패스</strong><small>잠금·은행·탑승권·티켓·신분증·음원·데이팅</small></div><input type="checkbox" data-quick-cat="mobile" ${catOn('mobile')||catOn('pass')||draft.platformSelections.music||draft.platformSelections.dating?'checked':''}></label>
                <label class="cnui-preset-card"><div><strong>🛒 쇼핑 · 메일 · 다크웹</strong><small>당근·쇼핑·메루카리·직방·메일·다크웹</small></div><input type="checkbox" data-quick-cat="commerce" ${catOn('commerce')||catOn('mail')||catOn('darkweb')?'checked':''}></label>
                <label class="cnui-preset-card"><div><strong>📚 포털 · 방송 · 업무 · OS</strong><small>위키·화상·시세·CCTV·의료·탐색기·전적·학사</small></div><input type="checkbox" data-quick-cat="portal" ${catOn('portal')||catOn('media')||catOn('work')||catOn('system')||catOn('broadcast')||draft.platformSelections.videocall||draft.platformSelections.market||draft.platformSelections.files||draft.platformSelections.esports||draft.platformSelections.campus?'checked':''}></label>
                <label class="cnui-preset-card"><div><strong>🔞 성인 플랫폼</strong><small>알플레이·페트리온 등</small></div><input type="checkbox" data-quick-cat="adult" ${config.platformSelections.pornhub||config.platformSelections.rplay||config.platformSelections.onlyfans||config.platformSelections.patreon?'checked':''}></label>
              </div>
            </section>

            <details class="cnui-adv-details" id="adv-lore-viewer">
              <summary>${settingIcon('book')} 고급 · 로어북 내용 확인 뷰어 & PocketRisu 진단</summary>
              <div class="cnui-adv-body">
                <p class="cnui-field-note" style="margin-top:0">PocketRisu·RisuAI에 설치된 창냄 로어북의 실제 본문·키워드·활성 상태(<code>@@dont_activate</code>)를 직접 조회합니다.</p>
                <div id="lore-diag-box" class="cnui-status-box">로어북 정보를 불러오는 중입니다...</div>
                <div class="cnui-lore-toolbar">
                  <input type="search" id="lore-viewer-search" class="cnui-lore-search" placeholder="항목명·키워드·본문 검색 (예: 치지직, SOOP, R-008, 카톡)">
                  <select id="lore-viewer-filter" class="cnui-select" style="width:auto;min-width:130px">
                    <option value="all">전체 보기</option>
                    <option value="S">기본 문법 (S)</option>
                    <option value="R">현실성 보강 (R)</option>
                    <option value="active">활성 항목만</option>
                    <option value="inactive">비활성 항목만</option>
                  </select>
                  <button type="button" class="cnui-btn quiet cnui-btn-sm" id="lore-viewer-refresh">${settingIcon('refresh')} 새로 조회</button>
                  <button type="button" class="cnui-btn quiet cnui-btn-sm" id="lore-download-risum">📦 .risum 파일 다운로드</button>
                </div>
                <div id="lore-viewer-list" class="cnui-lore-list"></div>
              </div>
            </details>

            <details class="cnui-adv-details" id="css-settings" data-state="bad">
              <summary>${settingIcon('paint')} 고급 · 디자인 CSS 수동 비교 · 삭제 · 백업 복원</summary>
              <div class="cnui-adv-body">
                <p class="cnui-css-urgent" id="css-removal-warning" hidden>플러그인 삭제 전, 반드시 삭제 버튼으로 CSS를 삭제 필요</p>
                <div class="cnui-css-choices" aria-label="CSS 작업 선택">
                  <button type="button" class="cnui-btn" data-css-choice="install" aria-pressed="true">설치 / 업데이트</button>
                  <button type="button" class="cnui-btn" data-css-choice="remove" aria-pressed="false">삭제 / 제거</button>
                  <button type="button" class="cnui-btn quiet" data-css-choice="remove-legacy" aria-pressed="false">기존 1.1 CSS 정리</button>
                  <button type="button" class="cnui-btn quiet" data-css-choice="restore" aria-pressed="false">직전 백업 복원</button>
                  <button type="button" class="cnui-btn quiet" data-css-choice="compare" aria-pressed="false">변경 없이 비교</button>
                </div>
                <p class="cnui-css-choice-note" id="css-choice-note">선택: 설치 / 업데이트</p>
                <div class="cnui-css-diff" id="css-diff" data-expanded="false">
                  <div class="cnui-css-diff-head"><strong>CSS 변경 전후 비교</strong><div class="cnui-inline-actions"><button class="cnui-btn quiet cnui-btn-sm" id="css-expand" type="button" aria-expanded="false">확대</button><button type="button" class="cnui-btn quiet cnui-btn-sm" data-css-scan>${settingIcon('refresh')} 다시 검사</button></div></div>
                  <div class="cnui-css-diff-columns">
                    <div class="cnui-css-diff-pane"><div class="cnui-css-pane-head" id="css-before-label">현재 테마 CSS</div><pre class="cnui-css-code" id="css-before" tabindex="0"></pre></div>
                    <div class="cnui-css-diff-pane"><div class="cnui-css-pane-head" id="css-after-label">적용할 테마 CSS</div><pre class="cnui-css-code" id="css-after" tabindex="0"></pre></div>
                  </div>
                </div>
                <div class="cnui-css-apply-row"><button type="button" class="cnui-btn primary" id="css-apply" disabled>${settingIcon('check')} 선택 작업 적용</button><span class="cnui-css-choice-note" id="css-plan-info">차이를 읽어 오는 중입니다.</span></div>
              </div>
            </details>

            <details class="cnui-adv-details">
              <summary>${settingIcon('window')} 고급 · 실행 환경 · 호환성 · 설정 초기화</summary>
              <div class="cnui-adv-body">
                <div id="cnui-host-adapter">
                  <div class="cnui-field-grid"><div class="cnui-field"><label for="cnui-host-choice">실행 환경 (RisuAI / PocketRisu)</label><select class="cnui-select" id="cnui-host-choice"><option value="auto" ${hostPreference==='auto'?'selected':''}>자동 인식 (권장)</option><option value="risuai" ${hostPreference==='risuai'?'selected':''}>RisuAI · 직접 선택</option><option value="pocketrisu" ${hostPreference==='pocketrisu'?'selected':''}>PocketRisu · 직접 선택</option></select></div><div class="cnui-status-box" id="cnui-host-status" style="margin:0">${esc(hostStateLabel())}</div></div>
                  <p class="cnui-field-note" id="cnui-host-explanation">${esc(hostDetection.reason)}</p>
                </div>
                <div class="cnui-divider"></div>
                ${settingsToggle('legacy','1.0 · 1.1 문법 호환','기존 방송/커뮤니티 문법도 변환합니다.',config.legacy)}
                ${settingsToggle('avoidLegacyModule','구형 모듈 중복 렌더링 방지','기존 렌더링 모듈과 겹치지 않게 보호합니다.',config.avoidLegacyModule)}
                ${settingsToggle('svgBadges','구독 배지 표시','방송 카드에 기본 구독 배지 아이콘을 표시합니다.',config.svgBadges)}
                ${settingsToggle('socialAvatars','SNS 프로필 원형 표시','소셜 화면에 기본 프로필 아이콘을 표시합니다.',config.socialAvatars)}
                ${settingsToggle('atmosphere','플랫폼별 현실성 보강(R)','지정한 플랫폼에 추가 분위기 로어북을 적용합니다.',config.atmosphere)}
                <div class="cnui-divider"></div>
                <button class="cnui-btn quiet" type="button" id="loresync">${settingIcon('refresh')} 내부 S/R 항목만 동기화</button>
                <button type="button" class="cnui-btn danger" id="resetsettings" style="margin-left:8px">설정 초기화</button>
              </div>
            </details>
          </section>

          <section class="cnui-panel" id="cnui-panel-nai" data-panel="nai" role="tabpanel" aria-labelledby="cnui-tab-nai" hidden>
            <div class="cnui-page-heading"><span class="cnui-kicker">NOVELAI V5 · ILLUSTRATION ENGINE</span><h1>🎨 NovelAI 삽화</h1><p class="cnui-lead">채팅 내 창냄 디스플레이 창(방송화면·숏폼·짤방·SNS·메신저·잠금화면)에 NovelAI V5/V4.5 삽화를 자동 생성합니다. 기능 OFF 시 네트워크·CSS·IPC 비용은 0입니다.</p></div>
            <div id="cnui-nai-mount"></div>
          </section>

          <section class="cnui-panel" id="cnui-panel-misc" data-panel="misc" role="tabpanel" aria-labelledby="cnui-tab-misc" hidden>
            <div class="cnui-page-heading"><span class="cnui-kicker">OTHER SETTINGS</span><h1>기타 (ARCHEIA 비너스 호환)</h1><p class="cnui-lead">특수 세계관 모듈과의 호환 기능을 설정합니다. 비너스 코드는 원형 그대로 보존됩니다.</p></div>
            <section class="cnui-card">
              <div class="cnui-card-heading"><div class="cnui-heading-left"><span class="cnui-section-icon">${settingIcon('sparkle')}</span><div class="cnui-heading-text"><h2>비너스의 가호</h2><p>ARCHEIA 전용 신성 중계 채팅 호환 모드</p></div></div></div>
              ${settingsToggle('venusBlessing','비너스의 가호','활성화하면 기존 창냄 플랫폼·로어북을 유지한 채 ARCHEIA 비너스 신성 중계 채팅과 CSS·VFX를 함께 사용합니다.',config.venusBlessing)}
              <div class="cnui-status-box" id="venus-mode-status" aria-live="polite"></div>
              <div class="cnui-vvfx-box">
                <div class="cnui-vvfx-head"><strong>특수 연출 루핑 주기 설정 (s / ms)</strong><label class="cnui-toggle"><span style="font-size:12px;color:#cfe4f5">연출 활성화</span><input type="checkbox" id="venus-vfx-enabled" ${config.venusVfx?.enabled!==false?'checked':''}><span class="cnui-switch"></span></label></div>
                <div class="cnui-vvfx-presets">
                  <button type="button" class="cnui-btn quiet cnui-btn-sm" data-vvfx-preset="6000">6초</button>
                  <button type="button" class="cnui-btn quiet cnui-btn-sm" data-vvfx-preset="15000">15초</button>
                  <button type="button" class="cnui-btn quiet cnui-btn-sm" data-vvfx-preset="default">기본값 (36~42초)</button>
                  <button type="button" class="cnui-btn quiet cnui-btn-sm" data-vvfx-preset="60000">60초</button>
                  <button type="button" class="cnui-btn quiet cnui-btn-sm" data-vvfx-preset="120000">120초</button>
                </div>
                <div class="cnui-vvfx-grid">
                  <div class="cnui-vvfx-field"><label for="vvfx-unit">단위</label><select id="vvfx-unit"><option value="s" ${config.venusVfx?.unit!=='ms'?'selected':''}>초 (s)</option><option value="ms" ${config.venusVfx?.unit==='ms'?'selected':''}>밀리초 (ms)</option></select></div>
                  <div class="cnui-vvfx-field"><label for="vvfx-venus">🌹 비너스</label><input type="number" id="vvfx-venus" min="0" step="any" value="${config.venusVfx?.unit==='ms'?(config.venusVfx?.venusMs??38000):Number(((config.venusVfx?.venusMs??38000)/1000).toFixed(2))}"></div>
                  <div class="cnui-vvfx-field"><label for="vvfx-crow">✦ 모리안</label><input type="number" id="vvfx-crow" min="0" step="any" value="${config.venusVfx?.unit==='ms'?(config.venusVfx?.crowMs??36000):Number(((config.venusVfx?.crowMs??36000)/1000).toFixed(2))}"></div>
                  <div class="cnui-vvfx-field"><label for="vvfx-abyss">👁️ 외신</label><input type="number" id="vvfx-abyss" min="0" step="any" value="${config.venusVfx?.unit==='ms'?(config.venusVfx?.abyssMs??42000):Number(((config.venusVfx?.abyssMs??42000)/1000).toFixed(2))}"></div>
                </div>
                <div class="cnui-inline-actions" style="margin-top:10px;justify-content:space-between">
                  <span class="cnui-field-note" style="margin:0">최소 2초 ~ 최대 600초, 0 입력 시 개별 비활성화</span>
                  <button type="button" class="cnui-btn primary cnui-btn-sm" id="vvfx-apply">주기 저장 · 미리보기</button>
                </div>
              </div>
              <div style="margin-top:12px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px"><strong style="font-size:13px;color:#f6dca0" id="vvfx-preview-label">신좌 관전 실시간 미리보기</strong><button type="button" class="cnui-btn cnui-btn-sm" id="vvfx-next-pin">📌 고정 공지 전환</button></div><div id="venus-live-preview"></div></div>
            </section>
          </section>
          ${['video','social','dm','mobile','commerce','portal','adult'].map(tab=>settingsTabPage(tab,PAGE_NAMES[tab],'활성화된 플랫폼만 출력하고, 기본 문법(S)은 유지하며, 추가 로어북은 해당 분위기 보강(R) 항목만 켜고 끕니다.',loreCaps)).join('')}
          <div class="cnui-toast" id="cnui-toast" role="status" aria-live="polite" hidden></div>
          <section class="cnui-brand-footer" id="cnui-brand-footer" aria-label="MiroseV 브랜드 및 저장소 정보">
            <div class="cnui-brand-footer-head">
              <img class="cnui-brand-avatar" src="${BRAND_AVATAR_URI}" width="48" height="48" alt="${BRAND_NAME}">
              <div class="cnui-brand-footer-meta">
                <div class="cnui-brand-footer-title">창냄(ChangNaem) v${VERSION} <span class="cnui-brand-pill">by ${BRAND_NAME}</span></div>
                <p class="cnui-brand-footer-sub">${esc(BRAND_FULL_NAME)} · 공식 RisuAI &amp; PocketRisu 전용 · 네이티브 자동 업데이트 지원</p>
              </div>
            </div>
            <div class="cnui-url-list">
              <div class="cnui-url-block">
                <span class="cnui-url-label">프로젝트 GitHub 저장소 (자동 업데이트 · 소스 · 안내)</span>
                <div class="cnui-url-row">
                  <input type="text" readonly class="cnui-url-input" id="cnui-repo-url-input" value="${esc(BRAND_REPO_URL)}" aria-label="GitHub 저장소 주소">
                  <button type="button" class="cnui-btn primary cnui-btn-sm" id="cnui-open-repo-url">열기 ↗</button>
                  <button type="button" class="cnui-btn quiet cnui-btn-sm" id="cnui-copy-repo-url">주소 복사</button>
                </div>
              </div>
              <div class="cnui-url-block">
                <span class="cnui-url-label">${BRAND_NAME} 제작자 GitHub 프로필</span>
                <div class="cnui-url-row">
                  <input type="text" readonly class="cnui-url-input" id="cnui-profile-url-input" value="${esc(BRAND_PROFILE_URL)}" aria-label="MiroseV 프로필 주소">
                  <button type="button" class="cnui-btn quiet cnui-btn-sm" id="cnui-open-profile-url">열기 ↗</button>
                  <button type="button" class="cnui-btn quiet cnui-btn-sm" id="cnui-copy-profile-url">주소 복사</button>
                </div>
              </div>
            </div>
          </section>
          <div class="cnui-bottom-status" id="message" aria-live="polite">${settingIcon('info')} <span id="message-text">옵션 선택 시 화면만 즉시 반영됩니다(Zero-Lag). [일괄 적용] 또는 [닫기]를 누르면 설정·CSS·로어북이 한 번에 저장됩니다.</span></div>
        </main>
      </div>
      ${settingsWizardMarkup()}
      ${versionManualMarkup()}
      ${reloadWarningModalMarkup()}
    </div><!-- CNUI-SETTINGS-HTML-END v${VERSION} | ${PLUGIN_COMMENT_TAG} -->`;

    const $=id=>document.getElementById(id);
    const root=$('cnui-settings-root');
    let toastTimer=null;
    const msg=t=>{const p=$('message-text');if(p)p.textContent=t;const toast=$('cnui-toast');if(toast){toast.textContent=t;toast.hidden=false;if(toastTimer)clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true;},3400);}};
    if($('cnui-open-repo-url'))$('cnui-open-repo-url').onclick=async()=>{const r=await cnuiOpenExternalWithFallback(BRAND_REPO_URL,{selectEl:$('cnui-repo-url-input'),label:'창냄 GitHub 저장소'});msg(r.message);};
    if($('cnui-copy-repo-url'))$('cnui-copy-repo-url').onclick=async()=>{const ok=await cnuiCopyTextReliable(BRAND_REPO_URL,$('cnui-repo-url-input'));msg(ok?'창냄 GitHub 저장소 주소를 복사했습니다.':'자동 복사가 제한되어 있습니다. 주소 칸을 길게 눌러 직접 복사해 주세요.');};
    if($('cnui-open-profile-url'))$('cnui-open-profile-url').onclick=async()=>{const r=await cnuiOpenExternalWithFallback(BRAND_PROFILE_URL,{selectEl:$('cnui-profile-url-input'),label:'MiroseV GitHub 프로필'});msg(r.message);};
    if($('cnui-copy-profile-url'))$('cnui-copy-profile-url').onclick=async()=>{const ok=await cnuiCopyTextReliable(BRAND_PROFILE_URL,$('cnui-profile-url-input'));msg(ok?'MiroseV 프로필 주소를 복사했습니다.':'자동 복사가 제한되어 있습니다. 주소 칸을 길게 눌러 직접 복사해 주세요.');};
    let cssState='unknown',cssChoice='install',cssPlan=null,cssRefreshing=false,lastCssSnapshot=null;
    let wizardStep=0,wizardDraft=null;
    let venusTabReady=false,naiTabReady=false,loreTokensEnriched=false,committingDraft=false;
    let naiAuthDraft=null,naiAuthDirty=false,naiSelectedBotId='',naiEditingStyleId='';
    const wizardSteps=[...root.querySelectorAll('[data-wizard-step]')];

    function refreshPendingBar(){
      const diff=countDraftDiff(config,draft);
      const totalCount=diff.count+(naiAuthDirty?1:0);
      const bar=$('cnui-pending-bar'),txt=$('cnui-pending-text');
      if(bar)bar.hidden=totalCount===0;
      if(txt&&totalCount>0){
        const tags=[];
        if(naiAuthDirty)tags.push('API 키');
        if(diff.cssNeedsUpdate)tags.push('CSS');
        if(diff.loreNeedsSync||naiAuthDirty)tags.push('로어북');
        const extra=tags.length?` (${tags.join('·')} 동기화 포함)`:'';
        txt.textContent=`변경 대기 ${totalCount}건${extra} · [일괄 적용]을 누르면 한 번에 저장됩니다.`;
      }
      return {...diff,count:totalCount};
    }

    function updateStatus(){
      withDraft(()=>{
        const put=(name,value,state)=>{const outer=$('status-'+name),el=$('status-'+name+'-text');if(outer)outer.dataset.state=state;if(el)el.textContent=value;};
        put('enabled',config.enabled?(config.ultraLight?'초경량 ON':'작동 중'):'꺼짐',config.enabled?'good':'warn');
        const naiBadge=$('nai-tab-badge');
        if(naiBadge)naiBadge.textContent=config.nai?.enabled?'ON':'OFF';
        const venusModeStatus=$('venus-mode-status');if(venusModeStatus)venusModeStatus.textContent=config.venusBlessing?'비너스의 가호 활성 · 기존 플랫폼 및 로어북과 함께 작동합니다.':'비활성 · 비너스 CSS를 제외하고 기존 플랫폼 설정만 사용합니다.';
        const activationCard=$('general-activation');if(activationCard)activationCard.dataset.state=config.enabled?'good':'bad';
        put('css',runtimeCssStatus==='active'?'런타임 즉시':cssState==='good'?'최신 적용':cssState==='stale'?'업데이트 필요':cssState==='bad'?'점검 필요':cssState==='warn'?'미설치':'확인 불가',runtimeCssStatus==='active'?'good':cssState);
        put('lore',/실패|오류|중복/.test(loreSyncState)?'확인 필요':/미설치|않았습니다/.test(loreSyncState)?'미설치':/설치 완료|동기화|최신|업그레이드/.test(loreSyncState)?'연결됨':'대기 중',/실패|오류|중복/.test(loreSyncState)?'bad':/설치 완료|동기화|최신|업그레이드/.test(loreSyncState)?'good':'warn');
        for(const [group,meta] of Object.entries(GROUPS)){
          const count=Object.keys(meta.values).filter(k=>enabled(group,k)).length;
          const el=$('count-'+group);if(el)el.textContent=`${count} / ${Object.keys(meta.values).length} 선택`;
        }
      });
    }

    function ensureVenusTabReady(){
      if(venusTabReady)return;
      venusTabReady=true;
      if(!document.getElementById('cnui-venus-preview-style')){
        const st=document.createElement('style');
        st.id='cnui-venus-preview-style';
        st.textContent=VENUS_CHAT_CSS;
        (document.head||document.body).appendChild(st);
      }
      rerenderVvfxPreview();
    }

    // Track A: NovelAI tab lazy mount & interactive draft UI (5 sections)
    async function ensureNaiTabReady(forceReloadAuth=false){
      if(!naiAuthDraft||forceReloadAuth){
        try{
          const rawAuth=typeof naiLoadAuth==='function'?await naiLoadAuth():{keys:[],auxKeys:{}};
          naiAuthDraft=JSON.parse(JSON.stringify(rawAuth||{keys:[],auxKeys:{}}));
        }catch{naiAuthDraft={keys:[],auxKeys:{}};}
      }
      naiTabReady=true;
      renderNaiTab();
    }

    function naiStyleSelectOptions(selectedVal,allowEmpty=false,emptyLabel='(상위 설정 상속)'){
      const builtins=Array.isArray(NAI_BUILTIN_STYLES)?NAI_BUILTIN_STYLES:[];
      const customs=Array.isArray(draft.nai?.customStyles)?draft.nai.customStyles:[];
      const groups=Array.isArray(draft.nai?.styleGroups)?draft.nai.styleGroups:[];
      const opts=[];
      if(allowEmpty)opts.push(`<option value="" ${!selectedVal?'selected':''}>${esc(emptyLabel)}</option>`);
      if(groups.length){
        opts.push(`<optgroup label="🎲 랜덤 그림체 그룹">${groups.map(g=>`<option value="group:${esc(g.id)}" ${selectedVal==='group:'+g.id?'selected':''}>🎲 ${esc(g.name)} (${(g.styleIds||[]).length}종)</option>`).join('')}</optgroup>`);
      }
      opts.push(`<optgroup label="내장 그림체 (15종)">${builtins.map(s=>`<option value="${esc(s.id)}" ${selectedVal===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</optgroup>`);
      if(customs.length){
        opts.push(`<optgroup label="사용자 그림체">${customs.map(s=>`<option value="${esc(s.id)}" ${selectedVal===s.id?'selected':''}>★ ${esc(s.name)}</option>`).join('')}</optgroup>`);
      }
      return opts.join('');
    }

    function renderNaiTab(){
      const mount=$('cnui-nai-mount');
      if(!mount)return;
      const n=draft.nai||(draft.nai=defaults().nai);
      const auth=naiAuthDraft||{keys:[],auxKeys:{}};
      const keys=Array.isArray(auth.keys)?auth.keys:[];
      const auxMeta=(typeof NAI_LLM_PROVIDERS!=='undefined'&&NAI_LLM_PROVIDERS[n.auxProvider])||null;
      const allStyles=[...(Array.isArray(NAI_BUILTIN_STYLES)?NAI_BUILTIN_STYLES:[]),...(Array.isArray(n.customStyles)?n.customStyles:[])];
      const editingStyle=allStyles.find(s=>s.id===naiEditingStyleId)||null;
      const botIds=Object.keys(n.botProfiles||{});
      if(!naiSelectedBotId&&botIds.length)naiSelectedBotId=botIds[0];
      const curBotProf=naiSelectedBotId&&n.botProfiles?.[naiSelectedBotId]?n.botProfiles[naiSelectedBotId]:null;
      const curSpec=typeof getNaiModelSpec==='function'?getNaiModelSpec(n.model):{supportsCr:true,crStrengthMax:5,crFidelity:false,crOutfit:true};

      mount.innerHTML=`
        <section class="cnui-card">
          <div class="cnui-card-heading"><div class="cnui-heading-left"><span class="cnui-section-icon">${settingIcon('paint')}</span><div class="cnui-heading-text"><h2>1. 기본 설정 & 다중 API 키 관리</h2><p>NovelAI 삽화 엔진 전원, 프롬프트 모드, 보조 AI, 모델·해상도·저장 포맷 및 다중 API 키 로테이션</p></div></div><span class="cnui-chip">${n.enabled?'ON':'OFF'}</span></div>
          ${settingsToggle('nai-enabled','NovelAI 삽화 생성 활성화','켜고 유효한 API 키를 등록하면 채팅 내 [🖼...] 슬롯을 자동으로 렌더링합니다. 끄면 비용·IPC·CSS 0.',n.enabled)}
          <div class="cnui-nai-grid2" style="margin-top:12px">
            <div class="cnui-field"><label for="nai-prompt-mode">프롬프트 생성 모드</label><select class="cnui-select" id="nai-prompt-mode">
              <option value="aux_convert" ${n.promptMode==='aux_convert'?'selected':''}>보조 모델 변환 (권장 · 태그 자동 번역)</option>
              <option value="aux_auto" ${n.promptMode==='aux_auto'?'selected':''}>보조 모델 자율 (응답 분석 후 자동 삽입)</option>
              <option value="main_direct" ${n.promptMode==='main_direct'?'selected':''}>메인 모델 직접 (보조 LLM 호출 0)</option>
            </select></div>
            <div class="cnui-field"><label for="nai-model">NovelAI 모델</label><select class="cnui-select" id="nai-model">
              ${Object.values(typeof NAI_MODEL_SPECS!=='undefined'?NAI_MODEL_SPECS:{}).map(m=>`<option value="${esc(m.key)}" ${n.model===m.key?'selected':''}>${esc(m.label)} (${esc(m.key)})</option>`).join('')}
            </select></div>
            <div class="cnui-field"><label for="nai-res-tier">해상도 티어</label><select class="cnui-select" id="nai-res-tier">
              <option value="opus_free" ${n.resolutionTier==='opus_free'?'selected':''}>Opus 무료 표준 (~1MP, 기본)</option>
              <option value="small" ${n.resolutionTier==='small'?'selected':''}>소형 (빠름 · 저용량)</option>
              <option value="large" ${n.resolutionTier==='large'?'selected':''}>대형 (고해상도 · Anlas 소모)</option>
            </select></div>
            <div class="cnui-field"><label for="nai-max-turn">턴당 최대 자동 생성 수 (0=무제한)</label><input type="number" class="cnui-nai-input" id="nai-max-turn" min="0" max="20" value="${Number(n.maxPerTurn??4)}"></div>
            <div class="cnui-field"><label for="nai-format">저장 포맷</label><select class="cnui-select" id="nai-format">
              <option value="webp" ${n.storageFormat==='webp'?'selected':''}>WebP (권장 · 용량 75% 절감)</option>
              <option value="png" ${n.storageFormat==='png'?'selected':''}>PNG 원본 (무손실)</option>
            </select></div>
            <div class="cnui-field"><label for="nai-webp-q">WebP 품질 (${Math.round((n.webpQuality??0.88)*100)}%)</label><input type="range" id="nai-webp-q" min="0.5" max="1" step="0.02" value="${n.webpQuality??0.88}" style="width:100%"></div>
            <div class="cnui-field"><label for="nai-backend">이미지 저장 백엔드</label><select class="cnui-select" id="nai-backend">
              <option value="hybrid" ${n.storageBackend!=='local'?'selected':''}>영구 보관 모듈/Inlay + 로컬 IndexedDB 폴백 (권장)</option>
              <option value="local" ${n.storageBackend==='local'?'selected':''}>로컬 IndexedDB 전용 (기기 내 저장)</option>
            </select></div>
            <div class="cnui-field"><label for="nai-aux-provider">보조 모델 제공자 (7종)</label><select class="cnui-select" id="nai-aux-provider">
              ${Object.values(typeof NAI_LLM_PROVIDERS!=='undefined'?NAI_LLM_PROVIDERS:{}).map(p=>`<option value="${esc(p.id)}" ${n.auxProvider===p.id?'selected':''}>${esc(p.label)}</option>`).join('')}
            </select></div>
          </div>
          ${auxMeta&&auxMeta.isExternal?`<div class="cnui-nai-item" style="margin-top:10px">
            <div class="cnui-nai-grid2">
              <div class="cnui-field"><label for="nai-aux-model">보조 모델 이름</label><input type="text" class="cnui-nai-input" id="nai-aux-model" value="${esc(n.auxModel||'')}" placeholder="${esc(auxMeta.placeholderModel||auxMeta.defaultModel||'')}"></div>
              <div class="cnui-field"><label for="nai-aux-key">${esc(auxMeta.keyLabel||'API 키')} ${auth.auxKeys?.[n.auxProvider]?`(저장됨: ${esc(naiMaskToken(auth.auxKeys[n.auxProvider]))})`:'(미등록)'}</label><input type="password" class="cnui-nai-input" id="nai-aux-key" placeholder="새 키 입력 시 덮어쓰기 (비워두면 유지)" autocomplete="off"></div>
              ${auxMeta.editableEndpoint?`<div class="cnui-field"><label for="nai-aux-endpoint">호출 엔드포인트 URL</label><input type="text" class="cnui-nai-input" id="nai-aux-endpoint" value="${esc(n.auxEndpoint||'')}" placeholder="https://.../v1/chat/completions"></div>`:''}
              ${n.auxProvider==='vertex'?`<div class="cnui-field"><label for="nai-aux-project">Vertex 프로젝트 ID</label><input type="text" class="cnui-nai-input" id="nai-aux-project" value="${esc(n.auxProject||'')}" placeholder="my-gcp-project"></div><div class="cnui-field"><label for="nai-aux-location">Vertex 리전</label><input type="text" class="cnui-nai-input" id="nai-aux-location" value="${esc(n.auxLocation||'us-central1')}" placeholder="us-central1"></div>`:''}
            </div>
          </div>`:''}
          <div class="cnui-divider"></div>
          <strong style="display:block;font-size:13.5px;margin-bottom:8px">다중 NovelAI API 키 (429/401/402 시 자동 라운드로빈 전환 · 설정 외부 격리 저장)</strong>
          <div id="nai-key-list">${keys.length?keys.map((k,idx)=>`<div class="cnui-nai-item">
            <div class="cnui-nai-item-head">
              <div><strong>${esc(k.label||('NAI 키 #'+(idx+1)))}</strong> <span class="cnui-chip">${esc(naiMaskToken(k.token)||'토큰 없음')}</span> ${k.lastError?`<span class="cnui-chip" style="border-color:#a06a70;color:#ffb4ba">${esc(k.lastError.slice(0,48))}</span>`:''}</div>
              <div class="cnui-inline-actions">
                <label style="font-size:12px;display:inline-flex;align-items:center;gap:5px"><input type="checkbox" data-nai-key-toggle="${esc(k.id)}" ${k.enabled!==false?'checked':''}> 사용</label>
                <button type="button" class="cnui-btn quiet cnui-btn-sm" data-nai-key-test="${esc(k.id)}">연결·Anlas 확인</button>
                <button type="button" class="cnui-btn danger cnui-btn-sm" data-nai-key-del="${esc(k.id)}">삭제</button>
              </div>
            </div>
          </div>`).join(''):'<p class="cnui-field-note">등록된 NovelAI API 키가 없습니다. 아래에서 Persistent API Token(pst-...)을 추가하세요.</p>'}</div>
          <div class="cnui-nai-grid3" style="margin-top:8px;align-items:end">
            <div class="cnui-field"><label for="nai-new-key-label">키 라벨</label><input type="text" class="cnui-nai-input" id="nai-new-key-label" placeholder="예: 메인 Opus 계정"></div>
            <div class="cnui-field"><label for="nai-new-key-token">NovelAI Persistent Token</label><input type="password" class="cnui-nai-input" id="nai-new-key-token" placeholder="pst-..." autocomplete="off"></div>
            <button type="button" class="cnui-btn primary" id="nai-add-key-btn">+ API 키 추가</button>
          </div>
          <div id="nai-key-test-status" class="cnui-status-box" aria-live="polite"></div>
        </section>

        <section class="cnui-card">
          <div class="cnui-card-heading"><div class="cnui-heading-left"><span class="cnui-section-icon">${settingIcon('sparkle')}</span><div class="cnui-heading-text"><h2>2. 그림체 관리 & 플랫폼/그룹 매트릭스</h2><p>내장 15종 + 사용자 그림체 · NAIA .json 불러오기/내보내기 · 랜덤 그림체 그룹 · 플랫폼별 그림체 지정</p></div></div></div>
          <div class="cnui-inline-actions" style="margin-bottom:10px">
            <button type="button" class="cnui-btn primary cnui-btn-sm" id="nai-style-new">+ 새 그림체 추가</button>
            <label class="cnui-btn quiet cnui-btn-sm" style="cursor:pointer">📥 NAIA .json 불러오기<input type="file" id="nai-naia-import" accept=".json,application/json" hidden></label>
            <button type="button" class="cnui-btn quiet cnui-btn-sm" id="nai-style-export">📤 선택 그림체 JSON 내보내기</button>
          </div>
          <div class="cnui-field-grid" style="margin-bottom:10px">
            <div class="cnui-field"><label for="nai-style-picker">그림체 목록 (${allStyles.length}종)</label><select class="cnui-select" id="nai-style-picker">${allStyles.map(s=>`<option value="${esc(s.id)}" ${(naiEditingStyleId||allStyles[0]?.id)===s.id?'selected':''}>${s.builtin?'[내장] ':'[사용자] '}${esc(s.name)}</option>`).join('')}</select></div>
            <div class="cnui-inline-actions">
              <button type="button" class="cnui-btn quiet cnui-btn-sm" id="nai-style-dup">복제</button>
              <button type="button" class="cnui-btn danger cnui-btn-sm" id="nai-style-del" ${!editingStyle||editingStyle.builtin?'disabled':''}>삭제</button>
            </div>
          </div>
          ${editingStyle?`<div class="cnui-nai-item">
            <div class="cnui-field"><label for="nai-st-name">그림체 이름 ${editingStyle.builtin?'(내장 프리셋 · 복제 후 편집 가능)':''}</label><input type="text" class="cnui-nai-input" id="nai-st-name" value="${esc(editingStyle.name)}" ${editingStyle.builtin?'disabled':''}></div>
            <div class="cnui-field" style="margin-top:8px"><label for="nai-st-pos">긍정 화풍 태그 (Positive Style)</label><textarea class="cnui-nai-ta" id="nai-st-pos" ${editingStyle.builtin?'disabled':''}>${esc(editingStyle.positive||'')}</textarea></div>
            <div class="cnui-field" style="margin-top:8px"><label for="nai-st-neg">네거티브 태그 (Negative)</label><textarea class="cnui-nai-ta" id="nai-st-neg" ${editingStyle.builtin?'disabled':''}>${esc(editingStyle.negative||'')}</textarea></div>
            ${!editingStyle.builtin?'<div style="margin-top:8px;text-align:right"><button type="button" class="cnui-btn primary cnui-btn-sm" id="nai-st-save">그림체 수정 반영</button></div>':''}
          </div>`:''}

          <details class="cnui-adv-details" style="margin-top:12px">
            <summary>🎲 그림체 그룹 (랜덤 풀) 관리 (${(n.styleGroups||[]).length}개)</summary>
            <div class="cnui-adv-body">
              <div class="cnui-field" style="margin-bottom:10px"><label for="nai-random-scope">랜덤 적용 단위</label><select class="cnui-select" id="nai-random-scope">
                <option value="per_image" ${n.randomScope!=='per_window'?'selected':''}>매 이미지마다 랜덤 선택</option>
                <option value="per_window" ${n.randomScope==='per_window'?'selected':''}>동일 창 내 화풍 일관성 유지</option>
              </select></div>
              ${(n.styleGroups||[]).map(g=>`<div class="cnui-nai-item">
                <div class="cnui-nai-item-head"><strong>🎲 ${esc(g.name)}</strong><button type="button" class="cnui-btn danger cnui-btn-sm" data-nai-sg-del="${esc(g.id)}">그룹 삭제</button></div>
                <div style="display:flex;flex-wrap:wrap;gap:6px">${allStyles.map(s=>`<label class="cnui-chip" style="cursor:pointer"><input type="checkbox" data-nai-sg-id="${esc(g.id)}" data-nai-sg-style="${esc(s.id)}" ${(g.styleIds||[]).includes(s.id)?'checked':''}> ${esc(s.name)}</label>`).join('')}</div>
              </div>`).join('')}
              <div class="cnui-field-grid" style="margin-top:8px"><div class="cnui-field"><label for="nai-new-sg-name">새 랜덤 그룹 이름</label><input type="text" class="cnui-nai-input" id="nai-new-sg-name" placeholder="예: 실사·방송용 랜덤 풀"></div><button type="button" class="cnui-btn quiet" id="nai-add-sg-btn">+ 그룹 추가</button></div>
            </div>
          </details>

          <div class="cnui-divider"></div>
          <div class="cnui-field" style="margin-bottom:10px"><label for="nai-default-style">전역 기본 그림체</label><select class="cnui-select" id="nai-default-style">${naiStyleSelectOptions(n.defaultStyleId||'default',false)}</select></div>
          <details class="cnui-adv-details">
            <summary>🗂️ 16개 플랫폼 그룹 일괄 그림체 지정</summary>
            <div class="cnui-adv-body"><div class="cnui-nai-grid2">${Object.entries(GROUPS).map(([gk,gm])=>`<div class="cnui-field"><label>${esc(gm.title)}</label><select class="cnui-select" data-nai-group-style="${esc(gk)}">${naiStyleSelectOptions(n.groupStyleMap?.[gk]||'',true,'(전역 기본 그림체 사용)')}</select></div>`).join('')}</div></div>
          </details>
          <details class="cnui-adv-details">
            <summary>🎯 개별 플랫폼 덮어쓰기 지정</summary>
            <div class="cnui-adv-body"><div class="cnui-nai-grid2">${PLATFORM_IDS.filter(id=>PLATFORM_INDEX[id].route).map(id=>`<div class="cnui-field"><label>${esc(PLATFORM_INDEX[id].ko)} (${esc(id)})</label><select class="cnui-select" data-nai-plat-style="${esc(id)}">${naiStyleSelectOptions(n.platformStyleMap?.[id]||'',true,'(그룹/전역 상속)')}</select></div>`).join('')}</div></div>
          </details>
        </section>

        <section class="cnui-card">
          <div class="cnui-card-heading"><div class="cnui-heading-left"><span class="cnui-section-icon">${settingIcon('community')}</span><div class="cnui-heading-text"><h2>3. 봇 카드별 캐릭터 프롬프트 & V5 레퍼런스</h2><p>현재 봇의 인물별 고정 외형 태그 및 V5/V4.5 Character Reference 이미지를 관리합니다.</p></div></div></div>
          <div class="cnui-inline-actions" style="margin-bottom:10px">
            <button type="button" class="cnui-btn primary cnui-btn-sm" id="nai-load-cur-bot">현재 열린 봇 불러오기</button>
            <select class="cnui-select" id="nai-bot-select" style="width:auto;min-width:200px">${botIds.length?botIds.map(bid=>`<option value="${esc(bid)}" ${bid===naiSelectedBotId?'selected':''}>${esc(n.botProfiles[bid]?.botName||bid)}</option>`).join(''):'<option value="">저장된 봇 없음</option>'}</select>
            ${curBotProf?'<button type="button" class="cnui-btn quiet cnui-btn-sm" id="nai-add-char-btn">+ 인물 추가</button>':''}
          </div>
          <p class="cnui-field-note" style="margin-top:0">안내: Character Reference 사용 시 NovelAI 정책에 따라 이미지당 추가 Anlas가 소모될 수 있으며, VAR+(skip_cfg_above_sigma)는 자동 해제됩니다.</p>
          <div id="nai-bot-chars">${curBotProf?(curBotProf.characters||[]).map((ch,ci)=>`<div class="cnui-nai-item">
            <div class="cnui-nai-item-head">
              <strong>${ch.role==='main'?'[메인 봇]':ch.role==='persona'?'[페르소나]':'[추가 인물]'} ${esc(ch.name||'이름 없음')}</strong>
              <button type="button" class="cnui-btn danger cnui-btn-sm" data-nai-char-del="${ci}">인물 삭제</button>
            </div>
            <div class="cnui-nai-grid3">
              <div class="cnui-field"><label>역할</label><select class="cnui-select" data-nai-ch-f="role" data-nai-ch-i="${ci}"><option value="main" ${ch.role==='main'?'selected':''}>메인 봇</option><option value="extra" ${ch.role==='extra'?'selected':''}>추가 인물</option><option value="persona" ${ch.role==='persona'?'selected':''}>페르소나</option></select></div>
              <div class="cnui-field"><label>이름</label><input type="text" class="cnui-nai-input" data-nai-ch-f="name" data-nai-ch-i="${ci}" value="${esc(ch.name||'')}"></div>
              <div class="cnui-field"><label>포함 조건</label><select class="cnui-select" data-nai-ch-f="mode" data-nai-ch-i="${ci}"><option value="auto" ${ch.mode!=='always'?'selected':''}>언급 시 자동</option><option value="always" ${ch.mode==='always'?'selected':''}>항상 포함</option></select></div>
            </div>
            <div class="cnui-field" style="margin-top:6px"><label>별칭 (쉼표로 구분)</label><input type="text" class="cnui-nai-input" data-nai-ch-f="aliases" data-nai-ch-i="${ci}" value="${esc((ch.aliases||[]).join(', '))}" placeholder="예: 소연, 소연이, Soyeon"></div>
            <div class="cnui-nai-grid2" style="margin-top:6px">
              <div class="cnui-field"><label>고정 외형 프롬프트 (영문 태그)</label><textarea class="cnui-nai-ta" data-nai-ch-f="prompt" data-nai-ch-i="${ci}">${esc(ch.prompt||'')}</textarea></div>
              <div class="cnui-field"><label>인물 네거티브</label><textarea class="cnui-nai-ta" data-nai-ch-f="negative" data-nai-ch-i="${ci}">${esc(ch.negative||'')}</textarea></div>
            </div>
            <div style="margin-top:8px;padding-top:8px;border-top:1px solid #263d50">
              <div class="cnui-inline-actions" style="margin-bottom:6px">
                <strong style="font-size:12px">레퍼런스 이미지 (${(ch.references||[]).length}/4)</strong>
                <button type="button" class="cnui-btn quiet cnui-btn-sm" data-nai-ref-avatar="${ci}">봇 아바타 자동 가져오기</button>
                <label class="cnui-btn quiet cnui-btn-sm" style="cursor:pointer">📁 이미지 업로드<input type="file" accept="image/*" data-nai-ref-upload="${ci}" hidden></label>
              </div>
              ${(ch.references||[]).map((rf,ri)=>`<div class="cnui-nai-item" style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap">
                <img class="cnui-nai-ref-thumb" src="${esc(rf.dataUri)}" alt="">
                <div style="flex:1;min-width:200px">
                  <div class="cnui-nai-grid2">
                    <div class="cnui-field"><label>레퍼런스 유형</label><select class="cnui-select" data-nai-ref-f="type" data-nai-ch-i="${ci}" data-nai-ref-i="${ri}">
                      <option value="character&style" ${rf.type==='character&style'?'selected':''}>Character & Style</option>
                      <option value="character" ${rf.type==='character'?'selected':''}>Character</option>
                      <option value="style" ${rf.type==='style'?'selected':''}>Style</option>
                      ${curSpec.crOutfit?`<option value="outfit" ${rf.type==='outfit'?'selected':''}>Outfit (V5 전용)</option>`:''}
                    </select></div>
                    <div class="cnui-field"><label>Strength (${Number(rf.strength??1).toFixed(2)} / 최대 ${curSpec.crStrengthMax||5})</label><input type="range" min="0" max="${curSpec.crStrengthMax||5}" step="0.05" value="${Number(rf.strength??1)}" data-nai-ref-f="strength" data-nai-ch-i="${ci}" data-nai-ref-i="${ri}" style="width:100%"></div>
                  </div>
                  <div class="cnui-inline-actions" style="margin-top:6px;justify-content:space-between">
                    <label style="font-size:11.5px;display:inline-flex;align-items:center;gap:5px"><input type="checkbox" data-nai-ref-f="preferSameOutfit" data-nai-ch-i="${ci}" data-nai-ref-i="${ri}" ${rf.preferSameOutfit?'checked':''}> Prefer same outfit</label>
                    ${curSpec.crFidelity?`<label style="font-size:11.5px">Fidelity (${Number(rf.fidelity??0.6).toFixed(2)}) <input type="range" min="0" max="1" step="0.05" value="${Number(rf.fidelity??0.6)}" data-nai-ref-f="fidelity" data-nai-ch-i="${ci}" data-nai-ref-i="${ri}"></label>`:''}
                    <button type="button" class="cnui-btn danger cnui-btn-sm" data-nai-ref-del="${ci}:${ri}">제거</button>
                  </div>
                </div>
              </div>`).join('')}
            </div>
          </div>`).join(''):'<p class="cnui-field-note">[현재 열린 봇 불러오기]를 눌러 현재 봇 카드의 캐릭터 프로필을 생성하세요.</p>'}</div>
        </section>

        <section class="cnui-card">
          <div class="cnui-card-heading"><div class="cnui-heading-left"><span class="cnui-section-icon">${settingIcon('book')}</span><div class="cnui-heading-text"><h2>4. 생성 로그 & 갤러리 뷰어</h2><p>생성된 삽화 썸네일, 프롬프트, 시드, 용량을 확인하고 다운로드·재생성·정리합니다.</p></div></div></div>
          <div id="nai-vault-stats" class="cnui-status-box">통계 불러오는 중...</div>
          <div class="cnui-lore-toolbar">
            <input type="search" id="nai-log-search" class="cnui-lore-search" placeholder="프롬프트·플랫폼·시드 검색">
            <select id="nai-log-plat" class="cnui-select" style="width:auto;min-width:120px"><option value="">전체 플랫폼</option>${PLATFORM_IDS.map(id=>`<option value="${esc(id)}">${esc(PLATFORM_INDEX[id].ko)}</option>`).join('')}</select>
            <button type="button" class="cnui-btn quiet cnui-btn-sm" id="nai-log-refresh">새로고침</button>
            <button type="button" class="cnui-btn quiet cnui-btn-sm" id="nai-log-prune">오래된 로그 정리</button>
            <button type="button" class="cnui-btn quiet cnui-btn-sm" id="nai-log-export">로그 JSON 내보내기</button>
            <button type="button" class="cnui-btn danger cnui-btn-sm" id="nai-log-clear">전체 삭제</button>
          </div>
          <div id="nai-log-list" class="cnui-nai-log-grid"></div>
        </section>

        <section class="cnui-card">
          <div class="cnui-card-heading"><div class="cnui-heading-left"><span class="cnui-section-icon">${settingIcon('sliders')}</span><div class="cnui-heading-text"><h2>5. UI 제외 네거티브 가드 & 고급 파라미터</h2><p>창냄 CSS와 겹치는 UI/텍스트/워터마크 방지 및 전역 생성 파라미터</p></div></div></div>
          ${settingsToggle('nai-ui-excl','UI 제외 네거티브 자동 병합','이미지 안에 가짜 채팅창·HUD·워터마크·자막이 그려지지 않도록 방지합니다.',n.uiExclusionNegative!==false)}
          <div class="cnui-field" style="margin-top:8px"><label for="nai-ui-excl-custom">커스텀 UI 제외 네거티브 (비워두면 기본값 사용)</label><textarea class="cnui-nai-ta" id="nai-ui-excl-custom" placeholder="${esc(typeof NAI_UI_EXCLUSION_NEGATIVE==='string'?NAI_UI_EXCLUSION_NEGATIVE:'')}">${esc(n.uiExclusionCustom||'')}</textarea></div>
          <div class="cnui-nai-grid3" style="margin-top:10px">
            <div class="cnui-field"><label for="nai-p-steps">Steps (1~50)</label><input type="number" class="cnui-nai-input" id="nai-p-steps" min="1" max="50" value="${n.params?.steps??24}"></div>
            <div class="cnui-field"><label for="nai-p-cfg">CFG Scale (1~15)</label><input type="number" class="cnui-nai-input" id="nai-p-cfg" min="1" max="15" step="0.1" value="${n.params?.cfgScale??4.0}"></div>
            <div class="cnui-field"><label for="nai-p-rescale">CFG Rescale (0~1)</label><input type="number" class="cnui-nai-input" id="nai-p-rescale" min="0" max="1" step="0.05" value="${n.params?.cfgRescale??0.5}"></div>
            <div class="cnui-field"><label for="nai-p-sampler">Sampler</label><select class="cnui-select" id="nai-p-sampler">
              ${['k_euler_ancestral','k_euler','k_dpmpp_2s_ancestral','k_dpmpp_2m_sde','k_dpmpp_sde','ddim_v3'].map(v=>`<option value="${v}" ${(n.params?.sampler||'k_euler_ancestral')===v?'selected':''}>${v}</option>`).join('')}
            </select></div>
            <div class="cnui-field"><label for="nai-p-sched">Scheduler</label><select class="cnui-select" id="nai-p-sched">
              ${['karras','native','exponential','polyexponential'].map(v=>`<option value="${v}" ${(n.params?.scheduler||'karras')===v?'selected':''}>${v}</option>`).join('')}
            </select></div>
            <div class="cnui-field"><label for="nai-max-logs">최대 보관 로그 수</label><input type="number" class="cnui-nai-input" id="nai-max-logs" min="20" max="1000" value="${n.maxLogCount??200}"></div>
          </div>
          <div style="margin-top:8px">${settingsToggle('nai-p-varplus','VAR+ (Variety+ / skip_cfg_above_sigma)','V4.5/V4에서 구도 다양성을 높입니다. Character Reference 활성 시 자동 해제됩니다.',n.params?.varPlus!==false)}</div>
        </section>`;

      bindNaiTabEvents();
      renderNaiLogsView();
    }

    function bindNaiTabEvents(){
      const n=draft.nai;
      const touch=()=>{updateStatus();refreshPendingBar();};
      const bindVal=(id,fn)=>{const el=$(id);if(el)el.onchange=()=>{fn(el);touch();};};
      bindVal('nai-enabled',el=>{n.enabled=!!el.checked;renderNaiTab();});
      bindVal('nai-prompt-mode',el=>{n.promptMode=el.value;});
      bindVal('nai-model',el=>{n.model=el.value;renderNaiTab();});
      bindVal('nai-res-tier',el=>{n.resolutionTier=el.value;});
      bindVal('nai-max-turn',el=>{n.maxPerTurn=Math.min(20,Math.max(0,Math.round(Number(el.value)||0)));});
      bindVal('nai-format',el=>{n.storageFormat=el.value;});
      bindVal('nai-webp-q',el=>{n.webpQuality=Math.min(1,Math.max(0.5,Number(el.value)||0.88));renderNaiTab();});
      bindVal('nai-backend',el=>{n.storageBackend=el.value;});
      bindVal('nai-aux-provider',el=>{n.auxProvider=el.value;renderNaiTab();});
      bindVal('nai-aux-model',el=>{n.auxModel=el.value.trim();});
      bindVal('nai-aux-endpoint',el=>{n.auxEndpoint=el.value.trim();});
      bindVal('nai-aux-project',el=>{n.auxProject=el.value.trim();});
      bindVal('nai-aux-location',el=>{n.auxLocation=el.value.trim()||'us-central1';});
      if($('nai-aux-key'))$('nai-aux-key').onchange=e=>{
        const v=e.target.value.trim();
        if(!v||!naiAuthDraft)return;
        if(!naiAuthDraft.auxKeys)naiAuthDraft.auxKeys={};
        naiAuthDraft.auxKeys[n.auxProvider]=v;
        naiAuthDirty=true;refreshPendingBar();msg('보조 AI 키를 대기열에 반영했습니다. [일괄 적용]을 누르면 저장됩니다.');
      };

      // Multi-key CRUD
      if($('nai-add-key-btn'))$('nai-add-key-btn').onclick=()=>{
        const tok=String($('nai-new-key-token')?.value||'').trim();
        if(!tok){msg('NovelAI Persistent Token을 입력하세요.');return;}
        const lbl=String($('nai-new-key-label')?.value||'').trim()||`NAI 키 #${(naiAuthDraft.keys?.length||0)+1}`;
        if(!Array.isArray(naiAuthDraft.keys))naiAuthDraft.keys=[];
        naiAuthDraft.keys.push({id:'key_'+Date.now().toString(36),label:lbl,token:tok,enabled:true,cooldownUntil:0,lastError:'',lastUsedAt:0});
        naiAuthDirty=true;refreshPendingBar();renderNaiTab();
        msg('API 키를 추가했습니다. [일괄 적용]을 누르면 저장됩니다.');
      };
      root.querySelectorAll('[data-nai-key-toggle]').forEach(el=>el.onchange=()=>{
        const k=(naiAuthDraft.keys||[]).find(x=>x.id===el.dataset.naiKeyToggle);
        if(k){k.enabled=!!el.checked;naiAuthDirty=true;refreshPendingBar();}
      });
      root.querySelectorAll('[data-nai-key-del]').forEach(el=>el.onclick=()=>{
        naiAuthDraft.keys=(naiAuthDraft.keys||[]).filter(x=>x.id!==el.dataset.naiKeyDel);
        naiAuthDirty=true;refreshPendingBar();renderNaiTab();
      });
      root.querySelectorAll('[data-nai-key-test]').forEach(el=>el.onclick=async()=>{
        const k=(naiAuthDraft.keys||[]).find(x=>x.id===el.dataset.naiKeyTest);
        if(!k||!k.token){msg('테스트할 토큰이 없습니다.');return;}
        const box=$('nai-key-test-status');if(box)box.textContent='NovelAI 서버 연결 및 Anlas 확인 중...';
        try{
          const res=await naiTestSubscription(k.token);
          const txt=res.ok?`연결 성공 (${k.label}) · 티어: ${res.tierName||res.tier} · 잔여 Anlas: ${res.anlas}`:`연결 실패 (${k.label}): ${res.error||res.status}`;
          if(box)box.textContent=txt;msg(txt);
        }catch(err){if(box)box.textContent='연결 오류: '+(err?.message||err);}
      });

      // Styles & NAIA import/export
      if($('nai-style-picker'))$('nai-style-picker').onchange=e=>{naiEditingStyleId=e.target.value;renderNaiTab();};
      if($('nai-style-new'))$('nai-style-new').onclick=()=>{
        const id='custom_'+Date.now().toString(36);
        n.customStyles.push({id,name:'새 사용자 그림체',positive:'',negative:'',params:null,builtin:false});
        naiEditingStyleId=id;touch();renderNaiTab();
      };
      if($('nai-style-dup'))$('nai-style-dup').onclick=()=>{
        const all=[...(NAI_BUILTIN_STYLES||[]),...(n.customStyles||[])];
        const src=all.find(s=>s.id===($('nai-style-picker')?.value||naiEditingStyleId))||all[0];
        if(!src)return;
        const id='custom_'+Date.now().toString(36);
        n.customStyles.push({id,name:src.name+' (복사본)',positive:src.positive||'',negative:src.negative||'',params:src.params?{...src.params}:null,builtin:false});
        naiEditingStyleId=id;touch();renderNaiTab();
      };
      if($('nai-style-del'))$('nai-style-del').onclick=()=>{
        n.customStyles=(n.customStyles||[]).filter(s=>s.id!==naiEditingStyleId);
        naiEditingStyleId='';touch();renderNaiTab();
      };
      if($('nai-st-save'))$('nai-st-save').onclick=()=>{
        const target=(n.customStyles||[]).find(s=>s.id===naiEditingStyleId);
        if(!target)return;
        target.name=String($('nai-st-name')?.value||target.name).trim().slice(0,80);
        target.positive=String($('nai-st-pos')?.value||'').trim().slice(0,2000);
        target.negative=String($('nai-st-neg')?.value||'').trim().slice(0,2000);
        touch();renderNaiTab();msg('그림체 변경을 대기열에 반영했습니다.');
      };
      if($('nai-naia-import'))$('nai-naia-import').onchange=async e=>{
        const file=e.target.files?.[0];if(!file)return;
        try{
          const text=await file.text();
          const parsed=parseNaiaPresetJson(text,file.name.replace(/\.json$/i,''));
          if(!parsed)throw new Error('유효한 NAIA 프리셋 JSON이 아닙니다.');
          parsed.id='naia_'+Date.now().toString(36);parsed.builtin=false;
          n.customStyles.push(parsed);naiEditingStyleId=parsed.id;
          touch();renderNaiTab();msg(`NAIA 프리셋 "${parsed.name}"을 불러왔습니다.`);
        }catch(err){msg('NAIA JSON 불러오기 실패: '+(err?.message||err));}
      };
      if($('nai-style-export'))$('nai-style-export').onclick=()=>{
        const all=[...(NAI_BUILTIN_STYLES||[]),...(n.customStyles||[])];
        const cur=all.find(s=>s.id===($('nai-style-picker')?.value||naiEditingStyleId))||all[0];
        if(!cur)return;
        const payload={name:cur.name,main_settings:{prompt:cur.positive||'',negative:cur.negative||''},module_settings:{post_prompt:cur.positive||''}};
        const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
        const url=URL.createObjectURL(blob);const a=document.createElement('a');
        a.href=url;a.download=`${cur.id}.json`;document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),3000);
      };

      // Style groups & matrix
      bindVal('nai-random-scope',el=>{n.randomScope=el.value;});
      bindVal('nai-default-style',el=>{n.defaultStyleId=el.value;});
      if($('nai-add-sg-btn'))$('nai-add-sg-btn').onclick=()=>{
        const nm=String($('nai-new-sg-name')?.value||'').trim();if(!nm)return;
        n.styleGroups.push({id:'sg_'+Date.now().toString(36),name:nm.slice(0,80),styleIds:[]});
        touch();renderNaiTab();
      };
      root.querySelectorAll('[data-nai-sg-del]').forEach(el=>el.onclick=()=>{
        n.styleGroups=(n.styleGroups||[]).filter(g=>g.id!==el.dataset.naiSgDel);touch();renderNaiTab();
      });
      root.querySelectorAll('[data-nai-sg-id]').forEach(el=>el.onchange=()=>{
        const g=(n.styleGroups||[]).find(x=>x.id===el.dataset.naiSgId);if(!g)return;
        const sid=el.dataset.naiSgStyle;
        g.styleIds=el.checked?[...new Set([...(g.styleIds||[]),sid])]:(g.styleIds||[]).filter(x=>x!==sid);
        touch();
      });
      root.querySelectorAll('[data-nai-group-style]').forEach(el=>el.onchange=()=>{
        const gk=el.dataset.naiGroupStyle;
        if(el.value)n.groupStyleMap[gk]=el.value;else delete n.groupStyleMap[gk];
        touch();
      });
      root.querySelectorAll('[data-nai-plat-style]').forEach(el=>el.onchange=()=>{
        const pk=el.dataset.naiPlatStyle;
        if(el.value)n.platformStyleMap[pk]=el.value;else delete n.platformStyleMap[pk];
        touch();
      });

      // Bot profile & V5 references
      if($('nai-bot-select'))$('nai-bot-select').onchange=e=>{naiSelectedBotId=e.target.value;renderNaiTab();};
      if($('nai-load-cur-bot'))$('nai-load-cur-bot').onclick=async()=>{
        try{
          const ch=typeof API.getCharacter==='function'?await API.getCharacter():null;
          if(!ch){msg('현재 열려 있는 봇이 없습니다.');return;}
          const bid=botIdentity(ch);if(!bid){msg('봇 ID를 확인할 수 없습니다.');return;}
          if(!n.botProfiles[bid]){
            n.botProfiles[bid]={botName:String(ch.name||bid),characters:[{id:'main_'+Date.now().toString(36),role:'main',name:String(ch.name||'메인 캐릭터'),aliases:[],prompt:'',negative:'',mode:'auto',references:[]}]};
            touch();
          }
          naiSelectedBotId=bid;renderNaiTab();msg(`현재 봇(${ch.name||bid}) 프로필을 불러왔습니다.`);
        }catch(err){msg('봇 불러오기 실패: '+(err?.message||err));}
      };
      if($('nai-add-char-btn'))$('nai-add-char-btn').onclick=()=>{
        const prof=n.botProfiles?.[naiSelectedBotId];if(!prof)return;
        prof.characters.push({id:'ch_'+Date.now().toString(36),role:'extra',name:'새 인물',aliases:[],prompt:'',negative:'',mode:'auto',references:[]});
        touch();renderNaiTab();
      };
      root.querySelectorAll('[data-nai-char-del]').forEach(el=>el.onclick=()=>{
        const prof=n.botProfiles?.[naiSelectedBotId];if(!prof)return;
        prof.characters.splice(Number(el.dataset.naiCharDel),1);touch();renderNaiTab();
      });
      root.querySelectorAll('[data-nai-ch-f]').forEach(el=>el.onchange=()=>{
        const prof=n.botProfiles?.[naiSelectedBotId];const ch=prof?.characters?.[Number(el.dataset.naiChI)];
        if(!ch)return;
        const f=el.dataset.naiChF;
        if(f==='aliases')ch.aliases=el.value.split(/[,，]/).map(s=>s.trim()).filter(Boolean);
        else ch[f]=el.value;
        touch();
      });
      root.querySelectorAll('[data-nai-ref-avatar]').forEach(el=>el.onclick=async()=>{
        const prof=n.botProfiles?.[naiSelectedBotId];const ch=prof?.characters?.[Number(el.dataset.naiRefAvatar)];
        if(!ch)return;
        try{
          const cur=typeof API.getCharacter==='function'?await API.getCharacter():null;
          const imgRef=cur?.image;
          if(!imgRef){msg('현재 봇에 아바타 이미지가 없습니다.');return;}
          let dataUri='';
          if(/^data:image\//i.test(String(imgRef))){dataUri=String(imgRef);}
          else if(typeof API.readAsset==='function'){
            const bytes=await API.readAsset(imgRef);
            if(bytes)dataUri='data:image/png;base64,'+naiBytesToBase64(new Uint8Array(bytes));
          }
          if(!dataUri){msg('봇 아바타 이미지를 읽을 수 없습니다. 파일 업로드를 이용해 주세요.');return;}
          if(!Array.isArray(ch.references))ch.references=[];
          if(ch.references.length>=4){msg('인물당 최대 4개의 레퍼런스만 등록할 수 있습니다.');return;}
          ch.references.push({id:'ref_'+Date.now().toString(36),label:'봇 아바타',dataUri,type:'character&style',preferSameOutfit:false,strength:1.0,fidelity:0.6});
          touch();renderNaiTab();msg('봇 아바타를 레퍼런스로 가져왔습니다.');
        }catch(err){msg('아바타 가져오기 실패: '+(err?.message||err));}
      });
      root.querySelectorAll('[data-nai-ref-upload]').forEach(el=>el.onchange=e=>{
        const file=e.target.files?.[0];if(!file)return;
        const prof=n.botProfiles?.[naiSelectedBotId];const ch=prof?.characters?.[Number(el.dataset.naiRefUpload)];
        if(!ch)return;
        if((ch.references||[]).length>=4){msg('인물당 최대 4개의 레퍼런스만 등록할 수 있습니다.');return;}
        const reader=new FileReader();
        reader.onload=()=>{
          if(typeof reader.result==='string'){
            if(!Array.isArray(ch.references))ch.references=[];
            ch.references.push({id:'ref_'+Date.now().toString(36),label:file.name.slice(0,40),dataUri:reader.result,type:'character&style',preferSameOutfit:false,strength:1.0,fidelity:0.6});
            touch();renderNaiTab();
          }
        };
        reader.readAsDataURL(file);
      });
      root.querySelectorAll('[data-nai-ref-f]').forEach(el=>el.onchange=()=>{
        const prof=n.botProfiles?.[naiSelectedBotId];
        const rf=prof?.characters?.[Number(el.dataset.naiChI)]?.references?.[Number(el.dataset.naiRefI)];
        if(!rf)return;
        const f=el.dataset.naiRefF;
        if(f==='preferSameOutfit')rf[f]=!!el.checked;
        else if(f==='strength'||f==='fidelity')rf[f]=Number(el.value);
        else rf[f]=el.value;
        touch();if(f==='strength'||f==='fidelity')renderNaiTab();
      });
      root.querySelectorAll('[data-nai-ref-del]').forEach(el=>el.onclick=()=>{
        const [ci,ri]=el.dataset.naiRefDel.split(':').map(Number);
        const prof=n.botProfiles?.[naiSelectedBotId];
        if(prof?.characters?.[ci]?.references){prof.characters[ci].references.splice(ri,1);touch();renderNaiTab();}
      });

      // Section 4: Logs viewer controls
      if($('nai-log-search'))$('nai-log-search').oninput=renderNaiLogsView;
      if($('nai-log-plat'))$('nai-log-plat').onchange=renderNaiLogsView;
      if($('nai-log-refresh'))$('nai-log-refresh').onclick=renderNaiLogsView;
      if($('nai-log-prune'))$('nai-log-prune').onclick=async()=>{
        await naiPruneVault(n.maxLogCount||200);await renderNaiLogsView();msg('오래된 로그를 정리했습니다.');
      };
      if($('nai-log-export'))$('nai-log-export').onclick=()=>{
        const json=typeof naiExportLogsJson==='function'?naiExportLogsJson():'[]';
        const blob=new Blob([json],{type:'application/json'});const url=URL.createObjectURL(blob);
        const a=document.createElement('a');a.href=url;a.download='cnui_nai_logs.json';document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),3000);
      };
      if($('nai-log-clear'))$('nai-log-clear').onclick=async()=>{
        if(!window.confirm('생성된 NovelAI 로그와 로컬 이미지 캐시를 모두 삭제할까요?'))return;
        await naiClearLogs();await renderNaiLogsView();msg('모든 생성 로그를 삭제했습니다.');
      };

      // Section 5: UI Exclusion & Global Params
      bindVal('nai-ui-excl',el=>{n.uiExclusionNegative=!!el.checked;});
      bindVal('nai-ui-excl-custom',el=>{n.uiExclusionCustom=el.value.trim().slice(0,800);});
      bindVal('nai-p-steps',el=>{n.params.steps=Math.min(50,Math.max(1,Math.round(Number(el.value)||24)));});
      bindVal('nai-p-cfg',el=>{n.params.cfgScale=Math.min(15,Math.max(1,Number(el.value)||4.0));});
      bindVal('nai-p-rescale',el=>{n.params.cfgRescale=Math.min(1,Math.max(0,Number(el.value)||0.5));});
      bindVal('nai-p-sampler',el=>{n.params.sampler=el.value;});
      bindVal('nai-p-sched',el=>{n.params.scheduler=el.value;});
      bindVal('nai-max-logs',el=>{n.maxLogCount=Math.min(1000,Math.max(20,Math.round(Number(el.value)||200)));});
      bindVal('nai-p-varplus',el=>{n.params.varPlus=!!el.checked;});
    }

    async function renderNaiLogsView(){
      const statsBox=$('nai-vault-stats'),listEl=$('nai-log-list');
      if(!statsBox||!listEl)return;
      try{
        const st=typeof naiGetVaultStats==='function'?naiGetVaultStats():{count:0,totalBytes:0};
        const mb=(Number(st.totalBytes||0)/1048576).toFixed(2);
        statsBox.textContent=`저장된 삽화: ${st.count||0}장 · 총 용량: ${mb} MB · 메모리 LRU 캐시 활성`;
        const q=String($('nai-log-search')?.value||'').trim();
        const plat=String($('nai-log-plat')?.value||'').trim();
        const logs=typeof naiListLogs==='function'?naiListLogs({search:q,platform:plat}):[];
        if(!logs.length){listEl.innerHTML='<p class="cnui-field-note">조건에 맞는 생성 로그가 없습니다.</p>';return;}
        listEl.innerHTML=logs.slice(0,60).map(l=>`<div class="cnui-nai-log-card" data-log-id="${esc(l.id)}">
          <div class="cnui-nai-log-thumb" data-log-thumb="${esc(l.slotKey)}"><span style="font-size:11px;color:#7d9ab0">미리보기 로딩...</span></div>
          <div class="cnui-nai-log-body">
            <div><b>${esc(l.platform||'general')}</b> · ${esc(l.modelKey||'')} · ${l.width||0}×${l.height||0} · ${esc((l.format||'webp').toUpperCase())} (${Math.round((l.byteLength||0)/1024)}KB)</div>
            <div>시드: <b>${esc(l.seed||'')}</b> · 그림체: ${esc(l.styleName||l.styleId||'')}</div>
            <div style="color:#9eb5c7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(l.prompt||'')}">${esc((l.prompt||'').slice(0,90))}</div>
            <div class="cnui-inline-actions" style="margin-top:auto;padding-top:4px">
              <button type="button" class="cnui-btn quiet cnui-btn-sm" data-log-dl="${esc(l.slotKey)}">다운로드</button>
              <button type="button" class="cnui-btn quiet cnui-btn-sm" data-log-regen="${esc(l.id)}">재생성</button>
              <button type="button" class="cnui-btn danger cnui-btn-sm" data-log-del="${esc(l.id)}">삭제</button>
            </div>
          </div>
        </div>`).join('');
        listEl.querySelectorAll('[data-log-thumb]').forEach(async holder=>{
          const item=typeof naiLoadSlotImage==='function'?await naiLoadSlotImage(holder.dataset.logThumb):null;
          if(item&&item.dataUri)holder.innerHTML=`<img src="${esc(item.dataUri)}" alt="">`;
          else holder.innerHTML='<span style="font-size:11px;color:#7d9ab0">이미지 없음</span>';
        });
        listEl.querySelectorAll('[data-log-dl]').forEach(btn=>btn.onclick=async()=>{
          const item=await naiLoadSlotImage(btn.dataset.logDl);
          if(!item||!item.dataUri){msg('다운로드할 이미지가 없습니다.');return;}
          const a=document.createElement('a');a.href=item.dataUri;a.download=`${btn.dataset.logDl}.${item.format||'webp'}`;
          document.body.appendChild(a);a.click();a.remove();
        });
        listEl.querySelectorAll('[data-log-regen]').forEach(btn=>btn.onclick=async()=>{
          if(!cnuiNaiRuntimeEnabled()){msg('NovelAI 기능과 API 키를 먼저 활성화·적용하세요.');return;}
          await naiRegenerateLogById(btn.dataset.logRegen);msg('해당 슬롯의 재생성을 대기열에 추가했습니다.');
        });
        listEl.querySelectorAll('[data-log-del]').forEach(btn=>btn.onclick=async()=>{
          await naiDeleteLog(btn.dataset.logDel);await renderNaiLogsView();msg('로그를 삭제했습니다.');
        });
      }catch(err){statsBox.textContent='로그 조회 실패: '+(err?.message||err);}
    }

    function selectTab(name){
      if(!root.querySelector(`[data-panel="${name}"]`))return;
      root.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===name;b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;});
      root.querySelectorAll('[data-panel]').forEach(el=>{el.hidden=el.dataset.panel!==name;});
      if(name==='misc')ensureVenusTabReady();
      if(name==='nai')ensureNaiTabReady();
      if(['video','social','dm','mobile','commerce','portal','adult'].includes(name)&&!loreTokensEnriched){
        loreTokensEnriched=true;
        enrichLoreCapsTokens(loreCaps,loreContentById).catch(()=>{});
      }
      window.scrollTo(0,0);
    }
    const hostSelector=$('cnui-host-choice');
    const updateHostPanel=()=>{
      if(!hostSelector)return;
      const autodetected=hostDetection.kind!=='unknown';
      hostSelector.disabled=autodetected;
      hostSelector.value=autodetected?'auto':hostPreference;
      $('cnui-host-status').textContent=hostStateLabel();
      $('cnui-host-explanation').textContent=hostDetection.reason+' '+(autodetected?'런타임에서 자동 인식되었습니다.':'환경 선택 전에는 DB 쓰기를 중단합니다.');
    };
    updateHostPanel();
    if(hostSelector)hostSelector.onchange=async()=>{
      const previous=hostPreference,choice=hostSelector.value;
      if(hostDetection.kind!=='unknown'){updateHostPanel();return;}
      if(choice==='pocketrisu'&&!window.confirm('현재 설치 환경이 PocketRisu임을 직접 확인했습니까?\n이 선택은 RisuAI의 dbWrite 거부에 대한 자동 우회 경로가 아닙니다.')){updateHostPanel();return;}
      try{
        await API.pluginStorage.setItem(CNUI_HOST_PREF_KEY,choice);
        hostPreference=choice;pocketLoreSessionConsent=false;updateHostPanel();
        msg('실행 환경 저장: '+hostStateLabel());
      }catch(error){hostPreference=previous;updateHostPanel();msg('실행 환경 저장 실패: '+(error?.message||error));}
    };
    root.querySelectorAll('[data-tab]').forEach(b=>{b.onclick=()=>selectTab(b.dataset.tab);});

    // Track B: Single batch commit (1 pluginStorage write, 1 runtime CSS sync if needed, 1 lore sync if needed)
    async function commitDraftChanges({quiet=false}={}){
      if(committingDraft)return false;
      const diff=refreshPendingBar();
      if(diff.count===0)return true;
      committingDraft=true;
      const applyBtn=$('cnui-apply-changes');
      if(applyBtn)applyBtn.disabled=true;
      try{
        const authWasDirty=naiAuthDirty;
        if(naiAuthDirty&&naiAuthDraft&&typeof naiSaveAuth==='function'){
          await naiSaveAuth(naiAuthDraft);
          naiAuthDirty=false;
        }
        withDraft(()=>syncGroupSelections());
        config=cloneConfig(draft);
        invalidateDisplayCache();
        await API.pluginStorage.setItem('cnui.settings',config);
        if(diff.cssNeedsUpdate){
          if(config.enabled&&config.autoRuntimeCss)await applyRuntimeStyle();
          else await removeRuntimeStyle();
        }
        if(diff.loreNeedsSync||authWasDirty){
          await queueLoreSync();
          if($('lorestatus'))$('lorestatus').textContent=loreSyncState;
        }
        await refreshHostSettingTitle();
        refreshPendingBar();
        updateStatus();
        if(naiTabReady)renderNaiTab();
        if(!quiet)msg(`변경 사항 ${diff.count}건을 일괄 적용했습니다.`);
        return true;
      }catch(error){
        msg('설정 일괄 적용 실패: '+(error?.message||String(error)));
        return false;
      }finally{
        committingDraft=false;
        if(applyBtn)applyBtn.disabled=false;
      }
    }

    function syncQuickCategoryCheckboxes(){
      const catOnDraft=g=>Object.values(draft.groups[g]||{}).some(Boolean);
      root.querySelectorAll('[data-quick-cat]').forEach(el=>{
        const c=el.dataset.quickCat;
        if(c==='streaming')el.checked=catOnDraft('streaming');
        else if(c==='community_social')el.checked=catOnDraft('community')||catOnDraft('social');
        else if(c==='messenger')el.checked=catOnDraft('messenger');
        else if(c==='mobile')el.checked=catOnDraft('mobile')||catOnDraft('pass')||!!draft.platformSelections.music||!!draft.platformSelections.dating;
        else if(c==='commerce')el.checked=catOnDraft('commerce')||catOnDraft('mail')||catOnDraft('darkweb');
        else if(c==='portal')el.checked=catOnDraft('portal')||catOnDraft('media')||catOnDraft('work')||catOnDraft('system')||catOnDraft('broadcast')||!!draft.platformSelections.videocall||!!draft.platformSelections.market||!!draft.platformSelections.files||!!draft.platformSelections.esports||!!draft.platformSelections.campus;
        else if(c==='adult')el.checked=!!(draft.platformSelections.pornhub||draft.platformSelections.rplay||draft.platformSelections.onlyfans||draft.platformSelections.patreon);
      });
    }

    function syncUiFromDraft(){
      withDraft(()=>syncGroupSelections());
      for(const key of ['enabled','legacy','avoidLegacyModule','svgBadges','socialAvatars','atmosphere','ultraLight','autoRuntimeCss','fullCssCompat','venusBlessing']){
        if($(key))$(key).checked=!!draft[key];
      }
      if($('mode'))$('mode').value=draft.mode;
      if($('messengerTimeMode'))$('messengerTimeMode').value=draft.messengerTimeMode;
      if($('deviceViewMode'))$('deviceViewMode').value=draft.deviceViewMode||'auto';
      if($('bot-summary'))$('bot-summary').textContent=`현재 봇: ${currentBot?.name||'선택되지 않음'} · 허용 봇 ${draft.allowedBots.length}개`;
      if($('lorestatus'))$('lorestatus').textContent=loreSyncState;
      root.querySelectorAll('[data-real-names]').forEach(el=>{el.checked=!!draft.realNames[el.dataset.realNames];});
      root.querySelectorAll('[data-custom-name]').forEach(el=>{
        const id=el.dataset.customName,field=el.dataset.nameField;
        el.value=String(draft.customNames?.[id]?.[field]||'');
      });
      syncQuickCategoryCheckboxes();
      syncVvfxInputs();
      refreshPlatformUI();
      updateHostPanel();
      updateStatus();
      refreshPendingBar();
    }

    // Track A: Pure in-memory draft mutation helper (0 DB, 0 Host IPC)
    function updateDraftLocal(mutator){
      mutator();
      withDraft(()=>syncGroupSelections());
      syncQuickCategoryCheckboxes();
      refreshPlatformUI();
      updateStatus();
      refreshPendingBar();
    }

    if($('cnui-apply-changes'))$('cnui-apply-changes').onclick=()=>commitDraftChanges();
    if($('cnui-discard-changes'))$('cnui-discard-changes').onclick=()=>{
      draft=cloneConfig(config);
      naiAuthDraft=null;naiAuthDirty=false;
      syncUiFromDraft();
      if(naiTabReady)ensureNaiTabReady(true);
      msg('적용 전 변경 사항을 취소했습니다.');
    };
    $('close').onclick=async()=>{
      if(refreshPendingBar().count>0){
        await commitDraftChanges({quiet:true});
      }
      API.hideContainer();
    };

    for(const key of ['enabled','legacy','avoidLegacyModule','svgBadges','socialAvatars','atmosphere','ultraLight','autoRuntimeCss','fullCssCompat']){
      if(!$(key))continue;
      $(key).onchange=e=>{
        const value=!!e.target.checked;
        updateDraftLocal(()=>{
          draft[key]=value;
          if(key==='atmosphere')draft.loreChoiceMode='legacy';
        });
      };
    }
    $('mode').onchange=e=>updateDraftLocal(()=>{draft.mode=e.target.value;});
    if($('messengerTimeMode'))$('messengerTimeMode').onchange=e=>updateDraftLocal(()=>{draft.messengerTimeMode=e.target.value;});
    if($('deviceViewMode'))$('deviceViewMode').onchange=e=>updateDraftLocal(()=>{draft.deviceViewMode=e.target.value;});

    // Quick category checkboxes in Simple Mode (Track A)
    function setCategoryPresetOn(targetCfg, cat, on){
      if(cat==='streaming'){
        for(const id of PLATFORM_IDS)if(PLATFORM_INDEX[id].page==='video'&&PLATFORM_INDEX[id].flag!=='fixed'&&PLATFORM_INDEX[id].route)targetCfg.platformSelections[id]=on;
      }else if(cat==='community_social'){
        for(const id of PLATFORM_IDS)if(PLATFORM_INDEX[id].page==='social'&&PLATFORM_INDEX[id].flag!=='fixed'&&PLATFORM_INDEX[id].route)targetCfg.platformSelections[id]=on;
      }else if(cat==='messenger'){
        for(const id of PLATFORM_IDS)if(PLATFORM_INDEX[id].page==='dm'&&PLATFORM_INDEX[id].flag!=='fixed'&&PLATFORM_INDEX[id].route)targetCfg.platformSelections[id]=on;
      }else if(cat==='mobile'){
        for(const id of PLATFORM_IDS)if(PLATFORM_INDEX[id].page==='mobile'&&PLATFORM_INDEX[id].flag!=='fixed'&&PLATFORM_INDEX[id].route)targetCfg.platformSelections[id]=on;
      }else if(cat==='commerce'){
        for(const id of PLATFORM_IDS)if(PLATFORM_INDEX[id].page==='commerce'&&PLATFORM_INDEX[id].flag!=='fixed'&&PLATFORM_INDEX[id].route)targetCfg.platformSelections[id]=on;
      }else if(cat==='portal'){
        for(const id of PLATFORM_IDS)if(PLATFORM_INDEX[id].page==='portal'&&PLATFORM_INDEX[id].flag!=='fixed'&&PLATFORM_INDEX[id].route)targetCfg.platformSelections[id]=on;
      }else if(cat==='adult'){
        for(const id of PLATFORM_IDS)if(PLATFORM_INDEX[id].page==='adult'&&PLATFORM_INDEX[id].flag!=='fixed'&&PLATFORM_INDEX[id].route)targetCfg.platformSelections[id]=on;
      }
    }
    root.querySelectorAll('[data-quick-cat]').forEach(el=>el.onchange=()=>updateDraftLocal(()=>{
      setCategoryPresetOn(draft,el.dataset.quickCat,el.checked);
    }));

    function openReloadModal(reasonText){
      if($('cnui-reload-banner'))$('cnui-reload-banner').hidden=false;
      if($('reload-modal-reason')&&reasonText)$('reload-modal-reason').textContent=reasonText;
      if($('cnui-reload-modal'))$('cnui-reload-modal').hidden=false;
    }
    async function triggerReloadOrWarn(){
      const reloading=await closePanelsAndReload();
      if(!reloading){
        const w='호스트 보안 샌드박스에서 자동 새로고침이 차단되었습니다.\n지금 바로 키보드 F5 (브라우저 새로고침) 또는 RisuAI / PocketRisu 앱을 재시작해 주세요!';
        openReloadModal(w);
        msg('자동 새로고침 차단됨 — F5를 눌러 새로고침해 주세요!');
      }
    }
    if($('cnui-reload-top'))$('cnui-reload-top').onclick=triggerReloadOrWarn;
    if($('reload-banner-now'))$('reload-banner-now').onclick=triggerReloadOrWarn;
    if($('reload-modal-now'))$('reload-modal-now').onclick=triggerReloadOrWarn;
    if($('reload-modal-ok'))$('reload-modal-ok').onclick=()=>{if($('cnui-reload-modal'))$('cnui-reload-modal').hidden=true;};

    $('quick-auto-css').onclick=async()=>{
      const btn=$('quick-auto-css');btn.disabled=true;
      try{
        if(countDraftDiff(config,draft).count>0)await commitDraftChanges({quiet:true});
        const res=await autoInstallCss({userConfirmed:true});
        msg(res.message);
        await scanQuickStatus();
        if($('css-settings')?.open)await scan();
        if(res.needsReload || res.mode==='customCSS'){
          openReloadModal(res.message+'\n\n지금 바로 새로고침(F5)하거나 RisuAI/PocketRisu를 재시작해야 새 디자인 CSS가 반영됩니다.');
        }
      }catch(error){msg('CSS 자동 적용 실패: '+(error?.message||String(error)));}
      finally{btn.disabled=false;}
    };
    $('quick-auto-lore').onclick=async()=>{
      const btn=$('quick-auto-lore');btn.disabled=true;
      try{
        if(countDraftDiff(config,draft).count>0)await commitDraftChanges({quiet:true});
        if(activeHost().kind==='pocketrisu'&&!pocketLoreSessionConsent){
          if(!window.confirm('PocketRisu에 창냄 로어북을 설치/동기화할까요?\n기존 창냄 로어북이 있으면 버전을 확인해 중복 생성하지 않고 안전하게 동기화합니다.'))return;
          pocketLoreSessionConsent=true;
        }
        const res=await installOrUpgradeLoreModule({userConfirmed:true});
        $('lorestatus').textContent=res.message;
        msg(res.message);
        updateStatus();
        if($('adv-lore-viewer')?.open)await renderLoreViewer();
      }catch(error){msg('로어북 자동 설치 실패: '+(error?.message||String(error)));}
      finally{btn.disabled=false;}
    };

    // Lorebook Viewer (PocketRisu/RisuAI inspection — lazy on <details> open)
    let loreViewerData=null;
    function drawLoreEntries(){
      const listEl=$('lore-viewer-list');if(!listEl||!loreViewerData)return;
      const q=String($('lore-viewer-search')?.value||'').trim().toLowerCase();
      const f=$('lore-viewer-filter')?.value||'all';
      const filtered=(loreViewerData.entries||[]).filter(e=>{
        if(f==='S'&&e.kind!=='S')return false;
        if(f==='R'&&e.kind!=='R')return false;
        if(f==='active'&&!e.active)return false;
        if(f==='inactive'&&e.active)return false;
        if(!q)return true;
        return (e.comment+'\n'+e.key+'\n'+e.content).toLowerCase().includes(q);
      });
      if(!filtered.length){listEl.innerHTML='<p class="cnui-field-note" style="padding:10px">조건에 맞는 로어북 항목이 없습니다.</p>';return;}
      listEl.innerHTML=filtered.slice(0,300).map(e=>`<details class="cnui-lore-entry"><summary><span class="cnui-lore-tag ${e.kind==='R'?'kind-r':''}">${e.kind}</span><span class="cnui-lore-tag ${e.active?'':'off'}">${e.active?'활성':'비활성'}</span><strong>#${e.index} ${esc(e.comment)}</strong></summary><div class="cnui-lore-body"><div><b>키워드:</b> ${esc(e.key||'(없음)')} · <b>상시활성:</b> ${e.alwaysActive?'예':'아니오'}</div><pre>${esc(e.content)}</pre></div></details>`).join('');
    }
    async function renderLoreViewer(){
      const box=$('lore-diag-box');if(!box)return;
      loreViewerData=await inspectLorebookForViewer();
      const d=loreViewerData;
      const nativeInfo=d.nativeCount===null?'미조회':`${d.nativeCount}개`;
      box.textContent=`호스트: ${d.host} | 상태: ${d.installed?'설치됨':'미설치'} (${d.via})\n모듈: ${d.moduleName} (ID: ${d.moduleId||'-'} · v${d.version||'?'})\n연결: ${d.linkedText} | 활성 S ${d.syntaxCount} / R ${d.realismCount} | 채팅 원시 엔트리: ${nativeInfo}${d.error?'\n오류: '+d.error:''}`;
      drawLoreEntries();
    }
    if($('lore-viewer-search'))$('lore-viewer-search').oninput=drawLoreEntries;
    if($('lore-viewer-filter'))$('lore-viewer-filter').onchange=drawLoreEntries;
    if($('lore-viewer-refresh'))$('lore-viewer-refresh').onclick=renderLoreViewer;
    if($('adv-lore-viewer'))$('adv-lore-viewer').addEventListener('toggle',()=>{if($('adv-lore-viewer').open&&!loreViewerData)renderLoreViewer();});
    if($('lore-download-risum'))$('lore-download-risum').onclick=()=>{
      try{
        const bytes=buildRisumBlobBytes();
        const blob=new Blob([bytes],{type:'application/octet-stream'});
        const url=URL.createObjectURL(blob);
        const a=document.createElement('a');a.href=url;a.download=`창냄_로어북_v${CNUI_LORE_VERSION}.risum`;
        document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),4000);
        msg('창냄 v'+CNUI_LORE_VERSION+' .risum 파일을 생성했습니다.');
      }catch(error){msg('.risum 파일 생성 실패: '+(error?.message||error));}
    };

    // Venus controls (Track A: draft only, lazy preview)
    const vvfxSample="[비너스 신성 중계 CHAT|128]\n[비너스: 후후, 내 귀여운 용사님들~ 오늘도 아름다운 밤을 피워볼까요?]\n[모리안: 전장의 까마귀가 지켜보고 있다.]\n[아테나: 냉정하게 진형을 유지하십시오.]\n[토르: 크하하! 시원하게 뚫릴 텐데!]";
    const fmtVvfxInput=(ms,unit)=>unit==='ms'?String(ms):String(Number((ms/1000).toFixed(3)));
    let venusPreviewPinCursor=0;
    const rerenderVvfxPreview=()=>{
      if(!venusTabReady)return;
      const box=$('venus-live-preview');
      if(box)withDraft(()=>{box.innerHTML=renderVenusChat(vvfxSample,'아르케이아',venusPreviewPinCursor);});
    };
    $('venusBlessing').onchange=e=>{
      updateDraftLocal(()=>{draft.venusBlessing=!!e.target.checked;});
    };
    if($('vvfx-next-pin'))$('vvfx-next-pin').onclick=()=>{venusPreviewPinCursor=(venusPreviewPinCursor+1)%VENUS_PINNED_NOTICES.length;rerenderVvfxPreview();};
    const parseVvfxField=(id,unit,fallback)=>{
      const raw=Number($(id)?.value);if(!Number.isFinite(raw))return fallback;if(raw<=0)return 0;
      const ms=unit==='ms'?raw:raw*1000;return Math.min(600000,Math.max(2000,Math.round(ms)));
    };
    const syncVvfxInputs=()=>{
      const v=draft.venusVfx;
      if($('venus-vfx-enabled'))$('venus-vfx-enabled').checked=!!v.enabled;
      if($('vvfx-unit'))$('vvfx-unit').value=v.unit;
      if($('vvfx-venus'))$('vvfx-venus').value=fmtVvfxInput(v.venusMs,v.unit);
      if($('vvfx-crow'))$('vvfx-crow').value=fmtVvfxInput(v.crowMs,v.unit);
      if($('vvfx-abyss'))$('vvfx-abyss').value=fmtVvfxInput(v.abyssMs,v.unit);
    };
    if($('vvfx-unit'))$('vvfx-unit').onchange=()=>{
      const prev=draft.venusVfx.unit,next=$('vvfx-unit').value==='ms'?'ms':'s';
      draft.venusVfx.venusMs=parseVvfxField('vvfx-venus',prev,draft.venusVfx.venusMs);
      draft.venusVfx.crowMs=parseVvfxField('vvfx-crow',prev,draft.venusVfx.crowMs);
      draft.venusVfx.abyssMs=parseVvfxField('vvfx-abyss',prev,draft.venusVfx.abyssMs);
      draft.venusVfx.unit=next;syncVvfxInputs();refreshPendingBar();rerenderVvfxPreview();
    };
    if($('venus-vfx-enabled'))$('venus-vfx-enabled').onchange=e=>{
      draft.venusVfx.enabled=!!e.target.checked;refreshPendingBar();rerenderVvfxPreview();
    };
    if($('vvfx-apply'))$('vvfx-apply').onclick=()=>{
      const u=$('vvfx-unit')?.value==='ms'?'ms':'s';draft.venusVfx.unit=u;
      draft.venusVfx.venusMs=parseVvfxField('vvfx-venus',u,38000);
      draft.venusVfx.crowMs=parseVvfxField('vvfx-crow',u,36000);
      draft.venusVfx.abyssMs=parseVvfxField('vvfx-abyss',u,42000);
      syncVvfxInputs();refreshPendingBar();rerenderVvfxPreview();
      msg('비너스 연출 주기를 미리보기에 반영했습니다. [일괄 적용]을 누르면 저장됩니다.');
    };
    root.querySelectorAll('[data-vvfx-preset]').forEach(btn=>btn.onclick=()=>{
      const p=btn.dataset.vvfxPreset;draft.venusVfx.enabled=true;
      if(p==='default'){draft.venusVfx.venusMs=38000;draft.venusVfx.crowMs=36000;draft.venusVfx.abyssMs=42000;}
      else{const ms=Number(p)||36000;draft.venusVfx.venusMs=ms;draft.venusVfx.crowMs=ms;draft.venusVfx.abyssMs=ms;}
      syncVvfxInputs();refreshPendingBar();rerenderVvfxPreview();
    });

    function refreshPlatformUI(){
      withDraft(()=>{
        root.querySelectorAll('[data-panel="video"],[data-panel="social"],[data-panel="dm"],[data-panel="mobile"],[data-panel="commerce"],[data-panel="portal"],[data-panel="adult"]').forEach(panel=>{
          panel.inert=false;
          const notice=panel.querySelector('[data-venus-pause]');if(notice)notice.hidden=true;
        });
        for(const id of PLATFORM_IDS){
          const item=PLATFORM_INDEX[id],row=root.querySelector(`[data-platform-row="${id}"]`);
          if(!row)continue;
          const platform=row.querySelector('[data-platform]');platform.checked=selectedPlatform(id);platform.disabled=item.flag==='fixed';
          const lore=row.querySelector('[data-lore-choice]');
          if(lore){lore.checked=!!loreCaps[id]?.entryIds?.length&&effectiveLoreChoice(id);lore.disabled=!selectedPlatform(id)||!loreCaps[id]?.entryIds?.length||item.flag==='fixed';}
          const fields=row.querySelector('[data-custom-panel]');if(fields)fields.hidden=config.realNames[item.page]!==false;
          const warning=row.querySelector('[data-name-warning]');if(warning){warning.textContent=validateCustomName(item,config.customNames[id])||'로어북 및 출력 헤더에 사용자 이름을 연결합니다.';warning.hidden=config.realNames[item.page]!==false;}
        }
        const dcLore=root.querySelector('[data-lore-dc-family]');
        if(dcLore){dcLore.checked=!!loreCaps.dcfamily?.entryIds?.length&&effectiveDcFamilyLoreChoice();dcLore.disabled=!loreCaps.dcfamily?.entryIds?.length;}
        for(const [page,sections] of Object.entries(PLATFORM_PAGES)){
          const candidates=sections.flatMap(s=>s.items).map(([id])=>PLATFORM_INDEX[id]).filter(item=>item.flag!=='fixed');
          const label=`${candidates.filter(item=>selectedPlatform(item.id)).length}/${candidates.length}`;
          const text=$('count-'+page);if(text)text.textContent=label;
          const badge=root.querySelector(`[data-tab-count="${page}"]`);if(badge)badge.textContent=label;
          for(const section of sections){
            const nested=page==='social'&&section.key==='kr-social'?sections.find(s=>s.key==='dc-galleries')?.items||[]:[];
            const items=[...section.items,...nested].map(([id])=>PLATFORM_INDEX[id]).filter(item=>item.flag!=='fixed');
            const el=root.querySelector(`[data-section-count="${page}:${section.key}"]`);
            if(el)el.textContent=`${items.filter(item=>selectedPlatform(item.id)).length}/${items.length}`;
          }
        }
      });
    }
    root.querySelectorAll('[data-platform]').forEach(el=>el.onchange=()=>updateDraftLocal(()=>{
      const item=PLATFORM_INDEX[el.dataset.platform];if(!item.route||item.flag==='fixed')return;
      draft.platformSelections[item.id]=el.checked;if(!el.checked)draft.loreChoices[item.id]=false;
    }));
    root.querySelectorAll('[data-lore-choice]').forEach(el=>el.onchange=()=>updateDraftLocal(()=>{
      const id=el.dataset.loreChoice;if(!loreCaps[id]?.entryIds?.length||!withDraft(()=>selectedPlatform(id)))return;
      withDraft(()=>useIndividualLoreChoices(loreCaps));draft.loreChoices[id]=el.checked;
    }));
    const dcLoreControl=root.querySelector('[data-lore-dc-family]');
    if(dcLoreControl)dcLoreControl.onchange=()=>updateDraftLocal(()=>{if(!loreCaps.dcfamily?.entryIds?.length)return;withDraft(()=>useIndividualLoreChoices(loreCaps));draft.loreChoices.dcFamily=dcLoreControl.checked;});
    root.querySelectorAll('[data-real-names]').forEach(el=>el.onchange=()=>updateDraftLocal(()=>{draft.realNames[el.dataset.realNames]=el.checked;}));
    root.querySelectorAll('[data-custom-name]').forEach(el=>el.onchange=()=>updateDraftLocal(()=>{const id=el.dataset.customName,key=el.dataset.nameField;if(!draft.customNames[id])draft.customNames[id]={ko:'',en:'',url:''};draft.customNames[id][key]=el.value.trim();}));
    root.querySelectorAll('[data-bulk]').forEach(el=>el.onclick=()=>updateDraftLocal(()=>{
      const [page,sectionKey]=el.dataset.bulkSection.split(':');const section=PLATFORM_PAGES[page].find(s=>s.key===sectionKey);
      if(sectionKey==='dc-galleries'&&el.dataset.bulk==='lore'){withDraft(()=>useIndividualLoreChoices(loreCaps));draft.loreChoices.dcFamily=true;}
      if(sectionKey==='dc-galleries'&&el.dataset.bulk==='off'){withDraft(()=>useIndividualLoreChoices(loreCaps));draft.loreChoices.dcFamily=false;}
      const targets=page==='social'&&sectionKey==='kr-social'?[...section.items,...(PLATFORM_PAGES.social.find(s=>s.key==='dc-galleries')?.items||[])]:section.items;
      for(const [id] of targets){
        const item=PLATFORM_INDEX[id];if(!item.route||item.flag==='fixed')continue;
        if(el.dataset.bulk==='all')draft.platformSelections[id]=true;
        else if(el.dataset.bulk==='off'){withDraft(()=>useIndividualLoreChoices(loreCaps));draft.platformSelections[id]=false;draft.loreChoices[id]=false;}
        else if(el.dataset.bulk==='lore'&&sectionKey!=='dc-galleries'&&withDraft(()=>selectedPlatform(id))&&loreCaps[id]?.entryIds?.length){withDraft(()=>useIndividualLoreChoices(loreCaps));draft.loreChoices[id]=true;}
      }
    }));

    $('loresync').onclick=async()=>{
      const btn=$('loresync');btn.disabled=true;
      try{
        if(countDraftDiff(config,draft).count>0)await commitDraftChanges({quiet:true});
        const host=activeHost();if(host.kind==='unknown')throw new Error('실행 환경을 먼저 선택해 주세요.');
        if(host.kind==='pocketrisu'&&!pocketLoreSessionConsent){
          if(!window.confirm('PocketRisu 로어북 내부 S/R 항목을 동기화하시겠습니까?'))return;
          pocketLoreSessionConsent=true;
        }
        await queueLoreSync();$('lorestatus').textContent=loreSyncState;
        updateStatus();msg('로어북 내부 S/R 항목 동기화를 완료했습니다.');
      }catch(error){msg('로어북 동기화 실패: '+(error?.message||String(error)));}
      finally{btn.disabled=false;}
    };
    $('allowbot').onclick=async()=>{
      const bot=await getBot();currentBot=bot;
      if(!bot?.id){msg('현재 선택된 봇이 없습니다.');return;}
      const keys=new Set([bot.id,bot.name].filter(Boolean));
      draft.allowedBots=draft.allowedBots.some(k=>keys.has(k))?draft.allowedBots.filter(k=>!keys.has(k)):[...draft.allowedBots,bot.id];
      $('bot-summary').textContent=`현재 봇: ${bot.name} · 허용 봇 ${draft.allowedBots.length}개`;
      await commitDraftChanges({quiet:true});
      msg(`현재 봇(${bot.name}) 허용 상태를 저장했습니다.`);
    };

    function formatCssForViewer(css){return String(css||'').replace(/\r\n/g,'\n').replace(/\s*\{\s*/g,' {\n  ').replace(/;\s*/g,';\n  ').replace(/\s*\}\s*/g,'\n}\n').replace(/\n[ \t]*\n/g,'\n').trim();}
    function drawCssDiff(before,after){
      const a=formatCssForViewer(before).split('\n'),b=formatCssForViewer(after).split('\n');
      const freqA=new Map(),freqB=new Map();
      for(let i=0;i<a.length;i++){const x=a[i];const hit=freqA.get(x);freqA.set(x,hit===undefined?i:-1);}
      for(let i=0;i<b.length;i++){const x=b[i];const hit=freqB.get(x);freqB.set(x,hit===undefined?i:-1);}
      const matches=[];for(let i=0;i<a.length;i++){const x=a[i],j=freqB.get(x);if(freqA.get(x)===i&&j>=0)matches.push([i,j]);}
      const tails=[],tailIndices=[],previous=new Array(matches.length).fill(-1);
      for(let i=0;i<matches.length;i++){const t=matches[i][1];let lo=0,hi=tails.length;while(lo<hi){const m=(lo+hi)>>1;if(tails[m]<t)lo=m+1;else hi=m;}if(lo>0)previous[i]=tailIndices[lo-1];tails[lo]=t;tailIndices[lo]=i;}
      const anchors=[];if(tails.length){let k=tailIndices[tails.length-1];while(k>=0){anchors.push(matches[k]);k=previous[k];}anchors.reverse();}
      anchors.unshift([-1,-1]);anchors.push([a.length,b.length]);
      const changesA=[],changesB=[];
      const group=(arr,t,from,to)=>{if(to<=from)return;const prev=arr[arr.length-1];if(prev&&prev[0]===t&&prev[2]===from)prev[2]=to;else arr.push([t,from,to]);};
      for(let z=1;z<anchors.length;z++){const [ai,bi]=anchors[z-1],[aj,bj]=anchors[z];let i=ai+1,j=bi+1;while(i<aj&&j<bj&&a[i]===b[j]){group(changesA,'diff-equal',i,i+1);group(changesB,'diff-equal',j,j+1);i++;j++;}let ae=aj,be=bj;while(ae>i&&be>j&&a[ae-1]===b[be-1]){ae--;be--;}group(changesA,'diff-removed',i,ae);group(changesB,'diff-added',j,be);group(changesA,'diff-equal',ae,aj);group(changesB,'diff-equal',be,bj);if(aj<a.length){group(changesA,'diff-equal',aj,aj+1);group(changesB,'diff-equal',bj,bj+1);}}
      const draw=(id,lines,groups)=>{const el=$(id);el.textContent='';const frag=document.createDocumentFragment();for(const [name,from,to] of groups){const span=document.createElement('span');span.className=name;span.textContent=lines.slice(from,to).join('\n')+'\n';frag.appendChild(span);}el.appendChild(frag);};
      draw('css-before',a,changesA);draw('css-after',b,changesB);
      $('css-before-label').textContent='현재 테마 CSS · '+a.length.toLocaleString()+'줄';
      $('css-after-label').textContent='적용할 테마 CSS · '+b.length.toLocaleString()+'줄';
    }
    async function refreshCssPreview(snapshot=null){
      const x=snapshot||lastCssSnapshot||await scanCss({includeLegacyScope:false});
      lastCssSnapshot=x;
      try{
        cssPlan=await planCssChange(cssChoice,x);drawCssDiff(cssPlan.current,cssPlan.next);
        const title={'install':'설치 / 업데이트','remove':'삭제 / 제거','remove-legacy':'기존 1.1 CSS 정리','restore':'직전 백업 복원','compare':'변경 없이 비교'}[cssChoice];
        $('css-choice-note').textContent='선택: '+title+' · 적용 전까지 실제 CSS는 변경되지 않습니다.';
        $('css-plan-info').textContent=cssPlan.changed?`변경 예정 · 현재 ${fmt(cssPlan.current.length)}자 → 적용 ${fmt(cssPlan.next.length)}자`:'변경할 CSS가 없습니다.';
        $('css-apply').disabled=!cssPlan.changed||cssChoice==='compare';
      }catch(error){cssPlan=null;$('css-apply').disabled=true;$('css-plan-info').textContent='미리보기 불가: '+(error?.message||String(error));drawCssDiff(x.css,x.css);}
    }
    async function scanQuickStatus(){
      if(cssRefreshing)return null;cssRefreshing=true;
      try{
        const x=await scanCss({includeLegacyScope:false}),z=x.report;
        lastCssSnapshot=x;
        const activeKb=Math.round(getActiveBundledCss().length/1024);
        const modeTag=config.fullCssCompat?'전체 호환':'활성 경량 조립';
        const rtNote=runtimeCssStatus==='active'?'런타임 CSS 즉시 적용 중 (새로고침 불필요)':'런타임 주입 미사용/차단 ('+(runtimeCssError||'customCSS 모드')+')';
        const info=z.broken?'관리 마커 손상/중복 발견 — 자동 편집 중지':z.exists?(z.updated?'최신 디자인 CSS가 customCSS에 설치되어 있습니다.':'구버전 CSS가 설치되어 있습니다. 업데이트를 권장합니다.'):'customCSS에는 아직 설치되지 않았습니다.';
        $('scanstatus').textContent=rtNote+' · 활성 CSS 약 '+activeKb+' KB ('+modeTag+')\n'+info+' · 전체 '+fmt(z.oldLength)+'자';
        cssState=z.broken?'bad':z.exists?(z.updated?'good':'stale'):'warn';
        $('css-settings').dataset.state=(runtimeCssStatus==='active'||(z.exists&&!z.broken))?'good':'bad';
        $('css-removal-warning').hidden=!z.exists;
        updateStatus();
        return x;
      }catch(error){
        cssPlan=null;$('css-apply').disabled=true;cssState=runtimeCssStatus==='active'?'good':'unknown';
        $('scanstatus').textContent=(runtimeCssStatus==='active'?'런타임 CSS 적용 중 · ':'')+'DB CSS 검사 불가: '+(error?.message||String(error));
        updateStatus();return null;
      }finally{cssRefreshing=false;}
    }
    async function scan(){
      const x=await scanQuickStatus();
      if(x)await refreshCssPreview(x);
      await refreshHostSettingTitle();
      return x;
    }
    if($('css-settings'))$('css-settings').addEventListener('toggle',()=>{if($('css-settings').open)scan();});
    root.querySelectorAll('[data-css-choice]').forEach(b=>b.onclick=async()=>{cssChoice=b.dataset.cssChoice;root.querySelectorAll('[data-css-choice]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));await refreshCssPreview();});
    root.querySelectorAll('[data-css-scan]').forEach(b=>b.onclick=()=>{lastCssSnapshot=null;scan();});
    $('css-expand').onclick=()=>{const box=$('css-diff'),ex=box.dataset.expanded==='true';box.dataset.expanded=String(!ex);$('css-expand').setAttribute('aria-expanded',String(!ex));$('css-expand').textContent=ex?'확대':'축소';};
    $('css-apply').onclick=async()=>{
      if(!cssPlan||cssChoice==='compare'||!cssPlan.changed)return;
      if(!window.confirm('선택한 CSS 변경 작업을 customCSS에 적용할까요?'))return;
      const b=$('css-apply');b.disabled=true;
      try{
        const result=await commitCssPlan(cssPlan);msg(result);lastCssSnapshot=null;await refreshHostSettingTitle();
        const reloading=await closePanelsAndReload();
        if(!reloading){await scan();const w='CSS 저장 완료. 호스트 보안상 자동 새로고침이 차단되어 F5를 눌러주세요.';msg(w);$('css-plan-info').textContent=w;openReloadModal(w+'\n\n키보드 F5를 누르거나 RisuAI / PocketRisu를 재시작해 주세요.');}
      }catch(error){msg('CSS 변경 실패: '+(error?.message||String(error)));await scan();}
      finally{b.disabled=false;}
    };

    // 3-Step Simple Wizard logic
    function wizardNotice(message){if($('cnui-wizard').hidden)return;const f=$('wizard-feedback');f.textContent=message;f.hidden=false;}
    function showWizardStep(step){
      $('wizard-feedback').hidden=true;
      wizardStep=Math.max(0,Math.min(wizardSteps.length-1,step));
      wizardSteps.forEach((el,i)=>{el.hidden=i!==wizardStep;});
      root.querySelectorAll('[data-wizard-progress]').forEach((el,i)=>{el.dataset.active=i<=wizardStep?'true':'false';});
      $('wizard-back').hidden=wizardStep===0;
      $('wizard-next').hidden=wizardStep===wizardSteps.length-1;
      $('wizard-finish').hidden=wizardStep!==wizardSteps.length-1;
      $('wizard-cancel').textContent=wizardStep===0?'건너뛰기':'취소';
      $('wizard-counter').textContent=`${wizardStep+1} / ${wizardSteps.length} 단계`;
    }
    function openWizard(){
      wizardDraft={enabled:true,mode:draft.mode==='manual'?'manual':'all',ultraLight:!!draft.ultraLight,cats:{streaming:true,community_social:true,messenger:true,mobile:true,commerce:true,portal:true,adult:true}};
      $('wizard-enabled').checked=true;$('wizard-mode').value=wizardDraft.mode;$('wizard-ultralight').checked=wizardDraft.ultraLight;
      showWizardStep(0);$('cnui-wizard').hidden=false;
    }
    async function dismissWizard(state='dismissed'){
      const rec={state,at:new Date().toISOString()};
      try{await API.pluginStorage.setItem(ONBOARDING_KEY,rec);cachedOnboardingState=rec;await refreshHostSettingTitle();}
      catch(error){wizardNotice('마법사 상태 저장 실패: '+(error?.message||error));return false;}
      $('cnui-wizard').hidden=true;wizardDraft=null;return true;
    }
    root.querySelectorAll('[data-open-wizard]').forEach(b=>b.onclick=()=>openWizard());
    $('wizard-close').onclick=()=>dismissWizard();
    $('wizard-cancel').onclick=()=>dismissWizard();
    $('wizard-back').onclick=()=>showWizardStep(wizardStep-1);
    $('wizard-next').onclick=async()=>{
      if(wizardStep===0){
        const checkedHost=root.querySelector('input[name="wizard-host"]:checked');
        if(checkedHost && hostDetection.kind==='unknown'){
          hostPreference=checkedHost.value;
          try{await API.pluginStorage.setItem(CNUI_HOST_PREF_KEY,hostPreference);}catch{}
          updateHostPanel();
        }
      }
      showWizardStep(wizardStep+1);
    };
    $('wizard-finish').onclick=async()=>{
      const btn=$('wizard-finish');btn.disabled=true;
      try{
        if(activeHost().kind==='unknown'){
          const checkedHost=root.querySelector('input[name="wizard-host"]:checked');
          if(checkedHost){hostPreference=checkedHost.value;try{await API.pluginStorage.setItem(CNUI_HOST_PREF_KEY,hostPreference);}catch{}}
        }
        config.enabled=!!$('wizard-enabled').checked;
        config.mode=$('wizard-mode').value||'all';
        config.ultraLight=!!$('wizard-ultralight').checked;
        root.querySelectorAll('[data-wizard-cat]').forEach(el=>setCategoryPresetOn(config,el.dataset.wizardCat,el.checked));
        syncGroupSelections();
        invalidateDisplayCache();
        await API.pluginStorage.setItem('cnui.settings',config);
        draft=cloneConfig(config);
        if(activeHost().kind==='pocketrisu')pocketLoreSessionConsent=true;
        const notes=[];
        let needsReloadAfter=false;
        if(activeHost().kind!=='unknown'){
          try{
            const cssRes=await autoInstallCss({userConfirmed:true});
            notes.push('CSS: '+cssRes.message);
            if(cssRes.needsReload||cssRes.mode==='customCSS')needsReloadAfter=true;
          }catch(e){notes.push('CSS 자동 설치 보류: '+(e?.message||e));}
          try{const loreRes=await installOrUpgradeLoreModule({userConfirmed:true});notes.push('로어북: '+loreRes.message);}
          catch(e){notes.push('로어북 자동 설치 보류: '+(e?.message||e));}
        }else{
          if(config.enabled&&config.autoRuntimeCss){const rt=await applyRuntimeStyle();notes.push(rt.ok?'런타임 CSS 적용됨':'실행 환경 미확인으로 DB 설치 보류');}
        }
        await dismissWizard('completed');
        syncUiFromDraft();
        lastCssSnapshot=null;
        await scanQuickStatus();
        const summary='초기 설정 완료!\n'+notes.join('\n');
        if(needsReloadAfter){
          openReloadModal(summary);
          msg('초기 설정 완료! 새로고침(F5)을 실행해 주세요.');
        }else{
          msg('초기 설정 완료! 새로고침 없이 바로 사용할 수 있습니다.');
        }
      }finally{btn.disabled=false;}
    };

    // Version-once manual modal
    function openManual(){$('cnui-manual-modal').hidden=false;}
    async function closeManual(){
      try{await API.pluginStorage.setItem(CNUI_MANUAL_KEY,VERSION);cachedManualSeen=VERSION;}catch{}
      $('cnui-manual-modal').hidden=true;
    }
    $('open-manual-btn').onclick=openManual;
    $('manual-close-top').onclick=closeManual;
    $('manual-confirm').onclick=closeManual;

    $('resetsettings').onclick=async()=>{
      if(!window.confirm('창냄의 모든 설정을 초기값으로 되돌릴까요? (사용자 CSS와 로어북 데이터는 유지됩니다.)'))return;
      try{
        config=defaults();
        draft=cloneConfig(config);
        invalidateDisplayCache();
        await API.pluginStorage.setItem('cnui.settings',config);
        await API.pluginStorage.removeItem(ONBOARDING_KEY);
        await API.pluginStorage.removeItem(CNUI_MANUAL_KEY);
        cachedOnboardingState=null;
        cachedManualSeen='';
        await removeRuntimeStyle();
        await refreshHostSettingTitle();
        syncUiFromDraft();
        lastCssSnapshot=null;
        await scanQuickStatus();
        msg('설정을 초기화했습니다. 다시 설정창을 열면 간편 마법사가 실행됩니다.');
      }catch(error){msg('초기화 실패: '+(error?.message||error));}
    };

    function applyOpenModals(opts,state){
      if(opts.openReloadAfter){
        openReloadModal(opts.reloadReason||'');
      }else if(state.isFirstRun && !opts.suppressWizard){
        openWizard();
      }else if(!state.isFirstRun && state.manualSeen!==VERSION && !opts.suppressManual){
        openManual();
      }
    }

    settingsMounted=true;
    settingsApi={
      reopen(opts,state){
        draft=cloneConfig(config);
        syncUiFromDraft();
        applyOpenModals(opts,state);
      },
      scanQuickStatus
    };

    syncUiFromDraft();
    await API.showContainer('fullscreen');
    applyOpenModals(options,{isFirstRun,manualSeen});
    scanQuickStatus().catch(()=>{});
  }
