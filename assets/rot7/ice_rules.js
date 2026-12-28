// 7일 로테이션 「얼음성 보물창고」 규칙(지시서 75 §3) — 화면을 모르는 순수 규칙. 게임 · 관리자 · 검사가 이 파일 하나를 같이 읽는다
//  판 S = { n: 쓴 열쇠, bx: 연 상자, dx: 얻어 본 보물(비트 · 1단계 = 1 · 도감), bag: 다음에 나올 단계들("1121…"), gi · gt: 덤을 굴린 수 · 나온 수, B: 100글자 } · 그대로 저장한다
//   글자: "0" 빈칸 · "1"~"9" · "a"(10) 보물 · "q" "r" "s" "t" 언 보물 1 ~ 4단계 · "x" 봉인 상자 · "C" "T" "R" "G" "M" "D" "P" 덤(gift_rules.js · 누르면 사라짐).  칸 번호 = 줄 × 10 + 칸
//  상자가 원하는 보물은 아직 안 연 상자가 모두 같다: 몇 번째로 여는가로 정해진다(NEED)
//  나오는 자리와 순서는 계정 · 회차 · 쓴 열쇠 수로 정해져, 다른 기기에서 이어도 같은 수가 나온다
(function () {
  "use strict";
  var W = 10, TOP = 10, BOXES = 10, FROZEN = "qrst", COLD = [34, 20, 11, 5], CH = "0123456789a", GIFT = "CTRGMDP";
  var NEED = [7, 7, 8, 8, 8, 8, 8, 9, 9, 10];
  var BAGS = [[8, 2, 0, 0], [4, 5, 1, 0], [0, 2, 3, 5]]; // 연 상자 0~3 · 4~6 · 7~9 → 10개 한 벌의 1~4단계 수
  var OPEN = [24, 25, 33, 34, 35, 36, 43, 44, 45, 46, 53, 54, 55, 56, 63, 64, 65, 66, 74, 75];
  var BOX = [16, 51, 83, 48, 11, 88, 8, 90, 3, 96];
  function rng(key) { // 글자 → 난수열
    var h = 2166136261, i; for (i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
    return function () { h = (h + 0x6d2b79f5) | 0; var t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function mix(a, rnd) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function near(i) { var o = [], c = i % W; if (c) o.push(i - 1); if (c < W - 1) o.push(i + 1); if (i >= W) o.push(i - W); if (i < W * W - W) o.push(i + W); return o; }
  function lv(S, i) { return Math.max(0, CH.indexOf(S.B.charAt(i))); } // 움직일 수 있는 보물의 단계(아니면 0)
  function ice(S, i) { return FROZEN.indexOf(S.B.charAt(i)) + 1; } // 언 보물의 단계(아니면 0)
  function isBox(S, i) { return S.B.charAt(i) === "x"; }
  function isOpen(S, i) { var c = S.B.charAt(i); return CH.indexOf(c) >= 0 || GIFT.indexOf(c) >= 0; }
  function seen(S, i) { return isOpen(S, i) || near(i).some(function (j) { return isOpen(S, j); }); } // 열린 칸에 붙은 얼음 · 상자만 보인다
  function put(S, i, ch) { S.B = S.B.slice(0, i) + ch + S.B.slice(i + 1); }
  function empties(S) { var o = []; for (var i = 0; i < 100; i++) if (S.B.charAt(i) === "0") o.push(i); return o; }
  function need(S) { return S.bx < BOXES ? NEED[S.bx] : 0; }
  function many(a) { var o = []; a.forEach(function (n, i) { while (n-- > 0) o.push(i + 1); }); return o; }
  function fresh(seed) {
    var B = [], i, rnd = rng(seed + "|판"); for (i = 0; i < 100; i++) B.push("0"); BOX.forEach(function (b) { B[b] = "x"; });
    var ice = [], far = function (c) { return Math.pow(c % W - 4.5, 2) + Math.pow(Math.floor(c / W) - 4.5, 2); }; for (i = 0; i < 100; i++) if (B[i] === "0" && OPEN.indexOf(i) < 0) ice.push(i);
    ice = mix(ice, rnd).sort(function (a, b) { return far(a) - far(b); }); COLD.forEach(function (n, v) { ice.splice(0, n).forEach(function (c) { B[c] = FROZEN.charAt(v); }); }); // 가운데에서 가까운 칸부터 1 → 4단계
    return { n: 0, bx: 0, dx: 0, gi: 0, gt: 0, bag: "", B: B.join("") };
  }
  function got(S, v) { var b = 1 << (v - 1), f = !(S.dx & b); S.dx |= b; return f; } // 도감에 적는다 → 처음이면 true
  function canDraw(S) { return S.bx < BOXES && empties(S).length >= 2; }
  // 열쇠 1 = 보물 2개. [{ i, v, first: 도감에 처음 }] · 꺼낼 수 없으면 null
  function draw(S, seed) {
    if (!canDraw(S)) return null;
    var rnd = rng(seed + "|" + S.n), out = [];
    for (var k = 0; k < 2; k++) {
      if (!S.bag) S.bag = mix(many(BAGS[S.bx < 4 ? 0 : S.bx < 7 ? 1 : 2]), rnd).join("");
      var e = empties(S), i = e[Math.floor(rnd() * e.length)], v = Number(S.bag.charAt(0));
      S.bag = S.bag.slice(1); put(S, i, CH.charAt(v)); out.push({ i: i, v: v, first: got(S, v) });
    }
    S.n++; return out;
  }
  // a를 b에 놓으면: "move" 옮김 · "merge" 합침 · "melt" 얼음 녹임 · "box" 상자 열기 · "" 안 됨
  function gift(S, i) { var c = S.B.charAt(i); return GIFT.indexOf(c) >= 0 ? c : ""; } // 그 칸의 덤(없으면 "")
  function take(S, i) { var c = gift(S, i); if (c) put(S, i, "0"); return c; } // 누름 → 칸을 비우고 종류
  function toss(S, seed, b, v) { // v단계 둘을 b에서 합친 뒤: 덤이 나오면 가장 가까운 빈칸에 떨어진다. { k: 종류, i: 칸(-1 = 빈칸이 없어 바로 받음) } 또는 null
    var L = window.RotWeek.gift.roll(S, seed, "ice", v), e = empties(S), r, bd = 99, best = []; if (!L.length) return null;
    e.forEach(function (i) { var d = Math.max(Math.abs(i % W - b % W), Math.abs(Math.floor(i / W) - Math.floor(b / W))); if (d < bd) { bd = d; best = []; } if (d === bd) best.push(i); });
    if (!best.length) return { k: L[0], i: -1 };
    r = best[Math.floor(window.RotWeek.gift.rng(seed + "|덤 자리|" + S.gt)() * best.length)]; put(S, r, L[0]); return { k: L[0], i: r };
  }
  function can(S, a, b) {
    var v = lv(S, a); if (!v || a === b || b < 0 || b > 99) return "";
    if (S.B.charAt(b) === "0") return "move";
    if (lv(S, b) === v) return v < TOP ? "merge" : "";
    if (!seen(S, b)) return "";
    return ice(S, b) === v ? "melt" : isBox(S, b) && need(S) === v ? "box" : "";
  }
  // 놓기: { t, a, b, v(새 단계 · 상자면 들어간 단계), show: 새로 속이 보이는 칸들, first: 처음 만든 보물, box: 몇 번째 상자(1~10), end, gift: { k, i } } · 안 되면 null
  function move(S, a, b, seed) {
    var t = can(S, a, b), v = lv(S, a), hid; if (!t) return null;
    hid = t === "melt" || t === "box" ? near(b).filter(function (j) { return !seen(S, j); }) : [];
    var e = { t: t, a: a, b: b, v: v, show: hid }; put(S, a, "0");
    if (t === "box") { put(S, b, "0"); S.bx++; e.box = S.bx; e.end = S.bx === BOXES; if ((S.bx === 4 || S.bx === 7)) S.bag = ""; } // 나오는 단계가 바뀌는 상자 = 새 주머니부터
    else { if (t !== "move") { e.v = ++v; e.first = got(S, v); } put(S, b, CH.charAt(v)); if (t !== "move") e.gift = toss(S, seed, b, v - 1); }
    return e;
  }
  // 끌던 것을 놓은 곳(x · y = 칸 단위 소수, 칸 가운데 = 0.5) → 칸 번호. 한 칸 안에 합치거나 열 수 있는 곳이 있으면 그쪽을 먼저. 없으면 -1
  function drop(S, a, x, y) {
    var best = -1, bd = 1.0001, c = Math.floor(x), r = Math.floor(y), i, d, t;
    for (i = 0; i < 100; i++) { t = can(S, a, i); if (!t || t === "move") continue; d = Math.hypot(i % W + 0.5 - x, Math.floor(i / W) + 0.5 - y); if (d < bd) { bd = d; best = i; } }
    if (best >= 0) return best;
    i = c >= 0 && c < W && r >= 0 && r < W ? r * W + c : -1; return i >= 0 && can(S, a, i) ? i : -1;
  }
  function pair(S) { // 지금 할 수 있는 것 하나 [a, b] — 상자 · 얼음 · 합치기 순서. 없으면 null
    var T = [], i, k, a, b, W3 = ["box", "melt", "merge"]; for (i = 0; i < 100; i++) if (lv(S, i)) T.push(i);
    for (k = 0; k < 3; k++) for (a = 0; a < T.length; a++) for (b = 0; b < 100; b++) if (can(S, T[a], b) === W3[k]) return [T[a], b];
    return null;
  }
  function clean(S) { // 불러올 때: 모양이 틀리면 null
    if (!S || typeof S.B !== "string" || !/^[0-9aqrstxCTRGMDP]{100}$/.test(S.B)) return null;
    var num = function (k) { return Math.max(0, Math.floor(Number(S[k]) || 0)); }, bx = BOXES - (S.B.match(/x/g) || []).length, n = num("n");
    return bx >= 0 ? { n: n, bx: bx, dx: num("dx") & 1023, gi: num("gi"), gt: num("gt"), bag: String(S.bag || "").replace(/[^1-4]/g, "").slice(0, 10), B: S.B } : null;
  }
  (window.RotWeek = window.RotWeek || {}).ice = { W: W, TOP: TOP, BOXES: BOXES, NEED: NEED, fresh: fresh, clean: clean, need: need, lv: lv, ice: ice, isBox: isBox, seen: seen, empties: empties, canDraw: canDraw, draw: draw, can: can, move: move, gift: gift, take: take, drop: drop, pair: pair };
})();
