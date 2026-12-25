// 유닛 합치기: 판을 밀어 같은 유닛 둘을 합친다. 7단계를 만들면 클리어
(function () {
var R = (function () {
  // 판 16칸: 0 빈칸 · 1~7 유닛 단계 · -1 별 · -2 보물 · -3 돌. 방향 0 왼쪽 · 1 위 · 2 오른쪽 · 3 아래
  var STAR = -1, CHEST = -2, ROCK = -3, EVERY = [0, 12, 11, 10, 9], WHIRL = 40, TOP = 7;
  function mix(a, rnd) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function free(B) { var o = []; B.forEach(function (v, i) { if (!v) o.push(i); }); return o; }
  // S = { day, n: 민 수, B: 판, bag: 다음에 섞여 나올 것, hp: 남은 펫 도움, hm: 처음 도움, top: 가장 높이 만든 단계, ask: 고르는 중(4 · 6), c4 · c6: 코어를 이미 받음, tn: 연 보물 수, end }
  function fresh(day, rnd, kept) {
    var B = [], i, k = kept || {}; for (i = 0; i < 16; i++) B.push(0); var P = mix(B.map(function (v, i) { return i; }), rnd), put = [[1, 1], [ROCK, ROCK, 1, 1], [2, 3, 1], [ROCK, ROCK, ROCK, 1, 1]][day - 1];
    put.forEach(function (v, j) { B[P[j]] = v; }); return { day: day, n: 0, B: B, bag: [], hp: kept ? 3 : 2, hm: kept ? 3 : 2, top: day === 3 ? 3 : 1, ask: 0, c4: !!k.c4, c6: !!k.c6, tn: k.tn || 0, t0: k.tn || 0, end: "" };
  }
  function lines(d) { var o = [], a, b; for (a = 0; a < 4; a++) { var l = []; for (b = 0; b < 4; b++) l.push(d === 0 ? a * 4 + b : d === 2 ? a * 4 + 3 - b : d === 1 ? b * 4 + a : (3 - b) * 4 + a); o.push(l); } return o; }
  // 밀기만(섞여 나오는 것 없이): { B: 민 뒤, M: [값, 어디서, 어디로, 합쳐짐], up: [자리, 새 단계, 별] } · 움직인 것이 없으면 null
  function slide(B, d) {
    var N = B.map(function () { return 0; }), M = [], up = [], moved = false;
    lines(d).forEach(function (l) {
      var w = 0, last = -1, open = false; l.forEach(function (i) {
        var v = B[i], u, t; if (!v) return; if (last >= 0 && open) { u = N[last]; t = u > 0 && v > 0 ? (u === v ? u + 1 : 0) : u === STAR && v > 0 ? v + 1 : v === STAR && u > 0 ? u + 1 : 0; if (t && t <= TOP) { M.push([v, i, last, 1]); N[last] = t; up.push([last, t, u === STAR || v === STAR]); open = false; moved = true; return; } }
        last = l[w++]; N[last] = v; open = v > 0 || v === STAR; M.push([v, i, last, 0]); if (last !== i) moved = true;
      });
    });
    return moved ? { B: N, M: M, up: up } : null;
  }
  function near(i) { var o = [], c = i % 4, r = i >> 2; if (c) o.push(i - 1); if (c < 3) o.push(i + 1); if (r) o.push(i - 4); if (r < 3) o.push(i + 4); return o; }
  function stuck(B) { for (var d = 0; d < 4; d++) if (slide(B, d)) return false; return true; }
  function low(B, n) { return B.map(function (v, i) { return [v, i]; }).filter(function (a) { return a[0] > 0 && a[0] < 6; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, n).map(function (a) { return a[1]; }); }
  function next(S, rnd) { if (!S.bag.length) { var c = S.t0; S.bag = mix([STAR, STAR, ROCK, ROCK, CHEST, CHEST].map(function (v) { return v === CHEST && c-- > 0 ? STAR : v; }), rnd); S.t0 = Math.max(0, S.t0 - 2); } return S.bag.shift(); } // 다시 하기에서는 이미 연 보물만큼 별이 대신 나온다
  function kind(x) { return x < 0.6 ? "core1" : x < 0.85 ? "box1" : x < 0.95 ? "core2" : "core5"; }
  // 한 번 밀기: 일어난 일. m 밀림 · rock 돌 부서짐 · gold 보물 열림 · born 새로 나옴 · whirl 뒤섞임 · help 펫 도움 · ask 고르기 · end · lose
  function move(S, d, rnd) {
    if (S.ask || S.end) return null; var q = slide(S.B, d), ev, f, i, B; if (!q) return null; S.n++; B = S.B = q.B; ev = [{ t: "m", d: d, M: q.M, up: q.up }];
    var hit = {}; q.up.forEach(function (u) { near(u[0]).forEach(function (j) { hit[j] = 1; }); if (u[1] > S.top) { S.top = u[1]; } if (u[1] === 4 && !S.c4 && !S.d4) { S.d4 = true; S.ask = 4; } if (u[1] === 6 && !S.c6 && !S.d6) { S.d6 = true; S.ask = 6; } if (u[1] === TOP) S.end = "win"; });
    Object.keys(hit).forEach(function (j) { j = +j; if (B[j] === ROCK) { B[j] = 0; ev.push({ t: "rock", i: j }); } if (B[j] === CHEST) { B[j] = 0; S.tn++; ev.push({ t: "gold", i: j, name: "t" + S.tn, kind: kind(rnd()) }); } });
    if (S.end) { S.ask = 0; ev.push({ t: "end" }); return ev; }
    f = free(B); i = f[Math.floor(rnd() * f.length)]; B[i] = 1; ev.push({ t: "born", i: i, v: 1 }); // 새 유닛은 늘 1단계
    if (S.n % EVERY[S.day] === 0) { f = free(B); if (f.length) { i = f[Math.floor(rnd() * f.length)]; B[i] = next(S, rnd); ev.push({ t: "born", i: i, v: B[i] }); } }
    if (S.n === WHIRL) { var P = mix(B.map(function (v, i) { return i; }), rnd), O = B.slice(), T = []; P.forEach(function (to, from) { B[to] = O[from]; if (O[from]) T.push([O[from], from, to]); }); ev.push({ t: "whirl", M: T }); }
    if (S.ask) { ev.push({ t: "ask", k: S.ask }); return ev; } return save(S, ev);
  }
  function save(S, ev) { // 꽉 찼으면 펫이 낮은 유닛 넷을 치운다. 도움이 없으면 끝
    if (!stuck(S.B)) return ev; if (!S.hp) { S.end = "lose"; ev.push({ t: "lose" }); return ev; } S.hp--; var L = low(S.B, 4); ev.push({ t: "help", L: L, v: L.map(function (i) { return S.B[i]; }) }); L.forEach(function (i) { S.B[i] = 0; }); return ev;
  }
  function choose(S, k) { // 1 길 트기 · 2 코어
    if (!S.ask) return null; var a = S.ask, ev = []; S.ask = 0; if (k === 2) { S["c" + a] = true; ev.push({ t: "core", name: "p" + a, kind: "core1" }); } else { var L = low(S.B, 2); ev.push({ t: "clr", L: L, v: L.map(function (i) { return S.B[i]; }) }); L.forEach(function (i) { S.B[i] = 0; }); } return save(S, ev);
  }
  function memo(S) { return { c4: S.c4, c6: S.c6, tn: S.tn }; }
  return { STAR: STAR, CHEST: CHEST, ROCK: ROCK, WHIRL: WHIRL, TOP: TOP, fresh: fresh, slide: slide, stuck: stuck, low: low, move: move, choose: choose, memo: memo };
})();

RotFrame.define({
  id: "merge",
  rules: R,
  images: { d1: "d1.png", d2: "d2.png", d3: "d3.png", d4: "d4.png", it: "../shot/it.png", m: "../../maps/scene/m10_p.png", c: "../spot/c.png", whirl: "../sach/ic.png", fire: "../../sprites/pets/fire.png", water: "../../sprites/pets/water.png", bolt: "../../sprites/pets/bolt.png", fx_gather: "../path/fx_gather.png", fx_boom: "../path/fx_boom.png", fx_fade: "../path/fx_fade.png", fx_pillar: "../path/fx_pillar.png", fx_goal: "../path/fx_goal.png", goal: "../path/goal.png", gs_lock: "../../box/gs_lock.png", gs_ready: "../../box/gs_ready.png", gl_lock: "../../box/gl_lock.png", gl_ready: "../../box/gl_ready.png", chest: "../path/chest.png", key: "../path/key.png", btn_go: "../ui/btn_go.png", btn_go_on: "../ui/btn_go_on.png", btn_win: "../ui/btn_win.png", btn_win_on: "../ui/btn_win_on.png", btn_off: "../ui/btn_off.png", cell_on: "../ui/cell_on.png", slot: "../ui/slot.png", gauge_gold: "../ui/gauge_gold.png", ic_ok: "../ui/ic_ok.png", space: "../ui/space.png" },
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
.gf{position:absolute;z-index:3;inset:0;display:flex;align-items:center;justify-content:center;gap:10px}.gf>button{position:relative;width:168px;height:236px;margin:0;padding:10px 0 12px;display:flex;flex-direction:column;align-items:center;gap:6px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;background:none;image-rendering:pixelated;font:inherit;color:#fff;cursor:pointer;touch-action:manipulation;animation:p-b .3s cubic-bezier(.2,1.4,.4,1) both}.gf>button+button{animation-delay:.08s}
.gf>button{width:152px;height:206px;justify-content:center;padding:0}.gf{padding-top:0;box-sizing:border-box}.gf canvas{height:176px}.gf em{display:flex;align-items:center;gap:8px;font-style:normal;font-size:46px;font-weight:900;color:#fff3c4;text-shadow:0 3px 0 #04060f}.gf em svg{width:62px;height:62px}
.gf>button:hover,.gf>button:active{filter:brightness(1.2)}.gf>button:focus-visible{outline:3px solid #ffe08a}.gf.is-off>button{animation:none;opacity:0;transform:scale(.8)}.gf.is-off>button.on{opacity:1;transform:scale(1.08);filter:brightness(1.35)}
.pz{right:auto;width:0;transform:translateY(-50%)}.pz>span{flex:none;font-size:32px;padding:3px 10px 3px 6px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated;text-shadow:0 2px 0 #04060f}.pz svg{width:36px;height:36px}.pz.is-2>span{font-size:44px;text-shadow:0 3px 0 #04060f}.pz.is-2 svg{width:50px;height:50px}
.hp div>img{flex:none;width:46px;height:46px;image-rendering:pixelated}.hp s{flex:none;width:46px;height:46px;display:flex;align-items:center;justify-content:center}.hp s svg{width:36px;height:36px}.hp .ft{margin:10px 0 0;padding-top:10px;border-top:1px solid rgba(124,156,240,.25)}
@media (max-width:350px){.gf>button{width:132px;height:180px}.gf canvas{height:154px}}
.is-wide .gf>button{width:150px;height:calc(100% - 10px);max-height:190px}.is-wide .gf canvas{height:90%}
.rk{flex:1;min-width:0;height:52px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:16px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated}.rk>i,.pt>i{width:36px;height:36px;background-size:400% 100%;image-rendering:pixelated;animation:m-pet .8s steps(4) infinite}.rk>i.off{opacity:.25;filter:grayscale(1);animation:none}.pt>i{width:28px;height:28px}.b>i.pt{right:12px;gap:2px}@keyframes m-pet{to{background-position:133.33% 0}}
.w,.w .b,.cv,.cv+.cv{touch-action:none}.cv+.cv{cursor:grab}
@media (max-width:350px){.pt>i{width:22px;height:22px}}
.rot-still *{animation:none!important;transition:none!important}`,
  text: {
    start: { ko: "시작", en: "Start", "zh-Hans": "开始", "zh-Hant": "開始", ja: "スタート" },
    pick: { ko: "하나를 골라요", en: "Pick one", "zh-Hans": "选择一个", "zh-Hant": "選擇一個", ja: "1つ選ぼう" },
    take: { ko: "받기", en: "Claim", "zh-Hans": "领取", "zh-Hant": "領取", ja: "受け取る" },
    again: { ko: "다시 하기", en: "Try again", "zh-Hans": "再来一次", "zh-Hant": "再來一次", ja: "もう一度" },
    clear: { ko: "클리어", en: "Clear", "zh-Hans": "通关", "zh-Hant": "通關", ja: "クリア" },
    help: { ko: "도움말", en: "Help", "zh-Hans": "帮助", "zh-Hant": "說明", ja: "ヘルプ" },
    close: { ko: "닫기", en: "Close", "zh-Hans": "关闭", "zh-Hant": "關閉", ja: "閉じる" },
    n_clear: { ko: "클리어 보상", en: "Clear Reward", "zh-Hans": "通关奖励", "zh-Hant": "通關獎勵", ja: "クリア報酬" },
    d_clear: { ko: "아래 중 하나를 받아요. 카드 · 룬 티켓 1~3장(50%) · 유닛 상자 2~5개(40%) · 크레딧 1(10%)", en: "You get one of these: 1–3 Card · Rune Tickets (50%), 2–5 Unit Boxes (40%), or 1 Credit (10%).", "zh-Hans": "获得以下其中一种：卡牌 · 符文券1~3张(50%) · 单位宝箱2~5个(40%) · 信用点1(10%)", "zh-Hant": "獲得以下其中一種：卡牌 · 符文券1~3張(50%) · 單位寶箱2~5個(40%) · 信用點1(10%)", ja: "次のどれか1つをもらえます。カード・ルーンチケット1〜3枚(50%)・兵力の箱2〜5個(40%)・クレジット1(10%)" },
    h_top: { ko: "화면을 밀면 모두 그쪽으로 움직여요. 같은 단계 유닛 2기가 만나면 합쳐져 1단계 올라가요. 7단계 유닛을 만들면 클리어.", en: "Swipe to move everything that way. When 2 units of the same stage meet, they merge and go up 1 stage. Make a stage 7 unit to clear.", "zh-Hans": "滑动画面，全部会朝该方向移动。2个同阶单位相遇就会合成，提升1阶。合成7阶单位即可通关。", "zh-Hant": "滑動畫面，全部會朝該方向移動。2個同階單位相遇就會合成，提升1階。合成7階單位即可通關。", ja: "画面をスワイプすると、すべてその方向へ動きます。同じ段階の兵力2体が出会うと合体して1段階上がります。7段階の兵力を作るとクリア。" },
    h_key: { ko: "컴퓨터에서는 방향키로도 밀 수 있어요.", en: "On a computer, you can also use the arrow keys.", "zh-Hans": "在电脑上也可以使用方向键。", "zh-Hant": "在電腦上也可以使用方向鍵。", ja: "パソコンでは矢印キーも使えます。" },
    h_mix: { ko: "밀다 보면 하나씩 나와요", en: "These Show Up as You Swipe", "zh-Hans": "滑动过程中会逐个出现", "zh-Hant": "滑動過程中會逐個出現", ja: "動かしていると1つずつ出ます" },
    n_star: { ko: "별", en: "Star", "zh-Hans": "星星", "zh-Hant": "星星", ja: "星" }, d_star: { ko: "어떤 유닛과도 합쳐져요. 합친 유닛은 1단계 올라가요.", en: "Merges with any unit. That unit goes up 1 stage.", "zh-Hans": "可与任意单位合成，该单位提升1阶。", "zh-Hant": "可與任意單位合成，該單位提升1階。", ja: "どの兵力とも合体します。合体した兵力は1段階上がります。" },
    n_chest: { ko: "보물", en: "Treasure", "zh-Hans": "宝物", "zh-Hant": "寶物", ja: "宝" }, d_chest: { ko: "바로 옆에서 유닛을 합치면 열려요. 펫 코어 1개(60%) · 2개(10%) · 5개(5%) · 유닛 상자 1개(25%)", en: "Opens when units merge right next to it. 1 Pet Core (60%), 2 (10%), 5 (5%), or 1 Unit Box (25%)", "zh-Hans": "在紧邻的位置合成单位即可打开。宠物核心1个(60%) · 2个(10%) · 5个(5%) · 单位宝箱1个(25%)", "zh-Hant": "在緊鄰的位置合成單位即可打開。寵物核心1個(60%) · 2個(10%) · 5個(5%) · 單位寶箱1個(25%)", ja: "すぐとなりで兵力を合体させると開きます。ペットコア1個(60%)・2個(10%)・5個(5%)・兵力の箱1個(25%)" },
    n_rock: { ko: "돌", en: "Rock", "zh-Hans": "石头", "zh-Hant": "石頭", ja: "石" }, d_rock: { ko: "합쳐지지 않고 자리를 차지해요. 바로 옆에서 유닛을 합치면 부서져요.", en: "Can't merge and takes up space. Breaks when units merge right next to it.", "zh-Hans": "无法合成，会占据位置。在紧邻的位置合成单位即可击碎。", "zh-Hant": "無法合成，會佔據位置。在緊鄰的位置合成單位即可擊碎。", ja: "合体できず、場所を取ります。すぐとなりで兵力を合体させるとこわれます。" },
    n_whirl: { ko: "회오리", en: "Whirlwind", "zh-Hans": "旋风", "zh-Hant": "旋風", ja: "つむじ風" }, d_whirl: { ko: "40번 밀면 나타나 모두의 자리를 섞어요. 그 뒤에는 나오지 않아요.", en: "Appears after 40 swipes and shuffles everything on the board. It doesn't come back after that.", "zh-Hans": "滑动40次后出现，打乱所有位置。之后不会再出现。", "zh-Hant": "滑動40次後出現，打亂所有位置。之後不會再出現。", ja: "40回動かすと現れて、すべての場所を入れかえます。その後は出ません。" },
    h_pick: { ko: "4단계 · 6단계를 처음 만들면 하나 고르기", en: "Pick One When You First Make Stage 4 and Stage 6", "zh-Hans": "首次合成4阶 · 6阶时各选择一项", "zh-Hant": "首次合成4階 · 6階時各選擇一項", ja: "4段階・6段階を初めて作ると1つ選ぶ" },
    n_path: { ko: "자리 비우기", en: "Make Room", "zh-Hans": "腾出空位", "zh-Hant": "騰出空位", ja: "場所をあける" }, d_path: { ko: "단계가 가장 낮은 유닛 2기를 없애요.", en: "Removes the 2 lowest-stage units.", "zh-Hans": "清除2个阶数最低的单位。", "zh-Hant": "清除2個階數最低的單位。", ja: "段階がいちばん低い兵力2体を消します。" },
    n_core: { ko: "펫 코어", en: "Pet Core", "zh-Hans": "宠物核心", "zh-Hant": "寵物核心", ja: "ペットコア" }, d_core: { ko: "펫 코어 1개를 바로 받아요.", en: "Get 1 Pet Core right away.", "zh-Hans": "立即获得1个宠物核心。", "zh-Hant": "立即獲得1個寵物核心。", ja: "ペットコア1個をすぐにもらえます。" },
    n_pet: { ko: "펫 도움", en: "Pet Help", "zh-Hans": "宠物帮助", "zh-Hant": "寵物幫助", ja: "ペットの助け" }, d_pet: { ko: "어느 쪽으로도 밀 수 없으면 펫이 단계가 낮은 유닛 4기를 없애 줘요. 처음에는 2번, 다시 하기에서는 3번 도와줘요.", en: "When you can't move in any direction, a pet removes the 4 lowest-stage units. It helps 2 times on your first try, and 3 times when you try again.", "zh-Hans": "无法朝任何方向移动时，宠物会清除4个阶数最低的单位。第一次可帮助2次，再来一次时可帮助3次。", "zh-Hant": "無法朝任何方向移動時，寵物會清除4個階數最低的單位。第一次可幫助2次，再來一次時可幫助3次。", ja: "どの方向にも動かせなくなると、ペットが段階の低い兵力4体を消します。最初は2回、もう一度のときは3回助けます。" },
    h_again: { ko: "펫 도움을 다 쓴 뒤 또 막히면 실패. 처음 배치에서 1번 더 할 수 있어요.", en: "If you get stuck with no pet help left, you fail. You can try 1 more time from the starting layout.", "zh-Hans": "用完宠物帮助后再次卡住则失败。可从最初的布局再来1次。", "zh-Hant": "用完寵物幫助後再次卡住則失敗。可從最初的配置再來1次。", ja: "ペットの助けを使い切ってまた動けなくなると失敗。最初の配置からあと1回できます。" }
  },
  create(ctx) {
  var still = ctx.reduced, day = ctx.day, clk = 0, rate = 1, TL = [];
  var BAGIC = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 12.5 V8 Q18.5 3.5 24 3.5 Q29.5 3.5 29.5 8 V12.5" fill="none" stroke="#bbf7d0" stroke-width="2.8" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V41 Q39 45 35 45 H13 Q9 45 9 41 Z" fill="#15803d" stroke="#bbf7d0" stroke-width="2.4" stroke-linejoin="round"/><rect x="13.5" y="30.5" width="21" height="11" rx="2.6" fill="#166534" stroke="#bbf7d0" stroke-width="2.1"/><path d="M17 34.5 H31" stroke="#bbf7d0" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V24 Q24 31 9 24 Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="2.2" stroke-linejoin="round"/><rect x="22" y="23" width="4" height="7" fill="#713f12"/><rect x="19.6" y="25" width="8.8" height="7.2" rx="1.3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/><rect x="22.5" y="27.3" width="3" height="2.6" fill="#78350f"/></svg>', CORE = '<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M24 4 L41 14 V34 L24 44 L7 34 V14 Z" fill="#312e81" stroke="#c7d2fe" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 12 L34 18 V30 L24 36 L14 30 V18 Z" fill="#6366f1" stroke="#e0e7ff" stroke-width="1.6"/><circle cx="24" cy="24" r="4.5" fill="#fef3c7"/></svg>';
  var old = ctx.state && ctx.state.r === 1 ? ctx.state : null, S = old || Object.assign(R.fresh(day, ctx.board("field"), ctx.kept), { r: 1 }), Z = null;
  var end = ctx.ended === "clear" ? "win" : ctx.ended ? "lose" : "";
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, out = function (q) { return 1 - Math.pow(1 - q, 3); }, io = function (q) { return q * q * (3 - 2 * q); }, back = function (q) { q -= 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };

  // ── 화면 틀
  var box = document.createElement("div"), u = function (n) { return "url(" + ctx.url(n) + ")"; };
  box.className = "w"; box.style.cssText = "--go:" + u("btn_go") + ";--go-on:" + u("btn_go_on") + ";--win:" + u("btn_win") + ";--win-on:" + u("btn_win_on") + ";--off:" + u("btn_off") + ";--cell:" + u("cell_on") + ";--slot:" + u("slot") + ";--gold:" + u("gauge_gold") + ";--space:" + u("space");
  box.innerHTML = '<div class="st is-in"><canvas class="cv"></canvas><canvas class="cv"></canvas><div class="gf hidden"></div><div class="pz hidden"></div><div class="ov hidden"></div><div class="tray" aria-hidden="true"></div><div class="hp hidden"></div></div><div class="act"><button type="button" class="b is-in"></button><div class="rk hidden" role="img"></div><button type="button" class="b q" aria-label="' + ctx.t("help") + '">?</button></div>';
  ctx.root.append(box);
  var st = box.firstChild, act = box.lastChild, btn = act.children[0], rk = act.children[1], qb = act.lastChild, c1 = st.children[0], c2 = st.children[1], gf = st.children[2], pz = st.children[3], ov = st.children[4], tray = st.children[5], hp = st.children[6], g1 = c1.getContext("2d"), g = c2.getContext("2d");
  var tr = false, VW = 375, VH = 469, SW = 375, s = 1, mode = "", pre = {}, busy = 0, rew = [], WAIT = [], TC = {}, swiped = 0, L = { dim: 0, rays: 0, fx: [], bits: [], big: null, va: 1, logo: 0, dirty: 1, mv: null, pop: {}, born: {}, open: null, wh: null, pet: null, hero: null, nud: null };
  var SL = still ? 1 : 110, POP = 90, PETS = ["fire", "water", "bolt"], SH = [0, [[0, 25, 30, 4], [104, 31, 31, 4], [232, 33, 44, 4], [368, 57, 55, 4], [600, 46, 52, 4], [788, 47, 59, 4], [980, 124, 124, 4]], [[0, 28, 32, 4], [116, 29, 30, 4], [236, 45, 43, 4], [420, 51, 47, 4], [628, 60, 51, 4], [872, 50, 59, 4], [1076, 83, 95, 4]], [[0, 27, 29, 4], [112, 39, 32, 4], [272, 35, 39, 4], [416, 51, 54, 4], [624, 50, 50, 4], [828, 54, 59, 4], [1048, 126, 126, 4]], [[0, 27, 28, 4], [112, 24, 27, 4], [212, 34, 42, 4], [352, 39, 42, 4], [512, 49, 52, 4], [712, 55, 51, 4], [936, 95, 94, 4]]][day], HT = [44, 52, 57, 62, 66, 71, 76], PAD = ["#8a96b8", "#4fae62", "#3f86d8", "#8a5be0", "#d4579c", "#f0953a", "#ffd35c"];

  function at(ms, d, f, done) { TL.push({ t0: clk + ms, d: still ? 1 : Math.max(1, d), f: f, end: done }); }
  function tick(dt) { clk += dt * rate; if (L.mv && clk >= L.mv.t0 + SL) land(); TL.slice().forEach(function (a) { if (clk < a.t0) return; var q = still ? 1 : clamp((clk - a.t0) / a.d); if (a.f) a.f(q); if (q >= 1) { TL.splice(TL.indexOf(a), 1); if (a.end) a.end(); } }); rate = WAIT.length ? 2 : 1; if (!busy && !L.mv && WAIT.length) go(WAIT.shift()); draw(); }

  // ── 자리: 세운 화면은 위에 키운 유닛 줄 · 아래 판, 눕힌 화면은 왼쪽에 유닛 줄 · 오른쪽에 판
  function C() { return tr ? 56 : 84; }
  function O() { return tr ? [VW / 2 + 9.5, 13] : [(VW - 336) / 2, 122]; }
  function cell(i) { var o = O(), c = C(); return [o[0] + ((i % 4) + 0.5) * c, o[1] + ((i >> 2) + 0.5) * c]; }

  // ── 그림: 도트가 고르게 보이도록 4배로 키운 뒤 쓰는 크기로 줄여 한 번만 만들어 둔다
  function fit(c0, w, h) { var a = document.createElement("canvas"), c = document.createElement("canvas"), q; a.width = c0.width * 4; a.height = c0.height * 4; q = a.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(c0, 0, 0, a.width, a.height); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s)); q = c.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(a, 0, 0, c.width, c.height); return c; }
  function cut(img, x, y, w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(img, x, y, w, h, 0, 0, w, h); return c; }
  function unit(l, f, h) { var key = "u" + l + "," + f + "," + h, a = SH[l - 1], w; if (pre[key]) return pre[key]; w = (a[1] * h) / a[2]; return (pre[key] = fit(cut(ctx.img("d" + day), a[0] + (f % a[3]) * (a[1] + 1), 0, a[1], a[2]), w, h)); }
  function tall(l) { var a = SH[l - 1], h = HT[l - 1]; return Math.min(h, (80 * a[2]) / a[1]); }
  function item(k, h) { var key = k + h, c; if (pre[key]) return pre[key]; c = k === "star" ? cut(ctx.img("c"), 179, 196, 42, 40) : k === "rock" ? cut(ctx.img("it"), 130, 0, 48, 43) : k === "whirl" ? cut(ctx.img("whirl"), 128, 0, 32, 32) : k === "chest" ? cut(ctx.img("goal"), 0, 0, 27, 25) : cut(ctx.img(k), 0, 0, 32, 32); return (pre[key] = fit(c, (c.width * h) / c.height, h)); }

  // ── 그리기
  var FX = { gather: [79, 74, 10, 40, 37, 30], boom: [83, 81, 8, 41, 39, 50], fade: [77, 59, 12, 38, 42, 46], pillar: [73, 154, 14, 34, 144, 48], goal: [104, 104, 15, 52, 104, 45] };
  function fx(n, x, y, k) { if (still) return; if (L.fx.length > 6) L.fx.shift(); L.fx.push({ n: n, x: x, y: y, k: k || 1, t0: clk }); }
  function spr(n, i, x, y, k) { var a = FX[n], q = s * k * 1.35; g.imageSmoothingEnabled = false; g.drawImage(ctx.img("fx_" + n), i * a[0], 0, a[0], a[1], Math.round(x * s - a[3] * q), Math.round(y * s - a[4] * q), Math.round(a[0] * q), Math.round(a[1] * q)); g.imageSmoothingEnabled = true; }
  function pic(c, x, y, k, rot, al) { // 가운데 자리에
    if (al != null) g.globalAlpha = al; if (rot || (k && k !== 1)) { g.save(); g.translate(x * s, y * s); if (rot) g.rotate(rot); if (k && k !== 1) g.scale(k, k); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else g.drawImage(c, Math.round(x * s - c.width / 2), Math.round(y * s - c.height / 2)); if (al != null) g.globalAlpha = 1;
  }
  function glow(x, y, r, col, a) { var G = g.createRadialGradient(x * s, y * s, 2 * s, x * s, y * s, r * s); G.addColorStop(0, "rgba(" + col + "," + a + ")"); G.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = G; g.fillRect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s); }
  function rays(x, y, a, col) { g.save(); g.translate(x * s, y * s); g.rotate(still ? 0 : clk / 4200); for (var j = 0; j < 12; j++) { var t = (j * Math.PI) / 6, w = j % 2 ? 0.09 : 0.16, r = (j % 2 ? 190 : 250) * s, G = g.createRadialGradient(0, 0, 10 * s, 0, 0, r); G.addColorStop(0, "rgba(" + (col || "255,226,140") + "," + 0.62 * a + ")"); G.addColorStop(1, "rgba(" + (col || "255,190,80") + ",0)"); g.fillStyle = G; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t - w) * r, Math.sin(t - w) * r); g.lineTo(Math.cos(t + w) * r, Math.sin(t + w) * r); g.fill(); } g.restore(); }
  var MAPS = {}; function map() { var n = "m" + ["", "10", "08", "13", "21"][day] + (tr ? "_l" : "_p"), i = MAPS[n]; if (!i) { i = MAPS[n] = new Image(); i.onload = function () { i.ok = 1; L.dirty = 1; draw(); }; i.src = ctx.url("m").replace(/m10_p\.png/, n + ".png"); } return i.ok ? i : day === 1 && !tr ? ctx.img("m") : null; }
  function put(G, x, y, w, h, c) { G.fillStyle = c; G.fillRect(Math.round(x * s), Math.round(y * s), Math.round(w * s), Math.round(h * s)); }
  function pad(G, x, y, l, k) { // 발판: 단계마다 색과 점 수가 다르다
    var w = Math.min(64, 58 + l) * k, j, q = 5 * k; put(G, x - w / 2, y - 7 * k, w, 13 * k, "#080a1e"); put(G, x - w / 2 + 2 * k, y - 5 * k, w - 4 * k, 9 * k, PAD[l - 1]); G.globalAlpha *= 0.45; put(G, x - w / 2 + 2 * k, y - 5 * k, w - 4 * k, 2.4 * k, "#fff"); G.globalAlpha /= 0.45;
    for (j = 0; j < l; j++) { var X = x + (j - (l - 1) / 2) * 7.4 * k; put(G, X - q / 2 - 1 * k, y - 2 * k, q + 2 * k, q + 1.4 * k, "#080a1e"); put(G, X - q / 2, y - 1.2 * k, q, q - 0.4 * k, "#fff6c8"); }
  }
  function back1() { // 배경 · 판 · 키운 유닛 줄. 바뀔 때만 다시 그린다
    L.dirty = 0; var im = map(), W = c1.width, h = c1.height, i, c = C(), o = O(); g1.globalAlpha = 1; g1.fillStyle = "#0d0b26"; g1.fillRect(0, 0, W, h);
    if (im) { var k = Math.max(W / im.width, h / im.height); g1.imageSmoothingEnabled = false; g1.drawImage(im, (W - im.width * k) / 2, (h - im.height * k) / 2, im.width * k, im.height * k); } g1.fillStyle = L.logo ? "rgba(8,6,28,.28)" : "rgba(8,6,28,.44)"; g1.fillRect(0, 0, W, h); if (L.logo) return;
    put(g1, o[0] - 9, o[1] - 9, c * 4 + 18, c * 4 + 18, "#080a1e"); put(g1, o[0] - 7, o[1] - 7, c * 4 + 14, c * 4 + 14, "#4a5fc0"); put(g1, o[0] - 5, o[1] - 5, c * 4 + 10, c * 4 + 10, "#0d1236");
    for (i = 0; i < 16; i++) { var p = cell(i); put(g1, p[0] - c / 2 + 2, p[1] - c / 2 + 2, c - 4, c - 4, "#22306c"); put(g1, p[0] - c / 2 + 4, p[1] - c / 2 + 4, c - 8, c - 8, "#161e4e"); }
    for (i = 0; i < 7; i++) rung(i + 1);
  }
  function rung(l) { // 어디까지 키웠는지. 아직 못 만든 유닛은 그림자
    var on = l <= Z.top, w = tr ? (l === 7 ? 208 : 100) : 48, H = tr ? 46 : 62, x = tr ? VW / 2 - 222.5 + (l === 7 ? 54 : ((l - 1) % 2) * 108) : (VW - 336) / 2 + 24 + (l - 1) * 48, y = tr ? 38 + ((l - 1) >> 1) * 58 : 60, h = [30, 34, 37, 40, 42, 45, 50][l - 1] * (tr ? 0.8 : 0.95), a = SH[l - 1], n, j;
    put(g1, x - w / 2 + 1, y - H / 2 - 4, w - 2, H + 8, "#080a1e"); put(g1, x - w / 2 + 3, y - H / 2 - 2, w - 6, H + 4, l === 7 ? "#ffd35c" : on ? "#5a70d8" : "#2a3468"); put(g1, x - w / 2 + 5, y - H / 2, w - 10, H, on ? "#1c2660" : "#121840");
    h = Math.min(h, (42 * a[2]) / a[1]); n = unit(l, 0, h); if (!on) { var t = document.createElement("canvas"), T; t.width = n.width; t.height = n.height; T = t.getContext("2d"); T.drawImage(n, 0, 0); T.globalCompositeOperation = "source-in"; T.fillStyle = l === 7 ? "#6b5218" : "#070a22"; T.fillRect(0, 0, t.width, t.height); n = t; }
    var S0 = g; g = g1; pic(n, x, y + H / 2 - 11 - h / 2); g = S0; if (on) pad(g1, x, y + H / 2 - 5, l, 0.6); else for (j = 0; j < l; j++) put(g1, x + (j - (l - 1) / 2) * 4.6 - 1.5, y + H / 2 - 7, 3, 3, "#4a568e");
  }
  function tile(v, x, y, k, i, a) { // 놓인 것 하나. k = 크기 배수
    var c = C() / 84, b = y + (C() / 2 - 9 * c), f = still ? 0 : Math.floor(clk / 170 + i * 1.7) % 4, h; if (a != null) g.globalAlpha = a; else g.globalAlpha = L.va;
    if (v > 0) { h = tall(v) * c; if (v >= 6) glow(x, y, 46 * c, v === 7 ? "255,214,92" : "255,170,80", 0.6); pad(g, x, b, v, c); var n = unit(v, f, h); pic(n, x, b - 4 * c - (h * k) / 2, k); }
    else { var d = still ? 0 : Math.sin(clk / 300 + i); if (v === R.STAR) glow(x, y, 42 * c, "255,226,122", 0.75 + 0.15 * d); if (v === R.CHEST) glow(x, y, 40 * c, "255,207,92", 0.5); h = (v === R.STAR ? 46 : v === R.CHEST ? 48 : 54) * c; pic(item(v === R.STAR ? "star" : v === R.CHEST ? "chest" : "rock", h), x, y + (v === R.STAR ? 2 * d : 3 * c), k); }
    g.globalAlpha = 1;
  }
  function draw() {
    if (!c1.width || !Z) return; if (L.dirty) back1(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c2.width, c2.height); g.imageSmoothingEnabled = true; g.globalAlpha = 1; var sh = still ? 0 : Math.sin(clk / 420), X = VW / 2, f = still ? 0 : Math.floor(clk / 170) % 4;
    if (L.logo) { var z = tr ? 0.62 : 1, Y = tr ? 128 : 226, lo = function (l, x, y, h) { h *= z; pad(g, X + x, y, l, 0.95 * z); pic(unit(l, (f + l) % 4, h), X + x, y - 4 * z - h / 2); }; glow(X, Y - 10, 170 * z, "125,140,255", 0.5); pic(unit(7, f, 172 * z), X, Y + 3 * sh); lo(2, tr ? -190 : -126, Y + 130 * z, 72); lo(4, tr ? -110 : -68, Y + 158 * z, 78); lo(5, tr ? 110 : 72, Y + 158 * z, 84); lo(3, tr ? 190 : 132, Y + 130 * z, 74); pic(item("star", 30), X - 104 * (tr ? 1.6 : 1), Y - 96 * z + 4 * sh); pic(item("star", 22), X + 112 * (tr ? 1.6 : 1), Y - 70 * z - 4 * sh); pic(item("star", 17), X + 96 * (tr ? 1.6 : 1), Y - 132 * z); }
    else {
      var o = O(), c = C(), W = R.WHIRL - Z.n; if (Z.n < R.WHIRL && W <= 3 && !L.wh && !L.big) { g.globalAlpha = 0.16 + 0.12 * (3 - W); pic(item("whirl", 150 * (c / 84)), o[0] + c * 2, o[1] + c * 2, 1, still ? 0 : clk / 500); g.globalAlpha = 1; } // 곧 회오리가 온다
      if (L.mv) { var q = out(clamp((clk - L.mv.t0) / SL)); L.mv.M.slice().sort(function (a, b) { return a[3] - b[3]; }).forEach(function (m, i) { var a = cell(m[1]), b = cell(m[2]); tile(m[0], a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, 1, m[2]); }); }
      else if (L.wh) { var w = L.wh.q, cx = o[0] + c * 2, cy = o[1] + c * 2; g.globalAlpha = Math.sin(w * Math.PI); pic(item("whirl", 250 * (c / 84)), cx, cy, 1, w * 9); g.globalAlpha = 1; L.wh.M.forEach(function (m) { var a = cell(m[1]), b = cell(m[2]), r0 = Math.hypot(a[0] - cx, a[1] - cy), r1 = Math.hypot(b[0] - cx, b[1] - cy), t0 = Math.atan2(a[1] - cy, a[0] - cx), t1 = Math.atan2(b[1] - cy, b[0] - cx) + 6.283, e = io(w), t = t0 + (t1 - t0) * e, r = (r0 + (r1 - r0) * e) * (1 - 0.22 * Math.sin(w * Math.PI)); tile(m[0], cx + Math.cos(t) * r, cy + Math.sin(t) * r, 1 - 0.18 * Math.sin(w * Math.PI), m[2]); }); }
      else { var nx = 0, ny = 0; if (L.nud) { var n = (clk - L.nud.t0) / 130; if (n >= 1 || still) L.nud = null; else { n = 6 * Math.sin(n * Math.PI); nx = [-n, 0, n, 0][L.nud.d]; ny = [0, -n, 0, n][L.nud.d]; } }
        Z.B.forEach(function (v, i) { if (!v) return; var p = cell(i), k = 1, t; if (L.pop[i] != null) { t = (clk - L.pop[i]) / 170; if (t < 1 && !still) k = 1 + 0.22 * Math.sin(t * Math.PI); else delete L.pop[i]; } if (L.born[i] != null) { t = (clk - L.born[i]) / POP; if (t < 1 && !still) k = 0.35 + 0.65 * out(clamp(t)); else delete L.born[i]; } tile(v, p[0] + nx, p[1] + ny, k, i); }); }
      if (L.open) { var j = Math.floor((clk - L.open.t0) / 34), P = cell(L.open.i); if (j > 22) L.open = null; else if (!still) spr("goal", Math.min(14, 2 + j), P[0], P[1] + c * 0.42, 0.72 * (c / 84)); }
      if (L.pet) { var a = L.pet.q, y = o[1] + c * 2 - 60 * Math.sin(Math.min(1, a * 2) * Math.PI) * (c / 84), e = clamp(Math.min(a * 6, (1 - a) * 6)); glow(o[0] + c * 2, y, 90 * (c / 84), "255,170,90", 0.8 * e); g.globalAlpha = e; pic(item(PETS[L.pet.n], 84 * (c / 84)), o[0] + c * 2, y); g.globalAlpha = 1; }
    }
    L.bits.forEach(function (b) { var t = (clk - b.t0) / 1000; g.globalAlpha = clamp(1.6 - t * 3.2); g.fillStyle = b.c; var z = b.z * s; g.fillRect((b.x + b.vx * t) * s - z / 2, (b.y + b.vy * t + 260 * t * t) * s - z / 2, z, z); }); g.globalAlpha = 1; L.bits = L.bits.filter(function (b) { return clk - b.t0 < 480; });
    if (L.dim) { g.fillStyle = "rgba(6,4,18," + L.dim.toFixed(3) + ")"; g.fillRect(0, 0, c2.width, c2.height); } if (L.rays) rays(L.rx, L.ry, L.rays, "");
    if (L.hero) { var h = L.hero, hz = (tr ? 150 : 190), p7 = cell(h.i), q7 = back(clamp(h.q * 1.4)), hx = p7[0] + (X - p7[0]) * clamp(q7), hy = p7[1] + ((tr ? VH * 0.5 : VH * 0.42) - p7[1]) * clamp(q7); g.globalAlpha = h.a; glow(hx, hy, hz * 0.8, "255,214,92", 0.8); pic(unit(7, f, hz), hx, hy, 0.4 + 0.6 * q7); g.globalAlpha = 1; }
    if (L.big) spr("goal", L.big.goal, L.big.x, L.big.y, 1.15);
    L.fx = L.fx.filter(function (f) { var q = Math.floor((clk - f.t0) / FX[f.n][5]); if (q >= FX[f.n][2]) return false; if (q >= 0) spr(f.n, q, f.x, f.y, f.k); return true; });
  }
  var COL = ["#fff6d6", "#ffd35c", "#e8a94a", "#fffdf2", "#c97b2a"];
  function burst(x, y, n, cols) { if (still) return; for (var i = 0; i < n; i++) { var a = (i / n) * 6.28 + x; L.bits.push({ x: x, y: y, vx: Math.cos(a) * (70 + (i % 3) * 38), vy: Math.sin(a) * 80 - 90, c: (cols || COL)[i % (cols || COL).length], z: 4 + (i % 3) * 2, t0: clk }); } while (L.bits.length > 12) L.bits.shift(); }
  function lock(on) { busy = on; c2.classList.toggle("is-busy", !!on); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function calm() { Z = clone(S); L.mv = L.wh = L.pet = L.open = L.nud = L.hero = null; L.pop = {}; L.born = {}; L.va = 1; L.dirty = 1; }

  // ── 밀기: 화면 어디서 시작해도 되고 방향키도 된다. 판의 상태는 민 순간 바로 정해 저장하므로 빨리 밀어도 빠지지 않는다
  function free() { return !end && ctx.started && mode === "play" && !S.end && hp.classList.contains("hidden"); }
  function down(e) { if (!free() || (e.button || 0) > 0 || hp.contains(e.target)) return; TC[e.pointerId] = { x: e.clientX, y: e.clientY }; }
  function move(e) {
    var t = TC[e.pointerId]; if (!t) return; var dx = e.clientX - t.x, dy = e.clientY - t.y, a = Math.abs(dx), b = Math.abs(dy); if (Math.max(a, b) < 18) return; delete TC[e.pointerId]; swiped = e.timeStamp || 1; try { box.setPointerCapture(e.pointerId); } catch (x) {} push(a > b ? (dx < 0 ? 0 : 2) : dy < 0 ? 1 : 3);
  }
  function up(e) { if (e.type === "pointerup") move(e); delete TC[e.pointerId]; }
  function key(e) {
    var d = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 }[e.key], n = e.composedPath ? e.composedPath()[0] : e.target; if (d == null || !free() || e.ctrlKey || e.metaKey || e.altKey || !box.getClientRects().length || (n && /^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName)) || (n && n.isContentEditable)) return; e.preventDefault(); if (!e.repeat) push(d);
  }
  function push(d) { if (!free() || S.ask) return; if (busy || WAIT.length) { WAIT.push(d); return; } go(d); } // 기다리는 것이 있으면 그 뒤에 선다(순서가 바뀌지 않게)
  function go(d) {
    if (!free() || S.ask) return; if (L.mv) land(); if (busy) { WAIT.push(d); return; } // 앞의 움직임은 끝 자리로 바로 보내고 새로 민다
    var B0 = S.B.slice(), ev = R.move(S, d, ctx.rand); if (!ev) { L.nud = { d: d, t0: clk }; return; } keep(ev); L.nud = null; L.mv = { t0: clk, M: ev[0].M, ev: ev, B: R.slide(B0, d).B, n: S.n };
  }
  function land() { // 다 밀린 뒤: 합쳐짐 → 돌 · 보물 → 새로 나옴 → 회오리 · 펫 · 고르기
    var ev = L.mv.ev, m = ev[0], t = 0, gold = [], has = function (k) { return ev.filter(function (e) { return e.t === k; })[0]; }; Z.B = L.mv.B; Z.n = L.mv.n; L.mv = null; L.pop = {}; L.born = {};
    m.up.forEach(function (a) { var p = cell(a[0]), c = C() / 84; L.pop[a[0]] = clk; if (a[1] > Z.top) { Z.top = a[1]; L.dirty = 1; fx("pillar", p[0], p[1] + 30 * c, 0.7 * c + 0.05 * a[1]); } if (a[2]) fx("boom", p[0], p[1], 1.3 * c); else fx("gather", p[0], p[1] + 4 * c, (0.7 + 0.09 * a[1]) * c); if (a[1] > 2) burst(p[0], p[1], 3, [PAD[a[1] - 1], "#fff6d6"]); });
    ev.forEach(function (e) {
      var p = e.i != null && cell(e.i), c = C() / 84; if (e.t === "rock") { Z.B[e.i] = 0; fx("fade", p[0], p[1], 1.1 * c); burst(p[0], p[1], 6, ["#dfe4ee", "#9aa2b8", "#6b7288"]); }
      if (e.t === "gold") { Z.B[e.i] = 0; L.open = { i: e.i, t0: clk }; gold.push(e); } if (e.t === "born") { Z.B[e.i] = e.v; L.born[e.i] = clk; if (e.v < 0) fx("gather", p[0], p[1], 0.9 * c); }
    });
    if (gold.length) { var g0 = gold[0], q = cell(g0.i), y = Math.max(46, q[1] - 50), all = gold.reduce(function (a, e) { return a.concat(e.r || []); }, []); prize(all, q[0], y, gold.some(function (e) { return e.kind === "core5"; }) ? 2 : 1); at(620, 1, null, function () { pz.classList.add("hidden"); fly(all, q[0], y); }); }
    if (has("end")) { WAIT = []; return hero(m.up.filter(function (a) { return a[1] === R.TOP; })[0][0]); }
    if (has("whirl")) { var w = has("whirl"); lock(1); at(120, 1, null, function () { L.wh = { q: 0, M: w.M }; }); at(125, 760, function (q) { if (L.wh) L.wh.q = q; }, function () { var N = Z.B.map(function () { return 0; }); w.M.forEach(function (a) { N[a[2]] = a[0]; }); Z.B = N; L.wh = null; }); t = 900; }
    if (has("ask")) { lock(1); at(t + (gold.length ? 760 : 340), 1, null, picks); return; } tail(ev, t);
  }
  function tail(ev, t) { // 펫 도움 · 끝
    var h = ev.filter(function (e) { return e.t === "help"; })[0]; if (ev.some(function (e) { return e.t === "lose"; })) { WAIT = []; lock(1); at(t + 420, 1, null, lose); return; }
    if (h) { lock(1); var n = S.hm - S.hp - 1; at(t + 160, 1, null, function () { L.pet = { n: n, q: 0 }; Z.hp = S.hp; rack(); }); at(t + 165, 820, function (q) { if (L.pet) L.pet.q = q; }, function () { L.pet = null; }); at(t + 560, 1, null, function () { gone(h.L); }); t += 900; }
    if (t) at(t, 1, null, function () { Z.B = S.B.slice(); lock(0); }); else if (busy) lock(0);
  }
  function gone(L0) { L0.forEach(function (i) { var p = cell(i), c = C() / 84; Z.B[i] = 0; fx("fade", p[0], p[1], 1.25 * c); }); var q = cell(L0[0]); burst(q[0], q[1], 8); }

  // ── 고르기: 길 트기(가장 낮은 유닛 둘이 사라짐) · 코어 1
  var CORE = '<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M24 4 L41 14 V34 L24 44 L7 34 V14 Z" fill="#312e81" stroke="#c7d2fe" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 12 L34 18 V30 L24 36 L14 30 V18 Z" fill="#6366f1" stroke="#e0e7ff" stroke-width="1.6"/><circle cx="24" cy="24" r="4.5" fill="#fef3c7"/></svg>';
  function card() {
    var c = document.createElement("canvas"), G = g, S0 = s, P1 = pre, T0 = tr; c.width = 260; c.height = 320; s = 2; g = c.getContext("2d"); pre = {}; tr = false; var l = R.low(S.B, 2).map(function (i) { return S.B[i]; }); while (l.length < 2) l.push(1);
    l.forEach(function (v, j) { var x = 38 + j * 54, a = FX.fade, h = 48; pad(g, x, 116, v, 0.8); g.globalAlpha = 0.62; pic(unit(v, 0, h), x, 110 - h / 2); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(ctx.img("fx_fade"), a[0] * (3 + j), 0, a[0], a[1], x * 2 - a[3] * 1.5, 160 - a[4] * 1.5, a[0] * 1.5, a[1] * 1.5); g.imageSmoothingEnabled = true; });
    g = G; s = S0; pre = P1; tr = T0; return c;
  }
  function picks() {
    pz.classList.add("hidden"); WAIT = []; lock(0); set("pick"); at(0, 240, function (q) { L.dim = 0.62 * q; }); gf.innerHTML = '<button type="button" aria-label="' + ctx.t("n_path") + '"></button><button type="button" aria-label="' + ctx.t("n_core") + '"><em>' + CORE + "<b>1</b></em></button>"; gf.classList.remove("hidden", "is-off"); gf.children[0].appendChild(card());
    [].forEach.call(gf.children, function (b, i) { b.onclick = function () {
      if (busy || !S.ask || gf.classList.contains("is-off")) return; lock(1); gf.classList.add("is-off"); b.classList.add("on"); var ev = R.choose(S, i + 1), e = ev[0]; keep(ev); at(220, 220, function (q) { L.dim = 0.62 * (1 - q); }, function () { gf.classList.add("hidden"); L.dim = 0; set("play"); });
      if (i) { at(440, 1, null, function () { fly(e.r || [], VW / 2 + 60, VH * 0.5); }); tail(ev, 460); } else { at(440, 1, null, function () { gone(e.L); }); tail(ev, 640); }
    }; });
  }
  function prize(r, x, y, big) { if (!r || !r.length) return; pz.className = "pz is-" + big; pz.style.left = (Math.min(VW - 56, Math.max(56, x)) / VW) * 100 + "%"; pz.style.top = (Math.max(34, y) / VH) * 100 + "%"; pz.innerHTML = r.map(function (q) { return "<span>" + q.icon + "<b>" + (q.amount || 1).toLocaleString() + "</b></span>"; }).join(""); }

  // ── 정해진 것을 먼저 저장하고, 받을 보상을 알린 뒤에 보여 준다. 수량은 돌려받은 것만 쓴다
  function where(x, y) { return { x: st.offsetLeft + (x / VW) * SW, y: st.offsetTop + (y / VW) * SW }; }
  function keep(ev) { ctx.save(S); ctx.keep(R.memo(S)); (ev || []).forEach(function (e) { if (e.kind) { var p = e.i != null ? cell(e.i) : [VW / 2, VH / 2]; e.r = ctx.give(e.name, e.kind, { at: where(p[0], p[1]) }) || []; } }); return ev; }

  // ── 버튼 · 남은 펫 도움
  function pets(n, m) { var h = "", i; for (i = 0; i < m; i++) h += '<i class="p' + i + (i >= m - n ? "" : " off") + '" style="background-image:url(' + ctx.url(PETS[i]) + ')"></i>'; return h; }
  function rack() { var h = pets(Z.hp, Z.hm); rk.setAttribute("aria-label", ctx.t("n_pet") + " " + Z.hp); if (rk.__h !== h) rk.innerHTML = rk.__h = h; }
  function set(m) {
    mode = m; var play = m === "play", h = m === "start" ? "<span>" + ctx.t("start") + '</span><i><img src="' + ctx.url("key") + '" alt="">1</i>' : m === "again" ? "<span>" + ctx.t("again") + '</span><i class="pt">' + pets(3, 3) + "</i>" : m === "off" && end === "win" ? '<img src="' + ctx.url("ic_ok") + '" alt="' + ctx.t("clear") + '">' : "<span>" + ctx.t(m === "off" || play ? "again" : m) + "</span>";
    btn.classList.toggle("is-gold", m === "take"); btn.disabled = m === "off" || m === "pick"; btn.classList.toggle("hidden", play); rk.classList.toggle("hidden", !play); if (play) rack(); if (btn.__h !== h) btn.innerHTML = btn.__h = h;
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

  // ── 끝: 7단계 유닛이 크게 나타난 뒤 큰 상자가 내려앉아 열린다
  function hero(i) { lock(1); at(260, 620, function (q) { L.hero = { i: i, q: q, a: 1 }; L.dim = 0.5 * q; L.rx = VW / 2; L.ry = tr ? VH * 0.5 : VH * 0.42; L.rays = q; Z.B[i] = 0; }, function () { fx("boom", VW * 0.24, VH * 0.24, 1.2); fx("boom", VW * 0.76, VH * 0.2, 1.2); }); at(1500, 260, function (q) { L.hero.a = L.va = 1 - q; L.rays = 1 - q; }, function () { L.hero = null; L.rays = 0; Z.B = Z.B.map(function () { return 0; }); L.va = 1; finish(0); }); }
  function finish(w) {
    lock(1); set("play"); var t = 100 + (w || 0), p = bigAt(), x = p[0], y = p[1];
    at(t, 360, function (q) { var v = q < 0.62 ? 1 - Math.pow(q / 0.62, 2) : Math.sin(((q - 0.62) / 0.38) * Math.PI) * 0.09; L.dim = 0.6 * q; L.big = { goal: 0, x: x, y: y - v * 320 }; }, function () { fx("boom", x, y - 20, 1.6); });
    at(t + 500, 680, function (q) { L.big = { goal: Math.min(14, 1 + Math.floor(q * 14)), x: x, y: y }; L.rx = x; L.ry = y - 60; L.rays = clamp(q * 1.6); }); at(t + 760, 1, null, function () { fx("boom", VW * 0.2, VH * 0.3, 1); fx("boom", VW * 0.8, VH * 0.26, 1); }); at(t + 760, 1, null, win); at(t + 1400, 1, null, function () { lock(0); });
  }
  function bigAt() { return [VW / 2, VH * (tr ? 0.78 : 0.66)]; }
  function win() {
    end = "win"; if (reveal("", VW / 2, L.big.y - 62, tr ? VW * 0.74 : VW / 2, tr ? VH * 0.5 : VH * 0.31, VW)) { fx("pillar", L.big.x, L.big.y, 1.7); fx("boom", L.big.x, L.big.y - 70, 2); }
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
  function shown() { calm(); Z.B = Z.B.map(function () { return 0; }); L.dim = 0.6; L.rays = 1; var p = bigAt(); L.rx = p[0]; L.big = { goal: 14, x: p[0], y: p[1] }; L.ry = p[1] - 60; } // 이미 끝난 판을 다시 열었을 때
  function take() { var a = st.getBoundingClientRect(), p = [].map.call(ov.querySelectorAll(".rew>span"), function (e) { var b = e.getBoundingClientRect(); return [((b.left - a.left + 16) / SW) * VW, ((b.top - a.top + b.height / 2) / SW) * VW]; }); ov.classList.add("hidden"); rew.forEach(function (r, i) { fly([r], p[i][0], p[i][1]); }); set("off"); ctx.done(); }
  function lose() { lock(1); ctx.fail(); end = "lose"; at(0, 260, function (q) { L.dim = 0.5 * q; }); set(ctx.tries ? "off" : "again"); }

  // ── 시작
  function begin() { TL = []; calm(); L.logo = 0; L.dim = 0; set("play"); if (S.end === "win") { Z.B = Z.B.map(function () { return 0; }); return finish(); } if (S.end) return lose(); if (S.ask) return picks(); lock(0); }
  function start() { if (!ctx.start()) return; ctx.save(S); calm(); L.logo = 0; lock(1); set("play"); var n = 0, B = S.B.slice(); Z.B = B.map(function () { return 0; }); B.forEach(function (v, i) { if (v) at(140 + 90 * n++, 1, null, function () { Z.B[i] = v; L.born[i] = clk; }); }); at(140 + 90 * n + 60, 1, null, function () { lock(0); }); }

  // ── 도움말
  function help(on) {
    hp.classList.toggle("hidden", !on); TC = {}; if (!on) return;
    var I = function (c) { var d = document.createElement("canvas"), q = d.getContext("2d"), z = Math.min(88 / c.width, 88 / c.height); d.width = d.height = 92; q.imageSmoothingEnabled = false; q.drawImage(c, 46 - (c.width * z) / 2, 46 - (c.height * z) / 2, c.width * z, c.height * z); return '<img src="' + d.toDataURL() + '" alt="">'; }, row = function (k, i) { return "<div>" + i + "<span><b>" + ctx.t("n_" + k) + "</b>" + ctx.t("d_" + k) + "</span></div>"; }, a = SH[0];
    hp.innerHTML = "<header>" + ctx.t("help") + '<button type="button" aria-label="' + ctx.t("close") + '"></button></header><p>' + ctx.t("h_top") + "</p><p>" + ctx.t("h_key") + "</p><div><img src='" + ctx.url("goal") + "' alt=''><span><b>" + ctx.t("n_clear") + "</b>" + ctx.t("d_clear") + "</span></div>" + row("pet", I(cut(ctx.img("fire"), 0, 0, 32, 32))) + "<h4>" + ctx.t("h_mix") + "</h4>" + row("star", I(cut(ctx.img("c"), 179, 196, 42, 40))) + row("chest", I(cut(ctx.img("goal"), 0, 0, 27, 25))) + row("rock", I(cut(ctx.img("it"), 130, 0, 48, 43))) + row("whirl", I(cut(ctx.img("whirl"), 128, 0, 32, 32))) + "<h4>" + ctx.t("h_pick") + "</h4>" + row("path", I(cut(ctx.img("d" + day), a[0], 0, a[1], a[2]))) + row("core", "<s>" + CORE + "</s>") + "<p class='ft'>" + ctx.t("h_again") + "</p>"; hp.scrollTop = 0; [].forEach.call(hp.querySelectorAll("p,div>span"), function (e) { var n = e.lastChild, i; if (!n || n.nodeType !== 3 || n.data.length < 9) return; var k = / \S{1,9}$/.test(n.data) ? n.data.length - n.data.lastIndexOf(" ") - 1 : 4; i = document.createElement("span"); i.style.whiteSpace = "nowrap"; i.textContent = n.data.slice(-k); n.data = n.data.slice(0, -k); e.appendChild(i); }); /* 마지막 줄에 한 글자만 남지 않게 끝 낱말(띄어쓰기가 없으면 끝 네 글자)은 붙여 둔다 */ hp.querySelector("button").onclick = function () { help(false); };
  }
  ctx.on(qb, "click", function () { help(hp.classList.contains("hidden")); });
  ctx.on(box, "pointerdown", down); ctx.on(box, "pointermove", move); ctx.on(box, "pointerup", up); ctx.on(box, "pointercancel", up); ctx.on(document, "keydown", key);
  ctx.on(box, "touchmove", function (e) { if (mode === "play" && !hp.contains(e.target) && e.cancelable) e.preventDefault(); }, { passive: false }); // 미는 동안 이벤트 창이 함께 스크롤되지 않게
  ctx.on(box, "click", function (e) { if (swiped && e.timeStamp - swiped < 350) { e.stopPropagation(); e.preventDefault(); } swiped = 0; }, true); // 버튼 위에서 밀기 시작했으면 누름으로 치지 않는다
  ctx.on(btn, "click", function () { if (mode === "start") start(); else if (mode === "take") take(); else if (mode === "again") ctx.retry(); });

  ctx.onSize(function (w, h) {
    var wa = Math.min(w, (h - 58) * 0.8), hb = Math.min(h - 58, w / 2.9), ka = wa / 375, kb = (hb * 2.9) / 725, bw, bh; tr = kb > ka * 1.05; bw = Math.floor(tr ? hb * 2.9 : wa); bh = Math.floor(tr ? hb : wa / 0.8);
    if (!tr) bw = Math.floor(Math.max(bw, Math.min(w, bh * 1.25))); VW = tr ? 725 : (469 * bw) / bh; VH = tr ? 250 : 469; SW = bw; st.style.width = bw + "px"; st.style.height = bh + "px"; act.style.width = Math.min(Math.max(bw, Math.min(w, 300)), 460) + "px"; box.classList.toggle("is-wide", tr);
    var d = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); s = (bw * d) / VW; pre = {}; [c1, c2].forEach(function (c) { c.width = Math.round(bw * d); c.height = Math.round(bh * d); });
    if (L.big) { var p = bigAt(); L.big.x = L.rx = p[0]; L.big.y = p[1]; L.ry = p[1] - 60; } L.dirty = 1; draw();
  });
  if (end) { if (end === "win") { shown(); title(""); } else { calm(); L.dim = 0.5; } set(end === "win" || ctx.tries ? "off" : "again"); }
  else if (!ctx.started) { calm(); L.logo = 1; set("start"); } else { if (!old) ctx.save(S); begin(); }
  ctx.frame(tick); ctx.after(900, function () { st.classList.remove("is-in"); btn.classList.remove("is-in"); }); draw();
  var forced = false; return { force: function (k) { if (end || forced) return; forced = true; TL = []; WAIT = []; L.fx = []; L.big = null; L.rays = L.dim = 0; [gf, pz].forEach(function (e) { e.classList.add("hidden"); }); calm(); L.logo = 0; if (k === "clear") { S.ask = 0; S.end = "win"; Z.B = Z.B.map(function () { return 0; }); finish(); } else lose(); } };
  }
});
})();
