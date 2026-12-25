// 로테이션 이벤트 1회차 「말판 — 별빛성 모험」. 버튼을 눌러 나온 수(1~6)만큼 나아가 12번 안에 성(30번)에 도착한다(지시서 65)
//  틀: docs/rot_frame.md. 저장 · 지급 · 횟수는 틀 바깥이 맡는다. 받는 보상은 ctx.give로 종류만 알리고, 돌려받은 수량을 그린다. 정해진 횟수 안에 도착하지 못하면 실패
//  칸 배치는 회차 며칠째(1~4)로 정해진다(모두에게 같다). 나오는 수 · 회오리 · 카드 3장은 ctx.rand()로 정하고, 보여 주기 전에 저장한다
(() => {
const R = (() => {
  // [상자, 황금 카드, 날개, 덩굴 { 칸: 뒤로 }, 회오리]
  const MAP = [
    [[4, 8, 11, 14, 19, 22, 26, 29], [3, 10, 17, 24], [7, 15, 27], { 5: 1, 16: 2, 25: 2 }, [12, 21]],
    [[2, 7, 10, 14, 18, 21, 25, 29], [4, 11, 17, 24], [5, 15, 26], { 6: 2, 13: 3, 22: 2, 28: 1 }, [9, 20]],
    [[3, 7, 12, 15, 20, 22, 27], [4, 10, 17, 24], [9, 16, 26], { 8: 2, 14: 3, 23: 2 }, [5, 19, 28]],
    [[4, 10, 13, 17, 21, 25, 27], [2, 9, 16, 22], [5, 14, 24], { 6: 2, 11: 3, 18: 4, 26: 3, 29: 5 }, [8, 20]]
  ];
  const DECK = ["big", "tre", "tre", "box", "dbl", "tail", "rest", "pick", "pick", "head", "head", "tired"];
  const GIVE = { big: "core8", tre: "core3", box: "box4" }, LEFT = 12, END = 30, CHAIN = 2;
  const day = (d) => { const [a, b, c, v, w] = MAP[d - 1], o = {}; a.forEach((i) => { o[i] = ["chest"]; }); b.forEach((i) => { o[i] = ["card"]; }); c.forEach((i) => { o[i] = ["wing"]; }); w.forEach((i) => { o[i] = ["whirl"]; }); for (const i in v) o[i] = ["vine", v[i]]; return o; };
  const fresh = () => ({ r: 2, pos: 0, left: LEFT, lim: LEFT, got: [], dbl: 0, want: 0, card: null, mv: 0 });
  const cap = (p) => Math.max(0, Math.min(END, p));
  const gain = (S, ev, at, name, kind, more) => { const x2 = !!S.dbl; S.dbl = 0; ev.push({ t: "gain", at, name: name + at, kind, x2, ...more }); }; // 이름 = 칸 번호로 고정(두 번 주지 않게)
  function settle(S, M, rnd, ev) { // 멈춘 칸의 효과를 끝까지(카드를 고르는 자리에서 멈춘다)
    while (S.pos < END && M[S.pos]) {
      const at = S.pos, c = M[at][0], used = S.got.includes(at), full = S.mv >= CHAIN, move = (d) => { S.pos = cap(at + d); S.mv++; ev.push({ t: c, from: at, to: S.pos }); };
      if (c === "chest" || c === "card") {
        if (used) break;
        S.got.push(at);
        if (c === "chest") { const two = rnd() >= 0.9; gain(S, ev, at, "t", two ? "core2" : "core1", { t: "chest", rare: two }); break; }
        const d = DECK.slice(); S.card = []; for (let i = 0; i < 3; i++) S.card.push(d.splice(Math.floor(rnd() * d.length), 1)[0]);
        ev.push({ t: "card", at }); break;
      }
      if (full) break; // 한 번에 이어 움직이기는 2번까지. 그 뒤에 멈춘 칸에서는 더 움직이지 않는다(상자 · 카드는 열린다)
      if (c === "wing") move(3); else if (c === "vine") move(-M[at][1]);
      else { const q = Math.floor(rnd() * 8); move(q < 4 ? q + 1 : 3 - q); }
    }
    return ev;
  }
  function press(S, M, rnd, pick) {
    let n = 1 + Math.floor(rnd() * 6); if (S.want) { S.want--; n = pick; }
    const from = S.pos; S.left--; S.mv = 0; S.pos = cap(from + n);
    return settle(S, M, rnd, [{ t: "go", n, from, to: S.pos }]);
  }
  function choose(S, M, rnd, k) {
    const c = S.card[k], at = S.pos, ev = []; S.card = null;
    if (GIVE[c]) gain(S, ev, at, "c", GIVE[c]);
    else if (c === "dbl") S.dbl = 1;
    else if (c === "pick") S.want++;
    else if (c === "rest") S.left += 2;
    else if (c === "tired") S.left = Math.max(0, S.left - 1);
    else { S.pos = cap(at + (c === "tail" ? 5 : -4)); S.mv++; ev.push({ t: c, from: at, to: S.pos }); settle(S, M, rnd, ev); }
    return { c, ev };
  }
  return { MAP, DECK, GIVE, END, day, fresh, press, choose, cap };
})();
RotFrame.define({
  id: "path",
  hero: true,
  rules: R, // 화면 없이 규칙만(자동 판 시험용)
  images: {
    feet: "feet.png", bg: "bg.png", gate: "gate.png", goal: "goal.png", chest: "chest.png", wing: "wing.png", pad_empty: "pad_empty.png", pad_reward: "pad_reward.png", pad_jump: "pad_jump.png", lit_0: "lit_0.png", lit_1: "lit_1.png", lit_2: "lit_2.png", lit_3: "lit_3.png", lit_4: "lit_4.png", fall_l: "fall_l.png", fall_r: "fall_r.png", fall_b: "fall_b.png", fx_chest: "fx_chest.png", fx_wing: "fx_wing.png", fx_gather: "fx_gather.png", fx_boom: "fx_boom.png", fx_step: "fx_step.png", fx_fade: "fx_fade.png", fx_pillar: "fx_pillar.png", fx_goal: "fx_goal.png", pad_card: "pad_card.png", pad_whirl: "pad_whirl.png", pad_vine: "pad_vine.png", whirl: "whirl.png", gcard: "gcard.png", cards: "cards.png", fx_vine: "fx_vine.png", fx_whirl: "fx_whirl.png", ubox: "../../box/p26.png", ubox2: "../../box/mystery.png", gs_lock: "../../box/gs_lock.png", gs_ready: "../../box/gs_ready.png", gl_lock: "../../box/gl_lock.png", gl_ready: "../../box/gl_ready.png",
    btn_go: "../ui/btn_go.png", btn_go_on: "../ui/btn_go_on.png", btn_win: "../ui/btn_win.png", btn_win_on: "../ui/btn_win_on.png", btn_off: "../ui/btn_off.png", cell_on: "../ui/cell_on.png", slot: "../ui/slot.png", gauge_gold: "../ui/gauge_gold.png", ic_ok: "../ui/ic_ok.png", key: "key.png", space: "../ui/space.png"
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
.b>img{height:28px;image-rendering:pixelated}.b>i{position:absolute;right:16px;font-style:normal;display:inline-flex;align-items:center;font-size:20px;color:#ffe08a}.b>i>img{width:26px;margin:0 1px 0 -4px;image-rendering:pixelated}.b>i.is-low{color:#ff6b6b}.b>i::before{content:"";width:2px;height:24px;margin-right:10px;background:rgba(228,230,255,.28)}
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
.act{flex:none}.act>.b{width:100%}
.tags{position:absolute;inset:0;pointer-events:none}.tags>i{position:absolute;transform:translate(-50%,-50%);min-width:20px;padding:0 3px;border:1px solid #04060f;border-radius:6px;background:#7f1d3a;color:#fff;font:900 12px/15px 'Noto Sans KR',system-ui,sans-serif;text-align:center}
.tags>u{position:absolute;transform:translate(-50%,-100%);min-width:24px;padding:0 5px;border:2px solid #04060f;border-radius:8px;background:#cffafe;color:#083344;font:900 16px/20px 'Noto Sans KR',system-ui,sans-serif;text-align:center;text-decoration:none;white-space:nowrap}.tags>u.on{background:#fde047;transform:translate(-50%,-100%) scale(1.25);z-index:2}
.rp-me.is-dbl>canvas{filter:drop-shadow(0 0 2px #fff3b0) drop-shadow(0 0 5px #ffb020)}
.pk{display:flex;gap:4px;height:52px}.pk>button{flex:1 1 0;min-width:0;margin:0;padding:0;border:0 solid transparent;border-image:var(--go) 8 fill/12px round stretch;background:none;image-rendering:pixelated;font:900 22px/1 'Noto Sans KR',system-ui,sans-serif;color:#fff;text-shadow:0 2px 0 rgba(4,6,15,.6);cursor:pointer;touch-action:manipulation}.pk>button:active,.pk>button.on{border-image-source:var(--win);color:#ffe29a}.pk>button:focus-visible{outline:2px solid #ffe08a;outline-offset:-3px}
.is-row .pk{flex-wrap:wrap;height:104px}.is-row .pk>button{flex-basis:30%;height:50px}
.cd{position:absolute;inset:0;z-index:3;display:flex;align-items:center;justify-content:center;gap:3%;padding-bottom:12%;perspective:700px}
.cd>button{position:relative;width:28.5%;aspect-ratio:100/154;margin:0;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation;will-change:transform}.cd>button:focus-visible{outline:2px solid #ffe08a;outline-offset:3px;border-radius:8px}
.cd .in{position:absolute;inset:0;transform-style:preserve-3d}.cd .in>span{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.cd .fr{transform:rotateY(180deg)}
.pic{background:var(--cards) 0 0/1000% 100%;image-rendering:pixelated}
.cd .fr b{position:absolute;left:0;right:0;bottom:13%;display:flex;align-items:center;justify-content:center;gap:2px;font:900 calc(var(--sw)*.076)/1 'Noto Sans KR',system-ui,sans-serif;color:#3b1d06}.cd .fr b svg,.cd .fr b img{width:1.25em;height:1.25em;image-rendering:pixelated}.cd .is-big b{color:#fff;text-shadow:0 2px 0 #3b0764,0 0 6px #3b0764}.cd .is-bad b{color:#fecdd3}
.cd.is-wait>button{animation:p-idle 1.5s ease-in-out infinite}.cd.is-wait>button:nth-child(2){animation-delay:-.5s}.cd.is-wait>button:nth-child(3){animation-delay:-1s}@keyframes p-idle{50%{transform:translateY(-5px)}}
.cd>button.good{filter:drop-shadow(0 0 5px #ffe27a) drop-shadow(0 0 12px #ffb020)}.cd>button.big{filter:drop-shadow(0 0 6px #fff) drop-shadow(0 0 16px #d946ef)}.cd>button.bad{filter:drop-shadow(0 0 6px #e11d48)}.cd>button.rest{filter:brightness(.55)}
.q{position:absolute;z-index:3;right:0;bottom:0;width:44px;height:44px;margin:0;padding:0;border:0;background:none;cursor:pointer;font:900 15px/26px 'Noto Sans KR',system-ui,sans-serif;color:#e0e7ff;touch-action:manipulation}.q::before{content:"";position:absolute;z-index:-1;inset:8px;border:2px solid #7c9cf0;border-radius:50%;background:#0b1030}
.tags>u{z-index:2}
.hp{position:absolute;inset:0;z-index:5;overflow-y:auto;overscroll-behavior:contain;padding:0 10px 14px;background:#0b1030;font-size:13px;line-height:1.4;color:#dbe4ff;touch-action:pan-y;color-scheme:dark;scrollbar-width:thin}
.hp header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;height:44px;margin:0 -10px 6px;padding:0 2px 0 10px;background:#141b45;font-size:15px;font-weight:900;color:#fff}.hp header>button{width:44px;height:44px;margin:0;padding:0;border:0;background:none;cursor:pointer}.hp header>button::before{content:"\\d7";display:block;width:28px;margin:8px;border-radius:50%;background:#33407a;color:#fff;font:900 16px/28px system-ui,sans-serif}
.hp p{margin:0 0 8px}.hp h4{margin:12px 0 6px;font-size:15px;color:#ffe29a}.hp div{display:flex;align-items:center;gap:9px;min-height:44px;padding:3px 0;border-top:1px solid rgba(124,156,240,.25)}.hp div>img{flex:none;width:52px;height:52px;image-rendering:pixelated}.hp canvas{flex:none;width:52px;height:52px;image-rendering:pixelated}.hp .pic{flex:none;width:64px;height:58px;background-size:1000px 154px;border-radius:6px}.hp div>span:not(.pic){min-width:0;flex:1}.hp b{display:block;font-size:14px;color:#fff}.hp em{flex:none;font-style:normal;font-weight:800;color:#ffe29a}`,
  text: {
    start: { ko: "시작", en: "Start", "zh-Hans": "开始", "zh-Hant": "開始", ja: "スタート" },
    go: { ko: "나아가기", en: "Go", "zh-Hans": "前进", "zh-Hant": "前進", ja: "進む" },
    choose: { ko: "카드 한 장을 골라요", en: "Pick a card", "zh-Hans": "选择一张卡牌", "zh-Hant": "選擇一張卡牌", ja: "カードを1枚選ぼう" },
    lose: { ko: "실패", en: "Failed", "zh-Hans": "失败", "zh-Hant": "失敗", ja: "失敗" },
    ok: { ko: "확인", en: "OK", "zh-Hans": "确定", "zh-Hant": "確定", ja: "OK" },
    why: { ko: "{n}번 안에 도착하지 못했어요", en: "You ran out of moves (limit: {n})", "zh-Hans": "未能在{n}次以内到达", "zh-Hant": "未能在{n}次以內到達", ja: "{n}回以内に到着できませんでした" },
    take: { ko: "받기", en: "Claim", "zh-Hans": "领取", "zh-Hant": "領取", ja: "受け取る" },
    clear: { ko: "클리어", en: "Clear", "zh-Hans": "通关", "zh-Hant": "通關", ja: "クリア" },
    help: { ko: "도움말", en: "Help", "zh-Hans": "帮助", "zh-Hant": "說明", ja: "ヘルプ" },
    close: { ko: "닫기", en: "Close", "zh-Hans": "关闭", "zh-Hant": "關閉", ja: "閉じる" },
    h_top: { ko: "{n}번 안에 성에 도착하면 클리어. 도착하지 못하면 실패.", en: "Reach the castle in {n} or fewer moves to clear. If you don't, you fail.", "zh-Hans": "{n}次以内到达城堡即可通关，未能到达则失败。", "zh-Hant": "{n}次以內到達城堡即可通關，未能到達則失敗。", ja: "{n}回以内にお城に着くとクリア。着けなければ失敗。" },
    n_clear: { ko: "클리어 보상", en: "Clear Reward", "zh-Hans": "通关奖励", "zh-Hant": "通關獎勵", ja: "クリア報酬" }, d_clear: { ko: "아래 중 하나를 받아요. 카드 · 룬 티켓 1~3장(50%) · 유닛 상자 2~5개(40%) · 크레딧 1(10%)", en: "You get one of these: 1–3 Card · Rune Tickets (50%), 2–5 Unit Boxes (40%), or 1 Credit (10%).", "zh-Hans": "获得以下其中一种：卡牌 · 符文券1~3张(50%) · 单位宝箱2~5个(40%) · 信用点1(10%)", "zh-Hant": "獲得以下其中一種：卡牌 · 符文券1~3張(50%) · 單位寶箱2~5個(40%) · 信用點1(10%)", ja: "次のどれか1つをもらえます。カード・ルーンチケット1〜3枚(50%)・兵力の箱2〜5個(40%)・クレジット1(10%)" },
    h_chain: { ko: "한 번 나아갈 때 날개 · 덩굴 · 회오리로 더 움직이는 것은 2번까지예요.", en: "Each time you go, wings, vines and whirlwinds can move you up to 2 more times.", "zh-Hans": "每次前进后，风之翼 · 藤蔓 · 旋风最多再让你移动2次。", "zh-Hant": "每次前進後，風之翼 · 藤蔓 · 旋風最多再讓你移動2次。", ja: "1回進むごとに、つばさ・ツタ・つむじ風でさらに動くのは2回までです。" },
    n_chest: { ko: "상자", en: "Chest", "zh-Hans": "宝箱", "zh-Hant": "寶箱", ja: "宝箱" },
    d_chest: { ko: "펫 코어 1개(90%) · 2개(10%)", en: "1 Pet Core (90%) or 2 (10%)", "zh-Hans": "宠物核心 1个(90%) · 2个(10%)", "zh-Hant": "寵物核心 1個(90%) · 2個(10%)", ja: "ペットコア 1個(90%)・2個(10%)" },
    n_card: { ko: "황금 카드", en: "Golden Card", "zh-Hans": "黄金卡牌", "zh-Hant": "黃金卡牌", ja: "黄金のカード" },
    d_card: { ko: "카드 12장 중 3장이 나와요. 한 장을 골라요.", en: "3 of 12 cards appear. Pick one.", "zh-Hans": "从12张中出现3张，选择一张。", "zh-Hant": "從12張中出現3張，選擇一張。", ja: "12枚から3枚が出ます。1枚選びます。" },
    n_wing: { ko: "바람 날개", en: "Wind Wings", "zh-Hans": "风之翼", "zh-Hant": "風之翼", ja: "風のつばさ" },
    d_wing: { ko: "앞으로 3칸", en: "3 tiles forward", "zh-Hans": "前进3格", "zh-Hant": "前進3格", ja: "3マス進む" },
    n_vine: { ko: "덩굴", en: "Vines", "zh-Hans": "藤蔓", "zh-Hant": "藤蔓", ja: "ツタ" },
    d_vine: { ko: "적힌 수만큼 뒤로", en: "Back by the number shown", "zh-Hans": "按标注的数字后退", "zh-Hant": "按標示的數字後退", ja: "書かれた数だけ戻る" },
    n_whirl: { ko: "회오리", en: "Whirlwind", "zh-Hans": "旋风", "zh-Hant": "旋風", ja: "つむじ風" },
    d_whirl: { ko: "앞이나 뒤로 1~4칸", en: "1–4 tiles forward or back", "zh-Hans": "前进或后退1~4格", "zh-Hant": "前進或後退1~4格", ja: "前か後ろへ1〜4マス" },
    h_deck: { ko: "황금 카드 12장", en: "The 12 Golden Cards", "zh-Hans": "12张黄金卡牌", "zh-Hant": "12張黃金卡牌", ja: "黄金のカード 12枚" },
    n: { ko: "{n}장", en: "×{n}", "zh-Hans": "{n}张", "zh-Hant": "{n}張", ja: "{n}枚" },
    two: { ko: "2배", en: "2×", "zh-Hans": "2倍", "zh-Hant": "2倍", ja: "2倍" },
    c_big: { ko: "큰 보물", en: "Grand Treasure", "zh-Hans": "大宝藏", "zh-Hant": "大寶藏", ja: "大きな宝" }, e_big: { ko: "펫 코어 {n}개", en: "{n} Pet Cores", "zh-Hans": "宠物核心{n}个", "zh-Hant": "寵物核心{n}個", ja: "ペットコア{n}個" },
    c_tre: { ko: "보물", en: "Treasure", "zh-Hans": "宝藏", "zh-Hant": "寶藏", ja: "宝" }, e_tre: { ko: "펫 코어 {n}개", en: "{n} Pet Cores", "zh-Hans": "宠物核心{n}个", "zh-Hant": "寵物核心{n}個", ja: "ペットコア{n}個" },
    c_box: { ko: "상자 더미", en: "Box Pile", "zh-Hans": "宝箱堆", "zh-Hant": "寶箱堆", ja: "箱の山" }, e_box: { ko: "유닛 상자 {n}개", en: "{n} Unit Boxes", "zh-Hans": "单位宝箱{n}个", "zh-Hant": "單位寶箱{n}個", ja: "兵力の箱{n}個" },
    c_dbl: { ko: "두 배", en: "Double", "zh-Hans": "双倍", "zh-Hant": "雙倍", ja: "2倍" }, e_dbl: { ko: "다음에 여는 상자나 카드의 보상이 2배(이번 판만)", en: "The next chest or card reward you get is doubled (this game only)", "zh-Hans": "下一个宝箱或卡牌的奖励翻倍（仅限本局）", "zh-Hant": "下一個寶箱或卡牌的獎勵加倍（僅限本局）", ja: "次に開ける宝箱かカードの報酬が2倍（この回だけ）" },
    c_tail: { ko: "순풍", en: "Tailwind", "zh-Hans": "顺风", "zh-Hant": "順風", ja: "追い風" }, e_tail: { ko: "앞으로 5칸", en: "5 tiles forward", "zh-Hans": "前进5格", "zh-Hant": "前進5格", ja: "5マス進む" },
    c_rest: { ko: "여유", en: "Second Wind", "zh-Hans": "从容", "zh-Hant": "從容", ja: "ゆとり" }, e_rest: { ko: "남은 횟수 +2", en: "+2 moves", "zh-Hans": "剩余次数 +2", "zh-Hant": "剩餘次數 +2", ja: "残り回数 +2" },
    c_pick: { ko: "원하는 숫자", en: "Any Number", "zh-Hans": "任选数字", "zh-Hant": "任選數字", ja: "好きな数字" }, e_pick: { ko: "다음 한 번은 나아갈 칸 수를 1~6 중에 골라요", en: "Choose how many tiles to move next time (1–6)", "zh-Hans": "下一次可从1~6中选择前进的格数", "zh-Hant": "下一次可從1~6中選擇前進的格數", ja: "次の1回は進むマスの数を1〜6から選べます" },
    c_head: { ko: "역풍", en: "Headwind", "zh-Hans": "逆风", "zh-Hant": "逆風", ja: "向かい風" }, e_head: { ko: "뒤로 4칸", en: "4 tiles back", "zh-Hans": "后退4格", "zh-Hant": "後退4格", ja: "4マス戻る" },
    c_tired: { ko: "피로", en: "Fatigue", "zh-Hans": "疲惫", "zh-Hant": "疲憊", ja: "疲れ" }, e_tired: { ko: "남은 횟수 -1", en: "-1 move", "zh-Hans": "剩余次数 -1", "zh-Hant": "剩餘次數 -1", ja: "残り回数 -1" }
  },
  create(ctx) {
  var W = 256, H = 320, clk = 0, IM = {}, P = {}, T = { list: [], fx: [] }, BAG = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 12.5 V8 Q18.5 3.5 24 3.5 Q29.5 3.5 29.5 8 V12.5" fill="none" stroke="#bbf7d0" stroke-width="2.8" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V41 Q39 45 35 45 H13 Q9 45 9 41 Z" fill="#15803d" stroke="#bbf7d0" stroke-width="2.4" stroke-linejoin="round"/><rect x="13.5" y="30.5" width="21" height="11" rx="2.6" fill="#166534" stroke="#bbf7d0" stroke-width="2.1"/><path d="M17 34.5 H31" stroke="#bbf7d0" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V24 Q24 31 9 24 Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="2.2" stroke-linejoin="round"/><rect x="22" y="23" width="4" height="7" fill="#713f12"/><rect x="19.6" y="25" width="8.8" height="7.2" rx="1.3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/><rect x="22.5" y="27.3" width="3" height="2.6" fill="#78350f"/></svg>';
  var DAY = R.day(ctx.day), kind = function (i) { return DAY[i] ? DAY[i][0] : "empty"; };
  var CORE = '<svg viewBox="0 0 84 84" width="26" height="26" aria-hidden="true"><image href="assets/box/drop/' + (devicePixelRatio < 1.5 ? "core36" : "petCore") + '.png" width="84" height="84"/></svg>', BOX = '<svg viewBox="' + (devicePixelRatio > 1 ? "6 12 72 72" : "420 0 26 26") + '" width="26" height="26" aria-hidden="true" style="overflow:hidden"><image href="' + ctx.url(devicePixelRatio > 1 ? "ubox2" : "ubox") + '" width="' + (devicePixelRatio > 1 ? 84 : 448) + '" height="' + (devicePixelRatio > 1 ? 84 : 26) + '"/></svg>';
  var PAD = { empty: "pad_empty", chest: "pad_reward", card: "pad_card", wing: "pad_jump", whirl: "pad_whirl", vine: "pad_vine" };
  var ROAD = [[16,278],[35,263],[62,251],[91,247],[120,244],[150,241],[179,238],[199,221],[180,208],[151,206],[121,207],[92,209],[63,205],[52,185],[70,171],[99,169],[129,171],[158,173],[187,170],[199,154],[176,140],[146,138],[117,136],[87,135],[60,129],[56,108],[85,103],[114,105],[143,103],[169,89],[193,71]]; // 0 = 시작 자리(판 밖) · 1~30 = 칸
  var BACK = ROAD.map(function (p, i) { return i; }).slice(1, 30).sort(function (a, b) { return ROAD[a][1] - ROAD[b][1]; });
  // S = 저장하는 값(누른 순간 끝까지 정해진다) · V = 화면에 보이는 값(움직임이 뒤따라간다)
  var old = ctx.state && ctx.state.r === 2 ? ctx.state : null;
  var S = old || R.fresh(); if (!old && ctx.resumed && ctx.started && !ctx.ended) S.left = S.lim = 13; // 시작만 하고 저장이 없는 판 = .327까지(그때는 13번 · 지금은 시작할 때 저장한다)
  var V = { pos: S.pos, left: S.left, dbl: S.dbl, got: S.got.slice(), end: ctx.ended === "clear" ? "win" : ctx.ended ? "lose" : null };
  "bg gate goal chest wing pad_empty pad_reward pad_jump lit_0 lit_1 lit_2 lit_3 lit_4 fall_l fall_r fall_b fx_chest fx_wing fx_gather fx_boom fx_step fx_fade fx_pillar fx_goal pad_card pad_whirl pad_vine whirl gcard fx_vine fx_whirl".split(" ").forEach(function (n) { var i = ctx.img(n), c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); IM[n] = c; });
  var GATE = [186, 80], BIG = [128, 196];
  // FX 그림: 한 장 폭 · 높이 · 장수 · 기준점(x, y) · 한 장 시간(ms)
  var FX = { chest: [62, 76, 9, 31, 74, 48], wing: [63, 54, 12, 30, 39, 46], gather: [79, 74, 10, 40, 37, 30], boom: [83, 81, 8, 41, 39, 50], step: [42, 40, 8, 21, 26, 36], fade: [77, 59, 12, 38, 42, 46], pillar: [73, 154, 14, 34, 144, 48], goal: [104, 104, 15, 52, 104, 45], vine: [60, 60, 7, 30, 46, 55], whirl: [49, 56, 8, 24, 54, 50] };
  var FALL = [["fall_l", 38, 138, 6, 36, 22], ["fall_r", 219, 176, 5, 36, 26], ["fall_b", 133, 274, 8, 46, 30]];
  var STAR = [[112, 18], [14, 66], [240, 214], [92, 40], [22, 22], [226, 296], [66, 60]];
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, out = function (v) { return 1 - Math.pow(1 - v, 3); };
  var back = function (v) { v -= 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; }; // 살짝 넘쳤다 돌아옴

  // ── 화면
  P.mount = function (el) {
    P.s = V; el.innerHTML = '<div class="rp"><canvas class="rp-l" width="256" height="320"></canvas><div class="tags"></div><div class="rp-me"><canvas width="152" height="152"></canvas><div class="rp-num hidden"></div></div><canvas class="rp-l rp-top" width="256" height="320"></canvas></div>';
    P.el = el.firstChild; var c = P.el.querySelectorAll(".rp-l"), win = V.end === "win";
    P.g = c[0].getContext("2d"); P.f = c[1].getContext("2d"); P.g.imageSmoothingEnabled = P.f.imageSmoothingEnabled = false;
    P.me = P.el.querySelector(".rp-me"); P.cv = P.me.querySelector("canvas"); P.num = P.me.querySelector(".rp-num"); P.tags = P.el.querySelector(".tags"); tags(); P.me.classList.toggle("is-dbl", !!V.dbl); if (win) P.me.style.opacity = 0;
    P.L = { castle: win ? 1 : 0, gate: win ? 1 : 0, dim: win ? 0.66 : V.end ? 0.34 : 0, rays: win ? 1 : 0, big: null, bigOpen: win, glow: {}, wave: -1, in0: clk };
    P.put(ROAD[V.pos][0], ROAD[V.pos][1]); P.pose(0, 0); P.warm = 0;
    if (V.end) return;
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
    if (T.fx.length > 5) T.fx.shift();
    T.fx.push({ n: n, x: x, y: y, k: k || 1, t0: clk, under: !!under, mid: mid });
  };
  function spr(g, n, i, x, y, k) { var a = FX[n]; g.drawImage(IM["fx_" + n], i * a[0], 0, a[0], a[1], Math.round(x - a[3] * k), Math.round(y - a[4] * k), Math.round(a[0] * k), Math.round(a[1] * k)); }
  function pic(g, n, x, y) { var i = IM[n]; g.drawImage(i, Math.round(x - i.width / 2), Math.round(y - i.height)); }

  // ── 그리기(판 = 원본 도트 256×320 그대로)
  function board(t) {
    var g = P.g, L = P.L, s = P.s, e = (t - L.in0) / 1000, i;
    g.globalAlpha = 1; g.drawImage(IM.bg, 0, 0);
    FALL.forEach(function (a) { // 폭포: 위아래로 이어지는 그림을 아래로 흘린다
      var im = IM[a[0]], h = a[4], o = Math.floor(((t / 1000) * a[5]) % (h * 2)); if (!im.width) return;
      g.save(); g.beginPath(); g.rect(a[1], a[2], a[3], h); g.clip(); g.drawImage(im, a[1], a[2] + o - h * 2); g.drawImage(im, a[1], a[2] + o); g.restore();
    });
    STAR.forEach(function (p, j) { var q = Math.sin(t / 620 + j * 2.1); if (q < 0.1) return; g.globalAlpha = q; g.fillStyle = "#fff"; g.fillRect(p[0], p[1], 1, 1); if (q > 0.55) { g.fillStyle = "#7dd3fc"; g.fillRect(p[0] - 1, p[1], 1, 1); g.fillRect(p[0] + 1, p[1], 1, 1); g.fillRect(p[0], p[1] - 1, 1, 1); g.fillRect(p[0], p[1] + 1, 1, 1); } });
    var sh = (t % 7400) / 520; if (sh < 1) { g.fillStyle = "#bae6fd"; for (i = 0; i < 9; i++) { g.globalAlpha = (1 - i / 9) * (1 - sh) * 0.9; g.fillRect(Math.round(8 + sh * 96 - i * 2), Math.round(6 + sh * 38 - i * 0.8), 2, 1); } } // 별똥별
    for (i = 0; i < 5; i++) { // 창문 불: 평소엔 두 무리만 흔들리고, 도착하면 차례로 전부
      var on = clamp(L.castle * 5 - i), idle = i === 1 || i === 3 ? 0.55 + 0.25 * Math.sin(t / 240 + i) * Math.sin(t / 97) : 0; g.globalAlpha = clamp(Math.max(on, idle)); if (g.globalAlpha) g.drawImage(IM["lit_" + i], 152, 0);
    }
    if (L.gate) { g.globalAlpha = L.gate; g.drawImage(IM.gate, 169, 55); }
    for (i = 1; i < 30; i++) {
      var c = kind(i), p = ROAD[i], got = V.got.indexOf(i) >= 0, a = clamp((e - i * 0.013) / 0.24), y = p[1] + 9 + Math.round((1 - back(a)) * 10); if (!a) continue;
      var gl = Math.max(L.wave >= 0 ? 1 - Math.abs(L.wave - i) / 2.2 : 0, L.glow[i] ? 1 - (t - L.glow[i]) / 420 : 0), dip = L.glow[i] && t - L.glow[i] < 130 ? 2 : 0;
      var w = c === "vine" ? 30 : 0, fr = w ? (Math.floor(t / 130 + i) % 8) : 0, L6 = L.pick && L.pick[i];
      g.globalAlpha = a; cel(g, PAD[c], w, fr, p[0], y + dip);
      if (got) tint(g, PAD[c], "#0a1030", p[0], y + dip, 0.45, w, fr);
      if (gl > 0) tint(g, PAD[c], "#e0fbff", p[0], y + dip, clamp(gl) * 0.75, w, fr);
      if (L6) tint(g, PAD[c], "#a5f3fc", p[0], y + dip, L.hot && L6.indexOf(L.hot) >= 0 ? 0.95 : 0.4 + 0.25 * Math.sin(t / 170), w, fr);
    }
    for (var o = 0; o < 29; o++) { // 물건은 발판을 다 그린 뒤 뒤쪽(위)부터 — 굽은 곳에서 옆 발판에 가리지 않게
      i = BACK[o]; c = kind(i); p = ROAD[i]; got = V.got.indexOf(i) >= 0; g.globalAlpha = clamp((e - 0.16 - i * 0.013) / 0.16); if (!g.globalAlpha) continue;
      var bob = Math.round(Math.sin(t / 290 + i * 1.7) * 1.2);
      if (c === "chest" && !got && !busy("chest", i)) pic(g, "chest", p[0], p[1] + 2 + Math.min(0, bob));
      if (c === "wing" && L.hide !== i) pic(g, "wing", p[0], p[1] - 1 + bob);
      if (c === "whirl" && L.hide !== i) cel(g, "whirl", 22, Math.floor(t / 70 + i) % 8, p[0], p[1] + 5);
      if (c === "card" && !got) { // 떠서 도는 금빛 카드
        var cw = Math.max(2, Math.round(Math.abs(Math.cos(t / 520 + i)) * 14)), cy = p[1] - 20 + bob; g.fillStyle = "rgba(255,214,92,.28)"; g.fillRect(p[0] - 9, cy + 2, 18, 15); g.fillRect(p[0] - 6, cy - 2, 12, 23);
        g.drawImage(IM.gcard, Math.round(p[0] - cw / 2), cy, cw, 19); if (cw < 4) { g.fillStyle = "#fff7cc"; g.fillRect(p[0] - 1, cy, 2, 19); }
      }
    }
    if (!L.gate) { g.globalAlpha = 1; pic(g, "goal", 194, 74 + Math.round(Math.sin(t / 350) * 1.2)); if (L.pick && L.pick[30]) tint(g, "goal", "#a5f3fc", 194, 74 + Math.round(Math.sin(t / 350) * 1.2), L.hot && L.pick[30].indexOf(L.hot) >= 0 ? 0.9 : 0.4 + 0.25 * Math.sin(t / 170)); }
    if (P.s.dbl && P.me.style.opacity !== "0") { g.globalAlpha = 0.5 + 0.2 * Math.sin(t / 200); g.fillStyle = "#ffc83d"; g.beginPath(); g.ellipse(Math.round(P.x), Math.round(P.y + 1), 15, 7, 0, 0, 7); g.fill(); for (i = 0; i < 4; i++) { var dq = (t / 900 + i / 4) % 1; g.globalAlpha = 1 - dq; g.fillStyle = i % 2 ? "#fff3b0" : "#ffc83d"; g.fillRect(Math.round(P.x + [-11, 9, -5, 12][i]), Math.round(P.y - dq * 34), 2, 3); } } // 두 배: 발밑 금빛과 떠오르는 금가루
    g.globalAlpha = 0.42; g.fillStyle = "#020617"; g.beginPath(); if (P.me.style.opacity !== "0") { var w = 9 + (P.dy || 0) * 0.08; g.ellipse(Math.round(P.x), Math.round(P.y + 1), Math.max(4, w), Math.max(2, w * 0.4), 0, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  var TC = {};
  function cel(g, n, w, i, x, y) { var im = IM[n]; if (!w) return pic(g, n, x, y); g.drawImage(im, i * w, 0, w, im.height, Math.round(x - w / 2), Math.round(y - im.height), w, im.height); }
  function tint(g, n, col, x, y, al, w, i) { // 그림 모양 그대로 한 색(미리 1번만 만든다)
    var im = IM[n], k = n + col, c = TC[k]; if (!im.width) return; w = w || im.width; i = i || 0;
    if (!c) { c = TC[k] = document.createElement("canvas"); c.width = im.width; c.height = im.height; var q = c.getContext("2d"); q.drawImage(im, 0, 0); q.globalCompositeOperation = "source-atop"; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); }
    g.globalAlpha = al; g.drawImage(c, i * w, 0, w, im.height, Math.round(x - w / 2), Math.round(y - im.height), w, im.height); g.globalAlpha = 1;
  }
  function busy(n, i) { return T.fx.some(function (f) { return f.n === n && f.i === i; }); }
  function top(t) {
    var g = P.f, L = P.L, u = P.g; g.clearRect(0, 0, W, H);
    T.fx = T.fx.filter(function (f) { f.q = Math.floor((t - f.t0) / FX[f.n][5]); return f.q < FX[f.n][2] || f.hold; });
    var each = function (under) { T.fx.forEach(function (f) { if (f.under === under && !f.mid && f.q >= 0) spr(under ? u : g, f.n, Math.min(f.q, FX[f.n][2] - 1), f.x, f.y, f.k); }); };
    each(true); over(g, t);
    (L.ghost || []).forEach(function (h, i) { g.globalAlpha = 0.16 + i * 0.1; g.drawImage(L.gcv, h[0], h[1], L.gw, L.gw); }); g.globalAlpha = 1; // 날아갈 때 잔상
    if (L.dim) { g.globalAlpha = L.dim; g.fillStyle = "#050a20"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    T.fx.forEach(function (f) { if (f.mid && f.q >= 0) spr(g, f.n, f.q, f.x, f.y, f.k); });
    if (L.rays) rays(g, L.rayAt ? L.rayAt[0] : BIG[0], L.rayAt ? L.rayAt[1] : BIG[1] - 30, t, L.rays);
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
  function rays(g, x, y, t, k) { g.save(); g.globalAlpha = k; g.translate(x, y); g.rotate(t / 5200); g.drawImage(RAY, -150, -150); g.restore(); }
  var last = 0, lm = 0;
  function hero(t) { ctx.hero(P.cv, t / 1000); }
  function tick(dt, t) {
    clk = t; var hot = T.list.length || T.fx.length || t - P.L.in0 < 900 || P.L.wave >= 0;
    if (!hot && t - last < 45) return; last = t; // 쉴 때는 초당 20번이면 충분
    T.list.slice().forEach(function (a) { if (T.list.indexOf(a) < 0 || t < a.t0) return; var q = clamp((t - a.t0) / a.d); if (a.f) a.f(q, t); if (q >= 1) { T.list = T.list.filter(function (b) { return b !== a; }); if (a.end) a.end(); } });
    if (t - lm > (hot ? 30 : 80)) { lm = t; hero(t); }
    board(t); if (P.warm < 12 && t - P.L.in0 > 700) { var ns = Object.keys(FX), k = ns[P.warm % ns.length]; P.warm++; P.f.globalAlpha = 0.01; spr(P.f, k, 0, 40, 160, 2); if (P.warm === 9) rays(P.f, 128, 160, t, 0.02); P.f.globalAlpha = 1; if (P.warm > 9) top(t); } else top(t); // 처음 쓰는 큰 그림 때문에 끊기지 않게 한 장씩 미리 한 번 그린다
  }

  // ── 움직임. 한 번에 하나만 돌고, 도는 동안 누른 것은 무시한다(건너뛰거나 빨라지지 않는다). P.run() = 움직임이 다 끝나 끝 모습으로 맺기
  P.stop = function () { T.list = []; T.fx = []; P.run = null; };
  function begin(final) { var over = false; P.run = function () { if (over) return; over = true; T.list = []; P.run = null; P.L.ghost = null; P.L.wave = -1; P.L.hide = null; P.L.twist = null; P.L.rope = null; P.L.wind = null; P.L.coil = 0; P.me.style.opacity = 1; P.lift(0); P.pose(0); P.num.classList.add("hidden"); P.zoom(1, 0); final(); }; return function () { return over; }; }
  function at(ms, d, f, end) { T.list.push({ t0: clk + ms, d: Math.max(1, d), f: f, end: end }); }
  function tags() { // 칸 위 글자: 덩굴의 뒤로 가는 칸 수 · 숫자를 고를 때 도착할 칸
    var h = "", L6 = P.L && P.L.pick, p; for (var i in DAY) if (DAY[i][0] === "vine") { p = ROAD[i]; h += '<i style="left:' + (p[0] / W) * 100 + "%;top:" + ((p[1] + 11) / H) * 100 + '%">-' + DAY[i][1] + "</i>"; }
    if (L6) for (i in L6) { p = +i === 30 ? [194, 52] : [ROAD[i][0], ROAD[i][1] - 14]; h += '<u class="' + (L6[i].indexOf(P.L.hot) >= 0 ? "on" : "") + '" style="left:' + Math.max(5, Math.min(95, (p[0] / W) * 100)) + "%;top:" + (p[1] / H) * 100 + '%">' + (L6[i].length > 2 ? L6[i][0] + "~" + L6[i][L6[i].length - 1] : L6[i].join("·")) + "</u>"; }
    if (P.tags.__h !== h) P.tags.innerHTML = P.tags.__h = h;
  }
  function over(g, t) { // 지휘관 위에 겹치는 것: 끌어당기는 덩굴 · 바람 줄기 · 회오리
    var L = P.L, i, q;
    if (L.rope != null || L.coil) { // 덩굴 줄: 지휘관에서 끌려갈 칸까지 길을 따라
      var pts = [[P.x, P.y - 8]], a = L.rope == null ? P.s.pos : Math.max(L.rope, 0); if (L.rope == null) pts = []; for (i = Math.ceil(P.s.pos) - 1; i > a; i--) pts.push([ROAD[i][0], ROAD[i][1]]); pts.push(ROAD[a]);
      [["#062b14", 5], ["#2f9e3f", 3], ["#8be04e", 1]].forEach(function (c) { g.strokeStyle = c[0]; g.lineWidth = c[1]; g.lineJoin = "round"; g.beginPath(); pts.forEach(function (p, j) { g[j ? "lineTo" : "moveTo"](Math.round(p[0]) + 0.5, Math.round(p[1]) + 0.5); }); g.stroke(); });
      g.strokeStyle = "#062b14"; g.lineWidth = 5; for (i = 0; i < (L.coil || 3); i++) { var cy = P.y - 6 - i * 8; g.strokeStyle = "#062b14"; g.lineWidth = 5; g.beginPath(); g.ellipse(P.x, cy, 11, 4, 0, 0.2, 2.94); g.stroke(); g.strokeStyle = "#4cc13f"; g.lineWidth = 3; g.beginPath(); g.ellipse(P.x, cy, 11, 4, 0, 0.2, 2.94); g.stroke(); }
    }
    if (L.wind) for (i = 0; i < 9; i++) { q = ((t - L.wind.t0) / 420 + i * 0.37) % 1; var wx = L.wind.d > 0 ? q * 340 - 60 : 280 - q * 340, wy = P.y - 62 + ((i * 47) % 80); g.globalAlpha = Math.sin(q * Math.PI) * 0.9; g.fillStyle = i % 3 ? L.wind.c : "#fff"; g.fillRect(Math.round(wx), Math.round(wy), 26 + (i % 3) * 14, i % 3 ? 2 : 1); } g.globalAlpha = 1;
    if (L.twist) { var w = L.twist, a0 = FX.whirl, k = w.k; g.globalAlpha = w.a; g.drawImage(IM.fx_whirl, (Math.floor(t / 42) % 8) * a0[0], 0, a0[0], a0[1], Math.round(w.x - a0[3] * k), Math.round(w.y - a0[4] * k), Math.round(a0[0] * k), Math.round(a0[1] * k)); g.globalAlpha = 1; }
  }
  P.play = function (evs, done) {
    var s = P.s, L = P.L, i = 0;
    function apply(e) { if (e.done) return; e.done = 1; if (e.r) { fly(e.r, ROAD[e.at][0], ROAD[e.at][1] - 12); if (e.x2) dbl(false); } if (e.t === "chest" || e.t === "card") s.got.push(e.at); if (e.to != null) s.pos = e.to; }
    var over = begin(function () { for (; i < evs.length; i++) apply(evs[i]); P.put(ROAD[s.pos][0], ROAD[s.pos][1]); if (done) done(); }); // 끝 모습
    if (!evs.length) return P.run();
    var next = function (ms) { apply(evs[i]); i++; at(ms || 1, 1, null, run); };
    function turn(a, b) { if (Math.abs(b[0] - a[0]) > 6) P.pose(P.sq || 0, b[0] < a[0] ? -1 : 1); }
    function walk(from, to, hop, high, each, end) { // 한 칸씩
      var d = to < from ? -1 : 1, pos = from; (function step() {
        if (over()) return; if (pos === to) return end(); var a = ROAD[pos], b = ROAD[pos + d]; if (d > 0) turn(a, b);
        at(0, hop, function (q) { P.put(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q); P.lift(-high * Math.sin(q * Math.PI)); }, function () { pos += d; s.pos = pos; P.lift(0); L.glow[pos] = clk; each(pos); step(); });
      })();
    }
    function ghost(col) { L.gcv = document.createElement("canvas"); L.gcv.width = L.gcv.height = 152; L.gw = Math.round(W * 0.18); var g = L.gcv.getContext("2d"); if ((P.face || 1) < 0) { g.translate(152, 0); g.scale(-1, 1); } g.drawImage(P.cv, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = col; g.fillRect(0, 0, 152, 152); }
    function toss(from, to, high, ms, spin, fx, end) { // 높이 날아 저 칸에 쿵
      var a = ROAD[from], b = ROAD[to], h = [], y0 = P.dy || 0, f0 = P.face || 1;
      at(0, ms, function (q) {
        var e = q * q * (3 - 2 * q); P.put(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e); P.lift(y0 * (1 - q) - high * Math.sin(q * Math.PI)); P.pose(q > 0.6 ? -0.5 + (q - 0.6) * 1.2 : -0.5, spin ? (Math.cos(q * 18) < 0 ? -f0 : f0) : 0);
        if (fx) { fx.x = P.x; fx.y = P.y + P.dy - 14; } h.push([Math.round(P.x - L.gw / 2), Math.round(P.y + P.dy - L.gw * 0.89)]); if (h.length > 14) h.shift(); L.ghost = h.filter(function (v, j) { return j % 4 === 0 && j < h.length - 3; });
      }, function () { L.ghost = null; s.pos = to; P.lift(0); P.pose(0, f0); P.put(b[0], b[1]); L.glow[to] = clk; P.squash(220); P.fx("boom", b[0], b[1], 0.9, true); P.fx("step", b[0], b[1], 1.4, true); end(); });
    }
    function run() {
      if (over()) return; var e = evs[i]; if (!e) return P.run();
      var a = e.from != null ? ROAD[e.from] : ROAD[e.at];
      if (e.t === "go") {
        var left = e.to - e.from, big = left > 4; P.fx("gather", P.x, P.y - 30, 0.75);
        at(150, 600, function () { if (P.num.classList.contains("hidden")) { P.num.innerHTML = '<img src="' + ctx.url("feet") + '" alt=""><b>' + e.n + "</b>"; P.num.className = "rp-num is-pop"; } }, function () {
          P.num.className = "rp-num is-run";
          walk(e.from, e.to, big ? 135 : 160, 11, function (p) { left--; P.fx("step", ROAD[p][0], ROAD[p][1], left ? 0.8 : 1.25, true); if (!left) { P.squash(180); P.fx("boom", ROAD[p][0], ROAD[p][1] + 2, 0.6, true); } P.num.lastChild.textContent = left; }, function () { P.num.classList.add("hidden"); next(60); });
        });
      } else if (e.t === "wing" || e.t === "tail") { // 웅크림 → 날개가 감싸고 → 높이 난다
        if (e.t === "wing") L.hide = e.from; else L.wind = { d: ROAD[e.to][0] < a[0] ? -1 : 1, c: "#67e8f9", t0: clk };
        var fx = { n: "wing", x: a[0], y: a[1] - 14, k: e.t === "tail" ? 1.5 : 1.2, t0: clk, under: false }; T.fx.push(fx); turn(a, ROAD[e.to]);
        at(0, 190, function (q) { P.pose(Math.sin(q * Math.PI * 0.5)); }, function () { ghost("#67e8f9"); toss(e.from, e.to, e.t === "tail" ? 64 : 52, e.t === "tail" ? 620 : 500, false, fx, function () { L.hide = null; L.wind = null; next(140); }); });
      } else if (e.t === "vine") { // 덩굴손이 솟아 휘감고 → 뒤로 끌고 간다
        var v = { n: "vine", x: a[0], y: a[1], k: 1.15, t0: clk, under: true, hold: true }; T.fx.push(v);
        at(150, 130, function (q) { P.pose(-0.25 * Math.sin(q * Math.PI)); }); at(250, 200, function (q) { P.pose(0.7 * q); L.coil = 1 + Math.floor(q * 2.99); }, function () { P.fx("step", a[0], a[1], 1.1, true); });
        at(520, 1, null, function () { T.fx = T.fx.filter(function (f) { return f !== v; }); if (e.to === e.from) { P.pose(0); L.coil = 0; return next(80); } L.rope = e.to; L.coil = 0; P.pose(0.35); walk(e.from, e.to, 150, 3, function (p) { P.pose(0.35); P.fx("step", ROAD[p][0], ROAD[p][1], 0.9, true); }, function () { L.rope = null; P.pose(0); P.squash(200); P.fx("boom", P.x, P.y, 0.6, true); next(120); }); });
      } else if (e.t === "whirl") { // 떠올라 빙글 돌다가(점점 느려지며 긴장) 앞이나 뒤로 내던져진다
        var w = L.twist = { x: a[0], y: a[1] + 4, k: 0.5, a: 0.9 }, f1 = P.face || 1; L.hide = e.from;
        at(0, 980, function (q) { var o = out(Math.min(1, q * 2.4)); w.k = 0.5 + 0.55 * o; w.a = 0.9 - 0.15 * o; P.lift(-40 * o + Math.sin(q * 20) * 1.5); P.pose(0, Math.cos(26 * (q - q * q * 0.42)) < 0 ? -f1 : f1); w.x = a[0] + Math.sin(q * 15) * 4 * q; }, function () {
          turn(a, ROAD[e.to]); ghost(e.to >= e.from ? "#c4b5fd" : "#f0abfc"); at(0, 260, function (q) { w.a = 0.9 * (1 - q); w.k = 1.12 + q * 0.3; }, function () { L.twist = null; });
          toss(e.from, e.to, 30, 460, true, null, function () { L.hide = null; next(140); });
        });
      } else if (e.t === "head") { // 검붉은 바람에 밀려난다
        L.wind = { d: ROAD[e.to][0] < a[0] ? -1 : 1, c: "#fb7185", t0: clk }; at(0, 220, function (q) { P.pose(0.4 * q); }, function () {
          walk(e.from, e.to, 125, 2, function (p) { P.pose(0.4); P.fx("step", ROAD[p][0], ROAD[p][1], 0.9, true); }, function () { L.wind = null; P.pose(0); P.squash(200); next(120); }); });
      } else if (e.t === "chest") { // 1개 = 툭 열림 · 2개 = 두 번 들썩이다 빛기둥과 함께 크게 터진다
        L.glow[e.at] = clk; if (!e.rare) { T.fx.push({ n: "chest", i: e.at, x: a[0], y: a[1] + 2, k: 1, t0: clk, under: false }); at(170, 1, null, function () { next(300); }); return; }
        P.fx("gather", a[0], a[1] - 14, 1.1); L.rayAt = [a[0], a[1] - 12]; at(0, 420, function (q) { L.rays = 0.75 * q; L.dim = 0.3 * q; P.lift(-6 * Math.abs(Math.sin(q * Math.PI * 2))); L.glow[e.at] = clk; }, function () {
          P.lift(0); T.fx.push({ n: "chest", i: e.at, x: a[0], y: a[1] + 6, k: 1.6, t0: clk, under: false, mid: true }); P.fx("pillar", a[0], a[1] + 4, 0.8, false, true); at(170, 1, null, function () { P.fx("boom", a[0] - 24, a[1] - 34, 0.7, false, true); P.fx("boom", a[0] + 24, a[1] - 26, 0.6, false, true); apply(e); });
          at(420, 260, function (q) { L.rays = 0.75 * (1 - q); L.dim = 0.3 * (1 - q); }, function () { L.rays = 0; L.rayAt = null; next(1); });
        });
      } else if (e.t === "card") { L.glow[e.at] = clk; P.fx("gather", a[0], a[1] - 16, 1); at(260, 1, null, function () { next(1); }); } else next(1);
    }
    run();
  };
  function dbl(on) { P.s.dbl = on ? 1 : 0; P.me.classList.toggle("is-dbl", !!on); { P.fx(on ? "gather" : "boom", P.x, P.y - 22, 1.2); } }
  P.win = function (done) {
    var L = P.L, s = P.s, p = ROAD[30];
    P.stop(); begin(function () { s.pos = 30; s.end = "win"; P.put(p[0], p[1]); L.castle = L.gate = 1; L.dim = 0.66; L.rays = 1; L.big = null; L.rayAt = null; L.bigOpen = true; P.me.style.opacity = 0; if (done) done(); });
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
    var L = P.L, s = P.s; P.stop(); begin(function () { s.end = "lose"; L.dim = 0.34; if (done) done(); }); 
    P.fx("fade", P.x, P.y - 26, 1); at(0, 420, function (q) { L.dim = 0.34 * q; }); at(0, 300, function (q) { P.pose(0.55 * Math.sin(q * Math.PI * 0.5)); });
    at(430, 1, null, function () { P.run && P.run(); });
  };

  // ── 화면 틀: 무대 + 버튼
  var box = document.createElement("div"), u = function (n) { return "url(" + ctx.url(n) + ")"; };
  box.className = "w"; box.style.cssText = "--space:" + u("space") + ";--go:" + u("btn_go") + ";--go-on:" + u("btn_go_on") + ";--win:" + u("btn_win") + ";--win-on:" + u("btn_win_on") + ";--off:" + u("btn_off") + ";--cell:" + u("cell_on") + ";--cards:" + u("cards") + ";--slot:" + u("slot") + ";--gold:" + u("gauge_gold");
  box.innerHTML = '<div class="st is-in"><div class="bd"></div><div class="ov hidden"></div><div class="tray" aria-hidden="true"></div><div class="cd hidden"></div><button type="button" class="q" aria-label="' + ctx.t("help") + '">?</button><div class="hp hidden"></div></div><div class="act"><button type="button" class="b is-in"></button><div class="pk hidden"></div></div>';
  ctx.root.append(box);
  var st = box.firstChild, act = box.lastChild, btn = act.firstChild, pk = act.lastChild, ov = st.children[1], tray = st.children[2], cd = st.children[3], qb = st.children[4], hp = st.children[5], mode = "", rew = [], SW = 0;
  var tm = document.createElement("div"); tm.className = "rot-chip hidden"; st.appendChild(tm); tm.style.top = "4px"; tm.innerHTML = '<svg viewBox="0 0 14 15" aria-hidden="true"><path d="M2 1h3l1 2v4H1V3zM1 8h5v2l-1 1H2l-1-1zM9 4h3l1 2v4H8V6zM8 11h5v2l-1 1H9l-1-1z" fill="#ffe08a"/></svg><b></b>'; // 판 위의 남은 횟수
  function set(m) { // 버튼: start(시작 · 열쇠 1) · go(나아가기) · card(한 장 고르기) · pick(1~6 고르기) · ok(실패 화면의 확인) · take(받기) · off
    var h = m === "start" ? "<span>" + ctx.t("start") + '</span><i><img src="' + ctx.url("key") + '" alt="">1</i>' : m === "ok" ? "<span>" + ctx.t("ok") + "</span>" : m === "take" ? "<span>" + ctx.t("take") + "</span>" : m === "card" ? "<span>" + ctx.t("choose") + "</span>" : m === "off" && V.end === "win" ? '<img src="' + ctx.url("ic_ok") + '" alt="' + ctx.t("clear") + '">' : "<span>" + ctx.t("go") + "</span><i" + (V.left <= 5 ? ' class="is-low"' : "") + ">" + V.left + "</i>";
    tm.classList.toggle("hidden", m === "start"); tm.classList.toggle("is-low", V.left <= 5); tm.setAttribute("aria-label", ctx.t("go") + " " + V.left); if (tm.lastChild.textContent !== String(V.left)) tm.lastChild.textContent = V.left;
    mode = m; btn.classList.toggle("is-gold", m === "take"); btn.classList.toggle("hidden", m === "pick"); pk.classList.toggle("hidden", m !== "pick"); btn.disabled = m === "off" || m === "card"; if (btn.__h !== h) btn.innerHTML = btn.__h = h;
  }
  ctx.onSize(function (w, h) {
    var row = w > h * 1.15 && h < 430, bw = Math.floor(row ? Math.min(h * 0.8, w - 160) : Math.min(w, (h - 58) * 0.8)); SW = bw;
    box.classList.toggle("is-row", row); box.style.setProperty("--sw", bw + "px"); st.style.width = bw + "px"; st.style.height = Math.floor(bw / 0.8) + "px"; st.style.order = row ? 1 : 0; act.style.width = (row ? Math.min(220, w - bw - 6) : bw) + "px";
  });

  // ── 보상: 나온 자리에서 튀어나와 가방 · 크레딧으로 날아가고 숫자가 오른다. 한 번에 최대 12개
  var sum = {}, off = null;
  function chip(w, icon) { var e = tray.querySelector('[data-w="' + w + '"]'); if (!e) { e = document.createElement("span"); e.dataset.w = w; e.className = "wait"; e.innerHTML = (w === "credit" ? icon : BAG) + "<b>0</b>"; tray.appendChild(e); sum[w] = 0; } return e; }
  function fly(list, x, y) { // x · y = 원본 도트 자리
    var k = 0; if (!tray.classList.contains("on") && !st.querySelector(".fly.is-got")) { tray.innerHTML = ""; sum = {}; }
    list.forEach(function (q) {
      var w = q.type === "credit" ? "credit" : "bag", to = chip(w, q.icon), n = q.amount || 1, m = Math.min(3, n, Math.max(1, 12 - st.querySelectorAll(".fly").length));
      for (var j = 0; j < m; j++) (function (add) {
        var land = function () { to.className = ""; tray.classList.add("on"); sum[w] += add; to.lastChild.textContent = sum[w].toLocaleString(); to.animate([{ transform: "scale(1)" }, { transform: "scale(1.18, 0.88)" }, { transform: "scale(1)" }], { duration: 170 }); if (off) off(); off = ctx.after(900, function () { tray.classList.remove("on"); }); };
        var X = (x / W) * SW - 14, Y = (y / H) * SW * 1.25 - 14, tx = tray.offsetLeft + 5 + [].indexOf.call(tray.children, to) * 76, ty = tray.offsetTop + 5, dx = (k % 2 ? 1 : -1) * (12 + (k % 3) * 11), dy = -38 - (k % 3) * 9, e = document.createElement("div"), M = function (a, c, z) { return "translate(" + a + "px," + c + "px) scale(" + z + ")"; };
        e.className = "fly is-got"; e.innerHTML = q.icon; st.appendChild(e);
        e.animate([{ transform: M(X, Y, 0.3), easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" }, { transform: M(X + dx, Y + dy, 1.25), offset: 0.36, easing: "ease-in-out" }, { transform: M(X + dx, Y + dy + 5, 1.1), offset: 0.5, easing: "cubic-bezier(0.6, 0, 0.9, 0.5)" }, { transform: M(tx, ty, 0.75) }], { duration: 640, delay: k * 45, fill: "both" }).onfinish = function () { e.remove(); land(); }; k++;
      })(Math.floor((n * (j + 1)) / m) - Math.floor((n * j) / m));
    });
  }

  // ── 정해진 것을 먼저 저장하고, 받을 보상을 알린 뒤에 보여 준다. 수량은 돌려받은 것만 쓴다
  function where(i) { var p = i === 30 ? GATE : ROAD[i]; return { x: st.offsetLeft + (p[0] / W) * SW, y: st.offsetTop + (p[1] / H) * SW * 1.25 }; }
  function keep(ev) { ctx.save(S); ev.forEach(function (e) { if (e.kind) e.r = ctx.give(e.name, e.kind, { x2: e.x2, at: where(e.at) }) || []; }); if (S.left <= 0 && S.pos < 30 && !S.card) ctx.fail(); return ev; } // 진 순간 바로 판이 끝난다(연출은 그 뒤)

  // ── 한 번 나아가기
  function press(n) {
    if (V.end) return; if (P.run || S.card || S.left <= 0 || S.pos >= 30) return;
    if (S.want && !n) return pickMode(); L6off();
    var ev = keep(R.press(S, DAY, ctx.rand, n)); V.left--; set("go"); P.play(ev, after);
  }
  function after() {
    V.pos = S.pos; V.left = S.left; V.got = S.got.slice(); if (!!V.dbl !== !!S.dbl) dbl(S.dbl); P.put(ROAD[V.pos][0], ROAD[V.pos][1]);
    if (S.card) return openCards(); if (S.pos >= 30) return win(); if (S.left <= 0) return lose(); if (S.want) return pickMode(); set("go");
  }
  // 원하는 숫자: 버튼 자리가 1~6으로 바뀌고 도착할 칸이 길 위에서 빛난다
  function pickMode() { var m = {}; for (var n = 1; n < 7; n++) { var p = R.cap(S.pos + n); (m[p] = m[p] || []).push(n); } P.L.pick = m; P.L.hot = 0; tags(); set("pick"); }
  function L6off() { P.L.pick = null; P.L.hot = 0; tags(); [].forEach.call(pk.children, function (b) { b.classList.remove("on"); }); if (mode === "pick") set("go"); }
  function hot(n) { if (!P.L.pick || P.L.hot === n) return; P.L.hot = n; tags(); [].forEach.call(pk.children, function (b, i) { b.classList.toggle("on", i + 1 === n); }); }
  for (var j = 1; j < 7; j++) pk.insertAdjacentHTML("beforeend", '<button type="button">' + j + "</button>");
  [].forEach.call(pk.children, function (b, i) { ctx.on(b, "click", function () { press(i + 1); }); ["pointerenter", "pointerdown", "focus"].forEach(function (t) { ctx.on(b, t, function () { hot(i + 1); }); }); });

  // ── 황금 카드: 무대가 어두워지고 3장이 펼쳐진다 → 한 장을 고른다 → 뒤집힌다 → 나머지도 보인다 → 효과가 이어진다
  var FACE = ["big", "tre", "box", "dbl", "tail", "rest", "pick", "head", "tired"], BAD = { head: 1, tired: 1 };
  function num(c) { var g = RotFrame.gift(R.GIVE[c]); return g ? g.amount : ""; }
  function mark(c) { var f = '<img src="' + ctx.url("feet") + '" alt="">'; return R.GIVE[c] ? (c === "box" ? BOX : CORE) + num(c) : c === "dbl" ? ctx.t("two") : c === "tail" ? "+5" : c === "head" ? "-4" : c === "rest" ? f + "+2" : c === "tired" ? f + "-1" : "1~6"; }
  function closeCards() { cd.classList.add("hidden"); cd.innerHTML = ""; }
  function openCards() {
    var L = P.L; set("card"); P.dealt = clk + 640; L.dim = 0.7; cd.className = "cd";
    cd.innerHTML = S.card.map(function (c, i) { return '<button type="button" aria-label="' + ctx.t("n_card") + " " + (i + 1) + '"><span class="in"><span class="pic"></span><span class="pic fr is-' + (c === "big" ? "big" : BAD[c] ? "bad" : "good") + '"></span></span></button>'; }).join(""); // 고르기 전에는 앞면 내용을 넣지 않는다
    var bs = [].slice.call(cd.children), from = ROAD[S.pos]; bs.forEach(function (b, i) { b.onclick = function (e) { e.stopPropagation(); pickCard(i, bs); }; });
    bs.forEach(function (b, i) { var x = (from[0] / W - 0.5) * SW - (i - 1) * SW * 0.31, y = (from[1] / H - 0.44) * SW * 1.25; b.animate([{ transform: "translate(" + x + "px," + y + "px) scale(.12) rotate(-200deg)" }, { transform: "translate(0,-14px) scale(1.06) rotate(4deg)", offset: 0.75 }, { transform: "none" }], { duration: 460, delay: i * 90, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" }); });
    ctx.after(660, function () { if (S.card && !P.run) cd.classList.add("is-wait"); });
  }
  function flip(b, c, ms) { var f = b.querySelector(".fr"), n = b.querySelector(".in"); f.style.backgroundPosition = ((FACE.indexOf(c) + 1) / 9) * 100 + "% 0"; f.innerHTML = "<b>" + mark(c) + "</b>"; b.setAttribute("aria-label", ctx.t("c_" + c) + " · " + ctx.t("e_" + c, { n: num(c) })); n.style.transform = "rotateY(180deg)"; n.animate([{ transform: "rotateY(0) scale(1)" }, { transform: "rotateY(90deg) scale(1.1)", offset: 0.5 }, { transform: "rotateY(180deg) scale(1)" }], { duration: ms, easing: "ease-in-out" }); }
  function pickCard(k, bs) {
    if (P.run || !S.card || clk < P.dealt) return;
    var c3 = S.card.slice(), L = P.L, res = R.choose(S, DAY, ctx.rand, k), c = res.c, ev = keep(res.ev), me = bs[k], bad = BAD[c], got = ev[0] && ev[0].t === "gain" ? ev[0] : null, sx = "translateX(" + (1 - k) * 9 + "%) ", cx = 128 + (k - 1) * 73, cy = 138;
    cd.classList.remove("is-wait"); set("go"); btn.disabled = true; P.stop(); T.fx = [];
    function effect() { if (effect.d) return; effect.d = 1; V.left = S.left; if (got) { got.done = 1; fly(got.r, cx, cy); if (got.x2) { dbl(false); if (got.r[0]) { var fb = me.querySelector("b"); fb.innerHTML = (c === "box" ? BOX : CORE) + got.r[0].amount; fb.animate([{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], 420); } } } if (c === "dbl") dbl(true); if (c === "rest" || c === "tired") { set("go"); btn.disabled = true; btn.lastChild.animate([{ transform: "scale(1)" }, { transform: "scale(1.9)", color: bad ? "#fb7185" : "#86efac" }, { transform: "scale(1)" }], 460); } }
    var others = function () { if (others.d) return; others.d = 1; bs.forEach(function (b, i) { if (i !== k) { flip(b, c3[i], 300); b.classList.add("rest"); } }); };
    begin(function () { effect(); closeCards(); L.dim = 0; L.rays = 0; L.rayAt = null; set("go"); P.play(ev, after); });
    if (!bad) P.fx("gather", cx, cy, 1.3, false, true);
    me.animate([{ transform: "none" }, { transform: sx + "translateY(-12px) scale(1.12)" }], { duration: 240, fill: "forwards", easing: "ease-out" }); flip(me, c, 420);
    at(400, 1, null, function () {
      me.classList.add(c === "big" ? "big" : bad ? "bad" : "good"); effect();
      if (bad) { P.fx("fade", cx, cy, 1.7, false, true); me.animate([{ transform: sx + "translateY(-12px) scale(1.12)" }, { transform: sx + "translateY(8px) scale(1) rotate(-5deg)" }], { duration: 420, fill: "forwards", easing: "cubic-bezier(.5,0,.8,.6)" }); }
      else { L.rayAt = [cx, cy]; P.fx("boom", cx, cy, c === "big" ? 2 : 1.4, false, true); me.animate([{ transform: sx + "translateY(-12px) scale(1.12)" }, { transform: sx + "translateY(-16px) scale(" + (c === "big" ? 1.36 : 1.22) + ")" }, { transform: sx + "translateY(-12px) scale(" + (c === "big" ? 1.24 : 1.12) + ")" }], { duration: 420, fill: "forwards" }); at(0, 240, function (q) { L.rays = (c === "big" ? 1 : 0.55) * q; }); me.style.zIndex = 2; }
      if (c === "big") { at(160, 1, null, function () { P.fx("pillar", cx, 236, 1.5, false, true); }); at(320, 1, null, function () { P.fx("boom", 54, 70, 1.2, false, true); P.fx("boom", 206, 84, 1.2, false, true); }); at(560, 1, null, function () { P.fx("boom", 70, 226, 1, false, true); P.fx("boom", 196, 220, 1, false, true); }); }
    });
    at(c === "big" ? 1500 : 950, 1, null, others); var end = c === "big" ? 2500 : 1900;
    at(end, 1, null, function () { bs.forEach(function (b, i) { b.animate({ opacity: 0, transform: i === k ? "translate(" + (P.x - cx) / W * SW + "px," + (P.y - cy) / H * SW * 1.25 + "px) scale(.1)" : "translateY(20px) scale(.8)" }, { duration: 240, fill: "forwards", easing: "ease-in" }); }); });
    at(end, 240, function (q) { L.dim = 0.7 * (1 - q); L.rays = L.rays * (1 - q); }, function () { if (P.run) P.run(); });
  }

  // ── 도움말: 칸 5종 · 카드 12장 구성 · 상자 확률
  function help(on) {
    hp.classList.toggle("hidden", !on); if (!on) return;
    var row = function (k) { return '<div><canvas width="34" height="34" data-k="' + k + '"></canvas><span><b>' + ctx.t("n_" + k) + "</b>" + ctx.t("d_" + k) + "</span></div>"; };
    hp.innerHTML = '<header>' + ctx.t("help") + '<button type="button" aria-label="' + ctx.t("close") + '"></button></header><p>' + ctx.t("h_top", { n: S.lim || 13 }) + "</p>" + "<div><img src='" + ctx.url("goal") + "' alt=''><span><b>" + ctx.t("n_clear") + "</b>" + ctx.t("d_clear") + "</span></div>" + ["chest", "card", "wing", "vine", "whirl"].map(row).join("") + "<p style=\"margin-top:8px\">" + ctx.t("h_chain") + "</p><h4>" + ctx.t("h_deck") + "</h4>" + FACE.map(function (c) { return '<div><span class="pic" style="background-position:-' + ((FACE.indexOf(c) + 1) * 100 + 18) + 'px -33px"></span><span><b>' + ctx.t("c_" + c) + "</b>" + ctx.t("e_" + c, { n: num(c) }) + "</span><em>" + ctx.t("n", { n: R.DECK.filter(function (d) { return d === c; }).length }) + "</em></div>"; }).join("");
    [].forEach.call(hp.querySelectorAll("canvas"), function (v) { var g = v.getContext("2d"), k = v.dataset.k, w = k === "vine" ? 30 : 0; cel(g, PAD[k], w, 0, 17, 33); if (k === "chest") pic(g, "chest", 17, 26); if (k === "wing") pic(g, "wing", 17, 23); if (k === "whirl") cel(g, "whirl", 22, 0, 17, 29); if (k === "card") pic(g, "gcard", 17, 23); });
    hp.scrollTop = 0; [].forEach.call(hp.querySelectorAll("p,div>span"), function (e) { var n = e.lastChild, i; if (!n || n.nodeType !== 3 || n.data.length < 9) return; i = document.createElement("span"); i.style.whiteSpace = "nowrap"; i.textContent = n.data.slice(-4); n.data = n.data.slice(0, -4); e.appendChild(i); }); /* 마지막 줄에 한 글자만 남지 않게 끝 네 글자는 붙여 둔다 */ hp.querySelector("button").onclick = function () { help(false); };
  }
  ctx.on(qb, "click", function () { if (!P.run) help(true); });

  function begun() { set("go"); { btn.lastChild.animate([{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], 320); P.fx("gather", P.x, P.y - 24, 1); P.squash(220); } } // 횟수를 쓰고 판이 시작됨
  function win() {
    set("go"); btn.disabled = true; qb.classList.add("hidden");
    P.win(function () { // 클리어 글자가 나오는 순간
      V.end = "win"; if (reveal("", BIG[0], BIG[1] - 44, BIG[0], 88, W)) { P.fx("pillar", BIG[0], BIG[1], 1.6); P.fx("boom", BIG[0], 88, 1.4); }
    });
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
  function lose() { btn.disabled = true; P.lose(function () { ctx.fail(); V.end = "lose"; set("ok"); ctx.lost(ov, "why", btn, { n: S.lim || 13 }); }); }
  function take() { // 받기: 보이는 자리에서 가방으로
    if (P.run) return; var a = st.getBoundingClientRect(), at0 = [].map.call(ov.querySelectorAll(".rew>span"), function (e) { var b = e.getBoundingClientRect(); return [((b.left - a.left + 16) / SW) * W, ((b.top - a.top + b.height / 2) / SW) * W]; });
    ov.classList.add("hidden"); rew.forEach(function (r, i) { fly([r], at0[i][0], at0[i][1]); }); set("off"); ctx.done();
  }
  ctx.on(btn, "click", function () { if (mode === "start") { if (ctx.start()) { ctx.save(S); begun(); } } else if (mode === "go") press(); else if (mode === "ok") ctx.next(); else if (mode === "take") take(); });

  P.mount(st.firstChild); ctx.frame(tick); ctx.after(900, function () { st.classList.remove("is-in"); btn.classList.remove("is-in"); });
  if (V.end) { if (V.end === "win") { set("off"); title(""); } else { P.L.dim = 0.34; set("ok"); ctx.lost(ov, "why", btn, { n: S.lim || 13 }); } }
  else if (!ctx.started) set("start");
  else { set("go"); if (S.pos >= 30 || S.left <= 0 || S.card || S.want) { btn.disabled = true; ctx.after(900, after); } } // 마지막 수를 저장한 뒤 닫았다면 여기서 끝을 맺는다
  var forced = false;
  return { force: function (k) { if (V.end || forced) return; forced = true; closeCards(); L6off(); P.num.classList.add("hidden"); if (k === "clear") win(); else lose(); } };
  }
});
})();
