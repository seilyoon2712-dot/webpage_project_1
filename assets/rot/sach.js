// 로테이션 이벤트 미니게임 「사천성」(콘텐츠 03 §3-2 · 지시서 65). 달빛 도서관에서 같은 그림 두 개를 이어 없앤다
//  R = 규칙(화면 없음 · 자동 판 시험용) · create = 화면. 저장은 난수를 쓴 직후 · 보여 주기 전에 한다
(() => {
"use strict";
const R = (() => {
  const W = 8, H = 10, N = W * H, PLAIN = 17, BOX = 18, WHEEL = 19, STAR = 20; // 그림 번호: 1~17 보통 · 18 보물 상자 · 19 바람개비 · 20 별똥별
  const ICE = 1, VINE = 2, CLOUD = 3, HELP = 3, MAXVINE = 6;
  // 칸 하나 = 그림 + 덮은 것 × 32 + 금빛 묶음 번호 × 128. 0 = 빈칸 · -1 = 판 밖
  const K = (v) => v & 31, C = (v) => (v >> 5) & 3, G = (v) => v >> 7, bare = (v) => v & ~96, put = (v, c) => bare(v) | (c << 5);
  const OUT = [ // 며칠째: 판 밖 칸
    () => false, (r, c) => (r === 4 || r === 5) && (c === 3 || c === 4), (r, c) => (r === 4 || r === 5) && (c < 2 || c > 5), (r, c) => (r === 0 || r === 9) && (c < 2 || c > 5)
  ];
  const DAY = [{ pull: "", ice: 0, vine: 0 }, { pull: "L", ice: 6, vine: 0 }, { pull: "S", ice: 0, vine: 2 }, { pull: "R", ice: 5, vine: 2 }];
  const BAG = ["gold", "gold", "gold", "cloud", "cloud", "rain", "wind"];
  const int = (rnd, n) => Math.min(n - 1, Math.floor(rnd() * n));
  const mix = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = int(rnd, i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const near = (i) => { const c = i % W, o = []; if (c) o.push(i - 1); if (c < W - 1) o.push(i + 1); if (i >= W) o.push(i - W); if (i < N - W) o.push(i + W); return o; };
  const free = (v) => v > 0 && !C(v);
  const same = (a, b) => K(a) === K(b) && G(a) === G(b);

  // 두 번까지 꺾이는 빈 길. 판 둘레 한 줄도 지나갈 수 있다. 길의 꼭짓점 [[줄, 칸]…]을 돌려준다
  const open = (B, r, c) => r < 0 || c < 0 || r >= H || c >= W || B[r * W + c] <= 0;
  const lineH = (B, r, a, b) => { if (r < 0 || r >= H) return true; for (let c = Math.min(a, b) + 1; c < Math.max(a, b); c++) if (!open(B, r, c)) return false; return true; };
  const lineV = (B, c, a, b) => { if (c < 0 || c >= W) return true; for (let r = Math.min(a, b) + 1; r < Math.max(a, b); r++) if (!open(B, r, c)) return false; return true; };
  function link(B, a, b) {
    const r1 = Math.floor(a / W), c1 = a % W, r2 = Math.floor(b / W), c2 = b % W; let best = null, len = 1e9;
    const take = (p) => { let d = 0; for (let i = 1; i < p.length; i++) d += Math.abs(p[i][0] - p[i - 1][0]) + Math.abs(p[i][1] - p[i - 1][1]); d += p.length * 0.1; if (d < len) { len = d; best = p; } };
    if (r1 === r2 && lineH(B, r1, c1, c2)) return [[r1, c1], [r2, c2]];
    if (c1 === c2 && lineV(B, c1, r1, r2)) return [[r1, c1], [r2, c2]];
    for (let c = -1; c <= W; c++) { // 가로 → 세로 → 가로
      if ((c !== c1 && !open(B, r1, c)) || (c !== c2 && !open(B, r2, c)) || !lineH(B, r1, c1, c) || !lineH(B, r2, c2, c) || !lineV(B, c, r1, r2)) continue;
      take(c === c1 ? [[r1, c1], [r2, c1], [r2, c2]] : c === c2 ? [[r1, c1], [r1, c2], [r2, c2]] : [[r1, c1], [r1, c], [r2, c], [r2, c2]]);
    }
    for (let r = -1; r <= H; r++) { // 세로 → 가로 → 세로
      if ((r !== r1 && !open(B, r, c1)) || (r !== r2 && !open(B, r, c2)) || !lineV(B, c1, r1, r) || !lineV(B, c2, r2, r) || !lineH(B, r, c1, c2)) continue;
      take(r === r1 ? [[r1, c1], [r1, c2], [r2, c2]] : r === r2 ? [[r1, c1], [r2, c1], [r2, c2]] : [[r1, c1], [r, c1], [r, c2], [r2, c2]]);
    }
    return best;
  }
  function moves(B, one) { // 이을 수 있는 짝 전부(one = 하나만)
    const by = {}, o = []; for (let i = 0; i < N; i++) if (free(B[i])) { const k = bare(B[i]); (by[k] = by[k] || []).push(i); }
    for (const k in by) { const l = by[k]; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (link(B, l[i], l[j])) { o.push([l[i], l[j]]); if (one) return o; } }
    return o;
  }
  const lanes = (d) => { // 미는 방향마다 칸을 앞에서부터 늘어놓은 줄
    const o = []; if (d === "L" || d === "R") for (let r = 0; r < H; r++) { const l = []; for (let c = 0; c < W; c++) l.push(r * W + c); o.push(d === "L" ? l : l.reverse()); }
    else if (d === "S") for (let r = 0; r < H; r++) { const a = [], b = []; for (let c = 0; c < W / 2; c++) { a.push(r * W + c); b.push(r * W + W - 1 - c); } o.push(a, b); }
    else for (let c = 0; c < W; c++) { const l = []; for (let r = 0; r < H; r++) l.push(r * W + c); o.push(d === "U" ? l : l.reverse()); }
    return o;
  };
  function push(B, d) { // 한쪽으로 몰기 → [[어디서, 어디로]…]
    const mv = []; if (d) for (const l of lanes(d)) { const cells = l.filter((i) => B[i] >= 0); let n = 0; for (const i of cells) if (B[i] > 0) { const to = cells[n++]; if (to !== i) { B[to] = B[i]; B[i] = 0; mv.push([i, to]); } } }
    return mv;
  }
  // 같은 그림끼리의 가까움(지시서 65 §10): 바로 붙음 100 · 나머지는 밀리거나 몰리면 붙기 쉬운 만큼.
  //  2~4일째는 늘 가로로 밀려 줄이 바뀌지 않는다 → 같은 줄과 바로 옆줄을 피하면 밀려도 붙지 않는다. 1일째는 바람개비만 있어 줄과 칸을 고르게 본다
  const far = (z, row1, row0, col1, col0) => { const t = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) t.push(r + c === 1 ? 100 : z * ((r ? (r === 1 ? row1 : 0) : row0 / c) + (c ? (c === 1 ? col1 : 0) : col0 / r))); t[0] = 0; return t; };
  const FAR = { deal: [far(0.07, 3, 5, 3, 5), far(1, 9, 14, 1, 2), far(1, 9, 14, 1, 2), far(0.9, 9, 14, 1, 2)], mix: [far(0.05, 3, 5, 3, 5), far(0.4, 9, 14, 1, 2)] }; // 날마다 · 막혀서 섞을 때는 이을 짝이 나오게 느슨하게
  const seed = (rnd) => { let x = Math.floor(rnd() * 4294967295) | 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; };
  function spread(B, at, day, rnd, steps, stay, mild) { // at 칸들의 그림을 서로 바꾸되 같은 그림이 멀어지게. stay = 제자리에 남는 것을 싫어하는 정도
    const T = mild ? FAR.mix[day === 1 ? 0 : 1] : FAR.deal[day - 1], q = seed(rnd), n = at.length, src = mix(at.slice(), q), was = B.slice(), by = Array.from({ length: 32 }, () => []);
    at.forEach((i, k) => { B[i] = was[src[k]]; }); B.forEach((v, i) => { if (v > 0) by[K(v)].push(i); });
    const cost = (k, i, not) => { const l = by[k], r = (i / W) | 0, c = i % W; let s = 0; for (let j = 0; j < l.length; j++) { const o = l[j]; if (o !== not && o !== i) s += T[Math.abs(((o / W) | 0) - r) * W + Math.abs(o % W - c)]; } return s; };
    if (n > 1) for (let m = 0, heat = 6; m < steps; m++, heat = 6 * (1 - m / steps)) {
      const x = int(q, n), y = int(q, n), a = at[x], b = at[y], ka = K(B[a]), kb = K(B[b]); if (x === y) continue;
      const d = (ka === kb ? 0 : cost(ka, b, a) + cost(kb, a, b) - cost(ka, a, a) - cost(kb, b, b)) + stay * ((src[y] === a) + (src[x] === b) - (src[x] === a) - (src[y] === b));
      if (d > 0 && q() >= Math.exp(-d / (heat + 0.01))) continue;
      const v = B[a]; B[a] = B[b]; B[b] = v; const s = src[x]; src[x] = src[y]; src[y] = s; if (ka !== kb) { by[ka][by[ka].indexOf(a)] = b; by[kb][by[kb].indexOf(b)] = a; }
    }
    return at.map((i, k) => [src[k], i]).filter((m) => m[0] !== m[1]);
  }
  const touch = (B) => { let n = 0; for (let i = 0; i < N; i++) if (B[i] > 0) n += (i % W < W - 1 && B[i + 1] > 0 && K(B[i]) === K(B[i + 1])) + (i < N - W && B[i + W] > 0 && K(B[i]) === K(B[i + W])); return n; };
  function tryout(B0, day, q) { // 혼자 한 번 풀어 본다(깜짝 일 없이) → 막혀서 남는 그림 수 + 밀려서 붙는 짝 수. 작을수록 좋은 배치
    const B = B0.map((v) => (v > 0 ? bare(v) : v)); let bad = 0, n = count(B), t = touch(B);
    while (n > 2) { const m = moves(B); if (!m.length) return bad + 4 + n / 4; const p = m[int(q, m.length)]; B[p[0]] = B[p[1]] = 0; n -= 2; const a = touch(B); push(B, DAY[day - 1].pull); t = touch(B); if (t > a) bad += (t - a) * 2; }
    return bad;
  }
  function sides(day, cells, rnd) { // 첫 수가 될 짝의 자리: 판의 왼쪽 · 오른쪽 끝(1일째는 위 · 아래도) 같은 변에 두 칸 이상 띄워
    const o = [], used = {}, ok = (i) => cells.includes(i) && !used[i];
    const edge = [[(k) => k * W, H, 3], [(k) => k * W + W - 1, H, 3]].concat(day === 1 ? [[(k) => k, W, 1], [(k) => N - W + k, W, 1]] : []);
    edge.forEach(([f, n, m]) => { for (let k = 0; k < 60 && m; k++) { const a = int(rnd, n), b = int(rnd, n); if (Math.abs(a - b) > 1 && ok(f(a)) && ok(f(b))) { used[f(a)] = used[f(b)] = 1; o.push([f(a), f(b)]); m--; } } });
    return o;
  }
  const count = (B) => B.reduce((n, v) => n + (v > 0), 0);

  var LIMIT = 4; // 제한 시간(분)
  function fresh(day, rnd) {
    const D = DAY[day - 1], cells = []; for (let i = 0; i < N; i++) if (!OUT[day - 1](Math.floor(i / W), i % W)) cells.push(i);
    const pairs = cells.length / 2, kinds = mix(Array.from({ length: PLAIN }, (_, i) => i + 1), rnd), l = [BOX, BOX, BOX, WHEEL, WHEEL, STAR];
    for (let i = 0; l.length < pairs; i++) l.push(kinds[Math.floor(i / 2) % PLAIN]); // 같은 그림은 2짝씩
    let B = null, top = 1e9; const q = seed(rnd);
    for (let k = 0; k < 40 && (k < 5 || !B); k++) { // 끝줄에 첫 수가 될 짝을 먼저 놓고(그림은 서로 다르게) 나머지를 멀찍이 흩어 놓는다 → 풀어 보고 가장 나은 판
      const b = Array(N).fill(-1), lock = {}, left = l.slice(), t = [], ends = sides(day, cells, q);
      mix(kinds.filter((v) => l.includes(v)), q).slice(0, ends.length).forEach((v, n) => { const at = left.indexOf(v); if (at < 0) return; left.splice(at, 1); ends[n].forEach((i) => { b[i] = v; lock[i] = 1; }); });
      left.forEach((v) => t.push(v, v)); const at = cells.filter((i) => !lock[i]); at.forEach((i, n) => { b[i] = t[n]; }); spread(b, at, day, q, 5000, 0);
      if (moves(b).length < 5) continue; let z = 3 * touch(b); for (let j = 0; j < 3; j++) z += tryout(b, day, q); if (z < top) { top = z; B = b; }
    }
    const S = { B, day, gone: 0, hand: 0, help: HELP, bag: mix(BAG.slice(), rnd), ev: 0, gold: {}, ng: 0, nb: 0, wind: 0, vt: 0, end: 0 };
    const cover = (n, c) => { const q = mix(cells.filter((i) => B[i] <= PLAIN && !C(B[i])), rnd); for (const i of q) { if (!n) break; const o = B[i]; B[i] = put(o, c); if (moves(B).length < 3) B[i] = o; else n--; } };
    cover(D.ice, ICE); cover(D.vine, VINE); return S;
  }
  function clearNear(S, at, ev) { const o = []; at.forEach((i) => near(i).forEach((j) => { if (S.B[j] > 0 && C(S.B[j])) { o.push([j, C(S.B[j])]); S.B[j] = bare(S.B[j]); } })); if (o.length) ev.push({ t: "open", at: o }); }
  function drop(S, a, b) { S.B[a] = S.B[b] = 0; S.gone++; }
  function autos(S, n, rnd, ev, why) { // 저절로 이어지는 짝: 보통 그림만, 가려진 그림부터
    const o = []; for (let q = 0; q < n; q++) {
      const by = {}; S.B.forEach((v, i) => { if (v > 0 && K(v) <= PLAIN && !G(v)) (by[K(v)] = by[K(v)] || []).push(i); });
      let l = []; for (const k in by) { const p = mix(by[k], rnd).sort((x, y) => !!C(S.B[y]) - !!C(S.B[x])); if (p.length > 1) l.push([p[0], p[1], !!C(S.B[p[0]]) + !!C(S.B[p[1]])]); }
      if (!l.length) break; mix(l, rnd).sort((x, y) => y[2] - x[2]); const p = l[0]; o.push([p[0], p[1], K(S.B[p[0]])]); S.B[p[0]] = bare(S.B[p[0]]); S.B[p[1]] = bare(S.B[p[1]]); drop(S, p[0], p[1]);
    }
    ev.push({ t: why, pairs: o }); if (o.length) { clearNear(S, [].concat(...o.map((p) => [p[0], p[1]])), ev); slide(S, ev); }
  }
  function slide(S, ev) { const mv = push(S.B, DAY[S.day - 1].pull); if (mv.length) ev.push({ t: "slide", mv }); }
  function stir(S, rnd, ev, why) { const at = mix(S.B.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0), rnd).slice(0, 8); ev.push({ t: why, mv: at.length > 1 ? spread(S.B, at, S.day, rnd, 400, 6) : [] }); }
  function happen(S, rnd, ev) { // 깜짝 일
    const e = S.bag[S.ev++];
    if (e === "gold") {
      if (Object.keys(S.gold).length) return; // 황금 짝은 한 번에 하나
      const by = {}; S.B.forEach((v, i) => { if (v > 0 && K(v) <= PLAIN && !G(v) && !C(v)) (by[K(v)] = by[K(v)] || []).push(i); });
      const l = Object.keys(by).filter((k) => by[k].length > 1); if (!l.length) return; const p = mix(by[l[int(rnd, l.length)]], rnd), g = ++S.ng; S.gold[g] = { n: 5, c: 0 }; S.B[p[0]] += g << 7; S.B[p[1]] += g << 7; ev.push({ t: "gold", at: [p[0], p[1]], g });
    } else if (e === "cloud") { const at = mix(S.B.map((v, i) => (free(v) ? i : -1)).filter((i) => i >= 0), rnd).slice(0, 5); at.forEach((i) => { S.B[i] = put(S.B[i], CLOUD); }); ev.push({ t: "cloud", at }); }
    else if (e === "rain") autos(S, 2, rnd, ev, "rain"); else stir(S, rnd, ev, "wind");
  }
  function rest(S, rnd, ev) { // 한 수의 마무리: 덩굴 → 깜짝 일 → 막힘 → 끝
    const vines = S.B.map((v, i) => (v > 0 && C(v) === VINE ? i : -1)).filter((i) => i >= 0);
    if (vines.length && S.hand % 5 === 0 && vines.length < MAXVINE) { const q = []; vines.forEach((i) => near(i).forEach((j) => { if (free(S.B[j])) q.push([i, j]); })); if (q.length) { const p = q[int(rnd, q.length)]; S.B[p[1]] = put(S.B[p[1]], VINE); ev.push({ t: "vine", from: p[0], at: p[1] }); } }
    while (S.ev < 5 && S.gone >= (S.ev + 1) * 6 && count(S.B)) happen(S, rnd, ev);
    const n = count(S.B); if (!n) { S.end = 1; ev.push({ t: "end" }); return ev; }
    if (!moves(S.B, true).length) { // 막힘: 덮은 것을 모두 걷고 섞는다. 두 개만 남으면 나란히
      const off = []; S.B.forEach((v, i) => { if (v > 0 && C(v)) { off.push([i, C(v)]); S.B[i] = bare(v); } }); if (off.length) ev.push({ t: "open", at: off });
      if (!moves(S.B, true).length) {
        const at = S.B.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0), cells = S.B.map((v, i) => (v >= 0 ? i : -1)).filter((i) => i >= 0), was = S.B.slice(); let mv = null;
        if (at.length > 2) { // 붙은 짝 없이 이을 수 있는 짝이 가장 많은 자리로
          let top = 1e9, pick = null; const q = seed(rnd);
          for (let k = 0; k < 40 && (k < (at.length > 20 ? 10 : 24) || !pick); k++) { S.B = was.slice(); const m = spread(S.B, at, S.day, q, 12 * at.length, 1, true), n = moves(S.B).length; if (n > (at.length > 8 && k < 20 ? 2 : 0)) { const z = tryout(S.B, S.day, q) + 3 * touch(S.B); if (z < top) { top = z; pick = [S.B, m]; } if (!z) break; } }
          S.B = pick ? pick[0] : was.slice(); mv = pick && pick[1];
        }
        if (!mv) { // 남은 그림을 붙여 놓는다
          const l = at.slice().sort((x, y) => bare(S.B[x]) - bare(S.B[y])), v = l.map((i) => S.B[i]), to = cells.filter((i) => cells.includes(i + 1) && i % W % 2 === 0).sort((p, q) => Math.abs(p % W - 3) + Math.abs(Math.floor(p / W) - 4.5) - Math.abs(q % W - 3) - Math.abs(Math.floor(q / W) - 4.5)).slice(0, l.length / 2); S.B = S.B.map((x) => (x > 0 ? 0 : x)); mv = []; to.forEach((i, j) => { [0, 1].forEach((q) => { S.B[i + q] = v[j * 2 + q]; mv.push([l[j * 2 + q], i + q]); }); });
        }
        ev.push({ t: "mix", mv });
      } else ev.push({ t: "mix", mv: [] });
      S.mixed = (S.mixed || 0) + 1;
    }
    return ev;
  }
  function press(S, a, b, rnd) { // 짝 잇기. 이을 수 없으면 null
    const va = S.B[a], vb = S.B[b]; if (S.wind || a === b || !free(va) || !free(vb) || !same(va, vb)) return null; const path = link(S.B, a, b); if (!path) return null;
    const k = K(va), g = G(va), ev = [{ t: "link", a, b, k, g, path }]; drop(S, a, b); S.hand++; clearNear(S, [a, b], ev);
    if (g) { const n = S.gold[g].n; delete S.gold[g]; ev.push({ t: "gem", g, a, b, name: "g" + g, kind: "coreLeft", n }); }
    for (const q in S.gold) if (++S.gold[q].c % 3 === 0 && S.gold[q].n > 2) { S.gold[q].n--; ev.push({ t: "less", g: +q, n: S.gold[q].n }); }
    slide(S, ev);
    if (k === BOX) { const q = rnd(), i = ++S.nb, kind = q < 0.3 ? "core2" : q < 0.5 ? "box3" : q < 0.7 ? "core5" : q < 0.78 ? "core12" : ""; if (kind) ev.push({ t: "box", a, b, name: "b" + i, kind }); else { ev.push({ t: "trap", a, b }); stir(S, rnd, ev, "wind"); } }
    if (k === STAR) autos(S, 2, rnd, ev, "star");
    if (k === WHEEL && count(S.B)) { S.wind = 1; ev.push({ t: "wheel", a, b }); return ev; }
    return rest(S, rnd, ev);
  }
  function blow(S, d, rnd) { if (!S.wind) return null; S.wind = 0; const ev = [{ t: "blow", d, mv: push(S.B, d) }]; return rest(S, rnd, ev); }
  const look = (S, d) => { const B = S.B.slice(), mv = push(B, d); return { B, mv }; }; // 옮겨질 모습 미리보기
  return { LIMIT: LIMIT, W, H, N, PLAIN, BOX, WHEEL, STAR, ICE, VINE, CLOUD, HELP, DAY, K, C, G, bare, free, same, link, moves, fresh, press, blow, look, count };
})();

