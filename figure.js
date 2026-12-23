// Draws an animated figure from a few poses per exercise.
// World units are roughly centimetres: x = where the standing figure faces, y = up, z = the figure's right.
// `pitch` turns the body in the x-y plane: 90 standing, 0 face down, 180 face up.

const TORSO = 52, NECK = 25, UPPER = 28, FORE = 27, THIGH = 42, SHIN = 41, FOOT = 16;
const SHOULDER = 17, HIP = 9;

/** Limb target relative to its own joint, in body axes: toward the head, toward the front, away from the midline. */
export const B = (up, front, out) => ({ body: [up, front, out] });
/** Limb target relative to its own joint, in world axes; `out` is mirrored for the left side. */
export const W = (x, y, out) => ({ world: [x, y, out] });

const rad = (d) => (d * Math.PI) / 180;
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(...a);
const unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * u) : a + (b - a) * u);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const LIMBS = [
  { hand: 'rh', pole: 're', side: 1, arm: true }, { hand: 'lh', pole: 'le', side: -1, arm: true },
  { hand: 'rf', pole: 'rk', side: 1 }, { hand: 'lf', pole: 'lk', side: -1 },
];
const PAIRS = { h: ['rh', 'lh'], f: ['rf', 'lf'], e: ['re', 'le'], k: ['rk', 'lk'] };
const NUMBERS = ['pitch', 'curl', 'lean', 'bend', 'roll', 'hr', 'nod', 'shr', 'tip'];
const DEFAULTS = {
  hip: [0, 90, 0], h: B(-54, 3, 4), f: [0, 7, 10], e: [-0.5, -1, 0.5], k: [0.1, 1, 0.1],
  ...Object.fromEntries(NUMBERS.map((n) => [n, 0])), pitch: 90,
};

// `h`, `f`, `e`, `k` set both sides at once; floor points get their z mirrored for the left.
function expand(layer) {
  const out = { ...layer };
  for (const [both, [right, left]] of Object.entries(PAIRS)) {
    if (!(both in layer)) continue;
    const v = layer[both];
    out[right] = layer[right] ?? v;
    out[left] = layer[left] ?? (Array.isArray(v) && (both === 'h' || both === 'f') ? [v[0], v[1], -v[2]] : v);
    delete out[both];
  }
  return out;
}
export const makePose = (...layers) => Object.assign({}, expand(DEFAULTS), ...layers.map(expand));

function axes(pitch, lean, roll) {
  const p = rad(pitch), l = rad(lean), r = rad(roll);
  const up = [Math.cos(p) * Math.cos(l), Math.sin(p) * Math.cos(l), Math.sin(l)];
  const front0 = [Math.sin(p), -Math.cos(p), 0];
  const right0 = cross(front0, up);
  return {
    up,
    front: add(front0.map((v) => v * Math.cos(r)), right0, Math.sin(r)),
    right: add(right0.map((v) => v * Math.cos(r)), front0, -Math.sin(r)),
  };
}
const toWorld = (ax, v, side) => add(add(ax.up.map((c) => c * v[0]), ax.front, v[1]), ax.right, v[2] * side);
const toBody = (ax, v, side) => [dot(v, ax.up), dot(v, ax.front), dot(v, ax.right) * side];

function trunk(p) {
  const pelvis = axes(p.pitch, p.lean, p.hr);
  const chest = axes(p.pitch - p.curl, p.lean + p.bend, p.roll);
  const waist = add(p.hip, pelvis.up, TORSO / 2);
  const top = add(waist, chest.up, TORSO / 2);
  const joint = (limb) => (limb.arm
    ? add(add(top, chest.right, SHOULDER * limb.side), chest.front, p.shr)
    : add(p.hip, pelvis.right, HIP * limb.side));
  return { pelvis, chest, waist, top, joint };
}

function offset(p, body, limb) {
  const t = p[limb.hand], ax = limb.arm ? body.chest : body.pelvis;
  if (t.body) return t.body;
  const v = Array.isArray(t) ? add(t, body.joint(limb), -1) : [t.world[0], t.world[1], t.world[2] * limb.side];
  return toBody(ax, v, limb.side);
}

// Which way the elbow or knee points: body axes by default, room axes when given as W().
function aim(p, body, limb) {
  const t = p[limb.pole];
  return t.world ? [t.world[0], t.world[1], t.world[2] * limb.side] : toWorld(limb.arm ? body.chest : body.pelvis, t, limb.side);
}

// Turns one direction into another at constant speed, so straight limbs swing instead of folding.
function swing(a, b, u) {
  const la = len(a), lb = len(b), ua = unit(a), ub = unit(b);
  const angle = Math.acos(clamp(dot(ua, ub), -1, 1));
  const l = mix(la, lb, u);
  if (angle < 0.01 || angle > 3.13) return unit(mix(ua, ub, u)).map((v) => v * l);
  const s = Math.sin(angle);
  return add(ua.map((v) => (v * Math.sin((1 - u) * angle)) / s), ub, Math.sin(u * angle) / s).map((v) => v * l);
}

