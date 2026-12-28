// 무작정 강화하기 — 7일 이벤트 1번 「얼음성 보물창고」 화면과 이펙트(지시서 75 §3 · §3-1)
//  규칙 · 저장 · 지급은 모른다. 바깥이 판 상태를 주고, 손이 한 일을 알려 받아 새 상태를 돌려준다. 이펙트는 앞뒤 상태를 견주어 스스로 고른다
//
//  const h = RotIce.open(칸, {
//    lang,                    // ko · en · zh-Hans · zh-Hant · ja
//    t: (키, 값들) => 글자,     // 게임 번역표(rot7.ice.btn · rot7.ice.d1~d10 · dummy.stage)
//    view: () => ({ cells, made, opened, total, keys }),
//        cells  = 100칸(왼쪽 위부터 가로로). 0 빈칸 · 1~10 보물 단계 · -1~-10 언 보물 · 101~110 봉인 상자(원하는 단계 1~10) · 200 열린 상자(놓을 수 없음. 0으로 바꾸면 빈칸이 된다) · 301~ 덤(종류 번호는 바깥이 정한다)
//        made   = 한 번이라도 만든 가장 높은 단계(0~10) · opened / total = 연 상자 수 / 10 · keys = 남은 열쇠
//    onDraw: () => [[칸, 단계], [칸, 단계]] 또는 null,   // 꺼내기. 돌려줄 때 view()는 이미 새 상태
//    onDrop: (from, to) => false 또는 { gain: [{ icon: html, amount }] },   // 놓기. false면 제자리로 돌아간다. gain = 상자에서 나온 것 · 빈칸이 없어 바로 받은 덤.
//        덤이 칸에 앉으면 view().cells의 빈칸에 301~을 넣기만 하면 된다(튀어나오는 연출은 화면이 한다)
//    bonus: (v) => ({ icon: html, amount }),   // 번호 301~의 덤 그림(게임 아이콘 그대로 · 48로 부르면 선명)과 수. 꼭 넣을 것
//    onTake: (칸) => true,     // 덤을 누름. 받았으면 참인 값(view()에서 그 칸은 이미 0)
//    onNoKey: () => {}        // 열쇠가 없을 때 꺼내기를 누름
//  }) → { close(), pause(), resume(), sync() }   sync = 바깥에서 상태가 바뀌었을 때(다른 기기 등) 연출 없이 다시 그리기
//
//  RotIce.items(t) → 도감에 쓸 10종 [{ name, img, tag: "1단계", color, ped }] · RotIce.dexBg = 도감 배경
//  새 보물을 처음 만들면 위 줄 가운데에 그림과 이름이 잠깐 튀었다가 제 칸으로 들어간다(판을 가리거나 멈추지 않음)
//  그림: assets/rot7/ice/ 의 t01~t10(보물) · floor · ice · ice_clear(칸) · box · box_open · bg. 파일만 바꾸면 된다(보물 · 칸은 64×64 정사각형, 보물은 가운데 정렬에 둘레 2칸 비움)
(() => {
  "use strict";
  if (window.RotIce) return;
  const SRC = document.currentScript ? document.currentScript.src : "", BASE = SRC.replace(/[^/]*$/, "") + "ice/", UI = SRC.replace(/[^/]*$/, "") + "../rot/ui/", VER = (SRC.split("?")[1] || "");
  const url = (f) => BASE + f + ".png" + (VER ? "?" + VER : ""), N = 10, TOP = 10;
  // 글자는 모두 게임 번역표(rot7.ice.* · 로컬 42)에서. t(키, 값들) → 그 언어의 글자
  const items = (t) => Array.from({ length: TOP }, (_, i) => ({ name: t("rot7.ice.d" + (i + 1)), img: url("t" + String(i + 1).padStart(2, "0")), tag: t("dummy.stage", { n: i + 1 }), color: "#6cc6f5", ped: "ice" }));
  const CSS = `:host{display:block}
.r{position:absolute;inset:0;overflow:hidden;border-radius:6px;background:linear-gradient(rgba(6,18,52,.42),rgba(6,18,52,.42)),url(${url("bg")}) 50% 38%/cover;image-rendering:pixelated;font-family:'Noto Sans KR','Rajdhani',system-ui,sans-serif;color:#fff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.r *{box-sizing:border-box}
.pad{position:absolute;z-index:1;touch-action:none;cursor:grab}
canvas{position:absolute;inset:0;z-index:3;width:100%;height:100%;pointer-events:none}
.bar{position:absolute;z-index:2;left:0;right:0;bottom:0;height:62px;display:flex;align-items:center;gap:8px;padding:0 8px;background:rgba(6,14,40,.78)}
.box{flex:none;width:40px;height:40px;object-fit:contain}
.g{position:relative;flex:0 1 112px;min-width:64px;height:22px;border:2px solid #7c93d8;border-radius:4px;background:#050916;overflow:hidden}
.g i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ffd976,#f2a93a);transition:width .35s ease-out}
.g b{position:absolute;inset:0;font-size:13px;line-height:18px;text-align:center;text-shadow:0 1px 0 #04060f,1px 0 0 #04060f,-1px 0 0 #04060f,0 -1px 0 #04060f}
.b{flex:1;min-width:0;height:50px;display:flex;align-items:center;justify-content:center;gap:7px;margin:0;padding:0 10px;border:0 solid transparent;border-image:url(${UI}btn_go.png) 8 fill/16px round stretch;background:none;font:inherit;font-size:17px;font-weight:900;color:#fff;text-shadow:0 2px 0 rgba(4,6,15,.6);white-space:nowrap;cursor:pointer;touch-action:manipulation}
.b:active{border-image-source:url(${UI}btn_go_on.png)}.b:disabled{border-image-source:url(${UI}btn_off.png);color:#cbd5e1;cursor:default}
.b:focus-visible{outline:2px solid #ffe08a;outline-offset:-4px}.b img{width:24px;height:24px;object-fit:contain}.b:lang(en),.b:lang(ja){font-size:15px}
.gain{position:absolute;z-index:4;display:flex;gap:7px;padding:3px 8px;border:2px solid #ffcf5c;border-radius:5px;background:rgba(6,12,36,.9);font-size:16px;font-weight:900;line-height:24px;white-space:nowrap;pointer-events:none;transform:translate(-50%,-50%)}
.gain span{display:flex;align-items:center;gap:3px}.gain svg,.gain img{width:24px;height:24px}
.new{position:absolute;z-index:5;left:0;top:0;pointer-events:none}.new>div{position:absolute;transform:translate(-50%,-50%)}
.new .c{display:flex;align-items:center;gap:5px;height:34px;padding:0 11px 0 6px;border:2px solid #ffcf5c;border-radius:5px;background:#1b1650;font-size:14px;font-weight:900;white-space:nowrap}.new .c img{width:30px;height:30px}
.new .o{width:46px;height:46px;border:3px solid #ffe08a;border-radius:50%}.new .o+.o{border-color:#8fe3ff}
.r.row .bar{left:auto;top:0;height:auto;width:var(--side);flex-direction:column;justify-content:flex-end;padding:0 10px 10px}
.r.row .g,.r.row .b{flex:none;width:100%}.r.row .box{width:52px;height:52px}`;

  const names = ["floor", "ice", "ice_clear", "box", "box_open", ...Array.from({ length: TOP }, (_, i) => "t" + String(i + 1).padStart(2, "0"))];
  let pics = null;
  const load = () => pics || (pics = Promise.all(names.map((n) => new Promise((yes, no) => { const im = new Image(); im.onload = () => yes([n, im]); im.onerror = () => no(new Error("그림 " + n)); im.src = url(n); }))).then((a) => {
    const P = Object.fromEntries(a);
    for (let v = 1; v <= TOP; v++) { // 아직 못 만든 보물 = 검은 그림
      const k = "t" + String(v).padStart(2, "0"), im = P[k], c = document.createElement("canvas"), g = c.getContext("2d"); c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#050c26"; g.fillRect(0, 0, c.width, c.height); P["s" + v] = c; P["i" + v] = im;
    }
    return P;
  }).catch((e) => { pics = null; throw e; }));

  // 움직임 값: 여러 점 사이를 부드럽게 잇는다
  const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), out = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const curve = (K) => (x) => { if (x <= 0) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const a = K[i - 1], b = K[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (0.5 - Math.cos(Math.PI * t) / 2); } return K[K.length - 1][1]; };
  const POP = curve([[0, 0.45], [0.2, 1.28], [0.42, 0.88], [0.62, 1.09], [0.8, 0.97], [1, 1]]), BIG = curve([[0, 0.45], [0.22, 1.45], [0.44, 0.86], [0.64, 1.12], [0.82, 0.96], [1, 1]]);
  const LAND = curve([[0, -0.3], [0.45, 0.14], [0.75, -0.05], [1, 0]]), HOP = curve([[0, 0], [0.18, -0.32], [0.5, 0.26], [0.75, -0.1], [1, 0]]);
  const near = (i) => { const o = [], c = i % N, r = (i / N) | 0; if (c) o.push(i - 1); if (c < N - 1) o.push(i + 1); if (r) o.push(i - N); if (r < N - 1) o.push(i + N); return o; };
  const isOpen = (v) => v >= 0 && v <= TOP || v === 200 || v > 300;

  function open(el, o) {
    if (el.__ice) el.__ice.close();
    const host = document.createElement("div"); host.style.cssText = "position:absolute;inset:0"; host.lang = o.lang || "ko"; el.appendChild(host);
    const root = host.attachShadow({ mode: "open" }), L = o.lang || "ko";
    root.innerHTML = `<style>${CSS}</style><div class="r"><div class="pad"></div><div class="bar"><img class="box" src="${url("box")}" alt=""><div class="g" role="img"><i></i><b></b></div><button type="button" class="b" lang="${L}"><span>${o.t("rot7.ice.btn")}</span><img src="${UI}ic_tab_pack.png" alt=""><span>1</span></button></div><canvas></canvas></div>`;
    const $ = (q) => root.querySelector(q), box = $(".r"), pad = $(".pad"), cv = $("canvas"), g = cv.getContext("2d"), btn = $(".b");
    let P = null, W = 0, H = 0, D = 1, s = 36, X0 = 0, Y0 = 0, strip = null, dead = false, held = false, raf = 0, last = 0, now = 0, idleAt = 0, hintT = 0;
    let S = o.view(), C = [...S.cells], made = S.made | 0;
    let drag = null, hint = null; // drag = { from, v, x, y(손), px, py(그림), up, to, t0 }
    const A = {}, F = [], V = {}, stripPop = {}; // A[칸] = 보물의 움직임 · F = 고리 · 빛 · 별 · 조각 · V[칸] = 얼음이 맑아지는 중
    const seen = (i) => isOpen(C[i]) || near(i).some((j) => isOpen(C[j]));
    const cx = (i) => X0 + (i % N + 0.5) * s, cy = (i) => Y0 + (((i / N) | 0) + 0.5) * s;

    function size() {
      W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; D = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      const row = W > H * 1.25; box.classList.toggle("row", row);
      if (row) { s = Math.floor((H - 4) / N * D) / D; X0 = 2; Y0 = (H - s * N) / 2; const w = W - s * N - 10; box.style.setProperty("--side", w + "px"); const q = Math.min(40, (w - 16) / 5); strip = { q, at: (v) => [X0 + s * N + 6 + w / 2 + ((v - 1) % 5 - 2) * q, 26 + ((v > 5) ? q + 4 : 0)] }; }
      else { const top = 36, bar = 62; s = Math.floor(Math.min(W / N, (H - top - bar) / N) * D) / D; X0 = (W - s * N) / 2; Y0 = top + (H - top - bar - s * N) / 2; const q = Math.min(38, W / N); strip = { q, at: (v) => [W / 2 + (v - 5.5) * q, Y0 / 2] }; }
      pad.style.cssText = `left:${X0}px;top:${Y0}px;width:${s * N}px;height:${s * N}px`; draw(); wake();
    }
    function hud() {
      $(".g i").style.width = `${Math.min(100, S.opened / S.total * 100)}%`; $(".g b").textContent = `${S.opened} / ${S.total}`; $(".g").setAttribute("aria-label", `${S.opened} / ${S.total}`);
      const off = S.opened >= S.total || C.filter((v) => v === 0).length < 2; if (btn.disabled !== off) btn.disabled = off;
    }

    // ── 이펙트
    const bits = () => F.filter((f) => f.k === "bit").length;
    function ring(x, y, d, c, r0, r1, w, wait = 0) { F.push({ k: "ring", x, y, t: now + wait, d, c, r0, r1, w }); }
    function glow(x, y, r, c, d) { F.push({ k: "glow", x, y, t: now, d, r, c }); }
    function rays(x, y, r, d) { F.push({ k: "rays", x, y, t: now, d, r }); }
    function spray(x, y, n, kind, far) { // 별 · 얼음 조각은 모두 합쳐 12개까지(넘으면 오래된 것부터 뺀다)
      let over = bits() + n - 12; for (let i = 0; i < F.length && over > 0;) if (F[i].k === "bit") { F.splice(i, 1); over--; } else i++;
      const a0 = Math.random() * 6.28;
      for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + (Math.random() - 0.5) * 0.35, m = far * (0.8 + Math.random() * 0.4); F.push({ k: "bit", kind, x, y, t: now, d: kind === "ice" ? 560 : 520 + Math.random() * 120, dx: Math.cos(a) * m, dy: Math.sin(a) * m, z: kind === "ice" ? 4 + Math.random() * 3 : 4.5 + (i % 2) * 2, c: kind === "ice" ? ["#ffffff", "#a8e2fa", "#6fc3ea"][i % 3] : i % 2 ? "#ffd75e" : "#ffffff", w: (Math.random() - 0.5) * 6 }); }
    }
    function merged(i, v, ice) {
      const x = cx(i), y = cy(i), big = v >= 9; A[i] = { k: big ? "big" : "pop", t: now, d: big ? 620 : 500 };
      if (big) { rays(x, y, s * 1.55, 1500); glow(x, y, s * 1.5, "255,214,96", 520); ring(x, y, 520, "255,215,94", 0.4, 1.7, 6); ring(x, y, 520, "255,243,196", 0.3, 1.4, 4, 90); spray(x, y, 12, "star", s * 1.35); }
      else { glow(x, y, s * 1.1, "190,240,255", 380); ring(x, y, 420, "255,255,255", 0.36, 1.05, 5); ring(x, y, 440, "96,208,255", 0.3, 1.3, 4, 80); spray(x, y, ice ? 4 : 8, "star", s * 0.95); if (ice) spray(x, y, 8, "ice", s * 0.9); }
    }
    function thaw(i) { let n = 0; for (const j of near(i)) if (!isOpen(C[j]) && !near(j).some((k) => k !== i && isOpen(C[k]))) V[j] = now + 160 + 70 * n++; } // 새로 맑아지는 옆 칸
    function first(v) { if (v > made) { for (let k = made + 1; k <= v; k++) stripPop[k] = now + (k === v ? 1180 : 200); made = v; news(v); } }
    let newEl = null;
    function news(v) { // 새 종 알림: 위 줄 가운데에서 핑퐁 + 원 고리 → 제 칸으로. 겹치면 앞의 것은 바로 끝낸다
      if (newEl) { newEl.remove(); for (const k in stripPop) if (+k !== v) stripPop[k] = Math.min(stripPop[k], now); }
      const q = items(o.t)[v - 1], a = strip.at(5), b = strip.at(6), x = (a[0] + b[0]) / 2, y = strip.at(1)[1], [tx, ty] = strip.at(v), e = newEl = document.createElement("div"); e.className = "new"; e.style.transform = `translate(${W > H * 1.25 ? strip.at(3)[0] : x}px,${y}px)`;
      e.innerHTML = `<div class="o"></div><div class="o"></div><div class="c"><img src="${q.img}" alt=""><span></span></div>`; e.querySelector("span").textContent = q.name; box.append(e); const T = "translate(-50%,-50%) ";
      e.querySelectorAll(".o").forEach((r, i) => r.animate([{ transform: T + "scale(.4,.4)", opacity: 1 }, { transform: T + "scale(3.4,1.5)", opacity: 0 }], { duration: 460, delay: 60 + i * 90, easing: "cubic-bezier(.2,.8,.4,1)", fill: "both" }));
      const ox = W > H * 1.25 ? strip.at(3)[0] : x;
      e.querySelector(".c").animate([{ transform: T + "scale(.45)", opacity: 0 }, { transform: T + "scale(1.28)", opacity: 1, offset: 0.08 }, { transform: T + "scale(.88)", offset: 0.17 }, { transform: T + "scale(1.09)", offset: 0.25 }, { transform: T + "scale(1)", offset: 0.34 }, { transform: T + "scale(1)", opacity: 1, offset: 0.84, easing: "ease-in" }, { transform: `translate(calc(-50% + ${tx - ox}px),calc(-50% + ${ty - y}px)) scale(.3)`, opacity: 0.2 }], { duration: 1240, fill: "both" }).onfinish = () => { e.remove(); if (newEl === e) newEl = null; };
    }

    // ── 덤: 게임 아이콘 그대로(글자로 받은 svg · img를 그림으로 바꿔 둔다)
    const icons = {};
    function icon(v) { // v = 덤 번호, 또는 바로 받은 것 { icon, amount }. 아이콘은 그림 묶음에서 잘라 쓰는 svg(<image href>) · 그려진 svg · img 셋을 읽는다
      const id = v.icon || v; if (icons[id]) return icons[id];
      const q = v.icon ? v : (o.bonus && o.bonus(v)) || { icon: "" }, h = q.icon, e = icons[id] = { im: new Image(), n: q.n || q.amount || 1, cut: null }, a = /<image[^>]+href="([^"]+)" width="(\d+)/.exec(h), b = /viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/.exec(h), m = /<svg[\s\S]*<\/svg>/.exec(h), u = /<img[^>]+src="([^"]+)"/.exec(h);
      e.im.onload = () => { const w = e.im.naturalWidth, k = a ? w / a[2] : 1; e.cut = a && b ? [b[1] * k, b[2] * k, b[3] * k, b[4] * k] : [0, 0, w, e.im.naturalHeight]; wake(); };
      if (a) e.im.src = a[1]; else if (m) e.im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(m[0].includes("xmlns=") ? m[0] : m[0].replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')); else if (u) e.im.src = u[1]; return e;
    }
    function gift(v, x, y, sx, sy, a = 1) { const e = icon(v), w = s * 0.8, k = e.cut ? e.cut[3] / e.cut[2] : 1; g.globalCompositeOperation = "lighter"; g.globalAlpha = a * (0.5 + 0.16 * Math.sin(now / 420)); const r = s * 0.62; g.imageSmoothingEnabled = true; g.drawImage(soft("255,226,140"), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = "source-over"; g.globalAlpha = a; if (e.cut) { const h1 = w * Math.min(1, k), w1 = h1 / k; g.drawImage(e.im, ...e.cut, x - w1 * sx / 2, y + w * 0.5 - h1 * sy - (w - h1) / 2, w1 * sx, h1 * sy); } g.imageSmoothingEnabled = false; g.globalAlpha = 1; }
    function gotGift(v, x, y, wait = 0) { F.push({ k: "take", v, x, y, t: now + wait, d: 900 }); ring(x, y, 360, "255,255,255", 0.3, 0.95, 4, wait); }
    function takeGift(i) { const v = C[i]; if (!o.onTake || !o.onTake(i, v)) return; touch(); S = o.view(); C = [...S.cells]; delete A[i]; gotGift(v, cx(i), cy(i)); hud(); wake(); }

    // ── 손이 한 일
    function take() {
      if (dead || held || !P || btn.disabled) return; S = o.view(); if (!(S.keys > 0)) { if (o.onNoKey) o.onNoKey(); return; }
      const put = o.onDraw(); if (!put) { sync(); return; }
      btn.animate([{ transform: "scale(1)" }, { transform: "scale(.93,.86)", offset: 0.25 }, { transform: "scale(1.05,1.08)", offset: 0.6 }, { transform: "none" }], { duration: 260, easing: "ease-out" });
      const b = btn.getBoundingClientRect(), h = host.getBoundingClientRect(), z = W / (h.width || W), x = (b.left + b.width / 2 - h.left) * z, y = (b.top - h.top) * z + 8;
      S = o.view(); touch(); put.forEach(([i, v], n) => { C[i] = v; A[i] = { k: "fly", t: now + n * 100, d: 430, x, y }; first(v); }); C = [...S.cells]; hud(); wake();
    }
    function pickAt(x, y) { const c = Math.floor((x - X0) / s), r = Math.floor((y - Y0) / s); return c < 0 || r < 0 || c >= N || r >= N ? -1 : r * N + c; }
    const fits = (i, v) => i !== (drag && drag.from) && v < TOP && (C[i] === v || C[i] === -v && seen(i)) || C[i] === 100 + v && seen(i);
    function aim() { // 가까운 같은 보물 먼저, 없으면 가장 가까운 빈칸
      let best = -1, bd = s * 0.95; for (let i = 0; i < N * N; i++) if (fits(i, drag.v)) { const d = Math.hypot(cx(i) - drag.x, cy(i) - drag.y); if (d < bd) { bd = d; best = i; } }
      if (best >= 0) return best; const i = pickAt(drag.x, drag.y); if (i === drag.from) return -1; if (i >= 0 && C[i] === 0) return i;
      bd = s * 0.8; for (let j = 0; j < N * N; j++) if (C[j] === 0) { const d = Math.hypot(cx(j) - drag.x, cy(j) - drag.y); if (d < bd) { bd = d; best = j; } } return best;
    }
    const at = (e) => { const b = host.getBoundingClientRect(), z = W / (b.width || W); return [(e.clientX - b.left) * z, (e.clientY - b.top) * z]; };
    function down(e) {
      if (dead || held || !P || drag || e.button > 0) return; const [x, y] = at(e), i = pickAt(x, y), v = i < 0 ? 0 : C[i]; if (v > 300) { e.preventDefault(); takeGift(i); return; } if (!(v >= 1 && v <= TOP)) return;
      e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (_) {}
      delete A[i]; touch(); drag = { id: e.pointerId, from: i, v, x, y, px: cx(i), py: cy(i), t0: now, to: -1 }; pad.style.cursor = "grabbing"; wake();
    }
    function move(e) { if (!drag || e.pointerId !== drag.id) return; [drag.x, drag.y] = at(e); const t = aim(); if (t !== drag.to) { drag.to = t; drag.tt = now; } wake(); }
    function up(e, cancel) {
      if (!drag || e.pointerId !== drag.id) return; if (!cancel) { [drag.x, drag.y] = at(e); drag.to = aim(); }
      const q = drag, to = cancel ? -1 : q.to, was = to < 0 ? 0 : C[to]; drag = null; pad.style.cursor = ""; touch();
      const back = () => { A[q.from] = { k: "slide", t: now, d: 170, x: q.px, y: q.py - 14 }; wake(); };
      if (to < 0) return back(); const r = o.onDrop(q.from, to); if (!r) { S = o.view(); C = [...S.cells]; hud(); return back(); }
      S = o.view(); const next = [...S.cells]; delete A[to]; C[q.from] = 0;
      if (was === 0) { C[to] = q.v; A[to] = { k: "slide", t: now, d: 130, x: q.px, y: q.py - 14, land: true }; }
      else if (was > 100) { C[to] = 200; thaw(to); A[to] = { k: "box", t: now, d: 900, v: q.v, x: q.px, y: q.py - 14, gain: r.gain || [] }; }
      else { if (was < 0) thaw(to); C[to] = q.v + 1; merged(to, q.v + 1, was < 0); first(q.v + 1); }
      next.forEach((v, i) => { if (v > 300 && !(C[i] > 300)) A[i] = { k: "gift", t: now + 170, d: 420, x: cx(to), y: cy(to) }; });
      if (!(was > 100)) (r.gain || []).forEach((q, i) => gotGift(q, cx(to), cy(to), 200 + i * 160));
      C = next; first(S.made | 0); hud(); wake();
    }
    function prize(i, list) {
      if (!list.length) return; const e = document.createElement("div"); e.className = "gain"; e.innerHTML = list.map((q) => `<span>${q.icon}<b>${q.amount}</b></span>`).join(""); box.append(e);
      const w = e.offsetWidth / 2 + 4; e.style.left = Math.max(w, Math.min(W - w, cx(i))) + "px"; e.style.top = Math.max(18, cy(i) - s * 0.95) + "px";
      e.animate([{ transform: "translate(-50%,40%) scale(.3)", opacity: 0 }, { transform: "translate(-50%,-75%) scale(1.18)", opacity: 1, offset: 0.1 }, { transform: "translate(-50%,-50%) scale(.96)", offset: 0.17 }, { transform: "translate(-50%,-50%) scale(1)", offset: 0.23 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.86 }, { transform: "translate(-50%,-90%) scale(1)", opacity: 0 }], { duration: 1900, easing: "ease-out", fill: "both" }).onfinish = () => e.remove();
    }

    // ── 가만히 있을 때: 3초마다 합칠 수 있는 짝이 살짝 움직인다
    function touch() { idleAt = performance.now(); hint = null; clearTimeout(hintT); if (!held && !dead) hintT = setTimeout(nudge, 3000); }
    function nudge() {
      if (dead || held || drag || !P) return; let a = -1, b = -1, top = 0;
      for (let i = 0; i < N * N; i++) { const v = C[i]; if (!(v >= 1 && v <= TOP) || v <= top) continue; for (let j = 0; j < N * N; j++) if (j !== i && (v < TOP && (C[j] === v || C[j] === -v && seen(j)) || C[j] === 100 + v && seen(j))) { a = i; b = j; top = v; break; } }
      if (a >= 0) { tickNow(); hint = { a, b, t: now }; wake(); } clearTimeout(hintT); hintT = setTimeout(nudge, 3000);
    }

    // ── 그리기
    const pic = (im, x, y, w, h = w) => g.drawImage(im, x - w / 2, y - h / 2, w, h);
    function thing(im, x, y, sx, sy, a = 1) { const w = s * 0.94; if (a < 1) g.globalAlpha = a; g.drawImage(im, x - w * sx / 2, y + w / 2 - w * sy + (sy - 1) * w / 2, w * sx, w * sy); g.globalAlpha = 1; } // 커질 때는 가운데 기준
    function squash(im, x, y, k, a = 1) { const w = s * 0.94, sx = 1 - k * 0.8, sy = 1 + k; if (a < 1) g.globalAlpha = a; g.drawImage(im, x - w * sx / 2, y + w / 2 - w * sy, w * sx, w * sy); g.globalAlpha = 1; } // 눌릴 때는 바닥 기준
    function chest(i, k, isOpenBox, hop = 0, tilt = 0) { const w = s * 1.02, sx = 1 - k * 0.7, sy = 1 + k; g.save(); g.translate(cx(i), cy(i) + s * 0.42 - hop); if (tilt) g.rotate(tilt); g.drawImage(isOpenBox ? P.box_open : P.box, -w * sx / 2, -w * sy * 0.92, w * sx, w * sy); g.restore(); }
    function draw() {
      if (!P || !W) return; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false;
      let live = false; const same = drag ? 1 + 0.07 * out((now - drag.t0) / 100) * (0.75 + 0.25 * Math.sin((now - drag.t0) / 130)) : 1;
      // 위 줄: 만든 보물
      g.fillStyle = "rgba(6,14,40,.62)"; const a1 = strip.at(1), a9 = strip.at(TOP); if (a9[1] === a1[1]) g.fillRect(0, a1[1] - 17, W, 34); else g.fillRect(a1[0] - strip.q / 2 - 3, a1[1] - 17, a9[0] - a1[0] + strip.q + 6, a9[1] - a1[1] + 34);
      for (let v = 1; v <= TOP; v++) { const [x, y] = strip.at(v), t = stripPop[v], w = Math.min(28, strip.q * 0.84); let k = 1, lit = v <= made; if (t !== undefined) { const x1 = (now - t) / 520; if (x1 >= 1) delete stripPop[v]; else { live = true; lit = x1 > 0; k = x1 > 0 ? POP(x1) : 1; if (x1 > 0) { g.globalAlpha = 0.8 * (1 - x1); g.fillStyle = "#fff3c4"; g.beginPath(); g.arc(x, y, w * (0.4 + 0.4 * x1), 0, 7); g.fill(); g.globalAlpha = 1; } } } pic(lit ? P["i" + v] : P["s" + v], x, y, w * k); }
      // 칸
      for (let i = 0; i < N * N; i++) {
        const v = C[i], x = X0 + (i % N) * s, y = Y0 + ((i / N) | 0) * s, vis = seen(i), b = v > 100 && v < 200; let fog = vis ? 0 : 1;
        if (V[i] !== undefined) { const k = (now - V[i]) / 240; if (k >= 1) delete V[i]; else { live = true; fog = 1 - clamp(k); } }
        if (fog < 1) { g.drawImage(P.floor, x, y, s, s); if (v < 0) { const fit = drag && fits(i, drag.v); thing(P["i" + -v], cx(i), cy(i), fit ? same : 1, fit ? same : 1, 0.8); if (fit) live = true; g.drawImage(P.ice_clear, x, y, s, s); } else if (b) g.drawImage(P.ice_clear, x, y, s, s); }
        if (fog > 0) { g.globalAlpha = fog; g.drawImage(P.ice, x, y, s, s); g.globalAlpha = 1; }
      }
      // 겹침 표시 · 들고 있는 보물이 놓일 칸
      if (drag && drag.to >= 0) { const i = drag.to; if (fits(i, drag.v)) { live = true; const k = out((now - drag.tt) / 120), r = s * (0.62 - 0.14 * k + 0.015 * Math.sin(now / 90)); g.lineWidth = 5; g.strokeStyle = "rgba(255,215,94,.28)"; g.beginPath(); g.arc(cx(i), cy(i), r, 0, 7); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = "#ffe07a"; g.stroke(); } else { g.lineWidth = 2; g.strokeStyle = "rgba(190,225,255,.75)"; g.strokeRect(X0 + (i % N) * s + 2, Y0 + ((i / N) | 0) * s + 2, s - 4, s - 4); } }
      // 상자
      for (let i = 0; i < N * N; i++) {
        const v = C[i], q = A[i]; if (q && q.k === "box") {
          const t = now - q.t; live = true;
          if (t < 170) { const k = t / 170; chest(i, k > 0.7 ? -(k - 0.7) * 0.7 : 0, false); const e = k * k, x = q.x + (cx(i) - q.x) * e, y = q.y + (cy(i) - s * 0.1 - q.y) * e - Math.sin(Math.PI * k) * 8; thing(P["i" + q.v], x, y, 1.18 - 0.95 * e, 1.18 - 0.95 * e); }
          else { if (!q.hit) { q.hit = true; q.o = now + 90; } const u = (now - q.t - 170) / 520, op = now >= q.o; if (op && !q.done) { q.done = true; const x = cx(i), y = cy(i); rays(x, y, s * 1.5, 1300); glow(x, y, s * 1.4, "255,214,96", 480); ring(x, y, 500, "255,215,94", 0.4, 1.6, 6); ring(x, y, 460, "255,243,196", 0.3, 1.25, 4, 80); spray(x, y, 10, "star", s * 1.25); prize(i, q.gain); } if (u < 1) chest(i, HOP(u), op, Math.sin(Math.PI * clamp((u - 0.18) / 0.5)) * s * 0.34); else if (C[i] === 200) { delete A[i]; chest(i, 0, true); } else { const f = (now - q.t - 1100) / 300; if (f >= 1) delete A[i]; else { g.globalAlpha = 1 - clamp(f); chest(i, 0, true); g.globalAlpha = 1; } } }
          continue;
        }
        if (v === 200) chest(i, 0, true);
        else if (v > 100 && v < 200) {
          const vis = seen(i), want = v - 100, fit = drag && drag.v === want && vis, on = fit && drag.to === i; if (fit) live = true;
          const tilt = on ? Math.sin(now / 45) * 0.09 : hint && hint.b === i ? Math.sin((now - hint.t) / 70) * 0.05 * Math.sin(Math.PI * clamp((now - hint.t) / 700)) : 0;
          chest(i, on ? Math.sin(now / 60) * 0.07 : fit ? (same - 1) : 0, false, 0, tilt);
          if (vis && V[i] === undefined) { const x = cx(i) + s * 0.3, y = cy(i) - s * 0.32, r = s * 0.29 * (fit ? same : 1); g.fillStyle = "#f7f2ff"; g.strokeStyle = "#8b5cf6"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); pic(P["i" + want], x, y, r * 1.62); }
        }
      }
      for (const f of F) if (f.k === "rays") fx(f);
      // 덤: 은은하게 빛나며 살짝 통통
      let calm = false; const toss = [];
      for (let i = 0; i < N * N; i++) if (C[i] > 300) {
        const q = A[i], x = cx(i), y = cy(i); if (!q) { calm = true; const u = (now / 1100 + i * 0.37) % 1, j = u < 0.45 ? Math.sin(u / 0.45 * Math.PI) : 0, z = u >= 0.45 && u < 0.6 ? Math.sin((u - 0.45) / 0.15 * Math.PI) * 0.07 : 0; gift(C[i], x, y - j * 3.5, 1 + z, 1 - z); continue; }
        live = true; const t = now - q.t; if (q.k === "land") { if (t >= q.d) delete A[i]; const k = LAND(t / q.d); gift(C[i], x, y, 1 - k * 0.8, 1 + k); } else if (t >= q.d) { A[i] = { k: "land", t: now, d: 240 }; ring(x, y, 320, "255,236,170", 0.25, 0.7, 3); gift(C[i], x, y, 1.24, 0.7); } else if (t > 0) toss.push([C[i], q, t / q.d, x, y]);
      }
      // 보물
      const flying = [];
      for (let i = 0; i < N * N; i++) {
        const v = C[i]; if (!(v >= 1 && v <= TOP) || drag && drag.from === i) continue; const q = A[i], im = P["i" + v];
        if (!q) { let x = cx(i), y = cy(i), z = 1; if (drag && fits(i, drag.v)) { z = same; live = true; } if (hint && (hint.a === i || hint.b === i)) { const u = (now - hint.t) / 700; if (u >= 1) hint = null; else { live = true; const j = hint.a === i ? hint.b : hint.a, d = Math.hypot(cx(j) - x, cy(j) - y) || 1, m = Math.abs(Math.sin(u * Math.PI * 2)) * 4 * (1 - u * 0.4); x += (cx(j) - x) / d * m; y += (cy(j) - y) / d * m; } } thing(im, x, y, z, z); continue; }
        live = true; const t = now - q.t;
        if (q.k === "fly") { if (t >= q.d) { A[i] = { k: "land", t: now, d: 240 }; ring(cx(i), cy(i), 300, "190,235,255", 0.25, 0.62, 3); squash(im, cx(i), cy(i), -0.3); } else if (t > 0) flying.push([i, q, t / q.d, im]); }
        else if (q.k === "slide") { const k = out(t / q.d); if (t >= q.d) { if (q.land) A[i] = { k: "land", t: now, d: 200, m: 0.55 }; else delete A[i]; } const z = 1.18 - 0.18 * k; thing(im, q.x + (cx(i) - q.x) * k, q.y + (cy(i) - q.y) * k, z, z); }
        else if (q.k === "land") { if (t >= q.d) delete A[i]; squash(im, cx(i), cy(i), LAND(t / q.d) * (q.m || 1)); }
        else { const z = (q.k === "big" ? BIG : POP)(t / q.d); if (t >= q.d) delete A[i]; thing(im, cx(i), cy(i), z, z); if (t < 200) { g.globalCompositeOperation = "lighter"; thing(im, cx(i), cy(i), z, z, 0.75 * (1 - t / 200)); g.globalCompositeOperation = "source-over"; } }
      }
      for (const [i, q, k, im] of flying) { const x = q.x + (cx(i) - q.x) * k, up1 = Math.max(s * 1.6, (q.y - cy(i)) * 0.22), y = q.y + (cy(i) - q.y) * k - Math.sin(Math.PI * k) * up1, z = 0.5 + 0.62 * Math.sin(Math.PI * Math.min(1, k * 0.72)); thing(im, x, y, z, z); }
      for (const f of F) if (f.k !== "rays") fx(f);
      for (const [v, q, k, x, y] of toss) { const z = 0.4 + 0.75 * Math.sin(Math.PI * Math.min(1, k * 0.7)); gift(v, q.x + (x - q.x) * k, q.y + (y - q.y) * k - Math.sin(Math.PI * k) * s * 1.35, z, z); }
      // 들고 있는 보물
      if (drag) { live = true; const k = out((now - drag.t0) / 100), m = 1 - Math.pow(0.0001, dt / 90); drag.px += (drag.x - drag.px) * m; drag.py += (drag.y - drag.py) * m; const z = 1 + 0.18 * k; g.fillStyle = "rgba(2,8,28,.45)"; g.beginPath(); g.ellipse(drag.px, drag.py + s * 0.34, s * 0.3, s * 0.1, 0, 0, 7); g.fill(); thing(P["i" + drag.v], drag.px, drag.py - 14 * k, z, z); }
      return live || F.length > 0 ? 2 : calm ? 1 : 0;
    }
    const glows = {}; function soft(c) { if (glows[c]) return glows[c]; const e = document.createElement("canvas"), q = e.getContext("2d"), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); e.width = e.height = 64; r.addColorStop(0, "rgba(255,255,255,.95)"); r.addColorStop(0.3, `rgba(${c},.75)`); r.addColorStop(1, `rgba(${c},0)`); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return (glows[c] = e); }
    function fx(f) {
      const t = (now - f.t) / f.d; if (t < 0 || t >= 1) return; const e = out(t);
      if (f.k === "ring") { const r = s * (f.r0 + (f.r1 - f.r0) * e), a = 1 - t * t, w = Math.max(1, f.w * (1 - t * 0.85)); g.beginPath(); g.arc(f.x, f.y, r, 0, 7); g.lineWidth = w + 5; g.strokeStyle = `rgba(${f.c},${0.28 * a})`; g.stroke(); g.lineWidth = w; g.strokeStyle = `rgba(${f.c},${a})`; g.stroke(); }
      else if (f.k === "take") { const u = now - f.t, k = clamp((u - 300) / 420), e2 = k * k, z = u < 300 ? 0.75 + 0.25 * POP(u / 300) + 0.28 * Math.sin(Math.PI * clamp(u / 170)) : 1 - 0.45 * k; if (k < 1) gift(f.v, f.x - Math.sin(k * Math.PI) * s * 0.4, f.y + (-s * 0.4 - f.y) * e2, z, z, 1 - e2 * 0.5);
        const p = out(u / 260), y = f.y - s * (0.3 + 0.45 * p); g.globalAlpha = Math.min(clamp(u / 90), clamp((f.d - u) / 220)); g.font = `900 ${Math.round(15 * (u < 160 ? 0.6 + 0.65 * u / 160 : 1.25 - 0.25 * clamp((u - 160) / 120)))}px Rajdhani, 'Noto Sans KR', system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 4; g.strokeStyle = "#04102e"; const tx = `+${icon(f.v).n}`, xx = Math.max(16, Math.min(W - 16, f.x)); g.strokeText(tx, xx, y); g.fillStyle = "#c8ffdf"; g.fillText(tx, xx, y); g.globalAlpha = 1; }
      else if (f.k === "glow") { g.globalCompositeOperation = "lighter"; g.globalAlpha = (1 - t) * 0.85; const r = f.r * (0.6 + 0.5 * e); g.imageSmoothingEnabled = true; g.drawImage(soft(f.c), f.x - r, f.y - r, r * 2, r * 2); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
      else if (f.k === "rays") { const r = f.r * (0.55 + 0.45 * out(t * 4)), a = Math.min(1, t * 10) * (t < 0.45 ? 1 : 1 - (t - 0.45) / 0.55) * 0.55, q = g.createRadialGradient(f.x, f.y, s * 0.2, f.x, f.y, r); q.addColorStop(0, `rgba(255,226,130,${a})`); q.addColorStop(1, "rgba(255,207,92,0)"); g.fillStyle = q; g.beginPath(); for (let i = 0; i < 8; i++) { const b = i * Math.PI / 4 + 0.2 + t * 0.9; g.moveTo(f.x, f.y); g.lineTo(f.x + Math.cos(b - 0.15) * r, f.y + Math.sin(b - 0.15) * r); g.lineTo(f.x + Math.cos(b + 0.15) * r, f.y + Math.sin(b + 0.15) * r); g.closePath(); } g.fill(); }
      else { const ice = f.kind === "ice", x = f.x + f.dx * e, y = f.y + f.dy * e + (ice ? t * t * s * 1.5 : 0), z = f.z * (ice ? 1 - t * 0.4 : t < 0.15 ? 0.6 + t * 4 : 1.2 - t * 1.1); if (z <= 0) return; g.save(); g.globalAlpha = ice ? 1 - t * t : 1; g.translate(x, y); g.rotate(f.w * t + (ice ? 0 : 0.4)); g.fillStyle = f.c; g.beginPath(); if (ice) { g.moveTo(-z, z * 0.6); g.lineTo(0, -z); g.lineTo(z * 0.8, z * 0.7); } else for (let i = 0; i < 8; i++) { const r = i % 2 ? z * 0.32 : z, b = i * Math.PI / 4; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fill(); g.restore(); }
    }
    let dt = 16, calmT = 0;
    const tickNow = () => { const n = performance.now(); if (!raf) { now = n; last = n; } return n; }; // 멈춰 있던 뒤의 시작 시각을 맞춘다
    function frame() { raf = 0; if (dead || held) return; const n = performance.now(); dt = Math.min(50, n - last); last = n; now = n; for (let i = F.length - 1; i >= 0; i--) if (now >= F[i].t + F[i].d) F.splice(i, 1); const m = draw(); if (!m || document.hidden) return; if (m === 2) raf = requestAnimationFrame(frame); else { clearTimeout(calmT); calmT = setTimeout(wake, 33); } } // 덤만 통통거릴 때는 초당 30번쯤
    function wake() { if (!raf && !dead && !held && P) { last = performance.now() - 16; raf = requestAnimationFrame(frame); } }
    function sync() { if (dead) return; S = o.view(); C = [...S.cells]; made = Math.max(made, S.made | 0); if (drag && C[drag.from] !== drag.v) drag = null; for (const k in A) if (A[k].k !== "box" && !(C[k] >= 1 && C[k] <= TOP) && !(C[k] > 300)) delete A[k]; hud(); draw(); wake(); }
    pad.addEventListener("pointerdown", (e) => { tickNow(); down(e); }); pad.addEventListener("pointermove", move); pad.addEventListener("pointerup", (e) => { tickNow(); up(e); }); pad.addEventListener("pointercancel", (e) => up(e, true)); btn.addEventListener("click", () => { tickNow(); take(); });
    const seeing = () => { if (!document.hidden) wake(); }; document.addEventListener("visibilitychange", seeing);
    const ro = new ResizeObserver(size); ro.observe(host); hud();
    const h = el.__ice = {
      close() { if (dead) return; dead = true; cancelAnimationFrame(raf); clearTimeout(hintT); clearTimeout(calmT); ro.disconnect(); document.removeEventListener("visibilitychange", seeing); host.remove(); if (el.__ice === h) el.__ice = null; },
      pause() { if (held) return; held = true; drag = null; cancelAnimationFrame(raf); raf = 0; clearTimeout(hintT); clearTimeout(calmT); },
      resume() { if (!held) return; held = false; sync(); touch(); },
      sync
    };
    load().then((p) => { if (dead) return; P = p; size(); touch(); }, (e) => console.warn("[얼음성]", e));
    return h;
  }
  window.RotIce = { open, items, dexBg: url("bg") };
})();
