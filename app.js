// The screens. All rules live in logic.js; the figure is drawn by figure.js.
import { findExercise, routine } from './exercises.js';
import { timeline, stage, draw } from './figure.js';
import * as L from './logic.js';

const KEY = 'room-workout'; // the app's first name, kept so that saved workouts and older backups still open
const READY = 5, MINUTES_A_SET = 5 / 3;
const app = document.getElementById('app');
const $ = (selector) => app.querySelector(selector);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const say = (text) => { document.getElementById('say').textContent = text; };

// ---- saving

let state = load();
let today = L.localKey();
let lastTouch = 0;

function load() {
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
    return saved ? L.cleanState(JSON.parse(saved)) : L.emptyState();
  } catch (error) {
    // Never write over data that cannot be read: keep a copy, then start again.
    if (saved) localStorage.setItem(`${KEY}-unreadable-${Date.now()}`, saved);
    console.error(error);
    alert('Your saved workouts could not be read. A copy has been kept on this device. You can restore a backup on the Backup screen.');
    return L.emptyState();
  }
}

function save(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    state = next;
    return true;
  } catch {
    alert('This could not be saved. Your phone may be out of storage, or private browsing may be on.');
    return false;
  }
}

/** Moves to the new date, but not in the middle of a workout that runs past midnight. */
function refreshDay() {
  if (Date.now() - lastTouch > 36e5) today = L.localKey();
}

// ---- shared pieces

const icon = (d, size = 26, extra = '') => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const ICONS = {
  today: '<circle cx="13" cy="13" r="9.5"/><circle cx="13" cy="13" r="3.4" fill="currentColor"/>',
  week: '<path d="M4 7h18M4 13h18M4 19h18"/>',
  history: '<path d="M4 6h18v16H4zM4 11h18M9 3v5M17 3v5"/>',
  backup: '<path d="M13 3v13M8 11.5l5 5 5-5M4 18v4h18v-4"/>',
  back: '<path d="M16 4l-9 9 9 9"/>', forward: '<path d="M10 4l9 9-9 9"/>',
  minus: '<path d="M4 13h18"/>', plus: '<path d="M4 13h18M13 4v18"/>',
};
const mark = (kind, label = 'To do') => ({
  done: '<svg role="img" aria-label="Done" width="26" height="26" viewBox="0 0 26 26" fill="none"><circle cx="13" cy="13" r="13" fill="#0F5C4A"/><path d="M7.5 13.5l3.7 3.7 7.3-8" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  now: '<svg role="img" aria-label="Next up" width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="13" fill="#F28C28"/><path d="M10.5 8.2v9.6l7.5-4.8z" fill="#12241F"/></svg>',
  todo: `<svg role="img" aria-label="${label}" width="26" height="26" viewBox="0 0 26 26" fill="none"><circle cx="13" cy="13" r="11.75" stroke="#7E9088" stroke-width="2.5"/></svg>`,
}[kind]);
const tabs = (current) => `<nav aria-label="Main">${['today', 'week', 'history', 'backup'].map((t) =>
  `<a href="#${t}" ${t === current ? 'aria-current="page"' : ''}>${icon(ICONS[t])}${t[0].toUpperCase()}${t.slice(1)}</a>`).join('')}</nav>`;

const isDone = (e) => e.sets.every((v) => v !== null);
const doneCount = (s) => s.exercises.filter(isDone).length;
/** The next exercise with a set to log, looking onward from `from` and then from the top. */
const nextUp = (s, from = 0) => {
  const order = s.exercises.map((_, i) => (from + i) % s.exercises.length);
  return order.find((i) => !isDone(s.exercises[i])) ?? -1;
};
const unit = (e, n) => (e.unit === 'reps' ? (n === 1 ? 'rep' : 'reps') : n === 1 ? 'second' : 'seconds');
const minutes = (list) => `about ${Math.max(1, Math.round(list.reduce((n, e) => n + e.sets.length, 0) * MINUTES_A_SET))} minutes`;
const goalText = (e) => `${e.sets.length} sets of ${e.target}${e.unit === 'seconds' ? ' seconds' : e.perSide ? '' : ' reps'}${e.perSide ? ' per side' : ''}`;

// ---- today

/** One exercise in a day's list. `next` is the one to do now, if any; `marks` shows the done and to-do circles. */
function exerciseRow(e, i, date, next = -1, marks = true) {
  const last = L.lastTime(state, e.name, date), short = e.unit === 'seconds' ? ' s' : '', past = date < today;
  const list = (sets) => sets.map((v) => v ?? '–').join(', ') + short;
  const note = isDone(e) ? `Done: ${list(e.sets)}` : e.sets.some((v) => v !== null) ? `${past ? 'Did' : 'So far'}: ${list(e.sets)}`
    : past ? 'Not done' : last ? `Last time: ${list(last.sets)}` : 'First time';
  const kind = isDone(e) ? 'done' : i === next ? 'now' : 'todo';
  return `<li><a class="item" href="#${date === today ? 'exercise' : `day/${date}`}/${i}">${marks ? mark(kind, past ? 'Not done' : 'To do') : ''}<span class="words"><b>${esc(e.name)}</b><span>${note}${e.perSide ? ', each side' : ''}</span></span><span class="target">${e.sets.length} × ${e.target}${short}</span></a></li>`;
}

/** The green top of a day: date, workout name and what is left. */
const hero = (top, heading, line, bars = '', back = '') => `<header class="hero">
<svg aria-hidden="true" width="390" height="280" viewBox="0 0 390 280" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="3"><circle cx="350" cy="120" r="92"/><path d="M350 0V280"/></svg>
${back}<p>${top}</p>
<h1 class="${heading.length > 16 ? 'long' : ''}">${esc(heading)}</h1><p>${line}</p>${bars}</header>`;

