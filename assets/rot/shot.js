// 튕겨 쏘기: 끌어서 겨누고 떼면 쏜다. 탄이 벽과 허수아비에 튕긴다. 12발 안에 모두 쓰러뜨리면 클리어
(function () {
// ── 규칙. 자리는 세운 화면 기준(가로 375 · 세로 469). 눕힌 화면은 그리기만 돌린다
var R = (function () {
  var X0 = 20, X1 = 355, Y0 = 60, GX = 187.5, GY = 430, B = 7, RD = 26, RK = 33, MAXA = 1.36, LEN = 950, STEP = 3, SPD = 720, FAN = 0.34, NEAR = 98; // 탄 반지름 · 맞는 거리(허수아비 · 바위) · 겨눌 수 있는 끝 · 한 발이 가는 길이 · 한 칸 · 1초에 가는 길이 · 세 갈래 벌어짐 · 폭탄통이 닿는 거리
  var ROCK = [null, [[]], [[[3, 2]]], [[[1, 1], [3, 2], [5, 1]], [[1, 2], [3, 1], [5, 2]]], [[[0, 2], [6, 2]], [[0, 1], [6, 1]]]];
  function mix(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pos(c, r) { return [44 + 47.8 * c, 104 + 49 * r]; }
  // 놓인 것: k = d 보통 · b 폭탄통 · r 수리 로봇 · o 바위 · g 보물, h = 남은 버팀, m = 처음 버팀
  // S = { day, n: 쏜 수, max: 쏠 수 있는 수, T: 놓인 것, sp: 다음 탄(0 보통 · 1 꿰뚫기 · 2 세 갈래), ask: 고르는 중, tg: 보물을 받음, a: 마지막으로 겨눈 쪽, end }
  function fresh(day, rnd, kept) {
    var K = ROCK[day], rock = K[Math.floor(rnd() * K.length)], L, T, i, z = 0;
    do {
      var C = [], U = rock.map(function (p) { return p; }), c, r; for (c = 0; c < 7; c++) for (r = 0; r < 5; r++) C.push([c, r]); C = mix(C, rnd); L = [];
      for (i = 0; i < C.length && L.length < 8; i++) if (!U.some(function (p) { return Math.abs(p[0] - C[i][0]) + Math.abs(p[1] - C[i][1]) < 2; })) { L.push(C[i]); U.push(C[i]); }
      T = L.map(function (p, i) { var q = pos(p[0], p[1]); return { k: "dddddbbr"[i], x: Math.round(q[0] + (rnd() - 0.5) * 10), y: Math.round(q[1] + (rnd() - 0.5) * 10), h: [2, 2, 1, 1, 1, 1, 1, 2][i] }; });
    } while (z++ < 80 && (L.length < 8 || [5, 6].some(function (b) { return !T.some(function (t, j) { return j !== b && near(T[b], t); }); }))); // 폭탄통 옆에는 늘 무언가 있다
    rock.forEach(function (p) { var q = pos(p[0], p[1]); T.push({ k: "o", x: Math.round(q[0]), y: Math.round(q[1]), h: 3 }); }); T.forEach(function (t) { t.m = t.h; });
    return { day: day, n: 0, max: kept ? 18 : 12, T: T, sp: 0, ask: false, tg: !!(kept && kept.tg), a: 0, end: "" };
  }
  function near(a, b) { var x = a.x - b.x, y = a.y - b.y; return x * x + y * y < NEAR * NEAR; }
  function left(S) { return S.max - S.n; }
  function foes(S) { return S.T.filter(function (t) { return t.h > 0 && t.k !== "o" && t.k !== "g"; }).length; }
  function lim(a) { return Math.max(-MAXA, Math.min(MAXA, a)); }
  // 탄 하나를 한 칸 옮긴다. 부딪힌 것의 번호(벽 -2 · 없음 -1 · 밖으로 나감 -3)
  function step(b, T, thru) {
    b.x += b.vx * STEP; b.y += b.vy * STEP; b.l += STEP; var c = -1, i, t, dx, dy, q, r, k;
    if (b.x < X0 + B && b.vx < 0) { b.x = X0 + B; b.vx = -b.vx; c = -2; } else if (b.x > X1 - B && b.vx > 0) { b.x = X1 - B; b.vx = -b.vx; c = -2; } if (b.y < Y0 + B && b.vy < 0) { b.y = Y0 + B; b.vy = -b.vy; c = -2; } if (b.y > GY + 26) return -3;
    for (i = 0; i < T.length; i++) { t = T[i]; if (t.h <= 0) { if (b.in === i) b.in = -1; continue; } dx = b.x - t.x; dy = b.y - t.y; r = t.k === "o" ? RK : RD; q = dx * dx + dy * dy; if (q >= r * r) { if (b.in === i) b.in = -1; continue; } if (b.in === i) continue; if (thru && t.k !== "o") { b.in = i; return i; } q = Math.sqrt(q) || 1; k = (b.vx * dx + b.vy * dy) / q; if (k >= 0) continue; b.vx -= (2 * k * dx) / q; b.vy -= (2 * k * dy) / q; return i; }
    return c;
  }
  function balls(a, sp) { return (sp === 2 ? [a - FAN, a, a + FAN] : [a]).map(function (a) { return { x: GX + Math.sin(a) * 30, y: GY - Math.cos(a) * 30, vx: Math.sin(a), vy: -Math.cos(a), l: 0, in: -1, P: null, on: true }; }); }
  // 겨눌 때 보이는 점선: 첫 튕김 + 조금 더
  function aim(S, a) { return balls(lim(a), S.sp).map(function (b) { var P = [[b.x, b.y]], n = 0, e = 1e9, c, hit = []; while (b.l < e && b.l < 1200) { c = step(b, S.T, S.sp === 1); if (c >= 0) hit.push(c); if (c === -3) break; if (c === -2 || (c >= 0 && (S.sp !== 1 || S.T[c].k === "o"))) { P.push([b.x, b.y]); if (n++) break; e = b.l + (S.sp === 2 ? 40 : 90); } } P.push([b.x, b.y]); return { P: P, hit: hit }; }); }
  // 쏘기: 일어난 일 목록. at = 떠난 뒤 간 길이. 길 = 꺾인 곳마다 [x, y, 간 길이]
  function fire(S, a, rnd) {
    if (S.ask || S.end || left(S) <= 0) return null; a = lim(a); var sp = S.sp, A = balls(a, sp), T = S.T, ev = [], l = 0, win = false, on = true;
    A.forEach(function (b) { b.P = [[b.x, b.y, 0]]; }); ev.push({ t: "fire", a: a, sp: sp, B: A.map(function (b) { return b.P; }) });
    function hurt(i, at, x, y, by) {
      var t = T[i]; if (t.h <= 0) return; t.h--; ev.push({ t: t.h ? "hit" : "down", i: i, at: at, x: x, y: y, by: by });
      if (t.h) return; if (t.k === "g") { S.tg = true; ev.push({ t: "gold", i: i, at: at, name: "t", kind: rnd() < 0.8 ? "core2" : "core6" }); return; }
      if (t.k === "b") { ev.push({ t: "boom", i: i, at: at }); T.forEach(function (u, j) { if (j !== i && u.h > 0 && near(t, u)) hurt(j, at + 70, u.x, u.y, "b"); }); }
    }
    while (on && !win && l < LEN) { l += STEP; on = false; A.forEach(function (b) { if (!b.on || win) return; var c = step(b, T, sp === 1); if (c === -3) { b.on = false; b.P.push([b.x, b.y, l]); return; } on = true; if (c === -1) return; if (c === -2 || sp !== 1 || T[c].k === "o") b.P.push([b.x, b.y, l]); if (c >= 0) { hurt(c, l, b.x, b.y, "s"); if (!foes(S)) win = true; } }); }
    A.forEach(function (b) { if (b.on) b.P.push([b.x, b.y, l, 1]); }); ev[0].len = l; S.n++; S.sp = 0; S.a = a; S.T = T = T.filter(function (t) { return t.k !== "g" || t.h > 0; });
    if (!foes(S)) { S.end = "win"; ev.push({ t: "end" }); return ev; }
    if (left(S) <= 0) { S.end = "lose"; ev.push({ t: "lose" }); return ev; }
    if (S.n % 3 === 0) { var f = fixes(S); if (f) { T[f[1]].h++; ev.push({ t: "fix", i: f[0], j: f[1] }); } else if (bot(S) >= 0) ev.push({ t: "idle", i: bot(S) }); }
    if (S.n >= 3 && !S.tg) { var g = T.filter(function (t) { return t.k === "g"; })[0], p = spot(S, g, rnd); if (p) { if (g) { ev.push({ t: "hop", x: g.x, y: g.y }); g.x = p[0]; g.y = p[1]; } else { T.push({ k: "g", x: p[0], y: p[1], h: 1, m: 1 }); ev.push({ t: "come" }); } } }
    if (S.n % 3 === 0) { S.ask = true; ev.push({ t: "ask" }); } return ev;
  }
  function bot(S) { for (var i = 0; i < S.T.length; i++) if (S.T[i].k === "r") return S.T[i].h > 0 ? i : -1; return -1; }
  function wait(S) { return 3 - (S.n % 3); } // 몇 발 뒤에 고치는지
  function fixes(S) { var b = bot(S), m = 1e9, j = -1; if (b < 0) return null; S.T.forEach(function (t, i) { if (i === b || t.k !== "d" || t.h <= 0 || t.h >= t.m) return; var d = Math.hypot(t.x - S.T[b].x, t.y - S.T[b].y); if (d < m) { m = d; j = i; } }); return j < 0 ? null : [b, j]; }
  function spot(S, g, rnd) { var L = [], c, r; for (c = 0; c < 7; c++) for (r = 0; r < 4; r++) { var p = pos(c, r); if (S.T.every(function (t) { return t === g || t.h <= 0 || Math.hypot(t.x - p[0], t.y - p[1]) > 56; }) && (!g || Math.hypot(g.x - p[0], g.y - p[1]) > 80)) L.push(p); } return L.length ? L[Math.floor(rnd() * L.length)].map(Math.round) : null; }
  function choose(S, sp) { if (!S.ask) return null; S.ask = false; S.sp = sp === 2 ? 2 : 1; return [{ t: "pick", sp: S.sp }]; }
  function memo(S) { return { tg: S.tg }; }
  return { X0: X0, X1: X1, Y0: Y0, GX: GX, GY: GY, RD: RD, NEAR: NEAR, MAXA: MAXA, LEN: LEN, SPD: SPD, fresh: fresh, left: left, foes: foes, lim: lim, aim: aim, fire: fire, bot: bot, wait: wait, fixes: fixes, choose: choose, memo: memo };
})();

RotFrame.define({
  id: "shot",
  rules: R,
  images: { it: "it.png", m: "../../maps/scene/m00_p.png", c: "../spot/c.png", fx_gather: "../path/fx_gather.png", fx_boom: "../path/fx_boom.png", fx_fade: "../path/fx_fade.png", fx_pillar: "../path/fx_pillar.png", fx_goal: "../path/fx_goal.png", goal: "../path/goal.png", gs_lock: "../../box/gs_lock.png", gs_ready: "../../box/gs_ready.png", gl_lock: "../../box/gl_lock.png", gl_ready: "../../box/gl_ready.png", chest: "../path/chest.png", key: "../path/key.png", btn_go: "../ui/btn_go.png", btn_go_on: "../ui/btn_go_on.png", btn_win: "../ui/btn_win.png", btn_win_on: "../ui/btn_win_on.png", btn_off: "../ui/btn_off.png", cell_on: "../ui/cell_on.png", slot: "../ui/slot.png", gauge_gold: "../ui/gauge_gold.png", ic_ok: "../ui/ic_ok.png", space: "../ui/space.png" },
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
.gf>button{width:152px;height:206px;justify-content:center;padding:0}.gf{padding-top:0;box-sizing:border-box}.gf canvas{height:176px}
.gf>button:hover,.gf>button:active{filter:brightness(1.2)}.gf>button:focus-visible{outline:3px solid #ffe08a}.gf.is-off>button{animation:none;opacity:0;transform:scale(.8)}.gf.is-off>button.on{opacity:1;transform:scale(1.08);filter:brightness(1.35)}
.pz{right:auto;width:0;transform:translateY(-50%)}.pz>span{flex:none;font-size:32px;padding:3px 10px 3px 6px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated;text-shadow:0 2px 0 #04060f}.pz svg{width:36px;height:36px}.pz.is-2>span{font-size:44px;text-shadow:0 3px 0 #04060f}.pz.is-2 svg{width:50px;height:50px}
.hp div>img{flex:none;width:46px;height:46px;image-rendering:pixelated}.hp s{flex:none;width:46px;height:46px;display:flex;align-items:center;justify-content:center}.hp s svg{width:36px;height:36px}.hp .ft{margin:10px 0 0;padding-top:10px;border-top:1px solid rgba(124,156,240,.25)}
@media (max-width:350px){.gf>button{width:132px;height:180px}.gf canvas{height:154px}}
.is-wide .gf>button{width:150px;height:calc(100% - 10px);max-height:190px}.is-wide .gf canvas{height:90%}
.rk{flex:1;min-width:0;height:52px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:4px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated}.rk>i{width:18px;height:18px;border-radius:50%;background:#1b2350;box-shadow:0 0 0 2px #04060f}.rk>i.on{background:radial-gradient(circle at 35% 32%,#fff 0 18%,#78dcff 22% 60%,#2f7fc4 64%)}.rk>i.s1{background:radial-gradient(circle at 35% 32%,#fff 0 18%,#ff92e6 22% 60%,#a8329a 64%)}.rk>i.s2{background:radial-gradient(circle at 35% 32%,#fff 0 18%,#ffbe5a 22% 60%,#b4681a 64%)}.rk>i.s1,.rk>i.s2{box-shadow:0 0 0 2px #04060f,0 0 0 4px #fff3c4}
.rk.is-two{display:grid;grid-template-columns:repeat(9,17px);gap:5px 8px;align-content:center}.rk.is-two>i{width:16px;height:16px}
.cv+.cv{touch-action:none;cursor:crosshair}.gf>button{overflow:hidden}
@media (max-width:350px){.rk{gap:3px}.rk>i{width:14px;height:14px}.rk.is-two{grid-template-columns:repeat(9,14px);gap:5px 8px}.rk.is-two>i{width:14px;height:14px}}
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
    d_clear_core: { ko: "펫 코어 2개도 함께 받아요.", en: "You also get Pet Cores ×2.", "zh-Hans": "另外还会获得宠物核心2个。", "zh-Hant": "另外還會獲得寵物核心2個。", ja: "さらにペットコア2個ももらえます。" },
    shots: { ko: "{n}발", en: "{n} shots", "zh-Hans": "{n}发", "zh-Hant": "{n}發", ja: "{n}発" },
    h_top: { ko: "12발 안에 허수아비 · 폭탄통 · 수리 로봇을 모두 쓰러뜨리면 클리어. 탄은 벽과 허수아비에 튕겨요.", en: "Knock down every dummy, bomb barrel and repair robot within 12 shots to clear. Shots bounce off walls and dummies.", "zh-Hans": "12发以内击倒所有木桩 · 炸药桶 · 修理机器人即可通关。子弹碰到墙壁和木桩会反弹。", "zh-Hant": "12發以內擊倒所有木樁 · 炸藥桶 · 修理機器人即可通關。子彈碰到牆壁和木樁會反彈。", ja: "12発以内に木人・爆弾だる・修理ロボをすべて倒すとクリア。弾は壁や木人に当たるとはね返ります。" },
    h_aim: { ko: "화면을 끌어 방향을 정하고 손을 떼면 쏴요. 쏘는 방향의 반대쪽으로 끌고 손을 떼면 쏘지 않아요.", en: "Drag to aim, then let go to shoot. To cancel, drag the opposite way and let go.", "zh-Hans": "拖动屏幕瞄准，松手即发射。往射击的反方向拖动后松手，就不会发射。", "zh-Hant": "拖曳畫面瞄準，放開即發射。往射擊的反方向拖曳後放開，就不會發射。", ja: "画面をドラッグしてねらい、指を離すと撃ちます。撃つ方向と逆にドラッグして離すと、撃ちません。" },
    n_king: { ko: "보물 허수아비", en: "Treasure Dummy", "zh-Hans": "宝物木桩", "zh-Hant": "寶物木樁", ja: "宝の木人" }, d_king: { ko: "3발을 쏘면 나타나고, 쏠 때마다 자리를 옮겨요. 맞히면 펫 코어 2개(80%) · 6개(20%). 맞히지 않아도 클리어할 수 있어요.", en: "Appears after 3 shots and moves after every shot. Hit it to get 2 (80%) or 6 (20%) Pet Cores. You can clear without hitting it.", "zh-Hans": "发射3发后出现，每次射击后都会换位置。击中可获得宠物核心2个(80%) · 6个(20%)。不击中也能通关。", "zh-Hant": "發射3發後出現，每次射擊後都會換位置。擊中可獲得寵物核心2個(80%) · 6個(20%)。不擊中也能通關。", ja: "3発撃つと現れ、撃つたびに場所を変えます。当てるとペットコア2個(80%)・6個(20%)。当てなくてもクリアできます。" },
    n_bar: { ko: "폭탄통", en: "Bomb Barrel", "zh-Hans": "炸药桶", "zh-Hant": "炸藥桶", ja: "爆弾だる" }, d_bar: { ko: "맞히면 터져요. 가까이 있는 것도 모두 1번씩 맞아요.", en: "Explodes when hit. Everything nearby also takes 1 hit.", "zh-Hans": "击中后会爆炸，附近的目标也都会受到1次攻击。", "zh-Hant": "擊中後會爆炸，附近的目標也都會受到1次攻擊。", ja: "当てると爆発します。近くのものもすべて1回ずつ攻撃を受けます。" },
    n_bot: { ko: "수리 로봇", en: "Repair Robot", "zh-Hans": "修理机器人", "zh-Hant": "修理機器人", ja: "修理ロボ" }, d_bot: { ko: "3발을 쏠 때마다 맞은 허수아비 하나를 1칸 고쳐요. 먼저 쓰러뜨리면 고치지 못해요.", en: "After every 3 shots, it repairs 1 damaged dummy by 1 bar. Knock it down first to stop it.", "zh-Hans": "每发射3发，会为1个受损的木桩修复1格。先击倒它就无法修复。", "zh-Hant": "每發射3發，會為1個受損的木樁修復1格。先擊倒它就無法修復。", ja: "3発撃つごとに、当てた木人1体を1マス直します。先に倒すと直せなくなります。" },
    n_rock: { ko: "바위", en: "Rock", "zh-Hans": "岩石", "zh-Hant": "岩石", ja: "岩" }, d_rock: { ko: "탄을 튕겨 내요. 3번 맞으면 깨져요.", en: "Shots bounce off it. Breaks after 3 hits.", "zh-Hans": "会弹开子弹。被击中3次后碎裂。", "zh-Hant": "會彈開子彈。被擊中3次後碎裂。", ja: "弾をはね返します。3回当たるとこわれます。" },
    h_sp: { ko: "3발마다 특별한 탄 1발 고르기", en: "Pick 1 Special Shot Every 3 Shots", "zh-Hans": "每3发选择1发特殊子弹", "zh-Hant": "每3發選擇1發特殊子彈", ja: "3発ごとに特別な弾を1発選ぶ" },
    n_thru: { ko: "꿰뚫기", en: "Pierce", "zh-Hans": "穿透", "zh-Hant": "穿透", ja: "貫通" }, d_thru: { ko: "허수아비를 지나가며 모두 맞혀요. 바위에는 튕겨요.", en: "Passes through dummies and hits them all. Bounces off rocks.", "zh-Hans": "穿过木桩并全部击中。碰到岩石会反弹。", "zh-Hant": "穿過木樁並全部擊中。碰到岩石會反彈。", ja: "木人を通り抜けて全部に当たります。岩にははね返ります。" },
    n_three: { ko: "세 갈래", en: "Three-Way", "zh-Hans": "三向弹", "zh-Hant": "三向彈", ja: "3方向" }, d_three: { ko: "한 번에 세 방향으로 쏴요.", en: "Shoots in three directions at once.", "zh-Hans": "一次向三个方向发射。", "zh-Hant": "一次向三個方向發射。", ja: "一度に3つの方向へ撃ちます。" },
    h_again: { ko: "탄을 다 쓰면 실패. 같은 배치에서 18발로 1번 더 할 수 있어요.", en: "If you use up all your shots, you fail. You can try the same layout 1 more time with 18 shots.", "zh-Hans": "子弹用完则失败。可在相同布局下用18发再挑战1次。", "zh-Hant": "子彈用完則失敗。可在相同配置下用18發再挑戰1次。", ja: "弾を使い切ると失敗。同じ配置で18発であと1回挑戦できます。" }
  },
  create(ctx) {
  var still = ctx.reduced, day = ctx.day, clk = 0, rate = 1, TL = [];
  var BAGIC = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 12.5 V8 Q18.5 3.5 24 3.5 Q29.5 3.5 29.5 8 V12.5" fill="none" stroke="#bbf7d0" stroke-width="2.8" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V41 Q39 45 35 45 H13 Q9 45 9 41 Z" fill="#15803d" stroke="#bbf7d0" stroke-width="2.4" stroke-linejoin="round"/><rect x="13.5" y="30.5" width="21" height="11" rx="2.6" fill="#166534" stroke="#bbf7d0" stroke-width="2.1"/><path d="M17 34.5 H31" stroke="#bbf7d0" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V24 Q24 31 9 24 Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="2.2" stroke-linejoin="round"/><rect x="22" y="23" width="4" height="7" fill="#713f12"/><rect x="19.6" y="25" width="8.8" height="7.2" rx="1.3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/><rect x="22.5" y="27.3" width="3" height="2.6" fill="#78350f"/></svg>', CORE = '<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M24 4 L41 14 V34 L24 44 L7 34 V14 Z" fill="#312e81" stroke="#c7d2fe" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 12 L34 18 V30 L24 36 L14 30 V18 Z" fill="#6366f1" stroke="#e0e7ff" stroke-width="1.6"/><circle cx="24" cy="24" r="4.5" fill="#fef3c7"/></svg>';
  var old = ctx.state && ctx.state.r === 1 ? ctx.state : null, S = old || Object.assign(R.fresh(day, ctx.board("field"), ctx.kept), { r: 1, max: ctx.tries ? 18 : 12 }), Z = null;
  var end = ctx.ended === "clear" ? "win" : ctx.ended ? "lose" : "";
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, out = function (q) { return 1 - Math.pow(1 - q, 3); }, io = function (q) { return q * q * (3 - 2 * q); }, back = function (q) { q -= 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };

  // ── 화면 틀
  var box = document.createElement("div"), u = function (n) { return "url(" + ctx.url(n) + ")"; };
  box.className = "w"; box.style.cssText = "--go:" + u("btn_go") + ";--go-on:" + u("btn_go_on") + ";--win:" + u("btn_win") + ";--win-on:" + u("btn_win_on") + ";--off:" + u("btn_off") + ";--cell:" + u("cell_on") + ";--slot:" + u("slot") + ";--gold:" + u("gauge_gold") + ";--space:" + u("space");
  box.innerHTML = '<div class="st is-in"><canvas class="cv"></canvas><canvas class="cv"></canvas><div class="gf hidden"></div><div class="pz hidden"></div><div class="ov hidden"></div><div class="tray" aria-hidden="true"></div><div class="hp hidden"></div></div><div class="act"><button type="button" class="b is-in"></button><div class="rk hidden" role="img"></div><button type="button" class="b q" aria-label="' + ctx.t("help") + '">?</button></div>';
  ctx.root.append(box);
  var st = box.firstChild, act = box.lastChild, btn = act.children[0], rk = act.children[1], qb = act.lastChild, c1 = st.children[0], c2 = st.children[1], gf = st.children[2], pz = st.children[3], ov = st.children[4], tray = st.children[5], hp = st.children[6], g1 = c1.getContext("2d"), g = c2.getContext("2d");
  var tr = false, VW = 375, VH = 469, SW = 375, s = 1, K = 1, mode = "", pre = {}, busy = 0, rew = [], L = { dim: 0, rays: 0, fx: [], bits: [], big: null, logo: 0, dirty: 1, a: 0, aim: null, run: null, ring: null, kick: 0, mend: null, bye: [] };

  function at(ms, d, f, done) { TL.push({ t0: clk + ms, d: still ? 1 : Math.max(1, d), f: f, end: done }); }
  function tick(dt) { clk += dt * rate; TL.slice().forEach(function (a) { if (clk < a.t0) return; var q = still ? 1 : clamp((clk - a.t0) / a.d); if (a.f) a.f(q); if (q >= 1) { TL.splice(TL.indexOf(a), 1); if (a.end) a.end(); } }); if (!TL.length) rate = 1; draw(); }
  // 놀이터 자리 → 화면 자리. 눕힌 화면에서는 대포가 왼쪽으로 가게 돌려 그린다(그림은 그대로 선다)
  function pt(x, y) { return tr ? [VW / 2 + (243 - y) * K, VH / 2 + (x - R.GX) * K] : [VW / 2 + (x - R.GX), y]; }

  // ── 그림: 도트가 고르게 보이도록 4배로 키운 뒤 쓰는 크기로 줄여 한 번만 만들어 둔다
  var SRC = { bot: [0, 0, 53, 49], bar: [55, 0, 24, 55], can: [81, 0, 47, 49], rock: [130, 0, 48, 43], crack: [180, 0, 48, 43], king: [230, 0, 44, 55], d0: [276, 0, 83, 118], d1: [361, 0, 83, 117] }, H = { d: 60, D: 64, b: 50, r: 54, g: 66, o: 56 };
  function fit(c0, w, h) { var a = document.createElement("canvas"), c = document.createElement("canvas"), q; a.width = c0.width * 4; a.height = c0.height * 4; q = a.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(c0, 0, 0, a.width, a.height); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s)); q = c.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(a, 0, 0, c.width, c.height); return c; }
  function cut(k) { var a = SRC[k], c = document.createElement("canvas"); c.width = a[2]; c.height = a[3]; c.getContext("2d").drawImage(ctx.img("it"), a[0], 0, a[2], a[3], 0, 0, a[2], a[3]); return c; }
  function item(k, h) { var key = k + "," + h; if (pre[key]) return pre[key]; if (k === "star") { var c = document.createElement("canvas"); c.width = 42; c.height = 40; c.getContext("2d").drawImage(ctx.img("c"), 179, 196, 42, 40, 0, 0, 42, 40); return (pre[key] = fit(c, h * 1.05, h)); } var a = SRC[k]; return (pre[key] = fit(cut(k), (a[2] * h) / a[3], h)); }
  function look(t) { return t.k === "d" ? (t.m > 1 ? "d1" : "d0") : t.k === "o" ? (t.h < 3 ? "crack" : "rock") : { b: "bar", r: "bot", g: "king" }[t.k]; }
  function tall(t) { return (t.k === "d" && t.m > 1 ? H.D : H[t.k]) * K; }

  // ── 그리기
  var FX = { gather: [79, 74, 10, 40, 37, 30], boom: [83, 81, 8, 41, 39, 50], fade: [77, 59, 12, 38, 42, 46], pillar: [73, 154, 14, 34, 144, 48], goal: [104, 104, 15, 52, 104, 45] };
  function fx(n, x, y, k) { if (still) return; if (L.fx.length > 6) L.fx.shift(); L.fx.push({ n: n, x: x, y: y, k: k || 1, t0: clk }); }
  function spr(n, i, x, y, k) { var a = FX[n], q = s * k * 1.35; g.imageSmoothingEnabled = false; g.drawImage(ctx.img("fx_" + n), i * a[0], 0, a[0], a[1], Math.round(x * s - a[3] * q), Math.round(y * s - a[4] * q), Math.round(a[0] * q), Math.round(a[1] * q)); g.imageSmoothingEnabled = true; }
  function pic(c, x, y, k, rot, al) { // 가운데 자리에
    if (al != null) g.globalAlpha = al; if (rot || (k && k !== 1)) { g.save(); g.translate(x * s, y * s); if (rot) g.rotate(rot); if (k && k !== 1) g.scale(k, k); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else g.drawImage(c, Math.round(x * s - c.width / 2), Math.round(y * s - c.height / 2)); if (al != null) g.globalAlpha = 1;
  }
  function glow(x, y, r, col, a) { var G = g.createRadialGradient(x * s, y * s, 2 * s, x * s, y * s, r * s); G.addColorStop(0, "rgba(" + col + "," + a + ")"); G.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = G; g.fillRect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s); }
  function rays(x, y, a, col) { g.save(); g.translate(x * s, y * s); g.rotate(still ? 0 : clk / 4200); for (var j = 0; j < 12; j++) { var t = (j * Math.PI) / 6, w = j % 2 ? 0.09 : 0.16, r = (j % 2 ? 190 : 250) * s, G = g.createRadialGradient(0, 0, 10 * s, 0, 0, r); G.addColorStop(0, "rgba(" + (col || "255,226,140") + "," + 0.62 * a + ")"); G.addColorStop(1, "rgba(" + (col || "255,190,80") + ",0)"); g.fillStyle = G; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t - w) * r, Math.sin(t - w) * r); g.lineTo(Math.cos(t + w) * r, Math.sin(t + w) * r); g.fill(); } g.restore(); }
  var MAPS = {}; function map() { var n = "m" + ["", "00", "17", "30", "29"][day] + (tr ? "_l" : "_p"), i = MAPS[n]; if (!i) { i = MAPS[n] = new Image(); i.onload = function () { i.ok = 1; L.dirty = 1; draw(); }; i.src = ctx.url("m").replace(/m00_p\.png/, n + ".png"); } return i.ok ? i : day === 1 && !tr ? ctx.img("m") : null; }
  function back1() { // 배경 + 튕기는 벽 세 면
    L.dirty = 0; var im = map(), W = c1.width, h = c1.height, X = function (x, y, w, z, c) { g1.fillStyle = c; g1.fillRect(Math.round(x * s), Math.round(y * s), Math.round(w * s), Math.round(z * s)); }; g1.fillStyle = "#0d0b26"; g1.fillRect(0, 0, W, h);
    if (im) { var k = Math.max(W / im.width, h / im.height); g1.imageSmoothingEnabled = false; g1.drawImage(im, (W - im.width * k) / 2, (h - im.height * k) * (tr ? 0.6 : 0.65), im.width * k, im.height * k); } g1.fillStyle = day === 3 ? "rgba(12,10,40,.38)" : "rgba(12,10,40,.3)"; g1.fillRect(0, 0, W, h);
    var a = pt(R.X0, R.Y0), b = pt(R.X1, R.GY - 2), x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]), bar = function (x, y, w, z, lx, ly, lw, lz) { X(x, y, w, z, "#080a1e"); X(x + 2, y + 2, w - 4, z - 4, "#465cbe"); X(lx, ly, lw, lz, "#96e2ff"); }, i, n;
    X(x0, y0, x1 - x0, y1 - y0, "rgba(140,170,255,.07)");
    if (tr) { bar(x0, y0 - 9, x1 - x0 + 9, 9, x0, y0 - 4, x1 - x0, 1.5); bar(x0, y1, x1 - x0 + 9, 9, x0, y1 + 2, x1 - x0, 1.5); bar(x1, y0 - 9, 9, y1 - y0 + 18, x1 + 2, y0, 1.5, y1 - y0); } else { bar(x0 - 9, y0 - 9, 9, y1 - y0 + 9, x0 - 4, y0, 1.5, y1 - y0); bar(x1, y0 - 9, 9, y1 - y0 + 9, x1 + 2, y0, 1.5, y1 - y0); bar(x0 - 9, y0 - 9, x1 - x0 + 18, 9, x0, y0 - 4, x1 - x0, 1.5); }
    for (n = tr ? 4 : 5, i = 0; i < n; i++) [0, 1].forEach(function (j) { var x = tr ? x0 + ((i + 0.5) * (x1 - x0)) / n : j ? x1 + 4.5 : x0 - 4.5, y = tr ? (j ? y1 + 4.5 : y0 - 4.5) : y0 + ((i + 0.6) * (y1 - y0)) / n; X(x - 6, y - 6, 12, 12, "#080a1e"); X(x - 4, y - 4, 8, 8, "#ffce5c"); X(x - 4, y - 4, 8, 2, "#fff0b0"); });
  }
  function bars(x, y, n, m, c) { var w = 13, X = x - (m * w) / 2, i; for (i = 0; i < m; i++) { g.fillStyle = "#060814"; g.fillRect((X + i * w) * s, y * s, (w - 1) * s, 8 * s); g.fillStyle = i < n ? c || "#6ee79a" : "#3e4468"; g.fillRect((X + i * w + 2) * s, (y + 2) * s, (w - 5) * s, 4 * s); } }
  function thing(t, i, tgt) { // 놓인 것 하나
    if (t.h <= 0 || t.no) return; var p = pt(t.x, t.y), h = tall(t), q = t.sh ? clamp((clk - t.sh) / 260) : 1, dx = q < 1 && !still ? 5 * Math.sin(q * 20) * (1 - q) : 0, dy = 0, r = 0;
    if (t.k === "g" && !still) dy = -3 * Math.abs(Math.sin(clk / 170)); if (t.k === "r" && !still) r = 0.05 * Math.sin(clk / 320); if (t.in) { var v = still ? 1 : clamp((clk - t.in) / 260); dy -= 60 * (1 - v) * (1 - v); g.globalAlpha = clamp(v * 3); }
    g.fillStyle = "rgba(4,4,16,.5)"; g.beginPath(); g.ellipse(p[0] * s, (p[1] + h / 2 - 1) * s, 23 * K * s, 6 * K * s, 0, 0, 7); g.fill();
    if (t.k === "g") glow(p[0], p[1], 56 * K, "255,220,110", 0.85); if (tgt) glow(p[0], p[1], 48 * K, "255,244,190", 0.75);
    pic(item(look(t), Math.round(h)), p[0] + dx, p[1] + dy, 1, r); if (q < 0.45 && !still) { g.globalCompositeOperation = "lighter"; pic(item(look(t), Math.round(h)), p[0] + dx, p[1] + dy, 1, r, 0.7); g.globalCompositeOperation = "source-over"; } g.globalAlpha = 1;
    if (t.k === "d" || t.k === "r") bars(p[0], p[1] + h / 2 + 3, t.h, t.m, L.mend && L.mend.j === i ? "#d6ffe4" : "");
  }
  function dots(P, c, z, gap, sh) { var r = sh || 0, i, a, b, l, x, y; for (i = 0; i + 1 < P.length; i++) { a = P[i]; b = P[i + 1]; l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (r < l) { x = (a[0] + ((b[0] - a[0]) * r) / l) * s; y = (a[1] + ((b[1] - a[1]) * r) / l) * s; g.fillStyle = "rgba(8,10,30,.86)"; g.fillRect(x - (z + 1.5) * s, y - (z + 1.5) * s, (z * 2 + 3) * s, (z * 2 + 3) * s); g.fillStyle = c; g.fillRect(x - z * s, y - z * s, z * 2 * s, z * 2 * s); r += gap; } r -= l; } }
  var HUE = ["120,220,255", "255,146,230", "255,190,90"];
  function ball(x, y, c, z) { glow(x, y, 28 * z, c, 0.9); [[9, "#080a1e"], [7, "rgb(" + c + ")"]].forEach(function (a) { g.fillStyle = a[1]; g.beginPath(); g.arc(x * s, y * s, a[0] * z * s, 0, 7); g.fill(); }); g.fillStyle = "#fff"; g.beginPath(); g.arc((x - 2 * z) * s, (y - 2.5 * z) * s, 2.8 * z * s, 0, 7); g.fill(); }
  function trail(P, l, c, w) { // 지나온 길의 끝 150만큼
    var i, a, b, A = Math.max(0, l - 150), n = 0; g.lineCap = "round"; for (i = 0; i + 1 < P.length; i++) { a = P[i]; b = P[i + 1]; if (b[2] <= A || a[2] >= l) continue; var u0 = Math.max(0, (A - a[2]) / (b[2] - a[2])), u1 = Math.min(1, (l - a[2]) / (b[2] - a[2])), p = pt(a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0), q = pt(a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1), G = g.createLinearGradient(p[0] * s, p[1] * s, q[0] * s, q[1] * s), k0 = (a[2] + (b[2] - a[2]) * u0 - A) / 150, k1 = (a[2] + (b[2] - a[2]) * u1 - A) / 150; [[w, c, 0.75], [w * 0.36, "255,255,255", 0.95]].forEach(function (z) { G = g.createLinearGradient(p[0] * s, p[1] * s, q[0] * s, q[1] * s); G.addColorStop(0, "rgba(" + z[1] + "," + (z[2] * k0).toFixed(3) + ")"); G.addColorStop(1, "rgba(" + z[1] + "," + (z[2] * k1).toFixed(3) + ")"); g.strokeStyle = G; g.lineWidth = z[0] * s; g.beginPath(); g.moveTo(p[0] * s, p[1] * s); g.lineTo(q[0] * s, q[1] * s); g.stroke(); }); n++; }
  }
  function spotAt(P, l) { for (var i = 0; i + 1 < P.length; i++) if (P[i + 1][2] >= l) { var q = (l - P[i][2]) / (P[i + 1][2] - P[i][2] || 1); return pt(P[i][0] + (P[i + 1][0] - P[i][0]) * q, P[i][1] + (P[i + 1][1] - P[i][1]) * q); } var e = P[P.length - 1]; return pt(e[0], e[1]); }
  function gun() { // 45도로 누운 그림을 겨눈 쪽으로 세운다. 다음 탄이 특별하면 빛이 그 색
    var a = L.a + (tr ? Math.PI / 2 : 0), p = pt(R.GX, R.GY), k = L.kick, c = item("can", Math.round(66 * (tr ? 0.86 : 1))); glow(p[0], p[1], 62, HUE[Z.sp], Z.sp ? 0.75 + (still ? 0 : 0.2 * Math.sin(clk / 200)) : 0.5); pic(c, p[0] - Math.sin(a) * 9 * k, p[1] + Math.cos(a) * 9 * k, 1, a - 0.733);
    if (Z.sp && !L.run) { var b = [p[0] + Math.sin(a) * 38, p[1] - Math.cos(a) * 38]; (Z.sp === 2 ? [-1, 0, 1] : [0]).forEach(function (i) { ball(b[0] + Math.cos(a) * 13 * i, b[1] + Math.sin(a) * 13 * i, HUE[Z.sp], Z.sp === 2 ? 0.72 : 1); }); }
  }
  function bot() { // 수리 로봇: 머리 위 칸이 차면 고친다. 1발 남으면 누구를 고칠지 점선
    var i = R.bot(Z), t = Z.T[i], p, n, j, f; if (i < 0 || L.logo) return; p = pt(t.x, t.y); n = 3 - R.wait(Z); f = R.fixes(Z); var y = p[1] - tall(t) / 2 - 13, x = p[0] - 21, near = n === 2 && f;
    if (near && !L.run) { var q = pt(Z.T[f[1]].x, Z.T[f[1]].y); dots([p, q], "#7cf0a8", 1.8, 11, still ? 0 : (clk / 60) % 11); glow(q[0], q[1], 38 * K, "124,240,168", 0.5); }
    for (j = 0; j < 3; j++) { var on = j < n; g.fillStyle = "#060814"; g.fillRect((x + j * 14) * s, y * s, 13 * s, 10 * s); g.fillStyle = on ? "#ffd35c" : "#3e4468"; if (near && j === 2 && !still) g.fillStyle = Math.sin(clk / 200) > 0 ? "#7cf0a8" : "#3e4468"; g.fillRect((x + j * 14 + 2) * s, (y + 2) * s, 9 * s, 6 * s); }
  }
  function draw() {
    if (!c1.width || !Z) return; if (L.dirty) back1(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c2.width, c2.height); g.imageSmoothingEnabled = true; g.globalAlpha = 1; var C = pt(R.GX, 190), sh = still ? 0 : Math.sin(clk / 420);
    if (L.logo) { glow(C[0], C[1], 130, "120,150,255", 0.5); pic(item("king", tr ? 104 : 116), C[0], C[1] + 3 * sh); [[-92, -62, 0], [96, 56, 2]].forEach(function (a, i) { var y = C[1] + a[1] * (tr ? 0.7 : 1) + 5 * (i ? sh : -sh); ball(C[0] + a[0], y, HUE[a[2]], 1.2); }); pic(item("star", 20), C[0] - 72, C[1] + 54); pic(item("star", 24), C[0] + 82, C[1] - 58); pic(item("star", 15), C[0] + 44, C[1] + 86); gun(); }
    else {
      var A = L.aim && L.aim.on && !L.run ? R.aim(S, L.a) : null, hit = {}; if (A) A.forEach(function (b) { b.hit.forEach(function (i) { hit[i] = 1; }); });
      L.bye.forEach(function (b) { var q = clamp((clk - b.t0) / 420), p = pt(b.x, b.y); pic(item(b.i, Math.round(b.h)), p[0] + b.d * 16 * q, p[1] + 14 * q * q - 14 * Math.sin(q * Math.PI), 1, b.d * 1.5 * q, 1 - q * q); }); L.bye = L.bye.filter(function (b) { return !still && clk - b.t0 < 420; });
      Z.T.map(function (t, i) { return [t, i]; }).sort(function (a, b) { return pt(a[0].x, a[0].y)[1] - pt(b[0].x, b[0].y)[1]; }).forEach(function (a) { thing(a[0], a[1], hit[a[1]]); });
      if (A) { A.forEach(function (b) { dots(b.P.map(function (p) { return pt(p[0], p[1]); }), "#fff0aa", 2.4, 13, still ? 0 : (clk / 45) % 13); }); Object.keys(hit).forEach(function (i) { var t = Z.T[i]; if (t.k === "b") ringAt(pt(t.x, t.y), R.NEAR * K, 0.8); }); }
      gun(); bot(); if (L.ring) ringAt(L.ring.p, R.NEAR * K * (0.4 + 0.6 * out(L.ring.q)), 1 - L.ring.q);
      if (L.run) { var F = L.run, l = Math.min(F.len, ((clk - F.t0) / 1000) * R.SPD); F.B.forEach(function (P) { var e = P[P.length - 1], n = Math.min(l, e[2]); if (l > e[2] + 40 && !e[3]) return; trail(P, n, HUE[F.sp], F.sp === 1 ? 14 : 9); var p = spotAt(P, n); if (n < e[2] || e[3]) ball(p[0], p[1], HUE[F.sp], (F.sp === 2 ? 0.85 : 1) * (tr ? 0.85 : 1)); }); }
      if (L.mend) { var m = L.mend, a = pt(m.a.x, m.a.y), b = pt(m.b.x, m.b.y); glow(b[0], b[1], 54 * K, "110,231,154", 0.9 * Math.sin(m.q * Math.PI)); for (var i = 0; i < 6; i++) { var k = clamp(m.q * 1.5 - i * 0.08); if (k > 0 && k < 1) pic(item("star", 11 + (i % 3) * 3), a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - 18 * Math.sin(k * 3.14)); } }
    }
    L.bits.forEach(function (b) { var t = (clk - b.t0) / 1000; g.globalAlpha = clamp(1.6 - t * 3.2); g.fillStyle = b.c; var z = b.z * s; g.fillRect((b.x + b.vx * t) * s - z / 2, (b.y + b.vy * t + 260 * t * t) * s - z / 2, z, z); }); g.globalAlpha = 1; L.bits = L.bits.filter(function (b) { return clk - b.t0 < 480; });
    if (L.dim) { g.fillStyle = "rgba(6,4,18," + L.dim.toFixed(3) + ")"; g.fillRect(0, 0, c2.width, c2.height); } if (L.rays) rays(L.rx, L.ry, L.rays, "");
    if (L.big) spr("goal", L.big.goal, L.big.x, L.big.y, 1.15);
    L.fx = L.fx.filter(function (f) { var q = Math.floor((clk - f.t0) / FX[f.n][5]); if (q >= FX[f.n][2]) return false; if (q >= 0) spr(f.n, q, f.x, f.y, f.k); return true; });
  }
  function ringAt(p, r, a) { g.globalAlpha = a; g.lineWidth = 5 * s; g.strokeStyle = "rgba(8,10,30,.7)"; g.beginPath(); g.arc(p[0] * s, p[1] * s, r * s, 0, 7); g.stroke(); g.lineWidth = 2.5 * s; g.strokeStyle = "#ffd678"; g.stroke(); g.globalAlpha = 1; }
  var COL = ["#fff6d6", "#ffd35c", "#e8a94a", "#fffdf2", "#c97b2a"];
  function burst(x, y, n, cols) { if (still) return; for (var i = 0; i < n; i++) { var a = (i / n) * 6.28 + x; L.bits.push({ x: x, y: y, vx: Math.cos(a) * (70 + (i % 3) * 38), vy: Math.sin(a) * 80 - 90, c: (cols || COL)[i % (cols || COL).length], z: 4 + (i % 3) * 2, t0: clk }); } while (L.bits.length > 12) L.bits.shift(); }
  function lock(on) { busy = on; if (!on) rate = 1; c2.classList.toggle("is-busy", !!on); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function calm() { Z = clone(S); L.run = L.ring = L.mend = L.aim = null; L.bye = []; L.kick = 0; L.a = S.a; }

  // ── 겨누기: 어디를 끌어도 겨눠진다. 손가락은 끈 만큼 돌고(대상을 가리지 않게 멀리서 끌 수 있음), 마우스는 가리키는 쪽. 12칸 넘게 끌어야 쏠 수 있고 반대쪽으로 끌면 취소
  function xy(e) { var b = c2.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * VW, ((e.clientY - b.top) / b.height) * VH]; }
  function down(e) {
    if (L.aim || (e.button || 0) > 0 || end || !ctx.started || S.end || S.ask || mode !== "play" || !hp.classList.contains("hidden")) return; if (busy) { rate = 3; return; }
    e.preventDefault(); try { c2.setPointerCapture(e.pointerId); } catch (x) {} var p = xy(e); L.aim = { id: e.pointerId, x: e.clientX, y: e.clientY, a: L.a, m: e.pointerType === "mouse", go: 0, on: 0 }; if (L.aim.m) toward(p);
  }
  function toward(p) { var o = pt(R.GX, R.GY), dx = p[0] - o[0], dy = p[1] - o[1], f = tr ? dx : -dy, w = tr ? dy : dx; L.aim.on = f > 8; if (L.aim.on) L.a = R.lim(Math.atan2(w, f)); }
  function move(e) {
    var A = L.aim; if (!A || e.pointerId !== A.id) return; var dx = e.clientX - A.x, dy = e.clientY - A.y, w = tr ? dy : dx, b = tr ? -dx : dy; if (Math.hypot(dx, dy) >= 12) A.go = 1;
    if (A.m) return toward(xy(e)); A.on = A.go && !(b > 56 && b > Math.abs(w)); L.a = R.lim(A.a + w * 0.0066);
  }
  function up(e) { var A = L.aim; if (!A || e.pointerId !== A.id) return; move(e); L.aim = null; if (e.type === "pointerup" && A.go && A.on && !busy && mode === "play") shoot(L.a); else L.a = A.a; }

  // ── 쏘기: 일어날 일을 먼저 정해 저장하고, 탄이 간 만큼 차례로 보여 준다
  function shoot(a) {
    var z = clone(S), ev = R.fire(S, a, ctx.rand); if (!ev) return; Z = z; keep(ev); var F = ev[0], ms = function (l) { return (l / R.SPD) * 1000; }, t; lock(1); L.a = F.a; Z.n++; Z.sp = 0; rack(); at(0, 220, function (q) { L.kick = Math.sin(q * Math.PI); }); L.run = { t0: clk, B: F.B, len: F.len, sp: F.sp }; var o = pt(F.B[F.sp === 2 ? 1 : 0][0][0], F.B[F.sp === 2 ? 1 : 0][0][1]); fx("boom", o[0], o[1], 0.5);
    ev.forEach(function (e) { if (e.at != null) at(still ? 0 : ms(e.at), 1, null, function () { hitOne(e); }); }); t = still ? 1 : ms(F.len) + (ev.some(function (e) { return e.at > F.len - 90; }) ? 200 : 60);
    at(t, 1, null, function () { L.run = null; after(ev); });
  }
  function hitOne(e) {
    var t = Z.T[e.i], p = pt(t.x, t.y); if (e.t === "hit") { t.h--; t.sh = clk || 1; fx("boom", e.by === "b" ? p[0] : pt(e.x, e.y)[0], e.by === "b" ? p[1] : pt(e.x, e.y)[1], 0.6); burst(p[0], p[1], 4, t.k === "o" ? ["#dfe4ee", "#9aa2b8"] : null); }
    if (e.t === "down") { t.h = 0; L.bye.push({ i: look(t), x: t.x, y: t.y, h: tall(t), d: e.x < t.x ? 1 : -1, t0: clk }); fx(t.k === "o" ? "fade" : "gather", p[0], p[1], 1.05); burst(p[0], p[1], 8, t.k === "o" ? ["#dfe4ee", "#9aa2b8", "#6b7288"] : null); }
    if (e.t === "boom") { var r = (L.ring = { p: p, q: 0 }); at(0, 380, function (q) { r.q = q; }, function () { if (L.ring === r) L.ring = null; }); fx("boom", p[0], p[1], 2.1); }
    if (e.t === "gold") { var big = e.kind === "core6" ? 2 : 1, y = Math.max(72, p[1] - 52); fx("pillar", p[0], p[1] + 26, big > 1 ? 1.4 : 1); prize(e.r, p[0], y, big); at(760, 1, null, function () { pz.classList.add("hidden"); fly(e.r, p[0], y); }); }
  }
  function after(ev) { // 탄이 멈춘 뒤: 고침 → 보물 등장 · 이동 → 고르기
    var t = ev.some(function (e) { return e.t === "gold"; }) ? 500 : 0, z = clone(S), B = Z.T, has = function (k) { return ev.filter(function (e) { return e.t === k; })[0]; }, f = has("fix"), c = has("come") || has("hop"), win = has("end"), lost = has("lose");
    if (win) return finish(t); if (lost) { Z = z; at(t + 260, 1, null, lose); return; }
    if (f) { at(t, 1, null, function () { L.mend = { a: B[f.i], b: B[f.j], j: f.j, q: 0 }; }); at(t + 10, 620, function (q) { if (L.mend) L.mend.q = q; }, function () { L.mend = null; }); at(t + 420, 1, null, function () { B[f.j].h++; B[f.j].sh = clk; }); t += 560; }
    at(t, 1, null, function () { Z = z; var G = Z.T[Z.T.length - 1]; if (c && G.k === "g") { if (has("hop")) { var p = pt(has("hop").x, has("hop").y); fx("fade", p[0], p[1], 0.9); } G.in = clk + 60; var q = pt(G.x, G.y); fx("gather", q[0], q[1], 1.1); } if (!S.ask) lock(0); }); if (S.ask) at(t + (c ? 420 : 120), 1, null, picks);
  }

  // ── 특별한 탄 고르기: 그림 두 장(꿰뚫기 · 세 갈래)
  function card(k) {
    var c = document.createElement("canvas"), G = g, S0 = s, P0 = pt; c.width = 260; c.height = 320; s = 2; g = c.getContext("2d"); pt = function (x, y) { return [x, y]; };
    var hs = k === 2 ? [[24, 38], [65, 30], [106, 38]] : [[65, 128], [65, 92], [65, 56]], ls = k === 2 ? [[[65, 150, 0], [22, 38, 150]], [[65, 150, 0], [65, 30, 150]], [[65, 150, 0], [108, 38, 150]]] : [[[65, 158, 0], [65, 24, 150]]], P1 = pre; pre = {};
    ls.forEach(function (P) { trail(P, 150, HUE[k], k === 2 ? 8 : 16); }); hs.forEach(function (p, i) { pic(item(i % 2 ? "d1" : "d0", 40), p[0], p[1]); }); if (k === 2) [[36, 72], [65, 70], [94, 72]].forEach(function (p) { ball(p[0], p[1], HUE[2], 1); }); else ball(65, 24, HUE[1], 1); hs.forEach(function (p) { var a = FX.boom, z = 0.75; p = [p[0] + 13, p[1] - 9]; g.imageSmoothingEnabled = false; g.drawImage(ctx.img("fx_boom"), a[0], 0, a[0], a[1], p[0] * 2 - a[3] * z, p[1] * 2 - a[4] * z, a[0] * z, a[1] * z); });
    g = G; s = S0; pt = P0; pre = P1; return c;
  }
  function picks() {
    pz.classList.add("hidden"); lock(0); set("pick"); at(0, 260, function (q) { L.dim = 0.62 * q; }); gf.innerHTML = '<button type="button" aria-label="' + ctx.t("n_thru") + '"></button><button type="button" aria-label="' + ctx.t("n_three") + '"></button>'; gf.classList.remove("hidden", "is-off");
    [].forEach.call(gf.children, function (b, i) { b.appendChild(card(i + 1)); b.onclick = function () { if (busy || !S.ask || gf.classList.contains("is-off")) return; lock(1); gf.classList.add("is-off"); b.classList.add("on"); keep(R.choose(S, i + 1)); at(240, 240, function (q) { L.dim = 0.62 * (1 - q); }, function () { gf.classList.add("hidden"); L.dim = 0; calm(); var p = pt(R.GX, R.GY); fx("gather", p[0], p[1] - 10, 1.4); set("play"); lock(0); }); }; });
  }
  function prize(r, x, y, big) { if (!r || !r.length) return; pz.className = "pz is-" + big; pz.style.left = (Math.min(VW - 56, Math.max(56, x)) / VW) * 100 + "%"; pz.style.top = (Math.max(34, y) / VH) * 100 + "%"; pz.innerHTML = r.map(function (q) { return "<span>" + q.icon + "<b>" + (q.amount || 1).toLocaleString() + "</b></span>"; }).join(""); }

  // ── 정해진 것을 먼저 저장하고, 받을 보상을 알린 뒤에 보여 준다. 수량은 돌려받은 것만 쓴다
  function where(x, y) { return { x: st.offsetLeft + (x / VW) * SW, y: st.offsetTop + (y / VW) * SW }; }
  function keep(ev) { ctx.save(S); if (S.tg) ctx.keep(R.memo(S)); (ev || []).forEach(function (e) { if (e.kind) { var p = pt(Z.T[e.i].x, Z.T[e.i].y); e.r = ctx.give(e.name, e.kind, { at: where(p[0], p[1]) }) || []; } }); return ev; }

  // ── 버튼 · 남은 탄
  function rack() { var n = R.left(Z), h = "", i; for (i = 0; i < Z.max; i++) h += '<i class="' + (i < n ? "on" : "") + (i === n - 1 && Z.sp ? " s" + Z.sp : "") + '"></i>'; rk.classList.toggle("is-two", Z.max > 12); rk.setAttribute("aria-label", ctx.t("shots", { n: n })); if (rk.__h !== h) rk.innerHTML = rk.__h = h; }
  function set(m) {
    mode = m; var play = m === "play", h = m === "start" ? "<span>" + ctx.t("start") + '</span><i><img src="' + ctx.url("key") + '" alt="">1</i>' : m === "again" ? "<span>" + ctx.t("again") + "</span><i>" + ctx.t("shots", { n: 18 }) + "</i>" : m === "off" && end === "win" ? '<img src="' + ctx.url("ic_ok") + '" alt="' + ctx.t("clear") + '">' : "<span>" + ctx.t(m === "off" || play ? "again" : m) + "</span>";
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

  // ── 끝: 큰 상자가 내려앉아 열린다
  function finish(w) {
    lock(1); set("play"); var t = 100 + (w || 0), p = bigAt(), x = p[0], y = p[1];
    at(t, 360, function (q) { var v = q < 0.62 ? 1 - Math.pow(q / 0.62, 2) : Math.sin(((q - 0.62) / 0.38) * Math.PI) * 0.09; L.dim = 0.6 * q; L.big = { goal: 0, x: x, y: y - v * 320 }; }, function () { fx("boom", x, y - 20, 1.6); });
    at(t + 500, 680, function (q) { L.big = { goal: Math.min(14, 1 + Math.floor(q * 14)), x: x, y: y }; L.rx = x; L.ry = y - 60; L.rays = clamp(q * 1.6); }); at(t + 760, 1, null, function () { fx("boom", VW * 0.2, VH * 0.3, 1); fx("boom", VW * 0.8, VH * 0.26, 1); }); at(t + 760, 1, null, win); at(t + 1400, 1, null, function () { lock(0); });
  }
  function bigAt() { return [VW / 2, VH * (tr ? 0.78 : 0.66)]; }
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
  function shown() { calm(); Z.T = []; L.dim = 0.6; L.rays = 1; var p = bigAt(); L.rx = p[0]; L.big = { goal: 14, x: p[0], y: p[1] }; L.ry = p[1] - 60; } // 이미 끝난 판을 다시 열었을 때
  function take() { var a = st.getBoundingClientRect(), p = [].map.call(ov.querySelectorAll(".rew>span"), function (e) { var b = e.getBoundingClientRect(); return [((b.left - a.left + 16) / SW) * VW, ((b.top - a.top + b.height / 2) / SW) * VW]; }); ov.classList.add("hidden"); rew.forEach(function (r, i) { fly([r], p[i][0], p[i][1]); }); set("off"); ctx.done(); }
  function lose() { lock(1); ctx.fail(); end = "lose"; at(0, 260, function (q) { L.dim = 0.42 * q; }); set(ctx.tries ? "off" : "again"); }

  // ── 시작
  function begin() { TL = []; calm(); L.logo = 0; L.dim = 0; set("play"); if (S.end === "win") return finish(); if (S.end) return lose(); if (S.ask) return picks(); lock(0); }
  function start() { if (!ctx.start()) return; ctx.save(S); calm(); L.logo = 0; lock(1); set("play"); Z.T.forEach(function (t, i) { t.no = 1; at(80 + i * 55, 1, null, function () { t.no = 0; t.in = clk; }); }); at(80 + Z.T.length * 55 + 200, 1, null, function () { lock(0); }); }

  // ── 도움말
  function help(on) {
    hp.classList.toggle("hidden", !on); if (!on) return; if (L.aim) { L.a = L.aim.a; L.aim = null; }
    var I = function (k, f) { var c = f || cut(k), d = document.createElement("canvas"), q = d.getContext("2d"), z; d.width = d.height = 92; z = Math.min(88 / c.width, 88 / c.height); q.imageSmoothingEnabled = !!f; q.drawImage(c, 46 - (c.width * z) / 2, 46 - (c.height * z) / 2, c.width * z, c.height * z); return '<img src="' + d.toDataURL() + '" alt="">'; }, row = function (k, i) { return "<div>" + i + "<span><b>" + ctx.t("n_" + k) + "</b>" + ctx.t("d_" + k) + "</span></div>"; };
    hp.innerHTML = "<header>" + ctx.t("help") + '<button type="button" aria-label="' + ctx.t("close") + '"></button></header><p>' + ctx.t("h_top") + "</p><p>" + ctx.t("h_aim") + "</p>" + "<div><img src='" + ctx.url("goal") + "' alt=''><span><b>" + ctx.t("n_clear") + "</b>" + ctx.t("d_clear") + "<br>" + ctx.t("d_clear_core") + "</span></div>" + row("king", I("king")) + row("bar", I("bar")) + row("bot", I("bot")) + (day > 1 ? row("rock", I("rock")) : "") + "<h4>" + ctx.t("h_sp") + "</h4>" + row("thru", I("", card(1))) + row("three", I("", card(2))) + "<p class='ft'>" + ctx.t("h_again") + "</p>"; hp.scrollTop = 0; [].forEach.call(hp.querySelectorAll("p,div>span"), function (e) { var n = e.lastChild, i; if (!n || n.nodeType !== 3 || n.data.length < 9) return; i = document.createElement("span"); i.style.whiteSpace = "nowrap"; i.textContent = n.data.slice(-4); n.data = n.data.slice(0, -4); e.appendChild(i); }); /* 마지막 줄에 한 글자만 남지 않게 끝 네 글자는 붙여 둔다 */ hp.querySelector("button").onclick = function () { help(false); };
  }
  ctx.on(qb, "click", function () { help(hp.classList.contains("hidden")); });
  ctx.on(c2, "pointerdown", down); ctx.on(c2, "pointermove", move); ctx.on(c2, "pointerup", up); ctx.on(c2, "pointercancel", up);
  ctx.on(btn, "click", function () { if (mode === "start") start(); else if (mode === "take") take(); else if (mode === "again") ctx.retry(); });

  ctx.onSize(function (w, h) {
    var wa = Math.min(w, (h - 58) * 0.8), hb = Math.min(h - 58, w / 2.9), ka = wa / 375, kb = (hb * 2.9) / 725, bw, bh; tr = kb > ka * 1.05; bw = Math.floor(tr ? hb * 2.9 : wa); bh = Math.floor(tr ? hb : wa / 0.8);
    if (!tr) bw = Math.floor(Math.max(bw, Math.min(w, bh * 1.25))); VW = tr ? 725 : (469 * bw) / bh; VH = tr ? 250 : 469; SW = bw; st.style.width = bw + "px"; st.style.height = bh + "px"; act.style.width = Math.min(Math.max(bw, Math.min(w, 300)), 460) + "px"; box.classList.toggle("is-wide", tr);
    var d = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); s = (bw * d) / VW; pre = {}; [c1, c2].forEach(function (c) { c.width = Math.round(bw * d); c.height = Math.round(bh * d); });
    K = tr ? 0.68 : 1; if (L.aim) { L.a = L.aim.a; L.aim = null; } if (L.big) { var p = bigAt(); L.big.x = L.rx = p[0]; L.big.y = p[1]; L.ry = p[1] - 60; } L.dirty = 1; draw();
  });
  if (end) { if (end === "win") { shown(); title(""); } else { calm(); L.dim = 0.42; } set(end === "win" || ctx.tries ? "off" : "again"); }
  else if (!ctx.started) { calm(); L.logo = 1; L.a = 0; set("start"); } else { if (!old) ctx.save(S); begin(); }
  ctx.frame(tick); ctx.after(900, function () { st.classList.remove("is-in"); btn.classList.remove("is-in"); }); draw();
  var forced = false; return { force: function (k) { if (end || forced) return; forced = true; TL = []; L.fx = []; L.big = null; L.rays = L.dim = 0; [gf, pz].forEach(function (e) { e.classList.add("hidden"); }); calm(); L.logo = 0; if (k === "clear") { S.ask = false; S.end = "win"; Z.T = []; finish(); } else lose(); } };
  }
});
})();
