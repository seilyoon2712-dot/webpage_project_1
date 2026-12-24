// 로테이션 이벤트 1회차 「말판 — 보물 발판」. 버튼을 눌러 나온 수(1~6)만큼 나아가 12번 안에 성(30번)에 도착한다
//  틀: docs/rot_frame.md. 저장 · 지급 · 횟수는 틀 바깥이 맡고, 여기서는 도중 보상 번호(그 판에서 몇 번째로 밟은 상자인지 1~4 · 다시 하기를 합쳐서 센다) · 클리어 · 실패만 알린다
//  칸 배치는 회차 며칠째(1~4)로 정해진다(모두에게 같다). 나오는 수만 ctx.rand()
RotFrame.define({
  id: "path",
  hero: true,
  images: {
    feet: "feet.png", bg: "bg.png", gate: "gate.png", goal: "goal.png", chest: "chest.png", wing: "wing.png", pad_empty: "pad_empty.png", pad_reward: "pad_reward.png", pad_jump: "pad_jump.png", lit_0: "lit_0.png", lit_1: "lit_1.png", lit_2: "lit_2.png", lit_3: "lit_3.png", lit_4: "lit_4.png", fall_l: "fall_l.png", fall_r: "fall_r.png", fall_b: "fall_b.png", fx_chest: "fx_chest.png", fx_wing: "fx_wing.png", fx_gather: "fx_gather.png", fx_boom: "fx_boom.png", fx_step: "fx_step.png", fx_fade: "fx_fade.png", fx_pillar: "fx_pillar.png", fx_goal: "fx_goal.png", chest_open: "chest_open.png", goal_open: "goal_open.png",
    btn_go: "../ui/btn_go.png", btn_go_on: "../ui/btn_go_on.png", btn_win: "../ui/btn_win.png", btn_win_on: "../ui/btn_win_on.png", btn_off: "../ui/btn_off.png", cell_on: "../ui/cell_on.png", slot: "../ui/slot.png", gauge_gold: "../ui/gauge_gold.png", ic_ok: "../ui/ic_ok.png", space: "../ui/space.png"
  },
  css: `.w{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:linear-gradient(rgba(4,6,15,.55),rgba(4,6,15,.55)),#070b1e var(--space) 50% 30%/cover;image-rendering:pixelated}
.w.is-row{flex-direction:row;align-items:flex-end}
.st{position:relative;flex:none;border-radius:8px;overflow:hidden;background:#070b1e;box-shadow:0 0 0 2px #04060f}
.st.is-in{animation:p-st .3s ease-out both}@keyframes p-st{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}
.b{flex:none;height:52px;display:flex;align-items:center;justify-content:center;position:relative;padding:0 14px;margin:0;border:0 solid transparent;border-image:var(--go) 8 fill/16px round stretch;background:none;image-rendering:pixelated;font:inherit;font-size:17px;font-weight:900;color:#fff;text-shadow:0 2px 0 rgba(4,6,15,.6);touch-action:manipulation;cursor:pointer}
.b:active{border-image-source:var(--go-on)}.b:active>*{transform:translateY(1px)}
.b.is-gold{border-image-source:var(--win);color:#ffe29a}.b.is-gold:active{border-image-source:var(--win-on)}
.b:disabled{border-image-source:var(--off);color:#cbd5e1;cursor:default}.b:disabled>*{transform:none}
.b:focus-visible{outline:2px solid #ffe08a;outline-offset:-4px}
.b>img{height:28px;image-rendering:pixelated}.b>i{position:absolute;right:16px;font-style:normal;display:inline-flex;align-items:center;font-size:20px;color:#ffe08a}.b>i::before{content:"";width:2px;height:24px;margin-right:10px;background:rgba(228,230,255,.28)}
.b.is-in{animation:p-b .28s cubic-bezier(.2,1.4,.4,1) .5s both}@keyframes p-b{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.hidden{display:none!important}
.rp{position:absolute;inset:0;overflow:hidden;transform-origin:100% 0;will-change:transform;container-type:inline-size}
.rp img,.rp canvas{image-rendering:pixelated}
.rp-l{position:absolute;inset:0;width:100%;height:100%}.rp-top{pointer-events:none}
.rp-me{position:absolute;width:0;height:0;pointer-events:none}
.rp-me>canvas{position:absolute;left:-8.75cqw;bottom:-2cqw;width:17.5cqw;height:17.5cqw;transform-origin:50% 89%;will-change:transform;filter:drop-shadow(0 0 1px rgba(255,255,255,.9))}
.rp-num{position:absolute;left:0;bottom:16.5cqw;transform:translateX(-50%);display:flex;width:max-content;align-items:center;gap:4px;padding:3px 12px 3px 4px;border:2px solid #04060f;border-radius:10px;background:#fef3c7;box-shadow:inset 0 -3px #f2cf85;transform-origin:50% 100%}
.rp-num.is-pop{animation:p-num .2s cubic-bezier(.2,1.5,.4,1) both}.rp-num.is-run{transform:translateX(-50%) scale(.62);transition:transform .12s ease-out}
@keyframes p-num{from{transform:translateX(-50%) scale(.2);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}
.rp-num>img{width:32px}.rp-num>b{font-size:28px;line-height:1;font-weight:900;color:#5b2608}
.rp-me.is-low .rp-num{bottom:auto;top:3cqw;transform-origin:50% 0}
.ov{position:absolute;inset:0;z-index:2;pointer-events:none}
.ttl{position:absolute;left:0;right:0;top:6%;padding:8px 0 10px;text-align:center;font-size:44px;font-weight:900;line-height:1.1;color:#fff3c4;background:linear-gradient(90deg,rgba(4,6,15,0),rgba(4,6,15,.9) 16% 84%,rgba(4,6,15,0));text-shadow:0 3px 0 #a8480a,0 -2px 0 #04060f,2px 0 0 #04060f,-2px 0 0 #04060f,0 6px 0 #04060f;animation:p-ttl .42s cubic-bezier(.2,1.4,.4,1) both}
.ttl::before,.ttl::after{content:"";position:absolute;left:8%;right:8%;height:2px;background:linear-gradient(90deg,transparent,#ffcf5c,transparent)}.ttl::before{top:0}.ttl::after{bottom:0}
@keyframes p-ttl{from{transform:scale(1.7);opacity:0}to{transform:none;opacity:1}}
.gain{position:absolute;left:0;right:0;bottom:0;padding:26px 0 14px;display:flex;flex-direction:column;align-items:center;gap:9px;background:linear-gradient(180deg,rgba(4,6,15,0),rgba(4,6,15,.88) 38%)}
.rew{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.rew>span{display:inline-flex;align-items:center;gap:4px;padding:5px 10px 5px 7px;border-radius:10px;background:rgba(15,23,42,.92);border:1px solid rgba(253,230,138,.45);font-size:15px;font-weight:800;color:#fef3c7;white-space:nowrap;animation:p-gain .4s cubic-bezier(.2,1.4,.4,1) .12s both}.rew>span:nth-child(2){animation-delay:.2s}.rew>span:nth-child(n+3){animation-delay:.28s}
.rew svg{width:26px;height:26px}
@keyframes p-gain{from{transform:translateY(-70px) scale(.3);opacity:0}to{transform:none;opacity:1}}
.pips{display:flex;align-items:center;gap:7px}.pips>i{width:34px;height:14px;border:0 solid transparent;border-image:var(--slot) 6 fill/6px;image-rendering:pixelated;position:relative}
.pips>i.on::after{content:"";position:absolute;inset:4px;background:var(--gold) 0 0/8px 100%;image-rendering:pixelated}.pips>i.new::after{transform-origin:0 50%;animation:p-pip .4s ease-out .45s both}@keyframes p-pip{from{transform:scaleX(0)}to{transform:none}}
.pips>img{width:46px;image-rendering:pixelated}.pips.is-full>img{animation:p-full .5s cubic-bezier(.2,1.5,.4,1) .85s both;filter:drop-shadow(0 0 5px #ffd35c)}@keyframes p-full{45%{transform:scale(1.35,.8)}}
.tray{position:absolute;z-index:3;left:6px;top:6px;display:flex;gap:6px;pointer-events:none;opacity:0;transition:opacity .18s}.tray.on{opacity:1}
.tray>span{display:flex;align-items:center;gap:4px;height:38px;padding:0 11px 0 7px;border:0 solid transparent;border-image:var(--cell) 6 fill/12px;image-rendering:pixelated;font-size:18px;font-weight:900;color:#fff}.tray svg{width:26px;height:26px}
.fly{position:absolute;z-index:4;left:0;top:0;width:28px;height:28px;pointer-events:none;will-change:transform;filter:drop-shadow(0 0 4px rgba(255,224,130,.9))}.fly svg{width:28px;height:28px}
.rot-still *{animation:none!important;transition:none!important}`,
  text: {
    go: { ko: "나아가기", en: "Go", "zh-Hans": "前进", "zh-Hant": "前進", ja: "進む" },
    again: { ko: "다시 하기", en: "Try again", "zh-Hans": "再来一次", "zh-Hant": "再來一次", ja: "もう一度" },
    take: { ko: "받기", en: "Claim", "zh-Hans": "领取", "zh-Hant": "領取", ja: "受け取る" },
    clear: { ko: "클리어", en: "Clear", "zh-Hans": "通关", "zh-Hant": "通關", ja: "クリア" }
  },
  create(ctx) {
  var W = 256, H = 320, still = ctx.reduced, clk = 0, IM = {}, P = {}, T = { list: [], fx: [] }, BAG = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 12.5 V8 Q18.5 3.5 24 3.5 Q29.5 3.5 29.5 8 V12.5" fill="none" stroke="#bbf7d0" stroke-width="2.8" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V41 Q39 45 35 45 H13 Q9 45 9 41 Z" fill="#15803d" stroke="#bbf7d0" stroke-width="2.4" stroke-linejoin="round"/><rect x="13.5" y="30.5" width="21" height="11" rx="2.6" fill="#166534" stroke="#bbf7d0" stroke-width="2.1"/><path d="M17 34.5 H31" stroke="#bbf7d0" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V24 Q24 31 9 24 Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="2.2" stroke-linejoin="round"/><rect x="22" y="23" width="4" height="7" fill="#713f12"/><rect x="19.6" y="25" width="8.8" height="7.2" rx="1.3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/><rect x="22.5" y="27.3" width="3" height="2.6" fill="#78350f"/></svg>';
  var DAY = [[[5, 6, 8, 9, 16, 18, 20, 25, 27, 29], [17, 24, 26]], [[5, 6, 9, 10, 12, 14, 21, 23, 25, 27], [11, 22, 24]], [[4, 6, 8, 11, 13, 15, 21, 22, 24, 26], [5, 12, 23]], [[4, 5, 7, 9, 14, 16, 18, 19, 24, 26], [6, 15, 23]]][ctx.day - 1];
  var kind = function (i) { return DAY[0].indexOf(i) >= 0 ? "reward" : DAY[1].indexOf(i) >= 0 ? "jump" : "empty"; };
  var ROAD = [[16,278],[35,263],[62,251],[91,247],[120,244],[150,241],[179,238],[199,221],[180,208],[151,206],[121,207],[92,209],[63,205],[52,185],[70,171],[99,169],[129,171],[158,173],[187,170],[199,154],[176,140],[146,138],[117,136],[87,135],[60,129],[56,108],[85,103],[114,105],[143,103],[169,89],[193,71]]; // 0 = 시작 자리(판 밖) · 1~30 = 칸
  var BACK = ROAD.map(function (p, i) { return i; }).slice(1, 30).sort(function (a, b) { return ROAD[a][1] - ROAD[b][1]; });
  // S = 저장하는 값(누른 순간 끝까지 정해진다) · V = 화면에 보이는 값(움직임이 뒤따라간다)
  var S = ctx.state || { pos: 0, left: 12, n: ctx.given, got: [] }, V = { pos: S.pos, got: S.got.slice(), n: S.n, full: S.n >= 4, end: ctx.ended === "clear" ? "win" : ctx.ended ? "lose" : null };
  "bg gate goal chest wing pad_empty pad_reward pad_jump lit_0 lit_1 lit_2 lit_3 lit_4 fall_l fall_r fall_b fx_chest fx_wing fx_gather fx_boom fx_step fx_fade fx_pillar fx_goal".split(" ").forEach(function (n) { var i = ctx.img(n), c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); IM[n] = c; });
  var GATE = [186, 80], BIG = [128, 196];
  // FX 그림: 한 장 폭 · 높이 · 장수 · 기준점(x, y) · 한 장 시간(ms)
  var FX = { chest: [62, 76, 9, 31, 74, 48], wing: [63, 54, 12, 30, 39, 46], gather: [79, 74, 10, 40, 37, 30], boom: [83, 81, 8, 41, 39, 50], step: [42, 40, 8, 21, 26, 36], fade: [77, 59, 12, 38, 42, 46], pillar: [73, 154, 14, 34, 144, 48], goal: [104, 104, 15, 52, 104, 45] };
  var FALL = [["fall_l", 38, 138, 6, 36, 22], ["fall_r", 219, 176, 5, 36, 26], ["fall_b", 133, 274, 8, 46, 30]];
  var STAR = [[112, 18], [14, 66], [240, 214], [92, 40], [22, 22], [226, 296], [66, 60]];
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, out = function (v) { return 1 - Math.pow(1 - v, 3); };
  var back = function (v) { v -= 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; }; // 살짝 넘쳤다 돌아옴

  // ── 화면
  P.mount = function (el) {
    P.s = V; el.innerHTML = '<div class="rp"><canvas class="rp-l" width="256" height="320"></canvas><div class="rp-me"><canvas width="152" height="152"></canvas><div class="rp-num hidden"></div></div><canvas class="rp-l rp-top" width="256" height="320"></canvas></div>';
    P.el = el.firstChild; var c = P.el.querySelectorAll(".rp-l"), win = V.end === "win"; ctx.on(P.el, "click", function () { P.skip(); });
    P.g = c[0].getContext("2d"); P.f = c[1].getContext("2d"); P.g.imageSmoothingEnabled = P.f.imageSmoothingEnabled = false;
    P.me = P.el.querySelector(".rp-me"); P.cv = P.me.querySelector("canvas"); P.num = P.me.querySelector(".rp-num"); if (win) P.me.style.opacity = 0;
    P.L = { castle: win ? 1 : 0, gate: win ? 1 : 0, dim: win ? 0.66 : V.end ? 0.34 : 0, rays: win ? 1 : 0, big: null, bigOpen: win, glow: {}, wave: -1, in0: clk };
    P.put(ROAD[V.pos][0], ROAD[V.pos][1]); P.pose(0, 0); P.warm = 0;
    if (still || V.end) return;
    var y = ROAD[V.pos][1]; P.me.style.opacity = 0; // 등장: 배경 → 발판이 차례로 → 지휘관이 내려선다
    T.list.push({ t0: clk + 380, d: 260, f: function (q) { P.me.style.opacity = 1; P.lift(-46 * (1 - q * q)); }, end: function () { P.lift(0); P.squash(200); P.fx("step", ROAD[V.pos][0], y, 1, true); } });
    if (!V.pos) T.list.push({ t0: clk + 420, d: 560, f: function (q) { P.L.wave = q * 33 - 2; }, end: function () { P.L.wave = -1; } });
  };
  P.put = function (x, y) { P.x = x; P.y = y; P.me.style.left = (x / W) * 100 + "%"; P.me.style.top = (y / H) * 100 + "%"; P.me.classList.toggle("is-low", y < 96); P.num.style.marginLeft = (Math.max(0, 34 - x) - Math.max(0, x - 222)) / 2.56 + "cqw"; };
  P.zoom = function (z, ms) { P.el.style.transition = ms ? "transform " + ms + "ms cubic-bezier(0.3, 0, 0.2, 1)" : "none"; P.el.style.transform = z === 1 ? "none" : "scale(" + z + ")"; }; // 오른쪽 위(성)로 당긴다
  P.lift = function (dy) { P.dy = dy; body(); };
  P.pose = function (sq, face) { P.sq = sq; if (face) P.face = face; body(); };
  function body() { P.cv.style.transform = "translateY(" + ((P.dy || 0) / W) * 100 + "cqw) scale(" + ((P.face || 1) * (1 + (P.sq || 0) * 0.22)).toFixed(3) + "," + (1 - (P.sq || 0) * 0.26).toFixed(3) + ")"; }
  P.squash = function (d) { T.list.push({ t0: clk, d: d || 140, f: function (q) { P.pose(Math.sin(q * Math.PI)); }, end: function () { P.pose(0); } }); };
  P.fx = function (n, x, y, k, under, mid) { // 같은 자리 그림이 쌓이지 않게 한 번에 6장까지
    if (still) return; if (T.fx.length > 5) T.fx.shift();
    T.fx.push({ n: n, x: x, y: y, k: k || 1, t0: clk, under: !!under, mid: mid });
  };
  function spr(g, n, i, x, y, k) { var a = FX[n]; g.drawImage(IM["fx_" + n], i * a[0], 0, a[0], a[1], Math.round(x - a[3] * k), Math.round(y - a[4] * k), Math.round(a[0] * k), Math.round(a[1] * k)); }
  function pic(g, n, x, y) { var i = IM[n]; g.drawImage(i, Math.round(x - i.width / 2), Math.round(y - i.height)); }

  // ── 그리기(판 = 원본 도트 256×320 그대로)
  function board(t) {
    var g = P.g, L = P.L, s = P.s, e = still ? 1 : (t - L.in0) / 1000, i;
    g.globalAlpha = 1; g.drawImage(IM.bg, 0, 0);
    FALL.forEach(function (a) { // 폭포: 위아래로 이어지는 그림을 아래로 흘린다
      var im = IM[a[0]], h = a[4], o = Math.floor(((t / 1000) * a[5]) % (h * 2)); if (still || !im.width) return;
      g.save(); g.beginPath(); g.rect(a[1], a[2], a[3], h); g.clip(); g.drawImage(im, a[1], a[2] + o - h * 2); g.drawImage(im, a[1], a[2] + o); g.restore();
    });
    STAR.forEach(function (p, j) { var q = Math.sin(t / 620 + j * 2.1); if (q < 0.1) return; g.globalAlpha = q; g.fillStyle = "#fff"; g.fillRect(p[0], p[1], 1, 1); if (q > 0.55) { g.fillStyle = "#7dd3fc"; g.fillRect(p[0] - 1, p[1], 1, 1); g.fillRect(p[0] + 1, p[1], 1, 1); g.fillRect(p[0], p[1] - 1, 1, 1); g.fillRect(p[0], p[1] + 1, 1, 1); } });
    var sh = (t % 7400) / 520; if (sh < 1 && !still) { g.fillStyle = "#bae6fd"; for (i = 0; i < 9; i++) { g.globalAlpha = (1 - i / 9) * (1 - sh) * 0.9; g.fillRect(Math.round(8 + sh * 96 - i * 2), Math.round(6 + sh * 38 - i * 0.8), 2, 1); } } // 별똥별
    for (i = 0; i < 5; i++) { // 창문 불: 평소엔 두 무리만 흔들리고, 도착하면 차례로 전부
      var on = clamp(L.castle * 5 - i), idle = i === 1 || i === 3 ? 0.55 + 0.25 * Math.sin(t / 240 + i) * Math.sin(t / 97) : 0; g.globalAlpha = clamp(Math.max(on, idle)); if (g.globalAlpha) g.drawImage(IM["lit_" + i], 152, 0);
    }
    if (L.gate) { g.globalAlpha = L.gate; g.drawImage(IM.gate, 169, 55); }
    for (i = 1; i < 30; i++) {
      var c = kind(i), p = ROAD[i], got = V.got.indexOf(i) >= 0, a = clamp((e - i * 0.013) / 0.24), y = p[1] + 9 + Math.round((1 - back(a)) * 10); if (!a) continue;
      var gl = Math.max(L.wave >= 0 ? 1 - Math.abs(L.wave - i) / 2.2 : 0, L.glow[i] ? 1 - (t - L.glow[i]) / 420 : 0), dip = L.glow[i] && t - L.glow[i] < 130 ? 2 : 0;
      g.globalAlpha = a; pic(g, "pad_" + c, p[0], y + dip);
      if (got) { tint(g, "pad_" + c, "#0a1030", p[0], y + dip, 0.45); }
      if (gl > 0) tint(g, "pad_" + c, "#e0fbff", p[0], y + dip, clamp(gl) * 0.75);
    }
    for (var o = 0; o < 29; o++) { // 물건은 발판을 다 그린 뒤 뒤쪽(위)부터 — 굽은 곳에서 옆 발판에 가리지 않게
      i = BACK[o]; c = kind(i); p = ROAD[i]; got = V.got.indexOf(i) >= 0; g.globalAlpha = clamp((e - 0.16 - i * 0.013) / 0.16); if (!g.globalAlpha) continue;
      var bob = Math.round(Math.sin(t / 290 + i * 1.7) * 1.2);
      if (c === "reward" && !got && !busy("chest", i)) { if (V.full) { pic(g, "chest", p[0], p[1] + 2); tint(g, "chest", "#0a1030", p[0], p[1] + 2, 0.62); } else pic(g, "chest", p[0], p[1] + 2 + Math.min(0, bob)); } // 상한 4번을 다 받으면 남은 상자는 어둡게
      if (c === "jump" && L.hideWing !== i) pic(g, "wing", p[0], p[1] - 1 + bob);
    }
    if (!L.gate) { g.globalAlpha = 1; pic(g, "goal", 194, 74 + Math.round(Math.sin(t / 350) * 1.2)); }
    g.globalAlpha = 0.42; g.fillStyle = "#020617"; g.beginPath(); if (P.me.style.opacity !== "0") { var w = 9 + (P.dy || 0) * 0.08; g.ellipse(Math.round(P.x), Math.round(P.y + 1), Math.max(4, w), Math.max(2, w * 0.4), 0, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  var TC = {};
  function tint(g, n, col, x, y, al) { // 그림 모양 그대로 한 색(미리 1번만 만든다)
    var im = IM[n], k = n + col, c = TC[k]; if (!im.width) return;
    if (!c) { c = TC[k] = document.createElement("canvas"); c.width = im.width; c.height = im.height; var q = c.getContext("2d"); q.drawImage(im, 0, 0); q.globalCompositeOperation = "source-atop"; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); }
    g.globalAlpha = al; g.drawImage(c, Math.round(x - im.width / 2), Math.round(y - im.height)); g.globalAlpha = 1;
  }
  function busy(n, i) { return T.fx.some(function (f) { return f.n === n && f.i === i; }); }
  function top(t) {
    var g = P.f, L = P.L, u = P.g; g.clearRect(0, 0, W, H);
    T.fx = T.fx.filter(function (f) { f.q = Math.floor((t - f.t0) / FX[f.n][5]); return f.q < FX[f.n][2] || f.hold; });
    var each = function (under) { T.fx.forEach(function (f) { if (f.under === under && !f.mid && f.q >= 0) spr(under ? u : g, f.n, Math.min(f.q, FX[f.n][2] - 1), f.x, f.y, f.k); }); };
    each(true);
    (L.ghost || []).forEach(function (h, i) { g.globalAlpha = 0.16 + i * 0.1; g.drawImage(L.gcv, h[0], h[1], L.gw, L.gw); }); g.globalAlpha = 1; // 날아갈 때 잔상
    if (L.dim) { g.globalAlpha = L.dim; g.fillStyle = "#050a20"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    T.fx.forEach(function (f) { if (f.mid && f.q >= 0) spr(g, f.n, f.q, f.x, f.y, f.k); });
    if (L.rays) rays(g, BIG[0], BIG[1] - 30, t, L.rays);
    if (L.big != null || L.bigOpen) spr(g, "goal", L.bigOpen ? 14 : L.big[1], BIG[0] + (L.big ? L.big[2] || 0 : 0), L.bigOpen ? BIG[1] : L.big[0], 2);
    each(false);
  }
  var RAY = document.createElement("canvas"); RAY.width = RAY.height = 300;
  (function (g) { // 큰 상자 뒤 빛줄기 — 바깥으로 갈수록 옅게. 한 번만 그려 두고 돌린다
    for (var j = 0; j < 14; j++) {
      var a = (j * Math.PI) / 7, w = j % 2 ? 0.1 : 0.17, R = j % 2 ? 118 : 150, G = g.createRadialGradient(150, 150, 8, 150, 150, R);
      G.addColorStop(0, "rgba(255,236,160,0.62)"); G.addColorStop(0.45, "rgba(255,184,77,0.26)"); G.addColorStop(1, "rgba(255,160,60,0)");
      g.fillStyle = G; g.beginPath(); g.moveTo(150, 150); g.lineTo(150 + Math.cos(a - w) * R, 150 + Math.sin(a - w) * R); g.lineTo(150 + Math.cos(a + w) * R, 150 + Math.sin(a + w) * R); g.fill();
    }
  })(RAY.getContext("2d"));
  function rays(g, x, y, t, k) { g.save(); g.globalAlpha = k; g.translate(x, y); g.rotate(still ? 0 : t / 5200); g.drawImage(RAY, -150, -150); g.restore(); }
  var last = 0, lm = 0;
  function hero(t) { ctx.hero(P.cv, t / 1000); }
  function tick(dt, t) {
    clk = t; var hot = T.list.length || T.fx.length || t - P.L.in0 < 900 || P.L.wave >= 0;
    if (!hot && t - last < 45) return; last = t; // 쉴 때는 초당 20번이면 충분
    T.list.slice().forEach(function (a) { if (T.list.indexOf(a) < 0 || t < a.t0) return; var q = clamp((t - a.t0) / a.d); if (a.f) a.f(q, t); if (q >= 1) { T.list = T.list.filter(function (b) { return b !== a; }); if (a.end) a.end(); } });
    if (t - lm > (hot ? 30 : 80)) { lm = t; hero(t); }
    board(t); if (P.warm < 12 && t - P.L.in0 > 700) { var ns = Object.keys(FX), k = ns[P.warm % ns.length]; P.warm++; P.f.globalAlpha = 0.01; spr(P.f, k, 0, 40, 160, 2); if (P.warm === 9) rays(P.f, 128, 160, t, 0.02); P.f.globalAlpha = 1; if (P.warm > 9) top(t); } else top(t); // 처음 쓰는 큰 그림 때문에 끊기지 않게 한 장씩 미리 한 번 그린다
  }

  // ── 움직임. 한 번에 하나만 돌고, skip()은 남은 일을 끝 모습으로 바꾼다
  P.stop = function () { T.list = []; T.fx = []; P.run = null; };
  function begin(final) { var over = false; P.run = function () { if (over) return; over = true; T.list = []; P.run = null; P.L.ghost = null; P.L.wave = -1; P.L.hideWing = null; P.me.style.opacity = 1; P.lift(0); P.pose(0); P.num.classList.add("hidden"); P.zoom(1, 0); final(); }; return function () { return over; }; }
  function at(ms, d, f, end) { T.list.push({ t0: clk + ms, d: Math.max(1, d), f: f, end: end }); }
  P.skip = function () { if (P.run) { T.fx = []; P.run(); } };
  P.play = function (steps, done) {
    var s = P.s, L = P.L, i = 0, pos = s.pos, gone = {};
    var get = function (st) { if (gone[pos]) return; gone[pos] = 1; s.got.push(pos); if (st.get.length) fly(st.get, ROAD[pos][0], ROAD[pos][1] - 12); if (++V.n >= 4) V.full = true; };
    var over = begin(function () { // 끝 모습
      for (; i < steps.length; i++) { var st = steps[i]; if (st.go || st.jump) pos = Math.min(30, pos + (st.go || st.jump)); if (st.get) get(st); }
      s.pos = pos; P.put(ROAD[pos][0], ROAD[pos][1]); if (done) done(pos);
    });
    if (still) return P.run();
    (function next() {
      if (over()) return; var st = steps[i];
      if (!st) return P.run();
      if (st.go) {
        var n = Math.min(st.go, 30 - pos), left = n, from = pos, hop = n > 4 ? 135 : 160;
        P.fx("gather", P.x, P.y - 30, 0.75);
        at(150, 150, function (q) { if (!q) return; if (P.num.classList.contains("hidden")) { P.num.innerHTML = '<img src="' + ctx.url("feet") + '" alt=""><b>' + n + "</b>"; P.num.className = "rp-num is-pop"; } }, function () {
          P.num.className = "rp-num is-run";
          (function step() {
            if (over()) return; if (!left) { P.num.classList.add("hidden"); i++; return at(40, 1, null, next); }
            var a = ROAD[pos], b = ROAD[pos + 1]; if (Math.abs(b[0] - a[0]) > 6) P.pose(0, b[0] < a[0] ? -1 : 1);
            at(0, hop, function (q) { P.put(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q); P.lift(-11 * Math.sin(q * Math.PI)); }, function () {
              pos++; left--; s.pos = pos; P.lift(0); L.glow[pos] = clk; P.fx("step", b[0], b[1], left ? 0.8 : 1.25, true); if (!left) { P.squash(180); P.fx("boom", b[0], b[1] + 2, 0.6, true); }
              P.num.lastChild.textContent = left; step();
            });
          })();
        });
      } else if (st.jump) { // 바람 날개: 웅크림 → 날개가 감싸고 → 높이 날아 3칸 앞에 쿵
        var to = Math.min(30, pos + st.jump), a = ROAD[pos], b = ROAD[to]; L.hideWing = pos;
        var fx = { n: "wing", x: a[0], y: a[1] - 14, k: 1.2, t0: clk, under: false }; T.fx.push(fx);
        L.gcv = document.createElement("canvas"); L.gcv.width = L.gcv.height = 152; var q0 = L.gcv.getContext("2d"); L.gw = Math.round(W * 0.18);
        at(0, 190, function (q) { P.pose(Math.sin(q * Math.PI * 0.5)); }, function () {
          q0.save(); if ((P.face || 1) < 0) { q0.translate(152, 0); q0.scale(-1, 1); } q0.drawImage(P.cv, 0, 0); q0.restore(); q0.globalCompositeOperation = "source-atop"; q0.fillStyle = "#67e8f9"; q0.fillRect(0, 0, 152, 152);
          P.pose(-0.5); var h = [];
          at(0, 500, function (q) {
            var e = q * q * (3 - 2 * q); P.put(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e); P.lift(-52 * Math.sin(q * Math.PI)); if (q > 0.6) P.pose(-0.5 + (q - 0.6) * 1.2);
            fx.x = P.x; fx.y = P.y + P.dy - 14; h.push([Math.round(P.x - L.gw / 2), Math.round(P.y + P.dy - L.gw * 0.89)]); if (h.length > 14) h.shift(); L.ghost = h.filter(function (v, j) { return j % 4 === 0 && j < h.length - 3; });
          }, function () { L.ghost = null; L.hideWing = null; pos = to; s.pos = pos; P.lift(0); P.put(b[0], b[1]); L.glow[pos] = clk; P.squash(220); P.fx("boom", b[0], b[1], 0.9, true); P.fx("step", b[0], b[1], 1.4, true); i++; at(120, 1, null, next); });
        });
      } else if (st.get) { // 상자가 그 칸에서 열리고 내용물이 튀어나온다
        var c = ROAD[pos]; T.fx.push({ n: "chest", i: pos, x: c[0], y: c[1] + 2, k: 1, t0: clk, under: false }); L.glow[pos] = clk;
        at(170, 1, null, function () { get(st); });
        at(300, 1, null, function () { i++; next(); });
      } else { i++; next(); }
    })();
  };
  P.win = function (done) {
    var L = P.L, s = P.s, p = ROAD[30];
    P.stop(); begin(function () { s.pos = 30; s.end = "win"; P.put(p[0], p[1]); L.castle = L.gate = 1; L.dim = 0.66; L.rays = 1; L.big = null; L.bigOpen = true; P.me.style.opacity = 0; if (done) done(); });
    if (still) return P.run();
    s.pos = 30; P.put(p[0], p[1]); P.lift(0); P.pose(0, 1); P.me.style.opacity = 1;
    P.zoom(2, 300);                                                                          // 성으로 당김
    at(60, 240, function (q) { P.put(p[0] - 19 * q, p[1] + 21 * q); P.lift(-8 * Math.sin(q * Math.PI)); }, function () { P.lift(0); P.squash(160); }); // 성문이 보이게 계단으로 비켜섬
    at(180, 520, function (q) { L.castle = q; });                                            // 창문이 아래부터 차례로
    at(620, 150, function (q) { L.gate = q; });                                              // 성문이 열리고
    at(760, 260, function (q) { P.put(p[0] - 19 + 13 * q, p[1] + 21 - 13 * q); P.lift(-9 * Math.sin(q * Math.PI)); P.me.style.opacity = 1 - Math.max(0, q - 0.55) * 2; }, function () { P.me.style.opacity = 0; P.lift(0); }); // 지휘관이 빛 속으로
    at(900, 1, null, function () { P.fx("pillar", GATE[0], GATE[1] + 4, 1); });              // 빛기둥
    at(1240, 1, null, function () { P.zoom(1, 260); });
    at(1260, 240, function (q) { L.dim = 0.66 * q; });
    at(1330, 300, function (q) { var y = q < 0.62 ? 1 - Math.pow(q / 0.62, 2) : Math.sin(((q - 0.62) / 0.38) * Math.PI) * 0.09; L.big = [BIG[1] - y * 210, 0]; }, function () { P.fx("boom", BIG[0], BIG[1] - 10, 2, false, true); }); // 큰 상자가 떨어져 한 번 튐
    at(1640, 120, function (q) { L.big = [BIG[1], q < 0.7 ? 0 : 1, Math.round(Math.sin(q * 22) * 2)]; }); // 들썩
    at(1760, 700, function (q) { L.big = [BIG[1], 1 + Math.min(12, Math.floor(q * 13)), 0]; L.rays = clamp(q * 2); });
    at(1960, 1, null, function () { P.fx("boom", 50, 104, 1); }); at(2080, 1, null, function () { P.fx("boom", 208, 92, 1); }); at(2200, 1, null, function () { P.fx("boom", 214, 164, 0.8); });
    at(1980, 1, null, function () { if (done) { done(); done = null; } });                    // 글자 · 보상은 여기서부터
    at(2470, 1, null, function () { if (P.run) P.run(); });
  };
  P.lose = function (done) {
    var L = P.L, s = P.s; P.stop(); begin(function () { s.end = "lose"; L.dim = 0.34; if (done) done(); }); if (still) return P.run();
    P.fx("fade", P.x, P.y - 26, 1); at(0, 420, function (q) { L.dim = 0.34 * q; }); at(0, 300, function (q) { P.pose(0.55 * Math.sin(q * Math.PI * 0.5)); });
    at(430, 1, null, function () { P.run && P.run(); });
  };

  // ── 화면 틀: 무대 + 버튼
  var box = document.createElement("div"), u = function (n) { return "url(" + ctx.url(n) + ")"; };
  box.className = "w"; box.style.cssText = "--space:" + u("space") + ";--go:" + u("btn_go") + ";--go-on:" + u("btn_go_on") + ";--win:" + u("btn_win") + ";--win-on:" + u("btn_win_on") + ";--off:" + u("btn_off") + ";--cell:" + u("cell_on") + ";--slot:" + u("slot") + ";--gold:" + u("gauge_gold");
  box.innerHTML = '<div class="st is-in"><div class="bd"></div><div class="ov hidden"></div><div class="tray" aria-hidden="true"></div></div><button type="button" class="b is-in"></button>';
  ctx.root.append(box);
  var st = box.firstChild, btn = box.lastChild, ov = st.children[1], tray = st.children[2], mode = "", rew = [], SW = 0;
  function set(m) { // 버튼: go(나아가기) · again(다시 하기) · take(받기) · off
    var h = m === "again" ? "<span>" + ctx.t("again") + "</span>" : m === "take" ? "<span>" + ctx.t("take") + "</span>" : m === "off" && V.end === "win" ? '<img src="' + ctx.url("ic_ok") + '" alt="' + ctx.t("clear") + '">' : "<span>" + ctx.t("go") + "</span><i>" + S.left + "</i>";
    mode = m; btn.classList.toggle("is-gold", m === "take"); btn.disabled = m === "off"; if (btn.__h !== h) btn.innerHTML = btn.__h = h;
  }
  ctx.onSize(function (w, h) {
    var row = w > h * 1.15 && h < 430, bw = Math.floor(row ? Math.min(h * 0.8, w - 160) : Math.min(w, (h - 58) * 0.8)); SW = bw;
    box.classList.toggle("is-row", row); st.style.width = bw + "px"; st.style.height = Math.floor(bw / 0.8) + "px"; st.style.order = row ? 1 : 0; btn.style.width = (row ? Math.min(220, w - bw - 6) : bw) + "px";
  });

  // ── 보상: 나온 자리에서 튀어나와 가방 · 크레딧으로 날아가고 숫자가 오른다. 한 번에 최대 12개
  var sum = {}, off = null;
  function chip(w, icon) { var e = tray.querySelector('[data-w="' + w + '"]'); if (!e) { e = document.createElement("span"); e.dataset.w = w; e.innerHTML = (w === "credit" ? icon : BAG) + "<b>0</b>"; tray.appendChild(e); sum[w] = 0; } return e; }
  function fly(list, x, y) { // x · y = 원본 도트 자리
    var k = 0; if (!tray.classList.contains("on")) { tray.innerHTML = ""; sum = {}; }
    list.forEach(function (q) {
      var w = q.type === "credit" ? "credit" : "bag", to = chip(w, q.icon), n = q.amount || 1, m = still ? 1 : Math.min(3, n, Math.max(1, 12 - st.querySelectorAll(".fly").length)); tray.classList.add("on");
      for (var j = 0; j < m; j++) (function (add) {
        var land = function () { sum[w] += add; to.lastChild.textContent = sum[w].toLocaleString(); if (!still) to.animate([{ transform: "scale(1)" }, { transform: "scale(1.18, 0.88)" }, { transform: "scale(1)" }], { duration: 170 }); if (off) off(); off = ctx.after(900, function () { tray.classList.remove("on"); }); };
        if (still) return land();
        var X = (x / W) * SW - 14, Y = (y / H) * SW * 1.25 - 14, tx = tray.offsetLeft + to.offsetLeft + 5, ty = tray.offsetTop + 5, dx = (k % 2 ? 1 : -1) * (12 + (k % 3) * 11), dy = -38 - (k % 3) * 9, e = document.createElement("div"), M = function (a, c, z) { return "translate(" + a + "px," + c + "px) scale(" + z + ")"; };
        e.className = "fly"; e.innerHTML = q.icon; st.appendChild(e);
        e.animate([{ transform: M(X, Y, 0.3), easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" }, { transform: M(X + dx, Y + dy, 1.25), offset: 0.36, easing: "ease-in-out" }, { transform: M(X + dx, Y + dy + 5, 1.1), offset: 0.5, easing: "cubic-bezier(0.6, 0, 0.9, 0.5)" }, { transform: M(tx, ty, 0.75) }], { duration: 640, delay: k * 45, fill: "both" }).onfinish = function () { e.remove(); land(); }; k++;
      })(Math.floor((n * (j + 1)) / m) - Math.floor((n * j) / m));
    });
  }

  // ── 규칙
  function step() {
    if (V.end) return; if (P.run) return P.skip();
    var n = 1 + Math.floor(ctx.rand() * 6), to = Math.min(30, S.pos + n), steps = [{ go: n }], hit; S.left--;
    if (kind(to) === "jump") { steps.push({ jump: 3 }); to += 3; }
    S.pos = to; hit = kind(to) === "reward" && S.got.indexOf(to) < 0; if (hit) { S.got.push(to); S.n++; }
    ctx.save(S); // 나온 수와 멈출 자리까지 먼저 저장하고 움직인다
    if (hit) { hit = S.n <= 4 ? ctx.mid(S.n, { x: st.offsetLeft + (ROAD[to][0] / W) * SW, y: st.offsetTop + (ROAD[to][1] / H) * SW * 1.25 }) : null; if (hit) steps.push({ get: hit }); }
    set("go"); P.play(steps, after);
  }
  function after() { V.got = S.got.slice(); V.n = S.n; V.full = S.n >= 4; if (S.pos >= 30) win(); else if (S.left <= 0) lose(); }
  function win() {
    set("go"); btn.disabled = true;
    P.win(function () { // 클리어 글자가 나오는 순간
      rew = ctx.clear() || []; V.end = "win"; var C = ctx.clears, pip = "";
      if (C && C.v > 0) { var n = ((C.v - 1) % C.per) + 1; for (var j = 0; j < C.per; j++) pip += '<i class="' + (j < n ? "on" : "") + (j === n - 1 ? " new" : "") + '"></i>'; pip = '<div class="pips' + (n === C.per ? " is-full" : "") + '">' + pip + '<img src="' + ctx.url((C.big ? "goal" : "chest") + (n === C.per ? "_open" : "")) + '" alt=""></div>'; }
      title('<div class="gain"><div class="rew">' + rew.map(function (r) { return "<span>" + r.icon + "<b>" + (r.amount || 1).toLocaleString() + "</b></span>"; }).join("") + "</div>" + pip + "</div>"); set("take");
    });
  }
  function title(more) { ov.innerHTML = '<div class="ttl">' + ctx.t("clear") + "</div>" + more; ov.classList.remove("hidden"); }
  function lose() { btn.disabled = true; P.lose(function () { var r = ctx.fail() || []; V.end = "lose"; if (r.length) fly(r, P.x, P.y - 20); set(ctx.tries ? "off" : "again"); }); }
  function take() { // 받기: 보이는 자리에서 가방으로
    if (P.run) P.skip(); var a = st.getBoundingClientRect(), at0 = [].map.call(ov.querySelectorAll(".rew>span"), function (e) { var b = e.getBoundingClientRect(); return [((b.left - a.left + 16) / SW) * W, ((b.top - a.top + b.height / 2) / SW) * W]; });
    ov.classList.add("hidden"); rew.forEach(function (r, i) { fly([r], at0[i][0], at0[i][1]); }); set("off"); ctx.done();
  }
  ctx.on(btn, "click", function () { if (mode === "go") step(); else if (mode === "again") ctx.retry(); else if (mode === "take") take(); });

  P.mount(st.firstChild); ctx.frame(tick); ctx.after(900, function () { st.classList.remove("is-in"); btn.classList.remove("is-in"); });
  if (V.end) { set(V.end === "win" || ctx.tries ? "off" : "again"); if (V.end === "win") title(""); }
  else { set("go"); if (S.pos >= 30 || S.left <= 0) { btn.disabled = true; ctx.after(900, after); } } // 마지막 수를 저장한 뒤 닫았다면 여기서 끝을 맺는다
  var forced = false;
  return { force: function (k) { if (V.end || forced) return; forced = true; P.num.classList.add("hidden"); if (k === "clear") win(); else lose(); } };
  }
});