// A limb follows the body as it turns, unless keeping its direction in the room is the shorter way (hands to the floor).
function travel(a, b, [axA, axB, ax], u, side) {
  const wa = toWorld(axA, a, side), wb = toWorld(axB, b, side);
  const cos = (p, q) => dot(unit(p), unit(q));
  return cos(wa, wb) > cos(a, b) ? swing(wa, wb, u) : toWorld(ax, swing(a, b, u), side);
}

// Two-bone limb: the middle joint bends toward `pole`; an out-of-reach target leaves the limb straight.
function bones(from, to, l1, l2, pole) {
  const v = add(to, from, -1), dir = unit(v);
  const d = clamp(len(v), Math.abs(l1 - l2) + 1, (l1 + l2) * 0.999);
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const side = unit(add(pole, dir, -dot(pole, dir)));
  return { mid: add(add(from, dir, along), side, out), end: add(from, dir, d), miss: Math.max(0, len(v) - l1 - l2) };
}

// The ankle keeps a neutral angle, except where the floor stops the toes. `tip` = 1 stands on tiptoe.
function toe(ankle, shin, ax, tip) {
  const s = toBody(ax, shin, 1);
  let v = toWorld(ax, [s[1], -s[0], s[2] * 0.3], 1).map((c) => c * FOOT);
  const low = mix(v[1], 1 - ankle[1], tip * clamp((32 - ankle[1]) / 12, 0, 1));
  const y = Math.max(low, 1 - ankle[1]);
  if (y !== v[1]) {
    const w = clamp((10 - ankle[1]) / 3, 0, 1);
    const ahead = add(ax.up, ax.front).map((c) => c * tip * 0.6); // on tiptoe, toes keep pointing where the body faces
    const flat = unit([v[0] / FOOT + shin[0] * w + ahead[0], 0, v[2] / FOOT + shin[2] * w + ahead[2]]);
    const r = Math.sqrt(Math.max(0, FOOT * FOOT - y * y));
    v = [flat[0] * r, y, flat[2] * r];
  }
  return add(ankle, v);
}

/** Joint positions `u` of the way from pose `a` to pose `b`. */
export function skeleton(a, b = a, u = 0) {
  const p = { hip: mix(a.hip, b.hip, u) };
  for (const n of NUMBERS) p[n] = mix(a[n], b[n], u);
  const body = trunk(p), bodyA = trunk(a), bodyB = trunk(b);
  const joints = { hip: p.hip, waist: body.waist, top: body.top, chest: body.chest, pelvis: body.pelvis, miss: 0 };
  for (const limb of LIMBS) {
    const ax = limb.arm ? body.chest : body.pelvis;
    const from = body.joint(limb);
    const ta = a[limb.hand], tb = b[limb.hand];
    const to = Array.isArray(ta) && Array.isArray(tb)
      ? mix(ta, tb, u)
      : add(from, travel(offset(a, bodyA, limb), offset(b, bodyB, limb), limb.arm ? [bodyA.chest, bodyB.chest, ax] : [bodyA.pelvis, bodyB.pelvis, ax], u, limb.side));
    const pole = mix(aim(a, bodyA, limb), aim(b, bodyB, limb), u);
    const { mid, end, miss } = limb.arm ? bones(from, to, UPPER, FORE, pole) : bones(from, to, THIGH, SHIN, pole);
    joints.miss = Math.max(joints.miss, miss);
    joints[limb.hand] = limb.arm ? [from, mid, end] : [from, mid, end, toe(end, unit(add(end, mid, -1)), body.pelvis, p.tip)];
  }
  const n = rad(p.nod);
  const headUp = add(body.chest.up.map((v) => v * Math.cos(n)), body.chest.front, Math.sin(n));
  const face = add(body.chest.front.map((v) => v * Math.cos(n)), body.chest.up, -Math.sin(n));
  joints.head = add(body.top, headUp, NECK);
  joints.nose = add(joints.head, unit(add(face, headUp, 0.25)), 9);
  return joints;
}

/** Turns an exercise's `poses` list into timed frames. 
 * Each entry: [step, pose, what lights up, seconds moving, seconds held, step shown while held]. */
export function timeline(ex) {
  const frames = ex.poses.map(([step, pose, lit = ex.lit, move = 0.9, hold = 0.4, rest = step]) => ({
    step, rest, lit, move, hold, pose: makePose(ex.base, pose), through: hold === 0,
  }));
  return { frames, start: frames[0].move, total: frames.reduce((s, f) => s + f.move + f.hold, 0) };
}

export function at(line, t) {
  let left = ((t % line.total) + line.total) % line.total;
  let prev = line.frames[line.frames.length - 1];
  for (const f of line.frames) {
    if (left < f.move + f.hold) {
      const k = Math.min(1, left / f.move);
      // Poses with no hold are passed through without stopping.
      const u = prev.through && f.through ? k : prev.through ? 1 - (1 - k) ** 2 : f.through ? k * k : k * k * (3 - 2 * k);
      return { joints: skeleton(prev.pose, f.pose, u), step: left < f.move ? f.step : f.rest, lit: f.lit };
    }
    left -= f.move + f.hold;
    prev = f;
  }
  return { joints: skeleton(prev.pose), step: prev.step, lit: prev.lit };
}