// ---- warm-up and cool-down: optional, not logged

const STRETCH = { warm: { name: 'Warm-up', time: 'About 2 minutes', start: 'Start warm-up' }, cool: { name: 'Cool-down', time: 'About 3 minutes', start: 'Start cool-down' } };
const stretched = new Set(); // '2026-12-24/warm'; only for the tick, so it is not saved
const stretchRow = (kind) => `<a class="extra" href="#stretch/${kind}"><span class="words"><b>${STRETCH[kind].name}</b><span>${STRETCH[kind].time}, optional</span></span>${stretched.has(`${today}/${kind}`) ? mark('done') : ''}${icon(ICONS.forward, 18)}</a>`;

function stretchScreen(kind) {
  if (!STRETCH[kind] || L.kindOf(state, today) === 'rest') return null;
  const moves = routine(kind, L.session(state, today).workout);
  return `<div class="screen">${hero(kind === 'warm' ? 'Before your workout' : 'After your workout', STRETCH[kind].name, `${moves.length} ${kind === 'warm' ? 'moves' : 'stretches'}, ${STRETCH[kind].time.toLowerCase()}`, '', `<a class="back" href="#today">${icon(ICONS.back, 22)}Today</a>`)}
<main><ul class="list">${moves.map(({ ex, secs }) => `<li><div class="item"><span class="words"><b>${esc(ex.name)}</b>${ex.perSide ? '<span>Each side</span>' : ''}</span><span class="target">${secs} s</span></div></li>`).join('')}</ul></main><div class="dock low"><button class="main-btn" data-do="stretch" data-arg="${kind}">${STRETCH[kind].start}</button></div></div>`;
}

function todayScreen() {
  const s = L.session(state, today), kind = L.kindOf(state, today), started = L.trained(state, today);
  const total = s.exercises.length, done = doneCount(s), finished = done === total;
  const long = L.format(today, { weekday: 'long', day: 'numeric', month: 'long' });
  const moved = kind === 'workout' && L.weekday(today) < 5 && !finished && L.movedFrom(state, today);
  const after = L.upcoming(state, today);
  const afterText = `${esc(after.session.name)} on ${L.dayName(after.date)}`;
  const go = (text) => `<a class="main-btn" href="#exercise/${nextUp(s)}">${text}</a>`;
  let heading = s.name, line, bars = '', body, dock = '';

  if (kind === 'workout') {
    line = finished ? `All ${total} done` : started || done ? `${done} of ${total} done, ${minutes(s.exercises.filter((e) => !isDone(e)))} left` : `${total} exercises, ${minutes(s.exercises)}`;
    const now = nextUp(s);
    bars = `<div class="bars" aria-hidden="true">${s.exercises.map((e, i) => `<i class="${isDone(e) ? 'done' : i === now ? 'now' : ''}"></i>`).join('')}</div>`;
    body = `${stretchRow('warm')}<ul class="list">${s.exercises.map((e, i) => exerciseRow(e, i, today, now)).join('')}</ul>${stretchRow('cool')}`;
    const change = { hard: ', with fewer reps because today was mostly too hard', easy: ', with more reps because today was mostly too easy', right: '' }[finished ? L.verdict(s) : 'right'];
    dock = finished ? `${stretched.has(`${today}/cool`) ? '' : '<a class="main-btn" href="#stretch/cool">Cool down</a>'}<p>Done for today. Next: ${afterText}${change}.</p>` : go(started ? 'Continue workout' : 'Start workout');
  } else if (kind === 'optional') {
    const missed = L.weekView(state, today).filter((r) => r.kind === 'missed').map((r) => L.dayName(r.date));
    heading = 'Rest day';
    line = `You missed ${missed.length > 1 ? `${missed.length} days` : missed[0]}. You can catch up today if you like.`;
    body = `<div class="next"><h2 class="h2">Next: ${esc(s.name)}</h2><p class="sub">${total} exercises, ${minutes(s.exercises)}</p></div><ul class="list">${s.exercises.map((e, i) => exerciseRow(e, i, today, nextUp(s))).join('')}</ul>`;
    dock = `${go('Do next workout')}<p>Or rest. It will be waiting on Monday.</p>`;
  } else {
    heading = 'Rest day';
    line = 'Nothing to do today.';
    body = `<div class="next"><h2 class="h2">Next: ${esc(after.session.name)}</h2><p class="sub">${L.dayName(after.date)}, ${after.session.exercises.length} exercises, ${minutes(after.session.exercises)}</p></div><ul class="list">${after.session.exercises.map((e, i) => exerciseRow(e, i, after.date, -1, false)).join('')}</ul>`;
  }

  const why = kind !== 'rest' && !started && L.reason(state, today);
  const note = why ? `<p class="note">${why}</p>` : '';
  const top = moved ? `${L.format(today, { weekday: 'short', day: 'numeric', month: 'long' })}, moved from ${L.dayName(moved)}` : long;
  return `<div class="screen">${hero(top, heading, line, bars)}
<main>${note}${body}</main>${dock ? `<div class="dock">${dock}</div>` : ''}${tabs('today')}</div>`;
}

// ---- exercise

const quiet = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !quiet.matches, slow = false;
let ui = {}; // the exercise on screen: { i, active, count, editing }
const PLAY = 'M7 3.5v17l13-8.5z', PAUSE = 'M6 4h4.5v16H6zM13.5 4H18v16h-4.5z';

