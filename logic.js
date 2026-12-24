// The app's rules: which workout is due, rollover, rest days, how hard it is, streaks and backups.
// Nothing here touches the screen or storage. Dates are 'YYYY-MM-DD' in the phone's local time.
import { PLAN, DAYS, AREAS, FINISHERS, findExercise } from './exercises.js';

/** The 12 workouts in the order they come up: Week A, then Week B, then A again. */
export const WORKOUTS = Object.entries(PLAN).flatMap(([week, days]) =>
  Object.entries(days).map(([day, exercises], i) => ({ id: `${week}${i + 1}`, name: DAYS[day], exercises })));

export const VERSIONS = ['easier', 'standard', 'harder'];
const SATURDAY = 5;

// ---- dates

const noon = (key) => new Date(`${key}T12:00:00Z`);
export const localKey = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
export const addDays = (key, n) => {
  const d = noon(key);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const daysBetween = (a, b) => Math.round((noon(b) - noon(a)) / 864e5);
/** 0 is Monday, 6 is Sunday. */
export const weekday = (key) => (noon(key).getUTCDay() + 6) % 7;
export const monday = (key) => addDays(key, -weekday(key));
export const format = (key, options) => noon(key).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
export const dayName = (key) => format(key, { weekday: 'long' });

// ---- what was done

export const emptyState = () => ({
  version: 2, started: null, profile: null, choices: {}, days: {}, lastLogged: null, lastBackup: null,
});

/** A day counts as soon as one set is logged, even if the workout was cut short. */
export const trained = (state, key) => !!state.days[key]?.exercises.some((e) => e.sets.some((v) => v > 0));
export const trainedDays = (state) => Object.keys(state.days).filter((k) => trained(state, k)).sort();
const lastTrained = (state, before) => trainedDays(state).filter((k) => k < before).at(-1) ?? null;

/** The exercise as it was logged the last time before `date`, or null. */
export function lastTime(state, name, date) {
  for (const key of trainedDays(state).filter((k) => k < date).reverse()) {
    const found = state.days[key].exercises.find((e) => e.name === name && e.sets.some((v) => v !== null));
    if (found) return found;
  }
  return null;
}

// ---- what is due

/** Workouts follow a fixed order, so a missed day simply moves everything back. */
function dueIndex(state, date) {
  const last = lastTrained(state, date);
  return last ? (WORKOUTS.findIndex((w) => w.id === state.days[last].workout) + 1) % WORKOUTS.length : 0;
}

// ---- how hard it should be
//
// Each area (push, legs, core, cardio, mobility) has a strength score, 0 for a new beginner and about 100 for someone
// fit. Scores are worked out from the setup answers and every logged day since, so undoing a set or changing a rating
// always corrects the plan. The numbers in this part are judgement, not science: tune them here.

export const GOALS = { lose: 'Lose weight', strength: 'Get stronger', general: 'General fitness' };
export const FITNESS = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
export const RATINGS = { easy: 'Too easy', right: 'Just right', hard: 'Too hard' };
const START = { beginner: 0, intermediate: 55, advanced: 85 };
const LOWEST = -10, HIGHEST = 120;
/** The score at which easy, medium and hard exercises start to appear. */
const UNLOCK = [0, 30, 60];
/** What a rating adds to the area's score, and to that one exercise on top. */
const GAIN = { easy: 8, right: 4, hard: -10 }, TUNE = { easy: 8, right: 0, hard: -12 };
/** The first workouts count double, while the app is still learning where you are. */
const LEARNING = 6;
const REST = { lose: 30, strength: 60, general: 45 };

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

/** Age and body mass only make the start gentler, never harder. Unknown answers change nothing. */
function startScores({ fitness, age, height, weight }) {
  const bmi = height && weight ? weight / (height / 100) ** 2 : 0;
  const forAge = age >= 60 ? 10 : age >= 45 ? 5 : 0, forWeight = bmi >= 30 ? 10 : bmi >= 27 ? 5 : 0;
  return Object.fromEntries(AREAS.map((area) => [area, Math.max(LOWEST, START[fitness] - forAge - (['push', 'legs', 'cardio'].includes(area) ? forWeight : 0))]));
}

/** 'easy', 'right' or 'hard': the rating, or a guess from what was logged if there is none. Null if nothing was logged. */
export function feelOf(e) {
  const logged = e.sets.filter((v) => v !== null);
  if (!logged.length) return null;
  const share = mean(logged) / e.target;
  return e.rating ?? (share < 0.7 ? 'hard' : share > 1.3 ? 'easy' : 'right');
}
const reached = (e) => e.sets.every((v) => v !== null) && mean(e.sets) >= e.target * 0.95;

/** What most of a day's exercises felt like: 'easy', 'hard', or 'right' when it was mixed. */
export function verdict(day) {
  const feels = day.exercises.map(feelOf).filter(Boolean);
  return ['hard', 'easy'].find((f) => feels.filter((x) => x === f).length * 2 > feels.length) ?? 'right';
}

/** A break lowers every score, so coming back starts lighter. */
const easeFor = (days) => (days > 14 ? 20 : days >= 8 ? 8 : 0);

const forms = new WeakMap(); // state -> date -> form; states are never changed in place
/** Where someone stands on a date: the score per area, the extra per exercise, how the last workout felt, and days off since. */
export function formOn(state, date) {
  const seen = forms.get(state) ?? forms.set(state, new Map()).get(state);
  if (!seen.has(date)) seen.set(date, workOutForm(state, date));
  return seen.get(date);
}
function workOutForm(state, date) {
  const { profile } = state, scores = startScores(profile), extra = {};
  const pace = profile.age >= 60 ? 0.75 : 1;
  const shift = (area, by) => { scores[area] = clamp(scores[area] + by, LOWEST, HIGHEST); };
  let last = null, done = 0;
  for (const key of trainedDays(state).filter((k) => k >= profile.since && k < date)) {
    if (last) for (const area of AREAS) shift(area, -easeFor(daysBetween(last, key)));
    const weight = done++ < LEARNING ? 2 : 1, changes = {};
    for (const e of state.days[key].exercises) {
      const feel = feelOf(e), area = findExercise(e.name)?.area;
      if (!feel || !area) continue;
      (changes[area] ??= []).push(feel === 'right' ? (reached(e) ? GAIN.right * pace : 0) : GAIN[feel] * weight * (feel === 'easy' ? pace : 1));
      extra[e.name] = clamp((extra[e.name] ?? 0) + TUNE[feel], -40, 40);
    }
    for (const [area, list] of Object.entries(changes)) shift(area, mean(list));
    // While learning, a day that was clearly too easy or too hard says something about the other areas as well.
    const mood = verdict(state.days[key]);
    if (weight > 1 && mood !== 'right') for (const area of AREAS) if (!changes[area]) shift(area, (GAIN[mood] / 2) * (mood === 'easy' ? pace : 1));
    last = key;
  }
  const off = last ? daysBetween(last, date) : 0;
  for (const area of AREAS) shift(area, -easeFor(off));
  return { scores, extra, off: easeFor(off) ? off : 0, mood: last ? verdict(state.days[last]) : 'right', last };
}

/** Level 1 to 10, with the number of exercises and sets that go with it. */
export function levelOn(state, date) {
  const score = mean(Object.values(formOn(state, date).scores));
  const count = 4 + [20, 40, 65, 80, 90, 100].filter((at) => score >= at).length;
  return { level: clamp(1 + Math.floor(score / 12), 1, 10), count, sets: score < 15 ? 2 : 3 };
}

/** How far past an exercise's starting point someone is; 25 or so is a comfortable full set. */
const reach = (form, ex) => form.scores[ex.area] - UNLOCK[ex.tier - 1] + (form.extra[ex.name] ?? 0);
const usualVersion = (form, ex) => (reach(form, ex) < 10 ? 'easier' : reach(form, ex) < 60 ? 'standard' : 'harder');

/** One exercise ready to log: version, target and empty sets. `mood` is how the workout before it felt. */
function prescribe(state, form, ex, sets, mood) {
  const usual = usualVersion(form, ex), version = state.choices[ex.name] ?? usual;
  let amount = (ex.reps ?? ex.secs) * clamp(0.5 + reach(form, ex) / 50, 0.3, usual === 'harder' ? 1 : 1.2);
  amount *= { hard: 0.8, easy: 1.1, right: 1 }[mood];
  const round = { hard: Math.floor, easy: Math.ceil, right: Math.round }[mood], tidy = (n, by) => round(+(n / by).toFixed(4)) * by;
  const target = ex.secs ? Math.max(10, tidy(amount, 5)) : Math.max(3, tidy(amount, ex.reps >= 16 ? 2 : 1));
  return { name: ex.name, version, unit: ex.reps ? 'reps' : 'seconds', target, perSide: !!ex.perSide, sets: Array(sets).fill(null) };
}

/** Picks the day's exercises: the hardest unlocked ones first, but no more than half of them newly unlocked. */
function pick(form, goal, workout, count, mood) {
  const score = (ex) => form.scores[ex.area] - (mood === 'hard' ? 10 : 0) + (goal === 'strength' && ex.area !== 'cardio' && ex.tier > 1 ? 10 : 0) - UNLOCK[ex.tier - 1];
  const open = (ex) => ex.tier === 1 || score(ex) >= 0, fresh = (ex) => ex.tier > 1 && score(ex) < 20;
  const strengthFirst = (ex) => (goal === 'strength' && ['push', 'legs', 'core'].includes(ex.area) ? 0 : 1);
  const order = workout.exercises.filter(open).sort((a, b) => strengthFirst(a) - strengthFirst(b) || b.tier - a.tier);
  const chosen = [], left = [];
  for (const ex of order) (fresh(ex) && chosen.filter(fresh).length >= Math.floor(count / 2) ? left : chosen).push(ex);
  // If not enough is unlocked yet, the easiest of what is left fills the day.
  const rest = workout.exercises.filter((ex) => !open(ex)).sort((a, b) => a.tier - b.tier);
  const list = [...chosen, ...left, ...rest].slice(0, count);
  return workout.exercises.filter((ex) => list.includes(ex));
}

/** Seconds of rest between sets; the goal decides. */
export const restSeconds = (state) => REST[state.profile.goal];

/**
 * The workout for a date: what was logged, or else what is due, ready to log.
 * For days still to come, `index` says which workout falls on it and `asOf` is the day we know the form for.
 */
export function session(state, date, { index = dueIndex(state, date), asOf = date } = {}) {
  if (state.days[date]) return state.days[date];
  const due = WORKOUTS[index], form = formOn(state, asOf), { goal } = state.profile, { count, sets } = levelOn(state, asOf);
  // How the last workout felt only changes the one right after it.
  const mood = form.last && index === dueIndex(state, date) ? form.mood : 'right';
  const exercises = pick(form, goal, due, count, mood);
  // To lose weight, the Push, Legs and Core days end with a few minutes of easy cardio.
  const slot = index % 6;
  if (goal === 'lose' && slot < 3) exercises.splice(-1, 1, FINISHERS[index < 6 ? slot : slot + 3]);
  return { workout: due.id, name: due.name, exercises: exercises.map((ex) => prescribe(state, form, ex, sets, mood)) };
}

/** Why the next workout is lighter or harder than usual, or null. */
export function reason(state, date) {
  const { off, mood } = formOn(state, date);
  if (off) return `You had ${off - 1} days off, so this starts lighter.`;
  return { hard: 'Most of your last workout was too hard, so this one has fewer reps and nothing new.', easy: 'Most of your last workout was too easy, so this one has more reps.' }[mood] ?? null;
}

export function logSet(state, date, exercise, set, value, now = new Date()) {
  const day = structuredClone(session(state, date));
  day.exercises[exercise].sets[set] = value;
  return { ...state, days: { ...state.days, [date]: day }, lastLogged: now.toISOString() };
}

/** Takes a logged set back. A day with nothing left on it is dropped, as if it was never started. */
export function undoSet(state, date, exercise, set, now = new Date()) {
  const next = logSet(state, date, exercise, set, null, now);
  delete next.days[date].exercises[exercise].rating;
  if (next.days[date].exercises.every((e) => e.sets.every((v) => v === null))) delete next.days[date];
  return next;
}

/** Saves how an exercise felt. A choice of version that no longer fits is dropped, so the plan can move on. */
export function rate(state, date, exercise, rating, now = new Date()) {
  const day = structuredClone(session(state, date)), e = day.exercises[exercise], choices = { ...state.choices };
  e.rating = rating;
  if ((rating === 'easy' && choices[e.name] === 'easier') || (rating === 'hard' && choices[e.name] === 'harder')) delete choices[e.name];
  return { ...state, choices, days: { ...state.days, [date]: day }, lastLogged: now.toISOString() };
}

export function chooseVersion(state, date, exercise, version) {
  const { name } = session(state, date).exercises[exercise];
  const choices = { ...state.choices, [name]: version };
  // Choosing the usual version again means "no preference", so the plan decides from then on.
  if (version === usualVersion(formOn(state, date), findExercise(name))) delete choices[name];
  const days = { ...state.days };
  if (days[date]) {
    days[date] = structuredClone(days[date]);
    days[date].exercises[exercise].version = version;
  }
  return { ...state, choices, days };
}

const missed = (state, key, today) => weekday(key) < SATURDAY && key >= state.started && key < today && !trained(state, key);
const span = (from, to) => Array.from({ length: Math.max(0, daysBetween(from, to)) }, (_, i) => addDays(from, i));

/** 'workout', 'rest', or 'optional': a Saturday after a missed day that week. */
export function kindOf(state, date, today = date) {
  if (state.days[date] || weekday(date) < SATURDAY) return 'workout';
  return weekday(date) === SATURDAY && span(monday(date), date).some((k) => missed(state, k, today)) ? 'optional' : 'rest';
}

/** The day this date's workout was first due, if it rolled over within the last week. */
export function movedFrom(state, date) {
  const last = lastTrained(state, date);
  const first = span(last ? addDays(last, 1) : state.started, date).find((k) => missed(state, k, date));
  return first && daysBetween(first, date) < 7 ? first : null;
}

/** The date to judge the coming days by: a workout already done today counts. */
const known = (state, today) => (trained(state, today) ? addDays(today, 1) : today);

/** The next workout after `date`, and the weekday it falls on. */
export function upcoming(state, date) {
  let key = addDays(date, 1);
  while (weekday(key) >= SATURDAY) key = addDays(key, 1);
  return { date: key, session: session(state, key, { asOf: known(state, date) }) };
}

/** Which workout falls on a date. After today, this assumes every workout before it gets done on time. */
function planned(state, today, date) {
  if (date <= today) return dueIndex(state, date);
  const todayToDo = kindOf(state, today) === 'workout' && !trained(state, today) ? 1 : 0;
  const between = span(addDays(today, 1), date).filter((k) => weekday(k) < SATURDAY).length;
  return (dueIndex(state, addDays(today, 1)) + todayToDo + between) % WORKOUTS.length;
}

/** One day as seen from today: 'workout', 'optional', 'missed', 'rest', or 'before' the app was first used. */
export function dayView(state, today, date) {
  const row = { date, today: date === today, done: trained(state, date), kind: kindOf(state, date, today) };
  const over = date < today && !row.done;
  if (row.kind === 'rest' || (over && weekday(date) >= SATURDAY)) return { ...row, kind: 'rest' };
  if (over && date < state.started) return { ...row, kind: 'before' };
  row.session = session(state, date, { index: planned(state, today, date), asOf: date > today ? known(state, today) : date });
  if (!over) return row;
  const doneOn = trainedDays(state).find((k) => k > date);
  return { ...row, kind: 'missed', movedTo: doneOn ?? (weekday(today) < SATURDAY ? today : upcoming(state, today).date) };
}

/** Monday to Sunday of the week that `date` is in. */
export const weekView = (state, today, date = today) =>
  span(monday(date), addDays(monday(date), 7)).map((key) => dayView(state, today, key));

/** Longest run of workout days with no missed weekday. Rest days neither add nor break. */
export function longestStreak(state, today) {
  if (!state.started) return 0;
  let run = 0, best = 0;
  const first = trainedDays(state)[0] ?? state.started;
  for (const key of span(first < state.started ? first : state.started, addDays(today, 1))) {
    if (trained(state, key)) best = Math.max(best, ++run);
    else if (weekday(key) < SATURDAY && key < today) run = 0;
  }
  return best;
}

// ---- setup

/** Saves the setup answers. A new fitness level starts the plan again from there; anything else keeps the progress made. */
export function setProfile(state, today, answers) {
  const same = state.profile?.fitness === answers.fitness;
  return { ...state, started: state.started ?? today, profile: { ...answers, since: same ? state.profile.since : today } };
}

/** Allowed values for the optional numbers in the setup: age in years, height in cm, weight in kg. */
export const RANGES = { age: [10, 100], height: [100, 230], weight: [30, 250] };
const inRange = (key, v) => v === null || (typeof v === 'number' && v >= RANGES[key][0] && v <= RANGES[key][1]);

// ---- backup

export const isDate = (k) => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && !Number.isNaN(+noon(k)) && addDays(k, 0) === k;
const isTime = (t) => typeof t === 'string' && !Number.isNaN(Date.parse(t));
const isText = (s) => typeof s === 'string' && s.length > 0 && s.length < 200;

/** Rebuilds saved data from known fields only, and throws if any of it is damaged. */
export function cleanState(raw) {
  const need = (ok, what) => { if (!ok) throw new Error(`The ${what} is damaged.`); };
  // Version 1 had a level and a "last 2 weeks" question instead of a profile. Its workouts carry over; the setup is asked again.
  need(raw && typeof raw === 'object' && [1, 2].includes(raw.version), 'file format');
  const state = emptyState();
  need(raw.started == null || isDate(raw.started), '"started" date');
  state.started = raw.started ?? null;
  if (raw.version === 2 && raw.profile) {
    const p = raw.profile;
    need(Object.hasOwn(GOALS, p.goal) && Object.hasOwn(FITNESS, p.fitness) && isDate(p.since) && state.started && Object.keys(RANGES).every((k) => inRange(k, p[k])), 'setup');
    state.profile = { goal: p.goal, fitness: p.fitness, age: p.age, height: p.height, weight: p.weight, since: p.since };
  }
  for (const k of ['lastLogged', 'lastBackup']) {
    need(raw[k] == null || isTime(raw[k]), `"${k}" time`);
    state[k] = raw[k] ?? null;
  }
  for (const [name, version] of Object.entries(raw.choices ?? {})) {
    need(isText(name) && VERSIONS.includes(version), 'list of exercise choices');
    state.choices[name] = version;
  }
  need(raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days), 'workout list');
  for (const [key, day] of Object.entries(raw.days)) {
    need(isDate(key), 'workout list');
    const what = `workout on ${key}`;
    need(day && WORKOUTS.some((w) => w.id === day.workout) && isText(day.name) && Array.isArray(day.exercises) && day.exercises.length, what);
    state.days[key] = {
      workout: day.workout, name: day.name,
      exercises: day.exercises.map((e) => {
        need(e && isText(e.name) && VERSIONS.includes(e.version) && ['reps', 'seconds'].includes(e.unit) && e.target > 0 && Number.isInteger(e.target)
          && Array.isArray(e.sets) && [2, 3].includes(e.sets.length) && (e.rating === undefined || Object.hasOwn(RATINGS, e.rating)) && e.sets.every((v) => v === null || (Number.isInteger(v) && v >= 0 && v < 1000)), what);
        return { name: e.name, version: e.version, unit: e.unit, target: e.target, perSide: !!e.perSide, sets: [...e.sets], ...(e.rating && { rating: e.rating }) };
      }),
    };
  }
  need(state.started || !Object.keys(state.days).length, 'start date');
  return state;
}

export const makeBackup = (state, now = new Date()) =>
  JSON.stringify({ app: 'room-workout', exported: now.toISOString(), data: { ...state, lastBackup: now.toISOString() } }, null, 2);

export function readBackup(text) {
  let file;
  try { file = JSON.parse(text); } catch { throw new Error('This is not a backup file.'); }
  if (file?.app !== 'room-workout') throw new Error('This is not a backup from this app.');
  const state = cleanState(file.data);
  if (!state.started) throw new Error('This backup is empty.');
  return state;
}

/** Workouts logged since the last backup. */
export function notBackedUp(state) {
  if (!state.lastBackup) return trainedDays(state).length;
  const since = localKey(new Date(state.lastBackup));
  const later = trainedDays(state).filter((k) => k > since).length;
  return later || (state.lastLogged > state.lastBackup ? 1 : 0);
}
