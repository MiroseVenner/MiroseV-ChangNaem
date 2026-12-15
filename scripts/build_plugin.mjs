import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const VERSION = '0.9.5';
const PLUGIN_FILENAME = `창냄_베타_테스트_플러그인_v${VERSION}.js`;
const AUTO_UPDATE_FILENAME = 'cnui.js';
const SPLIT_LORE_SPECS = [
  {
    part: 'syntax',
    id: 'cnui-lore-syntax-v1',
    namespace: 'cnui_lore_syntax',
    catalog: 'cnui_lore_split_syntax',
    name: `창냄(ChangNaem) 문법 로어북 v${VERSION}`,
    filename: `창냄_로어북_문법_v${VERSION}.risum`,
    expectedCount: 167,
    summaryLabel: '플랫폼 기본 문법 S',
  },
  {
    part: 'atmosphere',
    id: 'cnui-lore-atmosphere-v1',
    namespace: 'cnui_lore_atmosphere',
    catalog: 'cnui_lore_split_atmosphere',
    name: `창냄(ChangNaem) 분위기 로어북 v${VERSION}`,
    filename: `창냄_로어북_분위기_v${VERSION}.risum`,
    expectedCount: 160,
    summaryLabel: '플랫폼 현실성·분위기 보강 R',
  },
  {
    part: 'illust',
    id: 'cnui-lore-illust-v1',
    namespace: 'cnui_lore_illust',
    catalog: 'cnui_lore_split_illust',
    name: `창냄(ChangNaem) 삽화 로어북 v${VERSION}`,
    filename: `창냄_로어북_삽화_v${VERSION}.risum`,
    expectedCount: 3,
    summaryLabel: 'NovelAI 삽화 지시 S 2개 + R 1개',
  },
];
const SPLIT_LORE_FILENAMES = new Set(SPLIT_LORE_SPECS.map((s) => s.filename));
const CHAT_TESTS_FILENAME = 'CHAT_TESTS.md';
const EXPECTED_UPDATE_URL = 'https://raw.githubusercontent.com/MiroseVenner/MiroseV-ChangNaem/main/dist/cnui.js';

const MODULE_ORDER = [
  'packages/plugin/meta.js',
  'packages/plugin/css/sprites.generated.js',
  'packages/plugin/css/phone-frames.generated.js',
  'packages/plugin/compat/venus/venus-css.js',
  'packages/plugin/css/messenger-css.js',
  'packages/plugin/css/ai-css.js',
  'packages/plugin/css/social-css.js',
  'packages/plugin/css/world-community-css.js',
  'packages/plugin/css/youtube-css.js',
  'packages/plugin/css/global-live-css.js',
  'packages/plugin/css/phone-frame-css.js',
  'packages/plugin/css/mobile-css.js',
  'packages/plugin/css/shortform-css.js',
  'packages/plugin/css/kr-community-ext-css.js',
  'packages/plugin/css/commerce-css.js',
  'packages/plugin/css/fandom-blog-css.js',
  'packages/plugin/css/mail-css.js',
  'packages/plugin/css/darkweb-css.js',
  'packages/plugin/css/portal-css.js',
  'packages/plugin/css/media-css.js',
  'packages/plugin/css/work-css.js',
  'packages/plugin/css/system-css.js',
  'packages/plugin/css/realtime-css.js',
  'packages/plugin/css/broadcast-css.js',
  'packages/plugin/css/pass-css.js',
  'packages/plugin/css/lifestyle-css.js',
  'packages/plugin/css/nai-css.js',
  'packages/plugin/css/core-css.js',
  'packages/plugin/legacy/legacy-data.js',
  'packages/plugin/core/config.js',
  'packages/plugin/core/foreign-embed.js',
  'packages/plugin/legacy/legacy-engine.js',
  'packages/plugin/platforms/community/world-community-renderer.js',
  'packages/plugin/platforms/community/kr-community-ext-renderer.js',
  'packages/plugin/platforms/community/community-renderer.js',
  'packages/plugin/platforms/messenger/messenger-renderer.js',
  'packages/plugin/platforms/mobile/mobile-renderer.js',
  'packages/plugin/platforms/shortform/shortform-renderer.js',
  'packages/plugin/platforms/commerce/commerce-renderer.js',
  'packages/plugin/platforms/social/fandom-blog-renderer.js',
  'packages/plugin/platforms/mail/mail-renderer.js',
  'packages/plugin/platforms/darkweb/darkweb-renderer.js',
  'packages/plugin/platforms/portal/portal-renderer.js',
  'packages/plugin/platforms/media/media-renderer.js',
  'packages/plugin/platforms/work/work-renderer.js',
  'packages/plugin/platforms/system/system-renderer.js',
  'packages/plugin/platforms/realtime/realtime-renderer.js',
  'packages/plugin/platforms/broadcast/broadcast-renderer.js',
  'packages/plugin/platforms/pass/pass-renderer.js',
  'packages/plugin/platforms/lifestyle/lifestyle-renderer.js',
  'packages/plugin/platforms/ai/ai-renderer.js',
  'packages/plugin/platforms/social/social-renderer.js',
  'packages/plugin/platforms/youtube/youtube-renderer.js',
  'packages/plugin/platforms/streaming/global-live-renderer.js',
  'packages/plugin/platforms/streaming/streaming-renderers.js',
  'packages/plugin/core/phone-frame.js',
  'packages/plugin/core/host-adapter.js',
  'packages/plugin/nai/nai-presets.generated.js',
  'packages/plugin/nai/nai-models.js',
  'packages/plugin/nai/nai-client.js',
  'packages/plugin/nai/nai-llm-client.js',
  'packages/plugin/nai/nai-vault.js',
  'packages/plugin/nai/nai-pipeline.js',
  'packages/plugin/core/lore-manager.js',
  'packages/plugin/compat/venus/venus-runtime.js',
  'packages/plugin/core/markdown-display.js',
  'packages/plugin/core/css-manager.js',
  'packages/plugin/settings/settings-sprites.generated.js',
  'packages/plugin/settings/brand-assets.generated.js',
  'packages/plugin/settings/menu-badge.js',
  'packages/plugin/settings/theme-sync.js',
  'packages/plugin/settings/settings-ui.js',
  'packages/plugin/core/bootstrap.js',
];

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function verifyVenusIntegrity() {
  const venusDir = path.join(ROOT, 'packages/plugin/compat/venus');
  const sumPath = path.join(venusDir, 'SHA256SUMS.txt');
  const lines = fs.readFileSync(sumPath, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    throw new Error('Venus SHA256SUMS.txt is incomplete');
  }
  for (const line of lines) {
    const m = /^([0-9a-f]{64})\s+\*?(.+)$/i.exec(line);
    if (!m) throw new Error(`Invalid SHA256SUMS line: ${line}`);
    const [, expected, relName] = m;
    const target = path.join(venusDir, relName.trim());
    const normalized = fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
    const actual = sha256Buffer(Buffer.from(normalized, 'utf8'));
    if (actual.toLowerCase() !== expected.toLowerCase()) {
      throw new Error(`Venus integrity violation in ${relName}: expected ${expected}, got ${actual}`);
    }
  }
  console.log('[build] Venus compat SHA-256 verified OK');
}