/** The animated figure with its controls. `back` is the link's address and text, `right` the text opposite. */
const demo = (ex, back, right) => `<header class="demo"><svg id="figure" data-name="${esc(ex.name)}" role="img" aria-label="${esc(ex.name)}, animated figure" viewBox="0 0 390 280" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg>
<div class="topbar"><a class="back" href="${back[0]}">${icon(ICONS.back, 22)}${back[1]}</a><span>${right}</span></div>
<button class="play" data-do="play" data-k="play" aria-label="${playing ? 'Pause' : 'Play'} animation"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="${playing ? PAUSE : PLAY}"/></svg></button>
<button class="speed" data-do="speed" data-k="speed" aria-label="Animation speed: ${slow ? 'slow' : 'normal'}">${slow ? 'Slow' : 'Normal'}</button></header>`;
const stepList = (ex) => `<ol class="steps">${ex.steps.map((t, n) => `<li><span>${n + 1}</span><span>${esc(t)}</span></li>`).join('')}</ol>`;
const versionTip = (ex, version) => ({ easier: ex.easier, standard: 'This is the version the figure shows.', harder: ex.harder }[version]);

function exerciseScreen(i) {
  const s = L.session(state, today), e = s.exercises[i], ex = e && findExercise(e.name);
  if (!ex || L.kindOf(state, today) === 'rest') return null;
  if (ui.i !== i || ui.date !== today) {
    const open = e.sets.indexOf(null), active = Math.max(0, open);
    ui = { i, date: today, active, count: e.sets[active] ?? e.target, editing: false };
  }
  // The set that Undo takes back: the one picked, or else the last one logged.
  const undo = (ui.editing || !isDone(e)) && e.sets[ui.active] !== null ? ui.active : e.sets.findLastIndex((v) => v !== null);
  const last = L.lastTime(state, e.name, today), timed = e.unit === 'seconds';
  const over = isDone(e) && !ui.editing; // every set is logged, so ask how it felt
  const next = nextUp(s, i), logged = e.sets[ui.active] !== null, count = `${ui.count} ${unit(e, ui.count)}`;
  let buttons;
  if (over) {
    buttons = `<div class="feel" role="group" aria-labelledby="feel"><p id="feel">How did that feel?</p><div>${Object.entries(L.RATINGS).map(([k, text]) => `<button data-do="rate" data-arg="${k}" data-k="rate-${k}" aria-pressed="${e.rating === k}">${text}</button>`).join('')}</div><p class="tip">${{ easy: 'It will be harder next time.', right: 'It will grow slowly from here.', hard: 'It will be easier next time.' }[e.rating] ?? 'Your answer sets how hard this is next time.'}</p></div>`
      + (next === -1 ? '<a class="main-btn" href="#today">Finish workout</a>' : `<a class="main-btn" href="#exercise/${next}">Next: ${esc(s.exercises[next].name)}</a>`);
  } else {
    const text = logged ? `Change set ${ui.active + 1} to ${count}` : `Log ${count} for set ${ui.active + 1}`;
    buttons = timed ? `<div class="pair"><button class="line-btn" data-do="log" data-k="log" aria-label="${text}">${logged ? 'Change to' : 'Log'} ${ui.count} s</button><button class="main-btn" data-do="timer" data-k="timer" ${ui.count ? '' : 'disabled'}>Start timer</button></div>`
      : `<button class="main-btn" data-do="log" data-k="log">${text}</button>`;
  }
  return `<div class="screen">${demo(ex, ['#today', 'Today'], `${i + 1} of ${s.exercises.length}`)}
<main class="move"><h1>${esc(ex.name)}</h1>
${stepList(ex)}
${over ? '' : `<div class="versions" role="group" aria-label="Difficulty">${L.VERSIONS.map((v) => `<button data-do="version" data-arg="${v}" data-k="${v}" aria-pressed="${v === e.version}">${v[0].toUpperCase()}${v.slice(1)}</button>`).join('')}</div>
<p class="tip">${esc(versionTip(ex, e.version))}</p>`}
<p class="goal"><span>Recommended</span><b>${goalText(e)}</b></p>
<div class="sets">${e.sets.map((v, n) => `<button data-do="pickSet" data-arg="${n}" data-k="set${n}" class="${v === null ? '' : 'done'} ${n === ui.active && (ui.editing || !isDone(e)) ? 'on' : ''}" aria-label="Set ${n + 1}, ${v === null ? 'not logged' : `${v} ${unit(e, v)}`}${last ? `, last time ${last.sets[n] ?? 'not logged'}` : ''}"><span>Set ${n + 1}</span><b>${v ?? '–'}</b><small>${last ? `Last ${last.sets[n] ?? '–'}` : 'First time'}</small></button>`).join('')}</div>
${undo === -1 ? '' : `<button class="undo" data-do="undo" data-arg="${undo}" data-k="undo">Undo set ${undo + 1}</button>`}
${over ? ''
    : `<div class="count"><button data-do="less" data-k="less" aria-label="Fewer ${e.unit}">${icon(ICONS.minus, 26, 'style="stroke-width:3.2"')}</button><p><b>${ui.count}</b>${unit(e, ui.count)}</p><button data-do="more" data-k="more" aria-label="More ${e.unit}">${icon(ICONS.plus, 26, 'style="stroke-width:3.2"')}</button></div>`}
</main><div class="dock low">${buttons}</div></div>`;
}

// ---- any other day, to look at only

const dayLink = (date) => (date === today ? '#today' : `#day/${date}`);
const weekLink = (date) => (L.monday(date) === L.monday(today) ? '#week' : `#week/${L.monday(date)}`);
const fullDate = (date) => L.format(date, { weekday: 'long', day: 'numeric', month: 'long' });
/** "Friday" in the same week as `from`, "Monday 4 January" outside it. */
const dayFrom = (from, date) => (L.monday(from) === L.monday(date) ? L.dayName(date) : fullDate(date));