const turn = (ex) => {
  const yaw = ex.yaw ?? 0.42, tilt = ex.tilt ?? 0.2;
  return ([x, y, z]) => {
    const depth = x * Math.sin(yaw) + z * Math.cos(yaw);
    return [x * Math.cos(yaw) - z * Math.sin(yaw), -(y * Math.cos(tilt) - depth * Math.sin(tilt)), depth * Math.cos(tilt) + y * Math.sin(tilt)];
  };
};

/** Fits the whole movement into a width × height box. Compute once per exercise. */
export function stage(ex, line, box = { x: 30, y: 48, w: 330, h: 184 }) {
  const view = turn(ex), points = [];
  for (let i = 0; i < 60; i++) {
    const j = at(line, (i / 60) * line.total).joints;
    points.push(j.head, j.hip, ...LIMBS.flatMap((l) => j[l.hand]));
  }
  const span = (axis) => [Math.min(...points.map((p) => p[axis])) - 14, Math.max(...points.map((p) => p[axis])) + 14];
  const [x0, x1] = span(0), [z0, z1] = span(2);
  const floor = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]];
  const wall = ex.wall === undefined ? null : [[ex.wall, 0, -48], [ex.wall, 0, 48], [ex.wall, 178, 48], [ex.wall, 178, -48]];
  const flat = [...points, ...floor, ...(wall ?? [])].map(view);
  const xs = flat.map((p) => p[0]), ys = flat.map((p) => p[1]);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys) - 8, bottom = Math.max(...ys);
  const scale = Math.min(box.w / (right - left), box.h / (bottom - top), 1.6);
  const project = (p) => {
    const [x, y] = view(p);
    return [box.x + box.w / 2 + (x - (left + right) / 2) * scale, box.y + box.h + (y - bottom) * scale];
  };
  return { view, project, scale, floor, wall, sideOn: Math.cos(ex.yaw ?? 0.42) > 0.55 };
}

const COLORS = { ground: '#0F5C4A', mat: '#2B7563', wall: '#1D6956', near: '#FFFFFF', far: '#9CC3B7', torso: '#DDEBE6', lit: '#F28C28', litFar: '#C87A2E' };
const LIT = { rh: ['a', 'ra'], lh: ['a', 'la'], rf: ['l', 'rl'], lf: ['l', 'll'] };

/** SVG paths, back to front, for time `t`. */
export function draw(line, st, t) {
  const { joints: j, step, lit = '' } = at(line, t);
  const path = (pts) => 'M' + pts.map((p) => st.project(p).map((v) => v.toFixed(1)).join(' ')).join('L');
  const depth = (pts) => pts.reduce((s, p) => s + st.view(p)[2], 0) / pts.length;
  const on = lit.split(' ');
  const parts = LIMBS.map((l) => {
    const isLit = LIT[l.hand].some((k) => on.includes(k)), far = st.sideOn && l.side < 0;
    return { z: depth(j[l.hand]) + (l.side * (st.sideOn ? 6 : 0)), d: path(j[l.hand]), w: l.arm ? 7.8 : 9.2, stroke: isLit ? (far ? COLORS.litFar : COLORS.lit) : far ? COLORS.far : COLORS.near };
  });
  const edge = (c, ax, r) => [add(c, ax.right, r), add(c, ax.right, -r)];
  const [rs, ls] = [j.rh[0], j.lh[0]], [rw, lw] = edge(j.waist, j.chest, 9), [rp, lp] = edge(j.hip, j.pelvis, HIP);
  const torso = [rs, ls, lw, lp, rp, rw];
  const torsoColor = on.includes('t') ? COLORS.lit : COLORS.torso;
  parts.push({ z: depth([j.top, j.hip]), d: path(torso) + 'Z', w: 10, stroke: torsoColor, fill: torsoColor });
  parts.push({ z: Math.min(depth([j.top, j.head]), depth([j.head])) - 1, d: path([j.top, j.head]), w: 7, stroke: COLORS.torso });
  const dot = (p) => path([p]) + 'l0 0.01';
  parts.push({ z: depth([j.head]), d: dot(j.head), w: 20, stroke: COLORS.near });
  parts.push({ z: depth([j.nose]), d: dot(j.nose), w: 6.5, stroke: COLORS.near, bare: true });
  parts.sort((a, b) => a.z - b.z);
  const out = [];
  if (st.wall) out.push({ d: path(st.wall) + 'Z', fill: COLORS.wall, stroke: 'none', w: 0 });
  out.push({ d: path(st.floor) + 'Z', fill: COLORS.mat, stroke: 'none', w: 0 });
  for (const p of parts) {
    if (!p.bare) out.push({ d: p.d, fill: 'none', stroke: COLORS.ground, w: +((p.w + 3.4) * st.scale).toFixed(1) });
    out.push({ d: p.d, fill: p.fill ?? 'none', stroke: p.stroke, w: +(p.w * st.scale).toFixed(1) });
  }
  return { paths: out, step };
}