const RPACK_HEX =
  '2c f7 84 8b c9 65 fb b6 9f ae b3 03 2d 01 69 74 1f e4 a3 ec ee 5c 34 21 93 4a 0f 6a e2 62 02 9e ' +
  '22 9c fd 3c fc 71 c7 c6 ad 59 67 05 70 6d 8a 44 12 fa 24 86 5f af d1 7a 47 ce fe 50 63 dd 51 06 ' +
  '6f 18 e0 52 a8 09 9d 56 73 4c b8 53 6c c3 a0 0e 19 cf 3e 0d 7e 07 32 68 46 ea 48 f9 99 2e ab a4 ' +
  '49 20 5e 55 35 38 0c bc d3 b1 58 16 79 28 0a 1a e1 f2 cd c4 39 db a2 ba 60 72 76 7d 95 ef 7f c8 ' +
  'c0 de 37 94 bf b5 14 81 92 25 45 ac e7 f5 66 a7 2b 36 5a c1 13 e3 4b 3a e8 8d 83 1b 7c 27 b0 9a ' +
  '42 eb 87 aa dc 54 8e 78 26 d2 57 29 d4 b7 f8 2f 8f 89 75 f0 41 77 c2 1e ff d8 15 11 e5 04 97 17 ' +
  'f3 31 d0 9b 00 d7 ca b4 4f 2a 3b d9 b2 6b da 5d a1 3f 30 61 bd 91 3d 4e e6 df be 4d 82 8c 1d 23 ' +
  '10 98 64 f4 85 33 7b 90 43 bb a9 88 f1 d6 a5 1c f6 cc 6e b9 5b 0b 96 ed d5 e9 c5 cb 08 a6 80 40';

const RPACK_ENC = new Uint8Array(256);
{
  const map = RPACK_HEX.split(/\s+/).map((x) => parseInt(x, 16));
  for (let i = 0; i < 256; i++) RPACK_ENC[map[i]] = i;
}

function encodeRisum(moduleObj) {
  const jsonBytes = Buffer.from(JSON.stringify({ module: moduleObj, type: 'risuModule' }), 'utf8');
  const out = Buffer.allocUnsafe(6 + jsonBytes.length + 1);
  out[0] = 0x6f;
  out[1] = 0x00;
  out.writeUInt32LE(jsonBytes.length, 2);
  for (let i = 0; i < jsonBytes.length; i++) {
    out[6 + i] = RPACK_ENC[jsonBytes[i]];
  }
  out[6 + jsonBytes.length] = 0x00;
  return out;
}