function dayScreen(date) {
  const day = L.dayView(state, today, date), s = day.session;
  if (!s) return null;
  const total = s.exercises.length, done = doneCount(s);
  const line = day.kind === 'missed' ? `Missed. It moved to ${dayFrom(date, day.movedTo)}.`
    : day.done ? (done === total ? `All ${total} done` : `${done} of ${total} done`)
    : `${day.kind === 'optional' ? 'Optional catch-up, ' : ''}${total} exercises, ${minutes(s.exercises)}`;
  const dock = date > today ? `<div class="dock"><p>You can log this on ${dayFrom(today, date)}${day.kind === 'optional' ? ', or rest and do it on Monday' : '. If you miss a workout before then, it moves to a later day'}.</p></div>` : '';
  const back = `<a class="back" href="${weekLink(date)}">${icon(ICONS.back, 22)}Week</a>`;
  return `<div class="screen">${hero(fullDate(date), s.name, line, '', back)}
<main><ul class="list">${s.exercises.map((e, i) => exerciseRow(e, i, date)).join('')}</ul></main>${dock}${tabs('week')}</div>`;
}

function lookScreen(date, i) {
  const s = L.dayView(state, today, date).session, e = s?.exercises[i], ex = e && findExercise(e.name);
  if (!ex) return null;
  const next = s.exercises[i + 1], logged = e.sets.some((v) => v !== null);
  const sets = logged ? `<div class="sets">${e.sets.map((v, n) => `<div class="${v === null ? '' : 'done'}"><span>Set ${n + 1}</span><b>${v ?? '–'}</b><small>${v === null ? 'Not done' : unit(e, v)}</small></div>`).join('')}</div>${e.rating ? `<p class="tip">You said: ${L.RATINGS[e.rating].toLowerCase()}.</p>` : ''}` : '';
  const note = date > today ? `You can log this on ${dayFrom(today, date)}.` : logged ? '' : 'Not done on this day.';
  return `<div class="screen">${demo(ex, [`#day/${date}`, L.dayName(date)], `${i + 1} of ${s.exercises.length}`)}
<main class="move"><h1>${esc(ex.name)}</h1>
${stepList(ex)}
<p class="tip"><b>${e.version[0].toUpperCase()}${e.version.slice(1)} version.</b> ${esc(versionTip(ex, e.version))}</p>
<p class="goal"><span>Recommended</span><b>${goalText(e)}</b></p>
${sets}${note ? `<p class="tip">${note}</p>` : ''}</main>
<div class="dock low">${next ? `<a class="line-btn" href="#day/${date}/${i + 1}">Next: ${esc(next.name)}</a>` : `<a class="line-btn" href="#day/${date}">Back to ${L.dayName(date)}</a>`}</div></div>`;
}

// ---- the moving figure

let figure = null; // { name, line, st, t }
let frame = 0, before = 0;

function startFigure() {
  const ex = findExercise($('#figure').dataset.name);
  if (figure?.name !== ex.name) {
    const line = timeline(ex);
    figure = { name: ex.name, line, st: stage(ex, line), t: line.start };
  }
  before = 0;
  paintFigure();
  if (playing) frame = requestAnimationFrame(tick);
}

function tick(now) {
  // Coming back from the background must not make the figure jump.
  if (before) figure.t += Math.min(0.1, (now - before) / 1000) * (slow ? 0.45 : 1);
  before = now;
  paintFigure();
  frame = requestAnimationFrame(tick);
}

function paintFigure() {
  const step = paint($('#figure'), figure.line, figure.st, figure.t);
  app.querySelectorAll('.steps li').forEach((li, i) => li.classList.toggle('on', i + 1 === step));
}

/** Draws one moment of an exercise and returns the step it belongs to. */
function paint(svg, line, st, t) {
  const { paths, step } = draw(line, st, t);
  while (svg.childElementCount < paths.length) svg.append(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
  paths.forEach((p, i) => {
    const el = svg.children[i];
    el.setAttribute('d', p.d);
    el.setAttribute('fill', p.fill);
    el.setAttribute('stroke', p.stroke);
    el.setAttribute('stroke-width', p.w);
  });
  return step;
}

// ---- timer

let timer = null; // { at, i, back, right, phases, p, left, end, running, held }; `at` is the address it belongs to
let clock = 0, sound = null, lock = null;

function makePhases(e, seconds) {
  const open = e.sets.flatMap((v, k) => (v === null ? [k] : []));
  const sets = ui.editing || !open.length ? [ui.active] : open;
  const sides = e.perSide ? ['Left side', 'Right side'] : [''];
  const work = sets.flatMap((set, n) => [
    ...sides.flatMap((side, j) => [
      ...(j ? [{ rest: true, secs: READY, title: 'Switch sides', sub: e.name }] : []),
      { set, last: j === sides.length - 1, secs: seconds, title: e.name, sub: `${side ? `${side}, set` : 'Set'} ${set + 1} of ${e.sets.length}` },
    ]),
    ...(n < sets.length - 1 ? [{ rest: true, secs: L.restSeconds(state), title: 'Rest', sub: 'Breathe and shake it out' }] : []),
  ]);
  return linkPhases([{ rest: true, secs: READY, title: 'Get ready', sub: e.name }, ...work].map((p) => ({ ...p, name: e.name })));
}

/** A warm-up or cool-down: one move after another, with a few seconds to change over. */
function stretchPhases(moves) {
  return linkPhases(moves.flatMap(({ ex, secs }, n) => [
    { rest: true, secs: READY, title: n ? 'Next' : 'Get ready', sub: ex.name },
    ...(ex.perSide ? ['Left side', 'Right side'] : ['']).flatMap((side, j) => [
      ...(j ? [{ rest: true, secs: READY, title: 'Switch sides', sub: ex.name }] : []),
      { secs, title: ex.name, sub: `${side ? `${side}, ` : ''}${n + 1} of ${moves.length}` },
    ]),
  ].map((p) => ({ ...p, name: ex.name }))));
}

function linkPhases(phases) {
  phases.forEach((p, i) => {
    const n = phases[i + 1];
    p.then = !n ? 'Then you are done' : `Then ${n.title === 'Next' ? n.sub.toLowerCase() : `${(n.rest || n.set === undefined ? n.title : n.sub).toLowerCase()}, ${n.secs} seconds`}`;
  });
  return phases;
}

function timerScreen(at) {
  if (timer?.at !== at) return null;
  const p = timer.phases[timer.p], ex = findExercise(p.name);
  return `<div class="timer ${p.rest ? 'rest' : ''}">${demo(ex, [timer.back, 'Stop'], timer.right)}
<main class="move"><h1>${esc(p.title)}</h1><p>${esc(p.sub)}</p>
${stepList(ex)}
<div class="dial"><svg aria-hidden="true" viewBox="0 0 350 350" fill="none"><circle cx="175" cy="175" r="166" stroke="var(--track)" stroke-width="16"/><circle id="ring" cx="175" cy="175" r="166" stroke="#F28C28" stroke-width="16" pathLength="100" transform="rotate(-90 175 175)"/></svg><b id="left" role="timer" aria-label="Seconds left" class="${p.secs > 99 ? 'big' : ''}"></b></div>
<p class="then">${esc(p.then)}</p></main>
<div class="dock low"><div class="pair"><button class="line-btn" data-do="skip" data-k="skip">Skip</button><button class="main-btn" id="toggle" data-do="toggle" data-k="toggle"></button></div></div></div>`;
}

function paintTimer() {
  const p = timer.phases[timer.p];
  $('#left').textContent = timer.left;
  $('#ring').setAttribute('stroke-dasharray', `${(timer.left / p.secs) * 100} 100`);
  $('#toggle').textContent = timer.running ? 'Pause' : 'Resume';
}

function startTimer(parts) {
  timer = { ...parts, p: 0, left: READY, held: [], running: false };
  // iPhones only allow sound that starts from a tap.
  sound ??= window.AudioContext ? new AudioContext() : null;
  sound?.resume();
  location.hash = timer.at;
  runTimer();
}

function runTimer() {
  timer.running = true;
  timer.end = Date.now() + timer.left * 1000;
  clearInterval(clock);
  clock = setInterval(() => {
    const left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
    if (left === timer.left) return;
    timer.left = left;
    if (left) paintTimer(); else endPhase();
  }, 100);
  // Keeps the screen on during a hold. Older iPhones without this just dim as usual.
  navigator.wakeLock?.request('screen').then((l) => { lock?.release(); lock = l; if (!timer?.running) stopTimer(); }, () => {});
}

function stopTimer() {
  clearInterval(clock);
  if (timer) timer.running = false;
  lock?.release();
  lock = null;
}

function endPhase(skipped = false) {
  const p = timer.phases[timer.p], i = timer.i;
  if (!skipped) beep(p.rest ? 880 : 520);
  if (p.set !== undefined) {
    timer.held.push(p.secs - timer.left);
    if (p.last) {
      // Two sides count as the shorter hold. A set skipped before it began is not logged.
      const value = Math.min(...timer.held);
      timer.held = [];
      if (value > 0) {
        lastTouch = Date.now();
        save(L.logSet(state, today, i, p.set, value));
        ui = {};
      }
    }
  }
  const { running } = timer;
  if (!timer.phases[++timer.p]) {
    if (timer.kind) stretched.add(`${today}/${timer.kind}`);
    location.replace(timer.kind ? '#today' : timer.back);
    return;
  }
  timer.left = timer.phases[timer.p].secs;
  render();
  if (running) runTimer();
  paintTimer();
  say(`${timer.phases[timer.p].title}. ${timer.phases[timer.p].sub}`);
}

function beep(pitch) {
  if (sound?.state !== 'running') return;
  const tone = sound.createOscillator(), volume = sound.createGain(), t = sound.currentTime;
  tone.frequency.value = pitch;
  volume.gain.setValueAtTime(0.3, t);
  volume.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  tone.connect(volume).connect(sound.destination);
  tone.start(t);
  tone.stop(t + 0.5);
}

// ---- week

function weekScreen(from) {
  const rows = L.weekView(state, today, from), first = rows[0].date, end = rows[6].date;
  const month = (k) => L.format(k, { month: 'long' }), day = (k) => +k.slice(8);
  const range = month(first) === month(end) ? `${day(first)} to ${day(end)} ${month(end)}` : `${day(first)} ${month(first)} to ${day(end)} ${month(end)}`;
  const away = L.daysBetween(L.monday(today), first) / 7;
  const title = { '-1': 'Last week', 0: 'This week', 1: 'Next week' }[away] ?? (away > 0 ? `In ${away} weeks` : `${-away} weeks ago`);
  const now = L.levelOn(state, today);
  const about = away > 0 ? 'This is the plan if you miss nothing. It changes with your ratings.'
    : `${rows.filter((r) => r.done).length} of 5 workouts done${away ? '' : `<br>Level ${now.level} of 10: ${now.count} exercises, ${now.sets} sets each`}`;
  const opened = [state.started, L.trainedDays(state)[0] ?? state.started].sort()[0];
  const list = rows.map((r) => {
    let name = 'Rest day', note = 'No workout';
    if (r.session) {
      const total = r.session.exercises.length, done = doneCount(r.session);
      name = r.session.name;
      note = r.done && done < total ? `${done} of ${total} exercises done` : `${total} exercises`;
      if (r.kind === 'missed') { note = `${name} moved to ${dayFrom(r.date, r.movedTo)}`; name = 'Missed'; }
      if (r.kind === 'optional') { note = `Optional: ${name}`; name = 'Rest day'; }
    } else if (r.kind === 'before') name = 'Before you started';
    const inside = `<span class="date">${L.format(r.date, { weekday: 'short' })}<b>${day(r.date)}</b></span><span class="words"><b>${esc(name)}</b><span>${esc(note)}</span></span>${r.done ? mark('done') : ''}${r.today ? '<em>Today</em>' : ''}`;
    return `<li class="${r.today ? 'today' : ''} ${['missed', 'optional'].includes(r.kind) || !r.session ? 'off' : ''}">${r.session || r.today ? `<a href="${dayLink(r.date)}">${inside}${icon(ICONS.forward, 18)}</a>` : `<div>${inside}</div>`}</li>`;
  }).join('');
  return `<div class="screen"><main class="page" style="padding-left:0;padding-right:0;padding-bottom:0"><div style="padding:0 20px 16px"><div class="turn"><h1 class="title">${title}</h1><button data-do="week" data-arg="${L.addDays(first, -7)}" data-k="prev" aria-label="Week before" ${first <= L.monday(opened) ? 'disabled' : ''}>${icon(ICONS.back, 22)}</button><button data-do="week" data-arg="${L.addDays(first, 7)}" data-k="next" aria-label="Week after">${icon(ICONS.forward, 22)}</button></div>
<p class="sub">${range}${away > 0 ? '<br>' : ', '}${about}</p>${away ? '' : '<a class="text-link" href="#plan">Change goal or details</a>'}</div><ul class="week">${list}</ul></main>${tabs('week')}</div>`;
}

// ---- history

let shownMonth = null; // 'YYYY-MM', or null for this month

function historyScreen() {
  const month = shownMonth ?? today.slice(0, 7), first = `${month}-01`;
  const days = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();
  const week = L.weekView(state, today).filter((r) => r.done).length, streak = L.longestStreak(state, today);
  const cells = Array.from({ length: days }, (_, i) => {
    const key = L.addDays(first, i), done = L.trained(state, key);
    return `<span class="${done ? 'done' : ''} ${key === today ? 'today' : ''}" ${i ? '' : `style="grid-column:${L.weekday(first) + 1}"`}>${i + 1}${done ? '<i class="hidden">, workout done</i>' : ''}</span>`;
  }).join('');
  const recent = L.trainedDays(state).reverse().slice(0, 10).map((key) => {
    const s = state.days[key], sets = s.exercises.flatMap((e) => e.sets);
    return `<li><span class="words"><b>${esc(s.name)}</b><span>${L.format(key, { weekday: 'long', day: 'numeric', month: 'long' })}</span></span><em>${sets.filter((v) => v !== null).length} of ${sets.length} sets</em></li>`;
  }).join('');
  return `<div class="screen"><main class="page"><h1 class="title">History</h1>
<p class="stat"><b>${week}</b><span>of 5 workouts this week<br><span>Longest streak: ${plural(streak, 'workout day')}</span></span></p>
<div class="turn month"><h2 class="h2" id="month">${L.format(first, { month: 'long', year: 'numeric' })}</h2><button data-do="month" data-arg="-1" data-k="prev" aria-label="Previous month" ${month <= (state.started ?? today).slice(0, 7) ? 'disabled' : ''}>${icon(ICONS.back, 22)}</button><button data-do="month" data-arg="1" data-k="next" aria-label="Next month" ${month >= today.slice(0, 7) ? 'disabled' : ''}>${icon(ICONS.forward, 22)}</button></div>
<div class="grid" role="group" aria-labelledby="month">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<small aria-hidden="true">${d}</small>`).join('')}${cells}</div>
<h2 class="h2" style="margin:16px 0 4px;font-size:18px">Recent workouts</h2>${recent ? `<ul class="log">${recent}</ul>` : '<p class="sub">Your finished workouts will show here.</p>'}</main>${tabs('history')}</div>`;
}

