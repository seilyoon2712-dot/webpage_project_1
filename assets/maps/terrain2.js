// 맵 지형 조합기 v2 — 맵마다 다른 배치 프로필(지형 모양 · 비율 · 장식 분포)
// 공통: 맵 번호 고정 시드 · Wang 코너(기본 G + 지형 A/B/C) · 장식은 프로필 규칙대로
(function () {
  function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function noise2(seed, gw, gh) { const r = rng(seed), g = []; for (let i = 0; i < (gw + 2) * (gh + 2); i++) g.push(r()); const s = (t) => t * t * (3 - 2 * t);
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = s(x - xi), fy = s(y - yi), W = gw + 2, at = (i, j) => g[Math.min(gh + 1, Math.max(0, j)) * W + Math.min(gw + 1, Math.max(0, i))];
      return (at(xi, yi) * (1 - fx) + at(xi + 1, yi) * fx) * (1 - fy) + (at(xi, yi + 1) * (1 - fx) + at(xi + 1, yi + 1) * fx) * fy; }; }
  function fbm(seed, gw, gh) { const a = noise2(seed, gw, gh), b = noise2(seed + 7, gw * 2, gh * 2), c = noise2(seed + 13, gw * 4, gh * 4); return (x, y) => a(x * gw, y * gh) * 0.55 + b(x * gw * 2, y * gh * 2) * 0.3 + c(x * gw * 4, y * gh * 4) * 0.15; }

  // 모양 함수: (u,v) → 값(클수록 그 지형). 비율은 분위수로 맞춘다
  const SHAPES = {
    blob: (r, p) => { const f = fbm(r() * 1e6 | 0, p.fx || 3, p.fy || 2); return (u, v) => f(u, v); },
    river: (r, p) => { // 굽이치는 띠. axis 'x' = 가로로 흐름
      const ph = r() * 6.28, w = p.waves || 1.5, amp = p.amp || 0.18, c0 = p.at ?? 0.5, n = fbm(r() * 1e6 | 0, 6, 4);
      return (u, v) => { const [s, t] = p.axis === "y" ? [v, u] : [u, v]; const c = c0 + amp * Math.sin(ph + s * 6.28 * w) + (n(u, v) - 0.5) * 0.12; return -Math.abs(t - c); }; },
    rivers: (r, p) => { const fs = []; for (let k = 0; k < (p.n || 2); k++) fs.push(SHAPES.river(r, { ...p, at: 0.2 + r() * 0.6, waves: (p.waves || 1.2) * (0.7 + r() * 0.6) })); return (u, v) => Math.max(...fs.map((f) => f(u, v))); },
    ring: (r, p) => { const cx = p.cx ?? 0.7, cy = p.cy ?? 0.5, r0 = p.r0 || 0.3, n = fbm(r() * 1e6 | 0, 5, 3), asp = 40 / 23;
      return (u, v) => { const d = Math.hypot((u - cx) * asp, v - cy); return -Math.abs(d - r0) + (n(u, v) - 0.5) * (p.wob ?? 0.08); }; },
    rings: (r, p) => { const fs = (p.r || [0.2, 0.4]).map((r0) => SHAPES.ring(r, { ...p, r0 })); return (u, v) => Math.max(...fs.map((f) => f(u, v))); },
    craters: (r, p) => { const cs = []; for (let k = 0; k < (p.n || 8); k++) cs.push([r(), r(), (p.rmin || 0.04) + r() * ((p.rmax || 0.12) - (p.rmin || 0.04))]); const asp = 40 / 23, n = fbm(r() * 1e6 | 0, 6, 4);
      return (u, v) => Math.max(...cs.map(([x, y, rr]) => 1 - Math.hypot((u - x) * asp, v - y) / rr)) + (n(u, v) - 0.5) * 0.25; },
    rooms: (r, p) => { const gx = p.gx || 6, gy = p.gy || 4, cells = []; for (let i = 0; i < gx * gy; i++) cells.push(r()); const n = fbm(r() * 1e6 | 0, 8, 5);
      // 12-16 기획(맵 정리 ③) · 선택 값 — jit: 방 크기 ±비율 · drop: 빼는 방 비율 · stagger: 홀수 줄 반 칸 어긋남. 안 주면 종전과 같다
      const jit = p.jit || 0, drop = p.drop || 0, stg = p.stagger ? 0.5 : 0, sz = [], dr = [];
      if (jit || drop) for (let i = 0; i < gx * gy; i++) { sz.push(1 + jit * (r() * 2 - 1)); dr.push(r() < drop); }
      return (u, v) => { const cj = Math.min(gy - 1, Math.floor(v * gy)), uu = u * gx + (cj % 2 ? stg : 0), ci = Math.min(gx - 1, Math.max(0, Math.floor(uu))), fu = uu - Math.floor(uu), fv = v * gy - cj, m = Math.min(fu, 1 - fu, fv, 1 - fv), q = cj * gx + ci;
        if (dr.length && dr[q]) return -1 + (n(u, v) - 0.5) * 0.05;
        const mg = sz.length ? 0.5 - 0.32 * sz[q] : 0.18;
        return cells[q] + (m > mg ? 0.5 : 0) + (n(u, v) - 0.5) * 0.05; }; },
    grid: (r, p) => { const sx = p.sx || 5, sy = p.sy || 3, ox = r(), oy = r(); // 직교 도로망
      // 12-16 선택 값 — stagger: 줄마다 세로 길을 어긋나게(0~1 비율) · drop: 끊는 길 토막 비율. 안 주면 종전과 같다
      const st = p.stagger || 0, drop = p.drop || 0, rowOff = [], cut = {};
      if (st || drop) { for (let k = 0; k < sy + 2; k++) rowOff.push((r() - 0.5) * st); for (let k = 0; k < (sx + 2) * (sy + 2) * 2; k++) cut[k] = r() < drop; }
      return (u, v) => { const vy = v * sy + oy, cj = Math.floor(vy), off = rowOff.length ? rowOff[cj % rowOff.length] : 0, ux = u * sx + ox + off, ci = Math.floor(ux);
        let a = Math.abs((ux % 1) - 0.5), b = Math.abs(((vy % 1) + 1) % 1 - 0.5);
        if (drop) { if (cut[((cj * (sx + 2) + ci) * 2) % ((sx + 2) * (sy + 2) * 2)]) a = 0; if (cut[((cj * (sx + 2) + ci) * 2 + 1) % ((sx + 2) * (sy + 2) * 2)]) b = 0; }
        return Math.max(a * (p.kx ?? 1), b * (p.ky ?? 1)); }; },
    frame: (r, p) => { const n = fbm(r() * 1e6 | 0, 5, 3); return (u, v) => -Math.min(u, 1 - u, (v) * 0.6, (1 - v) * 0.6) + (n(u, v) - 0.5) * (p.wob ?? 0.18); },
    streak: (r, p) => { const a = p.angle ?? 0.6, f = p.freq || 3, n = fbm(r() * 1e6 | 0, 4, 3); return (u, v) => Math.sin((u * Math.cos(a) + v * Math.sin(a)) * 6.28 * f + n(u, v) * 4) ; },
  };

  // o: {cols, rows, seed, divFrac, sets:{A,B,C:{img,meta,otherIs}}, layers:[{k:'A',shape,cover,region,...}], decos:[{img,w}], deco:{rate,mode,allow,scale,clumps}}
  window.buildTerrain2 = function (o) {
    const T = 32, C = o.cols, R = o.rows, seed = o.seed * 9973 + 17, rnd = rng(seed), div = o.divFrac ?? 0.44;
    const K = new Array((C + 1) * (R + 1)).fill("G");
    const inReg = (u, reg) => !reg || reg === "all" || (reg === "base" ? u <= div : u > div);
    for (const L of o.layers) {
      const f = SHAPES[L.shape](rng(seed + L.k.charCodeAt(0) * 131 + (L.salt || 0)), L);
      const vals = [], idx = [];
      for (let j = 0; j <= R; j++) for (let i = 0; i <= C; i++) { const u = i / C, v = j / R; if (!inReg(u, L.region)) continue; vals.push(f(u, v)); idx.push(j * (C + 1) + i); }
      const sorted = vals.slice().sort((a, b) => a - b), th = sorted[Math.floor(sorted.length * (1 - L.cover))];
      vals.forEach((x, q) => { if (x >= th && (L.over || K[idx[q]] === "G")) K[idx[q]] = L.k; });
    }
    const at = (i, j) => K[j * (C + 1) + i];
    // 외딴 1코너 지움 + 한 칸에 두 지형이 섞이면 기본으로(수렴까지)
    for (let j = 1; j < R; j++) for (let i = 1; i < C; i++) { const k = at(i, j); if (k === "G") continue; let s = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { if (at(i + a, j + b) === k) s++; }); if (!s) K[j * (C + 1) + i] = "G"; }
    for (let pass = 0; pass < 8; pass++) { let ch = 0;
      for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { const cs = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]], ks = new Set(cs.map(([a, b]) => at(a, b)).filter((k) => k !== "G"));
        if (ks.size > 1) { const keep = [...ks][0]; cs.forEach(([a, b]) => { if (at(a, b) !== "G" && at(a, b) !== keep) { K[b * (C + 1) + a] = "G"; ch++; } }); } }
      if (!ch) break; }
    const look = {}; for (const [key, st] of Object.entries(o.sets)) { look[key] = {}; st.meta.tileset_data.tiles.forEach((t) => { const c = t.corners, f = (x) => (x === st.otherIs ? 1 : 0); look[key][`${f(c.NW)}${f(c.NE)}${f(c.SW)}${f(c.SE)}`] = [st.img, t.bounding_box]; }); }
    const cv = document.createElement("canvas"); cv.width = C * T; cv.height = R * T; const g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    const baseSrc = Object.values(look).map((l) => l["0000"]).filter(Boolean);
    // 12-16 기획(맵 정리 ①) · 선택 값 deco.tile = { shift: ["G","A",…], flip: [...], blot, blotCell } — 안 주면 종전과 같다
    //  shift = 그 지형의 꽉 찬 칸을 타일 2×2 이음 그림에서 무작위 위치로 잘라 그림(무늬 위상이 칸마다 달라짐) · flip = 좌우 뒤집기 무작위
    //  (index.html은 프로필의 deco만 넘기므로 deco 안에 둔다)
    const TO = (o.deco && o.deco.tile) || {}, TV = {};
    for (const k of TO.shift || []) (TV[k] = TV[k] || {}).shift = true;
    for (const k of TO.flip || []) (TV[k] = TV[k] || {}).flip = true;
    const moC = new Map(), mosaic = (img, b) => { const key = img.src + b.x + "," + b.y; let m = moC.get(key); if (!m) { m = document.createElement("canvas"); m.width = m.height = T * 2; const mg = m.getContext("2d"); mg.imageSmoothingEnabled = false; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) mg.drawImage(img, b.x, b.y, b.width, b.height, x * T, y * T, T, T); moC.set(key, m); } return m; };
    const cellKey = []; // 칸마다 지형(장식 규칙용)
    for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
      const cs = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)], o2 = cs.find((k) => k !== "G");
      let src, rot = 0;
      if (!o2) { src = baseSrc[Math.floor(rnd() * baseSrc.length)]; rot = Math.floor(rnd() * 4); }
      else src = look[o2][cs.map((k) => (k === o2 ? 1 : 0)).join("")];
      if (!o2 || cs.every((k) => k === o2)) rot = o.noRotate ? 0 : Math.floor(rnd() * 4);
      cellKey.push(!o2 ? "G" : cs.every((k) => k === o2) ? o2 : "E"); // E = 경계
      const [img, b] = src;
      const full = cellKey[cellKey.length - 1], tv = TV[full];
      g.save(); g.translate(i * T + T / 2, j * T + T / 2); g.rotate((rot * Math.PI) / 2);
      if (tv && tv.flip && rnd() < 0.5) g.scale(-1, 1);
      if (tv && tv.shift) { const mo = mosaic(img, b), sx2 = Math.floor(rnd() * 8) * (T / 8), sy2 = Math.floor(rnd() * 8) * (T / 8); g.drawImage(mo, sx2, sy2, T, T, -T / 2, -T / 2, T, T); }
      else g.drawImage(img, b.x, b.y, b.width, b.height, -T / 2, -T / 2, T, T);
      g.restore();
    }
    // 12-16 기획(맵 정리 ①): 칸보다 큰(약 tile.blotCell칸) 밝기 얼룩 — 같은 타일이 되풀이될 때 격자감을 낮춘다. 안 주면 그리지 않는다
    if (TO.blot) { const bc = TO.blotCell || 5, bn = fbm(seed + 29, Math.max(2, Math.round(C / bc)), Math.max(2, Math.round(R / bc))), q = 8;
      for (let y = 0; y < R * T; y += q) for (let x = 0; x < C * T; x += q) { const v = (bn(x / (C * T), y / (R * T)) - 0.5) * 2; g.fillStyle = v > 0 ? `rgba(255,250,235,${(v * TO.blot).toFixed(3)})` : `rgba(0,6,16,${(-v * TO.blot * 1.4).toFixed(3)})`; g.fillRect(x, y, q, q); } }
    const sh = fbm(seed + 5, 2, 2), shA = o.shade ?? 1;
    for (let j = 0; j < R * 2; j++) for (let i = 0; i < C * 2; i++) { const v = sh(i / (C * 2), j / (R * 2)) - 0.5; g.fillStyle = v > 0 ? `rgba(255,240,200,${v * 0.18 * shA})` : `rgba(0,10,20,${-v * 0.35 * shA})`; g.fillRect(i * T / 2, j * T / 2, T / 2, T / 2); }
    // 장식
    const D = o.deco || {}, allow = new Set(D.allow || ["G"]), used = new Set(); let n = 0; const target = Math.floor(C * R * (D.rate ?? 0.1));
    const sp = D.spacing ?? 2, ck = (i, j) => cellKey[j * C + i], placed = [];
    const nearEdge = (i, j) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < C && y < R && ck(x, y) !== "G") return true; } return false; };
    const centers = []; for (let q = 0; q < (D.clumps || 7); q++) centers.push([rnd() * C, rnd() * R]);
    const pickCell = () => {
      if (D.mode === "clumps" || (D.mode === "mix" && rnd() < (D.mixClump ?? 0.5))) { const [cx, cy] = centers[Math.floor(rnd() * centers.length)], a = rnd() * 6.28, d = Math.abs((rnd() + rnd() + rnd() - 1.5)) * (D.spread || 4); return [Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d)]; }
      return [Math.floor(rnd() * C), Math.floor(rnd() * R)];
    };
    for (let tries = 0; tries < target * 40 && n < target; tries++) {
      const [i, j] = pickCell(); if (i < 0 || j < 0 || i >= C || j >= R) continue;
      if (!allow.has(ck(i, j))) continue;
      if (D.mode === "edges" && !nearEdge(i, j)) continue;
      if (D.mode === "mix" && D.edgeBias && !nearEdge(i, j) && rnd() < D.edgeBias) continue;
      let near = false; for (let dj = -sp; dj <= sp && !near; dj++) for (let di = -sp; di <= sp; di++) if (used.has(`${i + di},${j + dj}`)) { near = true; break; }
      if (near) continue;
      // 12-16 기획(맵 정리 ②) · 선택 값 — huntK: 사냥터(오른쪽) 받아들일 비율 · sameGap: 같은 장식끼리 띄울 칸 수. 안 주면 종전과 같다
      if (D.huntK != null && i / C > div && rnd() > D.huntK) continue;
      const pi = Math.floor(Math.pow(rnd(), D.bias ?? 1.2) * o.decos.length), pick = o.decos[pi];
      if (D.sameGap) { let same = false; for (const [x, y, q] of placed) if (q === pi && Math.abs(x - i) <= D.sameGap && Math.abs(y - j) <= D.sameGap) { same = true; break; } if (same) continue; }
      const sc = (D.scale || [1, 1]), k = sc[0] + rnd() * (sc[1] - sc[0]);
      const s = (pick.w * k) / Math.max(pick.img.width, pick.img.height), w = pick.img.width * s, h = pick.img.height * s;
      g.save(); g.translate(i * T + T / 2 + (rnd() - 0.5) * 12, j * T + T / 2 + (rnd() - 0.5) * 12); if (rnd() < 0.5) g.scale(-1, 1);
      if (!D.noShadow) { g.fillStyle = "rgba(0,0,0,0.22)"; g.beginPath(); g.ellipse(0, h * 0.28, w * 0.42, h * 0.16, 0, 0, Math.PI * 2); g.fill(); }
      g.drawImage(pick.img, -w / 2, -h / 2, w, h); g.restore();
      used.add(`${i},${j}`); placed.push([i, j, pi]); n++;
    }
    cv.__decoCount = n; cv.__cells = C * R; cv.__cover = ["A", "B", "C"].map((k) => +(K.filter((x) => x === k).length / K.length).toFixed(2));
    return cv;
  };
})();