function main() {
  verifyVenusIntegrity();

  const lorePath = path.join(ROOT, `packages/lorebook/entries/cnui-lorebook-v${VERSION}.json`);
  const entries = JSON.parse(fs.readFileSync(lorePath, 'utf8'));
  if (!Array.isArray(entries) || entries.length !== 330) {
    throw new Error(`Expected 330 lorebook entries, got ${Array.isArray(entries) ? entries.length : typeof entries}`);
  }
  const sCount = entries.filter((e) => e?.icuiActivation?.kind === 'S').length;
  const rCount = entries.filter((e) => e?.icuiActivation?.kind === 'R').length;
  if (sCount !== 169 || rCount !== 161) {
    throw new Error(`Expected S=169/R=161, got S=${sCount}/R=${rCount}`);
  }
  const isNaiEntry = (e) =>
    e?.icuiActivation?.scope === 'nai/illust' ||
    (Array.isArray(e?.icuiActivation?.scopes) && e.icuiActivation.scopes.some((p) => Array.isArray(p) && p.includes('nai/illust')));
  const splitBuckets = {
    syntax: entries.filter((e) => !isNaiEntry(e) && e?.icuiActivation?.kind === 'S'),
    atmosphere: entries.filter((e) => !isNaiEntry(e) && e?.icuiActivation?.kind === 'R'),
    illust: entries.filter((e) => isNaiEntry(e)),
  };
  for (const spec of SPLIT_LORE_SPECS) {
    const bucket = splitBuckets[spec.part];
    if (bucket.length !== spec.expectedCount) {
      throw new Error(`Expected ${spec.part}=${spec.expectedCount}, got ${bucket.length}`);
    }
  }
  const minifiedEntries = JSON.stringify(entries);

  const chunks = [];
  let placeholderCount = 0;
  for (const relPath of MODULE_ORDER) {
    const absPath = path.join(ROOT, relPath);
    let content = fs.readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
    if (content.includes('__CNUI_LORE_ENTRIES_JSON__')) {
      placeholderCount += 1;
      content = content.replaceAll('__CNUI_LORE_ENTRIES_JSON__', minifiedEntries);
    }
    chunks.push(content.replace(/\n+$/, ''));
  }
  if (placeholderCount !== 1) {
    throw new Error(`Expected __CNUI_LORE_ENTRIES_JSON__ in 1 module, found in ${placeholderCount}`);
  }

  const pluginSource = chunks.join('\n') + '\n';

  // Validate RisuAI / PocketRisu native auto-update header (Range: bytes=0-512, <= 500 bytes)
  const firstLine = pluginSource.split('\n', 1)[0];
  if (firstLine !== '//@name cnui') {
    throw new Error(`Line 1 must be "//@name cnui", got: ${firstLine}`);
  }
  const head500 = Buffer.from(pluginSource, 'utf8').subarray(0, 500).toString('utf8');
  const verDirective = `//@version ${VERSION}`;
  const updateDirective = `//@update-url ${EXPECTED_UPDATE_URL}`;
  if (!head500.includes(verDirective)) {
    throw new Error(`Missing "${verDirective}" within first 500 UTF-8 bytes`);
  }
  if (!head500.includes(updateDirective)) {
    throw new Error(`Missing "${updateDirective}" within first 500 UTF-8 bytes`);
  }
  if (!head500.includes(`v${VERSION}`) || !pluginSource.includes(`const VERSION = '${VERSION}';`)) {
    throw new Error(`VERSION mismatch between build_plugin.mjs (${VERSION}) and meta.js`);
  }
  const verEndBytes = Buffer.byteLength(pluginSource.slice(0, pluginSource.indexOf(verDirective) + verDirective.length), 'utf8');
  const updateEndBytes = Buffer.byteLength(pluginSource.slice(0, pluginSource.indexOf(updateDirective) + updateDirective.length), 'utf8');
  console.log(`[build] Header verified: //@version ends at ${verEndBytes}B, //@update-url ends at ${updateEndBytes}B (<= 500B OK)`);

  // Verify Phase 0 baseline archives still exist when building inside full dev workspace (src/ present)
  const srcRootDir = path.join(ROOT, 'src');
  const hasSrcArchive = fs.existsSync(srcRootDir);
  if (hasSrcArchive) {
    const archivedOldPlugin = path.join(ROOT, 'src/v0.1.3.4/창냄_알파_테스트_플러그인_v0.1.3.4.js');
    const archivedOldLore = path.join(ROOT, 'src/v0.1.3.1/창냄_알파_테스트_버전_v0.1.3.1 로어북.charx');
    if (!fs.existsSync(archivedOldPlugin) || !fs.existsSync(archivedOldLore)) {
      throw new Error('Phase 0 archive files in src/ missing; refusing to replace dist/');
    }
  }

  const distDir = path.join(ROOT, 'dist');
  fs.mkdirSync(distDir, { recursive: true });
  for (const existing of fs.readdirSync(distDir)) {
    const full = path.join(distDir, existing);
    if (
      fs.statSync(full).isFile() &&
      existing !== PLUGIN_FILENAME &&
      existing !== AUTO_UPDATE_FILENAME &&
      !SPLIT_LORE_FILENAMES.has(existing) &&
      existing !== CHAT_TESTS_FILENAME &&
      existing !== 'SHA256SUMS.txt'
    ) {
      fs.unlinkSync(full);
    }
  }

  const distPluginPath = path.join(distDir, PLUGIN_FILENAME);
  const distAutoUpdatePath = path.join(distDir, AUTO_UPDATE_FILENAME);
  fs.writeFileSync(distPluginPath, pluginSource, 'utf8');
  fs.writeFileSync(distAutoUpdatePath, pluginSource, 'utf8');

  const splitOutputs = [];
  for (const spec of SPLIT_LORE_SPECS) {
    const partEntries = splitBuckets[spec.part];
    const modObj = {
      id: spec.id,
      namespace: spec.namespace,
      name: spec.name,
      description:
        `${spec.name} by MiroseV (${spec.summaryLabel} ${partEntries.length}개)\n` +
        `<!-- CNUI-LORE-META id=${spec.id} part=${spec.part} version=${VERSION} count=${partEntries.length} -->`,
      icuiCatalog: spec.catalog,
      icuiCatalogVersion: VERSION,
      lorebook: partEntries,
      regex: [],
      trigger: [],
      assets: [],
    };
    const risumBytes = encodeRisum(modObj);
    const distLorePath = path.join(distDir, spec.filename);
    fs.writeFileSync(distLorePath, risumBytes);
    const loreHash = sha256Buffer(risumBytes);
    splitOutputs.push({ spec, distLorePath, bytesLen: risumBytes.length, hash: loreHash });
  }

  const srcChatTestsPath = path.join(ROOT, 'docs', CHAT_TESTS_FILENAME);
  const distChatTestsPath = path.join(distDir, CHAT_TESTS_FILENAME);
  fs.copyFileSync(srcChatTestsPath, distChatTestsPath);

  const pluginHash = sha256Buffer(fs.readFileSync(distPluginPath));
  const autoUpdateHash = sha256Buffer(fs.readFileSync(distAutoUpdatePath));
  if (pluginHash !== autoUpdateHash) {
    throw new Error('dist/cnui.js hash mismatch against versioned plugin output');
  }
  const testsHash = sha256Buffer(fs.readFileSync(distChatTestsPath));

  const sumLines = [
    `${pluginHash}  ${PLUGIN_FILENAME}`,
    `${autoUpdateHash}  ${AUTO_UPDATE_FILENAME}`,
    ...splitOutputs.map((o) => `${o.hash}  ${o.spec.filename}`),
    `${testsHash}  ${CHAT_TESTS_FILENAME}`,
  ];
  fs.writeFileSync(path.join(distDir, 'SHA256SUMS.txt'), sumLines.join('\n') + '\n', 'utf8');

  // Archive snapshot into src/vX.Y.Z/ when running in full dev workspace
  if (hasSrcArchive) {
    const archiveDir = path.join(ROOT, `src/v${VERSION}`);
    fs.mkdirSync(archiveDir, { recursive: true });
    fs.copyFileSync(distPluginPath, path.join(archiveDir, PLUGIN_FILENAME));
    for (const o of splitOutputs) {
      fs.copyFileSync(o.distLorePath, path.join(archiveDir, o.spec.filename));
    }
    fs.copyFileSync(distChatTestsPath, path.join(archiveDir, CHAT_TESTS_FILENAME));
  }

  console.log(`[build] Plugin written: dist/${PLUGIN_FILENAME} (${pluginSource.length} chars, sha256=${pluginHash.slice(0, 12)}...)`);
  console.log(`[build] Auto-update written: dist/${AUTO_UPDATE_FILENAME} (${pluginSource.length} chars, sha256=${autoUpdateHash.slice(0, 12)}...)`);
  for (const o of splitOutputs) {
    console.log(`[build] Split lorebook (${o.spec.part}) written: dist/${o.spec.filename} (${o.bytesLen} bytes, sha256=${o.hash.slice(0, 12)}...)`);
  }
  console.log(`[build] Syntax tests copied: dist/${CHAT_TESTS_FILENAME} (sha256=${testsHash.slice(0, 12)}...)`);
  if (hasSrcArchive) {
    console.log(`[build] Archived copies to src/v${VERSION}/`);
  }
}

main();