// ---- backup

let found = null; // { data } read from a file and waiting for a yes, or { error }

function backupScreen() {
  const waiting = L.notBackedUp(state);
  const ago = state.lastBackup && L.daysBetween(L.localKey(new Date(state.lastBackup)), today);
  const last = !state.lastBackup ? 'Never' : ago < 1 ? 'Today' : ago === 1 ? 'Yesterday' : `${ago} days ago`;
  const status = !waiting ? (state.lastBackup ? 'Everything is backed up.' : 'No workouts to back up yet.')
    : `${plural(waiting, 'workout')} ${state.lastBackup ? 'since then ' : ''}${waiting === 1 ? 'is' : 'are'} not backed up.`;
  let restore = `<h2 class="h2">Restore</h2><p>You will see what is in the file before it replaces anything on this device.</p>${found?.error ? `<p class="error" role="alert">${esc(found.error)} Nothing on this device has changed.</p>` : ''}<button class="line-btn" data-do="pickFile" data-k="pick">Choose a backup file</button>`;
  if (found?.data) {
    const keys = L.trainedDays(found.data), here = L.trainedDays(state).length, date = (k) => L.format(k, { day: 'numeric', month: 'long', year: 'numeric' });
    restore = `<div class="found"><h2 class="h2">Restore this backup?</h2><p>It has ${plural(keys.length, 'workout')}${keys.length ? `, from ${date(keys[0])} to ${date(keys.at(-1))}` : ''}. ${here ? `It replaces the ${plural(here, 'workout')} on this device, and that cannot be undone.` : 'There are no workouts on this device to replace.'}</p><div class="pair"><button class="line-btn" data-do="cancelRestore">Cancel</button><button class="main-btn" data-do="restore">${here ? 'Replace' : 'Restore'}</button></div></div>`;
  }
  return `<div class="screen"><main class="page"><h1 class="title">Backup</h1><p class="sub" style="font-size:17px;line-height:24px">Your workouts are stored only on this device.</p>
<section class="card"><h2>Last backup</h2><p class="big">${last}</p><p>${status}</p><button class="main-btn" data-do="export" data-k="export">Export backup</button><p style="font-size:15px">Saves all your data as one JSON file. Keep it in Files or iCloud Drive.</p></section>
<section class="part">${restore}<input type="file" id="file" class="hidden" tabindex="-1" aria-hidden="true" accept=".json,application/json"></section>
<section class="part last"><h2 class="h2" style="font-size:16px">Before you delete the app</h2><p style="margin-top:4px">Removing it from your home screen erases your workouts. Export a backup first.</p></section></main>${tabs('backup')}</div>`;
}

