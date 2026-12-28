// 무작정 강화하기 — 7일 이벤트 2번 「고대 유적 발굴」 화면과 이펙트(콘텐츠 05 §1 · 지시서 75 §3-1)
//  규칙 · 저장 · 지급 · 문구는 모른다. 바깥이 판 상태를 주고, 손이 한 일을 알려 받아 새 상태를 돌려준다. 이펙트는 앞뒤 상태를 견주어 스스로 고른다
//
//  const h = RotDig.open(칸, {
//    t: (키, 값들) => 글자,     // 게임 번역표. 이 파일에는 문구가 없다: rot7.dig.path_lamp · path_pick · fall · firefly · f1~f10(층 이름) · d1~d10(유물 이름) · floor({n} · {max} = 「4 / 10층」. 키가 없으면 「4 / 10」)
//    view: () => ({
//      floor, floors, opened,     // 지금 층(1~10) · 모두 10 · 연 상자 수(10이면 다 끝남. 이때는 마지막 층의 끝난 모습을 준다)
//      w, h, cells,               // 가로 · 세로 칸 수, cells = 왼쪽 위부터 가로로 0 모래 · 1 판 자리
//      relics: [{ n, cells, open, done, rot }],   // 한 칸이라도 드러난 유물만. n = 도감 번호 1~10 · cells = 모양의 모든 칸 · open = 드러난 칸 · done = 다 찾음 · rot = 그림을 시계 방향으로 돌린 수 0~3(없으면 0)
//      want: [{ shape, total, left }],            // 이번 층에서 찾을 모양(5가지까지). shape = "2" · "3" · "4"(네모) · "L"(ㄱ자) · "6". left = 남은 수
//      lit: [칸],                 // 등불 · 반딧불로 빛나는 칸(아직 모래인 것)
//      wide: 참,                  // 곡괭이 길: 다음 파기가 가로 세 칸
//      choose: 참,                // 갈림 계단에서 아직 고르지 않음(판은 이미 다음 층). 닫았다 와도 그대로 다시 묻는다
//      keys }),
//    onDig: (칸) => null 또는 { fall, last, gain, gifts, dex },   // 파기. 돌려줄 때 view()는 이미 새 상태(층을 끝냈으면 다음 층)
//        fall = 흙 무너짐으로 저절로 열린 칸(없으면 빼기) · last = 층을 끝냈을 때만, 끝난 층의 마지막 모습(view()와 같은 모양) · gain = 상자에서 나온 것 [{ icon: html, amount }]
//        gifts = 덤 [{ icon, amount }](레어 이상을 다 찾은 자리에서 튀어나와 바로 날아간다) · dex = 처음 얻은 도감 번호 [n](그림이 도감 탭으로 날아간다)
//    onPick: (길) => 참,        // 갈림 계단에서 고름. "lamp" 또는 "pick". 돌려줄 때 view()의 lit · wide는 새 상태
//    onNoKey: () => {}          // 열쇠가 없을 때 파기를 누름
//    dexAt: () => 요소          // 도감 탭(없으면 [data-poptab="dex"]를 찾는다)
//  }) → { close(), pause(), resume(), sync() }   sync = 바깥에서 상태가 바뀌었을 때(열쇠를 삼 · 다른 기기) 연출 없이 다시 그리기
//
//  RotDig.items() → 도감에 쓸 10종 [{ img, ped, g }](g = CR_GRADES 번호) · RotDig.dexBg = 도감 배경
//  다음 칸은 연출 중에도 바로 팔 수 있다. 유니크 · 레전드를 다 찾은 순간과 층이 바뀌는 동안만 기다린다
//  그림: assets/rot7/dig/ 의 d01~d10(유물 · 칸 하나 = 64, 모양의 가로 × 세로) · d02_dex · d10_dex(도감에 비스듬히 세운 것) · sand1~3 · hole(칸 · 색은 아래 THEME이 입힌다) · bg1~5 · stair_lamp · stair_pick · pick · box · box_open. 파일만 바꾸면 된다. ㄱ자는 네모 2×2에서 왼쪽 아래가 빈 모양
(() => {
  "use strict";
  if (window.RotDig) return;
  const SRC = document.currentScript ? document.currentScript.src : "", BASE = SRC.replace(/[^/]*$/, "") + "dig/", VER = (SRC.split("?")[1] || "");
  const url = (f) => BASE + f + ".png" + (VER ? "?" + VER : ""), id2 = (n) => "d" + String(n).padStart(2, "0");
  const grade = (n) => (n < 5 ? 0 : n < 8 ? 1 : n < 10 ? 2 : 3), HUE = ["190,235,255", "80,150,255", "190,110,255", "255,212,92"]; // 노멀 · 레어 · 유니크 · 레전드
  const items = () => Array.from({ length: 10 }, (_, i) => ({ img: url(id2(i + 1) + (i === 1 || i === 9 ? "_dex" : "")), ped: ["normal", "rare", "unique", "legend"][grade(i + 1)], g: [0, 2, 3, 5][grade(i + 1)] }));
  // 층 1~10: [배경, 배경 색 바꿈, 모래 색]
  const THEME = [[1, "saturate(.95)", "#f6d391"], [2, "hue-rotate(-48deg) saturate(1.25)", "#cdd68c"], [2, "hue-rotate(28deg) saturate(1.2)", "#a3cfe2"], [3, "saturate(1.15)", "#ecb377"], [4, "none", "#86d6c8"],
    [5, "hue-rotate(82deg) saturate(1.1)", "#f0a088"], [5, "none", "#d9b0f2"], [3, "hue-rotate(205deg) saturate(.8) brightness(.72)", "#98a6dc"], [4, "hue-rotate(-28deg) saturate(.75) brightness(.95)", "#98a2c8"], [1, "hue-rotate(-10deg) saturate(1.55) brightness(1.08)", "#ffdc70"]];
  const MINI = { 2: [[0, 0], [1, 0]], 3: [[0, 0], [1, 0], [2, 0]], 4: [[0, 0], [1, 0], [0, 1], [1, 1]], L: [[0, 0], [1, 0], [1, 1]], 6: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]] };
  const FONT = "'Noto Sans KR','Rajdhani',system-ui,sans-serif";
  const CSS = `:host{display:block}
.r{position:absolute;inset:0;overflow:hidden;border-radius:6px;background:#120d1c;font-family:${FONT};color:#fff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.r *{box-sizing:border-box}
.bg{position:absolute;inset:0;z-index:0;background-position:50% 30%;background-size:cover;image-rendering:pixelated}
.bg::after{content:"";position:absolute;inset:0;background:rgba(10,8,26,.34)}
canvas{position:absolute;inset:0;z-index:3;width:100%;height:100%;pointer-events:none}
.pad{position:absolute;z-index:2;touch-action:manipulation;cursor:pointer}
.bar{position:absolute;z-index:1;left:0;right:0;bottom:0;height:62px;display:flex;align-items:center;gap:10px;padding:0 12px 0 8px;background:rgba(12,9,30,.8)}
.box{flex:none;width:48px;height:48px;object-fit:contain}
.m{flex:1;min-width:0}.m p{margin:0 0 3px;font-size:14px;font-weight:800;line-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.g{position:relative;height:22px;border:2px solid #7c93d8;border-radius:4px;background:#050916;overflow:hidden}
.g i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ffd976,#f2a93a);transition:width .35s ease-out}
.g b{position:absolute;inset:0;font-size:13px;line-height:18px;text-align:center;text-shadow:0 1px 0 #04060f,1px 0 0 #04060f,-1px 0 0 #04060f,0 -1px 0 #04060f}
.pk{flex:none;width:36px;height:36px;filter:drop-shadow(0 0 5px #ffd76a)}.pk[hidden]{display:none}
.gain{position:absolute;z-index:6;display:flex;gap:7px;padding:3px 8px;border:2px solid #ffcf5c;border-radius:5px;background:rgba(6,12,36,.92);font-size:16px;font-weight:900;line-height:24px;white-space:nowrap;pointer-events:none}
.gain span{display:flex;align-items:center;gap:3px}.gain svg,.gain img{width:24px;height:24px}
.say{position:absolute;z-index:5;left:50%;max-width:92%;padding:6px 14px;border:2px solid #7c93d8;border-radius:5px;background:rgba(10,12,38,.94);font-size:15px;font-weight:800;line-height:20px;text-align:center;pointer-events:none;transform:translate(-50%,-50%)}
.say.fl{border-color:#ffcf5c;padding:8px 18px}.say.fl b{display:block;font-size:19px;line-height:25px;color:#ffe08a}.say.fl span{font-size:14px;line-height:19px}
.ch{position:absolute;z-index:4;inset:0;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 10px 40px;background:rgba(8,6,24,.74)}
.ch button{flex:1 1 0;min-width:0;max-width:176px;align-self:center;display:flex;flex-direction:column;align-items:center;gap:8px;margin:0;padding:12px 8px 12px;border:2px solid #7c93d8;border-radius:6px;background:rgba(18,20,58,.92);font:inherit;font-size:15px;font-weight:800;line-height:20px;color:#fff;text-align:center;word-break:keep-all;overflow-wrap:anywhere;cursor:pointer;touch-action:manipulation}
.ch button:hover{border-color:#c4b5fd}.ch button:active{transform:scale(.97)}.ch button:focus-visible{outline:2px solid #ffe08a;outline-offset:2px}
.ch img{width:112px;height:142px;object-fit:contain;image-rendering:pixelated}.ch b{font-size:17px;line-height:22px;color:#ffe08a}.ch span{font-size:14px;line-height:19px;min-height:38px;margin-top:-4px}
.r.row .bar{left:auto;top:0;height:auto;width:var(--side);flex-direction:column;justify-content:flex-end;align-items:stretch;padding:0 12px 12px;gap:6px}.r.row .m{flex:none}.r.row .box{align-self:center;width:58px;height:58px}.r.row .pk{align-self:center}
.r.row .ch{padding-bottom:0}.r.row .ch button{padding:6px 8px;gap:4px;max-width:220px}.r.row .ch img{height:126px}`;

  const names = ["sand1", "sand2", "sand3", "hole", "box_open", ...Array.from({ length: 10 }, (_, i) => id2(i + 1))];
  const paint = (im, c, mode) => { const e = document.createElement("canvas"), q = e.getContext("2d"); e.width = im.width; e.height = im.height; q.drawImage(im, 0, 0); q.globalCompositeOperation = mode; q.fillStyle = c; q.fillRect(0, 0, e.width, e.height); if (mode !== "source-in") { q.globalCompositeOperation = "destination-in"; q.drawImage(im, 0, 0); } return e; };
  let pics = null;
  const load = () => pics || (pics = Promise.all(names.map((n) => new Promise((yes, no) => { const im = new Image(); im.onload = () => yes([n, im]); im.onerror = () => no(new Error("그림 " + n)); im.src = url(n); }))).then((a) => {
    const P = Object.fromEntries(a); for (let n = 8; n <= 10; n++) P["s" + n] = paint(P[id2(n)], n === 10 ? "#3a2206" : "#2a1056", "source-in"); // 아직 무엇인지 모르는 유니크 · 레전드
    return P;
  }).catch((e) => { pics = null; throw e; }));

  const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), out = (x) => 1 - Math.pow(1 - clamp(x), 3), ease = (x) => 0.5 - Math.cos(Math.PI * clamp(x)) / 2;
  const curve = (K) => (x) => { if (x <= 0) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const a = K[i - 1], b = K[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (0.5 - Math.cos(Math.PI * t) / 2); } return K[K.length - 1][1]; };
  const POP = curve([[0, 0.45], [0.2, 1.28], [0.42, 0.88], [0.62, 1.09], [0.8, 0.97], [1, 1]]), JOIN = curve([[0, 0.94], [0.22, 1.28], [0.44, 0.9], [0.64, 1.08], [0.82, 0.97], [1, 1]]), BIG = curve([[0, 1], [0.24, 1.45], [0.46, 0.88], [0.66, 1.1], [0.83, 0.97], [1, 1]]);
  const FLY = 440, JOINT = 150, LIFT = 380;

  function open(el, o) {
    if (el.__dig) el.__dig.close();
    const host = document.createElement("div"); host.style.cssText = "position:absolute;inset:0"; el.appendChild(host);
    const root = host.attachShadow({ mode: "open" }), T = (k, q) => { const w = o.t ? o.t("rot7.dig." + k, q) : ""; return !w || w === "rot7.dig." + k ? "" : w; }, step = () => T("floor", { n: S.floor, max: S.floors }) || `${S.floor} / ${S.floors}`;
    root.innerHTML = `<style>${CSS}</style><div class="r"><div class="bg"></div><div class="bar"><img class="box" src="${url("box")}" alt=""><div class="m"><p></p><div class="g" role="img"><i></i><b></b></div></div><img class="pk" src="${url("pick")}" alt="" hidden></div><div class="pad"></div><canvas></canvas></div>`;
    const $ = (q) => root.querySelector(q), box = $(".r"), pad = $(".pad"), bg = $(".bg"), chest = $(".box"), cv = $("canvas"), g = cv.getContext("2d");
    let P = null, W = 0, H = 0, D = 1, s = 50, X0 = 0, Y0 = 0, slot = null, row = false, dead = false, held = false, raf = 0, now = 0, calmT = 0, busy = false, hover = -1, press = -1;
    let S = o.view(), sand = [], shows = [], F = [], freeAt = 0; const A = {}, Q = {}, litAt = {}, pops = {}, left = {}, timers = new Set();
    // A[칸] = 모래가 걷히는 시각 · Q[유물] = 다 찾은 유물의 움직임 · shows = 가운데로 떠오르는 것 · F = 고리 · 빛 · 별 · 조각 · litAt[칸] = 빛나기 시작하는 시각 · left[모양] = 위 줄에 보이는 남은 수
    const key = (q) => q.n + ":" + q.cells[0], cx = (i) => X0 + (i % S.w + 0.5) * s, cy = (i) => Y0 + (((i / S.w) | 0) + 0.5) * s;
    const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) { now = performance.now(); f(); } }, ms); timers.add(t); };
    const rect = (q) => { let a = 99, b = 99, c = -1, d = -1; for (const i of q.cells) { const x = i % S.w, y = (i / S.w) | 0; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: X0 + (a + c + 1) / 2 * s, y: Y0 + (b + d + 1) / 2 * s, w: (c - a + 1) * s, h: (d - b + 1) * s }; };
    const count = () => { for (const k in left) delete left[k]; S.want.forEach((q) => { left[q.shape] = q.left; }); };

    function size() {
      W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; D = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      row = W > H * 1.25; box.classList.toggle("row", row); const top = 46, bar = 62;
      if (row) { s = Math.floor(Math.min((H - 6) / S.h, (W * 0.68) / S.w, 66) * D) / D; const w = Math.max(150, W - s * S.w - 14); box.style.setProperty("--side", w + "px"); X0 = (W - w - s * S.w) / 2; Y0 = (H - s * S.h) / 2; slot = (k, n) => [W - w / 2 + ((k % 2) - 0.5) * w * 0.46, 26 + ((k / 2) | 0) * 38]; }
      else { s = Math.floor(Math.min((W - 2) / S.w, (H - top - bar - 6) / S.h, 66) * D) / D; X0 = (W - s * S.w) / 2; Y0 = top + (H - top - bar - s * S.h) / 2; slot = (k, n) => [W / 2 + (k - (n - 1) / 2) * Math.min(86, W / n), top / 2]; }
      pad.style.cssText = `left:${X0}px;top:${Y0}px;width:${s * S.w}px;height:${s * S.h}px`; draw(); wake();
    }
    function theme() { const q = THEME[(S.floor - 1) % 10]; bg.style.backgroundImage = `url(${url("bg" + q[0])})`; bg.style.filter = q[1]; if (P) { sand = [1, 2, 3].map((k) => paint(P["sand" + k], q[2], "multiply")); sand.hole = paint(P.hole, q[2], "multiply"); } }
    function hud() {
      const n = S.opened, all = S.floors; $(".g i").style.width = `${Math.min(100, n / all * 100)}%`; $(".g b").textContent = step(); $(".m p").textContent = T("f" + S.floor); $(".g").setAttribute("aria-label", $(".g b").textContent);
      $(".pk").hidden = !S.wide || !!S.choose; pad.style.cursor = n >= all ? "default" : "";
    }

    // ── 이펙트(wait = 이만큼 뒤에 · top = 어두워진 판 위에)
    const put = (f, wait = 0, top = false) => { F.push(Object.assign(f, { t: now + wait, top })); };
    const ring = (x, y, d, c, r0, r1, w, wait, top) => put({ k: "ring", x, y, d, c, r0, r1, w }, wait, top), glow = (x, y, r, c, d, wait, top) => put({ k: "glow", x, y, r, c, d }, wait, top), rays = (x, y, r, c, d, wait, top) => put({ k: "rays", x, y, r, c, d }, wait, top);
    function spray(x, y, n, kind, far, wait = 0, top, col) { // 별 · 모래 조각은 같은 때에 모두 합쳐 12개까지(넘으면 오래된 것부터 뺀다)
      const t0 = now + wait, on = F.filter((f) => f.k === "bit" && f.t < t0 + 520 && f.t + f.d > t0); for (let over = on.length + n - 12, i = 0; i < over && i < on.length; i++) F.splice(F.indexOf(on[i]), 1);
      const a0 = Math.random() * 6.28; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + (Math.random() - 0.5) * 0.35, m = far * (0.8 + Math.random() * 0.4), dirt = kind === "dirt"; put({ k: "bit", kind, x, y, d: dirt ? 460 : 520 + Math.random() * 120, dx: Math.cos(a) * m, dy: Math.sin(a) * m - (dirt ? s * 0.25 : 0), z: dirt ? 3 + Math.random() * 2.5 : 4.5 + (i % 2) * 2, c: dirt ? col : i % 2 ? "#ffd75e" : "#ffffff", w: (Math.random() - 0.5) * 6 }, wait, top); }
    }
    let sayEl = null;
    function say(text, cls = "", ms = 1500, sub = "") {
      if (!text && !sub) return; if (sayEl) sayEl.remove(); const e = sayEl = document.createElement("div"); e.className = "say " + cls; if (cls) { const b = document.createElement("b"), c = document.createElement("span"); b.textContent = text; c.textContent = sub; e.append(b, c); } else e.textContent = text;
      e.style.top = (cls ? Y0 + s * S.h / 2 : Y0 + 18) + "px"; if (row) e.style.left = X0 + s * S.w / 2 + "px"; else if (!cls) e.style.whiteSpace = "nowrap"; box.append(e); const M = "translate(-50%,-50%) ";
      e.animate([{ transform: M + "scale(.45)", opacity: 0 }, { transform: M + "scale(1.18)", opacity: 1, offset: 0.09 }, { transform: M + "scale(.95)", offset: 0.16 }, { transform: M + "scale(1)", offset: 0.23 }, { transform: M + "scale(1)", opacity: 1, offset: 0.86 }, { transform: M + "scale(.96)", opacity: 0 }], { duration: ms, fill: "both" }).onfinish = () => { e.remove(); if (sayEl === e) sayEl = null; };
    }
    function toDex(n, x, y) { // 처음 얻은 유물: 작은 그림이 도감 탭으로
      const to = o.dexAt ? o.dexAt() : document.querySelector('[data-poptab="dex"]'); if (!to) return; const b = to.getBoundingClientRect(), h = host.getBoundingClientRect(), z = (h.width || W) / W, x0 = h.left + x * z, y0 = h.top + y * z, e = document.createElement("img"); if (!b.width) return;
      e.src = url(id2(n)); e.alt = ""; e.style.cssText = `position:fixed;z-index:9000;left:${x0 - 24}px;top:${y0 - 24}px;width:48px;height:48px;object-fit:contain;pointer-events:none;image-rendering:pixelated;filter:drop-shadow(0 0 6px rgba(${HUE[grade(n)]},.9))`; document.body.append(e); const dx = b.left + b.width / 2 - x0, dy = b.top + b.height / 2 - y0;
      e.animate([{ transform: "scale(.5)", opacity: 0 }, { transform: "translateY(-14px) scale(1.2)", opacity: 1, offset: 0.25 }, { transform: `translate(${dx * 0.35}px,${dy * 0.55 - 20}px) scale(1)`, offset: 0.6 }, { transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: 0.6 }], { duration: 640, easing: "ease-in-out", fill: "both" }).onfinish = () => { e.remove(); if (!dead) to.animate([{ transform: "scale(1)" }, { transform: "scale(1.12,.92)" }, { transform: "scale(.97,1.05)" }, { transform: "none" }], { duration: 300 }); };
    }

    // ── 유물을 다 찾음. 끝나는 데 걸리는 시간을 돌려준다
    function found(q, wait, gifts, isNew) {
      const R = rect(q), v = grade(q.n), a = Q[key(q)] = { q, v, t: now + wait, R }, w0 = wait + JOINT, shape = q.cells.length === 3 && R.w === R.h ? "L" : String(q.cells.length); a.k = Math.max(0, S.want.findIndex((x) => x.shape === shape)); a.shape = shape;
      let end, gx = R.x, gy = R.y;
      if (v < 2) {
        const far = Math.max(R.w, R.h) * 0.5 + s * 0.45, r = far / s; glow(R.x, R.y, far * 1.15, HUE[v], 400, w0); ring(R.x, R.y, 420, "255,255,255", r * 0.35, r, 5, w0); ring(R.x, R.y, 440, "120,215,255", r * 0.3, r * 1.22, 4, w0 + 80); if (v) ring(R.x, R.y, 520, HUE[1], r * 0.35, r * 1.5, 6, w0 + 170); spray(R.x, R.y, v ? 8 : 6, "star", far, w0);
        a.fly = w0 + 560 - wait; end = wait + a.fly + FLY;
      } else {
        const lift = w0 + (v === 3 ? 200 : 60), pop = lift + LIFT, C = [X0 + s * S.w / 2, Y0 + s * S.h * 0.46]; gx = C[0]; gy = C[1]; a.show = { lift: lift - wait, pop: pop - wait, c: C }; if (v === 3) a.show.sun = w0 - wait;
        const b = s * 2.4; rays(gx, gy, b * 1.25, HUE[v], 1500, pop, true); glow(gx, gy, b, HUE[v], 520, pop, true); ring(gx, gy, 560, HUE[v], 0.8, 2.5, 7, pop, true); ring(gx, gy, 560, v === 3 ? "255,243,196" : "235,210,255", 0.6, 2.05, 4, pop + 100, true); spray(gx, gy, v === 3 ? 12 : 8, "star", s * 2.1, pop, true);
        a.fly = pop + 900 - wait; end = wait + a.fly + FLY; freeAt = Math.max(freeAt, now + end); shows.push(a);
      }
      gifts.forEach((q, i) => put({ k: "gift", v: q, x: gx, y: gy, d: 1300, side: i % 2 ? -1 : 1 }, a.fly + wait - 380 + i * 170, true));
      if (isNew) later(() => toDex(q.n, gx, gy), a.fly + wait);
      return end;
    }
    // ── 파기
    function dig(i) {
      if (dead || held || !P || busy || now < freeAt || S.choose || S.opened >= S.floors || i < 0 || S.cells[i]) return;
      if (!((o.view().keys) > 0)) { if (o.onNoKey) o.onNoKey(); return; }
      const r = o.onDig(i); if (!r) { sync(); return; }
      const was = S, next = r.last || o.view(), col = THEME[(S.floor - 1) % 10][2], fall = r.fall >= 0 ? r.fall : -1, fresh = []; S = next; let end = 420;
      next.cells.forEach((v, j) => { if (v && !was.cells[j]) fresh.push(j); });
      fresh.forEach((j) => { const w = j === fall ? 320 : Math.abs(j - i) * 60; A[j] = now + w; if (j === fall) { spray(cx(j), cy(j), 6, "dirt", s * 0.6, w, false, col); end = Math.max(end, 900); } else spray(cx(j), cy(j), fresh.length > 2 ? 3 : 6, "dirt", s * 0.62, w, false, col); });
      if (fall >= 0) later(() => say(T("fall")), 300);
      const done0 = new Set(was.relics.filter((q) => q.done).map(key)), gifts = [...(r.gifts || [])], dex = [...(r.dex || [])]; let at = 260 + (fall >= 0 ? 320 : 0);
      for (const q of next.relics) {
        q.open.forEach((j) => { if (fresh.includes(j) && !q.done) { const w = A[j] - now + 90, v = grade(q.n); ring(cx(j), cy(j), 320, v > 1 ? HUE[v] : "255,255,255", 0.25, 0.62, 3, w); if (v > 1) glow(cx(j), cy(j), s * 1.3, HUE[v], 520, w); } });
        if (q.done && !done0.has(key(q))) { const rare = grade(q.n) > 0, k = dex.indexOf(q.n), e = found(q, at, rare ? gifts.splice(0) : [], k >= 0); if (k >= 0) dex.splice(k, 1); end = Math.max(end, e); at = grade(q.n) > 1 ? e : at + 260; }
      }
      const ff = r.last ? [] : (next.lit || []).filter((j) => !(was.lit || []).includes(j)); if (ff.length) { ff.forEach((j, k) => { litAt[j] = now + 1250 + k * 200; put({ k: "ff", x: cx(j), y: cy(j), x0: k % 2 ? W + 10 : -10, y0: Y0 + s * (1 + k), d: 1250 }, k * 200); }); later(() => say(T("firefly")), 900); }
      hud(); wake(); if (r.last) { busy = true; later(() => finish(r.gain || []), end + 60); }
    }
    // ── 층을 끝냄: 상자 → 아래로 → 갈림 계단
    function finish(gain) {
      const b = chest.getBoundingClientRect(), h = host.getBoundingClientRect(), z = W / (h.width || W), x = (b.left + b.width / 2 - h.left) * z, y = (b.top + b.height / 2 - h.top) * z;
      chest.animate([{ transform: "none" }, { transform: "scale(1.16,.74)", offset: 0.18 }, { transform: "translateY(-16px) scale(.92,1.2)", offset: 0.42 }, { transform: "scale(1.12,.86)", offset: 0.7 }, { transform: "none" }], { duration: 520, easing: "ease-out" });
      later(() => { chest.src = url("box_open"); rays(x, y, 86, HUE[3], 1200); glow(x, y, 70, HUE[3], 480); ring(x, y, 500, "255,215,94", 0.4, 1.5, 6); ring(x, y, 460, "255,243,196", 0.3, 1.2, 4, 80); spray(x, y, 10, "star", 62); prize(x, y, gain); wake(); }, 150);
      const n = o.view(); later(() => { if (n.opened >= n.floors) { S = o.view(); busy = false; hud(); wake(); } else down(); }, 1350);
    }
    function prize(x, y, list) {
      if (!list.length) return; const e = document.createElement("div"); e.className = "gain"; e.innerHTML = list.map((q) => `<span>${q.icon}<b>${q.amount}</b></span>`).join(""); box.append(e); const w = e.offsetWidth; e.style.left = Math.max(6, Math.min(W - w - 6, x - w / 2)) + "px"; e.style.top = y - 66 + "px";
      e.animate([{ transform: "translateY(40px) scale(.3)", opacity: 0 }, { transform: "translateY(-10px) scale(1.18)", opacity: 1, offset: 0.1 }, { transform: "scale(.96)", offset: 0.17 }, { transform: "none", offset: 0.23 }, { transform: "none", opacity: 1, offset: 0.86 }, { transform: "translateY(-16px)", opacity: 0 }], { duration: 1900, easing: "ease-out", fill: "both" }).onfinish = () => e.remove();
    }
    function clear() { for (const m of [A, Q, litAt, pops]) for (const k in m) delete m[k]; shows = []; F = []; freeAt = 0; hover = press = -1; }
    function down() { // 지금 층이 위로 올라가고 다음 층이 아래에서 올라온다
      const b2 = bg.cloneNode(true), c2 = document.createElement("canvas"); c2.width = cv.width; c2.height = cv.height; c2.getContext("2d").drawImage(cv, 0, 0); c2.style.zIndex = 2; bg.after(b2); box.append(c2);
      clear(); S = o.view(); count(); theme(); chest.src = url("box"); size(); hud(); const q = { duration: 820, easing: "cubic-bezier(.6,0,.25,1)", fill: "both" }, up = [{ transform: "none" }, { transform: "translateY(-100%)" }], come = [{ transform: "translateY(100%)" }, { transform: "none" }];
      b2.animate(up, q).onfinish = () => b2.remove(); c2.animate(up, q).onfinish = () => c2.remove(); const a = bg.animate(come, q), c = cv.animate(come, q); a.onfinish = () => a.cancel(); c.onfinish = () => c.cancel();
      say(step(), "fl", 1750, T("f" + S.floor)); later(() => { if (S.choose) ask(); else busy = false; }, 1500);
    }
    let askEl = null;
    function ask() {
      if (askEl) return; busy = true; const e = askEl = document.createElement("div"); e.className = "ch"; e.innerHTML = ["lamp", "pick"].map((k) => `<button type="button" data-k="${k}"><img src="${url("stair_" + k)}" alt=""><b></b><span></span></button>`).join(""); const B = [...e.querySelectorAll("button")];
      B.forEach((b, i) => { const w = T("path_" + b.dataset.k), m = /^(.+?)\s*[:：]\s*(.+)$/.exec(w) || [0, w, ""]; b.querySelector("b").textContent = m[1]; b.querySelector("span").textContent = m[2]; b.animate([{ transform: "translateY(46px) scale(.7)", opacity: 0 }, { transform: "translateY(-6px) scale(1.06)", opacity: 1, offset: 0.55 }, { transform: "scale(.98)", offset: 0.8 }, { transform: "none" }], { duration: 420, delay: i * 90, easing: "ease-out", fill: "backwards" }); b.onclick = () => choose(b, B); });
      box.append(e); e.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    }
    function choose(b, B) {
      if (dead || held || !askEl || askEl.gone) return; if (!o.onPick || !o.onPick(b.dataset.k)) return; const e = askEl; e.gone = true; now = performance.now(); const old = S.lit || []; S = o.view();
      B.forEach((x) => { x.disabled = true; x.animate(x === b ? [{ transform: "none", filter: "brightness(1)" }, { transform: "scale(1.12)", filter: "brightness(1.5)", offset: 0.4 }, { transform: "scale(1.05)", filter: "brightness(1.15)" }] : [{ opacity: 1 }, { opacity: 0.2 }], { duration: 380, fill: "forwards", easing: "ease-out" }); });
      later(() => { e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" }).onfinish = () => e.remove(); askEl = null; busy = false; (S.lit || []).filter((j) => !old.includes(j)).forEach((j) => { litAt[j] = now + 160; ring(cx(j), cy(j), 460, HUE[3], 0.3, 1.1, 5, 160); glow(cx(j), cy(j), s * 1.4, HUE[3], 520, 160); }); hud(); if (S.wide) $(".pk").animate([{ transform: "scale(.4) rotate(-40deg)" }, { transform: "scale(1.35) rotate(12deg)", offset: 0.4 }, { transform: "scale(.92)", offset: 0.7 }, { transform: "none" }], { duration: 460 }); wake(); }, 420);
    }

    // ── 덤 그림: 그림 묶음에서 잘라 쓰는 svg(<image href>) · 그려진 svg · img
    const icons = {};
    function icon(q) {
      const h = q.icon; if (icons[h]) return icons[h]; const e = icons[h] = { im: new Image(), cut: null }, a = /<image[^>]+href="([^"]+)" width="(\d+)/.exec(h), b = /viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/.exec(h), m = /<svg[\s\S]*<\/svg>/.exec(h), u = /<img[^>]+src="([^"]+)"/.exec(h);
      e.im.onload = () => { const w = e.im.naturalWidth, k = a ? w / a[2] : 1; e.cut = a && b ? [b[1] * k, b[2] * k, b[3] * k, b[4] * k] : [0, 0, w, e.im.naturalHeight]; };
      if (a) e.im.src = a[1]; else if (m) e.im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(m[0].includes("xmlns=") ? m[0] : m[0].replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')); else if (u) e.im.src = u[1]; return e;
    }

    // ── 그리기
    const glows = {}; function soft(c) { if (glows[c]) return glows[c]; const e = document.createElement("canvas"), q = e.getContext("2d"), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); e.width = e.height = 64; r.addColorStop(0, "rgba(255,255,255,.95)"); r.addColorStop(0.3, `rgba(${c},.75)`); r.addColorStop(1, `rgba(${c},0)`); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return (glows[c] = e); }
    function light(x, y, r, c, a) { g.globalCompositeOperation = "lighter"; g.globalAlpha = a; g.imageSmoothingEnabled = true; g.drawImage(soft(c), x - r, y - r, r * 2, r * 2); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    function relic(im, x, y, w, h, rot, k = 1, a = 1) { const odd = rot % 2 > 0, iw = (odd ? h : w) * k, ih = (odd ? w : h) * k; g.save(); g.globalAlpha = a; g.translate(x, y); if (rot) g.rotate(rot * Math.PI / 2); g.drawImage(im, -iw / 2, -ih / 2, iw, ih); g.restore(); }
    function mini(k, n, q) { // 위 줄 한 칸: 모양 × 남은 수
      const [x, y] = slot(k, n), M = MINI[q.shape] || MINI[2], c = 9, mw = Math.max(...M.map((m) => m[0])) + 1, mh = Math.max(...M.map((m) => m[1])) + 1, l = left[q.shape], off = !(l > 0), p = pops[q.shape], t = p === undefined ? 1 : (now - p) / 460; let z = 1; if (t < 1) z = t > 0 ? POP(t) : 1; else delete pops[q.shape];
      g.save(); g.globalAlpha = off ? 0.32 : 1; g.translate(x, y); g.scale(z, z); g.font = `900 16px ${FONT}`; const tx = "×" + l, tw = g.measureText(tx).width, x0 = -(mw * c + 5 + tw) / 2;
      for (const [a, b] of M) { g.fillStyle = "#2a1a10"; g.fillRect(x0 + a * c - 1, -mh * c / 2 + b * c - 1, c + 1, c + 1); g.fillStyle = "#ffd98a"; g.fillRect(x0 + a * c, -mh * c / 2 + b * c, c - 1, c - 1); g.fillStyle = "#fff4cf"; g.fillRect(x0 + a * c, -mh * c / 2 + b * c, c - 1, 2); }
      g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 4; g.strokeStyle = "#0b0a1e"; g.strokeText(tx, x0 + mw * c + 5, 1); g.fillStyle = "#ffffff"; g.fillText(tx, x0 + mw * c + 5, 1); g.restore(); return t < 1;
    }
    function draw() {
      if (!P || !W || !sand.length) return 0; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; let live = false, calm = false; const N = S.want.length, ox = (i) => X0 + (i % S.w) * s, oy = (i) => Y0 + ((i / S.w) | 0) * s;
      if (!row) { g.fillStyle = "rgba(12,9,30,.66)"; g.fillRect(0, 4, W, 38); } S.want.forEach((q, k) => { if (mini(k, N, q)) live = true; });
      const shut = (i) => !S.cells[i] || A[i] !== undefined && now < A[i];
      for (let i = 0; i < S.w * S.h; i++) g.drawImage(sand.hole, ox(i), oy(i), s, s);
      // 드러난 유물 조각
      for (const q of S.relics) {
        const v = grade(q.n), a = Q[key(q)], R = rect(q), rot = q.rot || 0, im = P[id2(q.n)]; if (a) { if (now < a.t) live = true; else continue; }
        if (q.done && !a) { relic(im, R.x, R.y, R.w, R.h, rot, 0.94, 0.3); continue; }
        const hide = v > 1, seen = q.open.filter((i) => !shut(i)), k = seen.length / q.cells.length; if (hide && seen.length) calm = true;
        for (const i of seen) {
          const u = A[i] === undefined ? 1 : (now - A[i] - 60) / 460, z = u >= 1 ? 1 : POP(u); if (u < 1) live = true; if (hide) light(cx(i), cy(i), s * (0.75 + 0.35 * k), HUE[v], (0.4 + 0.5 * k) * (0.85 + 0.15 * Math.sin(now / 260)));
          g.save(); g.translate(cx(i), cy(i)); g.scale(z, z); g.beginPath(); g.rect(-s / 2 + 1.5, -s / 2 + 1.5, s - 3, s - 3); g.clip(); g.translate(-cx(i), -cy(i)); relic(hide ? P["s" + q.n] : im, R.x, R.y, R.w, R.h, rot); g.restore();
        }
      }
      // 모래
      const near = press >= 0 ? press : hover, H1 = near >= 0 && !busy && !S.cells[near] ? (S.wide ? wide(near) : [near]) : [];
      for (let i = 0; i < S.w * S.h; i++) {
        const im = sand[(i * 7 + S.floor) % 3]; if (S.cells[i]) { const t = A[i]; if (t === undefined) continue; const u = (now - t) / 230; if (u >= 1) { if (now > t + 540) delete A[i]; continue; } live = true; const k = clamp(u); g.globalAlpha = 1 - k; const z = u < 0 && now > t - 260 && t - now < 260 ? Math.sin(now / 24) * 1.4 : 0; g.drawImage(im, ox(i) + s * k * 0.18 + z, oy(i) + s * k * 0.3, s * (1 - k * 0.36), s * (1 - k * 0.36)); g.globalAlpha = 1; continue; }
        const dn = press === i || H1.length > 1 && press >= 0 && H1.includes(i) ? 0.05 : 0; g.drawImage(im, ox(i) + s * dn, oy(i) + s * dn, s * (1 - dn * 2), s * (1 - dn * 2));
        if (H1.includes(i)) { g.lineWidth = 2; g.strokeStyle = "rgba(255,248,214,.95)"; g.strokeRect(ox(i) + 2, oy(i) + 2, s - 4, s - 4); }
      }
      // 유니크 · 레전드: 드러난 칸과 모래 사이 틈에서 빛이 샌다. 드러날수록 밝다
      for (const q of S.relics) { const v = grade(q.n); if (v < 2 || q.done) continue; const seen = q.open.filter((i) => !shut(i)), k = seen.length / q.cells.length, a = (0.55 + 0.45 * k) * (0.82 + 0.18 * Math.sin(now / 200)); g.lineCap = "round";
        for (const i of seen) { const x = ox(i), y = oy(i), c = i % S.w, r = (i / S.w) | 0; for (const [on, j, x1, y1, x2, y2] of [[c > 0, i - 1, x, y + 5, x, y + s - 5], [c < S.w - 1, i + 1, x + s, y + 5, x + s, y + s - 5], [r > 0, i - S.w, x + 5, y, x + s - 5, y], [r < S.h - 1, i + S.w, x + 5, y + s, x + s - 5, y + s]]) { if (!on || !shut(j)) continue; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); for (const [w, b] of [[13, 0.22], [6, 0.5], [2.5, 1]]) { g.lineWidth = w * (0.8 + 0.5 * k); g.strokeStyle = `rgba(${w < 3 ? "255,250,235" : HUE[v]},${a * b})`; g.stroke(); } } light(cx(i), cy(i), s * (0.9 + 0.5 * k), HUE[v], 0.22 * a); } g.lineCap = "butt"; }
      // 등불 · 반딧불로 빛나는 칸
      for (const i of S.lit || []) { if (S.cells[i]) continue; const t = litAt[i]; if (t !== undefined && now < t) { live = true; continue; } calm = true; const a = 0.72 + 0.2 * Math.sin(now / 340), x = ox(i), y = oy(i); light(cx(i), cy(i), s * 0.9, "255,196,70", a * 0.55); g.lineWidth = 2.5; g.strokeStyle = `rgba(255,240,170,${a})`; g.strokeRect(x + 2.5, y + 2.5, s - 5, s - 5); for (let k = 0; k < 3; k++) { const b = now / 620 + k * 2.1; g.fillStyle = "#fffbe0"; g.fillRect(Math.round(cx(i) + Math.cos(b) * s * 0.3) - 1.5, Math.round(cy(i) + Math.sin(b * 1.4) * s * 0.26) - 1.5, 3, 3); } }
      for (const f of F) if (!f.top) fx(f);
      // 다 찾은 유물: 하나로 붙으며 핑퐁 → 위 줄의 같은 모양으로
      for (const k in Q) {
        const a = Q[k], t = now - a.t; if (t < 0) { live = true; continue; } const { q, R } = a, im = P[id2(q.n)], rot = q.rot || 0; relic(im, R.x, R.y, R.w, R.h, rot, 0.94, 0.3 * clamp((t - a.fly) / 300)); if (t > a.fly + FLY) { delete Q[k]; const w = S.want.find((x) => x.shape === a.shape); if (w) { left[a.shape] = Math.max(w.left, (left[a.shape] || 0) - 1); pops[a.shape] = now; } live = true; continue; }
        live = true; if (a.show) continue;
        if (t < JOINT) relic(im, R.x, R.y, R.w, R.h, rot, 0.97 - 0.03 * t / JOINT); else if (t < a.fly) { const u = (t - JOINT) / 500, z = JOIN(u); relic(im, R.x, R.y, R.w, R.h, rot, z); if (u < 0.4) { g.globalCompositeOperation = "lighter"; relic(im, R.x, R.y, R.w, R.h, rot, z, 0.7 * (1 - u / 0.4)); g.globalCompositeOperation = "source-over"; } } else flyTo(a, im, R.x, R.y, 1, rot, (t - a.fly) / FLY);
      }
      // 가운데로 떠오르는 유니크 · 레전드
      let dim = 0; shows = shows.filter((a) => Q[key(a.q)] === a); for (const a of shows) { const t = now - a.t; if (t > 0) dim = Math.max(dim, Math.min(clamp((t - JOINT) / 200), 1 - clamp((t - a.fly) / 260))); }
      if (dim > 0) { g.globalAlpha = dim * 0.66; g.fillStyle = "#07051a"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      for (const f of F) if (f.top && f.k === "rays") fx(f);
      for (const a of shows) {
        const t = now - a.t; if (t < 0) continue; const { q, R, show: h, v } = a, im = P[id2(q.n)], r0 = (q.rot || 0), odd = r0 % 2 > 0, bw = odd ? R.h : R.w, bh = odd ? R.w : R.h, k1 = Math.min(Math.min(W * 0.62, 260) / bw, Math.min(s * S.h * 0.42, 150) / bh), turn = r0 > 2 ? r0 - 4 : r0;
        if (h.sun !== undefined) { const u = (t - h.sun) / 720; if (u > 0 && u < 1) { const x = -W * 0.7 + W * 2.1 * ease(u), q = g.createLinearGradient(x - W * 0.4, 0, x + W * 0.4, W * 0.3); q.addColorStop(0, "rgba(255,206,92,0)"); q.addColorStop(0.5, `rgba(255,232,160,${0.62 * Math.sin(Math.PI * u)})`); q.addColorStop(1, "rgba(255,206,92,0)"); g.globalCompositeOperation = "lighter"; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over"; } }
        const e = ease((t - h.lift) / LIFT), x = R.x + (h.c[0] - R.x) * e, y = R.y + (h.c[1] - R.y) * e, z = (1 + (k1 - 1) * e) * (t > h.pop ? BIG((t - h.pop) / 620) : 1);
        if (t >= a.fly) { flyTo(a, im, h.c[0], h.c[1], k1, 0, (t - a.fly) / FLY); continue; }
        light(x, y, s * (1 + 1.4 * e), HUE[v], 0.55); relic(im, x, y, odd && e > 0.5 ? bw : R.w, odd && e > 0.5 ? bh : R.h, odd && e > 0.5 ? turn * (1 - e) : r0 && !odd ? turn * (1 - e) : r0, z); const u = (t - h.pop) / 160;
        if (t > h.pop && t < h.pop + 200) { g.globalCompositeOperation = "lighter"; relic(im, x, y, bw, bh, 0, z, 0.8 * (1 - (t - h.pop) / 200)); g.globalCompositeOperation = "source-over"; }
        if (u > 0) { const w = u < 1 ? 0.6 + 0.6 * u : 1.2 - 0.2 * clamp((u - 1) / 0.8); g.save(); g.globalAlpha = Math.min(1, u) * (1 - clamp((t - a.fly + 140) / 140)); g.translate(h.c[0], h.c[1] + bh * k1 / 2 + 34); g.scale(w, w); g.font = `900 22px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 6; g.strokeStyle = "#0b0720"; const tx = T("d" + q.n); g.strokeText(tx, 0, 0, W - 30); g.fillStyle = v === 3 ? "#ffe07a" : "#e2c2ff"; g.fillText(tx, 0, 0, W - 30); g.restore(); }
      }
      for (const f of F) if (f.top && f.k !== "rays") fx(f);
      return live || F.length || now < freeAt ? 2 : calm ? 1 : 0;
    }
    function flyTo(a, im, x, y, k, rot, u) { const [tx, ty] = slot(a.k, S.want.length), e = clamp(u) * clamp(u), z = k * (1 - 0.78 * e), R = a.R, odd = !rot && (a.q.rot || 0) % 2 > 0; relic(im, x + (tx - x) * e, y + (ty - y) * e - Math.sin(Math.PI * clamp(u)) * s * 0.35, odd ? R.h : R.w, odd ? R.w : R.h, rot, z, 1 - 0.35 * e); }
    function fx(f) {
      const t = (now - f.t) / f.d; if (t < 0 || t >= 1) return; const e = out(t);
      if (f.k === "ring") { const r = s * (f.r0 + (f.r1 - f.r0) * e), a = 1 - t * t, w = Math.max(1, f.w * (1 - t * 0.85)); g.beginPath(); g.arc(f.x, f.y, r, 0, 7); g.lineWidth = w + 5; g.strokeStyle = `rgba(${f.c},${0.28 * a})`; g.stroke(); g.lineWidth = w; g.strokeStyle = `rgba(${f.c},${a})`; g.stroke(); }
      else if (f.k === "glow") light(f.x, f.y, f.r * (0.6 + 0.5 * e), f.c, (1 - t) * 0.85);
      else if (f.k === "rays") { const r = f.r * (0.55 + 0.45 * out(t * 4)), a = Math.min(1, t * 10) * (t < 0.45 ? 1 : 1 - (t - 0.45) / 0.55) * 0.6, q = g.createRadialGradient(f.x, f.y, r * 0.1, f.x, f.y, r); q.addColorStop(0, `rgba(${f.c},${a})`); q.addColorStop(1, `rgba(${f.c},0)`); g.fillStyle = q; g.beginPath(); for (let i = 0; i < 8; i++) { const b = i * Math.PI / 4 + 0.2 + t * 0.9; g.moveTo(f.x, f.y); g.lineTo(f.x + Math.cos(b - 0.15) * r, f.y + Math.sin(b - 0.15) * r); g.lineTo(f.x + Math.cos(b + 0.15) * r, f.y + Math.sin(b + 0.15) * r); g.closePath(); } g.fill(); }
      else if (f.k === "ff") { const b = ease(t), x = f.x0 + (f.x - f.x0) * b + Math.sin(t * 13) * s * 0.35 * (1 - t), y = f.y0 + (f.y - f.y0) * b + Math.cos(t * 10) * s * 0.4 * (1 - t); light(x, y, s * 0.5, "214,255,120", 0.8 + 0.2 * Math.sin(now / 60)); g.fillStyle = "#fbffe0"; g.fillRect(x - 2, y - 2, 4, 4); }
      else if (f.k === "gift") { // 덤: 튀어나와 떴다가 「+1」을 남기고 위로
        const u = now - f.t, q = icon(f.v), a = clamp(u / 380), hx = Math.max(30, Math.min(W - 30, f.x + f.side * s * 1.15)), hy = f.y - s * 0.75, k = clamp((u - 760) / 420), k2 = k * k, x = u < 380 ? f.x + (hx - f.x) * a : hx - Math.sin(k * Math.PI) * s * 0.3, y = u < 380 ? f.y + (hy - f.y) * a - Math.sin(Math.PI * a) * s * 0.8 : hy + (-s * 0.5 - hy) * k2, z = u < 380 ? 0.4 + 0.7 * a : u < 760 ? 0.72 + 0.28 * POP((u - 380) / 380) + 0.12 * Math.sin(Math.PI * clamp((u - 380) / 200)) : 1 - 0.4 * k, w = 40 * z;
        if (k < 1) { light(x, y, 34 * z, "255,226,140", 0.6); if (q.cut) { const h = w * q.cut[3] / q.cut[2]; g.imageSmoothingEnabled = true; g.drawImage(q.im, ...q.cut, x - w / 2, y - h / 2, w, h); g.imageSmoothingEnabled = false; } }
        if (u > 380) { const v = u - 380; if (!f.hit) { f.hit = true; ring(hx, hy, 360, "255,255,255", 0.3, 0.95, 4, 0, true); } g.globalAlpha = Math.min(clamp(v / 90), clamp((f.d - u) / 220)); g.font = `900 ${Math.round(17 * (v < 160 ? 0.6 + 0.65 * v / 160 : 1.25 - 0.25 * clamp((v - 160) / 120)))}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 4; g.strokeStyle = "#04102e"; const tx = `+${f.v.amount || 1}`, ty = hy - 20 - 12 * out(v / 260); g.strokeText(tx, hx, ty); g.fillStyle = "#c8ffdf"; g.fillText(tx, hx, ty); g.globalAlpha = 1; }
      }
      else { const dirt = f.kind === "dirt", x = f.x + f.dx * e, y = f.y + f.dy * e + (dirt ? t * t * s * 1.1 : 0), z = f.z * (dirt ? 1 - t * 0.4 : t < 0.15 ? 0.6 + t * 4 : 1.2 - t * 1.1); if (z <= 0) return; g.save(); g.globalAlpha = dirt ? 1 - t * t : 1; g.translate(x, y); g.rotate(f.w * t + (dirt ? 0 : 0.4)); g.fillStyle = f.c; if (dirt) g.fillRect(-z, -z, z * 2, z * 1.7); else { g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? z * 0.32 : z, b = i * Math.PI / 4; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fill(); } g.restore(); }
    }
    const wide = (i) => { const c = Math.max(1, Math.min(S.w - 2, i % S.w)), b = i - (i % S.w) + c; return [b - 1, b, b + 1]; }; // 곡괭이 길에서 미리 보이는 세 칸(가장자리에서는 안쪽으로)
    function frame() { raf = 0; if (dead || held) return; now = performance.now(); for (let i = F.length - 1; i >= 0; i--) if (now >= F[i].t + F[i].d) F.splice(i, 1); const m = draw(); if (!m || document.hidden) return; if (m === 2) raf = requestAnimationFrame(frame); else { clearTimeout(calmT); calmT = setTimeout(wake, 33); } } // 빛만 숨 쉴 때는 초당 30번쯤
    function wake() { if (!raf && !dead && !held && P) raf = requestAnimationFrame(frame); }
    function sync() { // 연출 없이 지금 상태로
      if (dead) return; const v = o.view(); if (busy && !askEl || now < freeAt && !held) return; const same = v.floor === S.floor && v.w === S.w && v.h === S.h; if (!same) clear(); S = v; for (const k in Q) delete Q[k]; count(); if (!same) { theme(); size(); } chest.src = url(S.opened >= S.floors ? "box_open" : "box"); hud(); if (S.choose) ask(); else if (askEl && !askEl.gone) { askEl.remove(); askEl = null; busy = false; } draw(); wake();
    }
    const at = (e) => { const b = pad.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * S.w), y = Math.floor((e.clientY - b.top) / b.height * S.h); return x < 0 || y < 0 || x >= S.w || y >= S.h ? -1 : y * S.w + x; };
    pad.addEventListener("pointerdown", (e) => { press = at(e); wake(); }); pad.addEventListener("pointermove", (e) => { const i = e.pointerType === "mouse" ? at(e) : -1; if (i !== hover) { hover = i; wake(); } }); const off = () => { press = hover = -1; wake(); }; pad.addEventListener("pointerleave", off); pad.addEventListener("pointercancel", off); pad.addEventListener("pointerup", () => { press = -1; wake(); });
    pad.addEventListener("click", (e) => { now = performance.now(); press = -1; dig(at(e)); });
    const seeing = () => { if (!document.hidden) wake(); }; document.addEventListener("visibilitychange", seeing); const ro = new ResizeObserver(size); count(); hud(); theme(); ro.observe(host);
    const stop = () => { cancelAnimationFrame(raf); raf = 0; clearTimeout(calmT); timers.forEach(clearTimeout); timers.clear(); };
    const h = el.__dig = {
      close() { if (dead) return; dead = true; stop(); ro.disconnect(); document.removeEventListener("visibilitychange", seeing); host.remove(); if (el.__dig === h) el.__dig = null; },
      pause() { if (held) return; held = true; stop(); },
      resume() { if (!held) return; if (askEl) { askEl.remove(); askEl = null; } if (sayEl) { sayEl.remove(); sayEl = null; } clear(); busy = false; sync(); held = false; if (P) { theme(); size(); } wake(); }, // 다른 탭에 다녀오면 하던 연출은 끝난 것으로
      sync
    };
    load().then((p) => { if (dead) return; P = p; theme(); size(); if (S.choose) ask(); if (S.opened >= S.floors) chest.src = url("box_open"); }, (e) => console.warn("[발굴]", e));
    return h;
  }
  window.RotDig = { open, items, dexBg: url("bg1") };
})();
