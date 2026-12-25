// 무작정 강화하기 — 로테이션 이벤트 미니게임 공용 틀(지시서 63). 게임(index.html)과 관리자 「해보기」 탭이 이 파일 하나를 같이 읽는다
//  미니게임 = assets/rot/<id>.js 하나 + 그림 assets/rot/<id>/ 폴더 하나. 필요할 때만 받는다. 사용법: docs/rot_frame.md
//  틀은 저장 · 서버 · 크레딧 · 횟수를 모른다. 바깥(host)이 값을 넘기고, 알림을 받아 저장 · 지급한다
(() => {
  "use strict";
  if (window.RotFrame) return;
  const SELF = document.currentScript ? document.currentScript.src : "", BASE = SELF.replace(/[^/]*$/, ""), VER = (SELF.split("?")[1] || "").replace(/^v=/, "");
  // 완성된 게임만 적는다(순서 = 회차 순서). 비어 있으면 관리자 탭도 숨는다. { id, name: { ko, en, "zh-Hans", "zh-Hant", ja } }
  const LIST = [
    { id: "path", name: { ko: "보물 발판", en: "Treasure Steps", "zh-Hans": "寻宝踏石", "zh-Hant": "尋寶踏石", ja: "宝の飛び石" } },
    { id: "sach", name: { ko: "짝 잇기", en: "Linked Pairs", "zh-Hans": "图案连线", "zh-Hant": "圖案連線", ja: "ペアつなぎ" } },
    { id: "mine", name: { ko: "잠든 보스", en: "Sleeping Boss", "zh-Hans": "沉睡的首领", "zh-Hant": "沉睡的首領", ja: "眠れるボス" } },
    { id: "stack", name: { ko: "상자 쌓기", en: "Box Stacking", "zh-Hans": "叠宝箱", "zh-Hant": "疊寶箱", ja: "箱つみ" } },
    { id: "spot", name: { ko: "다른 곳 찾기", en: "Spot the Changes", "zh-Hans": "寻找不同之处", "zh-Hant": "尋找不同之處", ja: "ちがう所さがし" } },
    { id: "sort", name: { ko: "크리스탈 정리", en: "Crystal Tidy-Up", "zh-Hans": "水晶整理", "zh-Hant": "水晶整理", ja: "クリスタル整理" } },
    { id: "shot", name: { ko: "튕겨 쏘기", en: "Bouncing Shots", "zh-Hans": "弹射打靶", "zh-Hant": "彈射打靶", ja: "はね返しショット" } },
    { id: "merge", name: { ko: "유닛 합치기", en: "Unit Merge", "zh-Hans": "单位合成", "zh-Hant": "單位合成", ja: "兵力合体" } }
  ];
  // 도중 보상 종류 → 실제로 주는 것(지시서 64 · 65). 바깥(게임 · 관리자)이 gift()로 읽는다 — 미니게임은 종류 이름만 안다
  //  per = 알린 n마다 하나(max까지) · one = 2배가 붙지 않음
  const GIFTS = {
    core1: { type: "core", amount: 1 }, core2: { type: "core", amount: 2 }, core3: { type: "core", amount: 3 }, core4: { type: "core", amount: 4 }, core5: { type: "core", amount: 5 }, core6: { type: "core", amount: 6 }, core8: { type: "core", amount: 8 }, core12: { type: "core", amount: 12 },
    box1: { type: "box", amount: 1 }, box3: { type: "box", amount: 3 }, box4: { type: "box", amount: 4 },
    coreLeft: { type: "core", amount: 1, per: true, max: 6, one: true }
  };
  // 클리어 보상 "clear"(로테이션 트러블슈팅 §2): 셋 중 하나. [무게, 나오는 것(같은 확률), [수량, 무게]…]. 2배가 붙지 않는다
  const CLEAR = [[50, ["tCard", "tRune"], [[1, 60], [2, 30], [3, 10]]], [40, ["box"], [[2, 1], [3, 1], [4, 1], [5, 1]]], [10, ["credit"], [[1, 1]]]];
  const draw = (rows, x, w) => { x *= rows.reduce((a, r) => a + w(r), 0); return rows.find((r) => (x -= w(r)) < 0) || rows[rows.length - 1]; };
  function clearGift(r) { const g = draw(CLEAR, r[0], (q) => q[0]); return { type: g[1][Math.floor(r[1] * g[1].length)], amount: draw(g[2], r[2], (q) => q[1])[0] }; }
  // 종류 · { n, x2 } → { type, amount }. 모르는 종류 · 줄 것이 없으면 null. "clear"는 틀이 판 번호로 정한 r(수 3개)을 함께 받는다
  function gift(kind, opt) {
    if (kind === "clear") return opt && Array.isArray(opt.r) ? clearGift(opt.r) : null;
    const g = Object.prototype.hasOwnProperty.call(GIFTS, kind) ? GIFTS[kind] : null, o = opt || {}; if (!g) return null;
    const n = g.per ? Math.min(g.max, Math.max(0, Math.floor(Number(o.n)) || 0)) : 1, amount = g.amount * n * (o.x2 === true && !g.one ? 2 : 1);
    return amount > 0 ? { type: g.type, amount } : null;
  }
  const LANGS = ["ko", "en", "zh-Hans", "zh-Hant", "ja"], LOAD_MS = 15000, defs = {}, loading = {};
  const TXT = {
    fail: { ko: "불러오지 못했어요", en: "Couldn't load", "zh-Hans": "加载失败", "zh-Hant": "載入失敗", ja: "読み込めませんでした" },
    retry: { ko: "다시 시도", en: "Retry", "zh-Hans": "重试", "zh-Hant": "重試", ja: "再試行" }
  };
  const CSS = `:host{display:block;position:relative;overflow:hidden;contain:layout paint;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.rot-stage{position:absolute;inset:0;overflow:hidden;font-family:'Noto Sans KR','Rajdhani',system-ui,sans-serif;color:#e2e8f0;touch-action:manipulation}
.rot-stage *{box-sizing:border-box}
.rot-paused,.rot-paused *,.rot-paused *::before,.rot-paused *::after{animation-play-state:paused!important}
.rot-msg{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font:700 14px 'Noto Sans KR',system-ui,sans-serif;color:#e2e8f0}
.rot-msg button{min-width:120px;min-height:44px;padding:0 18px;border:1px solid #22d3ee;border-radius:12px;background:#0e7490;color:#fff;font:inherit;cursor:pointer}
.rot-spin{width:28px;height:28px;border:3px solid #334155;border-top-color:#22d3ee;border-radius:50%;opacity:0;animation:rot-spin .9s linear infinite,rot-in .01s .25s forwards}
.rot-still .rot-spin{animation:rot-in .01s .25s forwards}
@keyframes rot-spin{to{transform:rotate(1turn)}}@keyframes rot-in{to{opacity:1}}`;
  const entry = (id) => LIST.find((g) => g.id === id);
  const url = (u) => (VER ? `${u}${u.includes("?") ? "&" : "?"}v=${encodeURIComponent(VER)}` : u);
  const jsOf = (id) => { const g = entry(id); return g && g.js ? g.js : `${BASE}${id}.js`; };
  const imgOf = (id, f) => { const g = entry(id); return `${g && g.img ? g.img : `${BASE}${id}/`}${f}`; };
  const within = (p) => { let t = 0; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error("시간 초과")), LOAD_MS); })]).finally(() => clearTimeout(t)); };

  // ── 난수: 같은 판 번호 · 같은 이름 · 같은 순번이면 언제나 같은 값
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const at = (h, n) => { let t = (h + Math.imul(n + 1, 0x6D2B79F5)) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // ── 받기: 게임 파일은 한 번만, 그림은 판을 열 때마다(브라우저 저장분을 다시 쓴다). 실패한 것은 지우고 다음에 새로 받는다
  function loadDef(id) {
    if (defs[id]) return Promise.resolve(defs[id]);
    if (loading[id]) return loading[id];
    const s = document.createElement("script"); s.async = true; s.src = url(jsOf(id));
    const p = within(new Promise((yes, no) => { s.onload = () => (defs[id] ? yes(defs[id]) : no(new Error("게임 정의 없음"))); s.onerror = () => no(new Error("게임 파일")); document.head.appendChild(s); }));
    return (loading[id] = p.finally(() => { delete loading[id]; s.remove(); }));
  }
  function loadImgs(def) {
    const out = {};
    return within(Promise.all([...Object.entries(def.images || {}), ...(def.hero ? [["__hero", "../ui/hero.png"]] : [])].map(([k, f]) => new Promise((yes, no) => {
      const im = new Image(); im.onload = () => { out[k] = im; yes(); }; im.onerror = () => no(new Error("그림 " + f)); im.src = url(imgOf(def.id, f));
    })))).then(() => out);
  }

  // 미니게임 등록: RotFrame.define({ id, images, css, text, create(ctx) })
  function define(def) { if (!def || !/^[a-z][a-z0-9_]*$/.test(def.id || "") || typeof def.create !== "function") throw new Error("미니게임 정의가 잘못됨"); defs[def.id] = def; }

  // 지휘관 기본 외형(4장 · 0.2초마다). 바깥이 지금 외형을 그려 주지 않을 때 쓴다
  function baseHero(im, cv, sec) { const w = im.height, g = cv.getContext("2d"); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; g.drawImage(im, (Math.floor(sec * 5) % 4) * w, 0, w, w, 0, 0, cv.width, cv.height); }

  // 열기: open(칸, { game, seed, day, lang, progress, reduced, hero, clears, onStart, onProgress, onMid, onGive, onClear, onFail, onDone }) → { close, pause, resume, retry, force, progress }
  function open(el, o) {
    const id = String(o.game), seed = String(o.seed), day = Math.min(4, Math.max(1, Math.floor(Number(o.day)) || 1)), lang = LANGS.includes(o.lang) ? o.lang : "ko", reduced = !!o.reduced;
    if (el.__rot) el.__rot.close();
    const old = o.progress, keep = old && old.v === 1 && old.game === id && old.seed === seed && old.day === day; // 다른 판의 진행 상황은 쓰지 않는다
    // 진행 상황 = 한 겹짜리 값(그대로 저장할 수 있게 게임 상태는 글자로) · n = 이 판에서 쓴 난수 수 · mid = 이미 알린 도중 보상 번호 · got = 이미 알린 도중 보상 이름 · k = 다시 하기로 이어지는 값(글자) · tries = 몇 번째 도전(0 · 1) · w = 정해진 클리어 보상 [[종류, 수량]](끝 연출 중에 닫았다 열어도 같은 것을 보이려고) · on = 시작했는지(바깥이 onStart를 주지 않으면 처음부터 시작한 판)
    let P = keep ? { v: 1, game: id, seed, day, tries: Math.max(0, old.tries | 0), n: Math.max(0, old.n | 0), mid: Array.isArray(old.mid) ? [...old.mid] : [], got: Array.isArray(old.got) ? [...old.got] : [], k: typeof old.k === "string" ? old.k : "", end: old.end === "clear" || old.end === "fail" ? old.end : "", g: typeof old.g === "string" ? old.g : "", on: old.on !== false, ...(Array.isArray(old.w) ? { w: old.w } : {}) }
      : { v: 1, game: id, seed, day, tries: 0, n: 0, mid: [], got: [], k: "", end: "", g: "", on: typeof o.onStart !== "function" };
    const host = document.createElement("div"); host.style.cssText = "position:absolute;inset:0"; el.appendChild(host);
    const root = host.attachShadow({ mode: "open" }), style = document.createElement("style"), stage = document.createElement("div"); // 바깥 화면(게임 · 관리자)의 꾸밈이 섞이지 않게
    style.textContent = CSS; root.append(style); stage.className = "rot-stage"; if (reduced) stage.classList.add("rot-still"); root.append(stage);
    let closed = false, held = false, seen = true, run = null, token = 0, W = el.clientWidth, H = el.clientHeight;
    const snap = () => ({ ...P, mid: [...P.mid], got: [...P.got] });
    const tell = (name, ...a) => { try { return typeof o[name] === "function" ? o[name](...a) : undefined; } catch (e) { console.error("[로테이션] 바깥 처리 오류", name, e); } };
    const active = () => !closed && !held && seen && !document.hidden;

    function message(html) { stop(); stage.className = "rot-stage" + (reduced ? " rot-still" : ""); stage.innerHTML = `<div class="rot-msg">${html}</div>`; }
    function broke(e) { if (closed) return; console.warn("[로테이션]", id, e); token++; message(`<div>${TXT.fail[lang]}</div><button type="button">${TXT.retry[lang]}</button>`); stage.querySelector("button").onclick = start; }
    function stop() { if (!run) return; const r = run; run = null; r.end(); }

    async function start() {
      const t = ++token; message('<div class="rot-spin"></div>');
      try { const def = await loadDef(id), im = await loadImgs(def); if (closed || t !== token) return; play(def, im); } catch (e) { if (t === token) broke(e); }
    }
    function play(def, im) {
      stop(); stage.innerHTML = ""; stage.className = `rot-stage rot-${id}${reduced ? " rot-still" : ""}`;
      const me = { on: true }, frames = new Set(), timers = new Set(), sizes = new Set(), offs = []; let raf = 0, last = 0, clock = 0, inst = null, anims = [], heroBad = !o.hero, taken = false;
      const guard = (f) => (...a) => { if (!me.on) return; try { return f(...a); } catch (e) { broke(e); } };
      const need = () => { if (!raf && me.on && active() && (frames.size || timers.size)) { last = 0; raf = requestAnimationFrame(tick); } };
      const tick = guard((now) => {
        raf = 0; if (!active()) return;
        const dt = last ? Math.min(50, now - last) : 16; last = now; clock += dt;
        for (const x of [...timers]) if (clock >= x.at && timers.delete(x)) { x.f(); if (!me.on) return; }
        for (const f of [...frames]) { if (frames.has(f)) f(dt, clock); if (!me.on) return; }
        if (frames.size || timers.size) raf = requestAnimationFrame(tick);
      });
      const over = () => P.end !== "", emit = () => tell("onProgress", snap()), H0 = hash(`${seed}|board`), H1 = hash(`${seed}|play|${P.tries}`);
      const finish = (k, name) => { if (!me.on || !P.on || over()) return undefined; P.end = k; emit(); return tell(name, snap()); };
      // 클리어 보상: 판 번호로 정해 한 번만 준다. 이미 준 판을 다시 열면 주지 않고 같은 것을 보여만 준다(again)
      const prize = (name, q) => {
        const e = { name, kind: "clear", n: 1, x2: false, at: q.at || null };
        if (P.w) return tell("onGive", { ...e, again: P.w, progress: snap() }) || [];
        if (P.got.includes(name)) return null;
        const h = hash(`${seed}|clear`); P.got.push(name); emit(); const out = tell("onGive", { ...e, r: [at(h, 0), at(h, 1), at(h, 2)], progress: snap() }) || [];
        P.w = out.map((x) => [x.id || x.type, x.amount]); emit(); return out;
      };
      const ctx = {
        // 넘겨받는 값
        root: stage, seed, day, lang, reduced, tries: P.tries, ended: P.end, state: P.g ? JSON.parse(P.g) : null,
        get w() { return W; }, get h() { return H; },
        get started() { return P.on; }, // false = 아직 횟수를 쓰지 않은 판
        get given() { return P.mid.length + P.got.length; }, // 이 판에서 이미 준 도중 보상 수(다시 하기에서도 이어서 센다)
        get clears() { const c = typeof o.clears === "function" ? tell("clears") : o.clears; return c && c.per > 0 ? { v: c.v, per: c.per, big: !!c.big } : null; }, // 회차 누적 클리어 · 한 칸당 몇 번 · 지금 칸이 마지막(큰) 칸인지. clear() 뒤에 읽으면 이번 것까지
        hero: (cv, sec) => { if (!heroBad) try { return o.hero(cv, sec); } catch (e) { heroBad = true; console.warn("[로테이션] 지휘관 그리기", e); } if (im.__hero) baseHero(im.__hero, cv, sec); }, // 정의에 hero: true 를 적은 게임만
        img: (k) => im[k], url: (k) => im[k].src,
        t: (k, v = {}) => { const e = (def.text || {})[k]; return String((e && (e[lang] || e.ko)) || k).replace(/\{(\w+)\}/g, (m, x) => (x in v ? v[x] : m)); },
        // 난수: board(이름) = 판 모양(다시 열어도 처음부터 같은 순서) · rand() = 도중에 나오는 수(순번이 진행 상황에 남음)
        board: (name = "") => { const h = hash(`${H0}|${name}`); let n = 0; return () => at(h, n++); },
        rand: () => at(H1, P.n++),
        // 그리기 · 시간: 멈춤 중에는 흐르지 않는다
        frame: (f) => { const g = guard(f); frames.add(g); need(); return () => frames.delete(g); },
        after: (ms, f) => { const x = { at: clock + Math.max(0, ms), f: guard(f) }; timers.add(x); need(); return () => timers.delete(x); },
        on: (t, type, f, opt) => { const g = guard(f); t.addEventListener(type, g, opt); const off = () => t.removeEventListener(type, g, opt); offs.push(off); return off; },
        onSize: (f) => { const g = guard(f); sizes.add(g); g(W, H); return () => sizes.delete(g); },
        // 알리는 값
        start: () => { if (!me.on || over()) return false; if (P.on) return true; if (tell("onStart", snap()) !== true) return false; P.on = true; emit(); return true; }, // 시작을 누름: 바깥이 횟수를 쓰고 true / 못 쓰면 false
        save: (s) => { if (!me.on || !P.on || over()) return; P.g = JSON.stringify(s); emit(); },
        mid: (i, pos) => { i |= 0; if (!me.on || !P.on || over() || i < 1 || P.mid.includes(i)) return null; P.mid.push(i); emit(); return tell("onMid", { index: i, at: pos || null, progress: snap() }) || []; }, // 보여 줄 보상 [{ icon, amount }] · 이미 알린 것이면 null
        // 종류로 알리는 도중 보상: 이름은 이 판에서 한 번만(다시 하기에서도). 보여 줄 보상 [{ type, icon, amount }] · 이미 알린 이름이면 null · 모르는 종류면 [](주지 않고 이름만 남는다)
        give: (name, kind, opt) => { name = String(name); if (!me.on || !P.on || over() || !/^[\w-]{1,24}$/.test(name)) return null; const q = opt || {}; if (kind === "clear") return prize(name, q); if (P.got.includes(name)) return null; P.got.push(name); emit(); return tell("onGive", { name, kind: String(kind), n: q.n === undefined ? 1 : q.n, x2: q.x2 === true, at: q.at || null, progress: snap() }) || []; },
        keep: (v) => { if (!me.on || !P.on || over()) return; P.k = JSON.stringify(v); emit(); }, // 다시 하기에도 이어지는 값(연 상자 · 쓴 카드). save한 값은 다시 하기에서 지워진다
        get kept() { return P.k ? JSON.parse(P.k) : null; },
        clear: () => finish("clear", "onClear"),
        fail: () => finish("fail", "onFail"),
        done: () => { if (!me.on || P.end !== "clear" || taken) return; taken = true; tell("onDone", snap()); }, // 클리어 보상 「받기」까지 끝남(지급은 onClear에서 이미 했다)
        retry: () => handle.retry() // 실패 화면의 「다시 하기」(무료 · 같은 판 · 판마다 한 번). 두 번째부터 false
      };
      run = {
        need, force: (k) => { if (over()) return; if (inst && typeof inst.force === "function") guard(inst.force)(k); else ctx[k](); },
        size: () => { for (const f of [...sizes]) f(W, H); },
        idle: (stopNow) => { stage.classList.toggle("rot-paused", stopNow); if (stopNow) { cancelAnimationFrame(raf); raf = 0; const run0 = stage.getAnimations ? stage.getAnimations({ subtree: true }).filter((a) => a.playState === "running") : []; run0.forEach((a) => a.pause()); anims.push(...run0); } else { anims.splice(0).forEach((a) => { try { a.play(); } catch (e) {} }); need(); } },
        end: () => { me.on = false; cancelAnimationFrame(raf); frames.clear(); timers.clear(); sizes.clear(); offs.forEach((f) => f()); try { if (inst && typeof inst.destroy === "function") inst.destroy(); } catch (e) { console.warn("[로테이션] 닫기", e); } }
      };
      if (def.css) { const s = document.createElement("style"); s.textContent = def.css; stage.append(s); }
      const mine = run; inst = guard(() => def.create(ctx))() || null; if (run === mine && !active()) run.idle(true);
    }
    const wake = () => { if (run) run.idle(!active()); };
    const io = new IntersectionObserver((l) => { const s = l[l.length - 1].isIntersecting; if (s !== seen) { seen = s; wake(); } }); io.observe(host); // 다른 탭 · 숨긴 칸 = 멈춤
    const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; if (run) run.size(); }); ro.observe(el);
    document.addEventListener("visibilitychange", wake);
    const handle = {
      close() { if (closed) return; stop(); closed = true; token++; io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", wake); host.remove(); if (el.__rot === handle) delete el.__rot; },
      pause() { if (!held) { held = true; wake(); } }, resume() { if (held) { held = false; wake(); } },
      retry() { if (closed || P.end !== "fail" || P.tries >= 1) return false; P = { ...P, tries: P.tries + 1, n: 0, end: "", g: "" }; tell("onProgress", snap()); start(); return true; }, // 실패한 판을 한 번만 더: 같은 판 · 도중 보상 기록은 그대로
      force(k) { if (run && (k === "clear" || k === "fail")) run.force(k); }, // 관리자 「바로 클리어 · 바로 실패」
      progress: snap
    };
    el.__rot = handle; start(); return handle;
  }
  window.RotFrame = { list: LIST, langs: LANGS, define, open, gift, gifts: [...Object.keys(GIFTS), "clear"], title: (id, lang) => { const g = entry(id); return g ? g.name[lang] || g.name.ko : id; } };
})();