async function exportBackup() {
  const now = new Date(), name = `reprise-${L.localKey(now)}.json`;
  const file = new File([L.makeBackup(state, now)], name, { type: 'application/json' });
  // Phones get the share sheet, which has "Save to Files". Computers get a download.
  if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch (error) {
      if (error.name !== 'AbortError') alert('The backup could not be shared. Please try again.');
      return;
    }
  } else {
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: name });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 6e4);
  }
  save({ ...state, lastBackup: now.toISOString() });
  say('Backup exported');
  render();
}

app.addEventListener('change', async (event) => {
  if (event.target.id !== 'file' || !event.target.files[0]) return;
  try { found = { data: L.readBackup(await event.target.files[0].text()) }; } catch (error) { found = { error: error.message }; }
  render();
});

// ---- first launch

const onPhoneBrowser = /iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone;
let stayInBrowser = false;

function installScreen() {
  return `<main class="ask"><h1>Add this to your home screen first</h1>
<p>The home screen app keeps its own workouts. Anything you log here in the browser will not move across.</p>
<ol><li>Tap the Share button.</li><li>Choose Add to Home Screen.</li><li>Open Reprise from your home screen.</li></ol>
<div class="end"><button class="line-btn" data-do="stay">Use it in the browser</button></div></main>`;
}

