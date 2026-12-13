  const MESSENGER_CSS = `/* CNUI Phase 2 v0.1.5.1 Shared Messenger Styles (Full RisuAI x-risu-* compound selector support) */
:is(.cnui-msg,.x-risu-cnui-msg){box-sizing:border-box;display:block;width:min(100%,420px);max-width:100%;margin:16px auto 20px;border-radius:18px;overflow:hidden;border:1px solid #2b3848;font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif!important;font-size:13.5px!important;line-height:1.45!important;text-align:left!important;box-shadow:0 4px 10px rgba(0,0,0,.22);color:#eef4fa}
:is(.cnui-msg,.x-risu-cnui-msg) *{box-sizing:border-box;letter-spacing:normal!important;max-width:100%}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-head,.x-risu-cnui-msg-head){display:flex;align-items:center;gap:10px;padding:11px 13px;min-height:52px;border-bottom:1px solid rgba(255,255,255,.08)}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-head-title,.x-risu-cnui-msg-head-title){flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-head-title,.x-risu-cnui-msg-head-title) strong{display:flex;align-items:center;gap:5px;font-size:14.5px!important;font-weight:800!important;line-height:1.25!important;color:inherit!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-count,.x-risu-cnui-msg-count){display:inline-block;margin-left:5px;font-size:12px!important;font-weight:700!important;opacity:.78}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-subtime,.x-risu-cnui-msg-subtime){font-size:11px!important;font-weight:500!important;opacity:.74;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-head-actions,.x-risu-cnui-msg-head-actions){display:flex;align-items:center;gap:9px;flex:0 0 auto;opacity:.9}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-avatar,.x-risu-cnui-msg-avatar){width:34px;height:34px;flex:0 0 34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:14px!important;font-weight:800!important;color:#fff;background:linear-gradient(135deg,#3f82c4,#2b598a)}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-head-ios,.x-risu-cnui-msg-head-ios){justify-content:space-between;padding:10px 12px}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-ios-center,.x-risu-cnui-msg-ios-center){flex:1 1 auto;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center!important;gap:2px}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-ios-center,.x-risu-cnui-msg-ios-center) strong{font-size:13.5px!important;font-weight:750!important;color:inherit!important}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-avatar-ios,.x-risu-cnui-msg-avatar-ios){width:32px;height:32px;flex:0 0 32px;background:#6b7280}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-avatar-and,.x-risu-cnui-msg-avatar-and){background:#3b75e0}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-body,.x-risu-cnui-msg-body){padding:12px 11px 14px;display:flex;flex-direction:column;gap:5px}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-divider,.x-risu-cnui-msg-divider),:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-sys,.x-risu-cnui-msg-sys){display:flex;justify-content:center;margin:6px 0}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-divider,.x-risu-cnui-msg-divider) span,:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-sys,.x-risu-cnui-msg-sys) span{display:inline-block;padding:4px 11px;border-radius:999px;background:rgba(0,0,0,.24);color:rgba(255,255,255,.88)!important;font-size:11px!important;font-weight:600!important;text-align:center}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-row,.x-risu-cnui-msg-row){display:flex;align-items:flex-start;gap:7px;margin-top:4px;width:100%}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-row.is-cont,.x-risu-cnui-msg-row.x-risu-is-cont){margin-top:1px}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-row.is-self,.x-risu-cnui-msg-row.x-risu-is-self){justify-content:flex-end}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-row-avatar,.x-risu-cnui-msg-row-avatar){width:30px;height:30px;flex:0 0 30px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:12px!important;font-weight:800!important;color:#fff;background:var(--cnui-peer-col,#4b7bec);margin-top:2px}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-avatar-ghost,.x-risu-cnui-msg-avatar-ghost){background:transparent!important}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-col,.x-risu-cnui-msg-col){display:flex;flex-direction:column;min-width:0;max-width:85%}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-row.is-self,.x-risu-cnui-msg-row.x-risu-is-self) :is(.cnui-msg-col,.x-risu-cnui-msg-col){align-items:flex-end}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-peer-nick,.x-risu-cnui-msg-peer-nick){font-size:11.5px!important;font-weight:750!important;margin:0 0 3px 4px;line-height:1.2!important}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-pack,.x-risu-cnui-msg-pack){display:flex;align-items:flex-end;gap:5px;max-width:100%}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-bubble,.x-risu-cnui-msg-bubble){position:relative;padding:8px 12px;border-radius:17px;word-break:break-word;overflow-wrap:break-word;font-size:13.5px!important;line-height:1.45!important}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-text,.x-risu-cnui-msg-text){white-space:pre-wrap}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-meta-col,.x-risu-cnui-msg-meta-col){display:flex;flex-direction:column;align-items:flex-end;gap:1px;flex:0 0 auto;font-size:10px!important;line-height:1.15!important;margin-bottom:2px}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-row.is-peer,.x-risu-cnui-msg-row.x-risu-is-peer) :is(.cnui-msg-meta-col,.x-risu-cnui-msg-meta-col){align-items:flex-start}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-read,.x-risu-cnui-msg-read){font-style:normal;font-weight:700!important;font-size:10px!important}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-time,.x-risu-cnui-msg-time){font-size:10px!important;opacity:.72;white-space:nowrap}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-reply,.x-risu-cnui-msg-reply){display:flex;align-items:flex-start;gap:6px;padding:5px 8px;margin-bottom:6px;border-left:3px solid currentColor;border-radius:6px;background:rgba(0,0,0,.14);font-size:11.5px!important;line-height:1.35!important}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-reply,.x-risu-cnui-msg-reply) div{display:flex;flex-direction:column;min-width:0}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-reply,.x-risu-cnui-msg-reply) b{font-size:11px!important;font-weight:800!important;color:inherit!important}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-reply,.x-risu-cnui-msg-reply) span{opacity:.85;overflow:hidden;text-overflow:ellipsis}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-media,.x-risu-cnui-msg-media){display:flex;align-items:center;gap:9px;padding:6px 4px;min-width:165px}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-media-tag,.x-risu-cnui-msg-media-tag){display:block;font-size:10.5px!important;font-weight:800!important;opacity:.8}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-media-cap,.x-risu-cnui-msg-media-cap){display:block;font-size:12.5px!important;font-weight:600!important}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-inputbar,.x-risu-cnui-msg-inputbar){display:flex;align-items:center;gap:8px;padding:8px 11px;border-top:1px solid rgba(255,255,255,.08)}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){flex:1 1 auto;min-width:0;padding:7px 12px;border-radius:999px;font-size:12px!important;opacity:.75}
:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-input-channel,.x-risu-cnui-msg-input-channel){justify-content:center;font-size:12px!important;font-weight:700!important;opacity:.85}

/* 1. LINE */
:is(.cnui-msg-line.cnui-msg-theme-light,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-light){background:#8CABD9;color:#111;border-color:#7291c0}
:is(.cnui-msg-line.cnui-msg-theme-light,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-line,.x-risu-cnui-msg-head-line){background:#7e9ec9;color:#111;border-bottom-color:rgba(0,0,0,.1)}
:is(.cnui-msg-line.cnui-msg-theme-light,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#fff;color:#111}
:is(.cnui-msg-line.cnui-msg-theme-light,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#06C755;color:#fff}
:is(.cnui-msg-line.cnui-msg-theme-light,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-light) :is(.cnui-msg-meta-col,.x-risu-cnui-msg-meta-col){color:#1b2838}
:is(.cnui-msg-line.cnui-msg-theme-light,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-line,.x-risu-cnui-msg-input-line){background:#f7f8fa;color:#555;border-top-color:#d4dce6}
:is(.cnui-msg-line.cnui-msg-theme-light,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#ebeff4;color:#667}
:is(.cnui-msg-line.cnui-msg-theme-dark,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-dark){background:#111;color:#f3f5f8;border-color:#262626}
:is(.cnui-msg-line.cnui-msg-theme-dark,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-line,.x-risu-cnui-msg-head-line){background:#181818;color:#fff}
:is(.cnui-msg-line.cnui-msg-theme-dark,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#242629;color:#f3f5f8}
:is(.cnui-msg-line.cnui-msg-theme-dark,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#06C755;color:#fff}
:is(.cnui-msg-line.cnui-msg-theme-dark,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-line,.x-risu-cnui-msg-input-line){background:#181818}
:is(.cnui-msg-line.cnui-msg-theme-dark,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#26282b;color:#9aa}
:is(.cnui-msg-line,.x-risu-cnui-msg-line) :is(.cnui-msg-read,.x-risu-cnui-msg-read){color:#0b5e2e}
:is(.cnui-msg-line.cnui-msg-theme-dark,.x-risu-cnui-msg-line.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-read,.x-risu-cnui-msg-read){color:#6de69d}
:is(.cnui-msg-line,.x-risu-cnui-msg-line) :is(.cnui-msg-bubble-self.cnui-msg-tail,.x-risu-cnui-msg-bubble-self.x-risu-cnui-msg-tail){border-top-right-radius:5px}
:is(.cnui-msg-line,.x-risu-cnui-msg-line) :is(.cnui-msg-bubble-peer.cnui-msg-tail,.x-risu-cnui-msg-bubble-peer.x-risu-cnui-msg-tail){border-top-left-radius:5px}

/* 2. Telegram (upgraded) */
:is(.cnui-msg-telegram.cnui-msg-theme-dark,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-dark){background:#0E1621;color:#edf4fb;border-color:#1e2e40}
:is(.cnui-msg-telegram.cnui-msg-theme-dark,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-tg,.x-risu-cnui-msg-head-tg){background:#17212B;color:#fff}
:is(.cnui-msg-telegram.cnui-msg-theme-dark,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#182533;color:#eef4fa}
:is(.cnui-msg-telegram.cnui-msg-theme-dark,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#2B5278;color:#fff}
:is(.cnui-msg-telegram.cnui-msg-theme-dark,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-tg,.x-risu-cnui-msg-input-tg){background:#17212B}
:is(.cnui-msg-telegram.cnui-msg-theme-dark,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#242f3d;color:#8fa3b8}
:is(.cnui-msg-telegram.cnui-msg-theme-light,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-light){background:#DCE7F2;color:#15202b;border-color:#b8c9db}
:is(.cnui-msg-telegram.cnui-msg-theme-light,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-tg,.x-risu-cnui-msg-head-tg){background:#fff;color:#15202b;border-bottom-color:#d4e0ec}
:is(.cnui-msg-telegram.cnui-msg-theme-light,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#fff;color:#15202b}
:is(.cnui-msg-telegram.cnui-msg-theme-light,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#EEFFDE;color:#15202b}
:is(.cnui-msg-telegram.cnui-msg-theme-light,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-tg,.x-risu-cnui-msg-input-tg){background:#fff;color:#526170;border-top-color:#d4e0ec}
:is(.cnui-msg-telegram.cnui-msg-theme-light,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#eef3f8;color:#556}
:is(.cnui-msg-telegram,.x-risu-cnui-msg-telegram) :is(.cnui-msg-bubble,.x-risu-cnui-msg-bubble){padding-bottom:7px}
:is(.cnui-msg-telegram,.x-risu-cnui-msg-telegram) :is(.cnui-msg-tg-inline,.x-risu-cnui-msg-tg-inline){display:inline-flex;align-items:center;gap:3px;float:right;margin:5px 0 -2px 10px;font-size:10px!important}
:is(.cnui-msg-telegram,.x-risu-cnui-msg-telegram) :is(.cnui-msg-tg-inline,.x-risu-cnui-msg-tg-inline) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important}
:is(.cnui-msg-telegram,.x-risu-cnui-msg-telegram) :is(.cnui-msg-channel-post,.x-risu-cnui-msg-channel-post){background:rgba(24,37,51,.94);border:1px solid rgba(120,175,230,.22);border-radius:14px;padding:11px 13px;margin:4px 0}
:is(.cnui-msg-telegram.cnui-msg-theme-light,.x-risu-cnui-msg-telegram.x-risu-cnui-msg-theme-light) :is(.cnui-msg-channel-post,.x-risu-cnui-msg-channel-post){background:#fff;border-color:#c6d7e8}
:is(.cnui-msg-telegram,.x-risu-cnui-msg-telegram) :is(.cnui-msg-channel-author,.x-risu-cnui-msg-channel-author){font-size:12.5px!important;font-weight:800!important;color:#66b8ff;margin-bottom:5px}
:is(.cnui-msg-telegram,.x-risu-cnui-msg-telegram) :is(.cnui-msg-channel-meta,.x-risu-cnui-msg-channel-meta){display:flex;justify-content:flex-end;gap:10px;margin-top:8px;font-size:10.5px!important;opacity:.7}

/* 3. iOS Messages (iMessage Blue / SMS Green) */
:is(.cnui-msg-iosmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-theme-dark){background:#000;color:#fff;border-color:#26262a}
:is(.cnui-msg-iosmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-ios,.x-risu-cnui-msg-head-ios){background:#141416;border-bottom-color:#27272a}
:is(.cnui-msg-iosmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#262628;color:#fff}
:is(.cnui-msg-iosmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-ios,.x-risu-cnui-msg-input-ios){background:#111113;border-top-color:#27272a}
:is(.cnui-msg-iosmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#1c1c1e;border:1px solid #323236;color:#98989f}
:is(.cnui-msg-iosmsg.cnui-msg-theme-light,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-theme-light){background:#fff;color:#111;border-color:#dcdce0}
:is(.cnui-msg-iosmsg.cnui-msg-theme-light,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-ios,.x-risu-cnui-msg-head-ios){background:#f7f7f9;color:#111;border-bottom-color:#e2e2e7}
:is(.cnui-msg-iosmsg.cnui-msg-theme-light,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#E5E5EA;color:#111}
:is(.cnui-msg-iosmsg.cnui-msg-theme-light,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-ios,.x-risu-cnui-msg-input-ios){background:#f7f7f9;border-top-color:#e2e2e7;color:#555}
:is(.cnui-msg-iosmsg.cnui-msg-theme-light,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#fff;border:1px solid #d5d5db;color:#777}
:is(.cnui-msg-iosmsg.cnui-msg-ios-imessage,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-ios-imessage) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#007AFF;color:#fff}
:is(.cnui-msg-iosmsg.cnui-msg-ios-sms,.x-risu-cnui-msg-iosmsg.x-risu-cnui-msg-ios-sms) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#34C759;color:#fff}
:is(.cnui-msg-iosmsg,.x-risu-cnui-msg-iosmsg) :is(.cnui-msg-bubble-self.cnui-msg-tail,.x-risu-cnui-msg-bubble-self.x-risu-cnui-msg-tail){border-bottom-right-radius:4px}
:is(.cnui-msg-iosmsg,.x-risu-cnui-msg-iosmsg) :is(.cnui-msg-bubble-peer.cnui-msg-tail,.x-risu-cnui-msg-bubble-peer.x-risu-cnui-msg-tail){border-bottom-left-radius:4px}
:is(.cnui-msg-iosmsg,.x-risu-cnui-msg-iosmsg) :is(.cnui-msg-ios-status,.x-risu-cnui-msg-ios-status){display:flex;gap:5px;justify-content:flex-end;margin-top:2px;padding-right:4px;font-size:10px!important;font-weight:600!important;opacity:.68}

/* 4. Android Messages (Samsung One UI) */
:is(.cnui-msg-androidmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-dark){background:#0B0D10;color:#eef2f7;border-color:#262b34}
:is(.cnui-msg-androidmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-android,.x-risu-cnui-msg-head-android){background:#14171c;border-bottom-color:#232830}
:is(.cnui-msg-androidmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#25282E;color:#eef2f7}
:is(.cnui-msg-androidmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#1D6CF2;color:#fff}
:is(.cnui-msg-androidmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-android,.x-risu-cnui-msg-input-android){background:#14171c}
:is(.cnui-msg-androidmsg.cnui-msg-theme-dark,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#242831;color:#9aa3b2}
:is(.cnui-msg-androidmsg.cnui-msg-theme-light,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-light){background:#F6F7F9;color:#111;border-color:#d8dde4}
:is(.cnui-msg-androidmsg.cnui-msg-theme-light,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-android,.x-risu-cnui-msg-head-android){background:#fff;color:#111;border-bottom-color:#e4e8ee}
:is(.cnui-msg-androidmsg.cnui-msg-theme-light,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#fff;color:#111;border:1px solid #e6e9ef}
:is(.cnui-msg-androidmsg.cnui-msg-theme-light,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#0B57D0;color:#fff}
:is(.cnui-msg-androidmsg.cnui-msg-theme-light,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-android,.x-risu-cnui-msg-input-android){background:#fff;color:#555;border-top-color:#e4e8ee}
:is(.cnui-msg-androidmsg.cnui-msg-theme-light,.x-risu-cnui-msg-androidmsg.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#eff2f6;color:#556}
:is(.cnui-msg-androidmsg,.x-risu-cnui-msg-androidmsg) :is(.cnui-msg-bubble,.x-risu-cnui-msg-bubble){border-radius:20px;padding:9px 13px}
:is(.cnui-msg-androidmsg,.x-risu-cnui-msg-androidmsg) :is(.cnui-msg-read,.x-risu-cnui-msg-read){color:#70a9ff}

/* 5. KakaoTalk (#BACEE0 + #FEE500) */
:is(.cnui-msg-kakao.cnui-msg-theme-light,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-light){background:#BACEE0;color:#191919;border-color:#9eb5cb}
:is(.cnui-msg-kakao.cnui-msg-theme-light,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-kakao,.x-risu-cnui-msg-head-kakao){background:#A9BDCE;color:#191919;border-bottom-color:rgba(0,0,0,.08)}
:is(.cnui-msg-kakao.cnui-msg-theme-light,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#FFFFFF;color:#191919}
:is(.cnui-msg-kakao.cnui-msg-theme-light,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#FEE500;color:#191919}
:is(.cnui-msg-kakao.cnui-msg-theme-light,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-light) :is(.cnui-msg-meta-col,.x-risu-cnui-msg-meta-col){color:#2b3a4a}
:is(.cnui-msg-kakao.cnui-msg-theme-light,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-kakao,.x-risu-cnui-msg-input-kakao){background:#FFFFFF;color:#555;border-top-color:#d4dce6}
:is(.cnui-msg-kakao.cnui-msg-theme-light,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#f2f3f5;color:#666}
:is(.cnui-msg-kakao.cnui-msg-theme-dark,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-dark){background:#1A1B1E;color:#f1f3f5;border-color:#2d3036}
:is(.cnui-msg-kakao.cnui-msg-theme-dark,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-kakao,.x-risu-cnui-msg-head-kakao){background:#222429;color:#fff}
:is(.cnui-msg-kakao.cnui-msg-theme-dark,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#2C2E33;color:#f1f3f5}
:is(.cnui-msg-kakao.cnui-msg-theme-dark,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#FEE500;color:#191919}
:is(.cnui-msg-kakao.cnui-msg-theme-dark,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-kakao,.x-risu-cnui-msg-input-kakao){background:#222429}
:is(.cnui-msg-kakao.cnui-msg-theme-dark,.x-risu-cnui-msg-kakao.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#2c2e33;color:#9aa}
:is(.cnui-msg-kakao,.x-risu-cnui-msg-kakao) :is(.cnui-msg-kakao-unread,.x-risu-cnui-msg-kakao-unread){color:#FEE500!important;font-weight:800!important;font-style:normal;font-size:10.5px!important;text-shadow:0 0 1px rgba(0,0,0,.45)}
:is(.cnui-msg-kakao,.x-risu-cnui-msg-kakao) :is(.cnui-msg-bubble-self.cnui-msg-tail,.x-risu-cnui-msg-bubble-self.x-risu-cnui-msg-tail){border-top-right-radius:4px}
:is(.cnui-msg-kakao,.x-risu-cnui-msg-kakao) :is(.cnui-msg-bubble-peer.cnui-msg-tail,.x-risu-cnui-msg-bubble-peer.x-risu-cnui-msg-tail){border-top-left-radius:4px}

/* 6. Discord (#313338 flat channel/DM layout) */
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord){width:min(100%,540px);background:#313338;color:#DBDEE1;border-color:#1E1F22;border-radius:12px}
:is(.cnui-msg-discord.cnui-msg-theme-light,.x-risu-cnui-msg-discord.x-risu-cnui-msg-theme-light){background:#FFFFFF;color:#313338;border-color:#dcdfe4}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-msg-head-discord,.x-risu-cnui-msg-head-discord){background:#2B2D31;color:#F2F3F5;border-bottom-color:#1E1F22}
:is(.cnui-msg-discord.cnui-msg-theme-light,.x-risu-cnui-msg-discord.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-discord,.x-risu-cnui-msg-head-discord){background:#F2F3F5;color:#060607;border-bottom-color:#e1e3e8}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-msg-input-discord,.x-risu-cnui-msg-input-discord){background:#313338;border-top-color:#232428}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#383A40;color:#949BA4;border-radius:8px}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-row,.x-risu-cnui-dc-row){display:flex;align-items:flex-start;gap:10px;padding:3px 2px;margin-top:6px}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-row.is-cont,.x-risu-cnui-dc-row.x-risu-is-cont){margin-top:0;padding-top:1px}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-av,.x-risu-cnui-dc-av){width:34px;height:34px;flex:0 0 34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:800!important;font-size:13px!important;color:#fff;background:var(--cnui-peer-col,#5865F2)}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-av.cnui-msg-avatar-ghost,.x-risu-cnui-dc-av.x-risu-cnui-msg-avatar-ghost){background:transparent!important}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-main,.x-risu-cnui-dc-main){flex:1 1 auto;min-width:0}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-meta,.x-risu-cnui-dc-meta){display:flex;align-items:baseline;gap:7px;margin-bottom:2px}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-nick,.x-risu-cnui-dc-nick){font-size:13.5px!important;font-weight:750!important}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-time,.x-risu-cnui-dc-time){font-size:10.5px!important;color:#949BA4!important}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-reply,.x-risu-cnui-dc-reply){display:flex;align-items:center;gap:6px;font-size:11.5px!important;color:#B5BAC1!important;margin:0 0 3px 16px;padding-left:10px;border-left:2px solid #4E5058;border-top:2px solid #4E5058;border-top-left-radius:6px;padding-top:2px}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-reply,.x-risu-cnui-dc-reply) b{color:#F2F3F5!important;font-weight:700!important}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-reacts,.x-risu-cnui-dc-reacts){display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}
:is(.cnui-msg-discord,.x-risu-cnui-msg-discord) :is(.cnui-dc-react,.x-risu-cnui-dc-react){display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:7px;background:#2B2D31!important;border:1px solid #3F4147;font-size:11.5px!important;color:#DBDEE1!important;font-weight:600!important}

/* 7. WhatsApp (#0B141A + #005C4B + Blue Double Check) */
:is(.cnui-msg-whatsapp.cnui-msg-theme-dark,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-dark){background:#0B141A;color:#E9EDEF;border-color:#1f2c34}
:is(.cnui-msg-whatsapp.cnui-msg-theme-dark,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-wa,.x-risu-cnui-msg-head-wa){background:#202C33;color:#E9EDEF;border-bottom-color:#2a3942}
:is(.cnui-msg-whatsapp.cnui-msg-theme-dark,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#202C33;color:#E9EDEF}
:is(.cnui-msg-whatsapp.cnui-msg-theme-dark,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#005C4B;color:#E9EDEF}
:is(.cnui-msg-whatsapp.cnui-msg-theme-dark,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-wa,.x-risu-cnui-msg-input-wa){background:#202C33}
:is(.cnui-msg-whatsapp.cnui-msg-theme-dark,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#2A3942;color:#8696A0}
:is(.cnui-msg-whatsapp.cnui-msg-theme-light,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-light){background:#EFEAE2;color:#111B21;border-color:#d4cec3}
:is(.cnui-msg-whatsapp.cnui-msg-theme-light,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-wa,.x-risu-cnui-msg-head-wa){background:#008069;color:#fff}
:is(.cnui-msg-whatsapp.cnui-msg-theme-light,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#FFFFFF;color:#111B21}
:is(.cnui-msg-whatsapp.cnui-msg-theme-light,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#D9FDD3;color:#111B21}
:is(.cnui-msg-whatsapp.cnui-msg-theme-light,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-wa,.x-risu-cnui-msg-input-wa){background:#F0F2F5;color:#54656F}
:is(.cnui-msg-whatsapp.cnui-msg-theme-light,.x-risu-cnui-msg-whatsapp.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#fff;color:#667781}
:is(.cnui-msg-whatsapp,.x-risu-cnui-msg-whatsapp) :is(.cnui-msg-tg-inline,.x-risu-cnui-msg-tg-inline){display:inline-flex;align-items:center;gap:3px;float:right;margin:5px 0 -2px 10px;font-size:10px!important}
:is(.cnui-msg-whatsapp,.x-risu-cnui-msg-whatsapp) :is(.cnui-msg-tg-inline,.x-risu-cnui-msg-tg-inline) :is(.cnui-sp,.x-risu-cnui-sp){width:14px!important;height:14px!important}

/* 8. Instagram DM (#000000 + Purple-Blue Accent + Heart Reaction) */
:is(.cnui-msg-instagramdm.cnui-msg-theme-dark,.x-risu-cnui-msg-instagramdm.x-risu-cnui-msg-theme-dark){background:#000000;color:#F5F5F5;border-color:#262626}
:is(.cnui-msg-instagramdm.cnui-msg-theme-dark,.x-risu-cnui-msg-instagramdm.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-ig,.x-risu-cnui-msg-head-ig){background:#000000;color:#fff;border-bottom-color:#262626}
:is(.cnui-msg-instagramdm.cnui-msg-theme-dark,.x-risu-cnui-msg-instagramdm.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#262626;color:#F5F5F5}
:is(.cnui-msg-instagramdm.cnui-msg-theme-dark,.x-risu-cnui-msg-instagramdm.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-ig,.x-risu-cnui-msg-input-ig){background:#000;border-top-color:#262626}
:is(.cnui-msg-instagramdm.cnui-msg-theme-dark,.x-risu-cnui-msg-instagramdm.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#121212;border:1px solid #363636;color:#a8a8a8}
:is(.cnui-msg-instagramdm.cnui-msg-theme-light,.x-risu-cnui-msg-instagramdm.x-risu-cnui-msg-theme-light){background:#FFFFFF;color:#111;border-color:#dbdbdb}
:is(.cnui-msg-instagramdm.cnui-msg-theme-light,.x-risu-cnui-msg-instagramdm.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-ig,.x-risu-cnui-msg-head-ig){background:#fff;color:#111;border-bottom-color:#efefef}
:is(.cnui-msg-instagramdm.cnui-msg-theme-light,.x-risu-cnui-msg-instagramdm.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#EFEFEF;color:#111}
:is(.cnui-msg-instagramdm,.x-risu-cnui-msg-instagramdm) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:linear-gradient(135deg,#6B5BFF,#3797F0);color:#FFFFFF}
:is(.cnui-msg-instagramdm,.x-risu-cnui-msg-instagramdm) :is(.cnui-msg-bubble,.x-risu-cnui-msg-bubble){border-radius:20px}
:is(.cnui-msg-instagramdm,.x-risu-cnui-msg-instagramdm) :is(.cnui-msg-heart-badge,.x-risu-cnui-msg-heart-badge){display:inline-flex;align-items:center;padding:2px 5px;border-radius:999px;background:#262626;border:1px solid #3a3a3a;margin-top:-6px;margin-left:6px;align-self:flex-start}
:is(.cnui-msg-instagramdm,.x-risu-cnui-msg-instagramdm) :is(.cnui-msg-heart-badge,.x-risu-cnui-msg-heart-badge) :is(.cnui-sp,.x-risu-cnui-sp){width:12px!important;height:12px!important}

/* 9. X DM (#000000 + #1D9BF0) */
:is(.cnui-msg-xdm.cnui-msg-theme-dark,.x-risu-cnui-msg-xdm.x-risu-cnui-msg-theme-dark){background:#000000;color:#E7E9EA;border-color:#2F3336}
:is(.cnui-msg-xdm.cnui-msg-theme-dark,.x-risu-cnui-msg-xdm.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-xdm,.x-risu-cnui-msg-head-xdm){background:#000;color:#E7E9EA;border-bottom-color:#2F3336}
:is(.cnui-msg-xdm.cnui-msg-theme-dark,.x-risu-cnui-msg-xdm.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#2F3336;color:#E7E9EA}
:is(.cnui-msg-xdm.cnui-msg-theme-dark,.x-risu-cnui-msg-xdm.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-xdm,.x-risu-cnui-msg-input-xdm){background:#000;border-top-color:#2F3336}
:is(.cnui-msg-xdm.cnui-msg-theme-dark,.x-risu-cnui-msg-xdm.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#202327;color:#71767B}
:is(.cnui-msg-xdm.cnui-msg-theme-light,.x-risu-cnui-msg-xdm.x-risu-cnui-msg-theme-light){background:#FFFFFF;color:#0F1419;border-color:#EFF3F4}
:is(.cnui-msg-xdm.cnui-msg-theme-light,.x-risu-cnui-msg-xdm.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#EFF3F4;color:#0F1419}
:is(.cnui-msg-xdm,.x-risu-cnui-msg-xdm) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#1D9BF0;color:#FFFFFF}
:is(.cnui-msg-xdm,.x-risu-cnui-msg-xdm) :is(.cnui-msg-tg-inline,.x-risu-cnui-msg-tg-inline){display:inline-flex;align-items:center;gap:3px;float:right;margin:5px 0 -2px 8px;font-size:10px!important}
:is(.cnui-msg-xdm,.x-risu-cnui-msg-xdm) :is(.cnui-msg-tg-inline,.x-risu-cnui-msg-tg-inline) :is(.cnui-sp,.x-risu-cnui-sp){width:13px!important;height:13px!important}

/* 10. General Messenger */
:is(.cnui-msg-general.cnui-msg-theme-dark,.x-risu-cnui-msg-general.x-risu-cnui-msg-theme-dark){background:#131720;color:#e8eef6;border-color:#2a3345}
:is(.cnui-msg-general.cnui-msg-theme-dark,.x-risu-cnui-msg-general.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-gen,.x-risu-cnui-msg-head-gen){background:#1a202d;color:#fff}
:is(.cnui-msg-general.cnui-msg-theme-dark,.x-risu-cnui-msg-general.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#242c3d;color:#eef3fa}
:is(.cnui-msg-general.cnui-msg-theme-dark,.x-risu-cnui-msg-general.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#3b82f6;color:#fff}
:is(.cnui-msg-general.cnui-msg-theme-dark,.x-risu-cnui-msg-general.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-gen,.x-risu-cnui-msg-input-gen){background:#1a202d}
:is(.cnui-msg-general.cnui-msg-theme-dark,.x-risu-cnui-msg-general.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#242c3d;color:#93a1b8}
:is(.cnui-msg-general.cnui-msg-theme-light,.x-risu-cnui-msg-general.x-risu-cnui-msg-theme-light){background:#f5f7fa;color:#111;border-color:#d4dce6}
:is(.cnui-msg-general.cnui-msg-theme-light,.x-risu-cnui-msg-general.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-gen,.x-risu-cnui-msg-head-gen){background:#fff;color:#111;border-bottom-color:#e3e8ef}
:is(.cnui-msg-general.cnui-msg-theme-light,.x-risu-cnui-msg-general.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#fff;color:#111;border:1px solid #e2e8f0}
:is(.cnui-msg-general.cnui-msg-theme-light,.x-risu-cnui-msg-general.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#2563eb;color:#fff}

/* 11. Karrot Chat (#FF6F0F) */
:is(.cnui-msg-karrotchat.cnui-msg-theme-light,.x-risu-cnui-msg-karrotchat.x-risu-cnui-msg-theme-light){background:#FFFFFF;color:#212124;border-color:#e5e7eb}
:is(.cnui-msg-karrotchat.cnui-msg-theme-light,.x-risu-cnui-msg-karrotchat.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-karrot,.x-risu-cnui-msg-head-karrot){background:#FFFFFF;color:#212124;border-bottom-color:#eceef2}
:is(.cnui-msg-karrotchat.cnui-msg-theme-light,.x-risu-cnui-msg-karrotchat.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#F2F3F6;color:#212124}
:is(.cnui-msg-karrotchat.cnui-msg-theme-light,.x-risu-cnui-msg-karrotchat.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-karrot,.x-risu-cnui-msg-input-karrot){background:#FFFFFF;color:#555;border-top-color:#eceef2}
:is(.cnui-msg-karrotchat.cnui-msg-theme-light,.x-risu-cnui-msg-karrotchat.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#F2F3F6;color:#6b7280}
:is(.cnui-msg-karrotchat.cnui-msg-theme-dark,.x-risu-cnui-msg-karrotchat.x-risu-cnui-msg-theme-dark){background:#17191D;color:#eef2f7;border-color:#2b303a}
:is(.cnui-msg-karrotchat.cnui-msg-theme-dark,.x-risu-cnui-msg-karrotchat.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-karrot,.x-risu-cnui-msg-head-karrot){background:#1e2127;color:#fff;border-bottom-color:#2b303a}
:is(.cnui-msg-karrotchat.cnui-msg-theme-dark,.x-risu-cnui-msg-karrotchat.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#272b33;color:#eef2f7}
:is(.cnui-msg-karrotchat.cnui-msg-theme-dark,.x-risu-cnui-msg-karrotchat.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-karrot,.x-risu-cnui-msg-input-karrot){background:#1e2127;border-top-color:#2b303a}
:is(.cnui-msg-karrotchat.cnui-msg-theme-dark,.x-risu-cnui-msg-karrotchat.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#272b33;color:#9aa3b2}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#FF6F0F;color:#FFFFFF}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-temp,.x-risu-cnui-msg-karrot-temp){display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border-radius:999px;background:rgba(255,111,15,.14);color:#FF6F0F!important;font-size:11px!important;font-weight:800!important}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-deal,.x-risu-cnui-msg-karrot-deal){display:flex;align-items:center;gap:10px;padding:9px 13px;border-bottom:1px solid rgba(148,163,184,.2);background:rgba(255,111,15,.06)}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-thumb,.x-risu-cnui-msg-karrot-thumb){width:36px;height:36px;flex:0 0 36px;border-radius:8px;background:rgba(255,111,15,.14);display:inline-flex;align-items:center;justify-content:center}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-deal-info,.x-risu-cnui-msg-karrot-deal-info){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-deal-top,.x-risu-cnui-msg-karrot-deal-top){display:flex;align-items:center;gap:6px;min-width:0}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-deal-top,.x-risu-cnui-msg-karrot-deal-top) strong{font-size:13px!important;font-weight:700!important;color:inherit!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-deal-price,.x-risu-cnui-msg-karrot-deal-price){font-size:12.5px!important;font-weight:800!important}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-status,.x-risu-cnui-msg-karrot-status){padding:1px 6px;border-radius:5px;font-size:10.5px!important;font-weight:800!important;flex-shrink:0;background:rgba(255,111,15,.16);color:#FF6F0F!important}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-status.is-reserved,.x-risu-cnui-msg-karrot-status.x-risu-is-reserved){background:rgba(34,197,94,.18);color:#16a34a!important}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-status.is-sold,.x-risu-cnui-msg-karrot-status.x-risu-is-sold){background:rgba(148,163,184,.2);color:#64748b!important}
:is(.cnui-msg-karrotchat,.x-risu-cnui-msg-karrotchat) :is(.cnui-msg-karrot-status.is-free,.x-risu-cnui-msg-karrot-status.x-risu-is-free){background:rgba(251,146,60,.2);color:#ea580c!important}

/* 12. DearU bubble (#A855F7 — root .cnui-msg-dearububble to avoid .cnui-msg-bubble collision) */
:is(.cnui-msg-dearububble.cnui-msg-theme-light,.x-risu-cnui-msg-dearububble.x-risu-cnui-msg-theme-light){background:#FAF7FF;color:#221B2E;border-color:#E7DCFA}
:is(.cnui-msg-dearububble.cnui-msg-theme-light,.x-risu-cnui-msg-dearububble.x-risu-cnui-msg-theme-light) :is(.cnui-msg-head-dearububble,.x-risu-cnui-msg-head-dearububble){background:#FFFFFF;color:#221B2E;border-bottom-color:#EFE6FD}
:is(.cnui-msg-dearububble.cnui-msg-theme-light,.x-risu-cnui-msg-dearububble.x-risu-cnui-msg-theme-light) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#FFFFFF;color:#221B2E;border:1px solid #EDE4FC}
:is(.cnui-msg-dearububble.cnui-msg-theme-light,.x-risu-cnui-msg-dearububble.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-dearububble,.x-risu-cnui-msg-input-dearububble){background:#FFFFFF;color:#6B5B8A;border-top-color:#EFE6FD}
:is(.cnui-msg-dearububble.cnui-msg-theme-light,.x-risu-cnui-msg-dearububble.x-risu-cnui-msg-theme-light) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#F5EEFF;color:#7E6A9E}
:is(.cnui-msg-dearububble.cnui-msg-theme-dark,.x-risu-cnui-msg-dearububble.x-risu-cnui-msg-theme-dark){background:#16121F;color:#F3ECFF;border-color:#302544}
:is(.cnui-msg-dearububble.cnui-msg-theme-dark,.x-risu-cnui-msg-dearububble.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-head-dearububble,.x-risu-cnui-msg-head-dearububble){background:#1E182B;color:#FFFFFF;border-bottom-color:#302544}
:is(.cnui-msg-dearububble.cnui-msg-theme-dark,.x-risu-cnui-msg-dearububble.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-bubble-peer,.x-risu-cnui-msg-bubble-peer){background:#272038;color:#F3ECFF}
:is(.cnui-msg-dearububble.cnui-msg-theme-dark,.x-risu-cnui-msg-dearububble.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-dearububble,.x-risu-cnui-msg-input-dearububble){background:#1E182B;border-top-color:#302544}
:is(.cnui-msg-dearububble.cnui-msg-theme-dark,.x-risu-cnui-msg-dearububble.x-risu-cnui-msg-theme-dark) :is(.cnui-msg-input-pill,.x-risu-cnui-msg-input-pill){background:#272038;color:#B4A3D1}
:is(.cnui-msg-dearububble,.x-risu-cnui-msg-dearububble) :is(.cnui-msg-bubble-self,.x-risu-cnui-msg-bubble-self){background:#A855F7;color:#FFFFFF}
:is(.cnui-msg-dearububble,.x-risu-cnui-msg-dearububble) :is(.cnui-msg-dearububble-badge,.x-risu-cnui-msg-dearububble-badge){display:inline-block;margin-left:5px;padding:1px 6px;border-radius:999px;background:#A855F7;color:#FFFFFF!important;font-size:9.5px!important;font-weight:800!important;letter-spacing:.03em;vertical-align:middle}
:is(.cnui-msg-dearububble,.x-risu-cnui-msg-dearububble) :is(.cnui-msg-dearububble-bar,.x-risu-cnui-msg-dearububble-bar){display:flex;align-items:center;gap:7px;padding:7px 13px;background:rgba(168,85,247,.09);border-bottom:1px solid rgba(168,85,247,.18);font-size:12px!important}
:is(.cnui-msg-dearububble,.x-risu-cnui-msg-dearububble) :is(.cnui-msg-dearububble-grp,.x-risu-cnui-msg-dearububble-grp){font-weight:800!important;color:#9333EA!important}
:is(.cnui-msg-dearububble,.x-risu-cnui-msg-dearububble) :is(.cnui-msg-dearububble-sub,.x-risu-cnui-msg-dearububble-sub){margin-left:auto;padding:2px 8px;border-radius:999px;background:rgba(236,72,153,.14);color:#DB2777!important;font-size:11px!important;font-weight:800!important}

:is(.cnui-msg-theme-light,.x-risu-cnui-msg-theme-light):not(.cnui-msg-whatsapp,.x-risu-cnui-msg-whatsapp) :is(.cnui-msg-head,.x-risu-cnui-msg-head) :is(.cnui-sp-msg-back,.x-risu-cnui-sp-msg-back,.cnui-sp-msg-call,.x-risu-cnui-sp-msg-call){filter:brightness(.22)}
:is(.cnui-msg-theme-light,.x-risu-cnui-msg-theme-light):not(.cnui-msg-whatsapp,.x-risu-cnui-msg-whatsapp) :is(.cnui-msg-head,.x-risu-cnui-msg-head) :is(.cnui-sp-msg-search,.x-risu-cnui-sp-msg-search,.cnui-sp-msg-menu,.x-risu-cnui-sp-msg-menu){filter:brightness(.22)}
@media(max-width:440px){:is(.cnui-msg,.x-risu-cnui-msg){border-radius:14px}:is(.cnui-msg,.x-risu-cnui-msg) :is(.cnui-msg-col,.x-risu-cnui-msg-col){max-width:88%}}
`;