RotFrame.define({
  id: "sach",
  rules: R,
  images: { bg: "bg.png", tiles: "tiles.png", ic: "ic.png", cover: "cover.png", fx_gather: "../path/fx_gather.png", fx_boom: "../path/fx_boom.png", fx_fade: "../path/fx_fade.png", fx_pillar: "../path/fx_pillar.png", fx_goal: "../path/fx_goal.png", goal: "../path/goal.png", gs_lock: "../../box/gs_lock.png", gs_ready: "../../box/gs_ready.png", gl_lock: "../../box/gl_lock.png", gl_ready: "../../box/gl_ready.png", chest: "../path/chest.png", chest_open: "../path/chest_open.png", key: "../path/key.png", btn_go: "../ui/btn_go.png", btn_go_on: "../ui/btn_go_on.png", btn_win: "../ui/btn_win.png", btn_win_on: "../ui/btn_win_on.png", btn_off: "../ui/btn_off.png", cell_on: "../ui/cell_on.png", slot: "../ui/slot.png", gauge_gold: "../ui/gauge_gold.png", ic_ok: "../ui/ic_ok.png" },
  css: `.w{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:linear-gradient(rgba(4,6,15,.55),rgba(4,6,15,.55)),#070b1e var(--space) 50% 30%/cover;image-rendering:pixelated}
.w.is-row{flex-direction:row;align-items:flex-end}
.st{position:relative;flex:none;border-radius:8px;overflow:hidden;background:#070b1e;box-shadow:0 0 0 2px #04060f}
.st.is-in{animation:p-st .3s ease-out both}@keyframes p-st{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}
.b{flex:none;height:52px;display:flex;align-items:center;justify-content:center;position:relative;padding:0 14px;margin:0;border:0 solid transparent;border-image:var(--go) 8 fill/16px round stretch;background:none;image-rendering:pixelated;font:inherit;font-size:17px;font-weight:900;color:#fff;text-shadow:0 2px 0 rgba(4,6,15,.6);touch-action:manipulation;cursor:pointer}
.b:active{border-image-source:var(--go-on)}.b:active>*{transform:translateY(1px)}
.b.is-gold{border-image-source:var(--win);color:#ffe29a}.b.is-gold:active{border-image-source:var(--win-on)}
.b:disabled{border-image-source:var(--off);color:#cbd5e1;cursor:default}.b:disabled>*{transform:none}
.b:focus-visible{outline:2px solid #ffe08a;outline-offset:-4px}
.b>img{height:28px;image-rendering:pixelated}.b>i{position:absolute;right:16px;font-style:normal;display:inline-flex;align-items:center;font-size:20px;color:#ffe08a}.b>i>img{width:26px;margin:0 1px 0 -4px;image-rendering:pixelated}.b>i::before{content:"";width:2px;height:24px;margin-right:10px;background:rgba(228,230,255,.28)}
.b.is-in{animation:p-b .28s cubic-bezier(.2,1.4,.4,1) .5s both}@keyframes p-b{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.hidden{display:none!important}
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
.hp{position:absolute;inset:0;z-index:5;overflow-y:auto;overscroll-behavior:contain;padding:0 10px 14px;background:#0b1030;font-size:13px;line-height:1.4;color:#dbe4ff;touch-action:pan-y;color-scheme:dark;scrollbar-width:thin}
.hp header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;height:44px;margin:0 -10px 6px;padding:0 2px 0 10px;background:#141b45;font-size:15px;font-weight:900;color:#fff}.hp header>button{width:44px;height:44px;margin:0;padding:0;border:0;background:none;cursor:pointer}.hp header>button::before{content:"\\d7";display:block;width:28px;margin:8px;border-radius:50%;background:#33407a;color:#fff;font:900 16px/28px system-ui,sans-serif}
.hp p{margin:0 0 8px}.hp h4{margin:12px 0 6px;font-size:15px;color:#ffe29a}.hp div{display:flex;align-items:center;gap:9px;min-height:44px;padding:3px 0;border-top:1px solid rgba(124,156,240,.25)}.hp div>span{min-width:0;flex:1}.hp b{display:block;font-size:14px;color:#fff}.hp em{flex:none;font-style:normal;font-weight:800;color:#ffe29a}
.cv{position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation}.cv+.cv{cursor:pointer}.cv.is-busy{cursor:default}
.act{flex:none;display:flex;gap:6px}.act>.b{flex:1 1 0;min-width:0}.act>.q{flex:0 0 52px;padding:0;font-size:20px;color:#e0e7ff}
.is-row .act{flex-direction:column}.is-row .act>.b{flex:none;width:100%}.act.is-thin>.b:not(.q){height:auto;min-height:60px;flex-direction:column;padding:4px 2px;font-size:14px;text-align:center}.act.is-thin>.b>i{position:static}.act.is-thin>.b>i::before{display:none}
.wh>button{position:absolute;width:60px;height:60px;margin:-30px 0 0 -30px;padding:0;border:0 solid transparent;border-image:var(--go) 8 fill/16px round stretch;background:none;image-rendering:pixelated;cursor:pointer;touch-action:manipulation;animation:p-wh .3s cubic-bezier(.2,1.5,.4,1) both}.wh>button.on{border-image-source:var(--win)}.wh>button:focus-visible{outline:2px solid #ffe08a;outline-offset:-3px}
.wh svg{width:34px;height:34px;display:block;margin:auto}.wh .f{fill:#fff}.wh .on .f{fill:#ffe08a}@keyframes p-wh{from{transform:scale(0)}to{transform:none}}
.pz{position:absolute;z-index:2;left:0;right:0;top:20%;display:flex;justify-content:center;pointer-events:none}.pz>span{display:flex;align-items:center;gap:6px;font-size:44px;font-weight:900;line-height:1;color:#fff3c4;text-shadow:0 3px 0 #a8480a,0 -2px 0 #04060f,2px 0 0 #04060f,-2px 0 0 #04060f,0 6px 0 #04060f;animation:p-pz .42s cubic-bezier(.2,1.5,.4,1) both}.pz svg{width:52px;height:52px;filter:drop-shadow(0 3px 0 #04060f)}.pz.is-1>span{font-size:54px}.pz.is-2>span{font-size:68px;color:#fff;text-shadow:0 4px 0 #86198f,0 -2px 0 #04060f,2px 0 0 #04060f,-2px 0 0 #04060f,0 7px 0 #04060f}.pz.is-2 svg{width:74px;height:74px}
@keyframes p-pz{from{transform:translateY(80px) scale(.2);opacity:0}to{transform:none;opacity:1}}
.hp div>img{flex:none;width:48px;height:48px;image-rendering:pixelated}.hp u{flex:none;width:48px;height:48px;background:var(--ic) 0 0/432px 48px;image-rendering:pixelated}`,
  text: {
    start: { ko: "시작", en: "Start", "zh-Hans": "开始", "zh-Hant": "開始", ja: "スタート" },
    aid: { ko: "도움", en: "Hint", "zh-Hans": "提示", "zh-Hant": "提示", ja: "ヒント" },
    dir: { ko: "방향을 골라요", en: "Pick a direction", "zh-Hans": "选择方向", "zh-Hant": "選擇方向", ja: "方向を選ぼう" },
    U: { ko: "위로", en: "Up", "zh-Hans": "向上", "zh-Hant": "向上", ja: "上へ" }, D: { ko: "아래로", en: "Down", "zh-Hans": "向下", "zh-Hant": "向下", ja: "下へ" }, L: { ko: "왼쪽으로", en: "Left", "zh-Hans": "向左", "zh-Hant": "向左", ja: "左へ" }, R: { ko: "오른쪽으로", en: "Right", "zh-Hans": "向右", "zh-Hant": "向右", ja: "右へ" },
    take: { ko: "받기", en: "Claim", "zh-Hans": "领取", "zh-Hant": "領取", ja: "受け取る" },
    lose: { ko: "실패", en: "Failed", "zh-Hans": "失败", "zh-Hant": "失敗", ja: "失敗" },
    ok: { ko: "확인", en: "OK", "zh-Hans": "确定", "zh-Hant": "確定", ja: "OK" },
    why: { ko: "시간이 다 됐어요", en: "Time's up", "zh-Hans": "时间到了", "zh-Hant": "時間到了", ja: "時間切れです" },
    clear: { ko: "클리어", en: "Clear", "zh-Hans": "通关", "zh-Hant": "通關", ja: "クリア" },
    help: { ko: "도움말", en: "Help", "zh-Hans": "帮助", "zh-Hant": "說明", ja: "ヘルプ" },
    close: { ko: "닫기", en: "Close", "zh-Hans": "关闭", "zh-Hant": "關閉", ja: "閉じる" },
    h_top: { ko: "같은 그림 두 개를 이으면 사라져요. {n}분 안에 모두 없애면 클리어. 시간이 다 되면 실패. 잇는 선은 2번까지 꺾을 수 있어요.", en: "Link two matching pictures to remove them. Remove them all within {n} minutes to clear. If time runs out, you fail. The line can turn up to 2 times.", "zh-Hans": "连接两个相同的图案即可消除。{n}分钟内全部消除即可通关，时间用完则失败。连线最多可以拐2次弯。", "zh-Hant": "連接兩個相同的圖案即可消除。{n}分鐘內全部消除即可通關，時間用完則失敗。連線最多可以轉2次彎。", ja: "同じ絵を2つつなぐと消えます。{n}分以内にすべて消すとクリア。時間切れになると失敗。つなぐ線は2回まで曲がれます。" },
    n_clear: { ko: "클리어 보상", en: "Clear Reward", "zh-Hans": "通关奖励", "zh-Hant": "通關獎勵", ja: "クリア報酬" }, d_clear: { ko: "아래 중 하나를 받아요. 카드 · 룬 티켓 1~3장(50%) · 유닛 상자 2~5개(40%) · 크레딧 1(10%)", en: "You get one of these: 1–3 Card · Rune Tickets (50%), 2–5 Unit Boxes (40%), or 1 Credit (10%).", "zh-Hans": "获得以下其中一种：卡牌 · 符文券1~3张(50%) · 单位宝箱2~5个(40%) · 信用点1(10%)", "zh-Hant": "獲得以下其中一種：卡牌 · 符文券1~3張(50%) · 單位寶箱2~5個(40%) · 信用點1(10%)", ja: "次のどれか1つをもらえます。カード・ルーンチケット1〜3枚(50%)・兵力の箱2〜5個(40%)・クレジット1(10%)" }, d_clear_core: { ko: "펫 코어 5개도 함께 받아요.", en: "You also get Pet Cores ×5.", "zh-Hans": "另外还会获得宠物核心5个。", "zh-Hant": "另外還會獲得寵物核心5個。", ja: "さらにペットコア5個ももらえます。" },
    h_aid: { ko: "도움을 쓰면 이을 수 있는 짝 하나를 보여 줘요. 3번 쓸 수 있어요.", en: "Hint shows you one pair you can link. You can use it 3 times.", "zh-Hans": "使用提示会显示一对可以连接的图案，共可使用3次。", "zh-Hant": "使用提示會顯示一對可以連接的圖案，共可使用3次。", ja: "ヒントを使うと、つなげる組を1つ表示します。3回まで使えます。" },
    h_sp: { ko: "특별한 짝", en: "Special Pairs", "zh-Hans": "特殊图案", "zh-Hant": "特殊圖案", ja: "特別な絵" },
    n_box: { ko: "보물 상자", en: "Treasure Chest", "zh-Hans": "宝箱", "zh-Hant": "寶箱", ja: "宝箱" }, d_box: { ko: "펫 코어 2개(30%) · 5개(20%) · 12개(8%) · 유닛 상자 3개(20%) · 그림 8개가 뒤섞임(22%)", en: "2 Pet Cores (30%), 5 (20%), 12 (8%), 3 Unit Boxes (20%), or 8 pictures shuffle (22%)", "zh-Hans": "宠物核心2个(30%) · 5个(20%) · 12个(8%) · 单位宝箱3个(20%) · 8个图案打乱(22%)", "zh-Hant": "寵物核心2個(30%) · 5個(20%) · 12個(8%) · 單位寶箱3個(20%) · 8個圖案打亂(22%)", ja: "ペットコア2個(30%)・5個(20%)・12個(8%)・兵力の箱3個(20%)・絵が8個入れかわる(22%)" },
    n_wheel: { ko: "바람개비", en: "Pinwheel", "zh-Hans": "风车", "zh-Hant": "風車", ja: "風車" }, d_wheel: { ko: "고른 방향으로 그림을 모두 밀어요. 한 번 누르면 미리 보이고, 다시 누르면 정해져요.", en: "Push every picture one way. Tap once to preview, tap again to confirm.", "zh-Hans": "把所有图案推向所选方向。点一次可预览，再点一次确定。", "zh-Hant": "把所有圖案推向所選方向。點一次可預覽，再點一次確定。", ja: "選んだ方向へ絵をすべて寄せます。1回押すと見本、もう1回で決定。" },
    n_star: { ko: "별똥별", en: "Shooting Star", "zh-Hans": "流星", "zh-Hant": "流星", ja: "流れ星" }, d_star: { ko: "다른 짝 2개가 저절로 이어져요.", en: "Links 2 other pairs for you.", "zh-Hans": "自动连接另外2对图案。", "zh-Hant": "自動連接另外2對圖案。", ja: "ほかの2組が自動でつながります。" },
    h_ev: { ko: "하다가 생기는 일", en: "Surprises", "zh-Hans": "途中的意外", "zh-Hant": "途中的意外", ja: "とちゅうで起こること" },
    n_gold: { ko: "황금 짝", en: "Golden Pair", "zh-Hans": "黄金图案", "zh-Hant": "黃金圖案", ja: "黄金の絵" }, d_gold: { ko: "다른 짝보다 먼저 이을수록 펫 코어를 많이 받아요(최대 5개 · 최소 2개).", en: "Link it before other pairs to get more Pet Cores (5 at most, 2 at least).", "zh-Hans": "比其他图案越早连接，获得的宠物核心越多（最多5个 · 最少2个）。", "zh-Hant": "比其他圖案越早連接，獲得的寵物核心越多（最多5個 · 最少2個）。", ja: "ほかの組より先につなぐほど、ペットコアを多くもらえます(最大5個・最少2個)。" },
    n_rain: { ko: "별비", en: "Star Rain", "zh-Hans": "星雨", "zh-Hant": "星雨", ja: "星の雨" }, d_rain: { ko: "짝 2개가 저절로 이어져요.", en: "Links 2 pairs for you.", "zh-Hans": "自动连接2对图案。", "zh-Hant": "自動連接2對圖案。", ja: "2組が自動でつながります。" },
    n_cloud: { ko: "먹구름", en: "Dark Clouds", "zh-Hans": "乌云", "zh-Hant": "烏雲", ja: "黒い雲" }, d_cloud: { ko: "그림 5개를 가려요. 옆 그림을 없애면 사라져요.", en: "Hides 5 pictures. Clear a picture next to it to remove it.", "zh-Hans": "遮住5个图案。消除旁边的图案就会消失。", "zh-Hant": "遮住5個圖案。消除旁邊的圖案就會消失。", ja: "絵を5個かくします。となりの絵を消すと消えます。" },
    n_wind: { ko: "장난바람", en: "Playful Wind", "zh-Hans": "调皮的风", "zh-Hant": "調皮的風", ja: "いたずら風" }, d_wind: { ko: "그림 8개의 자리가 뒤섞여요.", en: "Shuffles 8 pictures.", "zh-Hans": "打乱8个图案的位置。", "zh-Hant": "打亂8個圖案的位置。", ja: "絵が8個入れかわります。" },
    n_ice: { ko: "얼음", en: "Ice", "zh-Hans": "冰块", "zh-Hant": "冰塊", ja: "氷" }, d_ice: { ko: "옆 그림을 없애면 녹아요.", en: "Clear a picture next to it to melt it.", "zh-Hans": "消除旁边的图案即可融化。", "zh-Hant": "消除旁邊的圖案即可融化。", ja: "となりの絵を消すととけます。" },
    n_vine: { ko: "덩굴", en: "Vines", "zh-Hans": "藤蔓", "zh-Hant": "藤蔓", ja: "ツタ" }, d_vine: { ko: "옆 그림을 없애면 사라져요. 그냥 두면 점점 번져요.", en: "Clear a picture next to it to remove it. If you leave it, it keeps spreading.", "zh-Hans": "消除旁边的图案就会消失。不处理会越长越多。", "zh-Hant": "消除旁邊的圖案就會消失。不處理會越長越多。", ja: "となりの絵を消すと消えます。そのままにすると広がっていきます。" },
    h_stuck: { ko: "이을 짝이 없으면 그림이 저절로 섞여요.", en: "If no pair can be linked, the pictures shuffle by themselves.", "zh-Hans": "没有可连接的图案时会自动打乱。", "zh-Hant": "沒有可連接的圖案時會自動打亂。", ja: "つなげる組がないときは、自動でまぜ直します。" }
  },
  create(ctx) {
  var day = ctx.day, T0 = 42, clk = 0, TL = [], hot = 0, W8 = R.W, H10 = R.H;
  var BAGIC = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#bbf7d0" stroke-width="5.2" stroke-linecap="round"/><path d="M11 16 Q4.6 22 5.199999999999999 32 Q6.0 40 11.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M37 16 Q43.4 22 42.8 32 Q42.0 40 36.5 43.5" fill="none" stroke="#713f12" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 12.5 V8 Q18.5 3.5 24 3.5 Q29.5 3.5 29.5 8 V12.5" fill="none" stroke="#bbf7d0" stroke-width="2.8" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V41 Q39 45 35 45 H13 Q9 45 9 41 Z" fill="#15803d" stroke="#bbf7d0" stroke-width="2.4" stroke-linejoin="round"/><rect x="13.5" y="30.5" width="21" height="11" rx="2.6" fill="#166534" stroke="#bbf7d0" stroke-width="2.1"/><path d="M17 34.5 H31" stroke="#bbf7d0" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M9 21 Q9 12 17 12 H31 Q39 12 39 21 V24 Q24 31 9 24 Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="2.2" stroke-linejoin="round"/><rect x="22" y="23" width="4" height="7" fill="#713f12"/><rect x="19.6" y="25" width="8.8" height="7.2" rx="1.3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/><rect x="22.5" y="27.3" width="3" height="2.6" fill="#78350f"/></svg>';
  var old = ctx.state && ctx.state.r === 1 ? ctx.state : null, S = old || Object.assign(R.fresh(day, ctx.board("deal")), { r: 1 });
  var end = ctx.ended === "clear" ? "win" : ctx.ended ? "lose" : "", tiles = [], at0 = {}; // tiles = 화면의 그림 · at0 = 칸 → 그림(누른 순간 바로 옮겨 적고, 움직임은 뒤따라간다)
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, out = function (q) { return 1 - Math.pow(1 - q, 3); }, io = function (q) { return q * q * (3 - 2 * q); }, back = function (q) { q -= 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };

  // ── 화면 틀
  var box = document.createElement("div"), u = function (n) { return "url(" + ctx.url(n) + ")"; };
  box.className = "w"; box.style.cssText = "--space:" + u("bg") + ";--go:" + u("btn_go") + ";--go-on:" + u("btn_go_on") + ";--win:" + u("btn_win") + ";--win-on:" + u("btn_win_on") + ";--off:" + u("btn_off") + ";--cell:" + u("cell_on") + ";--slot:" + u("slot") + ";--gold:" + u("gauge_gold") + ";--ic:" + u("ic");
  box.innerHTML = '<div class="st is-in"><canvas class="cv"></canvas><canvas class="cv"></canvas><div class="wh hidden"></div><div class="pz hidden"></div><div class="ov hidden"></div><div class="tray" aria-hidden="true"></div><div class="hp hidden"></div></div><div class="act"><button type="button" class="b is-in"></button><button type="button" class="b q" aria-label="' + ctx.t("help") + '">?</button></div>';
  ctx.root.append(box);
  var st = box.firstChild, act = box.lastChild, btn = act.firstChild, qb = act.lastChild, c1 = st.children[0], c2 = st.children[1], wh = st.children[2], pz = st.children[3], ov = st.children[4], tray = st.children[5], hp = st.children[6], g1 = c1.getContext("2d"), g = c2.getContext("2d");
  var tr = false, VW = 375, VH = 469, SW = 375, s = 1, mode = "", pre = {}, L = { moon: 0, dim: 0, rays: 0, line: [], fx: [], bits: [], gems: [], sel: null, aid: null, hint: null, prev: null, big: null, wind: null, stars: [], in0: -1, logo: 0 }, lastLink = 0, combo = 0, busy = 0, rew = [];

  // 그림 한 칸을 지금 배율에 맞춰 한 번만 만들어 둔다(먼저 4배로 키운 뒤 줄여 도트가 고르게)
  function cut(name, sx, sy, w, h, k) {
    var key = name + sx + "," + sy + "," + (k || 1), c = pre[key]; if (c) return c;
    var a = document.createElement("canvas"), q; a.width = w * 4; a.height = h * 4; q = a.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(ctx.img(name), sx, sy, w, h, 0, 0, w * 4, h * 4);
    c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * s * (k || 1))); c.height = Math.max(1, Math.round(h * s * (k || 1))); q = c.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(a, 0, 0, c.width, c.height); return (pre[key] = c);
  }
  var IC = { box: 0, wheel: 1, star: 2, cloud: 3, wind: 4, rain: 5, gem: 6, ice: 7, vine: 8 }, icon = function (n, k) { return cut("ic", IC[n] * 32, 0, 32, 32, k); };
  function white() { var c = pre.white; if (!c) { c = pre.white = document.createElement("canvas"); var t = cut("tiles", 0, 0, T0, T0), q; c.width = t.width; c.height = t.height; q = c.getContext("2d"); q.drawImage(t, 0, 0); q.globalCompositeOperation = "source-atop"; q.fillStyle = "#fffbe6"; q.fillRect(0, 0, c.width, c.height); } return c; }
  function XY(i) { var r = Math.floor(i / W8), c = i % W8; return rc(r, c); }
  function rc(r, c) { return tr ? [(VW - H10 * T0) / 2 + r * T0 + 21, (VH - W8 * T0) / 2 + c * T0 + 21] : [(VW - W8 * T0) / 2 + c * T0 + 21, (VH - H10 * T0) / 2 + r * T0 + 21]; }
  var tm = document.createElement("div"); tm.className = "rot-chip hidden"; st.appendChild(tm); tm.style.top = "1px";
  ctx.onSize(function (w, h) {
    // 세운 판 + 아래 버튼 · 눕힌 판 + 옆 버튼 · 눕힌 판 + 아래 버튼 가운데 그림이 가장 커지는 것(넉넉하면 세운 판)
    var wa = Math.min(w, (h - 58) * 0.8), wb = Math.min(h * 1.25, w - 78), wc = Math.min(w, (h - 58) * 1.25), k = wa / 375, lie = Math.max(wb, wc) / 469 > k * 1.08 && h < 430, row = lie && wb >= wc, bw = Math.floor(!lie ? wa : row ? wb : wc), bh = Math.floor(bw / (lie ? 1.25 : 0.8)); tr = lie;
    VW = tr ? 469 : 375; VH = tr ? 375 : 469; SW = bw; box.classList.toggle("is-row", row); st.style.width = bw + "px"; st.style.height = bh + "px"; act.style.width = (row ? Math.min(150, w - bw - 6) : bw) + "px"; act.classList.toggle("is-thin", row && w - bw - 6 < 110);
    var d = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); s = (bw * d) / VW; pre = {}; [c1, c2].forEach(function (c) { c.width = Math.round(bw * d); c.height = Math.round(bh * d); }); tiles.forEach(function (o) { var p = XY(o.i); o.x = p[0]; o.y = p[1]; }); L.bg = 0; place(); draw();
  });

  // ── 시간표: at(언제, 얼마나, 매번, 끝)
  function at(ms, d, f, done) { TL.push({ t0: clk + ms, d: Math.max(1, d), f: f, end: done }); }
  function tick(dt) {
    clk += dt; var n = 0; TL.slice().forEach(function (a) { if (clk < a.t0) return; var q = clamp((clk - a.t0) / a.d); if (a.f) a.f(q); if (q >= 1) { TL.splice(TL.indexOf(a), 1); if (a.end) a.end(); } n++; });
    hot -= dt; if (TL.length || L.fx.length || L.bits.length || L.wind) hot = 120; if (!n && hot < 0 && (tick.w = (tick.w || 0) + dt) < 60) return; tick.w = 0; draw();
    if (!busy && !end && ctx.started && !S.wind && !L.hint && clk - lastLink > 30000) hint(); // 30초 넘게 못 찾으면 이을 수 있는 짝 하나가 은은하게 반짝인다
  }
  // 제한 시간: 누를 수 있을 때만 흐른다(연출 · 도움말 · 멈춤에서는 멈춘다). 바람 방향 고르기는 판을 보며 고르므로 흐른다
  function over4() { S.end = "lose"; keep([]); lose(); }
  function hint() { var m = R.moves(S.B); if (m.length) { m = m[Math.floor(m.length / 2)]; L.hint = [at0[m[0]], at0[m[1]]]; } }

  // ── 그리기
  var FX = { gather: [79, 74, 10, 40, 37, 30], boom: [83, 81, 8, 41, 39, 50], fade: [77, 59, 12, 38, 42, 46], pillar: [73, 154, 14, 34, 144, 48], goal: [104, 104, 15, 52, 104, 45] };
  function fx(n, x, y, k) { if (L.fx.length > 6) L.fx.shift(); L.fx.push({ n: n, x: x, y: y, k: k || 1, t0: clk }); }
  function spr(n, i, x, y, k) { var a = FX[n], q = s * k * 1.35; g.imageSmoothingEnabled = false; g.drawImage(ctx.img("fx_" + n), i * a[0], 0, a[0], a[1], Math.round(x * s - a[3] * q), Math.round(y * s - a[4] * q), Math.round(a[0] * q), Math.round(a[1] * q)); g.imageSmoothingEnabled = true; }
  function pic(c, x, y, k, rot, al) { // 가운데 자리에
    if (al != null) g.globalAlpha = al; if (rot || (k && k !== 1)) { g.save(); g.translate(x * s, y * s); if (rot) g.rotate(rot); if (k && k !== 1) g.scale(k, k); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else g.drawImage(c, Math.round(x * s - c.width / 2), Math.round(y * s - c.height / 2)); if (al != null) g.globalAlpha = 1;
  }
  function back0() { // 도서관: 판이 놓인 동안은 어둡게, 비워지면 달빛이 든다
    var im = ctx.img("bg"), w = c1.width, h = c1.height, iw = 192, ih = tr ? 154 : 240, ix = 0; g1.imageSmoothingEnabled = false; g1.globalAlpha = 1; g1.drawImage(im, ix, 0, iw, ih, 0, 0, w, h); var k = 0.42 * (1 - L.moon); if (k > 0.01) { g1.fillStyle = "rgba(8,5,14," + k.toFixed(3) + ")"; g1.fillRect(0, 0, w, h); }
    if (L.moon > 0.02) { var G = g1.createLinearGradient(w * 0.5, h * 0.2, w * 0.62, h * 0.9); G.addColorStop(0, "rgba(190,220,255," + 0.34 * L.moon + ")"); G.addColorStop(1, "rgba(190,220,255,0)"); g1.fillStyle = G; g1.beginPath(); g1.moveTo(w * 0.36, h * 0.24); g1.lineTo(w * 0.64, h * 0.24); g1.lineTo(w * 0.94, h); g1.lineTo(w * 0.34, h); g1.fill(); }
  }
  function ring(x, y, col, w, k) { var r = 20 * (k || 1); g.strokeStyle = col; g.lineWidth = w * s; g.beginPath(); if (g.roundRect) g.roundRect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s, 7 * s); else g.rect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s); g.stroke(); }
  function glow(x, y, r, col, a) { var G = g.createRadialGradient(x * s, y * s, 2 * s, x * s, y * s, r * s); G.addColorStop(0, "rgba(" + col + "," + a + ")"); G.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = G; g.fillRect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s); }
  function tile(o, x, y, al) {
    var k = o.k, n = o.n, big = k !== 1 || o.rot, a = o.a * al; if (a <= 0) return; g.globalAlpha = a; y += o.dy;
    if (!big) { g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(Math.round((x - 18) * s), Math.round((y - 15) * s), Math.round(39 * s), Math.round(38 * s)); }
    pic(cut("tiles", (n - 1) * T0, o.g ? T0 : 0, T0, T0), x, y, k, o.rot);
    if (n > R.PLAIN) { var t = clk / 1000 + o.id * 0.7, hop = n === R.BOX ? Math.max(0, Math.sin(t * 7)) * (t % 2.6 < 0.9 ? 3 : 0) : 0; pic(icon(n === R.BOX ? "box" : n === R.WHEEL ? "wheel" : "star"), x, y - 2 - hop * k, k, n === R.WHEEL ? (t * 1.6) : n === R.STAR ? (Math.sin(t * 3) * 0.12) : hop ? Math.sin(t * 28) * 0.07 : o.rot); }
    if (o.c) { var ck = k * (o.cs == null ? 1 : o.cs); if (o.ca == null || o.ca > 0) { g.globalAlpha = a * (o.ca == null ? 1 : o.ca); pic(cut("cover", (o.c - 1) * T0, 0, T0, T0), x, y + (o.cy || 0), ck, o.rot); g.globalAlpha = a; } }
    if (o.g) { var sw = (clk / 1400 + o.id * 0.3) % 1.6; if (sw < 1) { g.save(); g.beginPath(); g.rect((x - 17) * s, (y - 17) * s, 34 * s, 32 * s); g.clip(); g.globalAlpha = 0.55 * a; g.fillStyle = "#fff"; g.beginPath(); var sx = (x - 34 + sw * 68) * s; g.moveTo(sx, (y - 18) * s); g.lineTo(sx + 7 * s, (y - 18) * s); g.lineTo(sx - 5 * s, (y + 16) * s); g.lineTo(sx - 12 * s, (y + 16) * s); g.fill(); g.restore(); } }
    if (o.fl > 0) pic(white(), x, y, k, o.rot, clamp(o.fl) * a);
    g.globalAlpha = 1;
  }
  function gemrow(o) { if (!o.gems) return; var w = o.gems * 8 + 5, x = o.x, y = o.y + o.dy + 17; g.fillStyle = "#7a3c00"; g.fillRect((x - w / 2 - 1) * s, (y - 7) * s, (w + 2) * s, 14 * s); g.fillStyle = "#1b1240"; g.fillRect((x - w / 2) * s, (y - 6) * s, w * s, 12 * s); for (var i = 0; i < o.gems; i++) pic(icon("gem", 0.46), x + (i - (o.gems - 1) / 2) * 8, y); }
  function draw() {
    if (!c1.width) return; if (L.bg !== L.moon + 1) { back0(); L.bg = L.moon + 1; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c2.width, c2.height); g.imageSmoothingEnabled = true;
    if (L.logo) return logo();
    var P = L.prev, puls = 0.6 + 0.4 * Math.sin(clk / 160);
    [L.hint, L.aid].forEach(function (p, j) { if (p) p.forEach(function (o) { if (!o.dead) glow(o.x, o.y, j ? 40 : 34, j ? "255,214,90" : "255,240,190", j ? 0.9 : 0.55 * puls); }); });
    if (P) tiles.forEach(function (o) { if (!o.dead) tile(o, o.x, o.y, 0.26); });
    var top = []; tiles.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (o) { if (o.k !== 1 || o.rot || o.dy < -4 || o === L.sel || (o.g && !P)) return top.push(o); var p = P && P[o.id]; if (P && !o.dead) tile(o, p ? p[0] : o.x, p ? p[1] : o.y, 0.92); else tile(o, o.x, o.y, 1); });
    if (L.hint && !L.hint[0].dead) L.hint.forEach(function (o) { ring(o.x, o.y - 1, "rgba(255,232,140," + (0.95 * puls).toFixed(2) + ")", 3); });
    if (L.aid) { if (L.aid.path) { g.globalAlpha = 0.65 + 0.3 * puls; cord(L.aid.path, 1, 4, clk / 40); g.globalAlpha = 1; } L.aid.forEach(function (o) { ring(o.x, o.y - 1, "#fff3b0", 3); }); }
    L.line.forEach(function (l) { g.globalAlpha = l.a; cord(l.p, l.q, 0, 0, l.hot); g.globalAlpha = 1; });
    top.forEach(function (o) { if (o.g && !o.dead) { glow(o.x, o.y, 42, "255,206,70", 0.75 + 0.25 * puls); } tile(o, o.x, o.y, 1); if (o.g && !o.dead) { ring(o.x, o.y + o.dy - 1, "#7a3c00", 5, o.k * 1.02); ring(o.x, o.y + o.dy - 1, "#ffd84a", 3, o.k * 1.02); gemrow(o); } if (o === L.sel) ring(o.x, o.y + o.dy - 1, "#fff", 3, o.k); });
    L.bits.forEach(function (b) { var t = (clk - b.t0) / 1000; g.globalAlpha = clamp(1.6 - t * 3.2); g.fillStyle = b.c; var z = b.z * s; g.fillRect((b.x + b.vx * t) * s - z / 2, (b.y + b.vy * t + 260 * t * t) * s - z / 2, z, z); }); g.globalAlpha = 1; L.bits = L.bits.filter(function (b) { return clk - b.t0 < 480; });
    if (L.dim) { g.fillStyle = "rgba(6,4,14," + L.dim.toFixed(3) + ")"; g.fillRect(0, 0, c2.width, c2.height); }
    if (L.gust) for (var i = 0; i < 10; i++) { var q = ((clk - L.gust.t0) / 380 + i * 0.37) % 1, v = L.gust.v, al = q * 1.3 - 0.15, a = v[0] ? [(v[0] > 0 ? al : 1 - al) * VW, ((i * 97) % 100) / 100 * VH] : [((i * 97) % 100) / 100 * VW, (v[1] > 0 ? al : 1 - al) * VH]; g.globalAlpha = Math.sin(q * Math.PI) * 0.8; g.fillStyle = i % 3 ? "#bfe3ff" : "#fff"; g.fillRect(a[0] * s, a[1] * s, (v[0] ? 46 : 2.5) * s, (v[0] ? 2.5 : 46) * s); } g.globalAlpha = 1;
    if (L.swirl) { var w = L.swirl; pic(icon("wind", 3), w.x, w.y, w.k, -clk / 130, w.a); }
    L.stars.forEach(function (p) { for (var j = 9; j > 0; j--) { var e = p.f(clamp(p.q - j * 0.035)); g.globalAlpha = p.a * (1 - j / 10) * 0.8; g.fillStyle = j % 2 ? "#ffd35c" : "#fff3b0"; var z = (6 - j * 0.5) * s; g.fillRect(e[0] * s - z / 2, e[1] * s - z / 2, z, z); } var c = p.f(p.q); pic(icon("star"), c[0], c[1], p.k || 0.9, clk / 200 * (p.spin || 0), p.a); });
    if (L.rays) rays(L.rx, L.ry, L.rays, L.rc);
    if (L.big) { var b = L.big; if (b.goal != null) spr("goal", b.goal, b.x, b.y, 1.25); else pic(b.n === "box" ? (b.open ? cut("chest_open", 0, 0, 23, 26, 4) : cut("chest", 0, 0, 22, 23, 4)) : icon(b.n, 3), b.x, b.y, b.k, b.rot || 0, b.a == null ? 1 : b.a); }
    L.fx = L.fx.filter(function (f) { var q = Math.floor((clk - f.t0) / FX[f.n][5]); if (q >= FX[f.n][2]) return false; if (q >= 0) spr(f.n, q, f.x, f.y, f.k); return true; });
    if (S.wind && !wh.classList.contains("hidden")) { var m = [VW / 2, VH / 2]; glow(m[0], m[1], 74, "12,8,30", 0.95); pic(icon("wheel", 1.9), m[0], m[1], 1, clk / (L.prev ? 90 : 260)); }
  }
  function cord(p, q, dash, off, hotk) { // 짝을 잇는 빛 끈: 처음부터 q만큼
    var P = p.map(function (a) { return rc(a[0], a[1]); }), len = 0, i, d; for (i = 1; i < P.length; i++) len += Math.abs(P[i][0] - P[i - 1][0]) + Math.abs(P[i][1] - P[i - 1][1]); var left = len * q, o = [P[0]];
    for (i = 1; i < P.length && left > 0; i++) { d = Math.abs(P[i][0] - P[i - 1][0]) + Math.abs(P[i][1] - P[i - 1][1]); var z = Math.min(1, left / d); o.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * z, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * z]); left -= d; }
    g.lineCap = g.lineJoin = "round"; g.setLineDash(dash ? [dash * 2 * s, dash * 2 * s] : []); g.lineDashOffset = -off * s; [["#5a2800", 9], [hotk > 3 ? "#ff8a2b" : "#ffbe32", 6], ["#fffad2", 2.4]].forEach(function (c) { g.strokeStyle = c[0]; g.lineWidth = c[1] * s; g.beginPath(); o.forEach(function (a, j) { g[j ? "lineTo" : "moveTo"](a[0] * s, a[1] * s); }); g.stroke(); }); g.setLineDash([]);
    if (q < 1 && !dash) { var e = o[o.length - 1]; glow(e[0], e[1], 16, "255,250,210", 0.95); }
  }
  function rays(x, y, a, col) { g.save(); g.translate(x * s, y * s); g.rotate(clk / 4200); for (var j = 0; j < 12; j++) { var t = (j * Math.PI) / 6, w = j % 2 ? 0.09 : 0.16, r = (j % 2 ? 190 : 250) * s, G = g.createRadialGradient(0, 0, 10 * s, 0, 0, r); G.addColorStop(0, "rgba(" + (col || "255,226,140") + "," + 0.62 * a + ")"); G.addColorStop(1, "rgba(" + (col || "255,190,80") + ",0)"); g.fillStyle = G; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t - w) * r, Math.sin(t - w) * r); g.lineTo(Math.cos(t + w) * r, Math.sin(t + w) * r); g.fill(); } g.restore(); }
  function logo() { // 시작 전: 달빛 든 도서관에 그림들이 떠 있다
    var q = L.logo, l = [6, 18, 2, 19, 13, 20, 5]; l.forEach(function (n, i) { var a = (i - 3) * 0.3, r = VW * 0.62, x = VW / 2 + Math.sin(a) * r, y = VH * 0.63 + (1 - Math.cos(a)) * r * 0.7 + (Math.sin(clk / 520 + i * 0.9) * 5), k = i === 3 ? 1.75 : 1.45, o = { n: n, k: k, rot: a * 0.55, a: q, dy: 0, id: i, fl: 0 }; tile(o, x, y, 1); });
  }

  // ── 그림 늘어놓기 · 다시 맞추기
  var ids = 0;
  function mk(i, v) { var p = XY(i); return { id: ids++, i: i, n: R.K(v), g: R.G(v), gems: R.G(v) ? S.gold[R.G(v)].n : 0, c: R.C(v), x: p[0], y: p[1], dy: 0, k: 1, a: 1, rot: 0, fl: 0 }; }
  function lay() { tiles = []; at0 = {}; S.B.forEach(function (v, i) { if (v > 0) tiles.push((at0[i] = mk(i, v))); }); }
  function gone(o) { tiles = tiles.filter(function (t) { return t !== o; }); }
  function move(o, to, ms, d, arc, ease) { // 자리는 바로 바뀌고(누를 수 있게) 움직임은 나중에
    o.i = to; var tw = (o.tw = (o.tw || 0) + 1), x0, y0, p; at(ms, d, function (q) { if (o.tw !== tw) return; if (x0 == null) { x0 = o.x; y0 = o.y; } p = XY(to); q = (ease || out)(q); o.x = x0 + (p[0] - x0) * q; o.y = y0 + (p[1] - y0) * q; if (arc) o.dy = -arc * Math.sin(q * Math.PI); }, function () { if (o.tw === tw && arc) o.dy = 0; });
  }
  function remap(mv) { var m = mv.map(function (p) { return [at0[p[0]], p[1], p[0]]; }); m.forEach(function (p) { delete at0[p[2]]; }); m.forEach(function (p) { at0[p[1]] = p[0]; }); return m; }
  var COL = ["#fff6d6", "#ffd35c", "#e8a94a", "#fffdf2", "#c97b2a"];
  function burst(x, y, n, cols) { for (var i = 0; i < n; i++) { var a = (i / n) * 6.28 + x; L.bits.push({ x: x, y: y, vx: Math.cos(a) * (70 + (i % 3) * 38), vy: Math.sin(a) * 80 - 90, c: (cols || COL)[i % (cols || COL).length], z: 4 + (i % 3) * 2, t0: clk }); } while (L.bits.length > 12) L.bits.shift(); }
  function pop(o, ms, f) { // 튀어 올랐다가 하얗게 번쩍이며 사라진다
    o.dead = 1; at(ms, 95 * f, function (q) { o.k = 1 + 0.26 * back(q); o.dy = -15 * out(q); }); at(ms + 95 * f, 120 * f, function (q) { o.fl = Math.min(1, q * 2.4); o.k = 1.26 - 0.2 * q; o.dy = -15 - 5 * q; o.a = q < 0.6 ? 1 : 1 - (q - 0.6) * 2.5; }, function () { burst(o.x, o.y - 14, 6); gone(o); });
  }

  // ── 일어난 일 보여 주기. 짝을 잇는 것은 막지 않고, 큰 일은 끝날 때까지 누를 수 없다(누르면 빨리 지나간다)
  var SLOW = { box: 1, trap: 1, star: 1, rain: 1, wind: 1, gold: 1, cloud: 1, mix: 1, wheel: 1, blow: 1, end: 1 };
  function show(ev) {
    var t = 0, f = 1, slow = ev.some(function (e) { return SLOW[e.t]; }), hold = function (ms) { t += ms; }; if (slow) lock(1); L.hint = null;
    ev.forEach(function (e) {
      if (e.t === "link") {
        combo = clk - lastLink < 4000 ? Math.min(6, combo + 1) : 0; lastLink = clk; f = 1 - combo * 0.075; var a = at0[e.a], b = at0[e.b], l = { p: e.path, q: 0, a: 1, hot: combo }; delete at0[e.a]; delete at0[e.b]; a.dead = b.dead = 1; if (L.aid) L.aid = null;
        a.k = 1.08; b.k = 1.08; L.line.push(l); at(0, 150 * f, function (q) { l.q = io(q); }); at(150 * f + 90, 170 * f, function (q) { l.a = 1 - q; }, function () { L.line = L.line.filter(function (x) { return x !== l; }); }); pop(a, 130 * f, f); pop(b, 150 * f, f); L.mid = [(a.x + b.x) / 2, (a.y + b.y) / 2]; hold(230 * f);
      } else if (e.t === "open") e.at.forEach(function (p) { var o = at0[p[0]]; if (o) uncover(o, p[1], t); });
      else if (e.t === "slide") { remap(e.mv).forEach(function (m) { move(m[0], m[1], t, 190 * f); }); if (slow) hold(190); }
      else if (e.t === "less") tiles.forEach(function (o) { if (o.g === e.g && !o.dead) at(t, 1, null, function () { o.gems = e.n; burst(o.x + e.n * 4, o.y + 15, 3, ["#7dd3fc", "#38bdf8", "#e0f2fe"]); }); });
      else if (e.t === "gem") { var m0 = L.mid; at(t, 1, null, function () { fx("gather", m0[0], m0[1], 0.8); fly(e.r, m0[0], m0[1]); }); }
      else if (e.t === "box" || e.t === "trap") t = chest(e, t);
      else if (e.t === "wind") t = whirl(e, t);
      else if (e.t === "mix") t = remix(e, t);
      else if (e.t === "star" || e.t === "rain") t = starfall(e, t);
      else if (e.t === "gold") t = gild(e, t);
      else if (e.t === "cloud") { e.at.forEach(function (i, j) { var o = at0[i]; at(t + j * 90, 1, null, function () { o.c = R.CLOUD; o.ca = 0; }); at(t + j * 90, 420, function (q) { o.ca = Math.min(1, q * 2); o.cy = -60 * (1 - out(q)); o.cs = 1.25 - 0.25 * q; }, function () { o.cy = 0; o.cs = 1; { o.fl = 0.6; at(0, 160, function (q) { o.fl = 0.6 * (1 - q); }); } }); }); hold(e.at.length * 90 + 480); }
      else if (e.t === "vine") { var v = at0[e.at], r = at0[e.from]; at(t, 1, null, function () { v.c = R.VINE; v.cs = 0.2; }); at(t, 320, function (q) { v.cs = 0.2 + 0.8 * back(q); }); }
      else if (e.t === "wheel") at(t, 1, null, wheel);
      else if (e.t === "blow") { var d = VEC(e.d), g0 = { v: d, t0: 0 }; at(t, 1, null, function () { g0.t0 = clk; L.gust = g0; }); remap(e.mv).forEach(function (m) { move(m[0], m[1], t + 120, 300, 0, io); }); at(t + 520, 1, null, function () { L.gust = null; }); hold(540); }
      else if (e.t === "end") at(t + 120, 1, null, finish);
    });
    if (slow) { var last = ev[ev.length - 1].t; if (last !== "end" && last !== "wheel") at(t + 30, 1, null, function () { lock(0); lastLink = Math.max(lastLink, clk - 2500); }); }
  }
  function lock(on) { busy = on; c2.classList.toggle("is-busy", !!on); }
  function uncover(o, c, t) { at(t, 260, function (q) { o.ca = 1 - q; o.cy = c === R.CLOUD ? -16 * q : 0; o.cs = c === R.ICE ? 1 + 0.12 * q : 1 + 0.25 * q; }, function () { if (o.c === c) { o.c = 0; } o.ca = null; o.cy = 0; o.cs = 1; burst(o.x, o.y, 4, c === R.ICE ? ["#e0f5ff", "#7cc8fa"] : c === R.VINE ? ["#5fbf3a", "#b9e87a"] : ["#8b7bb0", "#c4b5fd"]); }); }
  function starfall(e, t) { // 별이 날아가 짝 위에 떨어지고, 그 짝이 사라진다
    var P = e.pairs, from = e.t === "star" ? L.mid : null; if (!P.length) return t; if (from) { L.big = null; at(t, 260, function (q) { L.big = { n: "star", x: from[0], y: from[1] - 20 * q, k: 0.5 + 0.35 * back(q), rot: q * 6.28 }; }, function () { L.big = null; fx("boom", from[0], from[1] - 20, 1); }); t += 260; }
    if (!from) { for (var j = 0; j < 7; j++) (function (j) { var x = ((j * 61 + 30) % 100) / 100 * VW, p = { q: 0, a: 0.8, k: 0.55, spin: 0, f: function (q) { return [x + 40 * (1 - q), -20 + (VH + 30) * q]; } }; at(t + j * 90, 460, function (q) { if (L.stars.indexOf(p) < 0) L.stars.push(p); p.q = q; }, function () { L.stars = L.stars.filter(function (z) { return z !== p; }); }); })(j); at(t, 200, function (q) { L.dim = 0.3 * q; }); t += 260; }
    P.forEach(function (p, i) { [0, 1].forEach(function (j) {
      var o = at0[p[j]], ms = t + i * 330 + j * 60; delete at0[p[j]]; o.dead = 1; var a = from ? [from[0], from[1] - 20] : [o.x + 60, -24], w = { q: 0, a: 1, spin: 1, k: 0.8, f: function (q) { return [a[0] + (o.x - a[0]) * q, a[1] + (o.y - a[1]) * q - (from ? 60 : 0) * Math.sin(q * Math.PI)]; } };
      at(ms, 380, function (q) { if (L.stars.indexOf(w) < 0) L.stars.push(w); w.q = io(q); }, function () { L.stars = L.stars.filter(function (z) { return z !== w; }); o.c = 0; o.fl = 1; fx("boom", o.x, o.y, 0.6); at(0, 180, function (q) { o.fl = 1 - q; }); }); pop(o, ms + 560, 1);
    }); });
    t += P.length * 330 + 860; at(t - 200, 200, function (q) { L.dim = Math.min(L.dim, 0.3 * (1 - q)); }); return t;
  }
  function gild(e, t) { // 금빛 기둥이 내려와 짝을 물들이고 보석이 붙는다
    at(t, 160, function (q) { L.dim = 0.4 * q; }); e.at.forEach(function (i, j) { var o = at0[i]; at(t + 160 + j * 240, 1, null, function () { fx("pillar", o.x, o.y + 20, 0.8); fx("gather", o.x, o.y, 0.8); }); at(t + 400 + j * 240, 260, function (q) { if (!o.g) { o.g = e.g; o.gems = 0; } o.fl = 1 - q; o.k = 1 + 0.4 * Math.sin(q * Math.PI); o.gems = Math.ceil(q * 5); }, function () { o.k = 1; o.fl = 0; o.gems = S.gold[e.g] ? 5 : o.gems; }); });
    at(t + 1050, 200, function (q) { L.dim = 0.4 * (1 - q); }); return t + 1200;
  }
  function chest(e, t) { // 두 그림 자리에서 큰 상자가 솟아 들썩이다 열린다 — 큰 것일수록 크게
    var m = L.mid || [VW / 2, VH / 2], c = [VW / 2, VH * 0.44], big = e.kind === "core12" ? 2 : e.kind === "core5" ? 1 : 0, bad = e.t === "trap", wait = 330 + big * 180;
    at(t, 280, function (q) { var o = out(q); L.dim = 0.5 * q; L.big = { n: "box", x: m[0] + (c[0] - m[0]) * o, y: m[1] + (c[1] - m[1]) * o - 40 * Math.sin(q * Math.PI), k: 0.35 + 0.65 * o }; });
    at(t + 280, wait, function (q) { L.big = { n: "box", x: c[0] + (Math.sin(q * wait / 13) * (1 + q * 3)), y: c[1], k: 1 + 0.08 * Math.sin(q * 18) * q, rot: Math.sin(q * wait / 21) * 0.05 * (1 + q)}; if (!bad) { L.rx = c[0]; L.ry = c[1]; L.rc = big === 2 ? "226,150,255" : ""; L.rays = q * (0.4 + big * 0.3); } });
    t += 280 + wait;
    if (bad) { at(t, 1, null, function () { fx("fade", c[0], c[1] - 10, 1.7); }); at(t, 260, function (q) { L.big = { n: "box", x: c[0], y: c[1] + 12 * q, k: 1 - 0.7 * q, a: 1 - q }; L.dim = 0.5 * (1 - q); }, function () { L.big = null; L.dim = 0; }); return t + 200; }
    at(t, 1, null, function () { L.big = { n: "box", open: 1, x: c[0], y: c[1], k: 1 }; fx("boom", c[0], c[1], 1.5 + big * 0.4); if (big) { fx("boom", c[0] - 90, c[1] - 50, 0.9); fx("boom", c[0] + 90, c[1] - 40, 0.9); } if (big > 1) { fx("pillar", c[0], c[1] + 60, 1.7); } prize(e.r, big); });
    if (big > 1) { at(t + 420, 1, null, function () { fx("boom", 70, 120, 1.1); fx("boom", VW - 70, 140, 1.1); }); at(t + 760, 1, null, function () { fx("boom", 100, VH - 110, 1); fx("boom", VW - 90, VH - 90, 1); }); }
    var stay = big > 1 ? 1700 : big ? 1150 : 820; at(t + stay, 220, function (q) { L.rays = L.rays * (1 - q); L.dim = 0.5 * (1 - q); if (L.big) L.big = { n: "box", open: 1, x: c[0], y: c[1], k: 1 - 0.4 * q, a: 1 - q }; }, function () { L.big = null; L.rays = 0; pz.classList.add("hidden"); fly(e.r, c[0], c[1] - 66); }); return t + stay + 260;
  }
  function prize(r, big) { if (!r || !r.length) return; pz.className = "pz is-" + big; pz.innerHTML = r.map(function (q) { return "<span>" + q.icon + "<b>" + (q.amount || 1).toLocaleString() + "</b></span>"; }).join(""); }
  function whirl(e, t) { // 회오리가 그림을 감아올려 돌리다가 새 자리에 내려놓는다
    var c = [VW / 2, VH / 2], w = { x: c[0], y: c[1], k: 0.2, a: 0 }, l = remap(e.mv); if (!l.length) return t; at(t, 1, null, function () { L.swirl = w; });
    at(t, 260, function (q) { w.k = 0.2 + 0.9 * out(q); w.a = 0.85 * q; L.dim = 0.25 * q; });
    l.forEach(function (m, j) { var o = m[0], a0 = (j / l.length) * 6.28, x0, y0; o.i = m[1]; o.tw = (o.tw || 0) + 1; at(t + 60, 900, function (q) { if (x0 == null) { x0 = o.x; y0 = o.y; } var z = Math.min(1, q * 2.6), a = a0 + q * 5.2, x = c[0] + Math.cos(a) * 92, y = c[1] + Math.sin(a) * 70, k = io(z); o.x = x0 + (x - x0) * k; o.y = y0 + (y - y0) * k; o.rot = Math.sin(q * 9 + j) * 0.5 * k; o.k = 1 + 0.12 * k; }, function () { var tw = o.tw, x1 = o.x, y1 = o.y, r1 = o.rot; at(j * 22, 260, function (q) { if (o.tw !== tw) return; var p = XY(m[1]), k = io(q); o.x = x1 + (p[0] - x1) * k; o.y = y1 + (p[1] - y1) * k; o.rot = r1 * (1 - q); o.k = 1.12 - 0.12 * q; o.dy = -14 * Math.sin(q * Math.PI); }, function () { o.k = 1; o.rot = 0; o.dy = 0; }); }); });
    at(t + 960, 260, function (q) { w.k = 1.1 + 0.4 * q; w.a = 0.85 * (1 - q); L.dim = 0.25 * (1 - q); }, function () { L.swirl = null; }); return t + 1440;
  }
  function remix(e, t) { // 막힘: 모두 가운데로 모였다가 새 자리로
    var l = remap(e.mv); if (!l.length) return t; var c = [VW / 2, VH / 2], w = { x: c[0], y: c[1], k: 0.3, a: 0 }; at(t, 1, null, function () { L.swirl = w; }); at(t, 420, function (q) { w.k = 0.3 + 1.1 * q; w.a = 0.7 * q; });
    var mv = {}; l.forEach(function (m) { mv[m[0].id] = 1; m[0].i = m[1]; }); l.forEach(function (m, j) { var o = m[0], tw = (o.tw = (o.tw || 0) + 1), x0, y0, a = j * 2.4, r = 14 + (j % 5) * 11, x1 = c[0] + Math.cos(a) * r, y1 = c[1] + Math.sin(a) * r; at(t + (j % 8) * 12, 380, function (q) { if (x0 == null) { x0 = o.x; y0 = o.y; } var k = io(q); o.x = x0 + (x1 - x0) * k; o.y = y0 + (y1 - y0) * k; o.k = 1 - 0.25 * k; o.rot = k * 0.6 * (j % 2 ? 1 : -1); }, function () { at(120 + (j % 10) * 14, 340, function (q) { if (o.tw !== tw) return; var p = XY(m[1]), k = out(q); o.x = x1 + (p[0] - x1) * k; o.y = y1 + (p[1] - y1) * k; o.k = 0.75 + 0.25 * k; o.rot = o.rot * (1 - q); }, function () { o.k = 1; o.rot = 0; }); }); });
    at(t + 640, 260, function (q) { w.a = 0.7 * (1 - q); w.k = 1.4 + 0.4 * q; }, function () { L.swirl = null; }); return t + 1120;
  }

  // ── 바람개비: 네 방향 단추. 한 번 = 옮겨질 모습 · 다시 = 정함
  var DIR = { L: [0, -1], R: [0, 1], U: [-1, 0], D: [1, 0] };
  function VEC(d) { return tr ? [DIR[d][0], DIR[d][1]] : [DIR[d][1], DIR[d][0]]; } // [가로, 세로]
  "LRUD".split("").forEach(function (d) { var b = document.createElement("button"); b.type = "button"; b.dataset.d = d; b.innerHTML = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M1 7h1V6h1V5h1V4h1V3h1V2h2v3h7v6H8v3H6v-1H5v-1H4v-1H3v-1H2V9H1z" fill="#180a02"/><path class="f" d="M2 7h1V6h1V5h1V4h1V3h1v3h7v4H7v3H6v-1H5v-1H4v-1H3V9H2z"/></svg>'; wh.appendChild(b); ctx.on(b, "click", function (e) { e.stopPropagation(); aim(d); }); ctx.on(b, "pointerenter", function (e) { if (e.pointerType === "mouse" && L.aim !== d) aim(d, 1); }); });
  function place() { [].forEach.call(wh.children, function (b) { var d = b.dataset.d, v = VEC(d), n = v[0] < 0 ? "L" : v[0] > 0 ? "R" : v[1] < 0 ? "U" : "D"; b.setAttribute("aria-label", ctx.t(n)); b.style.left = 50 + (v[0] * 78 / VW) * 100 + "%"; b.style.top = 50 + (v[1] * 78 / VH) * 100 + "%"; b.firstChild.style.transform = "rotate(" + { L: 0, U: 90, R: 180, D: 270 }[n] + "deg)"; }); }
  place();
  function wheel() { lock(0); L.aim = ""; L.prev = null; wh.classList.remove("hidden"); wh.classList.add("is-in"); set("dir"); [].forEach.call(wh.children, function (b) { b.classList.remove("on"); }); }
  function aim(d, peek) { // peek = 마우스를 올려 본 것(정해지지 않는다)
    if (!S.wind || busy) return; if (!peek && L.aim === d && !L.peek) { wh.classList.add("hidden"); L.prev = null; L.aim = ""; lock(1); set("aid"); return show(keep(R.blow(S, d, ctx.rand))); }
    L.aim = d; L.peek = !!peek; var m = {}; R.look(S, d).mv.forEach(function (p) { m[at0[p[0]].id] = XY(p[1]); }); L.prev = m; [].forEach.call(wh.children, function (b) { b.classList.toggle("on", b.dataset.d === d); });
  }

  // ── 누르기
  function hit(e) { var b = c2.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * VW, y = ((e.clientY - b.top) / b.height) * VH, r = null; tiles.forEach(function (o) { if (!o.dead && Math.abs(o.x - x) <= 21 && Math.abs(o.y - y) <= 21) r = o; }); return r; }
  function shiver(o) { var tw = (o.sh = (o.sh || 0) + 1), x0 = XY(o.i)[0]; at(0, 230, function (q) { if (o.sh === tw && !o.dead) o.x = x0 + Math.sin(q * 19) * 3.2 * (1 - q); }, function () { if (o.sh === tw && !o.dead) o.x = XY(o.i)[0]; }); }
  function unsel() { var o = L.sel; L.sel = null; if (o && !o.dead) { o.k = 1; o.dy = 0; } }
  ctx.on(c2, "pointerdown", function (e) {
    if (end || !ctx.started) return; if (busy) return; if (S.wind) return; var o = hit(e); if (!o) return unsel(); e.preventDefault();
    if (o === L.sel) return unsel(); if (o.c || R.C(S.B[o.i])) { shiver(o); return; }
    if (!L.sel) { L.sel = o; at(0, 110, function (q) { if (L.sel === o) { o.k = 1 + 0.1 * back(q); o.dy = -3 * q; } }); return; }
    var a = L.sel, ev = R.press(S, a.i, o.i, ctx.rand); unsel(); if (!ev) { shiver(a); shiver(o); return; }
    show(keep(ev));
  });
  function aid() { // 도움: 이을 수 있는 짝 하나를 길과 함께 보여 준다(이을 때까지 남아 있다)
    if (busy || S.wind || L.aid || S.help < 1) return; var m = R.moves(S.B); if (!m.length) return; var p = m.filter(function (q) { return R.G(S.B[q[0]]); })[0] || m.filter(function (q) { return R.K(S.B[q[0]]) > R.PLAIN; })[0] || m[Math.floor(m.length / 2)];
    S.help--; S.aid = p; ctx.save(S); unsel(); lit(p); set("aid"); L.aid.forEach(function (o) { fx("gather", o.x, o.y, 0.7); });
  }
  function lit(p) { L.aid = [at0[p[0]], at0[p[1]]]; L.aid.path = R.link(S.B, p[0], p[1]); L.hint = null; }

  // ── 정해진 것을 먼저 저장하고, 받을 보상을 알린 뒤에 보여 준다. 수량은 돌려받은 것만 쓴다
  function where(x, y) { return { x: st.offsetLeft + (x / VW) * SW, y: st.offsetTop + (y / VW) * SW }; }
  function keep(ev) { S.aid = null; ctx.save(S); ev.forEach(function (e) { if (e.kind) e.r = ctx.give(e.name, e.kind, { n: e.n, at: where(VW / 2, VH / 2) }) || []; }); if (S.end === "lose") ctx.fail(); return ev; }

  // ── 버튼 · 보상 비행(말판과 같은 것)
  function set(m) {
    tm.classList.toggle("hidden", m === "start");
    var h = m === "start" ? "<span>" + ctx.t("start") + '</span><i><img src="' + ctx.url("key") + '" alt="">1</i>' : m === "take" ? "<span>" + ctx.t("take") + "</span>" : m === "ok" ? "<span>" + ctx.t("ok") + "</span>" : m === "dir" ? "<span>" + ctx.t("dir") + "</span>" : m === "off" && end === "win" ? '<img src="' + ctx.url("ic_ok") + '" alt="' + ctx.t("clear") + '">' : "<span>" + ctx.t("aid") + "</span><i>" + S.help + "</i>";
    mode = m; btn.classList.toggle("is-gold", m === "take"); btn.disabled = m === "off" || m === "dir" || (m === "aid" && S.help < 1); if (btn.__h !== h) btn.innerHTML = btn.__h = h;
  }
  var sum = {}, off = null;
  function chip(w, ic) { var e = tray.querySelector('[data-w="' + w + '"]'); if (!e) { e = document.createElement("span"); e.dataset.w = w; e.className = "wait"; e.innerHTML = (w === "credit" ? ic : BAGIC) + "<b>0</b>"; tray.appendChild(e); sum[w] = 0; } return e; }
  function fly(list, x, y) {
    var k = 0; if (!tray.classList.contains("on") && !st.querySelector(".fly.is-got")) { tray.innerHTML = ""; sum = {}; }
    (list || []).forEach(function (q) {
      var w = q.type === "credit" ? "credit" : "bag", to = chip(w, q.icon), n = q.amount || 1, m = Math.min(3, n, Math.max(1, 12 - st.querySelectorAll(".fly").length));
      for (var j = 0; j < m; j++) (function (add) {
        var land = function () { to.className = ""; tray.classList.add("on"); sum[w] += add; to.lastChild.textContent = sum[w].toLocaleString(); to.animate([{ transform: "scale(1)" }, { transform: "scale(1.18, 0.88)" }, { transform: "scale(1)" }], { duration: 170 }); if (off) off(); off = ctx.after(900, function () { tray.classList.remove("on"); }); };
        var z = SW / VW, X = x * z - 14, Y = y * z - 14, tx = tray.offsetLeft + 5 + [].indexOf.call(tray.children, to) * 76, ty = tray.offsetTop + 5, dx = (k % 2 ? 1 : -1) * (12 + (k % 3) * 11), dy = -38 - (k % 3) * 9, e = document.createElement("div"), M = function (a, c, v) { return "translate(" + a + "px," + c + "px) scale(" + v + ")"; };
        e.className = "fly is-got"; e.innerHTML = q.icon; st.appendChild(e);
        e.animate([{ transform: M(X, Y, 0.3), easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" }, { transform: M(X + dx, Y + dy, 1.25), offset: 0.36, easing: "ease-in-out" }, { transform: M(X + dx, Y + dy + 5, 1.1), offset: 0.5, easing: "cubic-bezier(0.6, 0, 0.9, 0.5)" }, { transform: M(tx, ty, 0.75) }], { duration: 640, delay: k * 45, fill: "both" }).onfinish = function () { e.remove(); land(); }; k++;
      })(Math.floor((n * (j + 1)) / m) - Math.floor((n * j) / m));
    });
  }

  // ── 끝: 판이 비면 달빛이 들고, 남은 도움이 코어가 되고, 큰 상자가 떨어져 열린다
  function finish() {
    lock(1); var t = 0, c = [VW / 2, VH * 0.66]; tiles = []; set("aid"); btn.disabled = true;
    at(0, 700, function (q) { L.moon = Math.round(io(q) * 24) / 24; }); t = 420;
    at(t, 340, function (q) { var y = q < 0.62 ? 1 - Math.pow(q / 0.62, 2) : Math.sin(((q - 0.62) / 0.38) * Math.PI) * 0.09; L.dim = 0.45 * q; L.big = { goal: 0, x: c[0], y: c[1] + 60 - y * 320 }; }, function () { fx("boom", c[0], c[1] + 40, 1.6); });
    at(t + 480, 680, function (q) { L.big = { goal: Math.min(14, 1 + Math.floor(q * 14)), x: c[0], y: c[1] + 60 }; L.rx = c[0]; L.ry = c[1]; L.rc = ""; L.rays = clamp(q * 1.6); });
    at(t + 700, 1, null, function () { fx("boom", 70, 150, 1); fx("boom", VW - 64, 130, 1); }); at(t + 820, 1, null, win); at(t + 1300, 1, null, function () { lock(0); });
  }
  function win() {
    end = "win"; if (reveal("core5", VW / 2, VH * 0.66 - 10, VW / 2, VH * 0.36, VW)) { fx("pillar", L.big.x, L.big.y, 1.7); fx("boom", L.big.x, L.big.y - 70, 2); }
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
  function shown() { L.moon = 1; L.dim = 0.45; L.rays = 1; L.rx = VW / 2; L.ry = VH * 0.66; L.big = { goal: 14, x: VW / 2, y: VH * 0.66 + 60 }; tiles = []; } // 이미 끝난 판을 다시 열었을 때
  function take() { var a = st.getBoundingClientRect(), p = [].map.call(ov.querySelectorAll(".rew>span"), function (e) { var b = e.getBoundingClientRect(); return [((b.left - a.left + 16) / SW) * VW, ((b.top - a.top + b.height / 2) / SW) * VW]; }); ov.classList.add("hidden"); rew.forEach(function (r, i) { fly([r], p[i][0], p[i][1]); }); set("off"); ctx.done(); }
  function lose() { lock(1); ctx.fail(); end = "lose"; L.dim = 0.5; set("ok"); ctx.lost(ov, "why", btn); }

  // ── 시작: 그림이 줄마다 내려앉는다
  function begin(first) {
    lay(); L.logo = 0; lastLink = clk; set("aid"); if (S.end === "lose") return lose(); if (S.end) return finish(); if (S.wind) { return wheel(); } if (S.aid && at0[S.aid[0]] && at0[S.aid[1]]) lit(S.aid); 
    lock(1); tiles.forEach(function (o) { var d = first ? Math.floor(o.i / W8) * 55 + (o.i % W8) * 18 : 0; o.a = 0; at(d, 280, function (q) { o.a = Math.min(1, q * 3); o.dy = -46 * (1 - back(q)); o.k = 1; }, function () { o.dy = 0; }); }); at(first ? 900 : 300, 1, null, function () { lock(0); lastLink = clk; }); if (first) { L.moon = 1; at(0, 600, function (q) { L.moon = Math.round((1 - q) * 24) / 24; }); }
  }
  function start() { if (!ctx.start()) return; ctx.save(S); begin(true); }

  // ── 도움말
  function help(on) {
    hp.classList.toggle("hidden", !on); if (!on) return; var row = function (k, i) { return '<div><u style="background-position:-' + i * 48 + 'px 0"></u><span><b>' + ctx.t("n_" + k) + "</b>" + ctx.t("d_" + k) + "</span></div>"; }, D = R.DAY[day - 1];
    hp.innerHTML = "<header>" + ctx.t("help") + '<button type="button" aria-label="' + ctx.t("close") + '"></button></header><p>' + ctx.t("h_top", { n: R.LIMIT }) + "</p><p>" + ctx.t("h_aid") + "</p>" + "<div><img src='" + ctx.url("goal") + "' alt=''><span><b>" + ctx.t("n_clear") + "</b>" + ctx.t("d_clear") + "<br>" + ctx.t("d_clear_core") + "</span></div>" + (D.ice ? row("ice", 7) : "") + (D.vine ? row("vine", 8) : "") + "<h4>" + ctx.t("h_sp") + "</h4>" + row("box", 0) + row("wheel", 1) + row("star", 2) + "<h4>" + ctx.t("h_ev") + "</h4>" + row("gold", 6) + row("rain", 5) + row("cloud", 3) + row("wind", 4) + '<p style="margin-top:8px">' + ctx.t("h_stuck") + "</p>"; hp.scrollTop = 0; [].forEach.call(hp.querySelectorAll("p,div>span"), function (e) { var n = e.lastChild, i; if (!n || n.nodeType !== 3 || n.data.length < 9) return; i = document.createElement("span"); i.style.whiteSpace = "nowrap"; i.textContent = n.data.slice(-4); n.data = n.data.slice(0, -4); e.appendChild(i); }); /* 마지막 줄에 한 글자만 남지 않게 끝 네 글자는 붙여 둔다 */ hp.querySelector("button").onclick = function () { help(false); };
  }
  ctx.on(qb, "click", function () { help(hp.classList.contains("hidden")); });
  ctx.on(btn, "click", function () { if (mode === "start") start(); else if (mode === "aid") aid(); else if (mode === "take") take(); else if (mode === "ok") ctx.next(); });

  if (end) { if (end === "win") { shown(); title(""); } else { lay(); L.dim = 0.5; } if (end === "win") set("off"); else { set("ok"); ctx.lost(ov, "why", btn); } }
  else if (!ctx.started) { L.logo = 1; L.moon = 1; set("start"); } else { if (!old) ctx.save(S); begin(!old); }
  ctx.limit(S, { ms: R.LIMIT * 60000, el: tm, up: over4, live: function () { return !busy && !end && !S.end && (mode === "aid" || mode === "dir") && hp.classList.contains("hidden"); } }); // 연출 · 고르는 창 · 도움말 · 멈춤에서는 흐르지 않는다
  ctx.frame(tick); ctx.after(900, function () { st.classList.remove("is-in"); btn.classList.remove("is-in"); }); draw();
  var forced = false; return { force: function (k) { if (end || forced) return; forced = true; TL = []; L.fx = []; L.stars = []; L.swirl = L.gust = L.prev = L.sel = null; wh.classList.add("hidden"); pz.classList.add("hidden"); if (k === "clear") { finish(); } else lose(); } };
  }
});
})();
