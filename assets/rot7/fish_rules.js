// 7일 로테이션 「구름바다 낚시」 규칙(콘텐츠 05 §2) — 화면을 모르는 순수 규칙. 게임 · 관리자 · 검사가 이 파일 하나를 같이 읽는다
//  판 S = { n: 쓴 열쇠 = 낚은 수, bx: 연 상자, dx: 낚아 본 물고기(비트 · 도감 1번 = 1), gi · gt: 덤을 굴린 수 · 나온 수, kg: 지금 상자에 모인 무게, l: 바로 전에 낚은 물고기, sc: 물고기 떼의 남은 횟수, p: 고르기("" 없음 · "?" 아직 · "b" 대형 · "s" 소형) } · 그대로 저장한다
//  물고기 차례와 떼가 오는 번은 저장하지 않는다: 계정 · 회차(seed)로 정해져 다시 들어와도, 다른 기기에서도 같다. 그래서 이벤트가 열려 있는 동안 아래 표와 섞는 차례를 바꾸면 안 된다
//  판정(1 퍼펙트 · 2 굿 · 3 미스)은 화면이 잰다. 물고기는 놓치지 않는다
(function () {
  "use strict";
  var BOXES = 10, GOAL = [150, 300, 300, 300, 300, 300, 300, 400, 300, 350], FIRST = 270, ALL = 480; // 상자마다 모을 무게(합 3,000kg) · 수가 정해진 앞 번 · 차례를 만들어 두는 길이
  var COUNT = [48, 48, 48, 48, 25, 25, 25]; // 처음 270번에 나오는 노멀 4종 · 레어 3종의 수. 유니크 · 레전드는 1번씩
  var KG = { "": [10, 9, 8], b: [14, 11, 8], s: [11, 11, 11] }, BIG = [25, 23, 20], BIG_AT = 20, SCHOOL = 2, SCHOOL_N = 3;
  var rng = function (key) { return window.RotWeek.gift.rng(key); };
  var grade = function (n) { return n < 5 ? "" : n < 8 ? "rare" : n < 10 ? "unique" : "legend"; };
  function draw(left, rnd, not) { // 남은 수만큼의 확률로 한 종(1~7). not에 있는 것은 빼고. 없으면 0
    var sum = 0, i, r; for (i = 0; i < 7; i++) if (not.indexOf(i + 1) < 0) sum += left[i]; r = rnd() * sum;
    for (i = 0; i < 7; i++) if (not.indexOf(i + 1) < 0 && left[i] > 0 && (r -= left[i]) < 0) return i + 1;
    return 0;
  }
  var memo = {}, keys = [];
  function order(seed) { // 물고기 차례(0부터). 같은 물고기가 잇달아 나오지 않는다
    var o = memo[seed], t, i, f, rnd; if (o) return o;
    for (t = 0; !o; t++) {
      rnd = rng(seed + "|물고기|" + t); var at = {}, put = function (n, a) { var k; do k = a - 1 + Math.floor(rnd() * (FIRST - a + 1)); while (at[k]); at[k] = n; }, left = COUNT.slice(), L = [];
      put(8, 101); put(9, 101); put(10, 141);
      for (i = 0; i < ALL; i++) { if (i === FIRST) left = COUNT.slice(); if (at[i]) { L.push(at[i]); continue; } f = draw(left, rnd, [L[i - 1]]); if (!f) break; left[f - 1]--; L.push(f); }
      if (L.length === ALL) o = L;
    }
    memo[seed] = o; keys.push(seed); if (keys.length > 4) delete memo[keys.shift()]; return o;
  }
  function schoolAt(seed, blk) { return 3 + Math.floor(rng(seed + "|물고기 떼|" + blk)() * 24); } // 30번마다 1번: 3~26번째를 낚으면 떼가 온다 → 다음 3번에 +2kg
  function fresh() { return { n: 0, bx: 0, dx: 0, gi: 0, gt: 0, kg: 0, l: 0, sc: 0, p: "" }; }
  var goal = function (S) { return GOAL[Math.min(S.bx, BOXES - 1)]; }, end = function (S) { return S.bx >= BOXES; }, has = function (S, f) { return S.dx >> (f - 1) & 1; };
  var big = function (S) { return !end(S) && goal(S) - S.kg <= BIG_AT; }; // 상자 앞 큰 물고기: 어떻게 당겨도 상자가 열린다. 고르기 · 떼와 겹치면 이것이 먼저고 그것들은 다음 번으로 미뤄진다
  var ask = function (S) { return !end(S) && !big(S) && S.p === "?"; };
  function next(S, seed) { // 이번에 낚을 물고기
    var L = order(seed), n = S.n % ALL, f = L[n], i;
    if (S.bx >= BOXES - 1) for (i = 1; i <= 10; i++) if (!has(S, i)) return i; // 9번째 상자까지 못 만난 종류는 바로 다음부터 차례로
    return f === S.l || f > 7 && has(S, f) ? draw(COUNT, rng(seed + "|대신|" + S.n), [S.l, L[(n + 1) % ALL]]) : f;
  }
  function view(S, seed) { // 화면이 읽는 모양(열쇠 수는 바깥이 더한다)
    var f = next(S, seed), b = big(S);
    return { opened: S.bx, boxes: BOXES, kg: end(S) ? goal(S) : S.kg, goal: goal(S), fish: f, big: b, bonus: S.sc, choose: ask(S), pick: b ? "" : S.p === "b" ? "big" : S.p === "s" ? "small" : "" };
  }
  function choose(S, way) { if (!ask(S) || (way !== "big" && way !== "small")) return false; S.p = way === "big" ? "b" : "s"; return true; }
  // 당기기(열쇠 1): { fish, judge, kg: 이번 무게, big, first: 도감에 처음, gifts: 덤 글자들, school: 이번에 떼가 옴, box: 몇 번째 상자(열렸을 때), end } · 당길 수 없으면 null
  function pull(S, seed, judge) {
    if (end(S) || ask(S) || [1, 2, 3].indexOf(judge) < 0) return null;
    var f = next(S, seed), b = big(S), way = b ? "" : S.p, j = way === "s" ? 2 : judge, e = { fish: f, judge: j, kg: 0, big: b, first: !has(S, f), gifts: [], school: false, box: 0, end: false }, pos;
    e.kg = b ? BIG[j - 1] : KG[way][j - 1] + (S.sc ? SCHOOL : 0);
    if (!b) { if (S.sc) S.sc--; S.p = ""; }
    S.dx |= 1 << (f - 1); S.l = f; S.kg += e.kg; if (grade(f)) e.gifts = window.RotWeek.gift.roll(S, seed, "fish", grade(f) + j);
    pos = S.n % 30 + 1; if (pos === schoolAt(seed, Math.floor(S.n / 30))) { S.sc = SCHOOL_N; e.school = true; }
    var G = goal(S); S.n++; if ((S.n + 1) % 10 === 0) S.p = "?"; // 10 · 20 · 30번째 = 고르기
    if (S.kg >= G) { S.bx++; e.box = S.bx; e.end = end(S); S.kg = e.end ? 0 : S.kg - G; } // 넘친 무게는 다음 상자로
    return e;
  }
  function clean(S) { // 불러올 때: 모양이 틀리면 null
    if (!S || typeof S.p !== "string" || !/^[?bs]?$/.test(S.p)) return null;
    var num = function (k) { return Math.max(0, Math.floor(Number(S[k]) || 0)); }, bx = num("bx"), kg = num("kg"); if (bx > BOXES || kg >= GOAL[Math.min(bx, BOXES - 1)]) return null;
    return { n: num("n"), bx: bx, dx: num("dx") & 1023, gi: num("gi"), gt: num("gt"), kg: kg, l: Math.min(10, num("l")), sc: Math.min(SCHOOL_N, num("sc")), p: S.p };
  }
  (window.RotWeek = window.RotWeek || {}).fish = { BOXES: BOXES, TOP: 10, GOAL: GOAL, fresh: fresh, clean: clean, order: order, next: next, view: view, choose: choose, pull: pull, ask: ask };
})();