const FITNESS_TEXT = {
  beginner: 'New to exercise, or not regular for months',
  intermediate: 'Active most weeks. Basic squats and planks feel fine',
  advanced: 'Train regularly. Full push-ups, lunges and long planks feel good',
};
const DETAILS = { age: ['Age', 'years', 1], height: ['Height', 'cm', 1], weight: ['Weight', 'kg', 0.1] };

/** The setup questions, shown on first launch and again from the Week screen to change an answer. */
function planScreen() {
  const p = state.profile, had = !!state.started;
  const choice = (name, value, text, more = '') => `<label class="choice"><input type="radio" name="${name}" value="${value}" required ${p?.[name] === value ? 'checked' : ''}><span><b>${text}</b>${more}</span></label>`;
  return `<main class="ask setup">${p ? `<a class="back" href="#week">${icon(ICONS.back, 22)}Week</a>` : ''}<h1>${p ? 'Your plan' : 'Set up your plan'}</h1>
<p>${p ? 'A new fitness level starts your plan again from there. Your logged workouts always stay.' : had ? 'The app now fits the plan to you. Your logged workouts stay.' : 'It starts gently, then changes with how each exercise feels.'}</p>
<form id="plan"><fieldset><legend>What is your goal?</legend><div class="three">${Object.entries(L.GOALS).map(([k, text]) => choice('goal', k, text)).join('')}</div></fieldset>
<fieldset><legend>How fit are you now?</legend>${Object.entries(L.FITNESS).map(([k, text]) => choice('fitness', k, text, `<small>${FITNESS_TEXT[k]}</small>`)).join('')}</fieldset>
<fieldset><legend>About you <small>(optional, can make the start gentler)</small></legend><div class="three">${Object.entries(DETAILS).map(([k, [label, unitName, by]]) => `<label class="number">${label}<span><input type="number" name="${k}" inputmode="${by === 1 ? 'numeric' : 'decimal'}" step="${by}" min="${L.RANGES[k][0]}" max="${L.RANGES[k][1]}" value="${p?.[k] ?? ''}" autocomplete="off">${unitName}</span></label>`).join('')}</div></fieldset>
<p class="small">Your answers stay on this device. They are also in any backup you export.</p>
<button class="main-btn">${p ? 'Save' : 'Make my plan'}</button>${p || had ? '' : '<button type="button" class="restore" data-do="toBackup">I have a backup to restore</button>'}</form></main>`;
}

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(event.target), first = !state.profile;
  const number = (key) => (form.get(key) ? Number(form.get(key)) : null);
  if (!save(L.setProfile(state, today, { goal: form.get('goal'), fitness: form.get('fitness'), age: number('age'), height: number('height'), weight: number('weight') }))) return;
  navigator.storage?.persist?.();
  if (location.hash === (first ? '#today' : '#week')) render(); else location.hash = first ? 'today' : 'week';
});

// ---- moving around

let shown = '';

