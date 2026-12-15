  // RisuPotify 4종 화면 테마 팔레트 & Zero-Lag 단일 골격 설정창 CSS
  // - 지원 테마: 리스포티파이(spotify) · 장미서재(briar) · 백합정원(lily) · 블랙앤화이트(bw)
  // - 테마 전환 시 :root 변수 스타일 태그만 O(1) 교체 (0ms, 전체 DOM 파기·재파싱 0회)
  const CNUI_UI_THEME_ORDER = Object.freeze(['spotify', 'briar', 'lily', 'bw']);

  const CNUI_UI_THEMES = Object.freeze({
    spotify: Object.freeze({
      id: 'spotify',
      name: '리스포티파이 (기본)',
      bg: '#000000',
      overlayBg: 'rgba(0, 0, 0, 0.88)',
      surface: '#121212',
      surfaceAlt: '#181818',
      surfaceElevated: '#242424',
      surfaceHover: '#2A2A2A',
      insetBg: '#1B1B1B',
      selectBg: '#2A2A2A',
      selectHover: '#333333',
      border: '#282828',
      outlineBorder: '#727272',
      accent: '#1ED760',
      accentHover: '#3BE477',
      accentText: '#000000',
      accentBright: '#1ED760',
      whiteBtnBg: '#FFFFFF',
      whiteBtnText: '#000000',
      textPrimary: '#FFFFFF',
      textSecondary: '#B3B3B3',
      textMuted: '#8A8A8A',
      switchTrackOff: '#535353',
      switchKnob: '#FFFFFF',
      switchKnobOn: '#FFFFFF',
      danger: '#F15E6C',
      dangerBg: '#2C1417',
      dangerBorder: '#733135',
      dangerText: '#F9C4C4',
      warn: '#FFA42B',
      warnBg: '#2B2112',
      warnBorder: '#6E5528',
      warnText: '#F7DDA9',
      okBg: '#12291A',
      okBorder: '#245B39',
      okText: '#BEEFD0',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif'
    }),
    briar: Object.freeze({
      id: 'briar',
      name: '장미서재',
      bg: '#0F1512',
      overlayBg: 'rgba(6, 10, 8, 0.88)',
      surface: '#171E1B',
      surfaceAlt: '#1F2823',
      surfaceElevated: '#25302B',
      surfaceHover: '#2B3A32',
      insetBg: '#1C2420',
      selectBg: '#25302B',
      selectHover: '#2B3A32',
      border: 'rgba(158, 139, 105, 0.28)',
      outlineBorder: 'rgba(158, 139, 105, 0.44)',
      accent: '#6D604B',
      accentHover: '#7E6F58',
      accentText: '#F5F1EA',
      accentBright: '#9E8B69',
      whiteBtnBg: '#BFB5A5',
      whiteBtnText: '#121815',
      textPrimary: '#D9D3C8',
      textSecondary: '#ABA090',
      textMuted: '#968F80',
      switchTrackOff: '#36423B',
      switchKnob: '#D9D3C8',
      switchKnobOn: '#E8E1D6',
      danger: '#A65E64',
      dangerBg: '#25181A',
      dangerBorder: '#6E3E43',
      dangerText: '#D8A8AE',
      warn: '#A88B56',
      warnBg: '#241F15',
      warnBorder: '#635232',
      warnText: '#D9D0BE',
      okBg: '#1B2821',
      okBorder: '#4B6452',
      okText: '#CBD3CA',
      fontFamily: '"Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", system-ui, "Segoe UI", sans-serif'
    }),
    lily: Object.freeze({
      id: 'lily',
      name: '백합정원',
      bg: '#111715',
      overlayBg: 'rgba(6, 10, 8, 0.88)',
      surface: '#18211E',
      surfaceAlt: '#1F2B27',
      surfaceElevated: '#25332E',
      surfaceHover: '#2B3D36',
      insetBg: '#1C2622',
      selectBg: '#25332E',
      selectHover: '#2B3D36',
      border: 'rgba(126, 169, 146, 0.26)',
      outlineBorder: 'rgba(126, 169, 146, 0.42)',
      accent: '#466D5B',
      accentHover: '#537F6B',
      accentText: '#F2F7F4',
      accentBright: '#7EA992',
      whiteBtnBg: '#B8C5BD',
      whiteBtnText: '#111715',
      textPrimary: '#D8DFD9',
      textSecondary: '#A2B1A9',
      textMuted: '#8A9D93',
      switchTrackOff: '#34433D',
      switchKnob: '#D8DFD9',
      switchKnobOn: '#E4EBE6',
      danger: '#A6636B',
      dangerBg: '#25181A',
      dangerBorder: '#6E3F45',
      dangerText: '#D8A8AE',
      warn: '#A89A68',
      warnBg: '#232117',
      warnBorder: '#5F573B',
      warnText: '#D8D6C8',
      okBg: '#192923',
      okBorder: '#456958',
      okText: '#C8D6CE',
      fontFamily: '"Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", system-ui, "Segoe UI", sans-serif'
    }),
    bw: Object.freeze({
      id: 'bw',
      name: '블랙앤화이트',
      bg: '#0A0A0A',
      overlayBg: 'rgba(0, 0, 0, 0.88)',
      surface: '#121212',
      surfaceAlt: '#1A1A1A',
      surfaceElevated: '#242424',
      surfaceHover: '#2E2E2E',
      insetBg: '#171717',
      selectBg: '#222222',
      selectHover: '#2C2C2C',
      border: 'rgba(255, 255, 255, 0.16)',
      outlineBorder: 'rgba(255, 255, 255, 0.34)',
      accent: '#E6E6E6',
      accentHover: '#FFFFFF',
      accentText: '#0A0A0A',
      accentBright: '#EAEAEA',
      whiteBtnBg: '#E6E6E6',
      whiteBtnText: '#0A0A0A',
      textPrimary: '#F0F0F0',
      textSecondary: '#A8A8A8',
      textMuted: '#8C8C8C',
      switchTrackOff: '#444444',
      switchKnob: '#D4D4D4',
      switchKnobOn: '#0A0A0A',
      danger: '#D4D4D4',
      dangerBg: '#1D1D1D',
      dangerBorder: '#6E6E6E',
      dangerText: '#F0F0F0',
      warn: '#D0D0D0',
      warnBg: '#1C1C1C',
      warnBorder: '#5A5A5A',
      warnText: '#E6E6E6',
      okBg: '#1A1A1A',
      okBorder: '#5C5C5C',
      okText: '#ECECEC',
      fontFamily: '"Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", system-ui, "Segoe UI", sans-serif'
    })
  });

  function resolveCnuiUiTheme(cfg){
    const id = cfg && typeof cfg.uiTheme === 'string' ? cfg.uiTheme : 'spotify';
    return CNUI_UI_THEMES[id] || CNUI_UI_THEMES.spotify;
  }

  function buildCnuiThemeVarsCss(themeArg){
    const T = themeArg && typeof themeArg === 'object' ? Object.assign({}, CNUI_UI_THEMES.spotify, themeArg) : CNUI_UI_THEMES.spotify;
    return `:root{color-scheme:dark;--cn-bg:${T.bg};--cn-overlay:${T.overlayBg};--cn-surface:${T.surface};--cn-surface-alt:${T.surfaceAlt};--cn-surface-elev:${T.surfaceElevated};--cn-surface-hover:${T.surfaceHover};--cn-inset:${T.insetBg};--cn-select:${T.selectBg};--cn-select-hover:${T.selectHover};--cn-border:${T.border};--cn-outline:${T.outlineBorder};--cn-accent:${T.accent};--cn-accent-hover:${T.accentHover};--cn-accent-text:${T.accentText};--cn-accent-bright:${T.accentBright};--cn-white-bg:${T.whiteBtnBg};--cn-white-text:${T.whiteBtnText};--cn-text:${T.textPrimary};--cn-text-sub:${T.textSecondary};--cn-text-muted:${T.textMuted};--cn-sw-off:${T.switchTrackOff};--cn-sw-knob:${T.switchKnob};--cn-sw-knob-on:${T.switchKnobOn||T.switchKnob};--cn-danger:${T.danger};--cn-danger-bg:${T.dangerBg};--cn-danger-border:${T.dangerBorder};--cn-danger-text:${T.dangerText};--cn-warn:${T.warn};--cn-warn-bg:${T.warnBg};--cn-warn-border:${T.warnBorder};--cn-warn-text:${T.warnText};--cn-ok-bg:${T.okBg};--cn-ok-border:${T.okBorder};--cn-ok-text:${T.okText};--cn-font:${T.fontFamily};}`;
  }

  const CNUI_SETTINGS_CORE_CSS =
    '*{box-sizing:border-box}' +
    'html,body{margin:0;padding:0;min-height:100%;background:var(--cn-surface);color:var(--cn-text);font-family:var(--cn-font);font-size:14px;line-height:1.55;overflow-x:hidden;-webkit-font-smoothing:antialiased;overflow-wrap:break-word}' +
    '#cnui-settings-root [hidden]{display:none!important}' +
    '#cnui-settings-root button,#cnui-settings-root select,#cnui-settings-root input,#cnui-settings-root textarea{font-family:var(--cn-font)}' +
    '#cnui-settings-root button{cursor:pointer;touch-action:manipulation}' +
    '#cnui-settings-root button:disabled{opacity:.45;cursor:not-allowed}' +
    '#cnui-settings-root button:focus-visible,#cnui-settings-root select:focus-visible,#cnui-settings-root input:focus-visible,#cnui-settings-root textarea:focus-visible,#cnui-settings-root summary:focus-visible{outline:2px solid var(--cn-text);outline-offset:2px}' +
    '.cn-sp-page{background:var(--cn-surface);min-height:100vh;width:100%;padding:calc(clamp(16px,3vw,32px) + env(safe-area-inset-top,0px)) clamp(12px,3vw,28px) calc(104px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center}' +
    '.cn-sp-shell{width:min(100%,800px);display:flex;flex-direction:column;gap:22px}' +
    '.cn-sp-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-bottom:4px}' +
    '.cn-sp-title-wrap{display:flex;align-items:flex-start;gap:12px;min-width:0;flex:1 1 320px;max-width:100%}' +
    '.cn-sp-title-meta,.cn-sp-title-wrap>div:not(.cn-crest){min-width:0;flex:1}' +
    '.cn-crest{width:38px;height:38px;border-radius:9999px;background:var(--cn-bg);border:1px solid var(--cn-border);display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden}' +
    '.cn-sp-title-wrap h1{margin:0;font-size:26px;font-weight:800;letter-spacing:-.03em;line-height:1.2;color:var(--cn-text);word-break:keep-all}' +
    '.cn-sp-title-sub{font-size:13px;color:var(--cn-text-sub);margin-top:5px;line-height:1.45;word-break:keep-all}' +
    '.cn-sp-header-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;flex:0 1 auto;max-width:100%}' +
    '.cn-sp-header-actions button{white-space:nowrap}' +
    '.cn-sp-tabs{display:flex;gap:8px;flex-wrap:wrap;border-bottom:1px solid var(--cn-border);padding-bottom:14px}' +
    '.cn-subtabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}' +
    '.cn-sp-section{display:flex;flex-direction:column;gap:14px;padding-bottom:6px}' +
    '.cn-sp-sec-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0;font-size:16px;font-weight:800;letter-spacing:-.01em;color:var(--cn-text)}' +
    '.cn-sp-sec-head-left{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.cn-sp-badge{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:4px;background:var(--cn-accent);color:var(--cn-accent-text);font-size:11px;font-weight:800;line-height:1.3;white-space:nowrap;flex-shrink:0}' +
    '.cn-sp-badge.muted{background:var(--cn-surface-elev);color:var(--cn-text-sub)}' +
    '.cn-sp-badge.ok{background:var(--cn-ok-bg);border:1px solid var(--cn-ok-border);color:var(--cn-ok-text)}' +
    '.cn-sp-badge.warn{background:var(--cn-warn-bg);border:1px solid var(--cn-warn-border);color:var(--cn-warn-text)}' +
    '.cn-sp-badge.bad{background:var(--cn-danger-bg);border:1px solid var(--cn-danger-border);color:var(--cn-danger-text)}' +
    '.cn-sp-row{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:44px}' +
    '.cn-sp-row-text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}' +
    '.cn-sp-row-title{font-size:14px;font-weight:600;color:var(--cn-text);line-height:1.4}' +
    '.cn-sp-row-desc{font-size:13px;color:var(--cn-text-sub);line-height:1.45;word-break:keep-all}' +
    '.cn-sp-row-ctrl{display:flex;align-items:center;gap:8px;flex-shrink:0;flex-wrap:wrap;justify-content:flex-end}' +
    '.cn-sp-inset{background:var(--cn-inset);border:1px solid var(--cn-border);border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:12px}' +
    '.cn-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;min-width:44px;max-width:100%;padding:9px 16px;border-radius:9999px;border:1px solid transparent;background:var(--cn-surface-elev);color:var(--cn-text);font-size:13.5px;font-weight:700;line-height:1.25;text-decoration:none;cursor:pointer;touch-action:manipulation}' +
    '.cn-btn:hover:not(:disabled){background:var(--cn-surface-hover)}' +
    '.cn-btn.primary{background:var(--cn-accent);border-color:var(--cn-accent);color:var(--cn-accent-text)}' +
    '.cn-btn.primary:hover:not(:disabled){background:var(--cn-accent-hover);border-color:var(--cn-accent-hover)}' +
    '.cn-btn.active{background:var(--cn-white-bg);border-color:var(--cn-white-bg);color:var(--cn-white-text)}' +
    '.cn-btn.active:hover:not(:disabled){opacity:.92}' +
    '.cn-btn.danger{background:var(--cn-danger-bg);border-color:var(--cn-danger-border);color:var(--cn-danger-text)}' +
    '.cn-btn.danger:hover:not(:disabled){border-color:var(--cn-danger)}' +
    '.cn-btn.warn{background:var(--cn-warn-bg);border-color:var(--cn-warn-border);color:var(--cn-warn-text)}' +
    '.cn-btn.warn:hover:not(:disabled){border-color:var(--cn-warn)}' +
    '.cn-btn.sm{min-height:36px;padding:6px 12px;font-size:12.5px}' +
    '.cn-btn.full{width:100%}' +
    '.cn-sp-outline-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;min-width:44px;max-width:100%;padding:8px 15px;border-radius:9999px;border:1px solid var(--cn-outline);background:transparent;color:var(--cn-text);font-size:13px;font-weight:700;line-height:1.2;cursor:pointer;touch-action:manipulation}' +
    '.cn-sp-outline-btn:hover:not(:disabled){border-color:var(--cn-text);background:var(--cn-surface-hover)}' +
    '.cn-sp-outline-btn.danger{border-color:var(--cn-danger-border);color:var(--cn-danger-text)}' +
    '.cn-sp-outline-btn.danger:hover:not(:disabled){border-color:var(--cn-danger);background:var(--cn-danger-bg)}' +
    '.cn-sp-outline-btn.warn{border-color:var(--cn-warn-border);color:var(--cn-warn-text)}' +
    '.cn-sp-outline-btn.warn:hover:not(:disabled){border-color:var(--cn-warn);background:var(--cn-warn-bg)}' +
    '.cn-sp-outline-btn.sm{min-height:36px;padding:6px 12px;font-size:12.5px}' +
    '.cn-sp-outline-btn[aria-pressed="true"]{background:var(--cn-white-bg);border-color:var(--cn-white-bg);color:var(--cn-white-text)}' +
    '.cn-sp-select{min-height:40px;min-width:170px;max-width:290px;padding:8px 12px;border-radius:6px;border:1px solid var(--cn-border);background:var(--cn-select);color:var(--cn-text);font-size:13px;font-weight:500;cursor:pointer;touch-action:manipulation}' +
    '.cn-sp-select.full{max-width:100%;width:100%}' +
    '.cn-sp-select:hover{background:var(--cn-select-hover)}' +
    '.cn-sp-switch{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:52px;min-height:44px;cursor:pointer;flex-shrink:0;user-select:none;touch-action:manipulation}' +
    '.cn-sp-switch input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}' +
    '.cn-sp-switch-track{width:46px;height:24px;border-radius:9999px;background:var(--cn-sw-off);padding:2px;display:flex;align-items:center;justify-content:flex-start}' +
    '.cn-sp-switch-thumb{width:20px;height:20px;border-radius:9999px;background:var(--cn-sw-knob);display:block}' +
    '.cn-sp-switch input:checked + .cn-sp-switch-track{background:var(--cn-accent);justify-content:flex-end}' +
    '.cn-sp-switch input:checked + .cn-sp-switch-track .cn-sp-switch-thumb{background:var(--cn-sw-knob-on)}' +
    '.cn-field{display:flex;flex-direction:column;gap:6px;width:100%}' +
    '.cn-field label{font-size:13px;font-weight:600;color:var(--cn-text)}' +
    '.cn-hint{font-size:12.5px;color:var(--cn-text-sub);line-height:1.5;word-break:keep-all;margin:0}' +
    '.cn-input,.cn-textarea{width:100%;min-height:42px;padding:9px 13px;border-radius:8px;border:1px solid var(--cn-border);background:var(--cn-surface-elev);color:var(--cn-text);font-size:13.5px;line-height:1.4;touch-action:manipulation}' +
    '.cn-input[readonly]{background:var(--cn-surface-alt);color:var(--cn-text-sub);cursor:default;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px}' +
    '.cn-textarea{min-height:76px;resize:vertical;font-size:12.5px;line-height:1.5}' +
    '.cn-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
    '.cn-row-between{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between}' +
    '.cn-divider{border:0;border-top:1px solid var(--cn-border);margin:4px 0}' +
    '.cn-status-bar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
    '.cn-status-tile{background:var(--cn-surface-alt);border:1px solid var(--cn-border);border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:4px;min-width:0}' +
    '.cn-status-tile-label{font-size:11.5px;color:var(--cn-text-muted);font-weight:600}' +
    '.cn-status-tile-val{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--cn-text)}' +
    '.cn-status-dot{width:8px;height:8px;border-radius:9999px;background:var(--cn-text-muted);flex-shrink:0}' +
    '[data-state="good"] .cn-status-dot{background:var(--cn-accent-bright)}' +
    '[data-state="warn"] .cn-status-dot{background:var(--cn-warn)}' +
    '[data-state="bad"] .cn-status-dot{background:var(--cn-danger)}' +
    '.cn-status-box{background:var(--cn-bg);border:1px solid var(--cn-border);border-radius:8px;padding:11px 13px;font-size:12.5px;line-height:1.6;color:var(--cn-text-sub);white-space:pre-line;overflow-wrap:break-word}' +
    '.cn-status-box:empty{display:none}' +
    '.cn-notice-warn{padding:11px 14px;border-radius:10px;background:var(--cn-warn-bg);border:1px solid var(--cn-warn-border);color:var(--cn-warn-text);font-size:13px;line-height:1.55;word-break:keep-all}' +
    '.cn-guide{background:var(--cn-surface-alt);border:1px solid var(--cn-border);border-radius:10px;padding:12px 14px;font-size:13px;line-height:1.65;color:var(--cn-text-sub);white-space:pre-line}' +
    '.cn-details{background:var(--cn-inset);border:1px solid var(--cn-border);border-radius:12px;padding:12px 16px}' +
    '.cn-details > summary{cursor:pointer;min-height:42px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14.5px;font-weight:700;color:var(--cn-text);list-style:none;touch-action:manipulation}' +
    '.cn-details > summary::-webkit-details-marker{display:none}' +
    '.cn-details > summary:after{content:"펼치기 ▾";font-size:12px;color:var(--cn-text-sub);font-weight:600}' +
    '.cn-details[open] > summary:after{content:"접기 ▴"}' +
    '.cn-details-body{display:flex;flex-direction:column;gap:12px;padding-top:12px;border-top:1px solid var(--cn-border);margin-top:8px}' +
    '.cn-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
    '.cn-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}' +
    '.cn-grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;align-items:end}' +
    '.cn-platform-list{display:flex;flex-direction:column;gap:0}' +
    '.cn-platform-line{display:grid;grid-template-columns:minmax(180px,1fr) auto;padding:10px 0;gap:8px 14px;border-top:1px solid var(--cn-border);align-items:center}' +
    '.cn-platform-line:first-of-type{border-top:0;padding-top:2px}' +
    '.cn-platform-line.cn-unavailable{opacity:.5}' +
    '.cn-platform-primary{display:flex;gap:10px;align-items:center;min-width:0;cursor:pointer}' +
    '.cn-platform-primary input{width:17px;height:17px;accent-color:var(--cn-accent);flex-shrink:0}' +
    '.cn-platform-name{display:flex;align-items:center;gap:8px;min-width:0;font-size:13.5px;font-weight:600;color:var(--cn-text)}' +
    '.cn-platform-name>span{min-width:0;overflow-wrap:break-word}' +
    '.cn-platform-primary small{display:block;color:var(--cn-text-muted);font-size:11.5px}' +
    '.cn-platform-flags{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px 12px}' +
    '.cn-platform-flags label{display:inline-flex;align-items:center;gap:6px;color:var(--cn-text-sub);font-size:12px;cursor:pointer}' +
    '.cn-platform-flags input{accent-color:var(--cn-accent)}' +
    '.cn-custom-fields{grid-column:1 / -1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;background:var(--cn-surface-alt);border:1px solid var(--cn-border);border-radius:8px;padding:10px}' +
    '.cn-custom-fields label{font-size:11.5px;color:var(--cn-text-sub);display:flex;flex-direction:column;gap:4px}' +
    '.cn-custom-fields input{width:100%;min-height:36px;border-radius:6px;border:1px solid var(--cn-border);background:var(--cn-bg);color:var(--cn-text);padding:6px 9px;font-size:12.5px}' +
    '.cn-name-warning{grid-column:1 / -1;font-size:11.5px;color:var(--cn-warn-text)}' +
    '.cn-nested-box{margin-top:8px;padding:12px;border:1px solid var(--cn-border);border-radius:8px;background:var(--cn-surface-alt);display:flex;flex-direction:column;gap:10px}' +
    '.cn-lore-toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
    '.cn-lore-search{flex:1 1 200px;min-height:40px;border:1px solid var(--cn-border);background:var(--cn-surface-elev);color:var(--cn-text);border-radius:8px;padding:7px 12px;font-size:13px}' +
    '.cn-lore-list{max-height:380px;overflow-y:auto;border:1px solid var(--cn-border);border-radius:8px;background:var(--cn-bg);padding:8px;display:flex;flex-direction:column;gap:6px}' +
    '.cn-lore-entry{border:1px solid var(--cn-border);border-radius:8px;background:var(--cn-surface-alt)}' +
    '.cn-lore-entry > summary{cursor:pointer;padding:8px 11px;font-size:12.5px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;list-style:none;color:var(--cn-text)}' +
    '.cn-lore-entry > summary::-webkit-details-marker{display:none}' +
    '.cn-lore-tag{font-size:10.5px;font-weight:800;padding:2px 6px;border-radius:4px;background:var(--cn-surface-elev);color:var(--cn-text)}' +
    '.cn-lore-tag.kind-r{background:var(--cn-ok-bg);color:var(--cn-ok-text)}' +
    '.cn-lore-tag.off{background:var(--cn-danger-bg);color:var(--cn-danger-text)}' +
    '.cn-lore-body{padding:10px 12px;border-top:1px solid var(--cn-border);font-size:12px;color:var(--cn-text-sub)}' +
    '.cn-lore-body pre{margin:6px 0 0;white-space:pre-wrap;word-break:break-word;background:var(--cn-bg);padding:9px;border-radius:6px;max-height:200px;overflow:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.55}' +
    '.cn-css-choices{display:flex;gap:6px;flex-wrap:wrap}' +
    '.cn-css-diff{border:1px solid var(--cn-border);border-radius:10px;overflow:hidden;background:var(--cn-bg)}' +
    '.cn-css-diff-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:9px 12px;background:var(--cn-surface-alt);border-bottom:1px solid var(--cn-border)}' +
    '.cn-css-diff-columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:220px}' +
    '.cn-css-diff-pane{min-width:0;display:flex;flex-direction:column}' +
    '.cn-css-diff-pane+.cn-css-diff-pane{border-left:1px solid var(--cn-border)}' +
    '.cn-css-pane-head{padding:8px 12px;color:var(--cn-text);background:var(--cn-surface);font-weight:700;font-size:12px;border-bottom:1px solid var(--cn-border)}' +
    '.cn-css-code{margin:0;padding:10px;white-space:pre;overflow:auto;max-height:260px;height:260px;font:11px/1.55 ui-monospace,Consolas,monospace;color:var(--cn-text-sub)}' +
    '.cn-css-code .diff-removed{display:block;background:var(--cn-danger-bg);color:var(--cn-danger-text)}' +
    '.cn-css-code .diff-added{display:block;background:var(--cn-ok-bg);color:var(--cn-ok-text)}' +
    '.cn-css-code .diff-equal{display:block}' +
    '.cn-css-diff[data-expanded="true"]{position:fixed;inset:12px;z-index:6000;display:flex;flex-direction:column}' +
    '.cn-css-diff[data-expanded="true"] .cn-css-diff-columns{flex:1;min-height:0}' +
    '.cn-css-diff[data-expanded="true"] .cn-css-code{max-height:none;height:100%}' +
    '.cn-nai-item{border:1px solid var(--cn-border);border-radius:10px;background:var(--cn-surface-alt);padding:12px 14px;display:flex;flex-direction:column;gap:8px}' +
    '.cn-nai-subtabs{display:flex;gap:8px;flex-wrap:wrap;padding:6px;border-radius:12px;background:var(--cn-inset);border:1px solid var(--cn-border);margin-bottom:16px}' +
    '.cn-nai-subtab{flex:1 1 140px;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:8px 14px;border-radius:9999px;border:1px solid transparent;background:transparent;color:var(--cn-text-sub);font-size:13px;font-weight:700;cursor:pointer;touch-action:manipulation}' +
    '.cn-nai-subtab:hover:not(.active){background:var(--cn-surface-hover);color:var(--cn-text)}' +
    '.cn-nai-subtab.active{background:var(--cn-accent);border-color:var(--cn-accent);color:var(--cn-accent-text)}' +
    '.cn-nai-subtab .cn-sp-badge{font-size:10.5px;padding:1px 6px}' +
    '.cn-nai-subtab.active .cn-sp-badge{background:rgba(0,0,0,.22);color:var(--cn-accent-text)}' +
    '.cn-chip-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
    '.cn-tag-chip{display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:4px 10px;border-radius:9999px;border:1px solid var(--cn-border);background:var(--cn-surface-elev);color:var(--cn-text-sub);font-size:12px;font-weight:600;cursor:pointer;touch-action:manipulation}' +
    '.cn-tag-chip:hover{border-color:var(--cn-outline);color:var(--cn-text)}' +
    '.cn-tag-chip.active{background:var(--cn-ok-bg);border-color:var(--cn-accent-bright);color:var(--cn-ok-text)}' +
    '.cn-outfit-strip{display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
    '.cn-outfit-pill{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:5px 11px;border-radius:9999px;border:1px solid var(--cn-border);background:var(--cn-surface-elev);color:var(--cn-text-sub);font-size:12px;font-weight:700;cursor:pointer;touch-action:manipulation}' +
    '.cn-outfit-pill:hover{border-color:var(--cn-outline);color:var(--cn-text)}' +
    '.cn-outfit-pill.active{background:var(--cn-white-bg);border-color:var(--cn-white-bg);color:var(--cn-white-text)}' +
    '.cn-outfit-pill.is-default:not(.active){border-color:var(--cn-accent-bright);color:var(--cn-text)}' +
    '.cn-outfit-dot{width:7px;height:7px;border-radius:9999px;background:var(--cn-accent-bright);flex-shrink:0;display:inline-block}' +
    '.cn-outfit-pill.active .cn-outfit-dot{background:var(--cn-accent)}' +
    '.cn-outfit-del{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:9999px;border:0;background:rgba(0,0,0,.22);color:inherit;font-size:11px;font-weight:800;line-height:1;padding:0;margin-left:2px;cursor:pointer}' +
    '.cn-outfit-editor{background:var(--cn-bg);border:1px solid var(--cn-border);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:8px}' +
    '.cn-gal-pane{background:var(--cn-inset);border:1px solid var(--cn-border);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:12px}' +
    '.cn-gal-cats,.cn-gal-subplats{display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
    '.cn-gal-pill{display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:4px 11px;border-radius:9999px;border:1px solid var(--cn-border);background:var(--cn-surface-elev);color:var(--cn-text-sub);font-size:12px;font-weight:700;cursor:pointer;touch-action:manipulation}' +
    '.cn-gal-pill:hover{border-color:var(--cn-outline);color:var(--cn-text)}' +
    '.cn-gal-pill.active{background:var(--cn-accent);border-color:var(--cn-accent);color:var(--cn-accent-text)}' +
    '.cn-gal-pill small{opacity:.82;font-size:11px;font-weight:600}' +
    '.cn-gal-stage{background:var(--cn-bg);border:1px solid var(--cn-border);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}' +
    '.cn-gal-stage-view{position:relative;min-height:240px;max-height:460px;background:var(--cn-bg);display:flex;align-items:center;justify-content:center;padding:12px 48px}' +
    '.cn-gal-stage-view img{max-width:100%;max-height:436px;width:auto;height:auto;object-fit:contain;border-radius:8px;display:block}' +
    '.cn-gal-nav-btn{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:44px;border-radius:10px;border:1px solid var(--cn-outline);background:var(--cn-surface-elev);color:var(--cn-text);font-size:20px;font-weight:800;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation}' +
    '.cn-gal-nav-btn:hover:not(:disabled){background:var(--cn-surface-hover);border-color:var(--cn-text)}' +
    '.cn-gal-nav-btn.prev{left:8px}' +
    '.cn-gal-nav-btn.next{right:8px}' +
    '.cn-gal-stage-counter{position:absolute;right:10px;bottom:8px;padding:2px 8px;border-radius:9999px;background:var(--cn-surface-elev);border:1px solid var(--cn-border);color:var(--cn-text-sub);font-size:11px;font-weight:700}' +
    '.cn-gal-stage-info{padding:12px 14px;border-top:1px solid var(--cn-border);background:var(--cn-surface-alt);display:flex;flex-direction:column;gap:10px}' +
    '.cn-gal-meta-chips{display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
    '.cn-gal-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:6px;background:var(--cn-surface-elev);border:1px solid var(--cn-border);color:var(--cn-text-sub);font-size:11.5px;font-weight:600}' +
    '.cn-gal-chip.accent{background:var(--cn-ok-bg);border-color:var(--cn-ok-border);color:var(--cn-ok-text)}' +
    '.cn-gal-chip.warn{background:var(--cn-warn-bg);border-color:var(--cn-warn-border);color:var(--cn-warn-text)}' +
    '.cn-gal-actions{display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
    '.cn-gal-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:10px}' +
    '.cn-gal-card{border:2px solid var(--cn-border);border-radius:10px;background:var(--cn-surface-alt);overflow:hidden;display:flex;flex-direction:column;cursor:pointer;padding:0;text-align:left;color:var(--cn-text);touch-action:manipulation}' +
    '.cn-gal-card:hover{border-color:var(--cn-outline)}' +
    '.cn-gal-card.active{border-color:var(--cn-accent-bright);background:var(--cn-surface-elev)}' +
    '.cn-gal-thumb{width:100%;aspect-ratio:4/3;background:var(--cn-bg);display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative}' +
    '.cn-gal-thumb img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.cn-gal-fav-star{position:absolute;top:5px;right:6px;padding:1px 5px;border-radius:6px;background:var(--cn-surface);color:var(--cn-warn);font-size:11px;font-weight:800;line-height:1.2}' +
    '.cn-gal-card-foot{padding:7px 9px;display:flex;flex-direction:column;gap:2px;min-width:0}' +
    '.cn-gal-card-plat{font-size:11px;font-weight:800;color:var(--cn-accent-bright);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cn-gal-card-desc{font-size:11.5px;color:var(--cn-text-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cn-split-lore-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
    '.cn-split-lore-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:9999px;border:1px solid var(--cn-border);background:var(--cn-surface-alt);color:var(--cn-text-sub);font-size:11.5px;font-weight:700}' +
    '.cn-split-lore-chip[data-state="good"]{background:var(--cn-ok-bg);border-color:var(--cn-ok-border);color:var(--cn-ok-text)}' +
    '.cn-split-lore-chip[data-state="warn"]{background:var(--cn-warn-bg);border-color:var(--cn-warn-border);color:var(--cn-warn-text)}' +
    '.cn-split-lore-chip[data-state="bad"]{background:var(--cn-danger-bg);border-color:var(--cn-danger-border);color:var(--cn-danger-text)}' +
    '.cn-lore-callout{background:var(--cn-ok-bg);border:1px solid var(--cn-ok-border);border-left:4px solid var(--cn-accent-bright);border-radius:10px;padding:12px 14px;color:var(--cn-ok-text);display:flex;flex-direction:column;gap:6px;font-size:12.5px;line-height:1.55;word-break:keep-all}' +
    '.cn-lore-callout.warn{background:var(--cn-warn-bg);border-color:var(--cn-warn-border);border-left-color:var(--cn-warn);color:var(--cn-warn-text)}' +
    '.cn-lore-callout-title{font-size:13px;font-weight:800;line-height:1.35;color:var(--cn-text)}' +
    '.cn-lore-callout-list{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px}' +
    '.cn-lore-callout-list li{margin:0}' +
    '.cn-nai-log-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}' +
    '.cn-nai-log-card{border:1px solid var(--cn-border);border-radius:10px;background:var(--cn-surface-alt);overflow:hidden;display:flex;flex-direction:column}' +
    '.cn-nai-log-thumb{width:100%;aspect-ratio:16/10;background:var(--cn-bg);display:grid;place-items:center;overflow:hidden}' +
    '.cn-nai-log-thumb img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.cn-nai-log-body{padding:10px 12px;font-size:12px;color:var(--cn-text-sub);display:flex;flex-direction:column;gap:5px;flex:1}' +
    '.cn-nai-ref-thumb{width:56px;height:56px;border-radius:8px;object-fit:cover;border:1px solid var(--cn-border);background:var(--cn-bg);flex:0 0 56px}' +
    '.cn-chip-check{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:9999px;border:1px solid var(--cn-border);background:var(--cn-surface-elev);color:var(--cn-text);font-size:12px;font-weight:600;cursor:pointer}' +
    '.cn-brand-card{background:var(--cn-surface-alt);border:1px solid var(--cn-border);border-radius:12px;overflow:hidden;margin-top:8px}' +
    '.cn-brand-banner{display:block;width:100%;height:auto;max-height:132px;object-fit:cover;border-bottom:1px solid var(--cn-border)}' +
    '.cn-brand-body{padding:14px 16px;display:flex;flex-direction:column;gap:12px}' +
    '.cn-brand-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}' +
    '.cn-brand-avatar{width:48px;height:48px;border-radius:10px;border:1px solid var(--cn-border);object-fit:cover;flex-shrink:0}' +
    '.cn-brand-mark{width:18px;height:18px;border-radius:9999px;border:1px solid var(--cn-border);object-fit:cover;flex-shrink:0}' +
    '.cn-brand-pill{display:inline-flex;align-items:center;gap:6px;padding:2px 8px;border-radius:9999px;background:var(--cn-surface-elev);border:1px solid var(--cn-border);font-size:11.5px;font-weight:700;color:var(--cn-text-sub);vertical-align:middle;white-space:nowrap;max-width:100%;flex-shrink:0}' +
    '.cn-brand-links{display:flex;flex-direction:column;gap:8px}' +
    '.cn-brand-link-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
    '.cn-brand-url{flex:1;min-width:190px}' +
    '.cn-pending-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9980;width:min(780px,calc(100vw - 24px));padding:10px 14px;border-radius:12px;background:var(--cn-surface-elev);border:1px solid var(--cn-accent-bright);color:var(--cn-text);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}' +
    '.cn-pending-summary{font-size:13px;font-weight:700;color:var(--cn-text);flex:1;min-width:180px;word-break:keep-all}' +
    '.cn-pending-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.cn-floating-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9999;width:min(560px,calc(100vw - 24px));padding:11px 14px;border-radius:12px;font-size:13px;line-height:1.45;background:var(--cn-ok-bg);border:1px solid var(--cn-ok-border);color:var(--cn-ok-text);overflow-wrap:break-word;pointer-events:none}' +
    '#cnui-settings-root[data-cn-pending="1"] .cn-floating-toast{bottom:calc(84px + env(safe-area-inset-bottom,0px))}' +
    '.cn-submodal-backdrop{position:fixed;inset:0;z-index:9990;background:var(--cn-overlay);display:flex;align-items:center;justify-content:center;padding:12px;overflow:auto}' +
    '.cn-submodal{width:min(680px,100%);max-height:90vh;max-height:90dvh;background:var(--cn-surface);border:1px solid var(--cn-border);border-radius:16px;display:flex;flex-direction:column;overflow:hidden}' +
    '.cn-submodal-head{padding:14px 18px;border-bottom:1px solid var(--cn-border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:var(--cn-surface-alt)}' +
    '.cn-submodal-head>div{min-width:0;flex:1 1 200px}' +
    '.cn-submodal-head h2{margin:0;font-size:17px;font-weight:800;line-height:1.3;color:var(--cn-text)}' +
    '.cn-submodal-body{padding:16px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;flex:1}' +
    '.cn-submodal-foot{padding:12px 18px;border-top:1px solid var(--cn-border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:var(--cn-surface-alt)}' +
    '.cn-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:12px 18px 0}' +
    '.cn-step{padding:8px 6px;border-radius:10px;text-align:center;font-size:12px;font-weight:700;border:1px solid var(--cn-border);background:var(--cn-surface-alt);color:var(--cn-text-sub)}' +
    '.cn-step[data-step-state="active"]{background:var(--cn-accent);border-color:var(--cn-accent);color:var(--cn-accent-text)}' +
    '.cn-step[data-step-state="done"]{background:var(--cn-ok-bg);border-color:var(--cn-ok-border);color:var(--cn-ok-text)}' +
    '.cn-host-choice-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}' +
    '.cn-log-box{width:100%;max-height:240px;overflow-y:auto;margin:0;padding:12px 14px;border-radius:10px;border:1px solid var(--cn-border);background:var(--cn-bg);color:var(--cn-text-sub);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.55;white-space:pre-wrap;overflow-wrap:break-word}' +
    '@media (max-width:680px){.cn-lore-callout{padding:10px 12px;font-size:12px}.cn-lore-callout-list{padding-left:16px}.cn-sp-shell{gap:16px}.cn-sp-header{flex-direction:column;align-items:stretch;gap:12px}.cn-sp-title-wrap{flex:none;width:100%;gap:10px}.cn-crest{width:34px;height:34px}.cn-sp-title-wrap h1{font-size:20px;line-height:1.25}.cn-sp-title-sub{font-size:12.5px;margin-top:4px}.cn-sp-header-actions{width:100%;justify-content:flex-start;gap:6px}.cn-sp-header-actions .cn-sp-outline-btn{min-height:36px;padding:6px 11px;font-size:12px}.cn-sp-header-actions #close{margin-left:auto}.cn-sp-tabs{gap:6px;padding-bottom:12px}.cn-sp-tabs .cn-btn{min-height:36px;padding:7px 12px;font-size:12.5px}.cn-sp-inset{padding:12px}.cn-details{padding:10px 12px}.cn-sp-sec-head{font-size:15px}.cn-sp-row{flex-direction:column;align-items:stretch;gap:8px}.cn-sp-row-text,.cn-sp-row>.cn-field{flex:none;width:100%}.cn-sp-row-ctrl{justify-content:flex-start;width:100%}.cn-sp-select{min-width:0;max-width:100%;width:100%}.cn-lore-search{flex:1 1 100%;min-width:0;width:100%}.cn-brand-url{min-width:0;flex:1 1 100%;width:100%}.cn-pending-bar{padding:10px 12px;gap:8px}.cn-pending-summary{min-width:0;flex:1 1 100%;font-size:12.5px}.cn-pending-actions{width:100%;justify-content:flex-end}.cn-status-bar,.cn-grid-2,.cn-grid-3,.cn-grid-4,.cn-custom-fields,.cn-css-diff-columns{grid-template-columns:1fr}.cn-css-diff-pane+.cn-css-diff-pane{border-left:0;border-top:1px solid var(--cn-border)}.cn-platform-line{grid-template-columns:1fr}.cn-platform-line>*{min-width:0}.cn-platform-flags{justify-content:flex-start}.cn-nai-item{padding:10px 11px}.cn-nai-subtabs{gap:6px;padding:5px}.cn-nai-subtab{flex:1 1 92px;font-size:12px;padding:7px 8px;min-height:36px;white-space:nowrap}.cn-gal-pane{padding:10px;gap:10px}.cn-gal-stage-view{padding:10px 38px;min-height:190px;max-height:none}.cn-gal-stage-view img{max-height:70vh;max-height:70dvh}.cn-gal-nav-btn{width:30px;height:38px;font-size:17px}.cn-gal-actions .cn-sp-outline-btn{min-height:34px;padding:5px 10px;font-size:12px}.cn-gal-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.cn-submodal{max-height:92vh;max-height:92dvh;border-radius:14px}.cn-submodal-head{padding:12px 14px}.cn-submodal-body{padding:12px 14px}.cn-submodal-foot{padding:10px 14px}.cn-steps{padding:10px 14px 0;gap:6px}.cn-step{font-size:11px;padding:6px 4px}}';

  function ensureCnuiModalStylesheet(doc, themeArg){
    if(!doc || typeof doc.createElement!=='function')return false;
    const host = doc.head || doc.body;
    if(!host || typeof host.appendChild!=='function')return false;
    if(doc.head && typeof doc.querySelector==='function' && !doc.querySelector('meta[name="viewport"]')){
      const vp = doc.createElement('meta');
      vp.setAttribute('name', 'viewport');
      vp.setAttribute('content', 'width=device-width, initial-scale=1.0, viewport-fit=cover');
      doc.head.appendChild(vp);
    }
    const T = themeArg && typeof themeArg==='object' ? themeArg : CNUI_UI_THEMES.spotify;
    const themeId = String(T.id || 'spotify');

    let coreEl = typeof doc.getElementById==='function' ? doc.getElementById('cnui-modal-core-style') : null;
    if(!coreEl){
      coreEl = doc.createElement('style');
      coreEl.id = 'cnui-modal-core-style';
      coreEl.textContent = `/* ${PLUGIN_COMMENT_TAG} | CNUI-SETTINGS-CSS-BEGIN | v${VERSION} */\n${SETTINGS_SPRITE_CSS}\n${CNUI_SETTINGS_CORE_CSS}\n/* CNUI-SETTINGS-CSS-END v${VERSION} | ${PLUGIN_COMMENT_TAG} */`;
      host.appendChild(coreEl);
    }

    let themeEl = typeof doc.getElementById==='function' ? doc.getElementById('cnui-modal-theme-style') : null;
    if(!themeEl){
      themeEl = doc.createElement('style');
      themeEl.id = 'cnui-modal-theme-style';
      themeEl.setAttribute('data-cn-theme', themeId);
      themeEl.textContent = buildCnuiThemeVarsCss(T);
      host.appendChild(themeEl);
    }else if(themeEl.getAttribute('data-cn-theme') !== themeId){
      themeEl.setAttribute('data-cn-theme', themeId);
      themeEl.textContent = buildCnuiThemeVarsCss(T);
    }
    return true;
  }
