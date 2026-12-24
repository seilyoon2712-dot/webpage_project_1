// 로테이션 이벤트 미니게임 「상자 쌓기」(콘텐츠 03 §3-4 · 지시서 65 §7). 움직이는 상자를 눌러 떨어뜨려 20층까지 쌓는다
//  R = 규칙(화면 없음 · 자동 판 시험용) · create = 화면. 저장은 난수를 쓴 직후 · 보여 주기 전에 한다
(() => {
"use strict";
// ── 규칙
var R = (function () {
  // 폭은 화면 단위(가로 375). TOP = 처음 폭 · MIN = 가장 좁은 탑 · FIT = 이만큼 안이면 「딱 맞음」 · GROW = 딱 맞을 때 넓어지는 폭
  var N = 20, TOP = 150, MIN = 50, FIT = 7, GROW = 6, GOLD = 0.5, SLIDE = 16, WIND = 1.35, BIRD = 0.2, SPEED = [130, 145, 140, 155], PICK = [5, 10, 15], WHEN = [3, 8, 13, 17], KINDS = ["glue", "base", "ice", "wind", "bird"], A = 142;
  function has(a, v) { return a.indexOf(v) >= 0; }
  // S = { day, fl: 쌓은 층, T: 층마다 [가운데 x, 폭, 종류], x · w: 탑 꼭대기, miss, max: 봐주는 빗나감 수, E: 깜짝 일 차례, ev: 일어난 수, glue: 안 잘리는 남은 수, ask: 상자를 고르는 중, c: 매달린 상자 { k, w, m: 움직임, side, v, ice }, got: 이미 받은 금 상자 층, n: 매단 수, end }
  function fresh(day, rnd, kept) {
    var E = KINDS.slice(), i, j, t; for (i = E.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = E[i]; E[i] = E[j]; E[j] = t; }
    E = E.slice(0, 4); if (E[0] === "base") { E[0] = E[1]; E[1] = "base"; } // 3층에서는 아직 좁아지지 않아 새 받침이 뜻이 없다
    var S = { day: day, fl: 0, T: [], x: 0, w: TOP, miss: 0, max: kept ? 6 : 3, E: E, ev: 0, glue: 0, ask: false, c: null, got: kept ? kept.got.slice() : [], n: 0, end: "" }; hang(S, "wood", S.w); return S;
  }
  function memo(S) { return { got: S.got.slice() }; }
  // 움직임: 0 = 좌우로 · 1 = 한쪽 끝에서 나와 반대쪽으로 사라지고 다시 반대쪽에서 · 2 = 가운데서 느려짐. 4일째는 5층마다 바뀐다
  function moveOf(S) { return S.day < 4 ? S.day - 1 : [0, 1, 2, 1][Math.min(3, Math.floor(S.fl / 5))]; }
  function hang(S, k, w, o) { var m = moveOf(S); S.n++; S.c = Object.assign({ k: k === "wood" && S.fl % 2 ? "red" : k, w: w, m: m, side: S.n % 2 ? -1 : 1, v: SPEED[S.day - 1], ice: 0 }, o || {}); }
  // t초 뒤 상자의 가운데(탑 꼭대기에서 얼마나 떨어졌는지)
  function pos(c, t) {
    var a = c.m === 1 ? A + 90 : A, q = (c.v * t) / a, u = q % 4, z = u < 2 ? u - 1 : 3 - u; if (c.m === 2) z = (z * (0.88 + 0.4 * z * z)) / 1.1; return -c.side * -z * a;
  }
  // 떨어뜨리기: d = 놓은 순간 상자가 탑 꼭대기에서 벗어난 거리. 일어난 일 목록을 돌려준다
  function drop(S, d, rnd) {
    var c = S.c; if (!c || S.ask || S.end) return null; var ev = [], w0 = S.w, x0 = S.x, land = d; S.c = null; if (c.ice) d += c.ice * SLIDE;
    var lim = (w0 + c.w) / 2, a = Math.abs(d), gold = c.k === "gold", in2 = Math.max(FIT, (w0 - c.w) / 2);
    if (a >= lim - 2) { // 완전히 빗나감: 그 층을 같은 상자로 다시
      S.miss++; ev.push({ t: "miss", d: d, land: land, c: c, left: S.max - S.miss }); if (S.miss > S.max) { S.end = "lose"; ev.push({ t: "end", win: false }); return ev; }
      hang(S, c.k === "red" ? "wood" : c.k, c.w, { ice: c.ice }); ev.push({ t: "hang" }); return ev;
    }
    var nx, nw, how; if (a <= FIT) { how = "fit"; nx = x0; nw = gold ? c.w : Math.min(TOP, c.w + GROW); } else if (S.glue > 0) { how = "glue"; nx = x0 + d; nw = c.w; } else if (a <= in2) { how = "in"; nx = x0 + d; nw = c.w; }
    else { how = "cut"; var l = Math.max(x0 - w0 / 2, x0 + d - c.w / 2), r = Math.min(x0 + w0 / 2, x0 + d + c.w / 2); nx = (l + r) / 2; nw = r - l; if (nw < MIN) { nw = Math.min(MIN, c.w); nx = d > 0 ? r - nw / 2 : l + nw / 2; } }
    if (S.glue > 0) S.glue--; S.fl++; S.x = nx; S.w = nw; S.T.push([nx, nw, c.k]); ev.push({ t: "land", how: how, d: d, land: land, c: c, x0: x0, x: nx, w: nw, fl: S.fl });
    if (gold) { S.got.push(S.fl); var q = rnd(); ev.push({ t: "gold", name: "gold" + S.fl, kind: q < 0.03 ? "core5" : q < 0.08 ? "core2" : "core1" }); }
    if (S.fl >= N) { S.end = "win"; ev.push({ t: "end", win: true }); return ev; }
    var o = null; if (has(WHEN, S.fl)) { var k = S.E[S.ev++]; ev.push({ t: k, side: S.x, w0: S.w }); var z = ev[ev.length - 1]; if (k === "glue") S.glue = 2; else if (k === "base") S.w = TOP; else if (k === "bird") { z.dir = rnd() < 0.5 ? -1 : 1; var cut = Math.min(S.w * BIRD, S.w - MIN); if (cut > 0) { S.w -= cut; S.x -= (z.dir * cut) / 2; } z.cut = Math.max(0, cut); } else o = k === "ice" ? { k: "ice", ice: rnd() < 0.5 ? -1 : 1 } : { v: SPEED[S.day - 1] * WIND, wind: 1 }; z.x = S.x; z.w = S.w; if (k === "base" || k === "bird") { var top = S.T[S.T.length - 1]; top[0] = S.x; top[1] = S.w; } }
    if (has(PICK, S.fl) && !has(S.got, S.fl + 1)) { S.ask = true; ev.push({ t: "ask" }); return ev; }
    hang(S, "wood", S.w, o); ev.push({ t: "hang" }); return ev;
  }
  function goldW(S) { return Math.max(MIN * 0.84, Math.round(S.w * GOLD)); }
  function choose(S, gold) { if (!S.ask) return null; S.ask = false; hang(S, gold ? "gold" : "wood", gold ? goldW(S) : S.w); return [{ t: "hang" }]; }
  return { N: N, TOP: TOP, MIN: MIN, PICK: PICK, WHEN: WHEN, SPEED: SPEED, fresh: fresh, memo: memo, pos: pos, drop: drop, choose: choose, goldW: goldW, has: has };
})();

RotFrame.define({
  id: "stack",
  rules: R,
  images: { g1: "g1.png", g2: "g2.png", g3: "g3.png", g4: "g4.png", cloud: "cloud.png", star: "star.png", box: "box.png", ic: "ic.png", fx_gather: "../path/fx_gather.png", fx_boom: "../path/fx_boom.png", fx_fade: "../path/fx_fade.png", fx_pillar: "../path/fx_pillar.png", fx_goal: "../path/fx_goal.png", goal: "../path/goal.png", gs_lock: "../../box/gs_lock.png", gs_ready: "../../box/gs_ready.png", gl_lock: "../../box/gl_lock.png", gl_ready: "../../box/gl_ready.png", chest: "../path/chest.png", key: "../path/key.png", btn_go: "../ui/btn_go.png", btn_go_on: "../ui/btn_go_on.png", btn_win: "../ui/btn_win.png", btn_win_on: "../ui/btn_win_on.png", btn_off: "../ui/btn_off.png", cell_on: "../ui/cell_on.png", slot: "../ui/slot.png", gauge_gold: "../ui/gauge_gold.png", ic_ok: "../ui/ic_ok.png" },
  css: `.w{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:linear-gradient(rgba(4,6,15,.55),rgba(4,6,15,.55)),#070b1e var(--space) 50% 30%/cover;image-rendering:pixelated}
.w.is-row{flex-direction:row;align-items:flex-end}
.st{position:relative;flex:none;border-radius:8px;overflow:hidden;background:#070b1e;box-shadow:0 0 0 2px #04060f}
.st.is-in{animation:p-st .3s ease-out both}@keyframes p-st{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}
.b{flex:none;height:52px;display:flex;align-items:center;justify-content:center;position:relative;padding:0 14px;margin:0;border:0 solid transparent;border-image:var(--go) 8 fill/16px round stretch;background:none;image-rendering:pixelated;font:inherit;font-size:17px;font-weight:900;color:#fff;text-shadow:0 2px 0 rgba(4,6,15,.6);touch-action:manipulation;cursor:pointer}
.b:active{border-image-source:var(--go-on)}.b:active>*{transform:translateY(1px)}
.b.is-gold{border-image-source:var(--win);color:#ffe29a}.b.is-gold:active{border-image-source:var(--win-on)}
.b:disabled{border-image-source:var(--off);color:#cbd5e1;cursor:default}.b:disabled>*{transform:none}
.b:focus-visible{outline:2px solid #ffe08a;outline-offset:-4px}
.b>img{height:28px;image-rendering:pixelated}.b>i{position:absolute;right:16px;font-style:normal;display:inline-flex;align-items:center;font-size:20px;color:#ffe08a}.b>i>img{width:26px;margin:0 1px 0 -4px;image-rendering:pixelated}.b>i::before{content:"";width:2px;height:24px;margin-right:10px;background:rgba(228,230,255,.28)}
.b.is-in{animation:p-b .28s cubic-bezier(.2,1.4,.4,1) .5s both}@keyframes p-b{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.hidden{display:none!important}
.ov{position:absolute;inset:0;z-index:2;pointer-events:none}
.ttl{position:absolute;left:0;right:0;top:6%;padding:8px 0 10px;text-align:center;font-size:44px;font-weight:900;line-height:1.1;color:#fff3c4;background:linear-gradient(90deg,rgba(4,6,15,0),rgba(4,6,15,.9) 16% 84%,rgba(4,6,15,0));text-shadow:0 3px 0 #a8480a,0 -2px 0 #04060f,2px 0 0 #04060f,-2px 0 0 #04060f,0 6px 0 #04060f;animation:p-ttl .42s cubic-bezier(.2,1.4,.4,1) both}
.ttl::before,.ttl::after{content:"";position:absolute;left:8%;right:8%;height:2px;background:linear-gradient(90deg,transparent,#ffcf5c,transparent)}.ttl::before{top:0}.ttl::after{bottom:0}
@keyframes p-ttl{from{transform:scale(1.7);opacity:0}to{transform:none;opacity:1}}
.gain{position:absolute;left:0;right:0;bottom:0;padding:26px 0 14px;display:flex;flex-direction:column;align-items:center;gap:9px;background:linear-gradient(180deg,rgba(4,6,15,0),rgba(4,6,15,.88) 38%)}
.rew{position:absolute;z-index:1;display:flex;justify-content:center;gap:10px;width:max-content;transform:translate(-50%,-50%)}
.rew>span{display:inline-flex;align-items:center;gap:6px;padding:7px 14px 7px 9px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated;font-size:28px;font-weight:900;line-height:1;color:#fff3c4;text-shadow:0 2px 0 #04060f;white-space:nowrap;animation:p-out .62s both}.rew>span:nth-child(2){animation-delay:.16s}.rew>span:nth-child(n+3){animation-delay:.3s}
.rew svg,.rew>span>img{width:40px;height:40px}
.rew>span.is-top{font-size:34px;color:#fff;filter:drop-shadow(0 0 5px #fff6c8) drop-shadow(0 0 14px #ffc83d)}.rew>span.is-top svg{width:52px;height:52px}
@keyframes p-out{0%{transform:translate(var(--dx,0),var(--dy,0)) scale(.15);opacity:0;animation-timing-function:cubic-bezier(.15,.7,.4,1)}12%{opacity:1}62%{transform:translate(0,-16px) scale(1.18);animation-timing-function:ease-in}82%{transform:translate(0,3px) scale(.96)}100%{transform:none;opacity:1}}
.pips{display:flex;align-items:center;gap:7px}.pips>i{width:34px;height:14px;border:0 solid transparent;border-image:var(--slot) 6 fill/6px;image-rendering:pixelated;position:relative}
.pips>i.on::after{content:"";position:absolute;inset:4px;background:var(--gold) 0 0/8px 100%;image-rendering:pixelated}.pips>i.new::after{transform-origin:0 50%;animation:p-pip .4s ease-out .45s both}@keyframes p-pip{from{transform:scaleX(0)}to{transform:none}}
.pips>img{width:52px;margin:-8px 0 -4px;image-rendering:auto}.pips.is-full>img{animation:p-full .5s cubic-bezier(.2,1.5,.4,1) .85s both;filter:drop-shadow(0 0 5px #ffd35c)}@keyframes p-full{45%{transform:scale(1.35,.8)}}
.tray{position:absolute;z-index:3;left:6px;top:6px;display:flex;gap:6px;pointer-events:none;opacity:0;transition:opacity .18s}.tray.on{opacity:1}
.tray>span{display:flex;align-items:center;gap:4px;height:38px;padding:0 11px 0 7px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated;font-size:18px;font-weight:900;color:#fff}.tray svg{width:26px;height:26px}.tray>.wait{display:none}
.fly{position:absolute;z-index:4;left:0;top:0;width:28px;height:28px;pointer-events:none;will-change:transform;filter:drop-shadow(0 0 4px rgba(255,224,130,.9))}.fly svg{width:28px;height:28px}
.hp{position:absolute;inset:0;z-index:5;overflow-y:auto;overscroll-behavior:contain;padding:0 10px 14px;background:#0b1030;font-size:13px;line-height:1.4;color:#dbe4ff;touch-action:pan-y;color-scheme:dark;scrollbar-width:thin}
.hp header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;height:44px;margin:0 -10px 6px;padding:0 2px 0 10px;background:#141b45;font-size:15px;font-weight:900;color:#fff}.hp header>button{width:44px;height:44px;margin:0;padding:0;border:0;background:none;cursor:pointer}.hp header>button::before{content:"\\d7";display:block;width:28px;margin:8px;border-radius:50%;background:#33407a;color:#fff;font:900 16px/28px system-ui,sans-serif}
.hp p{margin:0 0 8px}.hp h4{margin:12px 0 6px;font-size:15px;color:#ffe29a}.hp div{display:flex;align-items:center;gap:9px;min-height:44px;padding:3px 0;border-top:1px solid rgba(124,156,240,.25)}.hp div>span{min-width:0;flex:1}.hp b{display:block;font-size:14px;color:#fff}.hp em{flex:none;font-style:normal;font-weight:800;color:#ffe29a}
.cv{position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation}.cv+.cv{cursor:pointer}.cv.is-busy{cursor:default}
.act{flex:none;display:flex;gap:6px}.act>.b{flex:1 1 0;min-width:0}.act>.q{flex:0 0 52px;padding:0;font-size:20px;color:#e0e7ff}
.is-row .act{flex-direction:column}.is-row .act>.b{flex:none;width:100%}.act.is-thin>.b:not(.q){height:auto;min-height:60px;flex-direction:column;padding:4px 2px;font-size:14px;text-align:center}.act.is-thin>.b>i{position:static}.act.is-thin>.b>i::before{display:none}
.pz{position:absolute;z-index:2;left:0;right:0;top:20%;display:flex;justify-content:center;pointer-events:none}.pz>span{display:flex;align-items:center;gap:6px;font-size:44px;font-weight:900;line-height:1;color:#fff3c4;text-shadow:0 3px 0 #a8480a,0 -2px 0 #04060f,2px 0 0 #04060f,-2px 0 0 #04060f,0 6px 0 #04060f;animation:p-pz .42s cubic-bezier(.2,1.5,.4,1) both}.pz svg{width:52px;height:52px;filter:drop-shadow(0 3px 0 #04060f)}.pz.is-1>span{font-size:54px}.pz.is-2>span{font-size:68px;color:#fff;text-shadow:0 4px 0 #86198f,0 -2px 0 #04060f,2px 0 0 #04060f,-2px 0 0 #04060f,0 7px 0 #04060f}.pz.is-2 svg{width:74px;height:74px}
@keyframes p-pz{from{transform:translateY(80px) scale(.2);opacity:0}to{transform:none;opacity:1}}
.act.is-play{align-items:stretch;gap:5px}.act.is-play>.q{flex-basis:44px}.hidden{display:none!important}
.hud{flex:none;order:-1;display:flex;align-items:center;justify-content:center;height:52px;padding:0 4px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated}.hud>span{position:relative;flex:none;width:32px;height:46px}.hud u,.hp u{flex:none;display:block;width:46px;height:46px;background:var(--ic) no-repeat;image-rendering:pixelated}.hud u{position:absolute;left:-7px;top:0}.hud .is-br{opacity:.55}
.hud.is-six{flex-wrap:wrap;width:92px;align-content:center;padding:3px 6px}.hud.is-six>span{width:26px;height:22px}.hud.is-six u{left:-10px;top:-12px;transform:scale(.68)}.is-row .hud{width:100%}
.b{touch-action:none}.cv+.cv{touch-action:none}
.gf{position:absolute;z-index:3;left:0;right:22px;top:22%;display:flex;justify-content:center;gap:12px}.gf>button{position:relative;width:158px;height:250px;margin:0;padding:8px 0 6px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;background:none;image-rendering:pixelated;font:inherit;color:#fff;cursor:pointer;touch-action:manipulation;animation:p-gf .34s cubic-bezier(.2,1.5,.4,1) both;transition:transform .16s,opacity .16s}.gf>button.gold{animation-delay:.09s}.gf>button.gold::before{content:"";position:absolute;inset:5px;background:radial-gradient(circle at 50% 14%,rgba(255,207,92,.42),rgba(255,207,92,0) 62%)}@keyframes p-gf{from{opacity:0;transform:translateY(-70px) scale(.3)}to{opacity:1;transform:none}}
.gf canvas{position:relative;width:140px;height:176px}.gf .v{position:relative;flex:1;display:flex;align-items:center;gap:6px}.gf .v svg{width:42px;height:42px}.gf .v s{width:112px;height:40px;background:var(--bx) 0 0/112px auto no-repeat;height:26px;image-rendering:pixelated}.gf .v b{font-size:30px;font-weight:900;line-height:1;text-shadow:0 3px 0 #3b1d6e,0 -2px 0 #04060f,2px 0 0 #04060f,-2px 0 0 #04060f}
.gf>button:hover,.gf>button:active{filter:brightness(1.2)}.gf>button:focus-visible{outline:3px solid #ffe08a}.gf.is-off>button{animation:none;opacity:0;transform:scale(.8)}.gf.is-off>button.on{opacity:1;transform:scale(1.08);filter:brightness(1.35)}
@media (max-width:340px){.gf{gap:6px;right:18px;top:16%}.gf>button{width:138px}.gf canvas{width:126px;height:158px}}
@media (max-height:420px){.gf{top:2%}.gf>button{width:132px;height:198px;padding:4px 0}.gf canvas{width:112px;height:141px}.gf .v svg{width:32px;height:32px}.gf .v b{font-size:24px}}
.hp section{margin:0 0 8px;padding:8px;border:2px solid #b8792a;border-radius:6px;background:#1c1410}.hp section p{margin:6px 0 0}.hp .ck{border:0;justify-content:center;gap:4px;min-height:0;padding:0}.hp .ck svg{width:32px;height:32px}.hp .ck em{font-size:20px}.hp s{flex:none;height:46px;background:var(--bx) no-repeat;background-size:172px 240px;text-decoration:none;image-rendering:pixelated}.hp div>img{flex:none;width:46px;image-rendering:pixelated}
.rot-still *{animation:none!important;transition:none!important}`,
  text: {
    start: { ko: "시작", en: "Start", "zh-Hans": "开始", "zh-Hant": "開始", ja: "スタート" },
    drop: { ko: "놓기", en: "Drop", "zh-Hans": "放下", "zh-Hant": "放下", ja: "落とす" },
    pick: { ko: "하나를 골라요", en: "Pick one", "zh-Hans": "选择一个", "zh-Hant": "選擇一個", ja: "1つ選ぼう" },
    g_wood: { ko: "넓은 나무 상자: 탑 폭 그대로", en: "Wide wooden crate: the tower keeps its width", "zh-Hans": "宽木箱：塔的宽度不变", "zh-Hant": "寬木箱：塔的寬度不變", ja: "広い木箱：タワーの幅はそのまま" },
    g_gold: { ko: "좁은 금 상자: 펫 코어 1~5, 탑이 좁아짐", en: "Narrow golden crate: 1-5 Pet Cores, but the tower gets narrower", "zh-Hans": "窄金箱：宠物核心1~5个，塔会变窄", "zh-Hant": "窄金箱：寵物核心1~5個，塔會變窄", ja: "せまい金の箱：ペットコア1~5個、タワーがせまくなる" },
    take: { ko: "받기", en: "Claim", "zh-Hans": "领取", "zh-Hant": "領取", ja: "受け取る" },
    again: { ko: "다시 하기", en: "Try again", "zh-Hans": "再来一次", "zh-Hant": "再來一次", ja: "もう一度" },
    clear: { ko: "클리어", en: "Clear", "zh-Hans": "通关", "zh-Hant": "通關", ja: "クリア" },
    help: { ko: "도움말", en: "Help", "zh-Hans": "帮助", "zh-Hant": "說明", ja: "ヘルプ" },
    close: { ko: "닫기", en: "Close", "zh-Hans": "关闭", "zh-Hant": "關閉", ja: "閉じる" },
    h_top: { ko: "화면을 누르면 움직이는 상자가 떨어져요. 20층까지 쌓으면 클리어. 아래 상자 밖으로 나간 부분은 잘려서 탑이 좁아져요.", en: "Tap the screen to drop the moving crate. Stack 20 floors to clear. Any part past the crate below is cut off, so the tower gets narrower.", "zh-Hans": "点击屏幕，移动的箱子就会落下。叠到20层即可通关。超出下方箱子的部分会被切掉，塔会变窄。", "zh-Hant": "點擊螢幕，移動的箱子就會落下。疊到20層即可通關。超出下方箱子的部分會被切掉，塔會變窄。", ja: "画面を押すと動く箱が落ちます。20階まで積むとクリア。下の箱からはみ出した分は切れて、タワーがせまくなります。" },
    n_clear: { ko: "클리어 보상", en: "Clear Reward", "zh-Hans": "通关奖励", "zh-Hant": "通關獎勵", ja: "クリア報酬" }, d_clear: { ko: "아래 중 하나를 받아요. 카드 · 룬 티켓 1~3장(50%) · 유닛 상자 2~5개(40%) · 크레딧 1(10%)", en: "You get one of these: 1–3 Card · Rune Tickets (50%), 2–5 Unit Boxes (40%), or 1 Credit (10%).", "zh-Hans": "获得以下其中一种：卡牌 · 符文券1~3张(50%) · 单位宝箱2~5个(40%) · 信用点1(10%)", "zh-Hant": "獲得以下其中一種：卡牌 · 符文券1~3張(50%) · 單位寶箱2~5個(40%) · 信用點1(10%)", ja: "次のどれか1つをもらえます。カード・ルーンチケット1〜3枚(50%)・兵力の箱2〜5個(40%)・クレジット1(10%)" }, d_clear_core: { ko: "펫 코어 1개도 함께 받아요.", en: "You also get Pet Cores ×1.", "zh-Hans": "另外还会获得宠物核心1个。", "zh-Hant": "另外還會獲得寵物核心1個。", ja: "さらにペットコア1個ももらえます。" },
    h_pick: { ko: "5 · 10 · 15층을 쌓으면 다음 상자를 골라요. 금 상자를 쌓으면 펫 코어 1개(92%) · 2개(5%) · 5개(3%)를 받지만 탑이 좁아져요.", en: "After floors 5, 10 and 15, pick the next crate. Stack a golden crate to get 1 (92%), 2 (5%) or 5 (3%) Pet Cores, but the tower gets narrower.", "zh-Hans": "叠完第5 · 10 · 15层后选择下一个箱子。叠上金箱可获得宠物核心1个(92%) · 2个(5%) · 5个(3%)，但塔会变窄。", "zh-Hant": "疊完第5 · 10 · 15層後選擇下一個箱子。疊上金箱可獲得寵物核心1個(92%) · 2個(5%) · 5個(3%)，但塔會變窄。", ja: "5・10・15階を積むと次の箱を選べます。金の箱を積むとペットコア1個(92%)・2個(5%)・5個(3%)をもらえますが、タワーがせまくなります。" },
    n_fit: { ko: "딱 맞게", en: "Perfect Fit", "zh-Hans": "完美对齐", "zh-Hant": "完美對齊", ja: "ぴったり" }, d_fit: { ko: "거의 어긋나지 않으면 잘리지 않고 탑이 조금 넓어져요.", en: "Land it almost exactly and nothing is cut. The tower even gets a little wider.", "zh-Hans": "几乎没有偏差时不会被切，塔还会变宽一点。", "zh-Hant": "幾乎沒有偏差時不會被切，塔還會變寬一點。", ja: "ほとんどずれなければ切れず、タワーが少し広がります。" },
    n_spare: { ko: "여분 상자", en: "Spare Crates", "zh-Hans": "备用箱子", "zh-Hant": "備用箱子", ja: "予備の箱" }, d_spare: { ko: "완전히 빗나가면 1개를 쓰고 다시 쌓아요. 여분이 없으면 실패.", en: "If you miss completely, 1 is used and you try again. With none left, you fail.", "zh-Hans": "完全落空时用掉1个并重新叠放。没有备用箱子则失败。", "zh-Hant": "完全落空時用掉1個並重新疊放。沒有備用箱子則失敗。", ja: "完全に外すと1つ使って積み直します。予備がなければ失敗。" },
    h_ev: { ko: "쌓다가 생기는 일", en: "Surprises on the Way Up", "zh-Hans": "途中的意外", "zh-Hant": "途中的意外", ja: "とちゅうで起こること" },
    n_glue: { ko: "끈끈이", en: "Sticky Honey", "zh-Hans": "黏黏蜜", "zh-Hant": "黏黏蜜", ja: "ねばねば" }, d_glue: { ko: "다음 두 번은 어긋나도 잘리지 않아요.", en: "The next two crates aren't cut even if they're off.", "zh-Hans": "接下来两次即使偏了也不会被切。", "zh-Hant": "接下來兩次即使偏了也不會被切。", ja: "次の2回は、ずれても切れません。" },
    n_base: { ko: "새 받침", en: "New Base", "zh-Hans": "新底座", "zh-Hant": "新底座", ja: "新しい土台" }, d_base: { ko: "탑 폭이 처음 크기로 돌아와요.", en: "The tower returns to its full width.", "zh-Hans": "塔恢复到最初的宽度。", "zh-Hant": "塔恢復到最初的寬度。", ja: "タワーの幅が最初の大きさに戻ります。" },
    n_ice: { ko: "얼음 상자", en: "Ice Crate", "zh-Hans": "冰箱子", "zh-Hant": "冰箱子", ja: "氷の箱" }, d_ice: { ko: "놓으면 기운 쪽으로 조금 미끄러져요.", en: "Slides a little toward the side it leans.", "zh-Hans": "放下后会朝倾斜的一侧滑一点。", "zh-Hant": "放下後會朝傾斜的一側滑一點。", ja: "落とすと、かたむいた側へ少しすべります。" },
    n_wind: { ko: "돌풍", en: "Gust", "zh-Hans": "狂风", "zh-Hant": "狂風", ja: "突風" }, d_wind: { ko: "이번 상자만 1.35배 빨라요.", en: "This crate moves 1.35 times faster.", "zh-Hans": "只有这个箱子速度变为1.35倍。", "zh-Hant": "只有這個箱子速度變為1.35倍。", ja: "この箱だけ1.35倍の速さになります。" },
    n_bird: { ko: "까치", en: "Magpie", "zh-Hans": "喜鹊", "zh-Hant": "喜鵲", ja: "カササギ" }, d_bird: { ko: "앉은 자리가 부서져 탑 폭이 5분의 1 줄어요.", en: "Breaks the spot it lands on. The tower loses a fifth of its width.", "zh-Hans": "落脚处会碎掉，塔的宽度减少五分之一。", "zh-Hant": "落腳處會碎掉，塔的寬度減少五分之一。", ja: "とまった所がくずれ、タワーの幅が5分の1減ります。" }
  },
  create(ctx) {
  var still = ctx.reduced, day = ctx.day, clk = 0, rate = 1, TL = [], H = 38, KN = { wood: 0, red: 1, gold: 2, ice: 3, stone: 4 }, KH = { wood: 20, red: 18, gold: 19, ice: 21, stone: 23 }, KE = { wood: 10, red: 18, gold: 10, ice: 17, stone: 17 };
  var BAGIC = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 12.5 V8 Q18.5 3.5 24 3.5 Q29.5 3.5 29.5 8 V12.5" fill="none" stroke="#bbf7d0" stroke-width="2.8" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V41 Q39 45 35 45 H13 Q9 45 9 41 Z" fill="#15803d" stroke="#bbf7d0" stroke-width="2.4" stroke-linejoin="round"/><rect x="13.5" y="30.5" width="21" height="11" rx="2.6" fill="#166534" stroke="#bbf7d0" stroke-width="2.1"/><path d="M17 34.5 H31" stroke="#bbf7d0" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V24 Q24 31 9 24 Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="2.2" stroke-linejoin="round"/><rect x="22" y="23" width="4" height="7" fill="#713f12"/><rect x="19.6" y="25" width="8.8" height="7.2" rx="1.3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/><rect x="22.5" y="27.3" width="3" height="2.6" fill="#78350f"/></svg>', CORE = '<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M24 4 L41 14 V34 L24 44 L7 34 V14 Z" fill="#312e81" stroke="#c7d2fe" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 12 L34 18 V30 L24 36 L14 30 V18 Z" fill="#6366f1" stroke="#e0e7ff" stroke-width="1.6"/><circle cx="24" cy="24" r="4.5" fill="#fef3c7"/></svg>';
  var old = ctx.state && ctx.state.r === 1 ? ctx.state : null, S = old || Object.assign(R.fresh(day, ctx.rand, ctx.tries ? ctx.kept || { got: [] } : null), { r: 1 });
  var end = ctx.ended === "clear" ? "win" : ctx.ended ? "lose" : "";
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, out = function (q) { return 1 - Math.pow(1 - q, 3); }, io = function (q) { return q * q * (3 - 2 * q); }, back = function (q) { q -= 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };

  // ── 화면 틀
  var box = document.createElement("div"), u = function (n) { return "url(" + ctx.url(n) + ")"; };
  box.className = "w"; box.style.cssText = "--go:" + u("btn_go") + ";--go-on:" + u("btn_go_on") + ";--win:" + u("btn_win") + ";--win-on:" + u("btn_win_on") + ";--off:" + u("btn_off") + ";--cell:" + u("cell_on") + ";--ic:" + u("ic");
  box.innerHTML = '<div class="st is-in"><canvas class="cv"></canvas><canvas class="cv"></canvas><div class="gf hidden"></div><div class="pz hidden"></div><div class="ov hidden"></div><div class="tray" aria-hidden="true"></div><div class="hp hidden"></div></div><div class="act"><button type="button" class="b is-in"></button><div class="hud hidden"></div><button type="button" class="b q" aria-label="' + ctx.t("help") + '">?</button></div>';
  ctx.root.append(box);
  var st = box.firstChild, act = box.lastChild, btn = act.children[0], hud = act.children[1], qb = act.lastChild, c1 = st.children[0], c2 = st.children[1], gf = st.children[2], pz = st.children[3], ov = st.children[4], tray = st.children[5], hp = st.children[6], g1 = c1.getContext("2d"), g = c2.getContext("2d");
  var tr = false, VW = 375, VH = 469, SW = 375, s = 1, CX = 176, BASE = 410, HANG = 150, KEEP = 252, mode = "", pre = {}, busy = 0, rew = [], L = { dim: 0, red: 0, rays: 0, fx: [], bits: [], fly: [], big: null, logo: 0, cam: 0, px: 0, tx: 0, bg: -1, box: null, bitsBox: [], t: 0, seen: [], line: null, wind: 0, glue: 0, bird: null, hin: 1 };
  var V = []; // 화면에 보이는 층 { x, w, k, sq: 눌린 정도 }

  // 그림 한 칸을 지금 배율에 맞춰 한 번만 만들어 둔다(먼저 4배로 키운 뒤 줄여 도트가 고르게)
  function cut(name, sx, sy, w, h, k) {
    var key = name + sx + "," + sy + "," + (k || 1), c = pre[key]; if (c) return c;
    var a = document.createElement("canvas"), q; a.width = w * 4; a.height = h * 4; q = a.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(ctx.img(name), sx, sy, w, h, 0, 0, w * 4, h * 4);
    c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * s * (k || 1))); c.height = Math.max(1, Math.round(h * s * (k || 1))); q = c.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(a, 0, 0, c.width, c.height); return (pre[key] = c);
  }
  var IC = { hook: 0, bird: 1, glue: 2, wind: 3, crate: 4, broken: 5, fly: 6, goldc: 7, plank: 8 }, icon = function (n, k) { return cut("ic", IC[n] * 46, 0, 46, 46, k); };
  // 상자: 양 끝은 그대로 두고 가운데만 줄인다. x = 가운데 · y = 바닥 · w = 폭
  function crate(q, k, x, y, w, o) {
    o = o || {}; var z = (o.z || 1) * s, h = KH[k], e = Math.min(KE[k], w / 4), m = Math.max(0, w / 2 - e * 2), sy = KN[k] * 24, im = ctx.img("box"), l = Math.round((-w / 2) * z), r = Math.round((w / 2) * z), a = Math.round(e * 2 * z), H2 = Math.round(h * 2 * z * (o.sq || 1)), sm = q.imageSmoothingEnabled;
    q.save(); q.translate(Math.round(x * s), Math.round(y * s)); if (o.rot) { q.translate(0, -H2 / 2); q.rotate(o.rot); q.translate(0, H2 / 2); } if (o.al != null) q.globalAlpha = o.al; q.imageSmoothingEnabled = false;
    if (m > 0) q.drawImage(im, 43 - Math.min(86 - KE[k] * 2, m) / 2, sy, Math.min(86 - KE[k] * 2, m), h, l + a, -H2, r - l - a * 2, H2); q.drawImage(im, 0, sy, e, h, l, -H2, a, H2); q.drawImage(im, 86 - e, sy, e, h, r - a, -H2, a, H2); q.imageSmoothingEnabled = sm; q.restore();
  }
  ctx.onSize(function (w, h) {
    // 세운 판 + 아래 버튼 · 눕힌 판 + 옆 버튼 · 눕힌 판 + 아래 버튼 가운데 칸이 가장 커지는 것(넉넉하면 세운 판)
    var wa = Math.min(w, (h - 58) * 0.8), wb = Math.min(h * 1.25, w - 130), wc = Math.min(w, (h - 58) * 1.25), k = wa / 375, lie = Math.max(wb, wc) / 469 > k * 1.08 && h < 430, row = lie && wb >= wc, bw = Math.floor(!lie ? wa : row ? wb : wc), bh = Math.floor(bw / (lie ? 1.25 : 0.8)); tr = lie;
    VW = tr ? 469 : 375; VH = tr ? 375 : 469; SW = bw; CX = VW / 2 - 11; BASE = VH - 59; HANG = tr ? 106 : 150; KEEP = tr ? 212 : 252; box.classList.toggle("is-row", row); st.style.width = bw + "px"; st.style.height = bh + "px"; act.style.width = (row ? Math.min(150, w - bw - 6) : bw) + "px"; act.classList.toggle("is-slim", !row && bw < 340);
    var d = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); s = (bw * d) / VW; pre = {}; [c1, c2].forEach(function (c) { c.width = Math.round(bw * d); c.height = Math.round(bh * d); }); L.bg = -1; L.cam = camTo(); draw();
  });

  // ── 시간표: at(언제, 얼마나, 매번, 끝) — 동작 줄이기에서는 끝 모습만
  function at(ms, d, f, done) { TL.push({ t0: clk + ms, d: still ? 1 : Math.max(1, d), f: f, end: done }); }
  function camTo() { return Math.max(0, KEEP - (BASE - V.length * H)); }
  function tick(dt) {
    clk += dt * rate; TL.slice().forEach(function (a) { if (clk < a.t0) return; var q = still ? 1 : clamp((clk - a.t0) / a.d); if (a.f) a.f(q); if (q >= 1) { TL.splice(TL.indexOf(a), 1); if (a.end) a.end(); } }); if (!TL.length) rate = 1;
    var f = still ? 1 : 1 - Math.exp(-dt / 95), c = camTo(); L.cam += (c - L.cam) * f; if (Math.abs(c - L.cam) < 0.3) L.cam = c; L.px += (L.tx - L.px) * f;
    if (live()) { L.t += dt / 1000; L.x = R.pos(S.c, L.t); L.seen.push([performance.now(), L.x]); if (L.seen.length > 6) L.seen.shift(); } draw();
  }
  function live() { return mode === "play" && S.c && L.hang && !L.box && hp.classList.contains("hidden"); }

  // ── 그리기
  var FX = { gather: [79, 74, 10, 40, 37, 30], boom: [83, 81, 8, 41, 39, 50], fade: [77, 59, 12, 38, 42, 46], pillar: [73, 154, 14, 34, 144, 48], goal: [104, 104, 15, 52, 104, 45] };
  function fx(n, x, y, k) { if (still) return; if (L.fx.length > 6) L.fx.shift(); L.fx.push({ n: n, x: x, y: y, k: k || 1, t0: clk }); }
  function spr(n, i, x, y, k) { var a = FX[n], q = s * k * 1.35; g.imageSmoothingEnabled = false; g.drawImage(ctx.img("fx_" + n), i * a[0], 0, a[0], a[1], Math.round(x * s - a[3] * q), Math.round(y * s - a[4] * q), Math.round(a[0] * q), Math.round(a[1] * q)); g.imageSmoothingEnabled = true; }
  function pic(c, x, y, k, rot, al) { // 가운데 자리에
    if (al != null) g.globalAlpha = al; if (rot || (k && k !== 1)) { g.save(); g.translate(x * s, y * s); if (rot) g.rotate(rot); if (k && k !== 1) g.scale(k, k); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else g.drawImage(c, Math.round(x * s - c.width / 2), Math.round(y * s - c.height / 2)); if (al != null) g.globalAlpha = 1;
  }
  function glow(x, y, r, col, a) { var G = g.createRadialGradient(x * s, y * s, 2 * s, x * s, y * s, r * s); G.addColorStop(0, "rgba(" + col + "," + a + ")"); G.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = G; g.fillRect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s); }
  function rays(x, y, a, col) { g.save(); g.translate(x * s, y * s); g.rotate(still ? 0 : clk / 4200); for (var j = 0; j < 12; j++) { var t = (j * Math.PI) / 6, w = j % 2 ? 0.09 : 0.16, r = (j % 2 ? 190 : 250) * s, G = g.createRadialGradient(0, 0, 10 * s, 0, 0, r); G.addColorStop(0, "rgba(" + (col || "255,226,140") + "," + 0.62 * a + ")"); G.addColorStop(1, "rgba(" + (col || "255,190,80") + ",0)"); g.fillStyle = G; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t - w) * r, Math.sin(t - w) * r); g.lineTo(Math.cos(t + w) * r, Math.sin(t + w) * r); g.fill(); } g.restore(); }
  // 배경: 땅 → 구름 → 별 세 장을 위아래로 잇고, 아래 장의 윗부분을 서서히 지워 이어 붙인다
  function sky() {
    var ih = VW * 1.25, most = Math.max(1, KEEP - (BASE - R.N * H)), ov = (3 * ih - VH - 1.08 * most) / 2, cam = Math.min(1, L.cam / most) * (3 * ih - 2 * ov - VH); if (Math.abs(cam - L.bg) < 0.2) return; L.bg = cam; g1.imageSmoothingEnabled = false;
    [["star", 2], ["cloud", 1], ["g" + day, 0]].forEach(function (a) { var y = VH - ih - a[1] * (ih - ov) + cam; if (y > VH || y + ih < 0) return; var im = ctx.img(a[0]), k = "m" + a[0], c = pre[k], q, G; if (a[1] < 2 && !c) { c = pre[k] = document.createElement("canvas"); c.width = im.width; c.height = im.height; q = c.getContext("2d"); q.drawImage(im, 0, 0); G = q.createLinearGradient(0, 0, 0, (im.height * ov) / ih); G.addColorStop(0, "rgba(0,0,0,1)"); G.addColorStop(0.35, "rgba(0,0,0,.8)"); G.addColorStop(1, "rgba(0,0,0,0)"); q.globalCompositeOperation = "destination-out"; q.fillStyle = G; q.fillRect(0, 0, c.width, (im.height * ov) / ih); } g1.drawImage(c || im, 0, Math.round(y * s), c1.width, Math.ceil(ih * s)); });
  }
  function X(x) { return CX + x - L.px; } function Y(i) { return BASE - i * H + L.cam; } // i층 위에 놓일 상자의 바닥
  function rope(x, y, w, rot) { // 사슬 · 고리 · 끈. y = 상자 윗면
    var i, n; g.fillStyle = "#12131c"; g.fillRect((x - 3) * s, 0, 6 * s, (y - 28) * s); for (i = y - 30, n = 0; i > -8; i -= 8, n++) { g.fillStyle = n % 2 ? "#8b93a8" : "#5b6378"; g.fillRect((x - 2) * s, Math.max(0, i - 6) * s, 4 * s, 7 * s); }
    g.save(); g.translate(x * s, y * s); g.rotate(rot || 0); g.strokeStyle = "#2b1a0c"; g.lineWidth = 5 * s; g.lineJoin = "miter"; var a = w / 2 - 9; g.beginPath(); g.moveTo(-a * s, 2 * s); g.lineTo(-a * s, -6 * s); g.lineTo(a * s, -6 * s); g.lineTo(a * s, 2 * s); g.stroke(); g.strokeStyle = "#d8b57a"; g.lineWidth = 2.6 * s; g.stroke(); g.restore(); pic(icon("hook", 1), x, y - 22, 1);
  }
  function hung() { // 매달린 상자
    var c = S.c || L.last, x, y = HANG - 170 * (1 - L.hin); if (!c || !L.hang) return; var top = y - KH[c.k] * 2, rot = c.ice ? c.ice * 0.1 : 0;
    if (L.box) { x = X(S.bx + L.box.d0); if (L.hup < 1) rope(x, top - 200 * L.hup, c.w, 0); return; }
    x = X(S.x + L.x); if (c.wind && !still) { var v = R.pos(c, L.t + 0.02) > L.x ? 1 : -1; [0.13, 0.24].forEach(function (a, i) { crate(g, c.k, x - v * (18 + i * 20), y, c.w, { al: 0.3 - i * 0.12 }); }); g.fillStyle = "rgba(230,240,255,.75)"; [-30, -14, 2].forEach(function (a, i) { g.fillRect((x - v * (c.w / 2 + 14 + i * 9) - (v > 0 ? 34 : 0)) * s, (y + a) * s, (34 - i * 6) * s, 2.5 * s); }); }
    if (c.k === "gold") glow(x, y - 18, c.w * 0.75 + 20, "255,207,92", 0.45); if (c.k === "ice") glow(x, y - 20, c.w * 0.6 + 20, "150,220,255", 0.4); rope(x, top, c.w, rot); crate(g, c.k, x, y, c.w, { rot: rot });
    if (c.ice) { g.fillStyle = "#dff4ff"; g.strokeStyle = "#0d2a4a"; g.lineWidth = 3 * s; for (var j = 0; j < 2; j++) { var ax = x + c.ice * (c.w / 2 + 12 + j * 11 + (still ? 0 : 3 * Math.sin(clk / 170))), ay = y - 16 + c.ice * c.ice * 5; g.beginPath(); g.moveTo(ax * s, (ay - 8) * s); g.lineTo((ax + c.ice * 9) * s, ay * s); g.lineTo(ax * s, (ay + 8) * s); g.closePath(); g.stroke(); g.fill(); } }
    if (S.glue > 0 && !L.nog) { pic(icon("glue", 1), x + c.w / 2 + 4, y - 44, 1); num(S.glue, x + c.w / 2 + 20, y - 30, 20, "#fff"); }
  }
  function num(n, x, y, z, col) { g.font = "900 " + z * s + "px 'Rajdhani','Noto Sans KR',system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 5 * s; g.strokeStyle = "#140b08"; g.strokeText(n, x * s, y * s); g.fillStyle = col; g.fillText(n, x * s, y * s); }
  function drip(x, y, w, a) { // 탑 꼭대기에 흘러내린 끈끈이
    g.globalAlpha = a; [["#7a4300", 2], ["#ffc02e", 0]].forEach(function (q) { var e = q[1]; g.fillStyle = q[0]; g.fillRect((x - w / 2 - e) * s, (y - 4 - e) * s, (w + 2 * e) * s, (8 + 2 * e) * s); [[0.1, 13], [0.34, 22], [0.62, 10], [0.86, 17]].forEach(function (d) { g.fillRect((x - w / 2 + w * d[0] - 4 - e) * s, y * s, (8 + 2 * e) * s, (d[1] * a + e) * s); }); }); g.fillStyle = "#fff0b0"; g.fillRect((x - w / 2 + 4) * s, (y - 2) * s, (w * 0.5) * s, 2 * s); g.globalAlpha = 1;
  }
  function gauge() { // 20층 눈금: 5 · 10 · 15층 = 금색(고르는 층) · 꼭대기 = 보물
    var x = VW - 17, y0 = VH - 34, st2 = (VH - 86) / 19, i, f = V.length, on, gd, w; g.fillStyle = "rgba(6,8,22,.45)"; g.fillRect((x - 10) * s, 40 * s, 20 * s, (VH - 62) * s);
    for (i = 1; i <= 20; i++) { on = i <= f; gd = R.has(R.PICK, i); w = gd ? 9 : 6; var y = y0 - (i - 1) * st2; g.fillStyle = gd ? "#ffcf5c" : on ? "#c3c9ff" : "#39406b"; g.fillRect((x - w) * s, (y - 6) * s, w * 2 * s, 12 * s); g.fillStyle = on ? (gd ? "#ffe29a" : "#7c86ff") : "#151a33"; g.fillRect((x - w + 2) * s, (y - 4) * s, (w * 2 - 4) * s, 8 * s); }
    pic(cut("chest", 0, 0, ctx.img("chest").width, ctx.img("chest").height, 32 / ctx.img("chest").width), x, 24, 1); if (f) { y = y0 - (f - 1) * st2; g.fillStyle = "#c3c9ff"; g.fillRect((x - 45) * s, (y - 13) * s, 31 * s, 26 * s); g.fillStyle = "#0b1030"; g.fillRect((x - 43) * s, (y - 11) * s, 27 * s, 22 * s); g.font = "900 " + 17 * s + "px 'Rajdhani','Noto Sans KR',system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText(f, (x - 29.5) * s, (y + 1) * s); }
  }
  function draw() {
    if (!c1.width) return; sky(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c2.width, c2.height); g.imageSmoothingEnabled = true; var i, v, y;
    y = BASE + KH.stone * 2 - 4 + L.cam; if (y - 50 < VH) crate(g, "stone", X(0), y, R.TOP + 24); for (i = 0; i < V.length; i++) { v = V[i]; y = Y(i); if (y < VH + 44) crate(g, v.k, X(v.x), y, v.w, { sq: v.sq || 1 }); }
    if (L.glue > 0) { v = V[V.length - 1]; if (v) drip(X(v.x), Y(V.length), v.w, L.glue); }
    if (L.line) { v = L.line; g.globalAlpha = v.a; g.shadowColor = v.c; g.shadowBlur = 12 * s; g.fillStyle = "#fffbe0"; g.fillRect((X(v.x) - v.w / 2) * s, (v.y() - 2) * s, v.w * s, 4 * s); g.shadowBlur = 0; if (v.ar) [-1, 1].forEach(function (d) { var ax = X(v.x) + d * (v.w / 2 + 6 + 8 * v.q), ay = v.y() - 18; g.fillStyle = v.c; g.strokeStyle = "#1a1008"; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(ax * s, (ay - 9) * s); g.lineTo((ax + d * 11) * s, ay * s); g.lineTo(ax * s, (ay + 9) * s); g.closePath(); g.stroke(); g.fill(); }); g.globalAlpha = 1; }
    if (L.cutl) { g.globalAlpha = L.cutl.a; g.fillStyle = "#fff"; g.fillRect((X(L.cutl.x) - 1.5) * s, (L.cutl.y() - 46) * s, 3 * s, 54 * s); g.globalAlpha = 1; }
    hung(); if (L.box) { var b = L.box; if (b.on) crate(g, b.k, X(b.x), b.y, b.w, { rot: b.rot }); }
    L.bitsBox = L.bitsBox.filter(function (p) { var t = (clk - p.t0) / 1000; if (t > 0.75) return false; crate(g, p.k, X(p.x) + p.vx * t, p.y + L.cam - p.c0 + p.vy * t + 760 * t * t, p.w, { rot: p.vr * t, al: clamp(2.4 - t * 3.2) }); return true; });
    if (L.bird) { b = L.bird; if (b.shade) { g.globalAlpha = b.shade; g.fillStyle = "rgba(10,8,20,.62)"; g.fillRect((X(b.ex) - b.ew / 2) * s, (Y(V.length) + 1) * s, b.ew * s, 36 * s); g.globalAlpha = 1; } glow(b.x, b.y, 34, "200,215,255", 0.4 * b.a); g.save(); g.translate(b.x * s, b.y * s); if (b.f) g.scale(-1, 1); g.translate(-b.x * s, -b.y * s); pic(icon(b.n, 1.25), b.x, b.y, 1, 0, b.a); g.restore(); }
    L.bits.forEach(function (b) { var t = (clk - b.t0) / 1000; g.globalAlpha = clamp(1.6 - t * 3.2); g.fillStyle = b.c; var z = b.z * s; g.fillRect((b.x + b.vx * t) * s - z / 2, (b.y + b.vy * t + 260 * t * t) * s - z / 2, z, z); }); g.globalAlpha = 1; L.bits = L.bits.filter(function (b) { return clk - b.t0 < 480; });
    if (!L.logo) gauge();
    if (L.red) { var G = g.createRadialGradient(c2.width / 2, c2.height / 2, c2.height * 0.3, c2.width / 2, c2.height / 2, c2.height * 0.72); G.addColorStop(0, "rgba(190,20,50,0)"); G.addColorStop(1, "rgba(190,20,50," + L.red.toFixed(3) + ")"); g.fillStyle = G; g.fillRect(0, 0, c2.width, c2.height); } if (L.dim) { g.fillStyle = "rgba(6,4,14," + L.dim.toFixed(3) + ")"; g.fillRect(0, 0, c2.width, c2.height); }
    if (L.rays) rays(L.rx, L.ry, L.rays, L.rc);
    L.fly.forEach(function (p) { pic(icon(p.n, p.z || 1), p.x, p.y, p.k == null ? 1 : p.k, p.rot || 0, p.a == null ? 1 : p.a); });
    if (L.big) spr("goal", L.big.goal, L.big.x, L.big.y, 1.25);
    L.fx = L.fx.filter(function (f) { var q = Math.floor((clk - f.t0) / FX[f.n][5]); if (q >= FX[f.n][2]) return false; if (q >= 0) spr(f.n, q, f.x, f.y, f.k); return true; });
  }
  var COL = ["#fff6d6", "#ffd35c", "#e8a94a", "#fffdf2", "#c97b2a"];
  function burst(x, y, n, cols) { if (still) return; for (var i = 0; i < n; i++) { var a = (i / n) * 6.28 + x; L.bits.push({ x: x, y: y, vx: Math.cos(a) * (70 + (i % 3) * 38), vy: Math.sin(a) * 80 - 90, c: (cols || COL)[i % (cols || COL).length], z: 4 + (i % 3) * 2, t0: clk }); } while (L.bits.length > 12) L.bits.shift(); }
  var WOOD = ["#c98a4b", "#8a5427", "#e6b070", "#5b3316"], ICE = ["#e6f8ff", "#9fe0ff", "#5fb4ee"];
  function lock(on) { busy = on; if (!on) rate = 1; c2.classList.toggle("is-busy", !!on); }
  function put(p, on) { var i = L.fly.indexOf(p); if (on && i < 0) L.fly.push(p); if (!on && i >= 0) L.fly.splice(i, 1); }
  function look() { V = S.T.map(function (a) { return { x: a[0], w: a[1], k: a[2] }; }); L.glue = S.glue > 0 ? 1 : 0; }

  // ── 상자 매달기: 위에서 내려오면서 바로 움직인다
  function hang() { L.tx = S.x; L.box = null; L.hang = true; L.t = 0; L.x = S.c ? R.pos(S.c, 0) : 0; L.seen = []; L.hin = still ? 1 : 0; L.hup = 0; L.born = clk; at(0, 190, function (q) { L.hin = out(q); }); }

  // ── 떨어뜨리기: 누른 때 눈에 보이던 자리에서 바로 떨어진다. 화면이 늦게 그려지는 기기에서는 누른 시각보다 뒤에 그린 자리를 쓰지 않는다
  function press(e) {
    if (end || !ctx.started || S.end || mode !== "play") return; if (busy) { rate = 3; return; } if (!live() || clk - L.born < 260) return; var x = L.x, T = e && e.timeStamp, i;
    if (T > 0) for (i = L.seen.length - 1; i >= 0; i--) if (L.seen[i][0] <= T) { x = L.seen[i][1]; break; }
    var c = S.c, fl = S.fl, x0 = S.x; L.x = x; L.last = c; S.bx = x0; L.box = { on: 1, k: c.k, w: c.w, x: x0 + x, d0: x, y: HANG, rot: c.ice ? c.ice * 0.1 : 0 }; L.seen = []; lock(1); var ev = keep(R.drop(S, x, ctx.rand)); show(ev, c, x0, fl); draw();
  }
  function show(ev, c, x0, fl) {
    var b = L.box, y0 = HANG, m = ev[0], t = 150, F = function (q) { return 0.3 * q + 0.7 * q * q; }; L.tx = x0; at(0, 260, function (q) { L.hup = q; });
    if (m.t === "miss") { var sd = m.d < 0 ? -1 : 1, r0 = b.rot; at(0, 640, function (q) { var z = clamp(q / 0.24); b.y = y0 + (Y(fl) - y0) * F(z) + (q > 0.24 ? 420 * Math.pow((q - 0.24) / 0.76, 1.7) : 0); if (q > 0.24) { b.x = x0 + m.land + sd * 46 * ((q - 0.24) / 0.76); b.rot = r0 + sd * 1.5 * ((q - 0.24) / 0.76); } }, function () { b.on = 0; }); at(170, 460, function (q) { L.red = 0.62 * Math.sin(q * Math.PI); }, function () { L.red = 0; }); at(170, 1, null, function () { crates(1); }); return after(ev, 1, 660); }
    at(0, t, function (q) { b.y = y0 + (Y(fl) - y0) * F(q); }); if (c.ice) { at(t, 170, function (q) { b.x = x0 + m.land + (m.d - m.land) * out(q); b.rot = c.ice * 0.1 * (1 - q); }, function () { burst(X(b.x) + c.ice * c.w / 2, Y(fl) - 4, 5, ICE); }); t += 180; }
    at(t, 1, null, function () { land(m, c, x0, fl); L.tx = S.x; L.glue = S.glue > 0 && ev.every(function (e) { return e.t !== "glue"; }) ? 1 : 0; }); after(ev, 1, t);
  }
  function land(m, c, x0, fl) {
    var b = L.box, v = { x: x0 + m.d, w: c.w, k: c.k, sq: 1 }, y = function () { return Y(fl); }; b.on = 0; V.push(v); at(0, 170, function (q) { v.sq = 1 - 0.14 * Math.sin(q * Math.PI); }, function () { v.sq = 1; });
    if (m.how === "fit") { at(0, 210, function (q) { v.x = x0 + m.d + (m.x - x0 - m.d) * out(q); v.w = c.w + (m.w - c.w) * back(q); }, function () { v.x = m.x; v.w = m.w; }); var ln = L.line = { x: m.x, w: c.w + 30, y: y, a: 1, q: 0, ar: m.w > c.w, c: "#ffd35c" }; at(0, 460, function (q) { ln.q = q; ln.a = 1 - q * q; ln.w = c.w + 30 + 30 * q; }, function () { if (L.line === ln) L.line = null; }); /* 바로 뒤 새 받침의 빛줄을 지우지 않게 자기 것만 */ burst(X(m.x), y() - 4, 8); return; }
    if (m.how === "cut") { v.x = m.x; v.w = m.w; var sd = m.d < 0 ? -1 : 1, pw = Math.max(12, c.w - m.w), ed = m.x + (sd * m.w) / 2; L.bitsBox.push({ k: c.k, w: pw, x: ed + (sd * pw) / 2, y: y(), c0: L.cam, vx: sd * 46, vy: -40, vr: sd * 2.6, t0: clk }); L.cutl = { x: ed, y: y, a: 1 }; at(0, 240, function (q) { if (L.cutl) L.cutl.a = 1 - q; }, function () { L.cutl = null; }); burst(X(ed), y() - 12, 6, WOOD); return; }
    burst(X(v.x) - v.w / 2 + 6, y() - 2, 2, WOOD); burst(X(v.x) + v.w / 2 - 6, y() - 2, 2, WOOD);
  }
  function after(ev, i, t) { // 놓인 뒤 이어지는 일
    var ask = false; for (; i < ev.length; i++) {
      var e = ev[i]; if (e.t === "gold") t = goldOpen(e, t + 60); else if (e.t === "glue") t = glue(e, t + 180); else if (e.t === "base") t = base(e, t + 180); else if (e.t === "bird") t = bird(e, t + 200); else if (e.t === "wind") t = wind(t + 60); else if (e.t === "ice") at(t + 120, 1, null, function () { burst(X(S.x + (S.c ? R.pos(S.c, 0) : 0)), HANG - 20, 11, ICE); });
      else if (e.t === "ask") { ask = true; at(t + 260, 1, null, picks); } else if (e.t === "end") at(t + (e.win ? 380 : 60), 1, null, e.win ? finish : lose); else if (e.t === "hang") at(t + 60, 1, null, function () { hang(); lock(0); });
    }
  }
  function goldOpen(e, t) { // 금 상자가 놓이면 빛나며 코어가 튀어나온다
    var big = e.kind === "core5"; at(t, 1, null, function () { var v = V[V.length - 1], x = X(v.x), y = Y(V.length - 1) - 18; fx("gather", x, y, big ? 1.5 : 1); fx("boom", x, y - 10, big ? 2 : 1.2); if (big) { fx("pillar", x, y + 10, 1.5); fx("boom", 80, 130, 1); fx("boom", VW - 90, 120, 1); } prize(e.r, big ? 2 : 1); }); var d = big ? 1300 : 760; at(t + d, 1, null, function () { pz.classList.add("hidden"); var v = V[V.length - 1]; fly(e.r, X(v.x), tr ? 110 : 150); }); return t + d;
  }
  function glue(e, t) {
    var p = { n: "glue", x: 0, y: -40, z: 1.6 }; L.nog = 1; at(t, 300, function (q) { put(p, 1); p.x = X(S.x) + 34; p.y = -40 + (Y(V.length) - 26 + 40) * back(q); }); at(t + 300, 240, function (q) { p.rot = -1.5 * io(q); p.y = Y(V.length) - 26 - 16 * q; }); at(t + 420, 320, function (q) { L.glue = Math.max(0.01, out(q)); }); at(t + 760, 160, function (q) { p.a = 1 - q; }, function () { put(p, 0); L.nog = 0; }); return t + 860;
  }
  function base(e, t) { // 새 받침: 초록 화살표 판이 내려와 꼭대기가 처음 폭으로 넓어진다
    var p = { n: "plank", x: 0, y: -40, z: 1.5 }; at(t, 320, function (q) { put(p, 1); p.x = X(S.x); p.y = -40 + (Y(V.length) - 22 + 40) * q * q; }, function () { put(p, 0); var v = V[V.length - 1], y = function () { return Y(V.length - 1); }; fx("boom", X(v.x), Y(V.length) + 10, 1.4); var ln = L.line = { x: v.x, w: v.w, y: y, a: 1, q: 0, ar: 1, c: "#6ee79a" }; burst(X(v.x), Y(V.length), 10, ["#d6ffe2", "#6ee79a", "#ffffff"]); at(0, 380, function (q) { v.w = e.w0 + (e.w - e.w0) * back(q); v.x = e.x; ln.w = v.w + 20; }, function () { v.w = e.w; }); at(380, 320, function (q) { ln.q = q; ln.a = 1 - q; }, function () { if (L.line === ln) L.line = null; }); }); return t + 860;
  }
  function wind(t) { for (var i = 0; i < 3; i++) (function (i) { var p = { n: "wind", x: 0, y: 0, z: 1.9 - i * 0.35 }; at(t + i * 110, 520, function (q) { put(p, 1); p.x = -40 + (VW + 80) * q; p.y = HANG - 30 + i * 44 + Math.sin(q * 9 + i) * 8; p.a = clamp(Math.sin(q * Math.PI) * 1.8); }, function () { put(p, 0); }); })(i); return t + 460; }
  function bird(e, t) { // 까치가 날아와 앉고, 앉은 자리가 부서져 떨어진 뒤 날아간다
    var d = e.dir, ew = Math.max(18, e.cut || 0), p = { n: "fly", x: 0, y: 0, a: 1, f: d > 0, ex: 0, ew: ew }, tx, ty; at(t, 520, function (q) { L.bird = p; var v = V[V.length - 1]; p.ex = v.x + d * (v.w / 2 - ew / 2); tx = X(p.ex); ty = Y(V.length) - 24; var o = io(q); p.x = tx + d * 220 * (1 - o); p.y = ty - 130 * (1 - o) + 14 * Math.sin(q * 12) * (1 - q); }, function () { p.n = "bird"; });
    at(t + 540, 260, function (q) { p.x = X(p.ex); p.y = Y(V.length) - 24; p.shade = e.cut ? q : 0; });
    at(t + 820, 1, null, function () { var v = V[V.length - 1]; p.shade = 0; p.n = "fly"; if (e.cut) { v.w = e.w; v.x = e.x; L.bitsBox.push({ k: v.k, w: ew, x: p.ex, y: Y(V.length - 1), c0: L.cam, vx: d * 40, vy: -20, vr: d * 2.4, t0: clk }); burst(X(p.ex), Y(V.length) + 14, 6, WOOD); } }); at(t + 820, 460, function (q) { p.f = d < 0; p.x = X(p.ex) + d * 60 * Math.sin(q * 2); p.y = Y(V.length) - 24 - (Y(V.length) + 30) * q * q; p.f = d < 0; }, function () { L.bird = null; }); return t + 960;
  }

  // ── 5 · 10 · 15층: 두 상자를 놓으면 탑이 어떻게 되는지 작은 탑으로 보여 준다
  function card(cv, gold) {
    var q = cv.getContext("2d"), z = 0.6, w0 = S.w, w1 = gold ? R.goldW(S) : w0, hh = 22.8, x = 70, y = 172, t = still ? 1 : ((clk - L.askAt) % 3000) / 3000, P = s; s = (cv.width / 140); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, cv.width, cv.height); var i, K = ["red", "wood"], drop1 = function (n) { return still ? 1 : clamp((t - 0.06 - n * 0.13) / 0.11); };
    [0, 1].forEach(function (i) { crate(q, K[i], x, y - i * hh, w0, { z: z }); });
    // 지금 폭을 위로 이어 그은 점선: 금 상자를 고르면 그 안쪽으로 들어가는 것이 보인다
    q.fillStyle = gold ? "rgba(255,120,120,.95)" : "rgba(150,240,180,.95)"; [-1, 1].forEach(function (d) { for (i = 0; i < 9; i++) q.fillRect((x + d * (w0 * z / 2 + 1) - 1) * s, (y - hh * 2 - 6 - i * 9) * s, 2 * s, 5 * s); });
    [gold ? "gold" : "red", "wood", "red", "wood"].forEach(function (k, n) { var f = drop1(n), yy = y - (n + 2) * hh; if (f <= 0) return; if (n === 0 && gold) { q.globalAlpha = 0.5 * f; q.fillStyle = "#ffcf5c"; q.fillRect((x - w1 * z / 2 - 5) * s, (yy - hh - 4) * s, (w1 * z + 10) * s, (hh + 8) * s); q.globalAlpha = 1; } crate(q, k, x, yy - 40 * (1 - f * f), w1, { z: z, al: clamp(f * 3) * (n ? 0.8 : 1) }); });
    if (gold) [-1, 1].forEach(function (d) { var g0 = (w0 - w1) * z / 2, ax = x + d * (w0 * z / 2 + 13 - (still ? 0 : 5 * Math.abs(Math.sin(clk / 330)))), ay = y - hh * 3.6; q.fillStyle = "#ff8f8f"; q.strokeStyle = "#1a0810"; q.lineWidth = 3 * s; q.beginPath(); q.moveTo(ax * s, (ay - 8) * s); q.lineTo((ax - d * 10) * s, ay * s); q.lineTo(ax * s, (ay + 8) * s); q.closePath(); q.stroke(); q.fill(); });
    s = P;
  }
  function picks() {
    lock(0); L.hang = false; L.box = null; L.askAt = clk; L.dim = 0.55; set("pick"); gf.innerHTML = ["wood", "gold"].map(function (k) { return '<button type="button" class="' + k + '" data-k="' + k + '" aria-label="' + ctx.t("g_" + k) + '"><span class="v">' + (k === "gold" ? CORE + "<b>1~5</b>" : '<s style="--bx:' + u("box") + '"></s>') + '</span><canvas></canvas></button>'; }).join(""); gf.classList.remove("hidden", "is-off");
    var C = [].map.call(gf.children, function (b) { var c = b.lastChild, d = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); c.width = 140 * d; c.height = 176 * d; b.onclick = function () { pickOne(b); }; return c; }), D = function () { C.forEach(function (c, i) { card(c, i === 1); }); }; L.off = ctx.frame(D); D();
  }
  function pickOne(b) { if (busy || !S.ask || gf.classList.contains("is-off")) return; lock(1); gf.classList.add("is-off"); b.classList.add("on"); keep(R.choose(S, b.dataset.k === "gold")); at(240, 170, function (q) { L.dim = 0.55 * (1 - q); }, function () { if (L.off) L.off(); L.off = null; gf.classList.add("hidden"); set("play"); hang(); lock(0); }); }

  function prize(r, big) { if (!r || !r.length) return; pz.className = "pz is-" + big; pz.innerHTML = r.map(function (q) { return "<span>" + q.icon + "<b>" + (q.amount || 1).toLocaleString() + "</b></span>"; }).join(""); }

  // ── 정해진 것을 먼저 저장하고, 받을 보상을 알린 뒤에 보여 준다. 수량은 돌려받은 것만 쓴다
  function where(x, y) { return { x: st.offsetLeft + (x / VW) * SW, y: st.offsetTop + (y / VW) * SW }; }
  function keep(ev) { ctx.save(S); if (S.got.length) ctx.keep(R.memo(S)); ev.forEach(function (e) { if (e.t === "gold") e.r = ctx.give(e.name, e.kind, { at: where(VW / 2, VH / 2) }) || []; }); return ev; }

  // ── 버튼 · 여분 상자
  function crates(broke) { var h = "", n = S.max - S.miss; for (var j = 0; j < S.max; j++) h += '<span class="' + (j < n ? "" : "is-br") + '"><u style="background-position:' + -46 * (j < n ? IC.crate : IC.broken) + 'px 0"></u></span>'; if (hud.__h !== h) hud.innerHTML = hud.__h = h; hud.classList.toggle("is-six", S.max > 3); hud.setAttribute("aria-label", ctx.t("n_spare") + " " + Math.max(0, n)); var e = broke && hud.children[Math.max(0, n)]; if (e && !still) e.animate([{ transform: "scale(1.5)", filter: "brightness(2.2)" }, { transform: "scale(.8)" }, { transform: "scale(1)", filter: "none" }], 420); }
  function set(m) {
    var play = m === "play"; mode = m; hud.classList.toggle("hidden", !play && m !== "pick"); act.classList.toggle("is-play", play || m === "pick"); if (!hud.classList.contains("hidden")) crates();
    var h = m === "start" ? "<span>" + ctx.t("start") + '</span><i><img src="' + ctx.url("key") + '" alt="">1</i>' : m === "off" && end === "win" ? '<img src="' + ctx.url("ic_ok") + '" alt="' + ctx.t("clear") + '">' : "<span>" + ctx.t(m === "off" ? "again" : play ? "drop" : m) + "</span>";
    btn.classList.toggle("is-gold", m === "take"); btn.disabled = m === "off" || m === "pick"; if (btn.__h !== h) btn.innerHTML = btn.__h = h;
  }
  var sum = {}, off = null;
  function chip(w, ic) { var e = tray.querySelector('[data-w="' + w + '"]'); if (!e) { e = document.createElement("span"); e.dataset.w = w; e.className = "wait"; e.innerHTML = (w === "credit" ? ic : BAGIC) + "<b>0</b>"; tray.appendChild(e); sum[w] = 0; } return e; }
  function fly(list, x, y) {
    var k = 0; if (!tray.classList.contains("on") && !st.querySelector(".fly.is-got")) { tray.innerHTML = ""; sum = {}; }
    (list || []).forEach(function (q) {
      var w = q.type === "credit" ? "credit" : "bag", to = chip(w, q.icon), n = q.amount || 1, m = still ? 1 : Math.min(3, n, Math.max(1, 12 - st.querySelectorAll(".fly").length));
      for (var j = 0; j < m; j++) (function (add) {
        var land = function () { to.className = ""; tray.classList.add("on"); sum[w] += add; to.lastChild.textContent = sum[w].toLocaleString(); if (!still) to.animate([{ transform: "scale(1)" }, { transform: "scale(1.18, 0.88)" }, { transform: "scale(1)" }], { duration: 170 }); if (off) off(); off = ctx.after(900, function () { tray.classList.remove("on"); }); };
        if (still) return land();
        var z = SW / VW, X = x * z - 14, Y = y * z - 14, tx = tray.offsetLeft + 5 + [].indexOf.call(tray.children, to) * 76, ty = tray.offsetTop + 5, dx = (k % 2 ? 1 : -1) * (12 + (k % 3) * 11), dy = -38 - (k % 3) * 9, e = document.createElement("div"), M = function (a, c, v) { return "translate(" + a + "px," + c + "px) scale(" + v + ")"; };
        e.className = "fly is-got"; e.innerHTML = q.icon; st.appendChild(e);
        e.animate([{ transform: M(X, Y, 0.3), easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" }, { transform: M(X + dx, Y + dy, 1.25), offset: 0.36, easing: "ease-in-out" }, { transform: M(X + dx, Y + dy + 5, 1.1), offset: 0.5, easing: "cubic-bezier(0.6, 0, 0.9, 0.5)" }, { transform: M(tx, ty, 0.75) }], { duration: 640, delay: k * 45, fill: "both" }).onfinish = function () { e.remove(); land(); }; k++;
      })(Math.floor((n * (j + 1)) / m) - Math.floor((n * j) / m));
    });
  }

  // ── 끝: 20층 위로 큰 상자가 내려앉아 열린다
  function finish() {
    lock(1); set("play"); L.hang = false; L.box = null; var c = [CX, VH * 0.6], t = 200; L.cam = camTo(); var ty = function () { return Y(V.length) + 6; };
    at(t, 360, function (q) { var y = q < 0.62 ? 1 - Math.pow(q / 0.62, 2) : Math.sin(((q - 0.62) / 0.38) * Math.PI) * 0.09; L.dim = 0.35 * q; L.big = { goal: 0, x: X(S.x), y: ty() - y * 320 }; }, function () { fx("boom", X(S.x), ty() - 20, 1.6); });
    at(t + 500, 680, function (q) { L.big = { goal: Math.min(14, 1 + Math.floor(q * 14)), x: X(S.x), y: ty() }; L.rx = X(S.x); L.ry = ty() - 60; L.rc = ""; L.rays = clamp(q * 1.6); }); at(t + 760, 1, null, function () { fx("boom", 70, 150, 1); fx("boom", VW - 84, 130, 1); }); at(t + 760, 1, null, win); at(t + 1400, 1, null, function () { lock(0); });
  }
  function win() {
    end = "win"; if (reveal("core1", L.big.x, L.big.y - 70, CX, Math.max(118, L.big.y - 178), VW)) { fx("pillar", L.big.x, L.big.y, 1.7); fx("boom", L.big.x, L.big.y - 70, 2); }
  }
  // ── 클리어 보상(모든 게임 같음): 끝을 저장하는 그 자리에서 한꺼번에 정해 받고, 마지막 상자에서 나와 보이다가 「받기」를 누르면 가방으로 날아간다
  function prizes(core) { var a = []; [core ? ctx.give("end_core", core) : null, ctx.give("end", "clear"), ctx.clear()].forEach(function (l) { (l || []).forEach(function (r) { var o = a.filter(function (q) { return q.type && q.type === r.type; })[0]; if (o) o.amount += r.amount || 1; else a.push(Object.assign({}, r)); }); }); return a; }
  function pips() { // 다음 클리어 칸까지. 다 채웠어도 미션 탭에서 받기 전이라 「받을 수 있음」 그림
    var C = ctx.clears, h = ""; if (!C || !(C.v > 0)) return ""; var n = ((C.v - 1) % C.per) + 1; for (var j = 0; j < C.per; j++) h += '<i class="' + (j < n ? "on" : "") + (j === n - 1 ? " new" : "") + '"></i>';
    return '<div class="gain"><div class="pips' + (n === C.per ? " is-full" : "") + '">' + h + '<img src="' + ctx.url((C.big ? "gl_" : "gs_") + (n === C.per ? "ready" : "lock")) + '" alt=""></div></div>';
  }
  function reveal(core, mx, my, x, y, U) { // (mx, my) = 상자 입 · (x, y) = 보상이 자리 잡는 곳 · U = 그 자리의 폭 기준
    rew = prizes(core); var z = SW / U, top = false;
    title('<div class="rew">' + rew.map(function (r) { var c = r.type === "credit" || r.type === "credits"; top = top || c; return "<span" + (c ? ' class="is-top"' : "") + ">" + r.icon + "<b>" + (r.amount || 1).toLocaleString() + "</b></span>"; }).join("") + "</div>" + pips());
    var w = ov.querySelector(".rew"); w.style.left = x * z + "px"; w.style.top = y * z + "px"; [].forEach.call(w.children, function (e) { e.style.setProperty("--dx", (mx - x) * z - (e.offsetLeft + e.offsetWidth / 2 - w.offsetWidth / 2) + "px"); e.style.setProperty("--dy", (my - y) * z + "px"); });
    if (rew.length) set("take"); else { set("off"); ctx.after(1800, function () { ctx.done(); }); } return top;
  }
  function title(more) { ov.innerHTML = '<div class="ttl">' + ctx.t("clear") + "</div>" + more; ov.classList.remove("hidden"); }
  function shown() { look(); L.cam = camTo(); L.px = L.tx = S.x; L.dim = 0.35; L.rays = 1; L.rx = CX; L.ry = Y(V.length) - 54; L.big = { goal: 14, x: CX, y: Y(V.length) + 6 }; } // 이미 끝난 판을 다시 열었을 때
  function take() { var a = st.getBoundingClientRect(), p = [].map.call(ov.querySelectorAll(".rew>span"), function (e) { var b = e.getBoundingClientRect(); return [((b.left - a.left + 16) / SW) * VW, ((b.top - a.top + b.height / 2) / SW) * VW]; }); ov.classList.add("hidden"); rew.forEach(function (r, i) { fly([r], p[i][0], p[i][1]); }); set("off"); ctx.done(); }
  function lose() { lock(1); ctx.fail(); end = "lose"; L.hang = false; L.dim = 0.4; set(ctx.tries ? "off" : "again"); }

  // ── 시작
  function begin() { TL = []; look(); L.logo = 0; L.cam = camTo(); L.px = L.tx = S.x; set("play"); if (S.end === "lose") return lose(); if (S.end) return finish(); if (S.ask) return picks(); hang(); lock(0); }
  function start() { if (!ctx.start()) return; ctx.save(S); begin(); }

  // ── 도움말
  function help(on) {
    hp.classList.toggle("hidden", !on); L.seen = []; if (!on) return; var I = function (n) { return '<u style="background-position:' + -46 * IC[n] + 'px 0"></u>'; }, bx = function (k, w) { return '<s style="background-position:50% ' + -48 * KN[k] + "px;width:" + w + 'px"></s>'; }, row = function (k, i) { return "<div>" + i + "<span><b>" + ctx.t("n_" + k) + "</b>" + ctx.t("d_" + k) + "</span></div>"; };
    hp.innerHTML = "<header>" + ctx.t("help") + '<button type="button" aria-label="' + ctx.t("close") + '"></button></header><p>' + ctx.t("h_top") + "</p>" + "<div><img src='" + ctx.url("goal") + "' alt=''><span><b>" + ctx.t("n_clear") + "</b>" + ctx.t("d_clear") + "<br>" + ctx.t("d_clear_core") + "</span></div>" + '<section><div class="ck">' + I("goldc") + CORE + "<em>1~5</em></div><p>" + ctx.t("h_pick") + "</p></section>" + row("fit", bx("red", 46)) + row("spare", I("crate")) + "<h4>" + ctx.t("h_ev") + "</h4>" + row("glue", I("glue")) + row("base", I("plank")) + row("ice", bx("ice", 46)) + row("wind", I("wind")) + row("bird", I("bird")); hp.style.setProperty("--bx", u("box")); hp.scrollTop = 0; [].forEach.call(hp.querySelectorAll("p,div>span"), function (e) { var n = e.lastChild, i; if (!n || n.nodeType !== 3 || n.data.length < 9) return; i = document.createElement("span"); i.style.whiteSpace = "nowrap"; i.textContent = n.data.slice(-4); n.data = n.data.slice(0, -4); e.appendChild(i); }); /* 마지막 줄에 한 글자만 남지 않게 끝 네 글자는 붙여 둔다 */ hp.querySelector("button").onclick = function () { help(false); };
  }
  ctx.on(qb, "click", function () { help(hp.classList.contains("hidden")); });
  ctx.on(c2, "pointerdown", function (e) { if (e.button > 0) return; if (mode === "play") e.preventDefault(); press(e); });
  ctx.on(btn, "pointerdown", function (e) { if (e.button > 0) return; L.tapped = mode === "play"; if (L.tapped) press(e); });
  ctx.on(btn, "click", function (e) { if (L.tapped && e.detail) return; if (mode === "play") { if (!e.detail) press(null); } else if (mode === "start") start(); else if (mode === "take") take(); else if (mode === "again") ctx.retry(); });

  if (end) { if (end === "win") { shown(); title(""); } else { look(); L.cam = camTo(); L.px = L.tx = S.x; L.dim = 0.4; } set(end === "win" || ctx.tries ? "off" : "again"); }
  else if (!ctx.started) { V = [[0, 150], [3, 147], [-1, 143], [2, 140]].map(function (a, i) { return { x: a[0], w: a[1], k: i % 2 ? "red" : "wood" }; }); L.logo = 1; L.hang = true; set("start"); at(0, 1e9, function () { L.x = still ? -70 : Math.sin(clk / 1100) * 92; }); } else { if (!old) ctx.save(S); begin(); }
  ctx.frame(tick); ctx.after(900, function () { st.classList.remove("is-in"); btn.classList.remove("is-in"); }); draw();
  var forced = false; return { force: function (k) { if (end || forced) return; forced = true; TL = []; L.fx = []; L.fly = []; L.big = L.bird = L.line = null; L.red = L.rays = L.dim = 0; if (L.off) L.off(); [gf, pz].forEach(function (e) { e.classList.add("hidden"); }); if (L.logo) { L.logo = 0; look(); } if (k === "clear") { while (S.T.length < R.N) { S.T.push([S.x, S.w, S.T.length % 2 ? "red" : "wood"]); } S.fl = R.N; S.end = "win"; look(); finish(); } else lose(); } };
  }
});
})();
