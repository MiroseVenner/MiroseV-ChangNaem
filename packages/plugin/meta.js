//@name cnui
//@display-name 창냄(ChangNaem) 알파 테스트 v0.7.0 · ARCHEIA 비너스 v0.5.1 by MiroseV
//@api 3.0
//@version 0.7.0
//@update-url https://raw.githubusercontent.com/MiroseVenner/MiroseV-ChangNaem/main/dist/cnui.js
//@link https://github.com/MiroseVenner/MiroseV-ChangNaem MiroseV GitHub
//@link https://github.com/MiroseVenner/ MiroseV
// Author: MiroseV (Mirose Venner, The Gardener of the Poisoned Labyrinth)
// RisuAI & PocketRisu Plugin API v3.0.
(async () => {
  'use strict';
  const API = typeof Risuai !== 'undefined' ? Risuai : (typeof risuai !== 'undefined' ? risuai : null);
  if (!API) { console.error('[CNUI alpha] RisuAI Plugin API v3.0 not found'); return; }
  const VERSION = '0.7.0';
  const STORAGE_RESET_EPOCH = '0.1.9.2';
  const BRAND_NAME = 'MiroseV';
  const BRAND_FULL_NAME = 'Mirose Venner, The Gardener of the Poisoned Labyrinth';
  const BRAND_PROFILE_URL = 'https://github.com/MiroseVenner/';
  const BRAND_REPO_URL = 'https://github.com/MiroseVenner/MiroseV-ChangNaem';
  const BRAND_UPDATE_URL = 'https://raw.githubusercontent.com/MiroseVenner/MiroseV-ChangNaem/main/dist/cnui.js';
  const PLUGIN_COMMENT_TAG = `창냄(ChangNaem) v${VERSION} by ${BRAND_NAME}`;
  const FONT_BEGIN = `/* ${PLUGIN_COMMENT_TAG} | CNUI-FONTS-BEGIN | v${VERSION} */`;
  const FONT_END = `/* CNUI-FONTS-END v${VERSION} | ${PLUGIN_COMMENT_TAG} */`;
  const CSS_BEGIN = `/* ${PLUGIN_COMMENT_TAG} | ICUI12-MANAGED-BEGIN v1.2 | v${VERSION} */`;
  const CSS_END = `/* ICUI12-MANAGED-END v${VERSION} | ${PLUGIN_COMMENT_TAG} */`;
  const RUNTIME_STYLE_ID = 'cnui-runtime-css';
