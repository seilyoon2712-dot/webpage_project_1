// 7일 로테이션 「고대 유적 발굴」 규칙(콘텐츠 05 §1) — 화면을 모르는 순수 규칙. 게임 · 관리자 · 검사가 이 파일 하나를 같이 읽는다
//  판 S = { n: 쓴 열쇠, bx: 연 상자 = 끝낸 층, dx: 얻어 본 유물(비트 · 도감 1번 = 1), gi · gt: 덤을 굴린 수 · 나온 수, k: 이번 층에서 쓴 열쇠, p: 이번 층의 길("" 아직 · "l" 등불 · "p" 곡괭이 · "-" 고르지 않는 1층), fl: 흙 무너짐이 일어났나, L: 반딧불이 비춘 유물 번호들("03"),
//    B: 이번 층의 칸마다 "0" 모래 · "1" 판 자리 } · 그대로 저장한다
//  유물의 종류 · 자리, 무너질 자리, 등불 자리는 저장하지 않는다: 계정 · 회차(seed)로 정해져 다시 들어와도, 다른 기기에서도 같다. 그래서 이벤트가 열려 있는 동안 아래 표와 놓는 차례를 바꾸면 안 된다
(function () {
  "use strict";
  var BOXES = 10, SHAPE = ["", "2", "3", "4", "6", "2", "4", "L", "L", "6", "3"]; // 도감 1~10번의 모양
  var FLOOR = [[5, 5, "223"], [7, 7, "22334L"], [7, 7, "2223346"], [7, 7, "22334L6"], [7, 7, "2223346"], [7, 7, "223344L"], [7, 7, "2223346"], [7, 7, "22334L6"], [7, 7, "223346"], [6, 5, "234L"]]; // 가로 · 세로 · 유물
  var PLAIN = { 2: 1, 3: 2, 4: 3, 6: 4, L: 7 }; // 그 모양의 흔한 유물
  var HELP = { 25: 16, 49: 32, 30: 19 }, HELP_STEP = 5; // 판 칸 수 → 반딧불이 처음 나오는 열쇠 수
  var FORM = { // 모양 → 돌린 수(시계 방향)마다 칸 [x, y]
    2: [[[0, 0], [1, 0]], [[0, 0], [0, 1]]], 3: [[[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]]], 4: [[[0, 0], [1, 0], [0, 1], [1, 1]]],
    6: [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]]],
    L: [[[0, 0], [1, 0], [1, 1]], [[1, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1]]]
  };
  var rng = function (key) { return window.RotWeek.gift.rng(key); }, pick = function (a, rnd) { return a[Math.floor(rnd() * a.length)]; };
  var grade = function (n) { return n < 5 ? "" : n < 8 ? "rare" : n < 10 ? "unique" : "legend"; };
  function plan(seed) { // 특별한 유물이 묻힌 층 { 도감 번호: [층(1~10)…] }
    var rnd = rng(seed + "|유물 층"), cal = [4, 5, 7, 8], c = Math.floor(rnd() * 4), horn = pick([4, 6, 8, 10], rnd); if (cal[c] === horn) c = (c + 1) % 4;
    return { 5: [pick([2, 3, 4, 5], rnd), pick([6, 7, 8, 9, 10], rnd)], 6: [pick([2, 3, 4, 5], rnd), pick([6, 7, 8, 9, 10], rnd)], 8: [horn], 9: [cal[c]], 10: [pick([6, 7, 8, 9, 10], rnd)] };
  }
  var memo = {}, keys = [];
  function layout(seed, f) { // f층(0부터)의 판 { w, h, R: [{ n, cells, rot }], own: 칸 → 유물 번호(-1), fall: 무너질 자리(-1 = 없음) }
    var key = seed + "|" + f, o = memo[key]; if (o) return o;
    var q = FLOOR[f], w = q[0], h = q[1], P = plan(seed), rnd = rng(seed + "|층|" + f), used = {}, R, own, i, tries;
    var kinds = q[2].split("").map(function (s) { for (var n = 5; n <= 10; n++) if (SHAPE[n] === s && !used[n] && P[n] && P[n].indexOf(f + 1) >= 0) { used[n] = 1; return n; } return PLAIN[s]; });
    kinds.sort(function (a, b) { return FORM[SHAPE[b]][0].length - FORM[SHAPE[a]][0].length; }); // 큰 것부터 놓는다
    for (tries = 0; ; tries++) { // 겹치지 않게. 자리가 없으면 처음부터 다시
      own = []; for (i = 0; i < w * h; i++) own.push(-1); R = [];
      for (i = 0; i < kinds.length; i++) {
        var all = []; FORM[SHAPE[kinds[i]]].forEach(function (F, rot) { for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var c = F.map(function (d) { return x + d[0] < w && y + d[1] < h ? (y + d[1]) * w + x + d[0] : -1; }); if (c.every(function (j) { return j >= 0 && own[j] < 0; })) all.push({ n: kinds[i], cells: c, rot: rot }); } });
        if (!all.length) break; var r = pick(all, rnd); r.cells.forEach(function (j) { own[j] = i; }); R.push(r);
      }
      if (R.length === kinds.length) break;
    }
    o = memo[key] = { w: w, h: h, R: R, own: own, fall: f >= 2 ? Math.floor(rnd() * w * h) : -1, lamp: pick(pick(R, rnd).cells, rnd) };
    keys.push(key); if (keys.length > 12) delete memo[keys.shift()]; return o;
  }
  var zeros = function (f) { return new Array(FLOOR[f][0] * FLOOR[f][1] + 1).join("0"); };
  function fresh() { return { n: 0, bx: 0, dx: 0, gi: 0, gt: 0, k: 0, p: "-", fl: 0, L: "", B: zeros(0) }; }
  var end = function (S) { return S.bx >= BOXES; }, open = function (S, i) { return S.B.charAt(i) === "1"; };
  var ask = function (S) { return !end(S) && S.p === ""; }; // 갈림 계단에서 아직 고르지 않음
  function view(S, seed) { // 화면이 읽는 모양(열쇠 수는 바깥이 더한다). 다 끝났으면 마지막 층의 끝난 모습
    var f = Math.min(S.bx, BOXES - 1), M = layout(seed, f), want = [], lit = {}, at = {};
    M.R.forEach(function (r) { var s = SHAPE[r.n], done = r.cells.every(function (c) { return open(S, c); }); if (!at[s]) want.push(at[s] = { shape: s, total: 0, left: 0 }); at[s].total++; if (!done) at[s].left++; });
    want.sort(function (a, b) { return "234L6".indexOf(a.shape) - "234L6".indexOf(b.shape); });
    if (!end(S)) { if (S.p === "l") lit[M.lamp] = 1; S.L.split("").forEach(function (i) { M.R[i].cells.forEach(function (c) { lit[c] = 1; }); }); }
    return {
      floor: f + 1, floors: BOXES, opened: S.bx, w: M.w, h: M.h, cells: S.B.split("").map(Number),
      relics: M.R.map(function (r) { var op = r.cells.filter(function (c) { return open(S, c); }); return { n: r.n, cells: r.cells.slice(), open: op, done: op.length === r.cells.length, rot: r.rot }; }).filter(function (r) { return r.open.length; }),
      want: want, lit: Object.keys(lit).map(Number).filter(function (c) { return !open(S, c); }), wide: S.p === "p" && S.k === 0, choose: ask(S)
    };
  }
  function choose(S, way) { if (!ask(S) || (way !== "lamp" && way !== "pick")) return false; S.p = way === "lamp" ? "l" : "p"; return true; }
  // 파기(열쇠 1): { cells: 열린 칸들, fall: 저절로 열린 칸(없으면 -1), found: [도감 번호 · 다 찾은 차례], first: 도감에 처음인 번호, gifts: 덤 글자들, box: 몇 번째 상자(층을 끝냈을 때), last: 끝난 층의 모습, end } · 팔 수 없으면 null
  function dig(S, seed, i) {
    if (end(S) || ask(S) || !(i >= 0 && i < S.B.length) || open(S, i)) return null;
    var f = S.bx, M = layout(seed, f), e = { cells: [], fall: -1, found: [], first: [], gifts: [], box: 0, last: null, end: false }, x = i % M.w;
    var was = M.R.map(function (r) { return r.cells.every(function (c) { return open(S, c); }); }), put = function (c) { if (!open(S, c)) { S.B = S.B.slice(0, c) + "1" + S.B.slice(c + 1); e.cells.push(c); } };
    put(i); if (S.p === "p" && S.k === 0) { if (x > 0) put(i - 1); if (x < M.w - 1) put(i + 1); }
    S.n++; S.k++;
    if (!S.fl && M.fall >= 0 && e.cells.indexOf(M.fall) >= 0) { // 흙 무너짐: 숨은 자리를 파면 옆 칸 하나가 열린다
      var c = M.fall, y = Math.floor(c / M.w), a = []; x = c % M.w; if (x) a.push(c - 1); if (x < M.w - 1) a.push(c + 1); if (y) a.push(c - M.w); if (y < M.h - 1) a.push(c + M.w);
      a = a.filter(function (j) { return !open(S, j); }); S.fl = 1; if (a.length) { e.fall = pick(a, rng(seed + "|무너짐|" + f)); put(e.fall); }
    }
    M.R.forEach(function (r, j) {
      if (was[j] || !r.cells.every(function (c) { return open(S, c); })) return;
      e.found.push(r.n); if (!(S.dx >> (r.n - 1) & 1)) { S.dx |= 1 << (r.n - 1); e.first.push(r.n); }
      if (grade(r.n)) e.gifts = e.gifts.concat(window.RotWeek.gift.roll(S, seed, "dig", grade(r.n)));
    });
    var left = M.R.map(function (r, j) { return { j: j, m: r.cells.length, on: !r.cells.every(function (c) { return open(S, c); }) }; }).filter(function (r) { return r.on; });
    if (!left.length) { // 층을 끝냄 = 상자 하나 → 다음 층
      S.bx++; e.box = S.bx; e.end = end(S); if (e.end) return e;
      S.bx--; e.last = view(S, seed); S.bx++; e.last.opened = S.bx; S.k = 0; S.p = ""; S.fl = 0; S.L = ""; S.B = zeros(S.bx); return e;
    }
    var h0 = HELP[M.w * M.h]; if (S.k >= h0 && (S.k - h0) % HELP_STEP === 0) { // 반딧불: 아직 비추지 않은 가장 작은 유물
      left = left.filter(function (r) { return S.L.indexOf(String(r.j)) < 0; }).sort(function (a, b) { return a.m - b.m || a.j - b.j; }); if (left.length) S.L += left[0].j;
    }
    return e;
  }
  function clean(S) { // 불러올 때: 모양이 틀리면 null
    if (!S || typeof S.B !== "string") return null;
    var num = function (k) { return Math.max(0, Math.floor(Number(S[k]) || 0)); }, bx = num("bx"); if (bx > BOXES || S.B.length !== zeros(Math.min(bx, BOXES - 1)).length || /[^01]/.test(S.B)) return null;
    var m = FLOOR[Math.min(bx, BOXES - 1)][2].length;
    return { n: num("n"), bx: bx, dx: num("dx") & 1023, gi: num("gi"), gt: num("gt"), k: num("k"), p: bx === 0 ? "-" : /^[lp]?$/.test(S.p) ? S.p : "", fl: S.fl ? 1 : 0, L: String(S.L || "").split("").filter(function (c, i, a) { return c >= "0" && c < String(m) && a.indexOf(c) === i; }).join(""), B: S.B };
  }
  (window.RotWeek = window.RotWeek || {}).dig = { BOXES: BOXES, TOP: 10, FLOOR: FLOOR, SHAPE: SHAPE, fresh: fresh, clean: clean, layout: layout, plan: plan, view: view, choose: choose, dig: dig, ask: ask };
})();
