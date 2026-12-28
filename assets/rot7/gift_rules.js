// 7일 이벤트 공통: 상자 보상표 + 덤(지시서 75 §2 · §2-2). 덤 = 좋은 것을 얻는 순간 확률로 나온다. 세 이벤트가 이 표 하나를 같이 쓴다
//  나올지 · 무엇이 나올지 = 계정 · 회차 · 몇 번째 굴림인지로 정해진 차례 → 새로고침하거나 다른 기기에서 이어도 다시 뽑히지 않는다
//  판 S에 gi(굴린 수) · gt(나온 수)를 적는다. 종류 글자: C 크레딧 1 · T 카드 티켓 1 · R 룬 티켓 1 · G M D 버프 이용권 5분 1장(골드 · 숙련도 · 단수 — 벌에서는 B 하나로 섞고 종류는 차례가 정한다) · P 펫 코어 1
(function () {
  "use strict";
  var BAG = "CCCTTRRBBPPP"; // 12개 한 벌
  var TABLE = { // [확률 %, 수]
    ice: { 4: [8, 1], 5: [12, 1], 6: [25, 1], 7: [35, 1], 8: [50, 1], 9: [100, 1] }, // 합치는(녹이는) 두 보물의 단계
    dig: { rare: [80, 2], unique: [100, 3], legend: [100, 5] }, // 다 찾은 유물의 등급
    fish: { rare1: [25, 1], rare2: [15, 1], rare3: [5, 1], unique1: [100, 4], unique2: [100, 3], unique3: [100, 3], legend1: [100, 7], legend2: [100, 5], legend3: [100, 5] } // 낚은 물고기의 등급 + 판정(1 퍼펙트 · 2 굿 · 3 미스)
  };
  var BOX = [ // 상자 10개의 보상(세 이벤트 같음 · 지시서 75 §2) [종류, 수] — 종류 = 게임 QREW의 이름
    [["credit", 1], ["box", 8]],
    [["credit", 1], ["tCard", 4], ["tRune", 4]],
    [["credit", 1], ["box", 14]],
    [["credit", 1], ["tCard", 6], ["tRune", 6], ["buffGold", 10]],
    [["credit", 1], ["box", 22]],
    [["credit", 2], ["tCard", 7], ["tRune", 7], ["buffGold", 10]],
    [["credit", 2], ["box", 36], ["tCard", 8], ["tRune", 8], ["rCard", 1], ["rRune", 1]],
    [["credit", 1], ["box", 14]],
    [["credit", 1], ["tCard", 5], ["tRune", 5]],
    [["credit", 2], ["box", 20], ["tCard", 8], ["tRune", 8], ["rRune", 1], ["buffGold", 20]]
  ];
  function rng(key) { var h = 2166136261, i; for (i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619); return function () { h = (h + 0x6d2b79f5) | 0; var t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function kind(seed, i) { var a = BAG.split(""), rnd = rng(seed + "|덤 벌|" + Math.floor(i / 12)), k, j, t; for (k = 11; k > 0; k--) { j = Math.floor(rnd() * (k + 1)); t = a[k]; a[k] = a[j]; a[j] = t; } k = a[i % 12]; return k === "B" ? "GMD".charAt(Math.floor(rng(seed + "|덤 버프|" + i)() * 3)) : k; }
  function roll(S, seed, game, at) { // → 나온 종류 글자들(없으면 [])
    var q = TABLE[game][at], out = [], i; if (!q) return out;
    S.gi = (S.gi || 0) + 1; S.gt = S.gt || 0;
    if (rng(seed + "|덤|" + S.gi)() * 100 >= q[0]) return out;
    for (i = 0; i < q[1]; i++) out.push(kind(seed, S.gt++));
    return out;
  }
  (window.RotWeek = window.RotWeek || {}).gift = { BOX: BOX, BAG: BAG, TABLE: TABLE, roll: roll, rng: rng };
})();