function render() {
  cancelAnimationFrame(frame);
  const [name, arg, more] = location.hash.slice(1).split('/');
  if (timer && timer.at !== location.hash.slice(1)) { stopTimer(); timer = null; }
  if (!['exercise', 'timer', 'stretch'].includes(name)) refreshDay();
  if (name !== 'exercise' && name !== 'timer') ui = {};
  if (name !== 'backup') found = null;
  if (name !== 'history') shownMonth = null;

  let html;
  if (name === 'backup') html = backupScreen();
  else if (onPhoneBrowser && !stayInBrowser && !state.started) html = installScreen();
  else if (!state.profile || name === 'plan') html = planScreen();
  else html = { exercise: () => exerciseScreen(+arg), timer: () => timerScreen(`timer/${arg}`), stretch: () => (more ? timerScreen(`stretch/${arg}/go`) : stretchScreen(arg)), history: historyScreen,
    week: () => weekScreen(L.isDate(arg) ? arg : today),
    day: () => (!L.isDate(arg) || arg === today ? null : more ? lookScreen(arg, +more) : dayScreen(arg)) }[name]?.();
  if (html === null) { location.replace(name === 'timer' ? `#exercise/${+arg || 0}` : name === 'day' && arg !== today ? '#week' : '#today'); return; }

  const focus = document.activeElement?.dataset?.k;
  app.innerHTML = html ?? todayScreen();
  if (shown !== location.hash) { scrollTo(0, 0); shown = location.hash; }
  if (focus) $(`[data-k="${focus}"]`)?.focus({ preventScroll: true });
  if ($('#figure')) startFigure();
  if ($('#left')) paintTimer();
}

const step = () => (L.session(state, today).exercises[ui.i].unit === 'seconds' ? 5 : 1);
const setCount = (n) => {
  ui.count = Math.min(999, Math.max(0, n));
  if (isDone(L.session(state, today).exercises[ui.i])) ui.editing = true;
  render();
  say(String(ui.count));
};

const actions = {
  stay() { stayInBrowser = true; render(); },
  toBackup() { location.hash = 'backup'; },
  play() { playing = !playing; render(); },
  speed() { slow = !slow; render(); },
  version(arg) { lastTouch = Date.now(); save(L.chooseVersion(state, today, ui.i, arg)); render(); },
  less() { setCount(ui.count - step()); },
  more() { setCount(ui.count + step()); },
  pickSet(arg) {
    const e = L.session(state, today).exercises[ui.i];
    Object.assign(ui, { active: +arg, count: e.sets[+arg] ?? e.target, editing: e.sets[+arg] !== null });
    render();
  },
  log() {
    const { i, active, count } = ui;
    lastTouch = Date.now();
    if (!save(L.logSet(state, today, i, active, count))) return;
    ui = {};
    render();
    say(`Set ${active + 1} logged: ${count}`);
  },
  undo(arg) {
    const { i } = ui, value = L.session(state, today).exercises[i].sets[+arg];
    lastTouch = Date.now();
    if (!save(L.undoSet(state, today, i, +arg))) return;
    ui = { i, date: today, active: +arg, count: value, editing: false };
    render();
    say(`Set ${+arg + 1} is no longer logged`);
  },
  week(arg) { location.replace(weekLink(arg)); },
  timer() {
    const e = L.session(state, today).exercises[ui.i];
    startTimer({ at: `timer/${ui.i}`, i: ui.i, back: `#exercise/${ui.i}`, right: `${ui.i + 1} of ${L.session(state, today).exercises.length}`, phases: makePhases(e, ui.count) });
  },
  stretch(kind) {
    startTimer({ at: `stretch/${kind}/go`, kind, back: `#stretch/${kind}`, right: STRETCH[kind].name, phases: stretchPhases(routine(kind, L.session(state, today).workout)) });
  },
  rate(arg) {
    lastTouch = Date.now();
    if (!save(L.rate(state, today, ui.i, arg))) return;
    render();
    say(`Saved: ${L.RATINGS[arg]}`);
  },
  toggle() {
    if (timer.running) stopTimer(); else runTimer();
    paintTimer();
  },
  skip() { endPhase(true); },
  month(arg) {
    const [y, m] = (shownMonth ?? today).split('-').map(Number);
    shownMonth = new Date(Date.UTC(y, m - 1 + +arg, 1)).toISOString().slice(0, 7);
    render();
  },
  export: exportBackup,
  pickFile() { $('#file').click(); },
  cancelRestore() { found = null; render(); },
  restore() {
    if (!save(found.data)) return;
    found = null;
    location.hash = 'today';
  },
};

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-do]');
  if (button) actions[button.dataset.do](button.dataset.arg);
});
addEventListener('hashchange', render);
// Opened again after hours in the background: it may be a new day.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (timer?.running) runTimerAgain(); else if (!$('#plan')) render(); // a half-filled setup form must not be reset
});
// Another tab saved something: use that instead of writing over it.
addEventListener('storage', (event) => { if (event.key === KEY) { state = load(); render(); } });
quiet.addEventListener('change', () => { playing = !quiet.matches; render(); });

/** The phone drops the wake lock in the background; the end time still holds. */
function runTimerAgain() {
  const { end } = timer;
  runTimer();
  timer.end = end;
}

/** The opening screen. app.css shows it only in the home screen app, and fades it out. */
function playIntro() {
  const intro = document.getElementById('intro'), svg = intro.querySelector('svg');
  if (getComputedStyle(intro).display === 'none') return;
  const ex = findExercise('Marching high knees'), line = timeline(ex), st = stage(ex, line), start = performance.now();
  const next = (now) => {
    paint(svg, line, st, line.start + (now - start) / 1000);
    if (!quiet.matches && intro.isConnected && now - start < 3000) requestAnimationFrame(next);
  };
  next(start);
  intro.addEventListener('click', () => intro.remove());
}

render();
playIntro();
// Offline use. Skipped on localhost so that edits show up straight away.
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js');
