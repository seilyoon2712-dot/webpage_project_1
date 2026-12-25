// 로테이션 이벤트 미니게임 「다른 곳 찾기」(콘텐츠 03 §3-5). 두 그림에서 다른 곳을 눌러 찾는다. 그림 2장 · 3분 안에(틀리면 10초 줄어든다)
//  R = 규칙(화면 없음 · 자동 판 시험용) · create = 화면. 저장은 난수를 쓴 직후 · 보여 주기 전에 한다
(() => {
"use strict";
// ── 규칙
var R = (function () {
  // 그림 한 장은 344 × 208. LIMIT = 제한 시간(분) · MISS = 틀리면 줄어드는 시간(초) · LIT = 밤에 밝은 반지름 · RAD = 누른 자리에서 이 안이면 찾은 것(작은 화면에서는 손가락 크기만큼 더 넓게)
  var W = 344, HH = 208, LIMIT = 3, MISS = 10, LIT = 58, RAD = 24;
  // 물건: 높이 · 종류(c = 색이 바뀔 수 있음 · f = 좌우가 다름)
  var IT = { a0: [42, ""], a1: [34, "c"], a2: [36, ""], a3: [44, "c"], a4: [40, ""], a5: [42, "c"], a6: [42, "cf"], a7: [32, "c"], a8: [38, ""], b0: [46, ""], b1: [44, "cf"], b2: [32, "f"], b3: [34, ""], b4: [30, "c"], b5: [36, "f"], b6: [40, "f"], b7: [30, "c"], b8: [30, "c"] };
  var PETS = ["fire", "water", "bolt", "paid1", "paid2", "paid3", "paid4", "paid5"], pet = function (k) { return !IT[k]; };
  // 며칠째: 배경 맵 번호 · 놓을 물건
  var DAY = [null, { m: [1, 4, 6, 12, 14, 23, 27, 31, 32], i: ["a0", "a1", "a2", "a3", "a4", "a5", "a7", "a8", "b4", "b3"] }, { m: [8, 9, 22], i: ["b0", "b1", "b2", "b3", "b4", "a2", "a4", "a0", "a7", "a8"] }, { m: [5, 18, 21, 33], i: ["b5", "b6", "b7", "b8", "b3", "b4", "a2", "a4", "a7", "a1"] }, { m: [0, 2, 7, 11, 13, 16, 17, 24, 26, 28, 29, 30], i: ["a0", "a1", "a2", "a3", "a4", "a5", "a7", "a8", "b3", "b4"] }];
  // 그림 세 가지: 첫 그림 · 작은 액자 · 큰 액자. n = 다른 곳 · c = 물건 수 · p = 펫 수 · z = 물건 크기 · k = 달라지는 법(차례로) · w = 깜짝 일이 생기는 때
  var PIC = [{ n: 5, c: 10, p: 3, z: 1, k: ["gone", "hue", "swap", "small", "flip"], w: [2, 4] }, { n: 4, c: 8, p: 3, z: 1.15, k: ["gone", "hue", "swap", "gone"], w: [1, 3] }, { n: 6, c: 14, p: 4, z: 0.8, k: ["flip", "hue", "small", "gone", "hue", "swap"], w: [2, 4] }];
  var SLOT = []; [[112, 6, 32], [154, 5, 60], [197, 6, 32]].forEach(function (r) { for (var i = 0; i < r[1]; i++) SLOT.push([r[2] + i * 56, r[0]]); });
  function mix(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function deal(rnd) { var r = [112, 154, 197].map(function (y) { return mix(SLOT.filter(function (a) { return a[1] === y; }), rnd); }), o = [], i = Math.floor(rnd() * 3); while (o.length < SLOT.length) { if (r[i % 3].length) o.push(r[i % 3].pop()); i++; } return o; } // 세 줄에 고르게
  function size(k, z) { return Math.round((pet(k) ? 34 : IT[k][0]) * z); }
  // S = { day, p: 0 첫 그림 · 1 작은 · 2 큰, m: 배경, I: 물건 [종류, x, 바닥 y, 높이], D: 다른 곳 [물건 번호, 법, 값, 바뀐 쪽 0 위 · 1 아래], F: 찾은 다른 곳, done: 이 그림에서 찾은 수, all: 판 전체에서 찾은 수, miss, T: 남은 시간(ms), lens, E · q: 깜짝 일 차례, ev: 지금 일, hint: 돋보기가 비추는 곳, last: 마지막에 누른 곳, ask, end }
  function fresh(day, rnd) { var S = { day: day, p: 0, all: 0, lens: 2, E: mix(["star", "star", "cloud", "night", "hide"], rnd).slice(0, 4), q: 0, ask: false, end: "", m: -1 }; S.done = 0; S.T = LIMIT * 60000; paint(S, PIC[0].n, rnd); return S; }
  function paint(S, n, rnd) {
    var d = DAY[S.day], P = PIC[S.p], M = d.m.filter(function (m) { return m !== S.m; }), sl = deal(rnd), it = mix(d.i, rnd), pt = mix(PETS, rnd), c = Math.min(P.c, it.length + P.p), use = pt.slice(0, P.p).concat(it.slice(0, c - P.p)), sky = S.day === 1 || S.day === 4;
    S.m = M[Math.floor(rnd() * M.length)]; S.I = use.map(function (k, i) { return [k, sl[i][0] + Math.round(rnd() * 12 - 6), sl[i][1] + Math.round(rnd() * 8 - 4), size(k, P.z)]; }); if (sky) S.I[S.I.length - 1] = ["a6", 70 + Math.round(rnd() * 200), 62, size("a6", P.z)];
    // 다른 곳: 펫 하나(숨바꼭질이 있으면 둘)는 꼭 들어간다. 거울에서는 좌우 뒤집기를 쓰지 않는다
    var left = S.I.map(function (_, i) { return i; }), D = [], ks = P.k.slice(0, n), spare = it.slice(c - P.p).filter(function (k) { return k !== "a6"; }), hide = S.E.slice(S.q, S.q + 2).indexOf("hide") >= 0, needPet = hide ? 2 : 1, most = P.p - 1;
    var fits = function (i, k) { var x = S.I[i][0], f = pet(x) ? "cf" : IT[x][1]; return k === "gone" || k === "swap" ? !pet(x) && x !== "a6" || k === "gone" && x === "a6" : k === "hue" ? f.indexOf("c") >= 0 : k === "flip" ? f.indexOf("f") >= 0 && S.day !== 4 : true; };
    if (S.day === 4) ks = ks.map(function (k) { return k === "flip" ? "small" : k; });
    left = mix(left, rnd); ks = ks.slice().sort(function (a, b) { return "gs".indexOf(a[0]) - "gs".indexOf(b[0]); }); // 아무 물건이나 되는 것은 나중에
    ks.forEach(function (k) { var want = needPet > 0 && k !== "gone" && k !== "swap", o = left.filter(function (i) { return fits(i, k) && (most > 0 || !pet(S.I[i][0])); }), a = want ? o.filter(function (i) { return pet(S.I[i][0]); }) : o, i; if (!a.length) a = o; if (!a.length) { k = "small"; a = left.filter(function (i) { return most > 0 || !pet(S.I[i][0]); }); } i = a[0]; if (pet(S.I[i][0])) { needPet--; most--; } left.splice(left.indexOf(i), 1); if (k === "swap" && !spare.length) k = "gone"; D.push([i, k, k === "hue" ? [90, 135, 180][Math.floor(rnd() * 3)] : k === "swap" ? spare.shift() : 0, rnd() < 0.5 ? 0 : 1]); });
    S.D = D; S.F = []; S.miss = 0; S.ev = null; S.hint = null; S.last = null;
  }
  function spot(S, j) { var a = S.I[S.D[j][0]]; return [a[1], a[2] - a[3] / 2]; }
  function open(S) { return S.D.map(function (_, j) { return j; }).filter(function (j) { return S.F.indexOf(j) < 0; }); }
  function inq(S, x, y) { var e = S.ev; return !!e && e.t === "cloud" && x >= e.x - 10 && x <= e.x + W / 2 + 10 && y >= e.y - 12 && y <= e.y + HH / 2 + 8; }
  function far(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  // 누르기: x · y = 그림 안 자리(거울의 아래 그림은 뒤집어서 넘긴다). 일어난 일 목록
  function press(S, x, y, rad, rnd) {
    if (S.ask || S.end) return []; var p = [x, y], r = Math.max(RAD, rad || 0), o = open(S), b = -1;
    if (inq(S, x, y)) { S.ev.hit++; if (S.ev.hit < 3) return [{ t: "poke", left: 3 - S.ev.hit }]; S.ev = null; return [{ t: "clear", was: "cloud" }]; }
    o.forEach(function (j) { var d = far(spot(S, j), p); if (d <= r && (b < 0 || d < far(spot(S, b), p))) b = j; });
    if (b >= 0) return found(S, b, rnd);
    if (S.F.some(function (j) { return far(spot(S, j), p) <= r; })) return [];
    var dark = S.ev && S.ev.t === "night" && far(S.last, p) > LIT; S.last = [Math.round(x), Math.round(y)]; if (dark) return [{ t: "lit" }]; // 밤에 어두운 곳을 누르면 불빛만 옮겨 간다(틀린 것으로 세지 않음)
    S.miss++; var ev = [{ t: "miss", x: x, y: y }]; if (S.T <= MISS * 1000) { S.T = 0; S.end = "lose"; ev.push({ t: "lose" }); } else S.T -= MISS * 1000; return ev;
  }
  function found(S, j, rnd) {
    var q = rnd(), at = spot(S, j), was = S.ev && S.ev.t, ev = [{ t: "find", j: j, at: at, name: "f" + ++S.all, kind: q < 0.5 ? "core1" : q < 0.56 ? "core4" : q < 0.66 ? "box1" : "" }], P = PIC[S.p]; S.F.push(j); S.done++; S.last = at; S.ev = null; if (was) ev.push({ t: "clear", was: was }); if (S.hint && S.hint.j === j) S.hint = null;
    if (S.done >= P.n) { if (!S.p) { S.ask = true; ev.push({ t: "ask" }); } else { S.end = "win"; ev.push({ t: "end" }); } return ev; }
    if (P.w.indexOf(S.done) >= 0) ev.push(happen(S, S.E[S.q++], rnd)); return ev;
  }
  function pick(a, rnd) { return a[Math.floor(rnd() * a.length)]; }
  function happen(S, t, rnd) {
    var o = open(S), e = { t: t }, j, i, a;
    if (t === "star") { e.j = pick(o.filter(function (j) { return !S.hint || S.hint.j !== j || o.length < 2; }), rnd); S.ev = e; }
    if (t === "cloud") { a = spot(S, pick(o, rnd)); e.x = a[0] < W / 2 ? 0 : W / 2; e.y = a[1] < HH / 2 ? 0 : HH / 2; e.hit = 0; S.ev = e; }
    if (t === "night") S.ev = e;
    if (t === "hide") { // 못 찾은 펫(다른 곳인 펫 먼저)이 빈자리로 뛰어간다
      a = S.I.map(function (_, i) { return i; }).filter(function (i) { return pet(S.I[i][0]); }); j = a.filter(function (i) { return o.some(function (d) { return S.D[d][0] === i; }); }); i = pick(j.length ? j : a.filter(function (i) { return !S.D.some(function (d) { return d[0] === i; }); }), rnd);
      var me = S.I[i], sl = SLOT.map(function (s) { return [far(s, [me[1], me[2]]), s, Math.min.apply(null, S.I.map(function (b, k) { return k === i ? 999 : far(s, [b[1], b[2]]); }))]; }).filter(function (s) { return s[0] > 60 && s[2] >= 40; }), to = pick(sl.length ? sl : [[0, [me[1], me[2]]]], rnd)[1];
      e.i = i; e.from = [me[1], me[2]]; me[1] = to[0]; me[2] = to[1]; e.to = to;
    }
    return e;
  }
  function choose(S, big, rnd) { if (!S.ask) return null; S.ask = false; S.p = big ? 2 : 1; S.done = 0; paint(S, PIC[S.p].n, rnd); return [{ t: "fresh" }]; }
  function lens(S, rnd) { // 돋보기: 못 찾은 곳 하나를 품은 둥근 자리를 비춘다
    if (S.lens < 1 || S.hint || S.ask || S.end) return null; var o = open(S), a = o.filter(function (j) { var p = spot(S, j); return !inq(S, p[0], p[1]) && !(S.ev && S.ev.j === j); }), g = rnd() * 6.28, r = 8 + rnd() * 18; S.lens--; S.hint = { j: pick(a.length ? a : o, rnd), dx: Math.round(Math.cos(g) * r), dy: Math.round(Math.sin(g) * r) }; return [{ t: "lens" }];
  }
  return { LIMIT: LIMIT, W: W, H: HH, LIT: LIT, RAD: RAD, MISS: MISS, IT: IT, PETS: PETS, PIC: PIC, DAY: DAY, SLOT: SLOT, pet: pet, fresh: fresh, press: press, choose: choose, lens: lens, spot: spot, open: open, inq: inq };
})();

RotFrame.define({
  id: "spot",
  rules: R,
  images: { a: "a.png", b: "b.png", c: "c.png", m: "../../maps/scene/m01_l.png", fire: "../../sprites/pets/fire.png", water: "../../sprites/pets/water.png", bolt: "../../sprites/pets/bolt.png", paid1: "../../sprites/pets/pet_paid1.png", paid2: "../../sprites/pets/pet_paid2.png", paid3: "../../sprites/pets/pet_paid3.png", paid4: "../../sprites/pets/pet_paid4.png", paid5: "../../sprites/pets/pet_paid5.png", fx_gather: "../path/fx_gather.png", fx_boom: "../path/fx_boom.png", fx_fade: "../path/fx_fade.png", fx_pillar: "../path/fx_pillar.png", fx_goal: "../path/fx_goal.png", goal: "../path/goal.png", gs_lock: "../../box/gs_lock.png", gs_ready: "../../box/gs_ready.png", gl_lock: "../../box/gl_lock.png", gl_ready: "../../box/gl_ready.png", chest: "../path/chest.png", key: "../path/key.png", btn_go: "../ui/btn_go.png", btn_go_on: "../ui/btn_go_on.png", btn_win: "../ui/btn_win.png", btn_win_on: "../ui/btn_win_on.png", btn_off: "../ui/btn_off.png", cell_on: "../ui/cell_on.png", slot: "../ui/slot.png", gauge_gold: "../ui/gauge_gold.png", ic_ok: "../ui/ic_ok.png", space: "../ui/space.png" },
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
.gf canvas{width:150px;height:122px;flex:none}.gf .v{flex:1;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:4px 8px}.gf .small .v{width:92px}.gf .big .v{width:136px}.gf i{display:block;width:36px;height:36px}.gf svg{width:36px;height:36px;display:block}
.gf>button:hover,.gf>button:active{filter:brightness(1.2)}.gf>button:focus-visible{outline:3px solid #ffe08a}.gf.is-off>button{animation:none;opacity:0;transform:scale(.8)}.gf.is-off>button.on{opacity:1;transform:scale(1.08);filter:brightness(1.35)}
.pz{right:auto;width:0;transform:translateY(-50%)}.pz>span{flex:none;font-size:32px;padding:3px 10px 3px 6px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated;text-shadow:0 2px 0 #04060f}.pz svg{width:36px;height:36px}.pz.is-2>span{font-size:44px;text-shadow:0 3px 0 #04060f}.pz.is-2 svg{width:50px;height:50px}
.b>.lz{height:36px;margin-right:9px}.b>em{margin-left:9px;font-style:normal;font-size:21px;color:#ffe08a}.b:disabled>em,.b:disabled>.lz{opacity:.55}
.hp div>img{flex:none;width:46px;height:46px;image-rendering:pixelated}.hp s{flex:none;width:46px;height:46px;display:flex;align-items:center;justify-content:center}.hp s svg{width:36px;height:36px}.hp .ft{margin:10px 0 0;padding-top:10px;border-top:1px solid rgba(124,156,240,.25)}
@media (max-width:350px){.gf{gap:4px}.gf>button{width:150px;height:220px}.gf .v{gap:4px}}
@media (max-height:420px){.gf>button{height:auto;padding:4px 0 6px;width:172px;gap:2px}.gf canvas{width:118px;height:96px}.gf .v{flex:none;height:62px;gap:2px 6px}.gf .big .v{width:108px}.gf i,.gf svg{width:29px;height:29px}}`,
  text: {
    start: { ko: "시작", en: "Start", "zh-Hans": "开始", "zh-Hant": "開始", ja: "スタート" },
    lens: { ko: "돋보기", en: "Magnifier", "zh-Hans": "放大镜", "zh-Hant": "放大鏡", ja: "虫めがね" },
    pick: { ko: "하나를 골라요", en: "Pick one", "zh-Hans": "选择一个", "zh-Hant": "選擇一個", ja: "1つ選ぼう" },
    g_small: { ko: "작은 액자: 다른 곳 4개, 찾기 쉬움", en: "Small frame: 4 differences, easy to spot", "zh-Hans": "小画框：4处不同，容易找到", "zh-Hant": "小畫框：4處不同，容易找到", ja: "小さい額縁：ちがう所は4つ、見つけやすい" },
    g_big: { ko: "큰 액자: 다른 곳 6개, 작아서 찾기 어려움", en: "Large frame: 6 differences, small and hard to spot", "zh-Hans": "大画框：6处不同，较小不易找到", "zh-Hant": "大畫框：6處不同，較小不易找到", ja: "大きい額縁：ちがう所は6つ、小さくて見つけにくい" },
    take: { ko: "받기", en: "Claim", "zh-Hans": "领取", "zh-Hant": "領取", ja: "受け取る" },
    lose: { ko: "실패", en: "Failed", "zh-Hans": "失败", "zh-Hant": "失敗", ja: "失敗" },
    ok: { ko: "확인", en: "OK", "zh-Hans": "确定", "zh-Hant": "確定", ja: "OK" },
    why: { ko: "시간이 다 됐어요", en: "Time's up", "zh-Hans": "时间到了", "zh-Hant": "時間到了", ja: "時間切れです" },
    minus: { ko: "-{n}초", en: "-{n}s", "zh-Hans": "-{n}秒", "zh-Hant": "-{n}秒", ja: "-{n}秒" },
    clear: { ko: "클리어", en: "Clear", "zh-Hans": "通关", "zh-Hant": "通關", ja: "クリア" },
    help: { ko: "도움말", en: "Help", "zh-Hans": "帮助", "zh-Hant": "說明", ja: "ヘルプ" },
    close: { ko: "닫기", en: "Close", "zh-Hans": "关闭", "zh-Hant": "關閉", ja: "閉じる" },
    h_top: { ko: "두 그림에서 서로 다른 곳을 찾아 눌러요. {n}분 안에 그림 2장에서 모두 찾으면 클리어. 시간이 다 되면 실패.", en: "Tap the spots that differ between the two pictures. Find them all in both rounds within {n} minutes to clear. If time runs out, you fail.", "zh-Hans": "找出两幅图中不同的地方并点击。{n}分钟内在2轮图片中全部找到即可通关，时间用完则失败。", "zh-Hant": "找出兩幅圖中不同的地方並點擊。{n}分鐘內在2輪圖片中全部找到即可通關，時間用完則失敗。", ja: "2つの絵でちがう所を見つけてタップ。{n}分以内に絵2枚ですべて見つけるとクリア。時間切れになると失敗。" },
    n_clear: { ko: "클리어 보상", en: "Clear Reward", "zh-Hans": "通关奖励", "zh-Hant": "通關獎勵", ja: "クリア報酬" }, d_clear: { ko: "아래 중 하나를 받아요. 카드 · 룬 티켓 1~3장(50%) · 유닛 상자 2~5개(40%) · 크레딧 1(10%)", en: "You get one of these: 1–3 Card · Rune Tickets (50%), 2–5 Unit Boxes (40%), or 1 Credit (10%).", "zh-Hans": "获得以下其中一种：卡牌 · 符文券1~3张(50%) · 单位宝箱2~5个(40%) · 信用点1(10%)", "zh-Hant": "獲得以下其中一種：卡牌 · 符文券1~3張(50%) · 單位寶箱2~5個(40%) · 信用點1(10%)", ja: "次のどれか1つをもらえます。カード・ルーンチケット1〜3枚(50%)・兵力の箱2〜5個(40%)・クレジット1(10%)" }, d_clear_core: { ko: "펫 코어 2개도 함께 받아요.", en: "You also get Pet Cores ×2.", "zh-Hans": "另外还会获得宠物核心2个。", "zh-Hant": "另外還會獲得寵物核心2個。", ja: "さらにペットコア2個ももらえます。" },
    n_find: { ko: "하나 찾을 때마다", en: "For Each One Found", "zh-Hans": "每找到一处", "zh-Hant": "每找到一處", ja: "1つ見つけるごとに" }, d_find: { ko: "펫 코어 1개(50%) · 4개(6%) · 유닛 상자 1개(10%) · 없음(34%)", en: "1 Pet Core (50%), 4 Pet Cores (6%), 1 Unit Box (10%), or nothing (34%)", "zh-Hans": "宠物核心1个(50%) · 4个(6%) · 单位宝箱1个(10%) · 无(34%)", "zh-Hant": "寵物核心1個(50%) · 4個(6%) · 單位寶箱1個(10%) · 無(34%)", ja: "ペットコア1個(50%)・4個(6%)・兵力の箱1個(10%)・なし(34%)" },
    n_small: { ko: "작은 액자", en: "Small Frame", "zh-Hans": "小画框", "zh-Hant": "小畫框", ja: "小さい額縁" }, d_small: { ko: "두 번째 그림으로 고를 수 있어요. 다른 곳 4개. 물건이 커서 쉬워요.", en: "You can pick this as the second picture. 4 differences. Objects are large, so it's easier.", "zh-Hans": "可选作第二幅图。4处不同，物品较大，比较容易。", "zh-Hant": "可選作第二幅圖。4處不同，物品較大，比較容易。", ja: "2枚目の絵に選べます。ちがう所は4つ。物が大きくてかんたんです。" },
    n_big: { ko: "큰 액자", en: "Large Frame", "zh-Hans": "大画框", "zh-Hant": "大畫框", ja: "大きい額縁" }, d_big: { ko: "두 번째 그림으로 고를 수 있어요. 다른 곳 6개. 물건이 작고 많아 어려워요.", en: "You can pick this as the second picture. 6 differences. Many small objects make it harder.", "zh-Hans": "可选作第二幅图。6处不同，物品又小又多，比较难。", "zh-Hant": "可選作第二幅圖。6處不同，物品又小又多，比較難。", ja: "2枚目の絵に選べます。ちがう所は6つ。物が小さくて多く、むずかしいです。" },
    n_lens: { ko: "돋보기", en: "Magnifier", "zh-Hans": "放大镜", "zh-Hant": "放大鏡", ja: "虫めがね" }, d_lens: { ko: "다른 곳 하나의 위치를 비춰요.", en: "Lights up where one difference is.", "zh-Hans": "照亮一处不同所在的位置。", "zh-Hant": "照亮一處不同所在的位置。", ja: "ちがう所1つの位置を照らします。" },
    h_ev: { ko: "찾다가 생기는 일", en: "Surprises Along the Way", "zh-Hans": "途中的意外", "zh-Hant": "途中的意外", ja: "とちゅうで起こること" },
    n_star: { ko: "별빛", en: "Starlight", "zh-Hans": "星光", "zh-Hant": "星光", ja: "星の光" }, d_star: { ko: "다른 곳 하나가 반짝여요.", en: "One difference sparkles.", "zh-Hans": "一处不同会闪闪发光。", "zh-Hant": "一處不同會閃閃發光。", ja: "ちがう所が1つ光ります。" },
    n_cloud: { ko: "구름", en: "Cloud", "zh-Hans": "乌云", "zh-Hant": "烏雲", ja: "雲" }, d_cloud: { ko: "그림 한쪽을 가려요. 3번 누르거나 하나 더 찾으면 사라져요.", en: "Covers part of the picture. Tap it 3 times or find one more to remove it.", "zh-Hans": "遮住图片的一部分。点击3次或再找到一处就会消失。", "zh-Hant": "遮住圖片的一部分。點擊3次或再找到一處就會消失。", ja: "絵の一部をかくします。3回押すか、もう1つ見つけると消えます。" },
    n_night: { ko: "밤", en: "Night", "zh-Hans": "黑夜", "zh-Hant": "黑夜", ja: "夜" }, d_night: { ko: "누른 곳 둘레만 보여요. 어두운 곳을 누르면 보이는 자리가 옮겨 가요. 하나 더 찾으면 다시 모두 보여요.", en: "You can only see around the spot you tapped. Tap a dark spot to look there. Find one more to see everything again.", "zh-Hans": "只能看到点击处的周围。点击暗处可移动可见范围。再找到一处就会恢复全部可见。", "zh-Hant": "只能看到點擊處的周圍。點擊暗處可移動可見範圍。再找到一處就會恢復全部可見。", ja: "押した所のまわりだけ見えます。暗い所を押すと見える場所が移ります。もう1つ見つけると全部見えるようになります。" },
    n_hide: { ko: "숨바꼭질", en: "Hide-and-Seek", "zh-Hans": "捉迷藏", "zh-Hant": "捉迷藏", ja: "かくれんぼ" }, d_hide: { ko: "펫 하나가 다른 자리로 뛰어가요.", en: "One pet runs to another spot.", "zh-Hans": "一只宠物会跑到别的位置。", "zh-Hant": "一隻寵物會跑到別的位置。", ja: "ペットが1匹、別の場所へ走ります。" },
    h_miss: { ko: "틀린 곳을 누르면 10초 줄어요.", en: "Tapping a wrong spot costs you 10 seconds.", "zh-Hans": "点错会减少10秒。", "zh-Hant": "點錯會減少10秒。", ja: "まちがった所を押すと10秒減ります。" }
  },
  create(ctx) {
  var day = ctx.day, mir = day === 4, clk = 0, TL = [], PW = R.W, PH = R.H;
  var BAGIC = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 12.5 V8 Q18.5 3.5 24 3.5 Q29.5 3.5 29.5 8 V12.5" fill="none" stroke="#bbf7d0" stroke-width="2.8" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V41 Q39 45 35 45 H13 Q9 45 9 41 Z" fill="#15803d" stroke="#bbf7d0" stroke-width="2.4" stroke-linejoin="round"/><rect x="13.5" y="30.5" width="21" height="11" rx="2.6" fill="#166534" stroke="#bbf7d0" stroke-width="2.1"/><path d="M17 34.5 H31" stroke="#bbf7d0" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V24 Q24 31 9 24 Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="2.2" stroke-linejoin="round"/><rect x="22" y="23" width="4" height="7" fill="#713f12"/><rect x="19.6" y="25" width="8.8" height="7.2" rx="1.3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/><rect x="22.5" y="27.3" width="3" height="2.6" fill="#78350f"/></svg>', CORE = '<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M24 4 L41 14 V34 L24 44 L7 34 V14 Z" fill="#312e81" stroke="#c7d2fe" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 12 L34 18 V30 L24 36 L14 30 V18 Z" fill="#6366f1" stroke="#e0e7ff" stroke-width="1.6"/><circle cx="24" cy="24" r="4.5" fill="#fef3c7"/></svg>';
  var old = ctx.state && ctx.state.r === 1 ? ctx.state : null, S = old || Object.assign(R.fresh(day, ctx.rand), { r: 1 });
  var end = ctx.ended === "clear" ? "win" : ctx.ended ? "lose" : "";
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, out = function (q) { return 1 - Math.pow(1 - q, 3); }, io = function (q) { return q * q * (3 - 2 * q); }, back = function (q) { q -= 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };

  // ── 화면 틀
  var box = document.createElement("div"), u = function (n) { return "url(" + ctx.url(n) + ")"; };
  box.className = "w"; box.style.cssText = "--go:" + u("btn_go") + ";--go-on:" + u("btn_go_on") + ";--win:" + u("btn_win") + ";--win-on:" + u("btn_win_on") + ";--off:" + u("btn_off") + ";--cell:" + u("cell_on") + ";--slot:" + u("slot") + ";--gold:" + u("gauge_gold") + ";--space:" + u("space");
  box.innerHTML = '<div class="st is-in"><canvas class="cv"></canvas><canvas class="cv"></canvas><div class="gf hidden"></div><div class="pz hidden"></div><div class="ov hidden"></div><div class="tray" aria-hidden="true"></div><div class="hp hidden"></div></div><div class="act"><button type="button" class="b is-in"></button><button type="button" class="b q" aria-label="' + ctx.t("help") + '">?</button></div>';
  ctx.root.append(box);
  var st = box.firstChild, act = box.lastChild, btn = act.children[0], qb = act.lastChild, c1 = st.children[0], c2 = st.children[1], gf = st.children[2], pz = st.children[3], ov = st.children[4], tray = st.children[5], hp = st.children[6], g1 = c1.getContext("2d"), g = c2.getContext("2d");
  var tr = false, VW = 375, VH = 469, SW = 375, s = 1, PO = [[15.5, 12], [15.5, 249]], DOT = [151.5, 234.5], mode = "", pre = {}, busy = 0, rew = [], L = { dim: 0, rays: 0, fx: [], bits: [], big: null, logo: 0, dirty: 1, rings: {}, open: 1, night: 0, nx: 172, ny: 104, cl: null, hop: null, run: null, miss: [], lz: 0, skip: -1 };

  function at(ms, d, f, done) { TL.push({ t0: clk + ms, d: Math.max(1, d), f: f, end: done }); }
  function tick(dt) { clk += dt; TL.slice().forEach(function (a) { if (clk < a.t0) return; var q = clamp((clk - a.t0) / a.d); if (a.f) a.f(q); if (q >= 1) { TL.splice(TL.indexOf(a), 1); if (a.end) a.end(); } }); draw(); }

  // ── 물건: 그림에서 오려 색을 돌리고, 쓰는 크기로 한 번만 만들어 둔다
  var BOXES = {"a0":[12,10,78,80,"a"],"a1":[182,11,238,80,"a"],"a2":[97,18,159,74,"a"],"a3":[17,91,75,163,"a"],"a4":[103,93,153,163,"a"],"a5":[192,93,230,163,"a"],"a6":[184,175,241,244,"a"],"a7":[17,182,74,240,"a"],"a8":[93,184,163,242,"a"],"b0":[182,14,238,80,"b"],"b1":[12,15,80,80,"b"],"b2":[92,18,164,80,"b"],"b3":[22,99,71,158,"b"],"b4":[103,104,153,157,"b"],"b5":[183,105,237,159,"b"],"b6":[97,178,161,239,"b"],"b7":[186,184,236,239,"b"],"b8":[15,187,78,235,"b"],"c0":[166,7,237,93,"c"],"c1":[20,8,83,80,"c"],"c2":[166,105,236,160,"c"],"c3":[25,106,76,167,"c"],"c4":[28,191,73,241,"c"],"c5":[179,196,221,236,"c"],"cl":[166,105,236,148,"c"],"fw":[20,8,83,80,"c"],"fg":[166,7,237,93,"c"],"fire":[4,0,27,31,"fire"],"water":[3,0,27,30,"water"],"bolt":[4,2,28,31,"bolt"],"paid1":[0,1,32,31,"paid1"],"paid2":[3,1,30,31,"paid2"],"paid3":[2,4,28,29,"paid3"],"paid4":[3,7,29,29,"paid4"],"paid5":[3,3,25,29,"paid5"]}, SRC = {};
  function src(k, h) { // h = 색 돌리기(도)
    var key = k + "," + (h || 0); if (SRC[key]) return SRC[key]; var b = BOXES[k], im = ctx.img(b[4]), c = document.createElement("canvas"), q = c.getContext("2d"), d, i, a, n, r, v; c.width = b[2] - b[0]; c.height = b[3] - b[1]; q.drawImage(im, -b[0], -b[1]);
    if (h) { // 밝기는 두고 색만 돌린다
      n = (h * Math.PI) / 180; r = Math.cos(n); v = Math.sin(n); d = q.getImageData(0, 0, c.width, c.height); a = d.data;
      for (i = 0; i < a.length; i += 4) { var x = a[i], y = a[i + 1], z = a[i + 2]; a[i] = x * (0.213 + r * 0.787 - v * 0.213) + y * (0.715 - r * 0.715 - v * 0.715) + z * (0.072 - r * 0.072 + v * 0.928); a[i + 1] = x * (0.213 - r * 0.213 + v * 0.143) + y * (0.715 + r * 0.285 + v * 0.14) + z * (0.072 - r * 0.072 - v * 0.283); a[i + 2] = x * (0.213 - r * 0.213 - v * 0.787) + y * (0.715 - r * 0.715 + v * 0.715) + z * (0.072 + r * 0.928 + v * 0.072); }
      q.putImageData(d, 0, 0);
    }
    return (SRC[key] = c);
  }
  function item(k, hh, hue, flip) { // 먼저 4배로 키운 뒤 줄여 도트가 고르게
    var key = [k, hh, hue || 0, flip ? 1 : 0].join(), c = pre[key]; if (c) return c; var im = src(k, hue), a = document.createElement("canvas"), q; a.width = im.width * 4; a.height = im.height * 4; q = a.getContext("2d"); q.imageSmoothingEnabled = false; if (flip) { q.translate(a.width, 0); q.scale(-1, 1); } q.drawImage(im, 0, 0, a.width, a.height);
    c = document.createElement("canvas"); c.height = Math.max(1, Math.round(hh * s)); c.width = Math.max(1, Math.round((hh * s * im.width) / im.height)); q = c.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(a, 0, 0, c.width, c.height); return (pre[key] = c);
  }
  // 배경 맵: 판마다 다른 것을 그때 받는다. 아직이거나 못 받으면 그날의 기본 그림
  var MAPS = {}; function map(m) { if (MAPS[m]) return MAPS[m].ok ? MAPS[m] : ctx.img("m"); var i = MAPS[m] = new Image(); i.onload = function () { i.ok = 1; PIX = null; L.dirty = 1; draw(); }; i.src = ctx.url("m").replace(/m\d\d_l\.png/, "m" + ("0" + m).slice(-2) + "_l.png"); return ctx.img("m"); }
  // 두 그림을 미리 그려 둔다. Z = 화면에 보이는 판: 새 그림으로 바뀔 때는 돌아가기 전까지 옛 그림
  var Z = S;
  var PIX = null;
  function thing(q, k, x, y, h, o) { o = o || {}; var c = item(o.k || k, o.small ? h * 0.62 : h, o.hue, o.flip); q.drawImage(c, Math.round(x * s - c.width / 2), Math.round(y * s - c.height)); }
  function shade(q, x, y, w) { q.fillStyle = "rgba(10,8,30,.3)"; q.beginPath(); q.ellipse(x * s, (y - 1) * s, w * s, 3.4 * s, 0, 0, 7); q.fill(); }
  function look(d) { return !d ? {} : d[1] === "hue" ? { hue: d[2] } : d[1] === "swap" ? { k: d[2] } : d[1] === "flip" ? { flip: 1 } : { small: 1 }; }
  function paint() {
    PIX = [0, 1].map(function (side) {
      var c = document.createElement("canvas"), q = c.getContext("2d"), im = map(Z.m); c.width = Math.round(PW * s); c.height = Math.round(PH * s); q.imageSmoothingQuality = "high"; if (side && mir) { q.translate(c.width, 0); q.scale(-1, 1); } var w = (im.width * c.height) / im.height; q.drawImage(im, (c.width - w) / 2, 0, w, c.height);
      Z.I.map(function (a, i) { return [a, i]; }).sort(function (a, b) { return a[0][2] - b[0][2]; }).forEach(function (z) { var a = z[0], i = z[1], d = null; if (i === L.skip) return; Z.D.forEach(function (e) { if (e[0] === i && e[3] === side) d = e; }); if (d && d[1] === "gone") return; if (a[2] > 80) shade(q, a[1], a[2], a[3] * 0.38 * (d && d[1] === "small" ? 0.62 : 1)); thing(q, a[0], a[1], a[2], a[3], look(d)); });
      if (side && day === 3) { q.fillStyle = "rgba(70,190,235,.2)"; q.fillRect(0, 0, c.width, c.height); q.fillStyle = "rgba(225,250,255,.2)"; for (var y = 5; y < PH; y += 9) q.fillRect(0, Math.round(y * s), c.width, Math.max(1, Math.round(0.8 * s))); }
      return c;
    });
  }

  // ── 그리기
  var FX = { gather: [79, 74, 10, 40, 37, 30], boom: [83, 81, 8, 41, 39, 50], fade: [77, 59, 12, 38, 42, 46], pillar: [73, 154, 14, 34, 144, 48], goal: [104, 104, 15, 52, 104, 45] };
  function fx(n, x, y, k) { if (L.fx.length > 6) L.fx.shift(); L.fx.push({ n: n, x: x, y: y, k: k || 1, t0: clk }); }
  function spr(n, i, x, y, k) { var a = FX[n], q = s * k * 1.35; g.imageSmoothingEnabled = false; g.drawImage(ctx.img("fx_" + n), i * a[0], 0, a[0], a[1], Math.round(x * s - a[3] * q), Math.round(y * s - a[4] * q), Math.round(a[0] * q), Math.round(a[1] * q)); g.imageSmoothingEnabled = true; }
  function pic(c, x, y, k, rot, al) { // 가운데 자리에
    if (al != null) g.globalAlpha = al; if (rot || (k && k !== 1)) { g.save(); g.translate(x * s, y * s); if (rot) g.rotate(rot); if (k && k !== 1) g.scale(k, k); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else g.drawImage(c, Math.round(x * s - c.width / 2), Math.round(y * s - c.height / 2)); if (al != null) g.globalAlpha = 1;
  }
  function glow(x, y, r, col, a) { var G = g.createRadialGradient(x * s, y * s, 2 * s, x * s, y * s, r * s); G.addColorStop(0, "rgba(" + col + "," + a + ")"); G.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = G; g.fillRect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s); }
  function rays(x, y, a, col) { g.save(); g.translate(x * s, y * s); g.rotate(clk / 4200); for (var j = 0; j < 12; j++) { var t = (j * Math.PI) / 6, w = j % 2 ? 0.09 : 0.16, r = (j % 2 ? 190 : 250) * s, G = g.createRadialGradient(0, 0, 10 * s, 0, 0, r); G.addColorStop(0, "rgba(" + (col || "255,226,140") + "," + 0.62 * a + ")"); G.addColorStop(1, "rgba(" + (col || "255,190,80") + ",0)"); g.fillStyle = G; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t - w) * r, Math.sin(t - w) * r); g.lineTo(Math.cos(t + w) * r, Math.sin(t + w) * r); g.fill(); } g.restore(); }
  function px(side, x) { return PO[side][0] + (side && mir ? PW - x : x); } function py(side, y) { return PO[side][1] + y; }
  function both(f) { f(0); f(1); }
  function clip(side, f) { g.save(); g.beginPath(); g.rect(PO[side][0] * s, PO[side][1] * s, PW * s, PH * s); g.clip(); f(); g.restore(); }
  var FB = { gold: [166, 7, 237, 93], wood: [20, 8, 83, 80] };
  function frame(q, n, x, y, w, h, k) { // 액자: 모서리는 그대로 두고 변만 늘린다
    var b = FB[n], im = ctx.img("c"), c = 14, W0 = b[2] - b[0], H0 = b[3] - b[1], z = c * (k || 1), X = [x, x + z, x + w - z, x + w], Y = [y, y + z, y + h - z, y + h], A = [b[0], b[0] + c, b[2] - c, b[2]], B = [b[1], b[1] + c, b[3] - c, b[3]]; q.imageSmoothingEnabled = false;
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) if (i !== 1 || j !== 1) { var l = Math.round(X[i] * s), t = Math.round(Y[j] * s); q.drawImage(im, A[i], B[j], A[i + 1] - A[i], B[j + 1] - B[j], l, t, Math.round(X[i + 1] * s) - l, Math.round(Y[j + 1] * s) - t); } q.imageSmoothingEnabled = true;
  }
  function wave() { return day === 3; }
  function still1() { // 자주 바뀌지 않는 것: 바깥 · 액자 · 두 그림
    L.dirty = 0; if (!PIX) paint(); var im = ctx.img("space"), k = Math.max(c1.width / im.width, c1.height / im.height); g1.imageSmoothingEnabled = false; g1.drawImage(im, (c1.width - im.width * k) / 2, (c1.height - im.height * k) / 2, im.width * k, im.height * k); g1.fillStyle = "rgba(10,10,40,.35)"; g1.fillRect(0, 0, c1.width, c1.height);
    both(function (i) { var o = PO[i], f = L.open, w = PW * f; g1.fillStyle = "#0a0d26"; g1.fillRect((o[0] - 2) * s, (o[1] - 2) * s, (PW + 4) * s, (PH + 4) * s); if (f > 0.02 && !(i && wave() && f === 1)) g1.drawImage(PIX[i], Math.round((o[0] + (PW - w) / 2) * s), Math.round(o[1] * s), Math.round(w * s), Math.round(PH * s)); if (f < 1 && f > 0.02) { g1.fillStyle = "rgba(255,255,255," + 0.35 * (1 - f) + ")"; g1.fillRect((o[0] + (PW - w) / 2) * s, o[1] * s, w * s, PH * s); } frame(g1, Z.p === 1 ? "wood" : "gold", o[0] - 9, o[1] - 9, PW + 18, PH + 18); });
  }
  function ripple() { var c = PIX[1], n = 52, h = c.height / n, i, t = clk / 520; clip(1, function () { for (i = 0; i < n; i++) { var y = Math.round(i * h), y2 = Math.round((i + 1) * h); g.drawImage(c, 0, y, c.width, y2 - y, Math.round(PO[1][0] * s + 1.7 * s * Math.sin(i / 2.6 + t)) , Math.round(PO[1][1] * s) + y, c.width, y2 - y); } }); }
  function ring(x, y, q, r) { var z = r * (q < 1 ? 1.9 - 0.9 * out(q) : 1); g.globalAlpha = clamp(q * 3); g.lineWidth = 7.5 * s; g.strokeStyle = "#3a2204"; g.beginPath(); g.arc(x * s, y * s, z * s, -1.57, -1.57 + 6.29 * clamp(q * 1.6)); g.stroke(); g.lineWidth = 4 * s; g.strokeStyle = "#ffe27a"; g.stroke(); g.globalAlpha = 1; }
  function rad() { return 25; }
  function star5(x, y, h, a) { var c = pre["st" + h] || (pre["st" + h] = item("c5", h)); pic(c, x, y, 1, 0, a); }
  function motes() { // 며칠째인지 보이는 작은 움직임: 들 = 꽃가루 · 눈 = 눈송이 · 거울 = 지나가는 빛
    if (L.open < 1) return; if (day < 3) both(function (i) { clip(i, function () { var n = day === 1 ? 5 : 12; for (var j = 0; j < n; j++) { var t = clk / (day === 1 ? 11000 : 6500) + j * 0.618, y = (t * (1 + (j % 3) * 0.2)) % 1, x = (j * 0.377 + 0.03 * Math.sin(t * 9 + j)) % 1, z = 1.5 + (j % 3) * 0.7; g.fillStyle = day === 1 ? "rgba(255,250,190,.75)" : "rgba(255,255,255,.95)"; g.fillRect(Math.round((PO[i][0] + x * PW) * s), Math.round((PO[i][1] + (day === 1 ? 1 - y : y) * PH) * s), Math.ceil(z * s), Math.ceil(z * s)); } }); });
    if (mir) { var q = (clk % 5200) / 1100; if (q < 1) clip(1, function () { var x = (PO[1][0] - 60 + (PW + 120) * q) * s, y = PO[1][1] * s; g.fillStyle = "rgba(255,255,255,.16)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26 * s, y); g.lineTo(x - 24 * s, y + PH * s); g.lineTo(x - 50 * s, y + PH * s); g.fill(); g.beginPath(); g.moveTo(x + 36 * s, y); g.lineTo(x + 43 * s, y); g.lineTo(x - 7 * s, y + PH * s); g.lineTo(x - 14 * s, y + PH * s); g.fill(); }); }
  }
  function clouds() { var c = L.cl; if (!c) return; both(function (i) { clip(i, function () { [[0.3, 0.42, 88], [0.74, 0.5, 92], [0.5, 0.86, 90], [0.1, 0.9, 74], [0.93, 0.98, 74]].forEach(function (a, j) { var n = c.n == null ? 1 : c.n, q = c.q, x = c.x + a[0] * 172 + (3 * Math.sin(clk / 900 + j * 2)) + (1 - q) * (j % 2 ? 260 : -260) * (c.x ? 1 : 1), k = c.pk && j === c.pk % 5 ? 0.9 : 1; pic(item("cl", a[2]), px(i, x), py(i, c.y + a[1] * 104 + (j % 2 ? 3 : 0)), k * n, 0, clamp(q * 1.6) * (n < 1 ? 0.8 : 1)); }); }); }); }
  function dark() { if (L.night <= 0) return; both(function (i) { var x = px(i, L.nx) * s, y = py(i, L.ny) * s, G = g.createRadialGradient(x, y, R.LIT * 0.62 * s, x, y, R.LIT * 1.12 * s); G.addColorStop(0, "rgba(255,226,150," + 0.1 * L.night + ")"); G.addColorStop(1, "rgba(6,8,34," + 0.9 * L.night + ")"); g.fillStyle = G; g.fillRect(PO[i][0] * s, PO[i][1] * s, PW * s, PH * s); }); pic(item("c4", 40), PO[0][0] + PW - 32, PO[0][1] + 30 - 40 * (1 - L.night), 1, 0, L.night); }
  function pips() { var P = R.PIC[Z.p], n = P.n, w = 23, i, x, y = DOT[1]; for (i = 0; i < n; i++) { x = DOT[0] + (i - (n - 1) / 2) * w; var on = i < Z.done - (L.pend || 0), k = on && L.pop != null && i === Z.done - 1 ? 1 + 0.7 * Math.sin(L.pop * Math.PI) : 1; g.save(); g.translate(x * s, y * s); g.rotate(0.7854); g.scale(k, k); g.fillStyle = "#04060f"; g.fillRect(-9 * s, -9 * s, 18 * s, 18 * s); g.fillStyle = on ? "#fff3b8" : "#7f8bd8"; g.fillRect(-7 * s, -7 * s, 14 * s, 14 * s); g.fillStyle = on ? "#ffd75e" : "#141a3c"; g.fillRect(-5 * s, -5 * s, 10 * s, 10 * s); g.restore(); } }
  function petAt(k, f) { return pre["p" + k + f] || (pre["p" + k + f] = (function () { var b = BOXES[k], c = document.createElement("canvas"), q; c.width = 128; c.height = 128; q = c.getContext("2d"); q.imageSmoothingEnabled = false; if (f) { q.translate(128, 0); q.scale(-1, 1); } q.drawImage(ctx.img(k), 0, 0, 32, 32, 0, 0, 128, 128); return c; })()); }
  function draw() {
    if (!c1.width) return; if (!PIX) L.dirty = 1; if (L.dirty) still1(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c2.width, c2.height); g.imageSmoothingEnabled = true;
    if (wave() && L.open === 1) { ripple(); frameOver(); }
    if (L.open === 1) {
      motes(); if (L.hop) { var h = L.hop, a = Z.I[h.i], d = Z.D.filter(function (e) { return e[0] === h.i; })[0]; both(function (i) { clip(i, function () { var c = item(a[0], d && d[3] === i && d[1] === "small" ? a[3] * 0.62 : a[3], d && d[3] === i && d[1] === "hue" ? d[2] : 0, d && d[3] === i && d[1] === "flip"); if (h.q > 0.05 && h.q < 0.97) [0.16, 0.08].forEach(function (b, j) { var p = hopAt(h, clamp(h.q - b)); one(i, c, p[0], p[1] - a[3] / 2, 0.25 + j * 0.15); }); var p = hopAt(h, h.q); one(i, c, p[0], p[1] - a[3] / 2, 1); if (h.ex) num("!", px(i, p[0]) + 16, py(i, p[1] - a[3] - 6), 26, "#ffe27a"); }); }); }
      Z.F.forEach(function (j) { var p = R.spot(Z, j), q = L.rings[j] == null ? 1 : L.rings[j]; if (q > 0) both(function (i) { ring(px(i, p[0]), py(i, p[1]), q, rad()); }); });
      if (L.star != null && L.starA > 0) { var p = R.spot(Z, L.star), t = (clk % 1500) / 1500, w = Math.sin(t * Math.PI); both(function (i) { var x = px(i, p[0]), y = py(i, p[1]); glow(x, y, 44, "255,232,150", 0.75 * L.starA * (0.4 + 0.6 * w)); star5(x + 17, y - 17, 18, L.starA * (0.45 + 0.55 * w)); star5(x - 19, y + 11, 13, L.starA * (1 - 0.6 * w)); star5(x - 13, y - 19, 10, L.starA * (0.4 + 0.6 * w)); }); }
      dark(); if (Z.hint && L.lz > 0) { var o = R.spot(Z, Z.hint.j), z = 44 * back(L.lz); both(function (i) { var x = px(i, o[0] + Z.hint.dx), y = py(i, o[1] + Z.hint.dy); g.save(); g.beginPath(); g.arc(x * s, y * s, Math.max(1, z) * s, 0, 7); if (L.night > 0) { g.save(); g.clip(); g.drawImage(PIX[i], Math.round(PO[i][0] * s), Math.round(PO[i][1] * s)); g.restore(); } g.fillStyle = "rgba(160,232,255,.2)"; g.fill(); g.lineWidth = 7 * s; g.strokeStyle = "#0b2340"; g.stroke(); g.lineWidth = 3.6 * s; g.strokeStyle = "#8fe3ff"; g.stroke(); g.restore(); pic(item("c3", 42), Math.min(VW - 20, x + 41), Math.min(VH - 22, y + 41), clamp(L.lz), 0); }); }
      clouds();
    }
    L.miss = L.miss.filter(function (m) { var q = (clk - m.t0) / 620; if (q >= 1) return false; var k = back(clamp(q * 4)), a = clamp((1 - q) * 3); g.save(); g.globalAlpha = a; g.translate(px(m.i, m.x) * s, py(m.i, m.y) * s); g.scale(k, k); g.lineCap = "square"; [["#3a0812", 10], ["#ff5d6c", 6]].forEach(function (c) { g.strokeStyle = c[0]; g.lineWidth = c[1] * s; g.beginPath(); g.moveTo(-11 * s, -11 * s); g.lineTo(11 * s, 11 * s); g.moveTo(11 * s, -11 * s); g.lineTo(-11 * s, 11 * s); g.stroke(); }); g.restore(); return true; });
    if (L.run) { var r = L.run, im = petAt(r.k, r.d < 0 ? 0 : 1), k1 = 40 * s; clip(r.i, function () { g.save(); g.translate(r.x * s, r.y * s); g.imageSmoothingEnabled = true; g.drawImage(im, -k1 / 2, -k1, k1, k1); g.restore(); if (r.ex) num("!", r.x + 4, r.y - 46, 24, "#ffe27a"); }); }
    if (L.logo) both(function (i) { var x = PO[i][0] + PW / 2, y = PO[i][1] + PH / 2, a = clk / 1100 + i * 3.1; glow(x, y, 130, "88,110,230", 0.55); num("?", x, y + 4, 96, i ? "#8fe3ff" : "#ffe27a"); pic(item("c3", 84), x + 66 * Math.cos(a), y + 26 * Math.sin(a) + 10, 1, 0.12 * Math.sin(a)); [[-128, -58, 22], [120, 60, 26], [-96, 62, 16], [134, -52, 14]].forEach(function (p, j) { star5(x + p[0], y + p[1], p[2], 0.55 + 0.4 * Math.sin(clk / 700 + j * 1.7 + i)); }); });
    if (!L.logo) pips(); L.bits.forEach(function (b) { var t = (clk - b.t0) / 1000; g.globalAlpha = clamp(1.6 - t * 3.2); g.fillStyle = b.c; var z = b.z * s; g.fillRect((b.x + b.vx * t) * s - z / 2, (b.y + b.vy * t + 260 * t * t) * s - z / 2, z, z); }); g.globalAlpha = 1; L.bits = L.bits.filter(function (b) { return clk - b.t0 < 480; });
    if (L.dim) { g.fillStyle = "rgba(6,4,18," + L.dim.toFixed(3) + ")"; g.fillRect(0, 0, c2.width, c2.height); } if (L.rays) rays(L.rx, L.ry, L.rays, "");
    if (L.big) spr("goal", L.big.goal, L.big.x, L.big.y, 1.15);
    L.fx = L.fx.filter(function (f) { var q = Math.floor((clk - f.t0) / FX[f.n][5]); if (q >= FX[f.n][2]) return false; if (q >= 0) spr(f.n, q, f.x, f.y, f.k); return true; });
  }
  function frameOver() { frame(g, Z.p === 1 ? "wood" : "gold", PO[1][0] - 9, PO[1][1] - 9, PW + 18, PH + 18); }
  function one(i, c, x, y, a) { g.globalAlpha = a; if (i && mir) { g.save(); g.translate(px(i, x) * s, py(i, y) * s); g.scale(-1, 1); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else pic(c, px(i, x), py(i, y), 1); g.globalAlpha = 1; }
  function hopAt(h, q) { var n = 3, k = (q * n) % 1, e = q >= 1 ? 0 : Math.sin(k * Math.PI) * 26; return [h.a[0] + (h.b[0] - h.a[0]) * q, h.a[1] + (h.b[1] - h.a[1]) * q - e]; }
  function num(n, x, y, z, col) { g.font = "900 " + z * s + "px 'Rajdhani','Noto Sans KR',system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 5 * s; g.strokeStyle = "#140b08"; g.strokeText(n, x * s, y * s); g.fillStyle = col; g.fillText(n, x * s, y * s); }
  var COL = ["#fff6d6", "#ffd35c", "#e8a94a", "#fffdf2", "#c97b2a"];
  function burst(x, y, n, cols) { for (var i = 0; i < n; i++) { var a = (i / n) * 6.28 + x; L.bits.push({ x: x, y: y, vx: Math.cos(a) * (70 + (i % 3) * 38), vy: Math.sin(a) * 80 - 90, c: (cols || COL)[i % (cols || COL).length], z: 4 + (i % 3) * 2, t0: clk }); } while (L.bits.length > 12) L.bits.shift(); }
  function lock(on) { busy = on; c2.classList.toggle("is-busy", !!on); }
  function redo(skip) { L.skip = skip == null ? -1 : skip; PIX = null; L.dirty = 1; }
  function calm() { // 저장된 모습 그대로
    Z = S; var e = S.ev || {}; redo(); L.rings = {}; L.open = 1; L.star = e.t === "star" ? e.j : null; L.starA = 1; L.cl = e.t === "cloud" ? { x: e.x, y: e.y, q: 1 } : null; L.night = e.t === "night" ? 1 : 0; if (S.last) { L.nx = S.last[0]; L.ny = S.last[1]; } L.lz = S.hint ? 1 : 0; L.hop = null; L.pop = null; L.miss = [];
  }

  // ── 누르기
  function press(e) {
    if (end || !ctx.started || S.end || mode !== "play" || !hp.classList.contains("hidden")) return; if (busy) return; var b = c2.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * VW, y = ((e.clientY - b.top) / b.height) * VH, i = -1; both(function (n) { if (x >= PO[n][0] - 6 && x <= PO[n][0] + PW + 6 && y >= PO[n][1] - 6 && y <= PO[n][1] + PH + 6) i = n; }); if (i < 0) return;
    x -= PO[i][0]; y -= PO[i][1]; if (i && mir) x = PW - x; x = Math.min(PW, Math.max(0, x)); y = Math.min(PH, Math.max(0, y)); var ev = R.press(S, x, y, (22 * VW) / SW, ctx.rand); if (!ev.length) return; keep(ev); show(ev, i, x, y); draw();
  }
  function show(ev, i, x, y) {
    var t = 0, slow = 0; ev.forEach(function (e) {
      if (e.t === "miss") { L.miss.push({ i: i, x: x, y: y, t0: clk }); minus(px(i, x), py(i, y)); if (L.night > 0) moveLit(x, y); }
      else if (e.t === "lit") moveLit(x, y);
      else if (e.t === "poke") { L.cl.pk = (L.cl.pk || 0) + 1; at(0, 200, function (q) { if (L.cl) L.cl.n = 1 - 0.12 * Math.sin(q * Math.PI); }); burst(px(i, x), py(i, y), 5, ["#dfe4ee", "#aab2c2", "#7f889b"]); }
      else if (e.t === "clear") gone(e.was);
      else if (e.t === "find") { slow = 1; t = find(e, i); }
      else if (e.t === "ask") { lock(1); at(t + 260, 1, null, cheer); at(t + 900, 1, null, picks); }
      else if (e.t === "end") { lock(1); at(t + 260, 1, null, cheer); at(t + 820, 1, null, finish); }
      else if (e.t === "lose") { lock(1); at(700, 1, null, lose); }
      else { lock(1); at(t + 40, 1, null, function () { happen(e); }); }
    }); if (slow && !busy) { /* 찾은 뒤에도 바로 이어서 누를 수 있다 */ }
  }
  function minus(x, y) { var e = document.createElement("div"); e.className = "rot-minus"; e.textContent = ctx.t("minus", { n: R.MISS }); e.style.left = (Math.min(VW - 34, Math.max(34, x)) / VW) * 100 + "%"; e.style.top = (Math.max(30, y - 18) / VH) * 100 + "%"; st.appendChild(e); ctx.after(1100, function () { e.remove(); }); }
  function moveLit(x, y) { var a = L.nx, b = L.ny; at(0, 180, function (q) { L.nx = a + (x - a) * out(q); L.ny = b + (y - b) * out(q); }); }
  function gone(w) { if (w === "star") at(0, 160, function (q) { L.starA = 1 - q; }, function () { if (!S.ev || S.ev.t !== "star") L.star = null; }); if (w === "cloud") { var c = L.cl; if (c) at(0, 420, function (q) { c.q = 1 - q; }, function () { if (L.cl === c) L.cl = null; }); } if (w === "night") at(0, 420, function (q) { L.night = 1 - q; }); }
  function find(e, i) { // 두 그림에 동그라미가 그려지고, 그 자리에서 무언가 튀어나온다
    var p = e.at, n = i; L.rings[e.j] = 0; at(0, 260, function (q) { L.rings[e.j] = q; }); both(function (k) { burst(px(k, p[0]), py(k, p[1]), 6); }); L.lz = S.hint ? L.lz : 0; at(0, 320, function (q) { L.pop = q; }, function () { L.pop = null; }); var x = px(n, p[0]), y = py(n, p[1]);
    if (e.r && e.r.length) { var big = e.kind === "core4"; at(90, 1, null, function () { fx("gather", x, y, big ? 1.5 : 1); if (big || e.kind === "box1") fx("boom", x, y - 6, big ? 1.8 : 1.3); prize(e.r, x, y - 30, big ? 2 : 1); }); at(big ? 900 : 620, 1, null, function () { pz.classList.add("hidden"); fly(e.r, x, y - 30); }); return big ? 700 : 420; }
    // 빈손: 놀란 펫이 튀어나와 달아난다
    var d = x < PO[n][0] + PW / 2 ? 1 : -1, r = { i: n, k: R.PETS[(e.j * 3 + S.all) % 8], x: x, y: y + 16, d: d, ex: 1 }, x0 = x, y0 = y + 16; at(60, 260, function (q) { L.run = r; r.y = y0 - 24 * Math.sin(q * Math.PI); }); at(320, 620, function (q) { if (L.run !== r) return; r.ex = q < 0.25; r.x = x0 + d * 260 * q * q; r.y = y0 - Math.abs(Math.sin(q * 11)) * 11; if (Math.floor(q * 5) !== r.b) { r.b = Math.floor(q * 5); burst(r.x - d * 10, r.y - 3, 2, ["#f4ead2", "#c9b38a"]); } }, function () { if (L.run === r) L.run = null; }); return 420;
  }
  function happen(e) {
    if (e.t === "star") { L.star = e.j; both(function (i) { var p = R.spot(S, e.j); fx("gather", px(i, p[0]), py(i, p[1]), 1); }); at(0, 300, function (q) { L.starA = q; }, function () { lock(0); }); }
    if (e.t === "cloud") { var c = L.cl = { x: e.x, y: e.y, q: 0 }; at(0, 620, function (q) { c.q = out(q); }, function () { lock(0); }); }
    if (e.t === "night") { if (S.last) { L.nx = S.last[0]; L.ny = S.last[1]; } at(0, 620, function (q) { L.night = q; }, function () { lock(0); }); }
    if (e.t === "hide") { redo(e.i); var h = L.hop = { i: e.i, a: e.from, b: e.to, q: 0, ex: 1 }; at(0, 420, function () {}, function () { h.ex = 0; }); at(420, 900, function (q) { h.q = q; }, function () { L.hop = null; redo(); lock(0); }); }
  }
  function over3() { S.end = "lose"; keep([]); lose(); }
  function lensOn() { if (busy || mode !== "play") return; var ev = R.lens(S, ctx.rand); if (!ev) return; keep(ev); L.lz = 0; at(0, 320, function (q) { L.lz = q; }); set("play"); draw(); }
  function cheer() { both(function (i) { S.F.forEach(function (j, n) { if (n < 6) { var p = R.spot(S, j); fx("gather", px(i, p[0]), py(i, p[1]), 0.8); } }); }); }
  function turn(done) { // 두 그림이 돌아가며 새 그림으로
    at(0, 240, function (q) { L.open = Math.max(0.001, 1 - q * q); L.dirty = 1; }, function () { calm(); L.open = 0.001; map(S.m); }); at(260, 320, function (q) { L.open = q >= 1 ? 1 : Math.max(0.001, out(q)); L.dirty = 1; }, function () { L.open = 1; L.dirty = 1; set("play"); done(); });
  }

  // ── 액자 고르기: 큰 액자는 물건이 작고 찾을 곳이 많다. 찾는 자리마다 코어가 하나씩 아래로 떨어져 받는 양의 차이가 보인다
  var DEMO = [["a7", 0, 0], ["b4", 1, 0], ["a1", 0, 1], ["a5", 1, 1]], DEMO2 = ["a1", "b4", "a7", "b8", "a5", "a2", "b3", "a3", "a4", "b7", "a6", "a8"], HIT2 = [0, 2, 5, 7, 8, 10];
  function card(cv, big, row) {
    var q = cv.getContext("2d"), P = s, w = big ? 144 : 118, h = big ? 112 : 92, x0 = 75 - w / 2, y0 = (122 - h) / 2, n = big ? 6 : 4, t = ((clk - L.askAt) % 4200) / 1000, im = map(S.m), i, k; s = cv.width / 150; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, cv.width, cv.height); q.imageSmoothingEnabled = true; q.drawImage(im, 170, 60, 330, 250, (x0 + 5) * s, (y0 + 5) * s, (w - 10) * s, (h - 10) * s);
    var P2 = []; if (big) DEMO2.forEach(function (k, j) { var x = x0 + 25 + (j % 4) * 31.5, y = y0 + 27 + Math.floor(j / 4) * 29; P2.push([x, y, HIT2.indexOf(j)]); cardItem(q, k, x, y + 9, 18); }); else DEMO.forEach(function (a, j) { var x = x0 + 36 + a[1] * 46, y = y0 + 28 + a[2] * 37; P2.push([x, y, j]); cardItem(q, a[0], x, y + 15, 30); });
    P2.forEach(function (p) { if (p[2] < 0) return; var a = clamp((t - 0.35 - p[2] * 0.3) / 0.22); if (a <= 0) return; q.lineWidth = (big ? 4.6 : 6.5) * s; q.strokeStyle = "#3a2204"; q.beginPath(); q.arc(p[0] * s, p[1] * s, (big ? 12 : 19) * (1.7 - 0.7 * a) * s, 0, 7); q.stroke(); q.lineWidth = (big ? 2.6 : 3.6) * s; q.strokeStyle = "#ffe27a"; q.stroke(); });
    frame(q, big ? "gold" : "wood", x0 - 3, y0 - 3, w + 6, h + 6, 0.85); for (i = 0; i < n; i++) { k = clamp((t - 0.5 - i * 0.3) / 0.25); row.children[i].style.transform = k >= 1 ? "" : "translateY(" + -26 * (1 - k) + "px) scale(" + (0.3 + 0.7 * k) + ")"; row.children[i].style.opacity = k; } s = P;
  }
  function cardItem(q, k, x, y, h) { var c = src(k), w = (h * c.width) / c.height; q.imageSmoothingQuality = "high"; q.drawImage(c, (x - w / 2) * s, (y - h) * s, w * s, h * s); }
  function picks() {
    lock(0); L.askAt = clk; L.dim = 0.97; /* 고르는 동안 판을 가린다 */ L.run = null; pz.classList.add("hidden"); set("pick"); gf.innerHTML = [0, 1].map(function (b) { for (var h = "", j = 0; j < (b ? 6 : 4); j++) h += "<i>" + CORE + "</i>"; return '<button type="button" class="' + (b ? "big" : "small") + '" aria-label="' + ctx.t(b ? "g_big" : "g_small") + '"><canvas></canvas><span class="v">' + h + "</span></button>"; }).join(""); gf.classList.remove("hidden", "is-off");
    var C = [].map.call(gf.children, function (b, i) { var c = b.firstChild, d = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); c.width = 150 * d; c.height = 122 * d; b.onclick = function () { pickOne(b, i); }; return c; }), D = function () { C.forEach(function (c, i) { card(c, i === 1, c.nextSibling); }); }; L.off = ctx.frame(D); D();
  }
  function pickOne(b, i) { if (busy || !S.ask || gf.classList.contains("is-off")) return; lock(1); gf.classList.add("is-off"); b.classList.add("on"); if (L.off) L.off(); L.off = null; Z = JSON.parse(JSON.stringify(S)); keep(R.choose(S, i === 1, ctx.rand)); at(260, 170, function (q) { L.dim = 0.97 * (1 - q); }, function () { gf.classList.add("hidden"); L.dim = 0; turn(function () { lock(0); }); }); }

  function prize(r, x, y, big) { if (!r || !r.length) return; pz.className = "pz is-" + big; pz.style.left = (Math.min(VW - 56, Math.max(56, x)) / VW) * 100 + "%"; pz.style.top = (Math.max(34, y) / VH) * 100 + "%"; pz.innerHTML = r.map(function (q) { return "<span>" + q.icon + "<b>" + (q.amount || 1).toLocaleString() + "</b></span>"; }).join(""); }

  // ── 정해진 것을 먼저 저장하고, 받을 보상을 알린 뒤에 보여 준다. 수량은 돌려받은 것만 쓴다
  function where(x, y) { return { x: st.offsetLeft + (x / VW) * SW, y: st.offsetTop + (y / VW) * SW }; }
  function keep(ev) { ctx.save(S); ev.forEach(function (e) { if (e.t === "find" && e.kind) e.r = ctx.give(e.name, e.kind, { at: where(px(1, e.at[0]), py(1, e.at[1])) }) || []; }); if (S.end === "lose") ctx.fail(); return ev; }

  // ── 버튼
  var LENS = (function () { var c = src("c3"), d = document.createElement("canvas"); d.width = c.width * 2; d.height = c.height * 2; var q = d.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, d.width, d.height); return d.toDataURL(); })();
  function set(m) {
    tm.classList.toggle("hidden", m === "start");
    mode = m; var play = m === "play", h = m === "start" ? "<span>" + ctx.t("start") + '</span><i><img src="' + ctx.url("key") + '" alt="">1</i>' : play ? '<img class="lz" src="' + LENS + '" alt=""><span>' + ctx.t("lens") + "</span><em>" + S.lens + "</em>" : m === "off" && end === "win" ? '<img src="' + ctx.url("ic_ok") + '" alt="' + ctx.t("clear") + '">' : "<span>" + ctx.t(m === "off" ? "ok" : m) + "</span>";
    btn.classList.toggle("is-gold", m === "take"); btn.disabled = m === "off" || m === "pick" || (play && (S.lens < 1 || !!S.hint)); if (btn.__h !== h) btn.innerHTML = btn.__h = h;
  }
  var sum = {}, off = null;
  function chip(w, ic) { var e = tray.querySelector('[data-w="' + w + '"]'); if (!e) { e = document.createElement("span"); e.dataset.w = w; e.className = "wait"; e.innerHTML = (w === "credit" ? ic : BAGIC) + "<b>0</b>"; tray.appendChild(e); sum[w] = 0; } return e; }
  function fly(list, x, y) {
    var k = 0; if (!tray.classList.contains("on") && !st.querySelector(".fly.is-got")) { tray.innerHTML = ""; sum = {}; }
    (list || []).forEach(function (q) {
      var w = q.type === "credit" ? "credit" : "bag", to = chip(w, q.icon), n = q.amount || 1, m = Math.min(3, n, Math.max(1, 12 - st.querySelectorAll(".fly").length));
      for (var j = 0; j < m; j++) (function (add) {
        var land = function () { to.className = ""; tray.classList.add("on"); sum[w] += add; to.lastChild.textContent = sum[w].toLocaleString(); to.animate([{ transform: "scale(1)" }, { transform: "scale(1.18, 0.88)" }, { transform: "scale(1)" }], { duration: 170 }); if (off) off(); off = ctx.after(900, function () { tray.classList.remove("on"); }); };
        var z = SW / VW, X = x * z - 14, Y = y * z - 14, tx = tray.offsetLeft + 5 + [].indexOf.call(tray.children, to) * 76, ty = tray.offsetTop + 5, dx = (k % 2 ? 1 : -1) * (12 + (k % 3) * 11), dy = -38 - (k % 3) * 9, e = document.createElement("div"), M = function (a, c, v) { return "translate(" + a + "px," + c + "px) scale(" + v + ")"; };
        e.className = "fly is-got"; e.innerHTML = q.icon; st.appendChild(e);
        e.animate([{ transform: M(X, Y, 0.3), easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" }, { transform: M(X + dx, Y + dy, 1.25), offset: 0.36, easing: "ease-in-out" }, { transform: M(X + dx, Y + dy + 5, 1.1), offset: 0.5, easing: "cubic-bezier(0.6, 0, 0.9, 0.5)" }, { transform: M(tx, ty, 0.75) }], { duration: 640, delay: k * 45, fill: "both" }).onfinish = function () { e.remove(); land(); }; k++;
      })(Math.floor((n * (j + 1)) / m) - Math.floor((n * j) / m));
    });
  }

  // ── 끝: 큰 상자가 내려앉아 열린다
  function finish() {
    lock(1); set("play"); btn.disabled = true; L.run = null; var t = 100, x = VW / 2, y = VH * (tr ? 0.78 : 0.66); // 다 찾음
    at(t, 360, function (q) { var v = q < 0.62 ? 1 - Math.pow(q / 0.62, 2) : Math.sin(((q - 0.62) / 0.38) * Math.PI) * 0.09; L.dim = 0.6 * q; L.big = { goal: 0, x: x, y: y - v * 320 }; }, function () { fx("boom", x, y - 20, 1.6); });
    at(t + 500, 680, function (q) { L.big = { goal: Math.min(14, 1 + Math.floor(q * 14)), x: x, y: y }; L.rx = x; L.ry = y - 60; L.rays = clamp(q * 1.6); }); at(t + 760, 1, null, function () { fx("boom", VW * 0.2, VH * 0.3, 1); fx("boom", VW * 0.8, VH * 0.26, 1); }); at(t + 760, 1, null, win); at(t + 1400, 1, null, function () { lock(0); });
  }
  function win() {
    end = "win"; if (reveal("core2", VW / 2, L.big.y - 62, tr ? VW * 0.74 : VW / 2, tr ? VH * 0.5 : VH * 0.31, VW)) { fx("pillar", L.big.x, L.big.y, 1.7); fx("boom", L.big.x, L.big.y - 70, 2); }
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
  function shown() { calm(); L.dim = 0.6; L.rays = 1; L.rx = VW / 2; L.big = { goal: 14, x: VW / 2, y: VH * (tr ? 0.78 : 0.66) }; L.ry = L.big.y - 60; } // 이미 끝난 판을 다시 열었을 때
  function take() { var a = st.getBoundingClientRect(), p = [].map.call(ov.querySelectorAll(".rew>span"), function (e) { var b = e.getBoundingClientRect(); return [((b.left - a.left + 16) / SW) * VW, ((b.top - a.top + b.height / 2) / SW) * VW]; }); ov.classList.add("hidden"); rew.forEach(function (r, i) { fly([r], p[i][0], p[i][1]); }); set("off"); ctx.done(); }
  function lose() { lock(1); ctx.fail(); end = "lose"; L.dim = 0.4; set("ok"); ctx.lost(ov, "why", btn); }

  // ── 시작
  function begin() { TL = []; calm(); L.logo = 0; L.dim = 0; set("play"); if (S.end === "lose") return lose(); if (S.end) return finish(); if (S.ask) return picks(); lock(0); }
  function start() { if (!ctx.start()) return; ctx.save(S); lock(1); set("play"); L.dim = 0; L.logo = 0; turn(function () { calm(); lock(0); }); }

  // ── 도움말
  function help(on) {
    hp.classList.toggle("hidden", !on); if (!on) return; var I = function (k) { var c = src(k), d = document.createElement("canvas"); d.width = d.height = 92; var q = d.getContext("2d"), z = Math.min(84 / c.width, 84 / c.height); q.imageSmoothingEnabled = false; q.drawImage(c, 46 - (c.width * z) / 2, 46 - (c.height * z) / 2, c.width * z, c.height * z); return '<img src="' + d.toDataURL() + '" alt="">'; }, row = function (k, i) { return "<div>" + i + "<span><b>" + ctx.t("n_" + k) + "</b>" + ctx.t("d_" + k) + "</span></div>"; };
    hp.innerHTML = "<header>" + ctx.t("help") + '<button type="button" aria-label="' + ctx.t("close") + '"></button></header><p>' + ctx.t("h_top", { n: R.LIMIT }) + "</p>" + "<div><img src='" + ctx.url("goal") + "' alt=''><span><b>" + ctx.t("n_clear") + "</b>" + ctx.t("d_clear") + "<br>" + ctx.t("d_clear_core") + "</span></div>" + row("find", "<s>" + CORE + "</s>") + row("small", I("fw")) + row("big", I("fg")) + row("lens", I("c3")) + "<h4>" + ctx.t("h_ev") + "</h4>" + row("star", I("c5")) + row("cloud", I("cl")) + row("night", I("c4")) + row("hide", I("paid1")) + "<p class='ft'>" + ctx.t("h_miss") + "</p>"; hp.scrollTop = 0; [].forEach.call(hp.querySelectorAll("p,div>span"), function (e) { var n = e.lastChild, i; if (!n || n.nodeType !== 3 || n.data.length < 9) return; i = document.createElement("span"); i.style.whiteSpace = "nowrap"; i.textContent = n.data.slice(-4); n.data = n.data.slice(0, -4); e.appendChild(i); }); /* 마지막 줄에 한 글자만 남지 않게 끝 네 글자는 붙여 둔다 */ hp.querySelector("button").onclick = function () { help(false); };
  }
  ctx.on(qb, "click", function () { help(hp.classList.contains("hidden")); });
  ctx.on(c2, "pointerdown", function (e) { if (e.button > 0) return; if (mode === "play") e.preventDefault(); press(e); });
  ctx.on(btn, "click", function () { if (mode === "play") lensOn(); else if (mode === "start") start(); else if (mode === "take") take(); else if (mode === "ok") ctx.next(); });

  var tm = document.createElement("div"); tm.className = "rot-chip hidden"; st.appendChild(tm);
  ctx.onSize(function (w, h) {
    // 위아래로 둘 · 나란히 둘 가운데 그림이 가장 커지는 것
    var wa = Math.min(w, (h - 58) * 0.8), hb = Math.min(h - 58, w / 2.9), ka = wa / 375, kb = (hb * 2.9) / 725, bw, bh; tr = kb > ka * 1.05; bw = Math.floor(tr ? hb * 2.9 : wa); bh = Math.floor(tr ? hb : wa / 0.8);
    VW = tr ? 725 : 375; VH = tr ? 250 : 469; SW = bw; PO = tr ? [[12, 11], [369, 11]] : [[15.5, 12], [15.5, 249]]; DOT = tr ? [VW / 2 - 36, 237] : [151.5, 234.5]; tm.style.left = ((DOT[0] + 110) / VW) * 100 + "%"; tm.style.top = tr ? "auto" : "50%"; tm.style.bottom = tr ? "0" : "auto"; tm.style.marginTop = tr ? 0 : "-11px"; st.style.width = bw + "px"; st.style.height = bh + "px"; act.style.width = Math.min(bw, 460) + "px"; box.classList.toggle("is-wide", tr);
    var d = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); s = (bw * d) / VW; pre = {}; PIX = null; [c1, c2].forEach(function (c) { c.width = Math.round(bw * d); c.height = Math.round(bh * d); }); L.dirty = 1; draw();
  });
  if (end) { if (end === "win") { shown(); title(""); } else { calm(); L.dim = 0.4; } if (end === "win") set("off"); else { set("ok"); ctx.lost(ov, "why", btn); } }
  else if (!ctx.started) { L.open = 0.001; L.logo = 1; set("start"); } else { if (!old) ctx.save(S); begin(); }
  ctx.limit(S, { ms: R.LIMIT * 60000, el: tm, up: over3, live: function () { return !busy && !end && !S.end && mode === "play" && hp.classList.contains("hidden"); } }); // 연출 · 고르는 창 · 도움말 · 멈춤에서는 흐르지 않는다
  ctx.frame(tick); ctx.after(900, function () { st.classList.remove("is-in"); btn.classList.remove("is-in"); }); draw();
  var forced = false; return { force: function (k) { if (end || forced) return; forced = true; TL = []; L.fx = []; L.big = L.run = null; L.rays = L.dim = 0; if (L.off) L.off(); [gf, pz].forEach(function (e) { e.classList.add("hidden"); }); calm(); L.logo = 0; if (k === "clear") { S.ask = false; S.end = "win"; finish(); } else lose(); } };
  }
});
})();
