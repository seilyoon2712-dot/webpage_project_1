// 로테이션 이벤트 미니게임 「크리스탈 정리」(콘텐츠 03 §3-6). 맨 위 크리스탈을 옮겨 통마다 한 종류만 모은다. 2판 · 판마다 정해진 횟수 안에
//  R = 규칙(화면 없음 · 자동 판 시험용) · create = 화면. 저장은 난수를 쓴 직후 · 보여 주기 전에 한다
(() => {
"use strict";
// ── 규칙
var R = (function () {
  // 며칠째: 종류 수 · 통마다 가려진 수(아래부터) · 언 통. 통은 종류 수 + 빈 통 2, 한 통에 4개
  var DAY = [null, { k: 4, h: 0, ice: 0 }, { k: 5, h: 1, ice: 0 }, { k: 5, h: 0, ice: 1 }, { k: 6, h: 2, ice: 0 }], CAP = 4, PRANK = [6, 14], WAIT = 4000, MOVES = [0, 22, 22, 26, 28]; // MOVES = 한 판에 옮길 수 있는 횟수(며칠째)
  function mix(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function run(t) { var n = 1, l = t.length; if (!l) return 0; while (n < l && t[l - 1 - n] === t[l - 1]) n++; return n; }
  function full(t) { return t.length === CAP && run(t) === CAP; }
  // ── 풀이: 통 = 글자 줄(아래부터). ice = 언 통 번호(-1 없음). goal 0 = 모두 정리 · 1 = 통 하나 더 완성. rnd를 주면 순서를 섞는다. 정한 수만큼 봐도 모르면 null
  function solve(T, ice, goal, rnd, cap) {
    var seen = {}, left = cap || WAIT, path = [], over = 0;
    function go(T, ice) {
      if (T.every(function (t) { return !t || full(t); })) return true; if (left-- <= 0) { over = 1; return false; } var k = T.map(function (t, i) { return i === ice ? "*" + t : t; }).sort().join("|"); if (seen[k]) return false; seen[k] = 1;
      var M = [], a, b, n, r, e; for (a = 0; a < T.length; a++) { if (!T[a] || a === ice || full(T[a])) continue; r = run(T[a]); e = 0; for (b = 0; b < T.length; b++) { if (b === a || b === ice) continue; if (!T[b]) { if (e || r === T[a].length) continue; e = 1; M.push([a, b, r, 3]); } else if (T[b].length < CAP && T[b].slice(-1) === T[a].slice(-1)) { n = Math.min(r, CAP - T[b].length); M.push([a, b, n, n === r ? 0 : 2]); } } }
      if (rnd) M = mix(M, rnd); M.sort(function (x, y) { return x[3] - y[3]; });
      for (var i = 0; i < M.length; i++) { var m = M[i], U = T.slice(), f; U[m[1]] += U[m[0]].slice(-m[2]); U[m[0]] = U[m[0]].slice(0, -m[2]); f = full(U[m[1]]); path.push(m); if ((f && goal) || go(U, f ? -1 : ice)) return true; path.pop(); if (over) return false; } return false;
    }
    return go(T, ice) ? path : over ? null : false;
  }
  // S = { day, p: 몇째 판(0 · 1), T: 통, T0: 처음 배치, H: 통마다 아직 가려진 수, ice, ice0, gold: 빛나는 종류, tr: 숨은 보물 [통, 아래에서 몇째] · 0 찾음, done: 완성한 차례(종류), mv: 옮긴 수, lf: 이 판의 남은 횟수(되돌려도 돌아오지 않는다), pk: 장난꾼이 온 수, met: 요정을 만남, ask, ex: 더 받은 빈 통, free: 막혀서 받음, paid: 빛나는 종류를 받음(몇째로), hist: 되돌리기, why: 진 이유(문구 이름), end }
  function fresh(day, rnd) { var S = { day: day, p: -1, end: "" }; deal(S, rnd); return S; }
  // n번 안에 풀리는지. H = 통마다 가려진 수(가려진 것은 드러난 뒤에 따로 옮겨야 하므로 그만큼 더 센다)
  function easy(T, ice, n, H) {
    var p = solve(T, ice), c = 0; if (!p) return false; T = T.slice(); H = H.slice();
    p.forEach(function (m) { var a = m[0], b = m[1], w = m[2], k; while (w > 0) { k = Math.min(w, T[a].length - H[a]); T[b] += T[a].slice(-k); T[a] = T[a].slice(0, -k); if (H[a] && H[a] >= T[a].length) H[a] = Math.max(0, T[a].length - 1); w -= k; c++; } }); return c <= n;
  }
  function deal(S, rnd) {
    var d = DAY[S.day], G = "", T, i, ice, n = 0; for (i = 0; i < d.k; i++) G += (i + "").repeat(CAP);
    do { var a = mix(G.split(""), rnd); T = []; for (i = 0; i < d.k; i++) T.push(a.slice(i * CAP, i * CAP + CAP).join("")); T.push("", ""); ice = d.ice ? Math.floor(rnd() * d.k) : -1; } while (n++ < 400 && (T.some(full) || !easy(T, ice, MOVES[S.day], T.map(function (t) { return t ? d.h : 0; })))); // 정해진 횟수 안에 풀리는 판만
    S.p++; S.T = T; S.T0 = T.slice(); S.H = T.map(function (t) { return t ? d.h : 0; }); S.ice = S.ice0 = ice; S.gold = Math.floor(rnd() * d.k); S.tr = [Math.floor(rnd() * d.k), d.h ? Math.floor(rnd() * d.h) : 0]; S.done = ""; S.mv = S.pk = S.ex = S.paid = 0; S.lf = MOVES[S.day]; S.met = S.ask = S.free = false; S.hist = [];
  }
  function snap(S) { return [S.T.join("|"), S.ice, S.done, S.mv]; }
  function back(S, h) { S.T = h[0].split("|"); while (S.T.length < S.T0.length + S.ex) S.T.push(""); S.ice = h[1]; S.done = h[2]; S.mv = h[3]; }
  function lift(S, a) { var t = S.T[a]; return !S.ask && !S.end && !!t && a !== S.ice && !full(t); }
  function many(S, a) { return Math.min(run(S.T[a]), S.T[a].length - S.H[a]); } // 가려진 것은 같은 종류여도 같이 가지 않는다
  function fits(S, a, b) { var t = S.T[b]; return a !== b && b !== S.ice && t.length < CAP && (!t || t.slice(-1) === S.T[a].slice(-1)); }
  function targets(S, a) { return S.T.map(function (_, b) { return b; }).filter(function (b) { return lift(S, a) && fits(S, a, b); }); }
  // 옮기기: 맨 위와 이어진 같은 종류를 들어가는 만큼 함께. 일어난 일 목록
  function move(S, a, b, rnd) {
    if (!lift(S, a) || S.T[b] == null || !fits(S, a, b)) return null; var n = Math.min(many(S, a), CAP - S.T[b].length), g = S.T[a].slice(-1), ev = [{ t: "move", a: a, b: b, n: n }]; S.hist.push(snap(S)); if (S.hist.length > 80) S.hist.shift();
    S.T[b] += S.T[a].slice(-n); S.T[a] = S.T[a].slice(0, -n); S.mv++; S.lf--;
    if (S.H[a] && S.H[a] >= S.T[a].length) { S.H[a] = S.T[a].length - 1; ev.push({ t: "show", a: a }); }
    if (full(S.T[b])) { if (S.H[b]) { S.H[b] = 0; ev.push({ t: "show", a: b }); } S.done += g; ev.push({ t: "done", a: b, g: +g }); if (+g === S.gold && !S.paid) { S.paid = S.done.length; ev.push({ t: "gold", a: b, name: "g" + S.p, kind: S.paid === 1 ? "core4" : S.paid === 2 ? "core2" : "core1" }); } if (S.ice >= 0) { ev.push({ t: "thaw", a: S.ice }); S.ice = -1; } }
    [a, b].forEach(function (t) { if (S.tr && S.tr[0] === t && (full(S.T[t]) || S.T[t].length <= S.tr[1] + 1)) { var q = rnd(); ev.push({ t: "treasure", a: t, i: S.tr[1], name: "t" + S.p, kind: q < 0.7 ? "core1" : q < 0.9 ? "core2" : "core6" }); S.tr = 0; } });
    if (S.done.length === DAY[S.day].k) { if (S.p) { S.end = "win"; ev.push({ t: "end" }); } else { var o = { t: "board", T: S.T, done: S.done }; deal(S, rnd); ev.push(o); } return ev; }
    if (S.lf <= 0) return lost(S, "why", ev);
    if (S.done.length && !S.met) { S.met = S.ask = true; ev.push({ t: "ask" }); return ev; }
    if (S.pk < PRANK.length && S.mv >= PRANK[S.pk]) prank(S, rnd, ev); return stuck(S, ev);
  }
  function swap(T, a, b) { var U = T.slice(); U[a] = T[a].slice(0, -1) + T[b].slice(-1); U[b] = T[b].slice(0, -1) + T[a].slice(-1); return U; }
  // 장난꾼: 두 통의 맨 위를 바꾼다. 바꿔도 풀리는 자리만 · 되돌리기는 여기서 끊긴다
  function prank(S, rnd, ev) {
    var P = [], a, b; for (a = 0; a < S.T.length; a++) for (b = a + 1; b < S.T.length; b++) if (lift(S, a) && lift(S, b) && S.T[a].slice(-1) !== S.T[b].slice(-1)) P.push([a, b]); P = mix(P, rnd);
    for (var i = 0; i < P.length && i < 8; i++) { var U = swap(S.T, P[i][0], P[i][1]); if (full(U[P[i][0]]) || full(U[P[i][1]]) || !easy(U, S.ice, S.lf, S.H)) continue; S.T = U; S.pk++; S.hist = []; ev.push({ t: "prank", a: P[i][0], b: P[i][1] }); return; }
  }
  function lost(S, why, ev) { S.end = "lose"; S.why = why; ev.push({ t: "lose" }); return ev; }
  // 막힘: 무엇을 해도 통을 더 완성할 수 없다. 판마다 한 번 빈 통을 그냥 주고, 그것까지 쓰고 또 막히면 실패
  function jam(S) { return !S.ask && !S.end && solve(S.T, S.ice, 1) === false; }
  function stuck(S, ev) { if (jam(S)) { if (S.free) return lost(S, "why2", ev); S.free = true; more(S); ev.push({ t: "free" }); } return ev; }
  function more(S) { S.ex++; S.T.push(""); S.H.push(0); }
  function choose(S, tube, rnd) { if (!S.ask) return null; S.ask = false; var ev = []; if (tube) { more(S); ev.push({ t: "tube" }); } else ev.push({ t: "coin", name: "f" + S.p, kind: "core1" }); return stuck(S, ev); }
  function undo(S) { if (S.ask || S.end || !S.hist.length) return false; back(S, S.hist.pop()); return true; }
  function reset(S) { if (S.ask || S.end || !S.mv) return false; S.hist.push(snap(S)); back(S, [S.T0.join("|"), S.ice0, "", 0]); return true; } // 처음부터도 되돌릴 수 있다. 받은 빈 통 · 본 물음표는 그대로
  return { MOVES: MOVES, DAY: DAY, CAP: CAP, full: full, run: run, many: many, solve: solve, fresh: fresh, lift: lift, fits: fits, targets: targets, move: move, choose: choose, undo: undo, reset: reset, jam: jam, easy: easy };
})();

RotFrame.define({
  id: "sort",
  rules: R,
  images: { gem: "gem.png", m: "../../maps/scene/m07_p.png", c: "../spot/c.png", mi: "../mine/ic.png", si: "../sach/ic.png", fx_gather: "../path/fx_gather.png", fx_boom: "../path/fx_boom.png", fx_fade: "../path/fx_fade.png", fx_pillar: "../path/fx_pillar.png", fx_goal: "../path/fx_goal.png", goal: "../path/goal.png", gs_lock: "../../box/gs_lock.png", gs_ready: "../../box/gs_ready.png", gl_lock: "../../box/gl_lock.png", gl_ready: "../../box/gl_ready.png", chest: "../path/chest.png", key: "../path/key.png", btn_go: "../ui/btn_go.png", btn_go_on: "../ui/btn_go_on.png", btn_win: "../ui/btn_win.png", btn_win_on: "../ui/btn_win_on.png", btn_off: "../ui/btn_off.png", cell_on: "../ui/cell_on.png", slot: "../ui/slot.png", gauge_gold: "../ui/gauge_gold.png", ic_ok: "../ui/ic_ok.png", space: "../ui/space.png" },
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
.gf>button{width:150px;height:200px;justify-content:center;padding:0}.gf{padding-top:64px;box-sizing:border-box}.gf canvas{height:166px}.gf i{display:block;width:76px;height:76px}.gf svg{width:76px;height:76px;display:block}.gf b{font-size:40px;line-height:1;color:#fff3c4;text-shadow:0 3px 0 #04060f}
.gf>button:hover,.gf>button:active{filter:brightness(1.2)}.gf>button:focus-visible{outline:3px solid #ffe08a}.gf.is-off>button{animation:none;opacity:0;transform:scale(.8)}.gf.is-off>button.on{opacity:1;transform:scale(1.08);filter:brightness(1.35)}
.pz{right:auto;width:0;transform:translateY(-50%)}.pz>span{flex:none;font-size:32px;padding:3px 10px 3px 6px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated;text-shadow:0 2px 0 #04060f}.pz svg{width:36px;height:36px}.pz.is-2>span{font-size:44px;text-shadow:0 3px 0 #04060f}.pz.is-2 svg{width:50px;height:50px}
.b>.lz{height:36px;margin-right:9px}.b>em{margin-left:9px;font-style:normal;font-size:21px;color:#ffe08a}.b:disabled>em,.b:disabled>.lz{opacity:.55}
.hp div>img{flex:none;width:46px;height:46px;image-rendering:pixelated}.hp s{flex:none;width:46px;height:46px;display:flex;align-items:center;justify-content:center}.hp s svg{width:36px;height:36px}.hp .ft{margin:10px 0 0;padding-top:10px;border-top:1px solid rgba(124,156,240,.25)}
@media (max-width:350px){.gf>button{width:132px;height:176px}.gf canvas{height:146px}}
.is-wide .gf{padding-top:46px}.is-wide .gf>button{width:150px;height:calc(100% - 10px);max-height:180px;flex-direction:row}.is-wide .gf canvas{height:88%}.is-wide .gf i,.is-wide .gf svg{width:56px;height:56px}`,
  text: {
    start: { ko: "시작", en: "Start", "zh-Hans": "开始", "zh-Hant": "開始", ja: "スタート" },
    undo: { ko: "되돌리기", en: "Undo", "zh-Hans": "撤销", "zh-Hant": "復原", ja: "元に戻す" },
    reset: { ko: "처음부터", en: "Restart", "zh-Hans": "重来", "zh-Hant": "重來", ja: "最初から" },
    pick: { ko: "하나를 골라요", en: "Pick one", "zh-Hans": "选择一个", "zh-Hant": "選擇一個", ja: "1つ選ぼう" },
    g_tube: { ko: "빈 통 1개", en: "1 empty tube", "zh-Hans": "空瓶1个", "zh-Hant": "空瓶1個", ja: "空のびん1本" },
    g_core: { ko: "펫 코어 1개", en: "1 Pet Core", "zh-Hans": "宠物核心1个", "zh-Hant": "寵物核心1個", ja: "ペットコア1個" },
    take: { ko: "받기", en: "Claim", "zh-Hans": "领取", "zh-Hant": "領取", ja: "受け取る" },
    lose: { ko: "실패", en: "Failed", "zh-Hans": "失败", "zh-Hant": "失敗", ja: "失敗" },
    ok: { ko: "확인", en: "OK", "zh-Hans": "确定", "zh-Hant": "確定", ja: "OK" },
    why: { ko: "옮길 수 있는 횟수를 다 썼어요", en: "You're out of moves", "zh-Hans": "移动次数用完了", "zh-Hant": "移動次數用完了", ja: "動かせる回数を使い切りました" },
    why2: { ko: "더 정리할 수 없어요", en: "Nothing more can be sorted", "zh-Hans": "已无法继续整理", "zh-Hant": "已無法繼續整理", ja: "これ以上整理できません" },
    h_undo: { ko: "되돌려도 쓴 횟수는 돌아오지 않아요.", en: "Undo doesn't give back the moves you used.", "zh-Hans": "撤销后，已用的次数不会恢复。", "zh-Hant": "復原後，已用的次數不會恢復。", ja: "元に戻しても、使った回数は戻りません。" },
    moves: { ko: "남은 횟수", en: "Moves Left", "zh-Hans": "剩余次数", "zh-Hant": "剩餘次數", ja: "残り回数" },
    clear: { ko: "클리어", en: "Clear", "zh-Hans": "通关", "zh-Hant": "通關", ja: "クリア" },
    help: { ko: "도움말", en: "Help", "zh-Hans": "帮助", "zh-Hant": "說明", ja: "ヘルプ" },
    close: { ko: "닫기", en: "Close", "zh-Hans": "关闭", "zh-Hant": "關閉", ja: "閉じる" },
    h_top: { ko: "맨 위 크리스탈은 빈 통이나 같은 종류 위로만 옮길 수 있어요. 통마다 한 종류 4개씩 모아요. 정해진 횟수 안에 2판을 정리하면 클리어. 횟수를 다 쓰면 실패.", en: "Move the top crystal onto an empty tube or a matching one. Fill each tube with 4 of a kind. Tidy 2 boards within the set number of moves to clear. If you run out of moves, you fail.", "zh-Hans": "最上面的水晶只能移到空瓶或同类水晶上。每瓶集齐4个同类。在规定次数内整理完2局即可通关，次数用完则失败。", "zh-Hant": "最上面的水晶只能移到空瓶或同類水晶上。每瓶集齊4個同類。在規定次數內整理完2局即可通關，次數用完則失敗。", ja: "一番上のクリスタルは、空のびんか同じ種類の上にだけ移せます。びんごとに同じ種類を4個。決められた回数以内に2面を整理するとクリア。回数を使い切ると失敗。" },
    n_clear: { ko: "클리어 보상", en: "Clear Reward", "zh-Hans": "通关奖励", "zh-Hant": "通關獎勵", ja: "クリア報酬" }, d_clear: { ko: "아래 중 하나를 받아요. 카드 · 룬 티켓 1~3장(50%) · 유닛 상자 2~5개(40%) · 크레딧 1(10%)", en: "You get one of these: 1–3 Card · Rune Tickets (50%), 2–5 Unit Boxes (40%), or 1 Credit (10%).", "zh-Hans": "获得以下其中一种：卡牌 · 符文券1~3张(50%) · 单位宝箱2~5个(40%) · 信用点1(10%)", "zh-Hant": "獲得以下其中一種：卡牌 · 符文券1~3張(50%) · 單位寶箱2~5個(40%) · 信用點1(10%)", ja: "次のどれか1つをもらえます。カード・ルーンチケット1〜3枚(50%)・兵力の箱2〜5個(40%)・クレジット1(10%)" },
    n_gold: { ko: "빛나는 종류", en: "Glowing Crystal", "zh-Hans": "发光的水晶", "zh-Hant": "發光的水晶", ja: "光る種類" }, d_gold: { ko: "빛나는 종류를 먼저 완성할수록 펫 코어를 많이 받아요. 첫 번째 4개 · 두 번째 2개 · 그 뒤 1개", en: "Finish this kind before the others to get more Pet Cores. 1st: 4, 2nd: 2, later: 1", "zh-Hans": "越先完成这一种，获得的宠物核心越多。第1个完成4个 · 第2个2个 · 之后1个", "zh-Hant": "越先完成這一種，獲得的寵物核心越多。第1個完成4個 · 第2個2個 · 之後1個", ja: "光る種類を先に完成するほど、ペットコアを多くもらえます。1番目4個・2番目2個・その後1個" },
    n_fay: { ko: "요정", en: "Fairy", "zh-Hans": "精灵", "zh-Hant": "精靈", ja: "妖精" }, d_fay: { ko: "판마다 첫 통을 완성하면 나와요. 빈 통 1개와 펫 코어 1개 중 하나를 골라요.", en: "Appears when you finish the first tube on each board. Pick 1 empty tube or 1 Pet Core.", "zh-Hans": "每局完成第一瓶时出现。从空瓶1个和宠物核心1个中选择一个。", "zh-Hant": "每局完成第一瓶時出現。從空瓶1個和寵物核心1個中選擇一個。", ja: "面ごとに最初のびんを完成すると出ます。空のびん1本かペットコア1個のどちらかを選びます。" },
    h_ev: { ko: "하다가 생기는 일", en: "Surprises Along the Way", "zh-Hans": "途中的意外", "zh-Hant": "途中的意外", ja: "とちゅうで起こること" },
    n_trs: { ko: "숨은 보물", en: "Hidden Treasure", "zh-Hans": "隐藏的宝物", "zh-Hant": "隱藏的寶物", ja: "かくれた宝" }, d_trs: { ko: "판마다 아래쪽 크리스탈 하나에 숨어 있어요. 그 크리스탈이 맨 위로 오거나 그 통을 완성하면 받아요. 펫 코어 1개(70%) · 2개(20%) · 6개(10%)", en: "Hidden in one of the lower crystals on each board. You get it when that crystal reaches the top or its tube is finished. 1 Pet Core (70%), 2 (20%), or 6 (10%)", "zh-Hans": "每局藏在一个靠下的水晶里。该水晶到最上面或那一瓶完成时即可获得。宠物核心1个(70%) · 2个(20%) · 6个(10%)", "zh-Hant": "每局藏在一個靠下的水晶裡。該水晶到最上面或那一瓶完成時即可獲得。寵物核心1個(70%) · 2個(20%) · 6個(10%)", ja: "面ごとに、下のほうのクリスタル1つにかくれています。そのクリスタルが一番上に来るか、そのびんを完成するともらえます。ペットコア1個(70%)・2個(20%)・6個(10%)" },
    n_bat: { ko: "장난꾼", en: "Prankster", "zh-Hans": "捣蛋鬼", "zh-Hant": "搗蛋鬼", ja: "いたずら者" }, d_bat: { ko: "가끔 나타나 두 통의 맨 위를 바꿔요. 그때까지 옮긴 것은 되돌릴 수 없어요.", en: "Sometimes swaps the top crystals of two tubes. You can't undo it or any move before it.", "zh-Hans": "有时会出现，交换两瓶最上面的水晶。这次交换和之前的移动都无法撤销。", "zh-Hant": "有時會出現，交換兩瓶最上面的水晶。這次交換和之前的移動都無法復原。", ja: "ときどき現れて、2本のびんの一番上を入れかえます。それまでの移動も元に戻せません。" },
    n_qm: { ko: "물음표", en: "Question Mark", "zh-Hans": "问号", "zh-Hant": "問號", ja: "はてな" }, d_qm: { ko: "종류가 가려진 크리스탈이에요. 맨 위로 오면 종류가 보여요. 2일째와 4일째에 나와요.", en: "A crystal whose kind is hidden. You can see it once it reaches the top. Appears on days 2 and 4.", "zh-Hans": "看不到种类的水晶。到最上面时就会显示种类。第2天和第4天出现。", "zh-Hant": "看不到種類的水晶。到最上面時就會顯示種類。第2天和第4天出現。", ja: "種類がかくれたクリスタルです。一番上に来ると種類が見えます。2日目と4日目に出ます。" },
    n_ice: { ko: "언 통", en: "Frozen Tube", "zh-Hans": "冰冻的瓶子", "zh-Hant": "冰凍的瓶子", ja: "こおったびん" }, d_ice: { ko: "얼어 있는 통은 쓸 수 없어요. 다른 통을 완성하면 녹아요. 3일째에 판마다 하나 나와요.", en: "You can't use a frozen tube. Finish another tube to thaw it. On day 3, one appears on each board.", "zh-Hans": "冰冻的瓶子无法使用。完成另一瓶就会解冻。第3天每局出现一个。", "zh-Hant": "冰凍的瓶子無法使用。完成另一瓶就會解凍。第3天每局出現一個。", ja: "こおったびんは使えません。別のびんを完成するととけます。3日目は面ごとに1本出ます。" },
    h_free: { ko: "더 완성할 수 없으면 빈 통 1개를 줘요(판마다 한 번). 그래도 안 되면 실패.", en: "If you can't finish any more tubes, you get 1 empty tube (once per board). If you still can't, you fail.", "zh-Hans": "无法再完成任何瓶子时，获得空瓶1个（每局1次）。仍然无法完成则失败。", "zh-Hant": "無法再完成任何瓶子時，獲得空瓶1個（每局1次）。仍然無法完成則失敗。", ja: "これ以上完成できないときは、空のびんを1本もらえます(面ごとに1回)。それでもできなければ失敗。" }
  },
  create(ctx) {
  var day = ctx.day, clk = 0, TL = [], CAP = R.CAP;
  var BAGIC = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 12.5 V8 Q18.5 3.5 24 3.5 Q29.5 3.5 29.5 8 V12.5" fill="none" stroke="#bbf7d0" stroke-width="2.8" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V41 Q39 45 35 45 H13 Q9 45 9 41 Z" fill="#15803d" stroke="#bbf7d0" stroke-width="2.4" stroke-linejoin="round"/><rect x="13.5" y="30.5" width="21" height="11" rx="2.6" fill="#166534" stroke="#bbf7d0" stroke-width="2.1"/><path d="M17 34.5 H31" stroke="#bbf7d0" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V24 Q24 31 9 24 Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="2.2" stroke-linejoin="round"/><rect x="22" y="23" width="4" height="7" fill="#713f12"/><rect x="19.6" y="25" width="8.8" height="7.2" rx="1.3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/><rect x="22.5" y="27.3" width="3" height="2.6" fill="#78350f"/></svg>', CORE = '<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M24 4 L41 14 V34 L24 44 L7 34 V14 Z" fill="#312e81" stroke="#c7d2fe" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 12 L34 18 V30 L24 36 L14 30 V18 Z" fill="#6366f1" stroke="#e0e7ff" stroke-width="1.6"/><circle cx="24" cy="24" r="4.5" fill="#fef3c7"/></svg>';
  var old = ctx.state && ctx.state.r === 1 ? ctx.state : null, S = old || Object.assign(R.fresh(day, ctx.rand), { r: 1 }), Z = null, V = [];
  var end = ctx.ended === "clear" ? "win" : ctx.ended ? "lose" : "";
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, out = function (q) { return 1 - Math.pow(1 - q, 3); }, io = function (q) { return q * q * (3 - 2 * q); }, back = function (q) { q -= 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };

  // ── 화면 틀
  var box = document.createElement("div"), u = function (n) { return "url(" + ctx.url(n) + ")"; };
  box.className = "w"; box.style.cssText = "--go:" + u("btn_go") + ";--go-on:" + u("btn_go_on") + ";--win:" + u("btn_win") + ";--win-on:" + u("btn_win_on") + ";--off:" + u("btn_off") + ";--cell:" + u("cell_on") + ";--slot:" + u("slot") + ";--gold:" + u("gauge_gold") + ";--space:" + u("space");
  box.innerHTML = '<div class="st is-in"><canvas class="cv"></canvas><canvas class="cv"></canvas><div class="gf hidden"></div><div class="pz hidden"></div><div class="ov hidden"></div><div class="tray" aria-hidden="true"></div><div class="hp hidden"></div></div><div class="act"><button type="button" class="b is-in"></button><button type="button" class="b hidden"><span>' + ctx.t("reset") + '</span></button><button type="button" class="b q" aria-label="' + ctx.t("help") + '">?</button></div>';
  ctx.root.append(box);
  var st = box.firstChild, act = box.lastChild, btn = act.children[0], b2 = act.children[1], qb = act.lastChild, c1 = st.children[0], c2 = st.children[1], gf = st.children[2], pz = st.children[3], ov = st.children[4], tray = st.children[5], hp = st.children[6], g1 = c1.getContext("2d"), g = c2.getContext("2d");
  var tr = false, VW = 375, VH = 469, SW = 375, s = 1, mode = "", pre = {}, busy = 0, rew = [], L = { P: [], dim: 0, rays: 0, fx: [], bits: [], big: null, logo: 0, dirty: 1, sel: -1, up: 0, sx: 0, cork: {}, flip: {}, nope: null, bat: null, fay: null, dn: 0, fall: null, thaw: null, hot: 0 };

  function at(ms, d, f, done) { TL.push({ t0: clk + ms, d: Math.max(1, d), f: f, end: done }); }
  function tick(dt) { clk += dt; TL.slice().forEach(function (a) { if (clk < a.t0) return; var q = clamp((clk - a.t0) / a.d); if (a.f) a.f(q); if (q >= 1) { TL.splice(TL.indexOf(a), 1); if (a.end) a.end(); } }); draw(); }

  // ── 그림: 도트가 고르게 보이도록 4배로 키운 뒤 쓰는 크기로 줄여 한 번만 만들어 둔다
  var GEM = [[8, 9, 58, 55], [73, 7, 121, 55], [140, 11, 181, 51], [13, 71, 53, 120], [77, 73, 118, 116], [136, 73, 184, 117]], SRC = { star: ["c", 179, 196, 42, 40], fay: ["mi", 44, 0, 44, 44], bat: ["mi", 88, 0, 44, 44], ice: ["si", 224, 0, 32, 32], chest: ["si", 0, 0, 32, 32] };
  GEM.forEach(function (b, i) { SRC[i] = ["gem", b[0], b[1], b[2] - b[0], b[3] - b[1]]; });
  function fit(c0, w, h) { var a = document.createElement("canvas"), c = document.createElement("canvas"), q; a.width = c0.width * 4; a.height = c0.height * 4; q = a.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(c0, 0, 0, a.width, a.height); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s)); q = c.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(a, 0, 0, c.width, c.height); return c; }
  function cut(k) { var a = SRC[k], c = document.createElement("canvas"); c.width = a[3]; c.height = a[4]; c.getContext("2d").drawImage(ctx.img(a[0]), a[1], a[2], a[3], a[4], 0, 0, a[3], a[4]); return c; }
  function item(k, z) { var key = k + "," + z, a = SRC[k], m; if (pre[key]) return pre[key]; m = z / Math.max(a[3], a[4]); return (pre[key] = fit(cut(k), a[3] * m, a[4] * m)); }
  // 병: 며칠째마다 다른 모양. 뒤(유리 · 테 · 마개 자리)와 앞(빛) 두 장
  var RIM = [null, ["#beaaff", "#ece2ff"], ["#78e6dc", "#d2fff6"], ["#82c8ff", "#f0fcff"], ["#ffcd6e", "#fff4cd"]];
  function glass(w, h) {
    var key = "gl" + w + "," + h; if (pre[key]) return pre[key]; var W = w + 16, H = h + 20, X = 8, Y = 8, a = document.createElement("canvas"), q, d, m, x, y; a.width = W; a.height = H; q = a.getContext("2d");
    function rr(x, y, w, h, r) { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); q.fill(); }
    q.fillStyle = "#fff"; if (day === 1) { rr(X, Y + 18, w, h - 18, 20); q.fillRect(X + 8, Y + 4, w - 16, 30); } if (day === 2) { rr(X, Y + 4, w, h - 4, w / 2 - 1); q.fillRect(X, Y + 4, w, 36); } if (day === 4) { rr(X, Y + 12, w, h - 12, 9); q.fillRect(X + 7, Y + 4, w - 14, 26); }
    if (day === 3) { var e = [3, 0, 5, 2, 4, 0], n = 6, i; q.beginPath(); q.moveTo(X + 2, Y + 6); for (i = 0; i < n; i++) q.lineTo(X + e[i], Y + 14 + (i * (h - 24)) / n); q.lineTo(X + 7, Y + h); q.lineTo(X + w - 6, Y + h); for (i = n - 1; i >= 0; i--) q.lineTo(X + w - e[(i + 2) % n], Y + 14 + (i * (h - 24)) / n); q.lineTo(X + w - 2, Y + 6); q.fill(); }
    d = q.getImageData(0, 0, W, H).data; m = new Uint8Array(W * H); for (x = 0; x < m.length; x++) m[x] = d[x * 4 + 3] > 120 ? 1 : 0;
    function er(m, r, v) { var o = new Uint8Array(m.length), t = new Uint8Array(m.length), x, y, k, p; for (p = 0; p < 2; p++) for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var b = v, f = p ? t : m; for (k = -r; k <= r; k++) { var xx = p ? x : x + k, yy = p ? y + k : y, z = xx < 0 || yy < 0 || xx >= W || yy >= H ? 0 : f[yy * W + xx]; if (z !== v) b = z; } (p ? o : t)[y * W + x] = b; } return o; } // v 1 = 깎기 · 0 = 넓히기
    var big = er(m, 2, 0), inn = er(m, 2, 1), core = er(m, 4, 1), P = q.createImageData(W, H), hex = function (c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }, A = hex(RIM[day][0]), B = hex(RIM[day][1]), top = Y + (day === 1 || day === 4 ? 14 : 6);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var k = y * W + x, c = core[k] ? [20, 16, 52, y < top ? 90 : 160] : inn[k] ? A.concat(255) : m[k] ? B.concat(255) : big[k] ? [14, 10, 34, 255] : [0, 0, 0, 0]; for (i = 0; i < 4; i++) P.data[k * 4 + i] = c[i]; } q.putImageData(P, 0, 0);
    var lx = X + (day === 1 || day === 4 ? 4 : -2), lw = w - (day === 1 || day === 4 ? 8 : -4), R0 = function (c, x, y, w, h) { q.fillStyle = c; q.fillRect(x, y, w, h); }; R0("#0e0a22", lx - 2, Y - 2, lw + 4, 11); R0(RIM[day][1], lx, Y, lw, 7); R0(RIM[day][0], lx, Y + 5, lw, 2);
    var f = document.createElement("canvas"), o = q; f.width = W; f.height = H; q = f.getContext("2d"); R0("rgba(255,255,255,.62)", X + 6, Y + 36, 3, h - 72); R0("rgba(255,255,255,.62)", X + 6, Y + h - 30, 3, 6); R0("rgba(255,255,255,.28)", X + w - 9, Y + 40, 2, h - 84);
    return (pre[key] = [fit(a, W, H), fit(f, W, H)]);
  }
  function drawn(key, w, h, f) { if (pre[key]) return pre[key]; var c = document.createElement("canvas"), q; c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); q = c.getContext("2d"); q.scale(s, s); f(q); return (pre[key] = c); }
  function rrect(q, x, y, w, h, r, c) { q.fillStyle = c; q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); q.fill(); }
  function qm(z) { return drawn("qm" + z, z, z, function (q) { rrect(q, 1, 1, z - 2, z - 2, 9, "#0e0a22"); rrect(q, 3, 3, z - 6, z - 6, 7, "#565c8c"); rrect(q, 3, 3, z - 6, z / 2 - 3, 7, "#7078b0"); q.font = "900 " + z * 0.66 + "px 'Rajdhani',system-ui,sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.lineJoin = "round"; q.lineWidth = 4; q.strokeStyle = "#1e183c"; q.strokeText("?", z / 2, z / 2 + 2); q.fillStyle = "#fff0be"; q.fillText("?", z / 2, z / 2 + 2); }); }
  function corkpic() { return drawn("cork", 34, 20, function (q) { rrect(q, 0, 0, 34, 20, 4, "#1e1006"); rrect(q, 2, 2, 30, 16, 3, "#d69e54"); q.fillStyle = "#a87034"; q.fillRect(2, 12, 30, 5); q.fillStyle = "#efc07c"; q.fillRect(5, 4, 24, 3); }); }
  function icepic(w, h) { return drawn("ic" + w + "," + h, w + 28, h + 24, function (q) { var W = w + 28, H = h + 24; rrect(q, 1, 1, W - 2, H - 2, 11, "#14325f"); rrect(q, 3, 3, W - 6, H - 6, 9, "#e0f6ff"); q.globalCompositeOperation = "destination-out"; rrect(q, 6, 6, W - 12, H - 12, 7, "#000"); q.globalCompositeOperation = "source-over"; rrect(q, 6, 6, W - 12, H - 12, 7, "rgba(140,206,246,.66)"); q.strokeStyle = "rgba(255,255,255,.92)"; q.lineWidth = 3; [[11, 16, 25, 48], [W - 12, 34, W - 22, 68], [13, H - 54, 24, H - 26], [W - 10, H - 96, W - 20, H - 66]].forEach(function (a) { q.beginPath(); q.moveTo(a[0], a[1]); q.lineTo(a[2], a[3]); q.stroke(); }); }); }
  function arrow() { return drawn("arrow", 30, 22, function (q) { var i; q.fillStyle = "#0e0a22"; for (i = 0; i < 7; i++) q.fillRect(i * 2, i * 3 - (i ? 1 : 0), 30 - i * 4, 5); q.fillStyle = "#ffe27a"; for (i = 0; i < 6; i++) q.fillRect(3 + i * 2, 2 + i * 3, 24 - i * 4, 3); }); }
  var cim = new Image(); (function () { var d = document.createElement("div"); d.innerHTML = CORE; d.firstChild.setAttribute("width", 96); d.firstChild.setAttribute("height", 96); cim.src = "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(d.firstChild)); })();

  // ── 통 자리. 통이 늘면 알아서 다시 놓는다
  function lay(n) {
    var two = !tr && (day > 2 || n > 7), z = two || tr ? (tr ? 34 : 36) : day === 1 ? 44 : 38, w = z + [0, 5, 5, 7, 8][day], step = two || tr ? z - 3 : day === 2 ? 44 : z - 3, h = step * CAP + (day === 1 || day === 4 ? (two || tr ? 32 : 38) : day === 2 ? (two || tr ? 26 : 30) : 24), a = two ? Math.ceil(n / 2) : n, o = [], i;
    for (i = 0; i < n; i++) { var r = i >= a ? 1 : 0, c = r ? n - a : a, p = Math.min(tr ? 74 : (two ? 85 : 60.5) * Math.min(1.3, VW / 375), (VW - (tr ? 20 : 8)) / Math.max(c, r ? a - 1 : 1)), k = i - r * a; o.push({ x: VW / 2 + (k - (c - 1) / 2) * p, b: two ? (r ? 456 : 250) : tr ? 243 : 366, z: z, w: w, h: h, st: step, p: p }); } return o;
  }
  function top(t) { return L.P[t].b - L.P[t].h; }
  function slot(t, i) { var p = L.P[t]; return [p.x, p.b - p.z / 2 - 7 - i * p.st]; }
  function where1(t, i, o) { // 크리스탈이 지금 보이는 자리
    var a = slot(t, i), m = o.mv, u; if (m) { var q = clamp((clk - m.t0) / m.d); if (q >= 1) { if (!m.land) { m.land = clk; } u = (clk - m.land) / 150; if (u >= 1) o.mv = null; else a[1] -= 0; return a; } if (q <= 0) return [m.x, m.y]; var pk = Math.min(m.pk, top(t) - L.P[t].z * 0.55), kx = io(clamp((q - 0.16) / 0.54)); return [m.x + (a[0] - m.x) * kx, q < 0.4 ? m.y + (pk - m.y) * out(q / 0.4) : pk + (a[1] - pk) * Math.pow(clamp((q - 0.52) / 0.48), 1.8)]; }
    if (t === L.sel) { u = V[t].length - 1; var y = Math.max(66, top(t) - L.P[t].z / 2 - 7); if (i === u) a[1] += (y - a[1]) * L.up + (2 * Math.sin(clk / 260)) * L.up; else if (u - i < L.many) a[1] -= 4 * L.up; } if (L.nope && L.nope.t === t && i === V[t].length - 1) a[0] += 5 * Math.sin(L.nope.q * 19) * (1 - L.nope.q); return a;
  }
  function morph(gap, drop) { // 보이는 것을 저장된 것과 맞춘다: 자리가 바뀐 크리스탈만 날아간다
    var T = Z.T, pool = [], n = 0; while (V.length < T.length) V.push([]);
    T.forEach(function (t, k) { var i = 0; while (i < t.length && i < V[k].length && V[k][i].g === +t[i]) i++; for (var j = V[k].length - 1; j >= i; j--) { var p = where1(k, j, V[k][j]); pool.push({ o: V[k][j], p: p, pk: top(k) - L.P[k].z * 0.55 }); } V[k].length = i; });
    L.sel = -1; L.up = 0; T.forEach(function (t, k) { for (var i = V[k].length; i < t.length; i++) { var f = -1, x; pool.some(function (a, j) { if (a.o.g === +t[i]) { f = j; return true; } }); x = f < 0 ? { o: { g: +t[i] }, p: [L.P[k].x, -30 - 10 * i], pk: -30 } : pool.splice(f, 1)[0]; V[k].push(x.o); x.o.mv = { x: x.p[0], y: x.p[1], pk: x.pk, t0: clk + n * (gap || 0), d: drop || 300 }; n++; } }); return n;
  }
  function seat() { var n = lay(Z.T.length), a = L.P.slice(); if (a.length === n.length) { L.P = n; return; } n.forEach(function (p, i) { if (!a[i]) a[i] = Object.assign({}, p, { b: VH + p.h + 20 }); }); L.P = a.map(function (p) { return Object.assign({}, p); }); at(0, 360, function (q) { n.forEach(function (p, i) { for (var k in p) L.P[i][k] = a[i][k] + (p[k] - a[i][k]) * out(q); }); }, function () { L.P = lay(Z.T.length); }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function calm() { Z = clone(S); L.P = lay(Z.T.length); V = Z.T.map(function (t) { return t.split("").map(function (c) { return { g: +c }; }); }); L.sel = -1; L.up = 0; L.sx = 0; L.flip = {}; L.nope = L.bat = L.fay = L.fall = L.thaw = null; corks(); }
  function corks() { L.cork = {}; Z.T.forEach(function (t, i) { if (R.full(t)) L.cork[i] = 1; }); L.dn = Z.done.length; L.pd = Z.paid; }

  // ── 그리기
  var FX = { gather: [79, 74, 10, 40, 37, 30], boom: [83, 81, 8, 41, 39, 50], fade: [77, 59, 12, 38, 42, 46], pillar: [73, 154, 14, 34, 144, 48], goal: [104, 104, 15, 52, 104, 45] };
  function fx(n, x, y, k) { if (L.fx.length > 6) L.fx.shift(); L.fx.push({ n: n, x: x, y: y, k: k || 1, t0: clk }); }
  function spr(n, i, x, y, k) { var a = FX[n], q = s * k * 1.35; g.imageSmoothingEnabled = false; g.drawImage(ctx.img("fx_" + n), i * a[0], 0, a[0], a[1], Math.round(x * s - a[3] * q), Math.round(y * s - a[4] * q), Math.round(a[0] * q), Math.round(a[1] * q)); g.imageSmoothingEnabled = true; }
  function pic(c, x, y, k, rot, al) { // 가운데 자리에
    if (al != null) g.globalAlpha = al; if (rot || (k && k !== 1)) { g.save(); g.translate(x * s, y * s); if (rot) g.rotate(rot); if (k && k !== 1) g.scale(k, k); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else g.drawImage(c, Math.round(x * s - c.width / 2), Math.round(y * s - c.height / 2)); if (al != null) g.globalAlpha = 1;
  }
  function glow(x, y, r, col, a) { var G = g.createRadialGradient(x * s, y * s, 2 * s, x * s, y * s, r * s); G.addColorStop(0, "rgba(" + col + "," + a + ")"); G.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = G; g.fillRect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s); }
  function rays(x, y, a, col) { g.save(); g.translate(x * s, y * s); g.rotate(clk / 4200); for (var j = 0; j < 12; j++) { var t = (j * Math.PI) / 6, w = j % 2 ? 0.09 : 0.16, r = (j % 2 ? 190 : 250) * s, G = g.createRadialGradient(0, 0, 10 * s, 0, 0, r); G.addColorStop(0, "rgba(" + (col || "255,226,140") + "," + 0.62 * a + ")"); G.addColorStop(1, "rgba(" + (col || "255,190,80") + ",0)"); g.fillStyle = G; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t - w) * r, Math.sin(t - w) * r); g.lineTo(Math.cos(t + w) * r, Math.sin(t + w) * r); g.fill(); } g.restore(); }
  var MAPS = {}; function map() { var n = "m" + ["", "07", "03", "08", "34"][day] + (tr ? "_l" : "_p"), i = MAPS[n]; if (!i) { i = MAPS[n] = new Image(); i.onload = function () { i.ok = 1; L.dirty = 1; draw(); }; i.src = ctx.url("m").replace(/m07_p\.png/, n + ".png"); } return i.ok ? i : day === 1 && !tr ? ctx.img("m") : null; }
  function back1() { L.dirty = 0; var im = map(), W = c1.width, H = c1.height; g1.fillStyle = "#0d0b26"; g1.fillRect(0, 0, W, H); if (im) { var k = Math.max(W / im.width, H / im.height); g1.imageSmoothingEnabled = false; g1.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) * (tr ? 0.7 : 0.55), im.width * k, im.height * k); } g1.fillStyle = "rgba(10,8,36,.46)"; g1.fillRect(0, 0, W, H); }
  function motes() { var c = [null, "rgba(255,190,240,.8)", "rgba(150,255,226,.85)", "rgba(255,255,255,.95)", "rgba(255,220,130,.8)"][day]; for (var j = 0; j < 9; j++) { var t = clk / (day === 3 ? 7000 : 11000) + j * 0.618, y = (t * (1 + (j % 3) * 0.2)) % 1, x = (j * 0.377 + 0.03 * Math.sin(t * 9 + j)) % 1, z = 1.6 + (j % 3) * 0.7; g.globalAlpha = Math.sin(y * Math.PI); g.fillStyle = c; g.fillRect(Math.round(x * VW * s), Math.round((day === 3 ? y : 1 - y) * VH * s), Math.ceil(z * s), Math.ceil(z * s)); } g.globalAlpha = 1; }
  function num(n, x, y, z, col, al) { g.font = "900 " + z * s + "px 'Rajdhani','Noto Sans KR',system-ui,sans-serif"; g.textAlign = al || "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 4.5 * s; g.strokeStyle = "#0b0a20"; g.strokeText(n, x * s, y * s); g.fillStyle = col; g.fillText(n, x * s, y * s); }
  function star5(x, y, h, a) { pic(item("star", h), x, y, 1, 0, a); }
  function gem(o, x, y, z, hid, f, m) { // f = 물음표가 뒤집히는 정도
    var c = hid && (f == null || f < 0.5) ? qm(z - 3) : item(o.g, z - 1), k = f == null ? 1 : Math.abs(1 - 2 * f), gold = o.g === Z.gold && (!hid || f >= 0.5) && !L.logo; if (gold && !L.lite) glow(x, y, z * 0.85, "255,216,90", 0.95 * g.globalAlpha); var a = g.globalAlpha;
    if (m && m.land) { var u = clamp((clk - m.land) / 150), q = 0.12 * Math.sin(u * Math.PI); g.save(); g.translate(x * s, (y + z / 2) * s); g.scale(1 + q, 1 - q); g.drawImage(c, -c.width / 2, -z * s / 2 - c.height / 2); g.restore(); } else if (k < 1) { g.save(); g.translate(x * s, y * s); g.scale(Math.max(0.05, k), 1); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else pic(c, x, y);
    if (gold) { star5(x + z * 0.36, y - z * 0.34, 13, a); g.globalAlpha = a; { var w = ((clk / 1500 + x * 0.013 + y * 0.004) % 1) * 3; if (w < 1) { star5(x - z * 0.24, y + z * 0.1 - 6 * w, 9, a * Math.sin(w * Math.PI)); g.globalAlpha = a; } } }
  }
  function halo(p, col, a) { g.save(); g.translate(p.x * s, 0); g.scale(0.42, 1); g.translate(-p.x * s, 0); glow(p.x, p.b - p.h / 2, p.h * 0.7, col, a); g.restore(); }
  function tubes() {
    var on = L.sel >= 0 && !L.logo, TG = on ? R.targets(S, L.sel) : [], late = [];
    L.P.forEach(function (p, t) { if (!V[t]) return; var c = glass(Math.round(p.w), Math.round(p.h)), x = Math.round(p.x * s - c[0].width / 2), y = Math.round((p.b - p.h - 8) * s), hit = TG.indexOf(t) >= 0, a = !on || hit || t === L.sel ? 1 : 1 - 0.68 * L.up, bob = 2.5 * Math.sin(clk / 190);
      g.globalAlpha = a; g.fillStyle = "rgba(5,3,20,.55)"; g.beginPath(); g.ellipse(p.x * s, (p.b + 4) * s, (p.w / 2 + 12) * s, 6 * s, 0, 0, 7); g.fill(); if (hit) halo(p, "255,232,150", 0.95 * L.up); if (L.cork[t]) halo(p, "255,214,100", 0.6 * L.cork[t] * a);
      g.drawImage(c[0], x, y); V[t].forEach(function (o, i) { var w = where1(t, i, o); if (o.mv && !o.mv.land || t === L.sel && i === V[t].length - 1) { late.push([o, w, p.z]); return; } var f = L.flip[t]; g.globalAlpha = a; gem(o, w[0], w[1], p.z, i < Z.H[t] || (f && i < f.n), f && i < f.n && i >= Z.H[t] ? f.q : null, o.mv); }); g.globalAlpha = a; g.drawImage(c[1], x, y);
      if (day === 4) { star5(p.x, p.b + 1, 20, a); } g.globalAlpha = a;
      if (L.cork[t]) { var k = L.cork[t]; pic(corkpic(), p.x, p.b - p.h - 4 - 46 * (1 - k) * (1 - k), 1, 0, clamp(k * 3) * a); } g.globalAlpha = 1;
      if (hit) { g.lineWidth = 3 * s; g.globalAlpha = L.up; pic(arrow(), p.x, p.b - p.h - 20 + bob, 1, 0, L.up); }
      var ic = Z.ice === t || (L.thaw && L.thaw.t === t) ? 1 : 0, sh = L.nope && L.nope.t === t && ic ? 4 * Math.sin(L.nope.q * 19) * (1 - L.nope.q) : 0; if (ic) { a *= L.thaw ? 1 - L.thaw.q : 1; pic(icepic(Math.round(p.w), Math.round(p.h)), p.x + sh, p.b - p.h / 2, 1, 0, a); pic(item("ice", 38), p.x + 20 + sh, p.b - 6, 1, 0, a); pic(item("ice", 26), p.x - 22 + sh, p.b - p.h + 4, 1, 0, a); } g.globalAlpha = 1;
    }); late.forEach(function (a) { gem(a[0], a[1][0], a[1][1], a[2], 0, null, a[0].mv); });
  }
  // 빛나는 종류를 몇째로 완성하느냐: 4 → 2 → 1. 다른 것을 먼저 완성하면 앞 칸이 떨어져 나간다
  function ladder() {
    var x0 = tr ? 110 : VW / 2 - 99.5, y = 25, i, v = [4, 2, 1], cur = Math.min(2, L.dn), h = 36, X = x0 + 24; rr2(x0 - 6, y - h / 2 - 3, 213, h + 6, "rgba(8,10,34,.86)", "#4a58b0"); L.lite = 0; gem({ g: Z.gold }, x0 + 17, y, 32);
    g.fillStyle = "#ffe27a"; for (i = 0; i < 4; i++) g.fillRect((x0 + 38 + i * 1.6) * s, (y - 6 + i * 1.6) * s, 2 * s, (12 - i * 3.2) * s);
    for (i = 0; i < 3; i++) { var x = X + 24 + i * 53, won = L.pd === i + 1 || (L.pd > 3 && i === 2), on = L.pd ? won : i === cur, f = L.fall && L.fall.i === i ? L.fall.q : null, gone = !on && (L.pd || i < cur), k = on ? (1 + 0.035 * Math.sin(clk / 240)) + (L.hot && i === cur ? 0.25 * Math.sin(L.hot * Math.PI) : 0) : 0.9;
      g.save(); g.translate((x + 24) * s, y * s); g.scale(k, k); g.translate(-(x + 24) * s, -y * s); rr2(x, y - 16, 48, 32, on ? "#5a3f0c" : "#141a3c", on ? "#ffd75e" : "#39437c"); g.restore();
      if (gone && f == null) { g.globalAlpha = 0.28; } var dy = f == null ? 0 : 46 * f * f, r = f == null ? 0 : 0.5 * f; g.save(); g.translate((x + 24) * s, (y + dy) * s); g.rotate(r); g.scale(k, k); if (f != null) g.globalAlpha = 1 - 0.72 * f; if (cim.complete && cim.width) g.drawImage(cim, -21 * s, -11 * s, 22 * s, 22 * s); num(v[i], 12, 1, 23, on ? "#fff3c4" : "#c3cbf5"); g.restore(); g.globalAlpha = 1; }
    for (i = 0; i < 2; i++) { var px = VW - (tr || VW > 400 ? 85 : 47) + i * 25, d = i < L.bd, c = i === L.bd; g.save(); g.translate(px * s, y * s); g.rotate(0.7854); g.fillStyle = "#04060f"; g.fillRect(-9 * s, -9 * s, 18 * s, 18 * s); g.fillStyle = d ? "#fff3b8" : c ? "#ffe27a" : "#7f8bd8"; g.fillRect(-7 * s, -7 * s, 14 * s, 14 * s); g.fillStyle = d ? "#ffd75e" : "#141a3c"; g.fillRect(-5 * s, -5 * s, 10 * s, 10 * s); g.restore(); }
  }
  function rr2(x, y, w, h, c, e) { rrect(g, x * s, y * s, w * s, h * s, 5 * s, "#04060f"); rrect(g, (x + 1.5) * s, (y + 1.5) * s, (w - 3) * s, (h - 3) * s, 4 * s, e); rrect(g, (x + 3.5) * s, (y + 3.5) * s, (w - 7) * s, (h - 7) * s, 2.5 * s, c); }
  function draw() {
    if (!c1.width || !Z) return; if (L.dirty) back1(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c2.width, c2.height); g.imageSmoothingEnabled = true; g.globalAlpha = 1; motes();
    if (L.logo) { g.save(); tubes(); g.restore(); g.fillStyle = "rgba(8,6,30,.5)"; g.fillRect(0, 0, c2.width, c2.height); var cy = VH * 0.47, rx = tr ? 230 : 118, ry = tr ? 52 : 74; glow(VW / 2, cy, tr ? 120 : 150, "150,130,255", 0.4); for (var i = 0; i < 6; i++) { var a = (clk / 2600) + i * 1.047, x = VW / 2 + rx * Math.cos(a), y = cy + ry * Math.sin(a), k = 0.82 + 0.2 * Math.sin(a); pic(item(i, 66), x, y, k); } star5(VW / 2 - 36, cy - 20, 20, 0.8); star5(VW / 2 + 40, cy + 18, 16, 0.7); star5(VW / 2, cy, 40, 1); }
    else { g.save(); g.translate(L.sx * s, 0); tubes(); g.restore(); ladder(); }
    if (L.chest) { var h = L.chest; pic(item("chest", 46), h.x, h.y - 26 * out(h.q), back(clamp(h.q * 1.6)) || 0.01, 0, clamp((1 - h.q) * 5 + (h.q < 1 ? 0 : 0))); }
    L.bits.forEach(function (b) { var t = (clk - b.t0) / 1000; g.globalAlpha = clamp(1.6 - t * 3.2); g.fillStyle = b.c; var z = b.z * s; g.fillRect((b.x + b.vx * t) * s - z / 2, (b.y + b.vy * t + 260 * t * t) * s - z / 2, z, z); }); g.globalAlpha = 1; L.bits = L.bits.filter(function (b) { return clk - b.t0 < 480; });
    if (L.bat) { var b = L.bat; g.save(); g.translate(b.x * s, b.y * s); g.scale(b.d, 1 + 0.12 * Math.sin(clk / 55)); pic(item("bat", 84), 0, 0); g.restore(); }
    if (L.dim) { g.fillStyle = "rgba(6,4,18," + L.dim.toFixed(3) + ")"; g.fillRect(0, 0, c2.width, c2.height); } if (L.rays) rays(L.rx, L.ry, L.rays, "");
    if (L.fay) { var f = L.fay, fy = f.y + (4 * Math.sin(clk / 300)); glow(f.x, fy, 60, "255,236,170", 0.55 * f.a); pic(item("fay", f.z), f.x, fy, 1, 0, f.a); }
    if (L.big) spr("goal", L.big.goal, L.big.x, L.big.y, 1.15);
    L.fx = L.fx.filter(function (f) { var q = Math.floor((clk - f.t0) / FX[f.n][5]); if (q >= FX[f.n][2]) return false; if (q >= 0) spr(f.n, q, f.x, f.y, f.k); return true; });
  }
  var COL = ["#fff6d6", "#ffd35c", "#e8a94a", "#fffdf2", "#c97b2a"];
  function burst(x, y, n, cols) { for (var i = 0; i < n; i++) { var a = (i / n) * 6.28 + x; L.bits.push({ x: x, y: y, vx: Math.cos(a) * (70 + (i % 3) * 38), vy: Math.sin(a) * 80 - 90, c: (cols || COL)[i % (cols || COL).length], z: 4 + (i % 3) * 2, t0: clk }); } while (L.bits.length > 12) L.bits.shift(); }
  function lock(on) { busy = on; if (!on) { if (mode === "play") set("play"); } c2.classList.toggle("is-busy", !!on); }

  // ── 누르기
  function press(e) {
    if (end || !ctx.started || S.end || mode !== "play" || !hp.classList.contains("hidden")) return; if (busy) return; var b = c2.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * VW, y = ((e.clientY - b.top) / b.height) * VH, t = -1, m = 1e9;
    L.P.forEach(function (p, i) { var d = Math.abs(p.x - x); if (d <= Math.max(p.p / 2, 24) && y > p.b - p.h - 44 && y < p.b + 16 && d + (y < p.b - p.h ? 20 : 0) < m) { m = d + (y < p.b - p.h ? 20 : 0); t = i; } }); if (t < 0) { drop(); return; } tap(t);
  }
  function drop() { L.sel = -1; L.up = 0; }
  function nope(t) { var n = (L.nope = { t: t, q: 0 }); at(0, 320, function (q) { n.q = q; }, function () { if (L.nope === n) L.nope = null; }); }
  function pick(t) { if (!R.targets(S, t).length) { drop(); nope(t); return; } L.sel = t; L.many = R.many(S, t); L.up = 0; at(0, 110, function (q) { if (L.sel === t) L.up = Math.max(L.up, out(q)); }); }
  function tap(t) {
    var a = L.sel; if (a === t) return drop(); if (a >= 0 && R.fits(S, a, t)) return go(a, t); if (t === S.ice) { drop(); nope(t); burst(L.P[t].x, top(t) + 30, 4, ICE); return; } if (!R.lift(S, t)) { if (a >= 0) { drop(); nope(a); } return; } pick(t);
  }
  var ICE = ["#ffffff", "#c8ecff", "#7cc4f4"];
  function go(a, b) { var H = S.H.slice(), ice = S.ice, ev = R.move(S, a, b, ctx.rand); if (!ev) return; keep(ev); var bd = ev.filter(function (e) { return e.t === "board"; })[0], pr = ev.filter(function (e) { return e.t === "prank"; })[0], z = clone(S); if (bd) { z = Object.assign({}, Z, { T: bd.T, done: bd.done, H: H.slice() }); } else { z.H = H.concat(z.H.slice(H.length)); z.ice = ice; if (pr) z.T = undo1(S.T, pr); if (z.T.length > H.length) z.T = z.T.slice(0, H.length); } Z = z; morph(50); set("play"); show(ev, H); }
  function undo1(T, p) { T = T.slice(); var a = T[p.a], b = T[p.b]; T[p.a] = a.slice(0, -1) + b.slice(-1); T[p.b] = b.slice(0, -1) + a.slice(-1); return T; }
  function show(ev, H) {
    var t = 300 + ((ev[0] && ev[0].n) || 1) * 50, n = 0; ev.forEach(function (e) {
      if (e.t === "show") at(e.a === ev[0].a ? 150 : t, 1, null, function () { var f = (L.flip[e.a] = { n: H[e.a], q: 0 }); Z.H[e.a] = ev.some(function (v) { return v.t === "done" && v.a === e.a; }) ? 0 : Math.min(Z.H[e.a], H[e.a] - 1); at(0, 260, function (q) { f.q = q; }, function () { if (L.flip[e.a] === f) delete L.flip[e.a]; }); });
      else if (e.t === "done") { at(t, 1, null, function () { done(e); }); t += 260; }
      else if (e.t === "gold") { var g0 = e, tg = t; at(tg, 1, null, function () { L.pd = S.paid || L.pdn; gold(g0); }); L.pdn = e.kind === "core4" ? 1 : e.kind === "core2" ? 2 : 3; t += 620; }
      else if (e.t === "thaw") { var h = { t: e.a, q: 0 }; at(t, 1, null, function () { L.thaw = h; Z.ice = -1; fx("boom", L.P[h.t].x, L.P[h.t].b - L.P[h.t].h / 2, 1.5); burst(L.P[h.t].x, L.P[h.t].b - L.P[h.t].h * 0.6, 12, ICE); }); at(t, 380, function (q) { h.q = q; }, function () { if (L.thaw === h) L.thaw = null; }); t += 200; }
      else if (e.t === "treasure") { at(t + 60, 1, null, function () { chest(e); }); t += 760; }
      else if (e.t === "prank") { lock(1); at(t + 80, 1, null, function () { prank(e); }); }
      else if (e.t === "ask") { lock(1); at(t + 380, 1, null, picks); }
      else if (e.t === "free") { lock(1); at(t + (ev.some(function (v) { return v.t === "prank"; }) ? 1500 : 200), 1, null, gift); }
      else if (e.t === "lose") { lock(1); at(t + 300, 1, null, lose); }
      else if (e.t === "board") { lock(1); at(t + 300, 1, null, cheer); at(t + 900, 1, null, next); }
      else if (e.t === "end") { lock(1); at(t + 300, 1, null, cheer); at(t + 850, 1, null, finish); }
    });
  }
  function done(e) { // 마개가 닫히고 별이 튄다. 빛나는 종류가 아니면 앞 칸이 떨어진다
    if (!R.full(Z.T[e.a])) return; var p = L.P[e.a], i = Math.min(2, L.dn), lost = !L.pd && e.g !== Z.gold; at(0, 240, function (q) { L.cork[e.a] = Math.max(0.01, back(q)); }, function () { L.cork[e.a] = 1; }); burst(p.x, p.b - p.h, 8); fx("gather", p.x, p.b - p.h / 2, 1.3);
    if (lost && i < 2) { var f = { i: i, q: 0 }; at(180, 420, function (q) { L.fall = f; f.q = q; }, function () { if (L.fall === f) L.fall = null; }); at(200, 1, null, function () { L.dn = Z.done.length; }); at(260, 320, function (q) { L.hot = q; }, function () { L.hot = 0; }); } else if (lost) L.dn = Z.done.length;
  }
  function gold(e) { var p = L.P[e.a], y = Math.max(74, p.b - p.h - 26), big = e.kind === "core4" ? 2 : 1; fx("pillar", p.x, p.b, big > 1 ? 1.5 : 1.1); if (big > 1) fx("boom", p.x, y, 1.8); at(0, 320, function (q) { L.hot = q; }, function () { L.hot = 0; }); prize(e.r, p.x, y, big); at(780, 1, null, function () { pz.classList.add("hidden"); fly(e.r, p.x, y); }); }
  function chest(e) { var a = slot(e.a, Math.max(0, Math.min(e.i, V[e.a].length))), big = e.kind === "core6" ? 2 : 1, h = (L.chest = { x: a[0], y: a[1] - 20, q: 0 }), y = Math.max(74, a[1] - 78); fx("gather", a[0], a[1], 1.4); at(0, 720, function (q) { h.q = q; }, function () { if (L.chest === h) L.chest = null; }); at(200, 1, null, function () { if (big > 1) fx("boom", a[0], y, 1.8); prize(e.r, a[0], y, big); }); at(860, 1, null, function () { pz.classList.add("hidden"); fly(e.r, a[0], y); }); }
  function prank(e) { // 장난꾼이 날아와 두 통의 맨 위를 바꾸고 달아난다
    var A = L.P[e.a], B = L.P[e.b], x = (A.x + B.x) / 2, y = Math.max(66, Math.min(A.b - A.h, B.b - B.h) - 26), b = (L.bat = { x: -60, y: y - 30, d: 1 }); at(0, 420, function (q) { b.x = -60 + (x + 60) * out(q); b.y = y - 30 + 22 * Math.sin(q * 6); });
    at(440, 1, null, function () { Z.T = S.T.slice(0, Z.T.length); morph(0, 520); burst(x, y, 6, ["#c9a2ff", "#7c4fd0", "#2b1650"]); }); at(980, 420, function (q) { b.x = x + (VW + 70 - x) * q * q; b.y = y - 30 * q; }, function () { L.bat = null; if (!S.ask) lock(0); });
  }
  function gift() { var n = S.T.length - 1; L.fay = { x: VW / 2, y: -40, z: 60, a: 1 }; at(0, 380, function (q) { L.fay.y = -40 + 112 * out(q); }); at(380, 1, null, grow); at(1000, 300, function (q) { L.fay.a = 1 - q; }, function () { L.fay = null; lock(0); }); }
  function grow() { Z = clone(S); while (V.length < Z.T.length) V.push([]); seat(); at(300, 1, null, function () { var p = L.P[L.P.length - 1]; fx("gather", p.x, p.b - p.h / 2, 1.6); burst(p.x, p.b - p.h, 8); }); }
  function cheer() { L.P.forEach(function (p, i) { if (L.cork[i] && i < 6) fx("gather", p.x, p.b - p.h * 0.6, 1); }); L.bd = S.end ? 2 : 1; }
  function next() { at(0, 260, function (q) { L.sx = -VW * 1.1 * q * q; }, function () { deal(); }); }
  function deal() { calm(); V = Z.T.map(function () { return []; }); L.bd = S.p; var n = morph(22, 420); at(420 + n * 22, 1, null, function () { lock(0); }); set("play"); } // 크리스탈이 위에서 쏟아져 들어간다

  // ── 요정: 빈 통 하나 / 코어 1
  function picks() {
    lock(0); L.askAt = clk; pz.classList.add("hidden"); set("pick"); var f = (L.fay = { x: VW / 2, y: -40, z: tr ? 52 : 84, a: 1 }); at(0, 360, function (q) { L.dim = 0.62 * q; f.y = -40 + (tr ? 70 : 122) * out(q); });
    gf.innerHTML = '<button type="button" aria-label="' + ctx.t("g_tube") + '"><canvas></canvas></button><button type="button" aria-label="' + ctx.t("g_core") + '"><i>' + CORE + "</i><b>1</b></button>"; gf.classList.remove("hidden", "is-off"); var c = gf.querySelector("canvas"), G = glass(48, 150); c.width = G[0].width; c.height = G[0].height; var q = c.getContext("2d"); q.drawImage(G[0], 0, 0); q.drawImage(G[1], 0, 0); if (day === 4) { var z = item("star", 20); q.drawImage(z, c.width / 2 - z.width / 2, c.height - z.height); }
    [].forEach.call(gf.children, function (b, i) { b.onclick = function () { pickOne(b, i); }; });
  }
  function pickOne(b, i) { if (busy || !S.ask || gf.classList.contains("is-off")) return; lock(1); gf.classList.add("is-off"); b.classList.add("on"); var ev = keep(R.choose(S, i === 0, ctx.rand)), f = L.fay, r = b.getBoundingClientRect(), a = st.getBoundingClientRect(), x = ((r.left + r.width / 2 - a.left) / SW) * VW, y = ((r.top + r.height / 2 - a.top) / SW) * VW; if (ev[0].r) at(200, 1, null, function () { fly(ev[0].r, x, y); });
    at(260, 260, function (q) { L.dim = 0.62 * (1 - q); if (f) f.a = 1 - q; }, function () { gf.classList.add("hidden"); L.dim = 0; L.fay = null; set("play"); if (i === 0) { grow(); at(420, 1, null, function () { if (S.end) lose(); else lock(0); }); } else if (S.end) lose(); else if (ev[1]) gift(); else lock(0); }); }

  function prize(r, x, y, big) { if (!r || !r.length) return; pz.className = "pz is-" + big; pz.style.left = (Math.min(VW - 56, Math.max(56, x)) / VW) * 100 + "%"; pz.style.top = (Math.max(34, y) / VH) * 100 + "%"; pz.innerHTML = r.map(function (q) { return "<span>" + q.icon + "<b>" + (q.amount || 1).toLocaleString() + "</b></span>"; }).join(""); }

  // ── 정해진 것을 먼저 저장하고, 받을 보상을 알린 뒤에 보여 준다. 수량은 돌려받은 것만 쓴다
  function where(x, y) { return { x: st.offsetLeft + (x / VW) * SW, y: st.offsetTop + (y / VW) * SW }; }
  function keep(ev) { ctx.save(S); ev.forEach(function (e) { if (e.kind) e.r = ctx.give(e.name, e.kind, { at: where(e.a == null ? VW / 2 : L.P[e.a].x, e.a == null ? VH / 2 : top(e.a)) }) || []; }); if (S.end === "lose") ctx.fail(); return ev; }

  // ── 버튼
  function set(m) {
    mode = m; var play = m === "play", h = m === "start" ? "<span>" + ctx.t("start") + '</span><i><img src="' + ctx.url("key") + '" alt="">1</i>' : play ? "<span>" + ctx.t("undo") + "</span>" : m === "off" && end === "win" ? '<img src="' + ctx.url("ic_ok") + '" alt="' + ctx.t("clear") + '">' : "<span>" + ctx.t(m === "off" ? "ok" : m) + "</span>";
    btn.classList.toggle("is-gold", m === "take"); btn.disabled = m === "off" || m === "pick" || (play && (!S.hist.length || !!S.end)); b2.classList.toggle("hidden", !play); b2.disabled = !S.mv || !!S.end; count(); if (btn.__h !== h) btn.innerHTML = btn.__h = h;
  }
  function count() { var n = Math.max(0, S.lf); tm.classList.toggle("hidden", mode === "start"); tm.classList.toggle("is-low", n <= 5); var h = "<span>" + ctx.t("moves") + "</span><b>" + n + "</b>"; if (tm.__h !== h) tm.innerHTML = tm.__h = h; } // 판 위의 남은 횟수
  function rewind(f) { if (busy) return; if (mode !== "play" || !f(S)) return; TL = []; pz.classList.add("hidden"); L.bits = []; L.flip = {}; L.fall = L.thaw = L.chest = L.nope = null; L.hot = 0; ctx.save(S); Z = clone(S); L.P = lay(Z.T.length); morph(f === R.reset ? 16 : 40, 260); corks(); set("play"); draw(); }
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
    lock(1); set("play"); L.bd = 2; var t = 100, x = VW / 2, y = VH * (tr ? 0.78 : 0.66);
    at(t, 360, function (q) { var v = q < 0.62 ? 1 - Math.pow(q / 0.62, 2) : Math.sin(((q - 0.62) / 0.38) * Math.PI) * 0.09; L.dim = 0.6 * q; L.big = { goal: 0, x: x, y: y - v * 320 }; }, function () { fx("boom", x, y - 20, 1.6); });
    at(t + 500, 680, function (q) { L.big = { goal: Math.min(14, 1 + Math.floor(q * 14)), x: x, y: y }; L.rx = x; L.ry = y - 60; L.rays = clamp(q * 1.6); }); at(t + 760, 1, null, function () { fx("boom", VW * 0.2, VH * 0.3, 1); fx("boom", VW * 0.8, VH * 0.26, 1); }); at(t + 760, 1, null, win); at(t + 1400, 1, null, function () { lock(0); });
  }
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
  function shown() { calm(); L.bd = 2; L.dim = 0.6; L.rays = 1; L.rx = VW / 2; L.big = { goal: 14, x: VW / 2, y: VH * (tr ? 0.78 : 0.66) }; L.ry = L.big.y - 60; } // 이미 끝난 판을 다시 열었을 때
  function take() { var a = st.getBoundingClientRect(), p = [].map.call(ov.querySelectorAll(".rew>span"), function (e) { var b = e.getBoundingClientRect(); return [((b.left - a.left + 16) / SW) * VW, ((b.top - a.top + b.height / 2) / SW) * VW]; }); ov.classList.add("hidden"); rew.forEach(function (r, i) { fly([r], p[i][0], p[i][1]); }); set("off"); ctx.done(); }
  function lose() { lock(1); ctx.fail(); end = "lose"; L.dim = 0.4; set("ok"); ctx.lost(ov, S.why, btn); }

  // ── 시작
  function begin() { TL = []; calm(); L.bd = S.p; L.logo = 0; L.dim = 0; set("play"); if (S.end === "lose") return lose(); if (S.end) return finish(); if (S.ask) return picks(); lock(0); }
  function start() { if (!ctx.start()) return; ctx.save(S); lock(1); L.dim = 0; L.logo = 0; deal(); }

  // ── 도움말
  function help(on) {
    hp.classList.toggle("hidden", !on); if (!on) return; var P = s; s = 2; var I = function (k, f) { var key = k + ",42", c = f ? f() : cut(k), d = document.createElement("canvas"); d.width = d.height = 92; var q = d.getContext("2d"), z = Math.min(84 / c.width, 84 / c.height); q.imageSmoothingEnabled = !!f; q.drawImage(c, 46 - (c.width * z) / 2, 46 - (c.height * z) / 2, c.width * z, c.height * z); return '<img src="' + d.toDataURL() + '" alt="">'; }, row = function (k, i) { return "<div>" + i + "<span><b>" + ctx.t("n_" + k) + "</b>" + ctx.t("d_" + k) + "</span></div>"; }, keepPre = pre; pre = {};
    hp.innerHTML = "<header>" + ctx.t("help") + '<button type="button" aria-label="' + ctx.t("close") + '"></button></header><p>' + ctx.t("h_top") + "</p>" + "<div><img src='" + ctx.url("goal") + "' alt=''><span><b>" + ctx.t("n_clear") + "</b>" + ctx.t("d_clear") + "</span></div>" + row("gold", I("star")) + row("fay", I("fay")) + "<h4>" + ctx.t("h_ev") + "</h4>" + row("trs", I("chest")) + row("bat", I("bat")) + row("qm", I("", function () { return qm(40); })) + row("ice", I("ice")) + "<p class='ft'>" + ctx.t("h_free") + "</p><p>" + ctx.t("h_undo") + "</p>"; pre = keepPre; s = P; hp.scrollTop = 0; [].forEach.call(hp.querySelectorAll("p,div>span"), function (e) { var n = e.lastChild, i; if (!n || n.nodeType !== 3 || n.data.length < 9) return; i = document.createElement("span"); i.style.whiteSpace = "nowrap"; i.textContent = n.data.slice(-4); n.data = n.data.slice(0, -4); e.appendChild(i); }); /* 마지막 줄에 한 글자만 남지 않게 끝 네 글자는 붙여 둔다 */ hp.querySelector("button").onclick = function () { help(false); };
  }
  ctx.on(qb, "click", function () { help(hp.classList.contains("hidden")); });
  ctx.on(c2, "pointerdown", function (e) { if (e.button > 0) return; if (mode === "play") e.preventDefault(); press(e); });
  ctx.on(btn, "click", function () { if (mode === "play") rewind(R.undo); else if (mode === "start") start(); else if (mode === "take") take(); else if (mode === "ok") ctx.next(); });
  ctx.on(b2, "click", function () { rewind(R.reset); });

  var tm = document.createElement("div"); tm.className = "rot-chip hidden"; st.appendChild(tm);
  ctx.onSize(function (w, h) {
    var wa = Math.min(w, (h - 58) * 0.8), hb = Math.min(h - 58, w / 2.9), ka = wa / 375, kb = (hb * 2.9) / 725, bw, bh; tr = kb > ka * 1.05; bw = Math.floor(tr ? hb * 2.9 : wa); bh = Math.floor(tr ? hb : wa / 0.8);
    tm.style.top = tr ? "5%" : "9.6%"; if (!tr) bw = Math.floor(Math.max(bw, Math.min(w, bh * 1.25))); VW = tr ? 725 : (469 * bw) / bh; VH = tr ? 250 : 469; SW = bw; st.style.width = bw + "px"; st.style.height = bh + "px"; act.style.width = Math.min(Math.max(bw, Math.min(w, 300)), 460) + "px"; box.classList.toggle("is-wide", tr);
    var d = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); s = (bw * d) / VW; pre = {}; [c1, c2].forEach(function (c) { c.width = Math.round(bw * d); c.height = Math.round(bh * d); }); if (Z) { L.P = lay(L.logo ? R.DAY[day].k + 2 : Z.T.length); if (L.fay && S.ask) { L.fay.y = tr ? 30 : 82; L.fay.z = tr ? 52 : 84; L.fay.x = VW / 2; } if (L.big) { L.big.x = L.rx = VW / 2; L.big.y = VH * (tr ? 0.78 : 0.66); L.ry = L.big.y - 60; } } L.dirty = 1; draw();
  });
  if (end) { if (end === "win") { shown(); title(""); } else { calm(); L.bd = S.p; L.dim = 0.4; } if (end === "win") set("off"); else { set("ok"); ctx.lost(ov, S.why, btn); } }
  else if (!ctx.started) { calm(); L.logo = 1; V = Z.T.map(function () { return []; }); Z.ice = -1; L.cork = {}; set("start"); } else { if (!old) ctx.save(S); begin(); }
  ctx.frame(tick); ctx.after(900, function () { st.classList.remove("is-in"); btn.classList.remove("is-in"); }); draw();
  var forced = false; return { force: function (k) { if (end || forced) return; forced = true; TL = []; L.fx = []; L.big = L.fay = L.bat = null; L.rays = L.dim = 0; [gf, pz].forEach(function (e) { e.classList.add("hidden"); }); calm(); L.logo = 0; if (k === "clear") { S.ask = false; S.end = "win"; finish(); } else lose(); } };
  }
});
})();
