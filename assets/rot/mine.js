// 로테이션 이벤트 미니게임 「지뢰찾기」(콘텐츠 03 §3-3 · 지시서 65). 버려진 광산에서 잠든 보스를 깨우지 않고 나머지 칸을 모두 연다
//  R = 규칙(화면 없음 · 자동 판 시험용) · create = 화면. 저장은 난수를 쓴 직후 · 보여 주기 전에 한다
(() => {
"use strict";
// ── 규칙
var R = (function () {
  var W = 8, H = 10, N = 80, COUNT = [11, 12, 13, 14], TURN = [[0.45], [0.33, 0.66], [0.33, 0.66], [0.25, 0.5, 0.75]], FLY = 4;
  function rock(day, i) { var r = Math.floor(i / W), c = i % W, y = r === 0 || r === 9, x = c === 0 || c === 7; return day === 2 ? (r === 4 || r === 5) && (c === 3 || c === 4) : day === 3 ? (r === 2 || r === 7) && (c === 2 || c === 5) : day === 4 ? (y && (c < 2 || c > 5)) || ((r === 1 || r === 8) && x) : false; }
  var NB = [], i, r, c, L; for (i = 0; i < N; i++) { L = []; for (r = -1; r < 2; r++) for (c = -1; c < 2; c++) { var a = Math.floor(i / W) + r, b = (i % W) + c; if ((r || c) && a >= 0 && a < H && b >= 0 && b < W) L.push(a * W + b); } NB.push(L); }
  // S = { day, at: 처음 연 칸(-1 = 아직), B: 보스, O: 연 칸, F: 깃발, hit: 깨운 보스, X: 칸 아래 숨은 것, C: 금 간 바닥, sh: 방패, bat: { at, left }, turn: 뒤척인 수, ask: 기다리는 요정, lamp, used: 이미 나온 것, end }
  function fresh(day) { return { day: day, at: -1, B: [], O: [], F: [], hit: [], X: {}, C: [], sh: 2, bat: null, turn: 0, ask: [], lamp: 0, used: [], n: 0, end: "" }; }
  function has(a, v) { return a.indexOf(v) >= 0; }
  function num(S, i) { var n = 0; NB[i].forEach(function (j) { if (has(S.B, j)) n++; }); return n; }
  function left(S) { var n = 0; for (var i = 0; i < N; i++) if (!rock(S.day, i) && !has(S.B, i) && !has(S.O, i) && !has(S.C, i)) n++; return n; }

  // 찍지 않고 풀기: 숫자 하나로 · 숫자 둘을 견주어 · 남은 보스 수로. mask = 가려진 숫자 · one = 확실히 안전한 칸을 처음 찾으면 멈춤
  function solve(S, mask, one, basic) {
    var st = new Uint8Array(N), nm = new Uint8Array(N), i, k, bs = new Uint8Array(N), left = S.B.length, open = 0; S.B.forEach(function (b) { bs[b] = 1; });
    for (i = 0; i < N; i++) { if (rock(S.day, i)) st[i] = 3; NB[i].forEach(function (j) { nm[i] += bs[j]; }); }
    S.C.forEach(function (j) { st[j] = 3; }); S.O.forEach(function (j) { st[j] = 1; }); S.hit.forEach(function (j) { st[j] = 2; left--; });
    for (i = 0; i < N; i++) if (st[i] === 0 && !bs[i]) open++;
    var safe = [], mines = [], hid = {}; (mask || []).forEach(function (j) { hid[j] = 1; });
    function sf(j) { if (st[j] === 0) { st[j] = one ? 4 : 1; safe.push(j); open--; } } function mn(j) { if (st[j] === 0) { st[j] = 2; mines.push(j); left--; } }
    for (;;) {
      if (!open) return { ok: true, safe: safe, mines: mines }; if (one && safe.length) return { ok: false, safe: safe, mines: mines };
      var go = false, K = [], un = 0; for (i = 0; i < N; i++) { if (st[i] === 0) un++; if (st[i] !== 1 || hid[i]) continue; var U = [], m = nm[i], q = NB[i]; for (k = 0; k < q.length; k++) { if (st[q[k]] === 0) U.push(q[k]); else if (st[q[k]] === 2) m--; } if (!U.length) continue; if (m === 0) { U.forEach(sf); go = true; } else if (m === U.length) { U.forEach(mn); go = true; } else K.push([i, U, m]); }
      if (go) continue; if (left === 0 || left === un) { for (i = 0; i < N; i++) if (st[i] === 0) { if (left === 0) sf(i); else mn(i); go = true; if (left === 0 && !open) break; } if (go) continue; }
      if (basic) return { ok: false, safe: safe, mines: mines };
      for (i = 0; i < K.length && !go; i++) for (k = 0; k < K.length && !go; k++) {
        var A = K[i], B = K[k]; if (i === k || Math.abs((A[0] % W) - (B[0] % W)) > 2 || Math.abs(A[0] - B[0]) > 18) continue;
        var oa = A[1].filter(function (x) { return B[1].indexOf(x) < 0; }), ob = B[1].filter(function (x) { return A[1].indexOf(x) < 0; });
        if ((ob.length || oa.length) && ob.length < B[1].length && B[2] - A[2] === ob.length) { ob.forEach(mn); oa.forEach(sf); go = true; }
      }
      if (!go) return { ok: false, safe: safe, mines: mines };
    }
  }
  function flood(S, i, out) { // i부터 열기. 둘레에 보스가 없으면 번진다(금 간 바닥 · 깃발은 건너뜀)
    var Q = [[i, 0]]; while (Q.length) { var p = Q.shift(), j = p[0]; if (has(S.O, j)) continue; S.O.push(j); p[2] = num(S, j); out.push(p); var f = S.F.indexOf(j); if (f >= 0) S.F.splice(f, 1); if (num(S, j) === 0) NB[j].forEach(function (k) { if (!has(S.O, k) && !rock(S.day, k) && !has(S.C, k) && !has(S.F, k)) Q.push([k, p[1] + 1]); }); }
    return out;
  }
  function pick(L, rnd) { return L.splice(Math.floor(rnd() * L.length), 1)[0]; }
  function deal(S, at, rnd, fix) { // 처음 누른 칸과 둘레는 비우고, 찍지 않고 풀리는 판이 나올 때까지. fix = 자리가 정해진 보스(다시 하기)
    var free = [], i, t = 0; S.at = at; for (i = 0; i < N; i++) if (i !== at && !has(NB[at], i) && !rock(S.day, i)) free.push(i);
    for (;;) {
      t++; var L = free.filter(function (x) { return !fix || !has(fix, x); }), T = { day: S.day, B: (fix || []).slice(), O: [], F: [], hit: S.hit, C: fix ? S.C : [], X: {} }; if (fix) L = L.filter(function (x) { return !has(S.C, x); });
      while (T.B.length < COUNT[S.day - 1]) T.B.push(pick(L, rnd)); var o = []; flood(T, at, o); if (o.length > 34) continue; var A = L.filter(function (x) { return !has(T.O, x); });
      if (!fix) { while (T.C.length < 3) { var c = pick(A, rnd); if (!T.C.some(function (y) { return has(NB[c], y); }) || A.length < 8) T.C.push(c); } }
      if (!solve(T).ok) continue; S.B = T.B; S.C = T.C; if (fix) return t;
      ["box1", "box2", "fairy1", "fairy2", "bat", "trap"].forEach(function (k) { S.X[pick(A, rnd)] = k; }); return t;
    }
  }
  function boxKind(rnd) { var v = rnd(); return v < 0.8 ? "core1" : v < 0.94 ? "core2" : "core6"; }
  function found(S, L, rnd, ev) { // 새로 열린 칸 아래에 있던 것
    L.forEach(function (p) {
      var i = p[0], k = S.X[i], cr = S.C.indexOf(i); if (cr >= 0 && !has(S.used, "crack" + cr)) { S.used.push("crack" + cr); k = rnd() < 0.6 ? "crack" + cr : "trap"; if (k === "trap") return snap(S, i, ev, 1); }
      if (!k || (cr < 0 && has(S.used, k))) return; if (cr < 0) S.used.push(k);
      if (k === "trap") snap(S, i, ev); else if (k === "bat") S.newBat = i; else if (k.indexOf("fairy") === 0) { S.ask.push(+k.slice(5)); ev.push({ t: "fairy", at: i, n: +k.slice(5) }); } else ev.push({ t: "box", at: i, name: k, kind: boxKind(rnd), crack: cr >= 0 });
    });
  }
  function snap(S, i, ev, crack) { var had = S.sh > 0; if (had) S.sh--; ev.push({ t: "trap", at: i, had: had, sh: S.sh, crack: !!crack }); S.trapAt = (S.trapAt || []).concat(i); }
  function after(S, L, rnd, ev) { // 열고 난 뒤: 박쥐 · 뒤척임 · 끝
    if (!left(S)) { S.newBat = null; if (S.bat) { S.bat = null; ev.push({ t: "batoff" }); } S.end = "win"; if (!S.ask.length) ev.push({ t: "end" }); return ev; }
    if (S.bat) { S.bat.left -= L.length; if (S.bat.left <= 0 || !solve(S, S.bat.at, true).safe.length) { S.bat = null; ev.push({ t: "batoff" }); } }
    var T = TURN[S.day - 1], all = 80 - S.B.length - S.C.length, i; for (i = 0; i < N; i++) if (rock(S.day, i)) all--; if (S.turn < T.length && S.n >= 3 + 2 * S.turn && all - left(S) >= T[S.turn] * all) turn(S, rnd, ev);
    if (S.newBat != null && !S.bat) { bats(S, S.newBat, rnd, ev); } S.newBat = null; return ev;
  }
  function bats(S, i, rnd, ev) { // 숫자 4개를 가린다. 가려도 다음에 열 칸을 찾을 수 있는 묶음만
    var L = S.O.filter(function (j) { return num(S, j) > 0 && NB[j].some(function (k) { return !has(S.O, k) && !has(S.C, k) && !rock(S.day, k) && !has(S.hit, k); }); }); if (L.length < 4) L = S.O.filter(function (j) { return num(S, j) > 0; });
    for (var t = 0; t < 12; t++) { var c = L[Math.floor(rnd() * L.length)], q = L.slice().sort(function (a, b) { return far(a, c) - far(b, c) || a - b; }).slice(0, 4); if (solve(S, q, true).safe.length || t === 11) { S.bat = { at: q, left: FLY }; ev.push({ t: "bat", from: i, at: q }); if (!solve(S, q, true).safe.length) { S.bat = null; ev.push({ t: "batoff" }); } return; } }
  }
  function far(a, b) { return Math.abs((a % W) - (b % W)) + Math.abs(Math.floor(a / W) - Math.floor(b / W)); }
  function turn(S, rnd, ev) { // 깃발 없는 보스 하나가 옆 덮인 칸으로. 옮긴 뒤에도 찍지 않고 풀리고, 보이는 숫자가 하나는 바뀌어야 한다
    var L = []; S.B.forEach(function (b) { if (has(S.F, b) || has(S.hit, b)) return; NB[b].forEach(function (c) { if (rock(S.day, c) || has(S.O, c) || has(S.C, c) || has(S.B, c) || has(S.F, c)) return; if (NB[b].concat(NB[c]).some(function (o) { return has(S.O, o) && has(NB[b], o) !== has(NB[c], o); })) L.push([b, c]); }); });
    var hid = S.bat ? S.bat.at : null, tries = 0; while (L.length && tries++ < 24) {
      var m = pick(L, rnd), k = S.B.indexOf(m[0]), ch = [], bad = false; S.B[k] = m[1]; S.O.forEach(function (o) { if (has(NB[m[0]], o) !== has(NB[m[1]], o)) { ch.push(o); if (num(S, o) === 0) bad = true; } });
      if (!bad && solve(S).ok && (!hid || solve(S, hid, true).safe.length)) { if (S.X[m[1]]) { S.X[m[0]] = S.X[m[1]]; delete S.X[m[1]]; } S.turn++; ev.push({ t: "turn", at: ch.sort(function (a, b) { return a - b; }).map(function (o) { return [o, num(S, o)]; }) }); return true; } S.B[k] = m[0];
    }
    return false;
  }
  function open(S, i, rnd) { // 한 칸 열기 → 일어난 일. 열 수 없으면 null
    if (S.end || S.ask.length || S.lamp || rock(S.day, i) || has(S.O, i) || has(S.F, i) || has(S.hit, i)) return null; var ev = [], L = [];
    if (S.at < 0) { S.tried = deal(S, i, rnd); ev.push({ t: "deal" }); }
    S.n++; if (has(S.B, i)) { S.hit.push(i); if (S.sh > 0) { S.sh--; ev.push({ t: "boss", at: i, sh: S.sh }); if (S.bat && !solve(S, S.bat.at, true).safe.length) { S.bat = null; ev.push({ t: "batoff" }); } return ev; } S.end = "lose"; ev.push({ t: "fail", at: i }); return ev; }
    flood(S, i, L); ev.push({ t: "open", at: L }); found(S, L, rnd, ev); return after(S, L, rnd, ev);
  }
  function flag(S, i) { if (S.end || S.at < 0 || S.lamp || S.ask.length || rock(S.day, i) || has(S.O, i) || has(S.hit, i) || has(S.C, i)) return null; var f = S.F.indexOf(i); if (f >= 0) S.F.splice(f, 1); else S.F.push(i); return f < 0; }
  function gifts(S) { return S.end ? ["core2", "box3"] : S.ask[0] === 1 ? ["lamp", "core2"] : ["shield", "box3"]; } // 다 연 뒤에는 등불 · 방패가 쓸 데 없다
  function choose(S, k, rnd) { // 요정의 선물 하나
    var n = S.ask.shift(), ev = []; if (k === "lamp") S.lamp = 1; else if (k === "shield") { S.sh++; ev.push({ t: "shield", sh: S.sh }); } else ev.push({ t: "gift", name: "gift" + n, kind: k }); if (S.end && !S.ask.length) ev.push({ t: "end" }); return ev;
  }
  function area(S, i) { return [i].concat(NB[i]).filter(function (j) { return !rock(S.day, j) && !has(S.O, j) && !has(S.hit, j) && !has(S.C, j); }); }
  function light(S, i, rnd) { // 등불: 3 × 3에서 보스는 깃발, 나머지는 열기
    var A = area(S, i), ev = [], L = [], F = []; if (!S.lamp || !A.length) return null; S.lamp = 0;
    A.forEach(function (j) { if (has(S.B, j)) { if (!has(S.F, j)) S.F.push(j); F.push(j); } }); A.forEach(function (j) { var f = S.F.indexOf(j); if (!has(S.B, j)) { if (f >= 0) S.F.splice(f, 1); if (!has(S.O, j)) flood(S, j, L); } });
    ev.push({ t: "light", at: i, F: F, L: L }); found(S, L, rnd, ev); return after(S, L, rnd, ev);
  }
  // 다시 하기로 넘기는 값: 보스 자리 · 처음 연 칸 · 누른 보스 · 이미 나온 것
  function memo(S) { return { B: S.B, at: S.at, hit: S.hit, used: S.used, C: S.C, X: S.X, O: S.C.filter(function (c) { return has(S.O, c); }), tr: S.trapAt || [] }; }
  function again(day, K, rnd) {
    var S = fresh(day); if (!K || K.at < 0) return S; S.at = K.at; S.hit = K.hit.slice(); S.used = K.used.slice(); S.C = K.C.slice(); S.X = Object.assign({}, K.X); S.B = K.B.slice(); S.O = K.O.slice(); S.trapAt = K.tr.slice(); var o = []; flood(S, S.at, o); if (!solve(S).ok) { S.O = K.O.slice(); deal(S, K.at, rnd, K.hit); flood(S, S.at, []); var A = [], X = {}, i; for (i = 0; i < N; i++) if (!rock(day, i) && !has(S.B, i) && !has(S.O, i) && !has(S.C, i)) A.push(i); Object.keys(S.X).forEach(function (k) { var f = A.indexOf(+k); if (!has(S.used, S.X[k])) X[f >= 0 ? A.splice(f, 1)[0] : -1 - Object.keys(X).length] = S.X[k]; }); S.X = {}; Object.keys(X).forEach(function (k) { S.X[+k < 0 ? pick(A, rnd) : k] = X[k]; }); } S.back = 1; return S;
  }
  return { W: W, H: H, N: N, NB: NB, COUNT: COUNT, rock: rock, fresh: fresh, num: num, left: left, solve: solve, open: open, flag: flag, gifts: gifts, choose: choose, area: area, light: light, memo: memo, again: again, has: has };
})();

RotFrame.define({
  id: "mine",
  rules: R,
  images: { bg: "bg.png", tiles: "tiles.png", ic: "ic.png", boss: "boss.png", big: "big.png", fx_gather: "../path/fx_gather.png", fx_boom: "../path/fx_boom.png", fx_fade: "../path/fx_fade.png", fx_pillar: "../path/fx_pillar.png", fx_goal: "../path/fx_goal.png", goal: "../path/goal.png", ubox: "../../box/s24.png", gs_lock: "../../box/gs_lock.png", gs_ready: "../../box/gs_ready.png", gl_lock: "../../box/gl_lock.png", gl_ready: "../../box/gl_ready.png", chest: "../path/chest.png", chest_open: "../path/chest_open.png", key: "../path/key.png", btn_go: "../ui/btn_go.png", btn_go_on: "../ui/btn_go_on.png", btn_win: "../ui/btn_win.png", btn_win_on: "../ui/btn_win_on.png", btn_off: "../ui/btn_off.png", cell_on: "../ui/cell_on.png", slot: "../ui/slot.png", gauge_gold: "../ui/gauge_gold.png", ic_ok: "../ui/ic_ok.png" },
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
.hud{flex:none;order:-1;display:flex;align-items:center;justify-content:center;height:52px;padding:0 3px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated}.hud>span{position:relative;flex:none;width:35px;height:44px}.hud u,.sg u,.hp u,.gf u{flex:none;display:block;width:44px;height:44px;background:var(--ic) no-repeat;image-rendering:pixelated}.hud u{position:absolute;left:-5px;top:0}.hud .is-br{opacity:.55}
.sg{flex:1 1 0;min-width:0;display:flex;gap:4px;height:52px}.sg>button{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;margin:0;padding:0;border:0 solid transparent;border-image:var(--off) 8 fill/16px round stretch;background:none;image-rendering:pixelated;font:inherit;font-size:15px;font-weight:900;color:#aab4d6;text-shadow:0 2px 0 rgba(4,6,15,.6);white-space:nowrap;touch-action:manipulation;cursor:pointer}.sg>button>u{margin:0 -9px 0 -7px;transform:scale(.7);opacity:.55}.sg>button>b{font-size:19px;margin-left:3px;color:inherit}
.sg>button.on{border-image-source:var(--win);color:#fff}.sg>button.on>u{opacity:1}.sg>button.on>b{color:#ffe08a}.sg>button:focus-visible{outline:2px solid #ffe08a;outline-offset:-4px}
.is-row .sg{flex:none;width:100%;flex-direction:column;height:108px}.is-row .hud{width:100%}
.is-slim .sg>button>span{display:none}
.gf{position:absolute;z-index:3;left:0;right:0;top:40%;display:flex;justify-content:center;gap:16px}.gf>button{width:152px;height:164px;margin:0;padding:0;display:flex;align-items:center;justify-content:center;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;background:none;image-rendering:pixelated;font:inherit;color:#fff;cursor:pointer;touch-action:manipulation;animation:p-gf .34s cubic-bezier(.2,1.5,.4,1) both;transition:transform .16s,opacity .16s}.gf>button:nth-child(2){animation-delay:.09s}@keyframes p-gf{from{opacity:0;transform:translateY(-70px) scale(.3)}to{opacity:1;transform:none}}
.gf>button:hover,.gf>button:active{filter:brightness(1.2)}.gf>button:focus-visible{outline:3px solid #ffe08a}.gf.is-off>button{animation:none;opacity:0;transform:scale(.8)}.gf.is-off>button.on{opacity:1;transform:scale(1.12);filter:brightness(1.35)}
.gf .v{display:flex;flex-direction:column;align-items:center;gap:6px}.gf .v svg{width:92px;height:92px}.gf .v b{font-size:42px;font-weight:900;line-height:1;text-shadow:0 3px 0 #3b1d6e,0 -2px 0 #04060f,2px 0 0 #04060f,-2px 0 0 #04060f}.gf .p2{position:relative;width:88px;height:88px}.gf .p2>u{position:absolute;left:0;top:0;transform:scale(2);transform-origin:0 0}
.g9{position:relative;display:grid;grid-template-columns:repeat(3,39px);gap:1px;box-shadow:0 0 26px 6px rgba(255,206,110,.75)}.g9>i{position:relative;width:39px;height:39px;background:var(--tl);display:flex;align-items:center;justify-content:center;font-style:normal}.g9>i::after{content:"";position:absolute;inset:0;background:rgba(255,206,110,.16)}.g9 b{font-size:22px;font-weight:900;text-shadow:0 2px 0 #140b08,1px 0 0 #140b08,-1px 0 0 #140b08}.g9 u{transform:scale(.8)}.g9 u.lm{position:absolute;z-index:1;left:-3px;top:-8px;transform:scale(1.7)}
@media (max-width:340px){.gf{gap:8px}.gf>button{width:138px}}.is-low .gf{top:36%}
.hp div>img{flex:none;width:46px;height:46px;image-rendering:pixelated}.hp section{margin:0 0 8px;padding:8px;border:2px solid #b8792a;border-radius:6px;background:#1c1410}.hp section p{margin:6px 0 0}.hp .ck{border:0;justify-content:center;gap:4px;min-height:0;padding:0}.hp .ck em{margin-right:12px;font-size:17px}.hp .ck em:nth-of-type(1){font-size:26px;margin:0 16px 0 6px}.hp .sh{position:relative;flex:none;width:44px;height:44px}.hp .sh>u{position:absolute;left:0;top:0}.hp u.bs{background:var(--bs) 0 0;width:38px;height:38px;margin:3px}
.rot-still .gf>button{animation:none;transition:none}
.rot-still *{animation:none!important;transition:none!important}`,
  text: {
    start: { ko: "시작", en: "Start", "zh-Hans": "开始", "zh-Hant": "開始", ja: "スタート" },
    dig: { ko: "열기", en: "Dig", "zh-Hans": "挖开", "zh-Hant": "挖開", ja: "掘る" },
    flag: { ko: "깃발", en: "Flag", "zh-Hans": "插旗", "zh-Hant": "插旗", ja: "旗" },
    where: { ko: "밝힐 곳을 눌러요", en: "Pick a spot to light", "zh-Hans": "点选要照亮的位置", "zh-Hant": "點選要照亮的位置", ja: "照らす場所を選ぼう" },
    gift: { ko: "하나를 골라요", en: "Pick one", "zh-Hans": "选择一个", "zh-Hant": "選擇一個", ja: "1つ選ぼう" },
    g_lamp: { ko: "등불: 고른 칸과 둘레 8칸을 열어요. 보스가 있는 칸에는 깃발을 꽂아요", en: "Lantern: opens the tile you pick and the 8 around it. Boss tiles get a flag", "zh-Hans": "提灯：打开所选格子和周围8格，有首领的格子会插上旗子", "zh-Hant": "提燈：打開所選格子和周圍8格，有首領的格子會插上旗子", ja: "ランタン：選んだマスとまわり8マスを開けます。ボスのいるマスには旗を立てます" },
    g_shield: { ko: "방패 1개 더", en: "One more shield", "zh-Hans": "增加1个护盾", "zh-Hant": "增加1個護盾", ja: "盾を1つ追加" },
    g_core2: { ko: "펫 코어 2개", en: "2 Pet Cores", "zh-Hans": "宠物核心2个", "zh-Hant": "寵物核心2個", ja: "ペットコア2個" },
    g_box3: { ko: "유닛 상자 3개", en: "3 Unit Boxes", "zh-Hans": "单位宝箱3个", "zh-Hant": "單位寶箱3個", ja: "兵力の箱3個" },
    take: { ko: "받기", en: "Claim", "zh-Hans": "领取", "zh-Hant": "領取", ja: "受け取る" },
    again: { ko: "다시 하기", en: "Try again", "zh-Hans": "再来一次", "zh-Hant": "再來一次", ja: "もう一度" },
    clear: { ko: "클리어", en: "Clear", "zh-Hans": "通关", "zh-Hant": "通關", ja: "クリア" },
    help: { ko: "도움말", en: "Help", "zh-Hans": "帮助", "zh-Hant": "說明", ja: "ヘルプ" },
    close: { ko: "닫기", en: "Close", "zh-Hans": "关闭", "zh-Hant": "關閉", ja: "閉じる" },
    h_top: { ko: "숫자 = 둘레 8칸에 있는 보스의 수. 보스가 없는 칸을 모두 열면 클리어.", en: "Number = bosses in the 8 tiles around it. Open every tile without a boss to clear.", "zh-Hans": "数字 = 周围8格中的首领数量。打开所有没有首领的格子即可通关。", "zh-Hant": "數字 = 周圍8格中的首領數量。打開所有沒有首領的格子即可通關。", ja: "数字 = まわり8マスにいるボスの数。ボスのいないマスをすべて開けるとクリア。" },
    n_clear: { ko: "클리어 보상", en: "Clear Reward", "zh-Hans": "通关奖励", "zh-Hant": "通關獎勵", ja: "クリア報酬" }, d_clear: { ko: "아래 중 하나를 받아요. 카드 · 룬 티켓 1~3장(50%) · 유닛 상자 2~5개(40%) · 크레딧 1(10%)", en: "You get one of these: 1–3 Card · Rune Tickets (50%), 2–5 Unit Boxes (40%), or 1 Credit (10%).", "zh-Hans": "获得以下其中一种：卡牌 · 符文券1~3张(50%) · 单位宝箱2~5个(40%) · 信用点1(10%)", "zh-Hant": "獲得以下其中一種：卡牌 · 符文券1~3張(50%) · 單位寶箱2~5個(40%) · 信用點1(10%)", ja: "次のどれか1つをもらえます。カード・ルーンチケット1〜3枚(50%)・兵力の箱2〜5個(40%)・クレジット1(10%)" }, d_clear_core: { ko: "펫 코어 1개도 함께 받아요.", en: "You also get Pet Cores ×1.", "zh-Hans": "另外还会获得宠物核心1个。", "zh-Hant": "另外還會獲得寵物核心1個。", ja: "さらにペットコア1個ももらえます。" },
    h_crack: { ko: "금 간 칸은 열지 않아도 클리어할 수 있어요. 열면 보물이나 덫이 나와요. 보스는 없어요.", en: "You can clear without opening cracked tiles. Open one to find treasure or a trap. There is never a boss.", "zh-Hans": "裂开的格子不打开也能通关。打开会出现宝物或陷阱，没有首领。", "zh-Hant": "裂開的格子不打開也能通關。打開會出現寶物或陷阱，沒有首領。", ja: "ひび割れたマスは開けなくてもクリアできます。開けると宝かわなが出ます。ボスはいません。" },
    n_flag: { ko: "깃발", en: "Flag", "zh-Hans": "旗子", "zh-Hant": "旗子", ja: "旗" }, d_flag: { ko: "보스가 있을 칸에 꽂아요. 길게 누르거나 마우스 오른쪽 버튼으로도 꽂혀요.", en: "Marks a tile where a boss sleeps. You can also press and hold, or right-click.", "zh-Hans": "插在有首领的格子上。长按或点击鼠标右键也可以。", "zh-Hant": "插在有首領的格子上。長按或點擊滑鼠右鍵也可以。", ja: "ボスがいるマスに立てます。長押しや右クリックでも立てられます。" },
    n_shield: { ko: "방패", en: "Shields", "zh-Hans": "护盾", "zh-Hant": "護盾", ja: "盾" }, d_shield: { ko: "처음에 2개. 보스를 누르면 1개 깨져요. 방패가 없을 때 보스를 누르면 실패.", en: "You start with 2. Tapping a boss breaks 1. Tap a boss with no shields and you fail.", "zh-Hans": "开始时有2个。点到首领会碎1个。没有护盾时点到首领则失败。", "zh-Hant": "開始時有2個。點到首領會碎1個。沒有護盾時點到首領則失敗。", ja: "最初は2つ。ボスを押すと1つ割れます。盾がないときにボスを押すと失敗。" },
    h_ev: { ko: "칸 아래에 숨은 것", en: "Hidden Under the Tiles", "zh-Hans": "格子下的秘密", "zh-Hant": "格子下的秘密", ja: "マスの下に隠れたもの" },
    n_chest: { ko: "보물", en: "Treasure", "zh-Hans": "宝物", "zh-Hant": "寶物", ja: "宝" }, d_chest: { ko: "펫 코어 1개(80%) · 2개(14%) · 6개(6%)", en: "1 (80%), 2 (14%) or 6 (6%) Pet Cores", "zh-Hans": "宠物核心1个(80%) · 2个(14%) · 6个(6%)", "zh-Hant": "寵物核心1個(80%) · 2個(14%) · 6個(6%)", ja: "ペットコア1個(80%)・2個(14%)・6個(6%)" },
    n_fairy: { ko: "요정", en: "Fairy", "zh-Hans": "精灵", "zh-Hant": "精靈", ja: "妖精" }, d_fairy: { ko: "선물 두 개 가운데 하나를 골라요.", en: "Offers two gifts. Pick one.", "zh-Hans": "两份礼物中选择一份。", "zh-Hant": "兩份禮物中選擇一份。", ja: "2つの贈り物から1つ選べます。" },
    n_bat: { ko: "박쥐", en: "Bats", "zh-Hans": "蝙蝠", "zh-Hant": "蝙蝠", ja: "コウモリ" }, d_bat: { ko: "숫자 4개를 가려요. 칸을 4개 더 열면 사라져요.", en: "They cover 4 numbers. Open 4 more tiles and they leave.", "zh-Hans": "遮住4个数字。再打开4格就会消失。", "zh-Hant": "遮住4個數字。再打開4格就會消失。", ja: "数字を4つかくします。あと4マス開けると消えます。" },
    n_trap: { ko: "덫", en: "Trap", "zh-Hans": "陷阱", "zh-Hant": "陷阱", ja: "わな" }, d_trap: { ko: "방패 1개가 깨져요. 방패가 없으면 아무 일도 없어요.", en: "Breaks one shield. If you have none, nothing happens.", "zh-Hans": "碎掉1个护盾。没有护盾时什么也不会发生。", "zh-Hant": "碎掉1個護盾。沒有護盾時什麼也不會發生。", ja: "盾が1つ割れます。盾がなければ何も起きません。" },
    n_turn: { ko: "뒤척임", en: "Restless Boss", "zh-Hans": "翻身", "zh-Hant": "翻身", ja: "寝返り" }, d_turn: { ko: "보스 하나가 옆 칸으로 옮겨 가서 숫자가 바뀌어요. 깃발을 꽂은 보스는 움직이지 않아요.", en: "One boss moves to a tile next to it, so the numbers change. Flagged bosses don't move.", "zh-Hans": "一只首领会移到旁边的格子，数字随之改变。插了旗的首领不会移动。", "zh-Hant": "一隻首領會移到旁邊的格子，數字隨之改變。插了旗的首領不會移動。", ja: "ボス1体がとなりのマスへ移り、数字が変わります。旗を立てたボスは動きません。" }
  },
  create(ctx) {
  var still = ctx.reduced, day = ctx.day, T0 = 42, clk = 0, rate = 1, TL = [], hot = 0, W8 = R.W, H10 = R.H, N = R.N, has = R.has;
  var BAGIC = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 12.5 V8 Q18.5 3.5 24 3.5 Q29.5 3.5 29.5 8 V12.5" fill="none" stroke="#bbf7d0" stroke-width="2.8" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V41 Q39 45 35 45 H13 Q9 45 9 41 Z" fill="#15803d" stroke="#bbf7d0" stroke-width="2.4" stroke-linejoin="round"/><rect x="13.5" y="30.5" width="21" height="11" rx="2.6" fill="#166534" stroke="#bbf7d0" stroke-width="2.1"/><path d="M17 34.5 H31" stroke="#bbf7d0" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V24 Q24 31 9 24 Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="2.2" stroke-linejoin="round"/><rect x="22" y="23" width="4" height="7" fill="#713f12"/><rect x="19.6" y="25" width="8.8" height="7.2" rx="1.3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/><rect x="22.5" y="27.3" width="3" height="2.6" fill="#78350f"/></svg>', CORE = '<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M24 4 L41 14 V34 L24 44 L7 34 V14 Z" fill="#312e81" stroke="#c7d2fe" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 12 L34 18 V30 L24 36 L14 30 V18 Z" fill="#6366f1" stroke="#e0e7ff" stroke-width="1.6"/><circle cx="24" cy="24" r="4.5" fill="#fef3c7"/></svg>', UBOX = '<svg viewBox="390 0 24 24" width="26" height="26" aria-hidden="true" style="overflow:hidden"><image href="' + ctx.url("ubox") + '" width="416" height="24"/></svg>';
  var old = ctx.state && ctx.state.r === 1 ? ctx.state : null, S = old || Object.assign(ctx.tries ? R.again(day, ctx.kept, ctx.rand) : R.fresh(day), { r: 1, sl: 2 });
  var end = ctx.ended === "clear" ? "win" : ctx.ended ? "lose" : "", COL9 = ["", "#7fd0ff", "#7ee787", "#ff8f7a", "#c9a2ff", "#ffcf5c", "#5eead4", "#f9a8d4", "#ffffff"];
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, out = function (q) { return 1 - Math.pow(1 - q, 3); }, io = function (q) { return q * q * (3 - 2 * q); }, back = function (q) { q -= 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };

  // ── 화면 틀
  var box = document.createElement("div"), u = function (n) { return "url(" + ctx.url(n) + ")"; };
  box.className = "w"; box.style.cssText = "--go:" + u("btn_go") + ";--go-on:" + u("btn_go_on") + ";--win:" + u("btn_win") + ";--win-on:" + u("btn_win_on") + ";--off:" + u("btn_off") + ";--cell:" + u("cell_on") + ";--ic:" + u("ic");
  box.innerHTML = '<div class="st is-in"><canvas class="cv"></canvas><canvas class="cv"></canvas><div class="gf hidden"></div><div class="pz hidden"></div><div class="ov hidden"></div><div class="tray" aria-hidden="true"></div><div class="hp hidden"></div></div><div class="act"><button type="button" class="b is-in"></button><div class="hud hidden"></div><div class="sg hidden"><button type="button" data-m="dig"></button><button type="button" data-m="flag"></button></div><button type="button" class="b q" aria-label="' + ctx.t("help") + '">?</button></div>';
  ctx.root.append(box);
  var st = box.firstChild, act = box.lastChild, btn = act.children[0], hud = act.children[1], sg = act.children[2], qb = act.lastChild, c1 = st.children[0], c2 = st.children[1], gf = st.children[2], pz = st.children[3], ov = st.children[4], tray = st.children[5], hp = st.children[6], g1 = c1.getContext("2d"), g = c2.getContext("2d");
  var tr = false, VW = 375, VH = 469, SW = 375, s = 1, mode = "", tool = "dig", pre = {}, busy = 0, rew = [], L = { dim: 0, red: 0, rays: 0, fx: [], bits: [], fly: [], big: null, logo: 0, down: -1, aim: -1, wave: null };
  var V = []; // 칸마다 지금 보이는 모습: o 연 정도 · n 숫자 · f 깃발 · h 깨운 보스 · z 잠든 보스가 드러난 정도 · c 금 · b 박쥐 · it 나온 것 · hi 반짝임

  // 그림 한 칸을 지금 배율에 맞춰 한 번만 만들어 둔다(먼저 4배로 키운 뒤 줄여 도트가 고르게)
  function cut(name, sx, sy, w, h, k) {
    var key = name + sx + "," + sy + "," + (k || 1), c = pre[key]; if (c) return c;
    var a = document.createElement("canvas"), q; a.width = w * 4; a.height = h * 4; q = a.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(ctx.img(name), sx, sy, w, h, 0, 0, w * 4, h * 4);
    c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * s * (k || 1))); c.height = Math.max(1, Math.round(h * s * (k || 1))); q = c.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(a, 0, 0, c.width, c.height); return (pre[key] = c);
  }
  var IC = { chest: 0, fairy: 1, bat: 2, trap: 3, flag: 4, shield: 5, lamp: 6, broken: 7, pick: 8, crack: 9, pet0: 10, pet1: 11, pet2: 12 }, icon = function (n, k) { return cut("ic", IC[n] * 44, 0, 44, 44, k); }, TK = 42 / 39, tile = function (n) { return cut("tiles", n * 39, 0, 39, 39, TK); }, face = function (i, on) { return cut("boss", (i % 7) * 38, on ? 38 : 0, 38, 38); };
  function digit(n, k) { var key = "n" + n + k, c = pre[key], q; if (c) return c; c = pre[key] = document.createElement("canvas"); c.width = c.height = Math.ceil(40 * s * k); q = c.getContext("2d"); q.font = "900 " + 26 * s * k + "px 'Noto Sans KR','Rajdhani',system-ui,sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.lineJoin = "round"; q.lineWidth = 4.5 * s * k; q.strokeStyle = "#140b08"; q.strokeText(n, c.width / 2, c.height * 0.54); q.fillStyle = COL9[n]; q.fillText(n, c.width / 2, c.height * 0.54); return c; }
  function XY(i) { var r = Math.floor(i / W8), c = i % W8; return rc(r, c); }
  function rc(r, c) { return tr ? [(VW - H10 * T0) / 2 + r * T0 + 21, (VH - W8 * T0) / 2 + c * T0 + 21] : [(VW - W8 * T0) / 2 + c * T0 + 21, (VH - H10 * T0) / 2 + r * T0 + 21]; }
  ctx.onSize(function (w, h) {
    // 세운 판 + 아래 버튼 · 눕힌 판 + 옆 버튼 · 눕힌 판 + 아래 버튼 가운데 칸이 가장 커지는 것(넉넉하면 세운 판)
    var wa = Math.min(w, (h - 58) * 0.8), wb = Math.min(h * 1.25, w - 130), wc = Math.min(w, (h - 58) * 1.25), k = wa / 375, lie = Math.max(wb, wc) / 469 > k * 1.08 && h < 430, row = lie && wb >= wc, bw = Math.floor(!lie ? wa : row ? wb : wc), bh = Math.floor(bw / (lie ? 1.25 : 0.8)); tr = lie;
    VW = tr ? 469 : 375; VH = tr ? 375 : 469; SW = bw; box.classList.toggle("is-row", row); st.style.width = bw + "px"; st.style.height = bh + "px"; act.style.width = (row ? Math.min(150, w - bw - 6) : bw) + "px"; act.classList.toggle("is-slim", !row && bw < 340);
    var d = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); s = (bw * d) / VW; pre = {}; [c1, c2].forEach(function (c) { c.width = Math.round(bw * d); c.height = Math.round(bh * d); }); back0(); draw();
  });

  // ── 시간표: at(언제, 얼마나, 매번, 끝) — 동작 줄이기에서는 끝 모습만
  function at(ms, d, f, done) { TL.push({ t0: clk + ms, d: still ? 1 : Math.max(1, d), f: f, end: done }); }
  function tick(dt) {
    clk += dt * rate; var n = 0; TL.slice().forEach(function (a) { if (clk < a.t0) return; var q = still ? 1 : clamp((clk - a.t0) / a.d); if (a.f) a.f(q); if (q >= 1) { TL.splice(TL.indexOf(a), 1); if (a.end) a.end(); } n++; });
    if (!TL.length) rate = 1; hot -= dt; if (TL.length || L.fx.length || L.bits.length || L.big || S.lamp) hot = 120; if (!n && hot < 0 && (tick.w = (tick.w || 0) + dt) < 60) return; tick.w = 0; draw();
  }

  // ── 그리기
  var FX = { gather: [79, 74, 10, 40, 37, 30], boom: [83, 81, 8, 41, 39, 50], fade: [77, 59, 12, 38, 42, 46], pillar: [73, 154, 14, 34, 144, 48], goal: [104, 104, 15, 52, 104, 45] };
  function fx(n, x, y, k) { if (still) return; if (L.fx.length > 6) L.fx.shift(); L.fx.push({ n: n, x: x, y: y, k: k || 1, t0: clk }); }
  function spr(n, i, x, y, k) { var a = FX[n], q = s * k * 1.35; g.imageSmoothingEnabled = false; g.drawImage(ctx.img("fx_" + n), i * a[0], 0, a[0], a[1], Math.round(x * s - a[3] * q), Math.round(y * s - a[4] * q), Math.round(a[0] * q), Math.round(a[1] * q)); g.imageSmoothingEnabled = true; }
  function pic(c, x, y, k, rot, al) { // 가운데 자리에
    if (al != null) g.globalAlpha = al; if (rot || (k && k !== 1)) { g.save(); g.translate(x * s, y * s); if (rot) g.rotate(rot); if (k && k !== 1) g.scale(k, k); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else g.drawImage(c, Math.round(x * s - c.width / 2), Math.round(y * s - c.height / 2)); if (al != null) g.globalAlpha = 1;
  }
  function back0() { var im = ctx.img("bg"), w = c1.width, h = c1.height; g1.imageSmoothingEnabled = false; if (tr) { g1.drawImage(im, 0, 20, im.width, im.width * 0.8, 0, 0, w, h); } else g1.drawImage(im, 0, 0, im.width, im.height, 0, 0, w, h); g1.fillStyle = "rgba(8,5,14," + (L.logo ? 0.12 : 0.34) + ")"; g1.fillRect(0, 0, w, h); }
  function ring(x, y, col, w, k) { var r = 20 * (k || 1); g.strokeStyle = col; g.lineWidth = w * s; g.beginPath(); if (g.roundRect) g.roundRect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s, 7 * s); else g.rect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s); g.stroke(); }
  function glow(x, y, r, col, a) { var G = g.createRadialGradient(x * s, y * s, 2 * s, x * s, y * s, r * s); G.addColorStop(0, "rgba(" + col + "," + a + ")"); G.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = G; g.fillRect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s); }
  function rays(x, y, a, col) { g.save(); g.translate(x * s, y * s); g.rotate(still ? 0 : clk / 4200); for (var j = 0; j < 12; j++) { var t = (j * Math.PI) / 6, w = j % 2 ? 0.09 : 0.16, r = (j % 2 ? 190 : 250) * s, G = g.createRadialGradient(0, 0, 10 * s, 0, 0, r); G.addColorStop(0, "rgba(" + (col || "255,226,140") + "," + 0.62 * a + ")"); G.addColorStop(1, "rgba(" + (col || "255,190,80") + ",0)"); g.fillStyle = G; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t - w) * r, Math.sin(t - w) * r); g.lineTo(Math.cos(t + w) * r, Math.sin(t + w) * r); g.fill(); } g.restore(); }
  function cell(i) {
    var v = V[i], p = XY(i), x = p[0], y = p[1]; if (v.rock) return pic(tile(3), x, y); var fl = v.o > 0 || v.h || v.z;
    if (fl) { pic(tile(1), x, y); if (v.it && v.o >= 1) pic(icon(v.it, 0.8), x, y, 1, 0, v.n ? 0.3 : 0.55); }
    if (v.z) { pic(face(v.face, 0), x, y, 1 + (still ? 0 : 0.025 * Math.sin(clk / 620 + i)), 0, v.z); g.globalAlpha = v.z; ring(x, y, "#7c5cc4", 2, 1); g.globalAlpha = 1; }
    if (v.h) { pic(face(v.face, 1), x, y, 1, 0, v.h); g.globalAlpha = v.h; ring(x, y, "#e0344c", 3, 0.98); g.globalAlpha = 1; }
    if (v.n && v.o > 0 && !v.h) { if (v.hi > 0) glow(x, y, 30, "255,214,90", 0.9 * v.hi); if (!v.b || v.b < 1) pic(digit(v.n, 1), x, y, v.np || 1, 0, Math.min(1, v.o) * (1 - (v.b || 0))); if (v.hi > 0) { g.globalAlpha = v.hi; ring(x, y, "#ffe08a", 3, 0.95); g.globalAlpha = 1; } }
    if (v.b) { glow(x, y, 27, "178,120,255", 0.62 * v.b); pic(icon("bat", 0.95), x, y + (still ? 0 : Math.sin(clk / 170 + i) * 2), v.bk || 1, 0, v.b); }
  }
  function lid(i) { // 덮인 돌: 열리면 들리며 사라진다
    var v = V[i]; if (v.rock || v.o >= 1 || v.h >= 1 || v.z >= 1) return; var p = XY(i), x = p[0], y = p[1], q = v.o, dn = L.down === i && !q, w = L.wave && !still ? 2 * Math.sin(clamp((clk - L.wave - (tr ? x : y) * 0.9) / 260) * Math.PI) : 0, al = q ? 1 - q : 1 - (v.z || 0) - (v.h || 0); if (al <= 0) return;
    y -= 13 * q + w; pic(tile(0), x, y + (dn ? 1 : 0), dn ? 0.94 : 1 + 0.12 * q, q * 0.22 * (i % 2 ? 1 : -1), al); if (v.c) pic(tile(2), x, y + (dn ? 1 : 0), dn ? 0.94 : 1 + 0.12 * q, q * 0.22 * (i % 2 ? 1 : -1), al * v.c); if (v.c && !q && !still && !end) { g.globalCompositeOperation = "lighter"; pic(tile(2), x, y + (dn ? 1 : 0), dn ? 0.94 : 1, 0, v.c * (0.16 + 0.16 * Math.sin(clk / 420 + i))); g.globalCompositeOperation = "source-over"; }
    if (dn) { g.fillStyle = "rgba(20,10,6,.28)"; g.fillRect((x - 19) * s, (y - 18) * s, 38 * s, 37 * s); }
    if (v.f > 0) { var k = back(clamp(v.f)); pic(icon("flag", 0.72), x + 1, y - 2 - 16 * (1 - Math.min(1, v.f)), k, 0, al); } else if (tool === "flag" && !v.c && !q && S.at >= 0 && !end && !S.end) pic(icon("flag", 0.6), x + 1, y - 1, 1, 0, 0.26);
  }
  function draw() {
    if (!c1.width || !V.length) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c2.width, c2.height); g.imageSmoothingEnabled = true; var i, puls = still ? 0.8 : 0.6 + 0.4 * Math.sin(clk / 160);
    if (L.logo) return logo();
    for (i = 0; i < N; i++) cell(i); for (i = 0; i < N; i++) if (!V[i].o) lid(i); for (i = 0; i < N; i++) if (V[i].o) lid(i);
    if (L.down >= 0 && L.hold > 0) { var h = XY(L.down); g.strokeStyle = "#ffe08a"; g.lineWidth = 4 * s; g.beginPath(); g.arc(h[0] * s, h[1] * s, 27 * s, -1.57, -1.57 + 6.28 * clamp(L.hold)); g.stroke(); }
    if (S.lamp && !busy) { g.fillStyle = "rgba(6,4,14,.4)"; g.fillRect(0, 0, c2.width, c2.height); var a = L.aim >= 0 ? L.aim : mid(), A = R.area(S, a), c = XY(a); glow(c[0], c[1], 98, "255,206,110", 0.42 + 0.16 * puls); A.forEach(function (j) { var p = XY(j); if (!V[j].f) pic(tile(V[j].c ? 2 : 0), p[0], p[1], 1); else lid(j); g.fillStyle = "rgba(255,214,120," + (0.2 + 0.14 * puls).toFixed(2) + ")"; g.fillRect((p[0] - 20) * s, (p[1] - 20) * s, 40 * s, 40 * s); }); ring(c[0], c[1], "#ffe08a", 4, 3.05); pic(icon("lamp", 1.4), c[0], c[1] - 8 + (still ? 0 : Math.sin(clk / 300) * 3), 1); }
    L.bits.forEach(function (b) { var t = (clk - b.t0) / 1000; g.globalAlpha = clamp(1.6 - t * 3.2); g.fillStyle = b.c; var z = b.z * s; g.fillRect((b.x + b.vx * t) * s - z / 2, (b.y + b.vy * t + 260 * t * t) * s - z / 2, z, z); }); g.globalAlpha = 1; L.bits = L.bits.filter(function (b) { return clk - b.t0 < 480; });
    if (L.red) { g.fillStyle = "rgba(70,4,16," + L.red.toFixed(3) + ")"; g.fillRect(0, 0, c2.width, c2.height); } if (L.dim) { g.fillStyle = "rgba(6,4,14," + L.dim.toFixed(3) + ")"; g.fillRect(0, 0, c2.width, c2.height); }
    if (L.rays) rays(L.rx, L.ry, L.rays, L.rc);
    L.fly.forEach(function (p) { pic(icon(p.n, p.z || 1), p.x, p.y, p.k == null ? 1 : p.k, p.rot || 0, p.a == null ? 1 : p.a); });
    if (L.big) { var b = L.big, z = b.a == null ? 1 : b.a; if (b.goal != null) spr("goal", b.goal, b.x, b.y, 1.25); else if (b.n === "boss") { glow(b.x, b.y, 74 * b.k, "255,60,84", 0.7 * z); g.save(); g.beginPath(); g.arc(b.x * s, b.y * s, 64 * b.k * s, 0, 7); g.clip(); g.globalAlpha = z; g.fillStyle = "#1a0b1c"; g.fillRect((b.x - 70 * b.k) * s, (b.y - 70 * b.k) * s, 140 * b.k * s, 140 * b.k * s); pic(cut("boss", (b.face % 7) * 38, 38, 38, 38, 3.6), b.x, b.y, b.k, b.rot || 0, z); g.restore(); g.globalAlpha = z; g.strokeStyle = "#5a0a1c"; g.lineWidth = 9 * s; g.beginPath(); g.arc(b.x * s, b.y * s, 64 * b.k * s, 0, 7); g.stroke(); g.strokeStyle = "#ff4d66"; g.lineWidth = 4 * s; g.stroke(); g.globalAlpha = 1; } else if (b.n === "guard") { pic(icon(b.br ? "broken" : "shield", 2.6), b.x, b.y, b.k, b.rot || 0, z); if (!b.br) pic(icon("pet" + b.pet, 1.7), b.x, b.y, b.k, 0, z); } else pic(b.n === "box" ? (b.open ? cut("chest_open", 0, 0, 23, 26, 5) : cut("chest", 0, 0, 22, 23, 5)) : icon(b.n, 3), b.x, b.y, b.k, b.rot || 0, z); }
    L.fx = L.fx.filter(function (f) { var q = Math.floor((clk - f.t0) / FX[f.n][5]); if (q >= FX[f.n][2]) return false; if (q >= 0) spr(f.n, q, f.x, f.y, f.k); return true; });
  }
  function mid() { var b = 27, n = 0; for (var i = 0; i < N; i++) { var k = R.area(S, i).length; if (k > n) { n = k; b = i; } } return b; } // 등불을 처음 놓아 보일 자리: 가장 많이 덮인 곳
  function logo() { // 시작 전: 굴 속에서 보스가 잠들어 있다
    var im = ctx.img("big"), w = im.width, h = im.height, k = (tr ? 1.5 : 1.85) * s, br = still ? 0 : Math.sin(clk / 900) * 0.012, x = VW / 2 * s, y = (VH - (tr ? 40 : 62)) * s, i; glow(VW / 2, VH * 0.55, tr ? 150 : 180, "150,70,190", 0.5 + (still ? 0 : 0.1 * Math.sin(clk / 900))); g.imageSmoothingEnabled = false; g.filter = "brightness(.8)"; g.drawImage(im, x - (w * k) / 2, y - h * k * (1 + br), w * k, h * k * (1 + br)); g.filter = "none"; g.imageSmoothingEnabled = true;
    for (var r = 0; r < 2; r++) for (i = 0; i < (tr ? 11 : 9); i++) { var X = VW / 2 + (i - (tr ? 5 : 4)) * 42, Y = VH - 62 + r * 42, n = [0, 0, 1, 0, 2, 0, 0, 1, 0, 0, 0][i]; pic(tile(r === 0 && n ? 1 : (r ? i === 2 : i === 1) ? 2 : 0), X, Y); if (r === 0 && n) pic(digit(n, 1), X, Y); if (r === 0 && i === 6) pic(icon("flag", 0.72), X, Y - 2); }
    if (!still) for (i = 0; i < 3; i++) { var q = ((clk / 2600 + i / 3) % 1); g.globalAlpha = Math.sin(q * Math.PI); g.font = "900 " + (15 + q * 14) * s + "px 'Rajdhani',sans-serif"; g.textAlign = "center"; g.lineWidth = 4 * s; g.strokeStyle = "#1a0b26"; g.fillStyle = "#e9d5ff"; var zx = (VW / 2 + 40 + q * 44) * s, zy = (VH * (tr ? 0.3 : 0.24) - q * 58) * s; g.strokeText("z", zx, zy); g.fillText("z", zx, zy); g.globalAlpha = 1; }
  }

  // ── 지금 상태를 화면 값으로
  function look() {
    var it = {}; Object.keys(S.X).forEach(function (i) { var k = S.X[i]; if (has(S.used, k)) it[i] = k.indexOf("box") === 0 ? "chest" : k.replace(/\d/g, ""); }); S.C.forEach(function (i, j) { if (has(S.used, "crack" + j)) it[i] = has(S.trapAt || [], i) ? "trap" : "chest"; }); (S.trapAt || []).forEach(function (i) { it[i] = "trap"; });
    V = []; for (var i = 0; i < N; i++) { var o = has(S.O, i); V.push({ rock: R.rock(day, i), o: o ? 1 : 0, n: o ? R.num(S, i) : 0, f: has(S.F, i) ? 1 : 0, h: has(S.hit, i) ? 1 : 0, z: 0, c: has(S.C, i) ? 1 : 0, b: S.bat && has(S.bat.at, i) ? 1 : 0, it: o ? it[i] : "", face: (i * 5 + 3) % 7, hi: 0 }); }
  }
  var COL = ["#fff6d6", "#ffd35c", "#e8a94a", "#fffdf2", "#c97b2a"];
  function burst(x, y, n, cols) { if (still) return; for (var i = 0; i < n; i++) { var a = (i / n) * 6.28 + x; L.bits.push({ x: x, y: y, vx: Math.cos(a) * (70 + (i % 3) * 38), vy: Math.sin(a) * 80 - 90, c: (cols || COL)[i % (cols || COL).length], z: 4 + (i % 3) * 2, t0: clk }); } while (L.bits.length > 12) L.bits.shift(); }
  function lock(on) { busy = on; if (!on) rate = 1; c2.classList.toggle("is-busy", !!on); }
  function put(p, on) { var i = L.fly.indexOf(p); if (on && i < 0) L.fly.push(p); if (!on && i >= 0) L.fly.splice(i, 1); }

  // ── 일어난 일 보여 주기. 칸이 열리는 것과 작은 보물은 막지 않고, 큰 일은 끝날 때까지 누를 수 없다(누르면 빨리 지나간다)
  var SLOW = { deal: 1, trap: 1, boss: 1, fail: 1, fairy: 1, bat: 1, turn: 1, light: 1, end: 1 }, DUST = ["#8a7868", "#6d5d50", "#b5a18d", "#4b3d34"];
  function show(ev) {
    var t = 0, slow = ev.some(function (e) { return SLOW[e.t] || (e.t === "box" && e.kind === "core6"); }), ask = false; if (slow) lock(1);
    ev.forEach(function (e) {
      if (e.t === "open") t = opens(e.at, t); else if (e.t === "deal") { S.C.forEach(function (i, j) { at(420 + j * 170, 240, function (q) { V[i].c = q; }, function () { var p = XY(i); burst(p[0], p[1], 4, ["#ff9a3c", "#ffcf7a", "#6d5d50"]); }); }); }
      else if (e.t === "box") t = chest(e, t); else if (e.t === "gift") t = prizeFly(e, t);
      else if (e.t === "trap") t = trap(e, t); else if (e.t === "boss" || e.t === "fail") t = wake(e, t); else if (e.t === "shield") t = grow(e, t);
      else if (e.t === "fairy") { t = fairy(e, t); ask = true; }
      else if (e.t === "bat") t = bats(e, t); else if (e.t === "batoff") at(t, 1, null, batoff);
      else if (e.t === "turn") t = turn(e, t); else if (e.t === "light") t = light(e, t);
      else if (e.t === "end") at(t + 260, 1, null, finish);
    });
    var last = ev.length ? ev[ev.length - 1].t : ""; if (ask || S.ask.length) return at(t, 1, null, gifts); if (S.lamp) return at(t, 1, null, lampOn);
    if (slow && last !== "end" && last !== "fail") at(Math.max(t, ev[0].t === "deal" ? 900 : 0) + 20, 1, null, function () { lock(0); });
  }
  function opens(A, t) { // 가까운 칸부터 물결처럼 열린다
    var far = 0; A.forEach(function (a, j) { var v = V[a[0]], d = t + Math.min(a[1], 12) * 38; far = Math.max(far, a[1]); v.n = a[2]; v.o = v.o || 0.001; at(d, 190, function (q) { v.o = Math.max(0.001, q); v.f = 0; v.np = 0.5 + 0.5 * back(q); }, function () { v.o = 1; v.np = 1; }); if (a[1] === 0 || j % 7 === 0) at(d, 1, null, function () { var p = XY(a[0]); burst(p[0], p[1] - 4, a[1] ? 2 : 6, DUST); }); });
    return t + Math.min(12, far) * 38 + (A.length > 1 ? 150 : 90);
  }
  function chest(e, t) { // 작은 보물은 그 칸에서 튀어나오고, 큰 보물은 화면 가운데로 솟는다
    var c = XY(e.at), k = +e.kind.slice(4), big = k === 6, m = [VW / 2, VH * 0.42]; at(t, 1, null, function () { V[e.at].it = "chest"; });
    if (!big) { var p = { n: "chest", x: c[0], y: c[1], k: 0.3 }, up = k === 2 ? 1.9 : 1.35; at(t, 260, function (q) { put(p, 1); p.k = 0.3 + (up - 0.3) * back(q); p.y = c[1] - 26 * out(q); }, function () { fx("boom", c[0], c[1] - 28, k === 2 ? 1.1 : 0.7); if (k === 2) fx("gather", c[0], c[1] - 28, 0.9); fly(e.r, c[0], c[1] - 40); }); at(t + 260 + (k === 2 ? 320 : 170), 170, function (q) { p.a = 1 - q; p.k = up * (1 - 0.4 * q); }, function () { put(p, 0); }); return t + (k === 2 ? 560 : 380); }
    at(t, 300, function (q) { var o = out(q); L.dim = 0.55 * q; L.big = { n: "box", x: c[0] + (m[0] - c[0]) * o, y: c[1] + (m[1] - c[1]) * o - 40 * Math.sin(q * Math.PI), k: 0.3 + 0.7 * o }; });
    at(t + 300, 640, function (q) { L.big = { n: "box", x: m[0] + (still ? 0 : Math.sin(q * 48) * (1 + q * 3)), y: m[1], k: 1 + 0.1 * q, rot: still ? 0 : Math.sin(q * 31) * 0.06 * (1 + q) }; L.rx = m[0]; L.ry = m[1]; L.rc = "226,150,255"; L.rays = q; }); t += 940;
    at(t, 1, null, function () { L.big = { n: "box", open: 1, x: m[0], y: m[1], k: 1.05 }; fx("boom", m[0], m[1], 2.1); fx("boom", m[0] - 96, m[1] - 50, 0.9); fx("boom", m[0] + 96, m[1] - 40, 0.9); fx("pillar", m[0], m[1] + 60, 1.7); prize(e.r, 2); }); at(t + 440, 1, null, function () { fx("boom", 70, 120, 1.1); fx("boom", VW - 70, 140, 1.1); }); at(t + 780, 1, null, function () { fx("boom", 100, VH - 110, 1); fx("boom", VW - 90, VH - 90, 1); });
    at(t + 1650, 220, function (q) { L.rays = 1 - q; L.dim = 0.55 * (1 - q); if (L.big) { L.big.a = 1 - q; L.big.k = 1.05 - 0.4 * q; } }, function () { L.big = null; L.rays = 0; L.rc = ""; pz.classList.add("hidden"); fly(e.r, m[0], m[1] - 60); }); return t + 1900;
  }
  function prize(r, big) { if (!r || !r.length) return; pz.className = "pz is-" + big; pz.innerHTML = r.map(function (q) { return "<span>" + q.icon + "<b>" + (q.amount || 1).toLocaleString() + "</b></span>"; }).join(""); }
  function prizeFly(e, t) { at(t, 1, null, function () { fx("gather", VW / 2, VH * 0.5, 1.5); fx("boom", VW / 2, VH * 0.5, 1.2); fly(e.r, VW / 2, VH * 0.5); }); at(t, 420, null, function () { if (!S.ask.length && !S.end) lock(0); }); return t + 440; }
  function trap(e, t) { // 덫이 튀어올라 닫히고 방패 하나가 깨진다
    var c = XY(e.at), p = { n: "trap", x: c[0], y: c[1], k: 0.4, z: 1.5 }; at(t, 150, function (q) { put(p, 1); p.k = 0.4 + 0.9 * back(q); p.y = c[1] - 14 * q; }); at(t + 150, 110, function (q) { p.k = 1.3 - 0.45 * q; p.y = c[1] - 14 + 14 * q; }, function () { fx("boom", c[0], c[1], 0.9); burst(c[0], c[1], 8, ["#c9a27a", "#8a5a34", "#ffcf7a"]); V[e.at].it = "trap"; });
    t += 260; if (e.had) { at(t, 380, function (q) { L.red = 0.42 * Math.sin(q * Math.PI); }, function () { L.red = 0; }); at(t + 60, 1, null, function () { heart(e.sh, 1); }); } at(t + 160, 200, function (q) { p.a = 1 - q; }, function () { put(p, 0); }); return t + 460;
  }
  function wake(e, t) { // 보스가 깨어 솟구치고, 펫 방패가 막아 깨진다. 방패가 없으면 그대로 끝
    var c = XY(e.at), v = V[e.at], m = [VW / 2, VH * 0.42], d = { n: "boss", face: v.face, x: c[0], y: c[1], k: 0.28 }, lose1 = e.t === "fail"; v.o = 0; at(t, 120, function (q) { v.h = q; L.down = -1; });
    at(t + 60, 340, function (q) { var o = out(q); L.big = d; d.x = c[0] + (m[0] - c[0]) * o; d.y = c[1] + (m[1] - c[1]) * o; d.k = 0.28 + 0.82 * back(q); L.red = 0.5 * q; }, function () { fx("boom", m[0], m[1], 2.2); }); t += 460;
    if (lose1) { at(t, 620, function (q) { d.k = 1.1 + 0.5 * io(q); L.red = 0.5 + 0.2 * q; }); at(t + 620, 260, function (q) { d.a = 1 - q; L.red = 0.7 - 0.25 * q; }, function () { L.big = null; }); at(t + 900, 1, null, lose); return t + 900; }
    var h = { n: "guard", pet: e.sh % 3, x: m[0], y: VH + 40, k: 1 }; at(t, 190, function (q) { L.big = d; h.y = VH + 40 + (m[1] + 44 - VH - 40) * out(q); L.guard = h; }, function () { fx("boom", m[0], m[1] + 30, 1.5); }); at(t + 570, 1, null, function () { heart(e.sh, 1); });
    at(t + 190, 380, function (q) { L.big = h; h.k = 1 + 0.2 * Math.sin(q * Math.PI); h.rot = still ? 0 : Math.sin(q * 26) * 0.06; }, function () { h.br = 1; fx("boom", m[0], m[1] + 44, 1.8); burst(m[0], m[1] + 44, 12, ["#7fb0ff", "#dbe9ff", "#3d6bc4"]); }); at(t + 570, 420, function (q) { L.big = h; h.y = m[1] + 44 + 70 * q * q; h.a = 1 - q; h.rot = 0.25 * q; L.red = 0.5 * (1 - q); }, function () { L.big = null; L.red = 0; }); return t + 1020;
  }
  function grow(e, t) { at(t, 1, null, function () { heart(e.sh, 0); fx("gather", 60, VH - 20, 1); if (!S.ask.length && !S.end) lock(0); }); return t + 420; }
  function fairy(e, t) { // 요정이 칸에서 날아올라 선물 두 개를 펼친다
    var c = XY(e.at), y1 = VH * (tr ? 0.17 : 0.2), d = { n: "fairy", x: c[0], y: c[1], k: 0.25 }; at(t, 1, null, function () { V[e.at].it = "fairy"; fx("gather", c[0], c[1], 0.9); });
    at(t + 80, 620, function (q) { var o = io(q); L.big = d; d.x = c[0] + (VW / 2 - c[0]) * o + Math.sin(q * 6.28) * 46 * (1 - q); d.y = c[1] + (y1 - c[1]) * o; d.k = 0.25 + 0.6 * o; L.dim = 0.62 * q; }, function () { fx("boom", d.x, d.y, 1.3); }); return t + 720;
  }
  function bats(e, t) { // 박쥐 한 마리가 솟아 넷으로 흩어져 숫자를 덮는다
    var c = XY(e.from), p = { n: "bat", x: c[0], y: c[1], k: 0.3, z: 1.6 }; at(t, 340, function (q) { V[e.from].it = "bat"; put(p, 1); p.k = 0.3 + 0.9 * back(q); p.y = c[1] - 34 * out(q); p.rot = Math.sin(q * 14) * 0.18; }, function () { put(p, 0); fx("fade", p.x, p.y, 0.9); }); t += 340;
    e.at.forEach(function (i, j) { var z = XY(i), b = { n: "bat", x: p.x, y: p.y, k: 1 }; at(t + j * 70, 430, function (q) { var o = io(q); put(b, 1); b.x = c[0] + (z[0] - c[0]) * o + Math.sin(q * 6.28 + j) * 26 * (1 - q); b.y = c[1] - 34 + (z[1] - c[1] + 34) * o - 30 * Math.sin(q * Math.PI); b.rot = Math.sin(q * 20 + j) * 0.2; }, function () { put(b, 0); V[i].b = 1; at(0, 160, function (q) { V[i].bk = 1.3 - 0.3 * q; }); }); }); return t + 700;
  }
  function batoff() { for (var i = 0; i < N; i++) if (V[i].b) (function (i) { V[i].b = 0; var z = XY(i), b = { n: "bat", x: z[0], y: z[1], k: 1 }, v = V[i]; if (still) return; at(0, 560, function (q) { put(b, 1); b.y = z[1] - (z[1] + 40) * q * q; b.x = z[0] + Math.sin(q * 9 + i) * 22; b.rot = Math.sin(q * 22) * 0.25; }, function () { put(b, 0); }); at(0, 380, function (q) { v.hi = 1 - q; }, function () { v.hi = 0; }); })(i); }
  function turn(e, t) { // 뒤척임: 덮인 돌 전체가 한 번 숨 쉬듯 들썩이고(어디서 옮겼는지는 보여 주지 않는다), 바뀐 숫자만 반짝인다
    at(t, 1, null, function () { L.wave = clk; }); at(t + 160, 640, null, function () { L.wave = null; });
    e.at.forEach(function (a) { var v = V[a[0]]; at(t + 420, 150, function (q) { v.np = 1 - 0.8 * q; v.hi = q; }, function () { v.n = a[1]; }); at(t + 570, 240, function (q) { v.np = 0.2 + 0.8 * back(q) + 0.35 * Math.sin(q * Math.PI); }, function () { v.np = 1; }); at(t + 810, 1500, function (q) { v.hi = 0.35 + 0.65 * Math.abs(Math.cos(q * Math.PI * 1.5)); if (q > 0.8) v.hi *= (1 - q) * 5; }, function () { v.hi = 0; }); }); return t + 860;
  }
  function light(e, t) { // 등불을 내려놓으면 둘레가 밝아지며 보스 자리에 깃발이 선다
    var c = XY(e.at), p = { n: "lamp", x: c[0], y: c[1] - 8, k: 1, z: 1.4 }; at(t, 240, function (q) { put(p, 1); p.y = c[1] - 8 - 26 * Math.sin(q * Math.PI); }, function () { fx("gather", c[0], c[1], 1.6); fx("boom", c[0], c[1], 1.7); }); t += 260;
    e.F.forEach(function (i, j) { at(t + 80 + j * 110, 240, function (q) { V[i].f = Math.max(0.01, q); }, function () { V[i].f = 1; var z = XY(i); burst(z[0], z[1] + 6, 4, DUST); }); }); var u1 = opens(e.L.map(function (a) { return [a[0], a[1] + 1, a[2]]; }), t); at(t + 420, 260, function (q) { p.a = 1 - q; p.y = c[1] - 8 - 30 * q; }, function () { put(p, 0); }); return Math.max(u1, t + 480 + e.F.length * 110);
  }

  // ── 요정의 선물: 큰 그림 두 장
  function giftPic(k) { // 이름 없이도 뜻이 통하게: 등불 = 밝아진 3 × 3, 방패 = 펫 방패 + 1, 나머지 = 그림과 수
    if (k === "core2" || k === "box3") return '<span class="v">' + (k === "core2" ? CORE : UBOX) + "<b>" + k.slice(-1) + "</b></span>";
    if (k === "shield") return '<span class="v"><i class="p2">' + pet(0, 1) + "</i><b>+1</b></span>";
    var h = "", D = [1, 2, "f", 0, "l", 2, 1, 1, 1]; D.forEach(function (n) { h += '<i style="background-position:' + (n === "f" ? 0 : -39) + 'px 0">' + (n === "f" ? '<u style="background-position:' + -44 * IC.flag + 'px 0"></u>' : n === "l" ? '<u class="lm" style="background-position:' + -44 * IC.lamp + 'px 0"></u>' : n ? '<b style="color:' + COL9[n] + '">' + n + "</b>" : "") + "</i>"; }); return '<span class="g9">' + h + "</span>";
  }
  function gifts() {
    lock(0); L.dim = 0.62; L.big = { n: "fairy", x: VW / 2, y: VH * (tr ? 0.17 : 0.2), k: 0.85 }; L.rx = VW / 2; L.ry = VH * (tr ? 0.17 : 0.2); L.rc = "190,240,255"; L.rays = 0.55; var K = R.gifts(S);
    gf.innerHTML = K.map(function (k) { return '<button type="button" data-k="' + k + '" aria-label="' + ctx.t("g_" + k) + '">' + giftPic(k) + "</button>"; }).join(""); gf.classList.remove("hidden", "is-off"); gf.style.setProperty("--tl", u("tiles")); set("gift");
    if (!still) at(0, 1e9, function () { if (L.big && L.big.n === "fairy") L.big.y = VH * (tr ? 0.17 : 0.2) + Math.sin(clk / 380) * 5; }); [].forEach.call(gf.children, function (b) { b.onclick = function () { pickGift(b); }; });
  }
  function pickGift(b) { if (busy || !S.ask.length || gf.classList.contains("is-off")) return; TL = TL.filter(function (a) { return a.d < 1e8; }); lock(1); gf.classList.add("is-off"); b.classList.add("on"); var ev = keep(R.choose(S, b.dataset.k, ctx.rand)); at(330, 200, function (q) { L.dim = 0.62 * (1 - q); L.rays = 0.55 * (1 - q); if (L.big) L.big.a = 1 - q; }, function () { gf.classList.add("hidden"); L.big = null; L.rays = 0; L.rc = ""; set("play"); show(ev); }); }
  function lampOn() { lock(0); L.aim = -1; set("where"); }

  // ── 누르기: 짧게 = 고른 도구로, 길게 · 오른쪽 버튼 = 깃발
  function hit(e) { var b = c2.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * VW, y = ((e.clientY - b.top) / b.height) * VH, r = tr ? Math.floor((x - (VW - H10 * T0) / 2) / T0) : Math.floor((y - (VH - H10 * T0) / 2) / T0), c = tr ? Math.floor((y - (VH - W8 * T0) / 2) / T0) : Math.floor((x - (VW - W8 * T0) / 2) / T0); return r < 0 || c < 0 || r >= H10 || c >= W8 ? -1 : r * W8 + c; }
  var press = null; function drop() { if (press && press.off) press.off(); press = null; L.down = -1; L.hold = 0; }
  ctx.on(c2, "contextmenu", function (e) { e.preventDefault(); });
  ctx.on(c2, "pointerdown", function (e) {
    if (end || !ctx.started || S.end) return; if (busy) { rate = 4; return; } if (S.ask.length) return; var i = hit(e); if (i < 0) return; e.preventDefault(); if (e.button === 2) { if (!S.lamp) plant(i); return; } if (e.button > 0) return;
    if (S.lamp) { L.aim = i; press = { i: i, lamp: 1 }; if (c2.setPointerCapture && e.isTrusted) c2.setPointerCapture(e.pointerId); return; }
    var v = V[i]; if (v.rock || has(S.O, i) || has(S.hit, i)) return; press = { i: i, x: e.clientX, y: e.clientY, t: clk }; L.down = i; if (tool === "dig" && S.at >= 0 && !v.c) { var me = press; at(130, 230, function (q) { if (press === me) L.hold = q; }); me.off = ctx.after(360, function () { if (press === me) { drop(); plant(i); } }); }
  });
  ctx.on(c2, "pointermove", function (e) { if (S.lamp && !busy && (press || e.pointerType === "mouse")) { var i = hit(e); if (i >= 0) L.aim = i; else if (press) L.aim = -1; return; } if (press && !press.lamp && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 14) drop(); });
  ctx.on(c2, "pointercancel", drop);
  ctx.on(c2, "pointerup", function (e) {
    var p = press; if (!p) return; drop(); if (busy || end || S.end) return;
    if (p.lamp) { var a = L.aim; if (a < 0) return; var ev = R.light(S, a, ctx.rand); L.aim = -1; if (!ev) return; keep(ev); set("play"); return show(ev); }
    if (tool === "flag" && S.at >= 0) { plant(p.i); return; } var i = p.i; if (has(S.F, i)) { nod(i); return; } var r = R.open(S, i, ctx.rand); if (r) show(keep(r));
  });
  function nod(i) { var v = V[i]; if (!still) at(0, 220, function (q) { v.f = 1 - 0.35 * Math.sin(q * Math.PI); }, function () { v.f = 1; }); }
  function plant(i) { var f = R.flag(S, i), v = V[i]; if (f == null) return; keep([]); seg(); if (f) at(0, 200, function (q) { v.f = Math.max(0.01, q); }, function () { var p = XY(i); v.f = 1; burst(p[0], p[1] + 8, 4, DUST); }); else at(0, 110, function (q) { v.f = 1 - q; }, function () { v.f = 0; }); }

  // ── 정해진 것을 먼저 저장하고, 받을 보상을 알린 뒤에 보여 준다. 수량은 돌려받은 것만 쓴다
  function where(x, y) { return { x: st.offsetLeft + (x / VW) * SW, y: st.offsetTop + (y / VW) * SW }; }
  function keep(ev) { ctx.save(S); if (S.at >= 0) ctx.keep(R.memo(S)); ev.forEach(function (e) { if (e.kind) e.r = ctx.give(e.name, e.kind, { at: where(VW / 2, VH / 2) }) || []; }); return ev; }

  // ── 버튼 · 방패 · 도구 · 보상 비행
  function pet(j, on) { return '<u style="background-position:' + -44 * (on ? IC.shield : IC.broken) + 'px 0"></u>' + (on ? '<u class="p" style="background-position:' + -44 * IC["pet" + (j % 3)] + 'px 0"></u>' : ""); }
  function hearts() { var h = ""; S.sl = Math.max(S.sl || 2, S.sh); for (var j = 0; j < S.sl; j++) h += '<span class="' + (j < S.sh ? "" : "is-br") + '">' + pet(j, j < S.sh) + "</span>"; if (hud.__h !== h) hud.innerHTML = hud.__h = h; hud.setAttribute("aria-label", ctx.t("n_shield") + " " + S.sh); }
  function heart(sh, broke) { var k = S.sh; S.sh = sh; hearts(); S.sh = k; var e = hud.children[broke ? sh : sh - 1]; if (e && !still) e.animate(broke ? [{ transform: "scale(1.5)", filter: "brightness(2.4)" }, { transform: "scale(.8)" }, { transform: "scale(1)", filter: "none" }] : [{ transform: "scale(0)" }, { transform: "scale(1.5)", filter: "brightness(1.8)" }, { transform: "scale(1)", filter: "none" }], 420); }
  function seg() { var n = S.end === "win" ? 0 : R.COUNT[day - 1] - S.F.length - S.hit.length, h = { dig: '<u style="background-position:' + -44 * IC.pick + 'px 0"></u><span>' + ctx.t("dig") + "</span>", flag: '<u style="background-position:' + -44 * IC.flag + 'px 0"></u><span>' + ctx.t("flag") + "</span><b>" + n + "</b>" }; [].forEach.call(sg.children, function (b) { var m = b.dataset.m; if (b.__h !== h[m]) b.innerHTML = b.__h = h[m]; b.classList.toggle("on", tool === m); b.setAttribute("aria-pressed", tool === m); }); }
  [].forEach.call(sg.children, function (b) { ctx.on(b, "click", function () { tool = b.dataset.m; seg(); hot = 120; }); });
  function set(m) {
    var play = m === "play"; mode = m; hud.classList.toggle("hidden", !play && m !== "gift" && m !== "where"); sg.classList.toggle("hidden", !play); btn.classList.toggle("hidden", play); act.classList.toggle("is-play", play); if (!hud.classList.contains("hidden")) hearts(); if (play) return seg();
    var h = m === "start" ? "<span>" + ctx.t("start") + '</span><i><img src="' + ctx.url("key") + '" alt="">1</i>' : m === "off" && end === "win" ? '<img src="' + ctx.url("ic_ok") + '" alt="' + ctx.t("clear") + '">' : "<span>" + ctx.t(m === "off" ? "again" : m) + "</span>";
    btn.classList.toggle("is-gold", m === "take"); btn.disabled = m === "off" || m === "gift" || m === "where"; if (btn.__h !== h) btn.innerHTML = btn.__h = h;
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

  // ── 끝: 잠든 보스가 하나씩 드러나고, 남은 방패가 코어가 되고, 큰 상자가 떨어져 열린다
  function finish() {
    lock(1); set("play"); var t = 0, c = [VW / 2, VH * 0.6], B = S.B.filter(function (b) { return !has(S.hit, b); }); tool = "dig"; seg();
    B.sort(function (a, b) { return a - b; }).forEach(function (b, j) { at(j * 75, 260, function (q) { V[b].z = q; V[b].f = V[b].f ? 1 - q : 0; }, function () { V[b].z = 1; }); }); t = B.length * 75 + 420;
    at(t, 340, function (q) { var y = q < 0.62 ? 1 - Math.pow(q / 0.62, 2) : Math.sin(((q - 0.62) / 0.38) * Math.PI) * 0.09; L.dim = 0.62 * q; L.big = { goal: 0, x: c[0], y: c[1] + 60 - y * 320 }; }, function () { fx("boom", c[0], c[1] + 40, 1.6); });
    at(t + 480, 680, function (q) { L.big = { goal: Math.min(14, 1 + Math.floor(q * 14)), x: c[0], y: c[1] + 60 }; L.rx = c[0]; L.ry = c[1]; L.rc = ""; L.rays = clamp(q * 1.6); }); at(t + 700, 1, null, function () { fx("boom", 70, 150, 1); fx("boom", VW - 64, 130, 1); }); at(t + 820, 1, null, win); at(t + 1300, 1, null, function () { lock(0); });
  }
  function win() {
    end = "win"; if (reveal("core1", VW / 2, VH * 0.6 - 10, VW / 2, tr ? VH * 0.34 : VH * 0.32, VW)) { fx("pillar", L.big.x, L.big.y, 1.7); fx("boom", L.big.x, L.big.y - 70, 2); }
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
  function shown() { look(); S.B.forEach(function (b) { if (!V[b].h) { V[b].z = 1; V[b].f = 0; } }); L.dim = 0.62; L.rays = 1; L.rx = VW / 2; L.ry = VH * 0.6; L.big = { goal: 14, x: VW / 2, y: VH * 0.6 + 60 }; } // 이미 끝난 판을 다시 열었을 때
  function take() { var a = st.getBoundingClientRect(), p = [].map.call(ov.querySelectorAll(".rew>span"), function (e) { var b = e.getBoundingClientRect(); return [((b.left - a.left + 16) / SW) * VW, ((b.top - a.top + b.height / 2) / SW) * VW]; }); ov.classList.add("hidden"); rew.forEach(function (r, i) { fly([r], p[i][0], p[i][1]); }); set("off"); ctx.done(); }
  function lose() { lock(1); ctx.fail(); end = "lose"; L.dim = 0.4; set(ctx.tries ? "off" : "again"); }

  // ── 시작: 돌이 줄마다 내려앉는다
  function begin(first) {
    look(); L.logo = 0; back0(); set("play"); if (S.end === "lose") return lose(); if (S.ask.length) return gifts(); if (S.end) return finish(); if (S.lamp) return lampOn(); if (still || !first) return; lock(1);
    V.forEach(function (v, i) { if (v.rock || v.o) return; var d = Math.floor(i / W8) * 45 + (i % W8) * 16, z = { n: "", q: 0 }; v.o = 0.999; at(d, 250, function (q) { v.o = Math.max(0.001, 0.999 * (1 - out(q))); }, function () { v.o = 0; }); }); at(760, 1, null, function () { lock(0); });
  }
  function start() { if (!ctx.start()) return; ctx.save(S); begin(true); }

  // ── 도움말
  function help(on) {
    hp.classList.toggle("hidden", !on); if (!on) return; var I = function (n) { return '<u style="background-position:' + -44 * IC[n] + 'px 0"></u>'; }, row = function (k, i) { return "<div>" + i + "<span><b>" + ctx.t("n_" + k) + "</b>" + ctx.t("d_" + k) + "</span></div>"; };
    hp.innerHTML = "<header>" + ctx.t("help") + '<button type="button" aria-label="' + ctx.t("close") + '"></button></header><p>' + ctx.t("h_top") + "</p>" + "<div><img src='" + ctx.url("goal") + "' alt=''><span><b>" + ctx.t("n_clear") + "</b>" + ctx.t("d_clear") + "<br>" + ctx.t("d_clear_core") + "</span></div>" + '<section><div class="ck">' + I("crack") + "<em>?</em>" + I("chest") + "<em>60%</em>" + I("trap") + "<em>40%</em></div><p>" + ctx.t("h_crack") + "</p></section>" + row("flag", I("flag")) + row("shield", '<i class="sh">' + pet(0, 1) + "</i>") + "<h4>" + ctx.t("h_ev") + "</h4>" + row("chest", I("chest")) + row("fairy", I("fairy")) + row("bat", I("bat")) + row("trap", I("trap")) + row("turn", '<u class="bs"></u>'); hp.style.setProperty("--bs", u("boss")); hp.scrollTop = 0; [].forEach.call(hp.querySelectorAll("p,div>span"), function (e) { var n = e.lastChild, i; if (!n || n.nodeType !== 3 || n.data.length < 9) return; i = document.createElement("span"); i.style.whiteSpace = "nowrap"; i.textContent = n.data.slice(-4); n.data = n.data.slice(0, -4); e.appendChild(i); }); /* 마지막 줄에 한 글자만 남지 않게 끝 네 글자는 붙여 둔다 */ hp.querySelector("button").onclick = function () { help(false); };
  }
  ctx.on(qb, "click", function () { help(hp.classList.contains("hidden")); });
  ctx.on(btn, "click", function () { if (mode === "start") start(); else if (mode === "take") take(); else if (mode === "again") ctx.retry(); });

  if (end) { if (end === "win") { shown(); title(""); } else { look(); L.dim = 0.4; } set(end === "win" || ctx.tries ? "off" : "again"); }
  else if (!ctx.started) { look(); L.logo = 1; back0(); set("start"); } else { if (!old) { ctx.save(S); if (S.at >= 0) ctx.keep(R.memo(S)); } begin(!old); }
  ctx.frame(tick); ctx.after(900, function () { st.classList.remove("is-in"); btn.classList.remove("is-in"); }); draw();
  var forced = false; return { force: function (k) { if (end || forced) return; forced = true; TL = []; L.fx = []; L.fly = []; L.big = null; L.red = L.rays = L.dim = 0; L.wave = null; [gf, pz].forEach(function (e) { e.classList.add("hidden"); }); if (L.logo) { L.logo = 0; back0(); } if (k === "clear") { S.end = "win"; finish(); } else { lose(); } } };
  }
});
})();
