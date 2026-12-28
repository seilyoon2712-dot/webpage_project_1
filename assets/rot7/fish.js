// 무작정 강화하기 — 7일 이벤트 3번 「구름바다 낚시」 화면과 이펙트(콘텐츠 05 §2 · 지시서 75 §3-1)
//  규칙 · 저장 · 지급 · 문구는 모른다. 바깥이 상태를 주고, 당긴 결과를 알려 받아 새 상태를 돌려준다. 바늘 · 표시 구간의 움직임과 판정만 여기(KIND)에 있다
//
//  const h = RotFish.open(칸, {
//    t: (키, 값들) => 글자,     // 게임 번역표. 이 파일에는 문구가 없다: rot7.fish.pull(버튼) · r1 · r2 · r3(퍼펙트 · 굿 · 미스) · s1~s10(낚시터) · d1~d10(물고기) · pick_big · pick_small · school · big
//    view: () => ({
//      opened, boxes,             // 연 상자 수(0~10) · 모두 10. 낚시터 = opened + 1번째. opened가 boxes면 다 끝남
//      kg, goal,                  // 이번 상자까지 모은 무게 · 목표 무게
//      fish,                      // 다음에 올 물고기 = 도감 번호 1~10
//      big: 참,                   // 상자 앞 대형 물고기(1.6배로 그린다)
//      choose: 참,                // 그림자 둘 가운데 아직 고르지 않음. 닫았다 와도 그대로 다시 묻는다
//      pick: "big" | "small",     // 고른 것(고른 번에만). big = 시간 × 0.7 · 1.6배 / small = 판정 없음(어디서 눌러도 good으로 알린다)
//      bonus,                     // 무게 보너스가 남은 횟수(0이면 표시 없음)
//      keys }),
//    onPull: (판정) => null 또는 { kg, gain, box, gifts, dex, school },   // 판정 = "perfect" | "good" | "miss". 돌려줄 때 view()는 이미 다음 상태
//        kg = 얻은 무게 · box: 참 = 상자가 열림 · gain = 상자에서 나온 것 [{ icon: html, amount }] · gifts = 덤 [{ icon, amount }](바로 날아가며 받아진다) · dex = 처음 얻은 도감 번호 [n] · school: 참 = 무게 보너스 시작
//    onPick: (길) => 참,        // "big" 또는 "small"을 고름
//    onNoKey: () => {},         // 열쇠가 없을 때 당김
//    dexAt: () => 요소          // 도감 탭(없으면 [data-poptab="dex"]를 찾는다)
//  }) → { close(), pause(), resume(), sync() }   sync = 바깥에서 상태가 바뀌었을 때(열쇠를 삼 · 다른 기기)
//
//  RotFish.items() → 도감에 쓸 10종 [{ img, ped, g }](g = CR_GRADES 번호) · RotFish.dexBg = 도감 배경
//  RotFish.motion(번호, 처음 각도, 시간 배율) → { at(초) = 바늘 각도, zones(초) = [{ c, p, g }](가운데 · 퍼펙트 반폭 · 굿 반폭, 도), lim } — 검사용
//  판정은 화면이 아니라 누른 시각(event.timeStamp)으로 한다
//  그림: assets/rot7/fish/ 의 f01~f10(물고기 · 오른쪽을 봄 · 배경 없음) · bg1~3(아침 · 노을 · 별밤, 400×600) · s01~s10(낚시터 소품, 배경 위쪽 400×200에 얹음) · cloud · bob · box · box_open. 파일만 바꾸면 된다
(() => {
  "use strict";
  if (window.RotFish) return;
  const SRC = document.currentScript ? document.currentScript.src : "", BASE = SRC.replace(/[^/]*$/, "") + "fish/", UI = SRC.replace(/[^/]*$/, "") + "../rot/ui/", VER = (SRC.split("?")[1] || "");
  const url = (f) => BASE + f + ".png" + (VER ? "?" + VER : ""), n2 = (n) => String(n).padStart(2, "0"), tier = (n) => (n < 5 ? 0 : n < 8 ? 1 : n < 10 ? 2 : 3);
  const HUE = ["190,235,255", "80,160,255", "190,110,255", "255,212,92"], GOLD = HUE[3], WHITE = "255,255,255", PED = ["normal", "rare", "unique", "legend"];
  const items = () => Array.from({ length: 10 }, (_, i) => ({ img: url("f" + n2(i + 1)), ped: PED[tier(i + 1)], g: [0, 2, 3, 5][tier(i + 1)] }));
  const FONT = "'Noto Sans KR','Rajdhani',system-ui,sans-serif";

  // ── 물고기마다 다른 바늘(콘텐츠 05 §2-3). T = 바늘이 퍼펙트 · 굿 구간을 지나는 시간(초). 구간의 너비는 바늘 빠르기에서 거꾸로 구해 늘 이 시간이 된다
  const TIME = [[0.14, 0.4], [0.1, 0.3], [0.08, 0.24], [0.07, 0.18]], rnd = Math.random, mod = (a, n) => ((a % n) + n) % n, off = (a, b) => Math.abs(mod(a - b + 180, 360) - 180);
  const solve = (time, T) => { let a = 0, b = 85; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (time(m) < T) a = m; else b = m; } return a; };
  function motion(n, A, k = 1) { // A = 바늘의 처음 각도. 첫 구간은 0.7초보다 늦게 만난다
    const [TP, TG] = TIME[tier(n)].map((x) => x * k), flat = (v, c, mv = 0) => ({ c, mv, p: (v - mv) * TP / 2, g: (v - mv) * TG / 2 }), move = (Z) => (t) => Z.map((z) => ({ c: z.c + z.mv * t, p: z.p, g: z.g })), turn = (v) => (t) => A + v * t, ahead = (v) => A + Math.min(v * (0.8 + rnd() * 0.7), 300);
    if (n === 1 || n === 2) { const v = n === 1 ? 130 : 265; return { at: turn(v), zones: move([flat(v, ahead(v))]) }; }
    if (n === 3) { // 느림 ↔ 빠름: 각도에 따라 빠르기가 달라져 같은 자리는 늘 같은 빠르기로 지난다
      const ps = rnd() * 6.283, V = (x) => 165 + 95 * Math.cos(x * Math.PI / 90 + ps), C = [0]; for (let i = 0; i < 360; i++) C.push(C[i] + 0.5 / V(i * 0.5 + 0.25)); const R = C[360], sum = (x) => { const q = Math.floor(x / 180), y = (x - q * 180) * 2, i = Math.min(359, Math.floor(y)); return q * R + C[i] + (C[i + 1] - C[i]) * (y - i); };
      const at = (t) => { const q = Math.floor(t / R), y = t - q * R; let a = 0, b = 360; while (b - a > 1) { const m = (a + b) >> 1; if (C[m] <= y) a = m; else b = m; } return A + q * 180 + (a + (y - C[a]) / (C[a + 1] - C[a])) / 2; }, c = at(0.85 + rnd() * 0.7) - A, w = (T) => solve((g) => sum(c + g) - sum(c - g), T);
      return { at, zones: move([{ c: A + c, mv: 0, p: w(TP), g: w(TG) }]) };
    }
    if (n === 4) { const L = 250, v = 185, z = flat(v, A + 145 + rnd() * 55); return { at: (t) => { const x = mod(v * t, 2 * L); return A + (x < L ? x : 2 * L - x); }, zones: move([z]), lim: [A, A + L] }; }
    if (n === 5) { const v = 175, z = flat(v, A + 145 + rnd() * 40); return { at: turn(v), zones: move([z, { ...z, c: z.c + 105 + rnd() * 35 }]) }; }
    if (n === 6) { // 왕복, 방향이 바뀐 뒤 가속: 구간은 가운데라 양쪽에서 같은 빠르기로 만난다
      const L = 270, v0 = 45, a = 250, time = (x) => (Math.sqrt(v0 * v0 + 2 * a * x) - v0) / a, E = time(L), w = (T) => solve((g) => time(L / 2 + g) - time(L / 2 - g), T); return { at: (t) => { const q = Math.floor(t / E), y = t - q * E, x = v0 * y + a * y * y / 2; return A + (q % 2 ? L - x : x); }, zones: move([{ c: A + L / 2, mv: 0, p: w(TP), g: w(TG) }]), lim: [A, A + L] };
    }
    if (n === 7) { const v = 185, mv = rnd() < 0.5 ? 45 : -45; return { at: turn(v), zones: move([flat(v, ahead(v - mv), mv)]) }; }
    if (n === 8) { const v = 185, R = [150 + rnd() * 130], z = flat(v, 0), r = (q) => { while (R.length <= q) { let x; do x = 60 + rnd() * 240; while (Math.abs(x - R[R.length - 1]) < 60); R.push(x); } return R[q]; }; return { at: turn(v), zones: (t) => { const q = Math.floor(v * t / 360); return [{ c: A + r(q), p: z.p, g: z.g, from: q ? A + r(q - 1) : undefined, age: t - q * 360 / v }]; } }; }
    if (n === 9) { const v = 180, m = 42; return { at: turn(v), zones: move([flat(v, A + 150 + rnd() * 60, m), flat(v, A + 290 + rnd() * 40, -m)]) }; }
    const v = 115, m = -75; return { at: turn(v), zones: move([flat(v, A + (v - m) * (0.95 + rnd() * 0.7), m)]) }; // 구름고래: 바늘과 구간이 마주 보고 돎
  }

  const CSS = `:host{display:block}
.r{position:absolute;inset:0;overflow:hidden;border-radius:6px;background:#2c3b86;font-family:${FONT};color:#fff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
.r *{box-sizing:border-box}
.bg{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;object-position:50% 18%;image-rendering:pixelated}
.fx{position:absolute;inset:0;z-index:3;width:100%;height:100%;pointer-events:none}
.pad{position:absolute;z-index:2;inset:0 0 66px;touch-action:none;cursor:pointer}
.bar{position:absolute;z-index:2;left:0;right:0;bottom:0;height:66px;display:flex;align-items:center;gap:8px;padding:0 8px 0 6px;background:rgba(10,12,40,.82)}
.box{flex:none;width:44px;height:44px;object-fit:contain}
.m{flex:1;min-width:0}.m p{display:flex;justify-content:space-between;gap:6px;margin:0 0 3px;font-size:13px;font-weight:800;line-height:18px;white-space:nowrap}.m p span:first-child{overflow:hidden;text-overflow:ellipsis}
.g{position:relative;height:22px;border:2px solid #7c93d8;border-radius:4px;background:#050916;overflow:hidden}
.g i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#8fe4ff,#3f9fe8);transition:width .3s ease-out}
.g b{position:absolute;inset:0;font-size:13px;line-height:18px;text-align:center;white-space:nowrap;text-shadow:0 1px 0 #04060f,1px 0 0 #04060f,-1px 0 0 #04060f,0 -1px 0 #04060f}
.b{flex:none;width:36%;max-width:170px;height:52px;display:flex;align-items:center;justify-content:center;gap:5px;margin:0;padding:0 8px;border:0 solid transparent;border-image:url(${UI}btn_go.png) 8 fill/16px round stretch;background:none;font:inherit;font-size:18px;font-weight:900;color:#fff;text-shadow:0 2px 0 rgba(4,6,15,.6);white-space:nowrap;cursor:pointer;touch-action:none}
.b.dn{border-image-source:url(${UI}btn_go_on.png);transform:translateY(2px)}.b:disabled{border-image-source:url(${UI}btn_off.png);color:#cbd5e1;cursor:default}.b:focus-visible{outline:2px solid #ffe08a;outline-offset:-4px}.b img{width:22px;height:22px;object-fit:contain}.b u{text-decoration:none;font-size:15px}
.gain{position:absolute;z-index:6;display:flex;gap:7px;padding:3px 8px;border:2px solid #ffcf5c;border-radius:5px;background:rgba(6,12,36,.92);font-size:16px;font-weight:900;line-height:24px;white-space:nowrap;pointer-events:none}
.gain span{display:flex;align-items:center;gap:3px}.gain svg,.gain img{width:24px;height:24px}
.say{position:absolute;z-index:5;max-width:92%;padding:6px 14px;border:2px solid #7c93d8;border-radius:5px;background:rgba(10,12,38,.94);font-size:15px;font-weight:800;line-height:20px;text-align:center;white-space:nowrap;pointer-events:none}
.tag{position:absolute;z-index:4;top:8px;left:8px;padding:2px 9px;border:2px solid #ffcf5c;border-radius:5px;background:rgba(10,12,38,.88);font-size:14px;font-weight:900;line-height:20px;color:#ffe08a;pointer-events:none}.tag[hidden]{display:none}
.ch{position:absolute;z-index:4;inset:0 0 66px;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 10px;background:rgba(8,8,34,.66)}
.ch button{flex:1 1 0;min-width:0;max-width:190px;display:flex;flex-direction:column;align-items:center;gap:6px;margin:0;padding:10px 8px 12px;border:2px solid #7c93d8;border-radius:6px;background:rgba(18,24,72,.94);font:inherit;color:#fff;text-align:center;word-break:keep-all;overflow-wrap:anywhere;cursor:pointer;touch-action:manipulation}
.ch button:hover{border-color:#c4b5fd}.ch button:active{transform:scale(.97)}.ch button:focus-visible{outline:2px solid #ffe08a;outline-offset:2px}
.ch canvas{width:100%;max-width:150px;height:auto;image-rendering:pixelated}.ch b{font-size:17px;line-height:22px;color:#ffe08a}.ch span{font-size:14px;line-height:19px;min-height:38px}
.r.row .bar{left:auto;top:0;height:auto;width:var(--side);flex-direction:column;justify-content:flex-end;align-items:stretch;padding:0 12px 12px}.r.row .m{flex:none}.r.row .b{width:100%;max-width:none}.r.row .box{align-self:center;width:58px;height:58px}.r.row .pad,.r.row .ch{bottom:0;right:var(--side)}.r.row .bg{width:calc(100% - var(--side))}.r.row .ch canvas{max-width:110px}`;

  const names = ["cloud", "bob", "bg1", "bg2", "bg3", ...Array.from({ length: 10 }, (_, i) => "f" + n2(i + 1)), ...Array.from({ length: 10 }, (_, i) => "s" + n2(i + 1))];
  const paint = (im, c) => { const e = document.createElement("canvas"), q = e.getContext("2d"); e.width = im.width; e.height = im.height; q.drawImage(im, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = c; q.fillRect(0, 0, e.width, e.height); return e; };
  let pics = null;
  const load = () => pics || (pics = Promise.all(names.map((n) => new Promise((yes, no) => { const im = new Image(); im.onload = () => yes([n, im]); im.onerror = () => no(new Error("그림 " + n)); im.src = url(n); }))).then((a) => { const P = Object.fromEntries(a); for (let n = 5; n <= 10; n++) P["e" + n] = paint(P["f" + n2(n)], ["", "#7cc0ff", "#d79bff", "#ffd75e"][tier(n)]); for (let n = 1; n <= 10; n++) P["d" + n] = paint(P["f" + n2(n)], ["#0d1a4a", "#0c2f86", "#3c1378", "#5a3a08"][tier(n)]); return P; }).catch((e) => { pics = null; throw e; }));

  const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), out = (x) => 1 - Math.pow(1 - clamp(x), 3), ease = (x) => 0.5 - Math.cos(Math.PI * clamp(x)) / 2;
  const curve = (K) => (x) => { if (x <= 0) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const a = K[i - 1], b = K[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (0.5 - Math.cos(Math.PI * t) / 2); } return K[K.length - 1][1]; };
  const SWING = { perfect: curve([[0, 1], [0.22, 1.42], [0.44, 0.86], [0.64, 1.12], [0.82, 0.96], [1, 1]]), good: curve([[0, 1], [0.22, 1.16], [0.44, 0.94], [0.66, 1.03], [1, 1]]), miss: () => 1 }, BIG = curve([[0, 1], [0.24, 1.42], [0.46, 0.88], [0.66, 1.1], [0.83, 0.97], [1, 1]]), POP = curve([[0, 0.45], [0.2, 1.28], [0.42, 0.88], [0.62, 1.09], [0.8, 0.97], [1, 1]]);

  function open(el, o) {
    if (el.__fish) el.__fish.close();
    const host = document.createElement("div"); host.style.cssText = "position:absolute;inset:0"; el.appendChild(host);
    const root = host.attachShadow({ mode: "open" }), T = (k, q) => { const w = o.t ? o.t("rot7.fish." + k, q) : ""; return !w || w === "rot7.fish." + k ? "" : w; };
    root.innerHTML = `<style>${CSS}</style><div class="r"><canvas class="bg" width="400" height="600"></canvas><div class="pad"></div><div class="tag" hidden></div><div class="bar"><img class="box" src="${url("box")}" alt=""><div class="m"><p><span></span><span></span></p><div class="g" role="img"><i></i><b></b></div></div><button type="button" class="b"><span></span><img src="${UI}ic_tab_pack.png" alt=""><u>1</u></button></div><canvas class="fx"></canvas></div>`;
    const $ = (q) => root.querySelector(q), box = $(".r"), pad = $(".pad"), btn = $(".b"), chest = $(".box"), tag = $(".tag"), cv = $(".fx"), g = cv.getContext("2d"); let bg = $(".bg");
    let P = null, W = 0, H = 0, SW = 0, SH = 0, X = 0, Y = 0, R = 0, D = 1, row = false, dead = false, held = false, raf = 0, now = performance.now();
    let S = o.view(), ph = "", t0 = 0, th = -90, M = null, hit = null, omen = 0, F = [], G = null, sig = "", bgOf = 0, askEl = null, sayEl = null; const timers = new Set(); // ph: "" 쉼 · lead 다가옴 · aim 당길 수 있음 · hit 연출 · ask 고르는 중. G = 막대에 보이는 값
    const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) { now = performance.now(); f(); } }, ms); timers.add(t); }, stopT = () => { timers.forEach(clearTimeout); timers.clear(); };
    const big = () => S.big || S.pick === "big", small = () => S.pick === "small" && !S.big, done = () => S.opened >= S.boxes, spot = (n = S.opened) => Math.min(10, n + 1), signOf = (v) => [v.opened, v.kg, v.fish, v.choose, v.pick, v.big, v.bonus].join();

    function size() {
      W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; D = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); row = W > H * 1.25; box.classList.toggle("row", row); const side = row ? Math.max(170, Math.round(W * 0.3)) : 0; box.style.setProperty("--side", side + "px");
      SW = W - side; SH = row ? H : H - 66; X = SW / 2; Y = SH * 0.61; R = Math.min(SW * 0.31, SH * 0.31, 128); wake();
    }
    function sea(n) { const q = bg.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(P["bg" + (n < 4 ? 1 : n < 8 ? 2 : 3)], 0, 0); q.drawImage(P["s" + n2(n)], 0, 0); bgOf = n; }
    function gauge() { $(".g i").style.width = Math.min(100, G.kg / G.goal * 100) + "%"; const w = `${Math.min(G.kg, G.goal)} / ${G.goal}kg`; $(".g b").textContent = w; $(".g").setAttribute("aria-label", w); }
    function hud() { G = { kg: S.kg, goal: S.goal }; gauge(); const p = root.querySelectorAll(".m p span"); p[0].textContent = T("s" + spot()); p[1].textContent = `${S.opened} / ${S.boxes}`; btn.querySelector("span").textContent = T("pull"); btn.disabled = done() || !!S.choose; tag.hidden = !(S.bonus > 0) || done(); tag.textContent = `+2kg ×${S.bonus}`; if (done()) chest.src = url("box_open"); }

    // ── 차례
    function ready() {
      if (dead || held || !P) return; const v0 = o.view(); if (!v0) return; S = v0; sig = signOf(S); hit = null; M = null; omen = 0; hud(); if (askEl) { askEl.remove(); askEl = null; }
      if (bgOf !== spot()) sea(spot()); if (done()) { ph = ""; draw(); return; } if (S.choose) { ph = "ask"; ask(); wake(); return; }
      const v = tier(S.fish); ph = "lead"; t0 = now; M = motion(S.fish, th, big() && !S.big ? 0.7 : 1); if (small()) M.zones = () => [{ c: 0, p: 0, g: 180 }]; let w = v === 3 ? 1500 : v === 2 ? 420 : 240;
      if (v === 3) omen = now; if (S.big) { say(T("big"), 1300); ring(X, Y, 620, HUE[0], R * 0.2, R * 0.95, 5, 160); ring(X, Y, 620, HUE[0], R * 0.2, R * 0.95, 4, 380); w = Math.max(w, 700); } else ring(X, Y, 420, HUE[0], 4, 34, 3, 130);
      t0 = now + w; later(() => { ph = "aim"; }, w); wake(); // t0 = 바늘이 0초인 때
    }
    const sec = (t) => Math.max(0, (t - t0) / 1000);
    function pull(ts) {
      if (dead || held || ph !== "aim") return; const real = performance.now(), t = ts > 0 && ts <= real && real - ts < 1500 ? Math.max(ts, t0) : real; now = real; // 누른 시각
      if (!(o.view().keys > 0)) { if (o.onNoKey) o.onNoKey(); return; }
      const a = M.at(sec(t)), Z = M.zones(sec(t)), d = Z.map((z) => off(a, z.c)), kind = Z.some((z, i) => d[i] <= z.p) && !small() ? "perfect" : Z.some((z, i) => d[i] <= z.g) ? "good" : "miss", r = o.onPull(kind); if (!r) { ready(); return; }
      ph = "hit"; hit = { a, Z, kind, t: now, best: d.indexOf(Math.min(...d)) }; th = mod(a, 360); let w = land(kind, r); sig = "";
      if (r.school) { later(school, w - 60); w += 1250; } if (r.box) later(() => finish(r.gain || []), w); else later(ready, w); wake();
    }
    // ── 잡힘. 다음으로 넘어갈 때까지의 시간을 돌려준다
    function land(kind, r) {
      const n = S.fish, v = tier(n), u = Math.min(SW, 440) / 390, k = big() ? 1.6 : small() ? 0.8 : 1, best = kind === "perfect", gifts = r.gifts || [], full = r.box; let w, gx = X, gy = Y - R * 1.05, gt; const g0 = G.kg;
      if (v < 2) {
        const top = Math.max(58 * u * k, Y - R * (kind === "miss" ? 0.72 : 1.12)), y = v ? 1280 : best ? 1000 : 900; gy = top;
        if (best) { ring(X, Y, 460, GOLD, 14, R * 0.86, 8); ring(X, Y, 520, "255,243,196", 10, R * 1.12, 4, 90); glow(X, Y, R * 1.05, GOLD, 460); } else if (kind === "good") ring(X, Y, 420, WHITE, 12, R * 0.72, 5); else { put({ k: "wave", x: X, y: Y, d: 520, r: R * 0.42 }); put({ k: "wave", x: X, y: Y, d: 520, r: R * 0.3 }, 120); }
        if (v) { ring(X, Y, 620, HUE[1], 16, R * 1.35, 7, 150); glow(X, Y, R * 1.1, HUE[1], 560, 60); spray(X, Y, 4, "drop", R * 0.8, 0, "#6fb4ff"); spray(X, top, 8, "star", R * 0.95, 290); } else { spray(X, Y, kind === "miss" ? 3 : 5, "drop", R * (kind === "miss" ? 0.4 : 0.75), 0, "#e6f8ff"); if (best) spray(X, top, 6, "star", R * 0.8, 270); }
        const list = small() ? [[0, 0], [-0.62, 0.2], [0.62, 0.2]] : [[0, 0]]; list.forEach(([a, b], i) => put({ k: "fish", n, x: X, y: Y, tx: X + a * R, ty: top + b * R, z: u * k * (v ? 1.12 : 1) * (kind === "miss" ? 0.86 : 1) * (i ? 0.8 : 1), kind, d: y }, i * 50)); gt = 420; put({ k: "kg", kg: r.kg, kind, x: X, y: Y + R * 0.2, d: y - 60, to: full ? G.goal : g0 + r.kg }, 230); w = v ? 1120 : best ? 820 : 720;
      } else {
        const c = HUE[v], C = [X, SH * 0.44], p = v === 3 ? 900 : 760, L = v === 3 ? 2450 : 2000; gx = C[0]; gy = C[1]; F = F.filter((q) => q.k !== "bit"); omen = 0; put({ k: "show", n, v, x: C[0], y: C[1], p, d: L, z: big() && v < 3 ? 1.25 : 1 }); ring(X, Y, 460, best ? GOLD : c, 14, R * 0.86, best ? 8 : 5); spray(X, Y, 5, "drop", R * 0.75, 0, v === 3 ? "#ffe9a0" : "#d9b4ff");
        put({ k: "rays", x: C[0], y: C[1], r: Math.min(SW * 0.62, SH * 0.6), c, d: L - p - 100 }, p); glow(C[0], C[1], SW * 0.46, c, 560, p); const far = Math.min(SW * 0.46, SH * 0.5); ring(C[0], C[1], 620, c, 50, far, 8, p); ring(C[0], C[1], 620, v === 3 ? "255,243,196" : "235,210,255", 36, far * 0.78, 5, p + 110); spray(C[0], C[1], v === 3 ? 12 : 8, "star", far * 0.92, p);
        put({ k: "kg", kg: r.kg, kind, line: true, x: C[0], y: Math.min(SH - 20, C[1] + Math.min(SW * 0.34, SH * 0.3) + 46), d: L - p - 330, to: full ? G.goal : g0 + r.kg }, p + 330); gt = p + 420; w = L - 60;
      }
      gifts.forEach((q, i) => { const m = gifts.length, a = m > 1 ? -Math.PI * (0.12 + 0.76 * i / (m - 1)) : -Math.PI * 0.28; put({ k: "gift", v: q, x: gx, y: gy, hx: Math.max(28, Math.min(SW - 28, gx + Math.cos(a) * R * (v > 1 ? 1.45 : 1.05))), hy: Math.max(34, gy + Math.sin(a) * R * (v > 1 ? 1.05 : 0.5) + R * (v > 1 ? 0.1 : 0)), d: 1300 }, gt + i * 95); }); if (gifts.length) w = Math.max(w, gt + 900 + gifts.length * 95);
      (r.dex || []).forEach((q, i) => later(() => toDex(q, gx, gy), w - 260 + i * 120)); return w;
    }
    function arrive(f) { if (dead || !G) return; G.kg = f.to; gauge(); $(".m").animate([{ transform: "none" }, { transform: "scale(1.04,1.14)" }, { transform: "scale(.98,.95)" }, { transform: "none" }], 260); }
    function school() { say(T("school"), 1700); for (let i = 0; i < 9; i++) put({ k: "shoal", n: 1 + (i % 4), y: Y + ((i * 37) % 90 - 45) / 90 * R * 1.3, z: 0.3 + (i % 3) * 0.06, d: 1250 }, i * 60); }
    // ── 상자 → 다음 낚시터
    function finish(gain) {
      const b = chest.getBoundingClientRect(), h = host.getBoundingClientRect(), z = W / (h.width || W), x = (b.left + b.width / 2 - h.left) * z, y = (b.top + b.height / 2 - h.top) * z;
      chest.animate([{ transform: "none" }, { transform: "scale(1.16,.74)", offset: 0.18 }, { transform: "translateY(-16px) scale(.92,1.2)", offset: 0.42 }, { transform: "scale(1.12,.86)", offset: 0.7 }, { transform: "none" }], { duration: 520, easing: "ease-out" });
      later(() => { chest.src = url("box_open"); put({ k: "rays", x, y, r: 86, c: GOLD, d: 1200 }); glow(x, y, 70, GOLD, 480); ring(x, y, 500, GOLD, 18, 72, 6); ring(x, y, 460, "255,243,196", 14, 58, 4, 80); spray(x, y, 10, "star", 62); prize(x, y, gain); wake(); }, 150);
      later(() => { const n = o.view(); if (n.opened >= n.boxes) { ready(); return; } S = n; chest.src = url("box"); const old = bg, e = old.cloneNode(false); old.after(e); bg = e; sea(spot()); hit = null; M = null; hud(); const q = { duration: 760, easing: "cubic-bezier(.6,0,.25,1)", fill: "both" }; old.animate([{ transform: "none" }, { transform: "translateX(-100%)" }], q).onfinish = () => old.remove(); const a = e.animate([{ transform: "translateX(100%)" }, { transform: "none" }], q); a.onfinish = () => a.cancel(); say(T("s" + spot()), 1300); later(ready, 900); }, 1500);
    }
    function prize(x, y, list) {
      if (!list.length) return; const e = document.createElement("div"); e.className = "gain"; e.innerHTML = list.map((q) => `<span>${q.icon}<b>${q.amount}</b></span>`).join(""); box.append(e); const w = e.offsetWidth; e.style.left = Math.max(6, Math.min(W - w - 6, x - w / 2)) + "px"; e.style.top = y - 68 + "px";
      e.animate([{ transform: "translateY(40px) scale(.3)", opacity: 0 }, { transform: "translateY(-10px) scale(1.18)", opacity: 1, offset: 0.1 }, { transform: "scale(.96)", offset: 0.17 }, { transform: "none", offset: 0.23 }, { transform: "none", opacity: 1, offset: 0.86 }, { transform: "translateY(-16px)", opacity: 0 }], { duration: 1900, easing: "ease-out", fill: "both" }).onfinish = () => e.remove();
    }
    function say(text, ms) {
      if (!text) return; if (sayEl) sayEl.remove(); const e = sayEl = document.createElement("div"); e.className = "say"; e.textContent = text; e.style.left = X + "px"; e.style.top = Math.max(26, SH * 0.13) + "px"; box.append(e); const m = "translate(-50%,-50%) ";
      e.animate([{ transform: m + "scale(.45)", opacity: 0 }, { transform: m + "scale(1.16)", opacity: 1, offset: 0.09 }, { transform: m + "scale(.96)", offset: 0.16 }, { transform: m + "scale(1)", offset: 0.23 }, { transform: m + "scale(1)", opacity: 1, offset: 0.86 }, { transform: m + "scale(.96)", opacity: 0 }], { duration: ms, fill: "both" }).onfinish = () => { e.remove(); if (sayEl === e) sayEl = null; };
    }
    function toDex(n, x, y) { // 처음 얻은 물고기: 작은 그림이 도감 탭으로
      const to = o.dexAt ? o.dexAt() : document.querySelector('[data-poptab="dex"]'); if (!to) return; const b = to.getBoundingClientRect(), h = host.getBoundingClientRect(), z = (h.width || W) / W, x0 = h.left + x * z, y0 = h.top + y * z, e = document.createElement("img"); if (!b.width) return;
      e.src = url("f" + n2(n)); e.alt = ""; e.style.cssText = `position:fixed;z-index:9000;left:${x0 - 26}px;top:${y0 - 26}px;width:52px;height:52px;object-fit:contain;pointer-events:none;image-rendering:pixelated;filter:drop-shadow(0 0 6px rgba(${HUE[tier(n)]},.9))`; document.body.append(e); const dx = b.left + b.width / 2 - x0, dy = b.top + b.height / 2 - y0;
      e.animate([{ transform: "scale(.5)", opacity: 0 }, { transform: "translateY(-14px) scale(1.2)", opacity: 1, offset: 0.25 }, { transform: `translate(${dx * 0.35}px,${dy * 0.55 - 20}px) scale(1)`, offset: 0.6 }, { transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: 0.6 }], { duration: 640, easing: "ease-in-out", fill: "both" }).onfinish = () => { e.remove(); if (!dead) to.animate([{ transform: "scale(1)" }, { transform: "scale(1.12,.92)" }, { transform: "scale(.97,1.05)" }, { transform: "none" }], { duration: 300 }); };
    }
    // ── 그림자 둘 가운데 고르기
    function ask() {
      const e = askEl = document.createElement("div"); e.className = "ch"; e.innerHTML = ["big", "small"].map((k) => `<button type="button" data-k="${k}"><canvas width="150" height="112"></canvas><b></b><span></span></button>`).join(""); const B = [...e.querySelectorAll("button")];
      B.forEach((b, i) => {
        const w = T("pick_" + b.dataset.k), m = /^(.+?)\s*[:：]\s*(.+)$/.exec(w) || [0, w, ""], q = b.querySelector("canvas").getContext("2d"), im = P["d" + S.fish], z = Math.min(1, 100 / im.width, 76 / im.height), v = tier(S.fish); b.querySelector("b").textContent = m[1]; b.querySelector("span").textContent = m[2]; q.imageSmoothingEnabled = false; q.fillStyle = "#4f9fdc"; q.fillRect(0, 0, 150, 112); q.fillStyle = "#6fbfe9"; q.fillRect(0, 0, 150, 34); if (v) { q.globalAlpha = 0.5; q.drawImage(soft(HUE[v]), 5, -14, 140, 140); q.globalAlpha = 1; }
        for (const [x, y, k] of i ? [[75, 34, 0.5], [44, 70, 0.5], [106, 74, 0.5]] : [[75, 56, 1.3]]) q.drawImage(im, x - im.width * z * k / 2, y - im.height * z * k / 2, im.width * z * k, im.height * z * k);
        b.animate([{ transform: "translateY(46px) scale(.7)", opacity: 0 }, { transform: "translateY(-6px) scale(1.06)", opacity: 1, offset: 0.55 }, { transform: "scale(.98)", offset: 0.8 }, { transform: "none" }], { duration: 420, delay: i * 90, easing: "ease-out", fill: "backwards" });
        b.onclick = () => { if (dead || held || e.gone || !o.onPick || !o.onPick(b.dataset.k)) return; e.gone = true; now = performance.now(); B.forEach((x) => { x.disabled = true; x.animate(x === b ? [{ transform: "none", filter: "brightness(1)" }, { transform: "scale(1.1)", filter: "brightness(1.5)", offset: 0.4 }, { transform: "scale(1.04)", filter: "brightness(1.15)" }] : [{ opacity: 1 }, { opacity: 0.2 }], { duration: 340, fill: "forwards", easing: "ease-out" }); }); later(() => { e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" }).onfinish = () => e.remove(); askEl = null; ready(); }, 360); };
      }); box.append(e); e.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    }

    // ── 이펙트. 별 · 물방울은 같은 때에 모두 합쳐 12개까지(넘으면 오래된 것부터 뺀다)
    const put = (f, wait = 0) => { F.push(Object.assign(f, { t: now + wait })); }, ring = (x, y, d, c, r0, r1, w, wait) => put({ k: "ring", x, y, d, c, r0, r1, w }, wait), glow = (x, y, r, c, d, wait) => put({ k: "glow", x, y, r, c, d }, wait);
    function spray(x, y, n, kind, far, wait = 0, col) {
      const s0 = now + wait, on = F.filter((f) => f.k === "bit" && f.t < s0 + 640 && f.t + f.d > s0); for (let over = on.length + n - 12, i = 0; i < over && i < on.length; i++) F.splice(F.indexOf(on[i]), 1);
      const a0 = rnd() * 6.28, drop = kind === "drop"; for (let i = 0; i < n; i++) { const a = drop ? -Math.PI * (0.15 + 0.7 * (i + rnd() * 0.6) / n) : a0 + i / n * 6.283, m = far * (0.75 + rnd() * 0.4); put({ k: "bit", drop, x, y, d: drop ? 480 : 640, dx: Math.cos(a) * m, dy: Math.sin(a) * m, z: drop ? 3 + rnd() * 2 : 6 + (i % 2) * 3, c: drop ? col : i % 2 ? "#ffd75e" : "#ffffff" }, wait); }
    }
    const icons = {};
    function icon(q) { // 덤 그림: 그림 묶음에서 잘라 쓰는 svg(<image href>) · 그려진 svg · img
      const h = q.icon; if (icons[h]) return icons[h]; const e = icons[h] = { im: new Image(), cut: null }, a = /<image[^>]+href="([^"]+)" width="(\d+)/.exec(h), b = /viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/.exec(h), m = /<svg[\s\S]*<\/svg>/.exec(h), u = /<img[^>]+src="([^"]+)"/.exec(h);
      e.im.onload = () => { const w = e.im.naturalWidth, k = a ? w / a[2] : 1; e.cut = a && b ? [b[1] * k, b[2] * k, b[3] * k, b[4] * k] : [0, 0, w, e.im.naturalHeight]; };
      if (a) e.im.src = a[1]; else if (m) e.im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(m[0].includes("xmlns=") ? m[0] : m[0].replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')); else if (u) e.im.src = u[1]; return e;
    }
    const softs = {}; function soft(c) { if (softs[c]) return softs[c]; const e = document.createElement("canvas"), q = e.getContext("2d"), k = q.createRadialGradient(32, 32, 0, 32, 32, 32); e.width = e.height = 64; k.addColorStop(0, "rgba(255,255,255,.95)"); k.addColorStop(0.3, `rgba(${c},.75)`); k.addColorStop(1, `rgba(${c},0)`); q.fillStyle = k; q.fillRect(0, 0, 64, 64); return (softs[c] = e); }
    function light(x, y, r, c, a) { g.globalCompositeOperation = "lighter"; g.globalAlpha = clamp(a); g.imageSmoothingEnabled = true; g.drawImage(soft(c), x - r, y - r, r * 2, r * 2); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    function pic(im, x, y, z, a = 1, rot = 0, fl = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); if (rot) g.rotate(rot); g.scale(z * fl, z); g.drawImage(im, -im.width / 2, -im.height / 2); g.restore(); }
    function text(t, x, y, px, col, z = 1, a = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(z, z); g.font = `900 ${px}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = px * 0.27; g.strokeStyle = "#0a1030"; g.strokeText(t, 0, 0, W - 24); g.fillStyle = col; g.fillText(t, 0, 0, W - 24); g.restore(); }
    const INK = { perfect: "#ffe06a", good: "#ffffff", miss: "#9fc4e8" };
    function fx(f) {
      const u = now - f.t, t = u / f.d; if (t < 0 || t >= 1) return; const e = out(t);
      if (f.k === "ring") { const r = f.r0 + (f.r1 - f.r0) * e, a = 1 - t * t, w = Math.max(1, f.w * (1 - t * 0.8)); g.beginPath(); g.arc(f.x, f.y, r, 0, 7); g.lineWidth = w + 6; g.strokeStyle = `rgba(${f.c},${0.28 * a})`; g.stroke(); g.lineWidth = w; g.strokeStyle = `rgba(${f.c},${a})`; g.stroke(); }
      else if (f.k === "wave") { g.beginPath(); g.ellipse(f.x, f.y + 6, f.r * (0.3 + 0.7 * e), f.r * 0.42 * (0.3 + 0.7 * e), 0, 0, 7); g.lineWidth = 2.5; g.strokeStyle = `rgba(210,235,255,${0.8 * (1 - t)})`; g.stroke(); }
      else if (f.k === "glow") light(f.x, f.y, f.r * (0.6 + 0.5 * e), f.c, (1 - t) * 0.85);
      else if (f.k === "rays") { const r = f.r * (0.55 + 0.45 * out(t * 4)), a = Math.min(1, t * 10) * (t < 0.45 ? 1 : 1 - (t - 0.45) / 0.55) * 0.55, q = g.createRadialGradient(f.x, f.y, r * 0.1, f.x, f.y, r); q.addColorStop(0, `rgba(${f.c},${a})`); q.addColorStop(1, `rgba(${f.c},0)`); g.fillStyle = q; g.beginPath(); for (let i = 0; i < 8; i++) { const b = i * Math.PI / 4 + 0.2 + t * 0.8; g.moveTo(f.x, f.y); g.lineTo(f.x + Math.cos(b - 0.15) * r, f.y + Math.sin(b - 0.15) * r); g.lineTo(f.x + Math.cos(b + 0.15) * r, f.y + Math.sin(b + 0.15) * r); g.closePath(); } g.fill(); }
      else if (f.k === "bit") { const x = f.x + f.dx * e, y = f.y + f.dy * e + (f.drop ? t * t * 90 : 0), z = f.z * (f.drop ? 1 - t * 0.5 : t < 0.15 ? 0.6 + t * 4 : 1.2 - t * 1.1); if (z <= 0) return; g.fillStyle = f.c; if (f.drop) { g.globalAlpha = 1 - t * t; g.fillRect(x - z, y - z, z * 2, z * 2); g.globalAlpha = 1; } else { g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? z * 0.32 : z, b = i * Math.PI / 4 + 0.4 + t; g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } g.closePath(); g.fill(); } }
      else if (f.k === "shoal") { const x = -40 + (SW + 80) * t; if (x < SW + 30) pic(P["d" + f.n], x, f.y + Math.sin(u / 130 + f.n) * 5, f.z * 1.3, 0.7 * Math.min(1, t * 6, (1 - t) * 6)); }
      else if (f.k === "fish") { // 튀어 올라 핑퐁(미스는 낮게 기우뚱), 끝에는 위로 사라짐
        const up = clamp(u / 250), k = clamp((u - f.d + 220) / 220), miss = f.kind === "miss", x = f.x + (f.tx - f.x) * out(up), y = f.y + (f.ty - f.y) * out(up) + (miss ? k * k * R * 0.5 : -k * k * R * 0.35), z = f.z * (u < 250 ? 0.3 + 0.7 * up : SWING[f.kind]((u - 250) / 480)) * (1 - 0.35 * k); pic(P["f" + n2(f.n)], x, y, z, 1 - k, u < 250 ? -0.9 * (1 - up) : miss ? Math.sin((u - 250) / 90) * 0.22 * (1 - clamp((u - 250) / 520)) : 0);
      } else if (f.k === "kg") { // 판정 + 무게 → 막대로
        const fly = clamp((u - f.d + 330) / 330), k2 = fly * fly, z0 = f.kind === "perfect" ? 1.25 : f.kind === "good" ? 1 : 0.82, b = $(".g").getBoundingClientRect(), h = host.getBoundingClientRect(), q = W / (h.width || W), tx = (b.left - h.left + b.width * Math.min(1, f.to / G.goal)) * q, ty = (b.top - h.top + b.height / 2) * q, x = f.x + (tx - f.x) * k2, y = f.y + (ty - f.y) * k2, z = z0 * (f.kind === "miss" ? 0.6 + 0.4 * out(u / 160) : POP(u / 380)) * (1 - 0.55 * k2), w = T("r" + (["perfect", "good", "miss"].indexOf(f.kind) + 1));
        if (f.line && w && fly <= 0) { text(`${w} ${f.kg}kg`, x, y, 26, INK[f.kind], z / z0); return; } if (w && fly < 1 && !f.line) text(w, f.x, f.y - 34 * z0, 21, INK[f.kind], z0 * (f.kind === "perfect" ? POP(u / 380) : 1) * 0.95, 1 - clamp(fly * 3)); text(f.kg + "kg", x, y, 32, INK[f.kind], z); if (!f.done && t > 0.96) { f.done = true; arrive(f); }
      } else if (f.k === "gift") { // 덤: 튀어나와 떴다가 「+1」을 남기고 위로
        const q = icon(f.v), a = clamp(u / 360), k = clamp((u - 740) / 420), x = u < 360 ? f.x + (f.hx - f.x) * a : f.hx, y = u < 360 ? f.y + (f.hy - f.y) * a - Math.sin(Math.PI * a) * R * 0.45 : f.hy + (-40 - f.hy) * k * k, z = u < 360 ? 0.4 + 0.7 * a : u < 740 ? 0.72 + 0.28 * POP((u - 360) / 380) + 0.12 * Math.sin(Math.PI * clamp((u - 360) / 200)) : 1 - 0.4 * k, w = 40 * z;
        if (k < 1) { light(x, y, 34 * z, "255,226,140", 0.6); if (q.cut) { const h = w * q.cut[3] / q.cut[2]; g.imageSmoothingEnabled = true; g.drawImage(q.im, ...q.cut, x - w / 2, y - h / 2, w, h); g.imageSmoothingEnabled = false; } }
        if (u > 360) { const v = u - 360; if (!f.hit) { f.hit = true; ring(f.hx, f.hy, 360, WHITE, 12, 38, 4); } text(`+${f.v.amount || 1}`, f.hx, f.hy + 26 - 8 * out(v / 260), 16, "#c8ffdf", v < 160 ? 0.6 + 0.65 * v / 160 : 1.25 - 0.25 * clamp((v - 160) / 120), Math.min(clamp(v / 90), clamp((f.d - u) / 220))); }
      } else if (f.k === "show") { // 유니크 · 레전드: 어두워지고(레전드는 등대 불빛부터) 천천히 솟아올라 핑퐁, 이름
        const a = 1 - clamp((u - f.d + 300) / 300), dim = Math.min(clamp(u / 220), a), leg = f.v === 3, im = P["f" + n2(f.n)]; g.fillStyle = `rgba(6,8,40,${0.64 * dim})`; g.fillRect(0, 0, W, H); const k = ease((u - 240) / (f.p - 240)), z = Math.min(SW * (leg ? 0.7 : 0.56), leg ? 320 : 230) / Math.max(im.width, im.height * 1.15) * Math.min(1, SH * 0.5 / (im.height * Math.min(SW * (leg ? 0.7 : 0.56), leg ? 320 : 230) / Math.max(im.width, im.height * 1.15))) * f.z * (0.5 + 0.5 * k) * BIG((u - f.p) / 620), y = f.y + (1 - k) * SH * 0.3;
        if (leg) { const lx = f.x + 38 * z, ly = y - 88 * z, L = clamp(u / 240) * a; g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = L * 0.55; for (const s of [-1, 1]) { const q = g.createLinearGradient(lx, ly, lx + s * SW * 0.8, ly - 40); q.addColorStop(0, "rgba(255,236,150,.9)"); q.addColorStop(1, "rgba(255,236,150,0)"); g.fillStyle = q; const w = Math.sin(u / 320) * 60; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + s * SW * 0.8, ly - 80 + w * s); g.lineTo(lx + s * SW * 0.8, ly + 10 + w * s); g.fill(); } g.restore(); if (k > 0) pic(im, f.x, y, z, a * clamp(k * 3)); light(lx, ly, 46, GOLD, L); }
        else { light(f.x, y, SW * 0.3, HUE[2], 0.6 * dim); pic(im, f.x, y, z, a * clamp(u / 260)); }
        if (u > f.p + 50) text(T("d" + f.n), f.x, f.y + Math.min(SW * 0.34, SH * 0.3) + 8, 25, leg ? "#ffe07a" : "#e2c2ff", u < f.p + 230 ? 0.6 + 0.6 * (u - f.p - 50) / 180 : 1.2 - 0.2 * clamp((u - f.p - 230) / 140), a);
      }
    }

    // ── 그리기
    const arc = (r, a, h, w, col) => { g.beginPath(); g.arc(X, Y, r, (a - h) * Math.PI / 180, (a + h) * Math.PI / 180); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    function shadow(lead) { // 물속 그림자: 모양과 빛으로 종류를 안다
      const n = S.fish, v = tier(n), im = P["d" + n], z0 = R * 1.12 / Math.max(im.width, im.height * 1.1) * (big() ? 1.35 : small() ? 0.62 : v === 3 ? 1.2 : 1), x = X + (1 - out(lead)) * -SW * 0.5 + Math.sin(now / 700) * R * 0.09, y = Y + R * 0.1 + Math.cos(now / 900) * 3, a = clamp(lead * 1.4); light(x, y, R * (v ? 1.0 : 0.85), HUE[v], a * (v ? 0.62 + 0.16 * Math.sin(now / 240) : 0.3));
      for (const [p, q] of small() ? [[0, -0.36], [-0.42, 0.2], [0.42, 0.24]] : [[0, 0]]) { if (v) for (const [i, j] of [[-2.5, 0], [2.5, 0], [0, -2.5], [0, 2.5]]) pic(P["e" + n], x + p * R + i, y + q * R + j, z0, a * (0.62 + 0.3 * Math.sin(now / 240)), Math.sin(now / 520) * 0.05); pic(im, x + p * R, y + q * R, z0, a * 0.86, Math.sin(now / 520) * 0.05); }
    }
    function draw() {
      if (!P || !W) return; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; g.save(); g.beginPath(); g.rect(0, 0, SW, SH); g.clip();
      if (omen) { const u = (now - omen) / 1500, k = ease(u * 2.4), w = SW * 0.52 * k; g.fillStyle = `rgba(14,26,84,${0.55 * k})`; g.beginPath(); g.ellipse(X, Y, w, w * 0.62, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(X, Y, w, w * 0.62, 0, 0, 7); g.clip(); if (u < 1) { const x = X - SW * 1.05 + SW * 2.1 * clamp((u - 0.15) / 0.85); light(x, Y, SW * 0.5, GOLD, 0.45); pic(P.d10, x, Y + 6, SW * 0.88 / P.d10.width, 0.8); } g.restore(); const ca = 1 - clamp((u - 0.55) / 0.4); if (ca > 0) for (const s of [-1, 1]) pic(P.cloud, X + s * SW * (0.16 + 0.62 * k), Y, SW * 0.8 / P.cloud.width, ca * clamp(u * 9), 0, s); }
      const show = F.some((f) => f.k === "show"); if (M && !show) dial(); g.restore(); for (const f of F) if (f.k === "show") fx(f); for (const f of F) if (f.k !== "show" && f.k !== "kg") fx(f); for (const f of F) if (f.k === "kg") fx(f);
    }
    function dial() {
      const bob = Math.sin(now / 380) * 2.5, tip = [SW * 0.84, Math.max(20, Y - R * 1.2) + (hit ? -12 : 0)], lead = S.fish === 10 ? clamp((now - t0 + 260) / 260) : clamp((now - t0 + 240) / 240), ha = hit ? 1 - clamp((now - hit.t - 300) / 220) : lead;
      if (ha > 0) { // 눈금
        g.save(); g.globalAlpha = ha; const t = sec(now), a = hit ? hit.a : M.at(t), Z = hit ? hit.Z : M.zones(t); arc(R, 0, 180, 32, "rgba(8,14,46,.86)"); arc(R + 17, 0, 180, 2.5, "#9db4f4"); arc(R - 17, 0, 180, 2.5, "#9db4f4");
        for (let i = 0; i < 36; i++) { const b = i * Math.PI / 18, k = i % 3 ? 5 : 10; g.beginPath(); g.moveTo(X + Math.cos(b) * (R + 14), Y + Math.sin(b) * (R + 14)); g.lineTo(X + Math.cos(b) * (R + 14 - k), Y + Math.sin(b) * (R + 14 - k)); g.lineWidth = 2; g.strokeStyle = "rgba(157,180,244,.6)"; g.stroke(); }
        if (M.lim) { const [p, q] = M.lim, m = (p + q) / 2 + 180, w = 180 - (q - p) / 2 - 4; arc(R, m, w, 31, "rgba(3,5,18,.8)"); for (const e of [p - 4, q + 4]) arc(R, e, 1.6, 34, "#c9d6ff"); } // 왕복하는 바늘의 양 끝
        for (const z of Z) { const c = z.age !== undefined && z.from !== undefined && z.age < 0.16 ? z.from + (mod(z.c - z.from + 180, 360) - 180) * out(z.age / 0.16) : z.c; arc(R, c, z.g, 27, "#3fb6e8"); arc(R + 10, c, z.g, 5, "#a6ecff"); if (z.p) { arc(R, c, z.p, 29, "#ffc93f"); arc(R + 10, c, z.p, 6, "#fff3b8"); } }
        if (hit && hit.kind !== "miss" && now - hit.t < 220) { const z = hit.Z[hit.best]; arc(R, z.c, hit.kind === "perfect" ? z.p : z.g, 34, `rgba(255,255,255,${0.95 * (1 - (now - hit.t) / 220)})`); }
        g.translate(X, Y); g.rotate(a * Math.PI / 180); g.beginPath(); g.moveTo(R - 28, -4); g.lineTo(R + 22, -7); g.lineTo(R + 28, 0); g.lineTo(R + 22, 7); g.lineTo(R - 28, 4); g.closePath(); g.lineWidth = 5; g.strokeStyle = "#1a0f2a"; g.stroke(); g.fillStyle = hit && hit.kind === "miss" ? "#7f8bb0" : "#ff5a56"; g.fill(); g.fillStyle = "#ffffff"; g.fillRect(R - 24, -1.5, 42, 3); g.restore();
      }
      if (!hit) { const l = S.fish === 10 ? lead : clamp((now - t0 + (S.big ? 700 : 420)) / 380); shadow(l); const k = (now / 1300) % 1; g.strokeStyle = `rgba(255,255,255,${0.55 * (1 - k)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y - R * 0.2, 10 + 22 * k, 4 + 9 * k, 0, 0, 7); g.stroke(); pic(P.bob, X, Y - R * 0.28 + bob - (1 - lead) * 60, 1.05); }
      const L = SH + 8; g.lineCap = "round"; g.beginPath(); g.moveTo(SW + 6, L); g.quadraticCurveTo(SW * 0.93, SH * 0.66, tip[0], tip[1]); g.lineWidth = 7; g.strokeStyle = "#4a2a18"; g.stroke(); g.lineWidth = 3; g.strokeStyle = "#c98a4e"; g.stroke(); g.beginPath(); g.moveTo(tip[0], tip[1]); g.quadraticCurveTo(SW * 0.64, hit ? Y - R * 0.95 : Y - R * 0.45, X, hit ? Y - R * 0.5 * clamp((now - hit.t) / 160) : Y - R * 0.28 - 14 + bob); g.lineWidth = 1.5; g.strokeStyle = "rgba(255,255,255,.85)"; g.stroke(); g.lineCap = "butt";
    }
    function frame() { raf = 0; if (dead || held) return; now = performance.now(); for (let i = F.length - 1; i >= 0; i--) if (now >= F[i].t + F[i].d) { const f = F[i]; F.splice(i, 1); if (f.k === "kg" && !f.done) arrive(f); } draw(); if (!document.hidden && (ph && ph !== "ask" || F.length)) raf = requestAnimationFrame(frame); }
    function wake() { if (!raf && !dead && !held && P) raf = requestAnimationFrame(frame); }
    function sync() { if (dead || held || !P || ph === "hit" || askEl && askEl.gone) return; const v = o.view(); if (!v || signOf(v) === sig) return; stopT(); F = []; ready(); draw(); }

    // ── 손: 버튼 · 바다 어디나 · 스페이스 키. 눌린 순간에 당긴다
    btn.addEventListener("pointerdown", (e) => { if (e.button > 0 || btn.disabled) return; e.preventDefault(); btn.classList.add("dn"); pull(e.timeStamp); }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) btn.addEventListener(k, () => btn.classList.remove("dn"));
    btn.addEventListener("click", (e) => { if (e.detail === 0) pull(e.timeStamp); }); pad.addEventListener("pointerdown", (e) => { if (e.button > 0) return; e.preventDefault(); pull(e.timeStamp); });
    const seeing = () => { if (!document.hidden) wake(); }; document.addEventListener("visibilitychange", seeing); const ro = new ResizeObserver(size); hud(); ro.observe(host);
    const h = el.__fish = {
      close() { if (dead) return; dead = true; cancelAnimationFrame(raf); stopT(); ro.disconnect(); document.removeEventListener("visibilitychange", seeing); host.remove(); if (el.__fish === h) el.__fish = null; },
      pause() { if (held) return; held = true; cancelAnimationFrame(raf); raf = 0; stopT(); },
      resume() { if (!held) return; held = false; F = []; if (sayEl) { sayEl.remove(); sayEl = null; } root.querySelectorAll(".bg").forEach((e) => { if (e !== bg) e.remove(); }); root.querySelectorAll(".gain").forEach((e) => e.remove()); bg.getAnimations().forEach((a) => a.cancel()); now = performance.now(); if (P) { size(); chest.src = url("box"); ready(); } }, // 다른 탭에 다녀오면 하던 연출은 끝난 것으로
      sync
    };
    load().then((p) => { if (dead) return; P = p; now = performance.now(); size(); ready(); }, (e) => console.warn("[낚시]", e));
    return h;
  }
  window.RotFish = { open, items, motion, dexBg: url("bg3") };
})();
