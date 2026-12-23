// The app's rules: which workout is due, rollover, rest days, levels, streaks and backups.
// Nothing here touches the screen or storage. Dates are 'YYYY-MM-DD' in the phone's local time.
import { PLAN, DAYS } from './exercises.js';

/** The 12 workouts in the order they come up: Week A, then Week B, then A again. */
export const WORKOUTS = Object.entries(PLAN).flatMap(([week, days]) =>
  Object.entries(days).map(([day, exercises], i) => ({ id: `${week}${i + 1}`, name: DAYS[day], exercises })));

export const LEVELS = {
  1: { count: 5, text: '5 exercises, easier versions' },
  2: { count: 6, text: '6 exercises, standard versions' },
  3: { count: 8, text: '8 exercises, standard versions' },
  4: { count: 10, text: '10 exercises, standard versions' },
  5: { count: 10, text: '10 exercises, harder where you hit every target last time' },
};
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
  version: 1, started: null, asked: null, checked: null, eased: null,
  level: 1, note: null, choices: {}, days: {}, lastLogged: null, lastBackup: null,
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

function defaultVersion(state, name, date) {
  if (state.level === 1) return 'easier';
  if (state.level < 5) return 'standard';
  const last = lastTime(state, name, date);
  return last && last.version !== 'easier' && last.sets.every((v) => v >= last.target) ? 'harder' : 'standard';
}

/** The workout for a date: what was logged, or else what is due, ready to log. */
export function session(state, date, index = dueIndex(state, date)) {
  if (state.days[date]) return state.days[date];
  const due = WORKOUTS[index];
  return {
    workout: due.id, name: due.name,
    exercises: due.exercises.slice(0, LEVELS[state.level].count).map((ex) => ({
      name: ex.name, version: state.choices[ex.name] ?? defaultVersion(state, ex.name, date),
      unit: ex.reps ? 'reps' : 'seconds', target: ex.reps ?? ex.secs, perSide: !!ex.perSide, sets: [null, null, null],
    })),
  };
}

export function logSet(state, date, exercise, set, value, now = new Date()) {
  const day = structuredClone(session(state, date));
  day.exercises[exercise].sets[set] = value;
  return { ...state, days: { ...state.days, [date]: day }, lastLogged: now.toISOString() };
}

/** Takes a logged set back. A day with nothing left on it is dropped, as if it was never started. */
export function undoSet(state, date, exercise, set, now = new Date()) {
  const next = logSet(state, date, exercise, set, null, now);
  if (next.days[date].exercises.every((e) => e.sets.every((v) => v === null))) delete next.days[date];
  return next;
}

export function chooseVersion(state, date, exercise, version) {
  const { name } = session(state, date).exercises[exercise];
  const choices = { ...state.choices, [name]: version };
  // Choosing the usual version again means "no preference", so the level decides from then on.
  if (version === defaultVersion(state, name, date)) delete choices[name];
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

/** The next workout after `date`, and the weekday it falls on. */
export function upcoming(state, date) {
  let key = addDays(date, 1);
  while (weekday(key) >= SATURDAY) key = addDays(key, 1);
  return { date: key, session: session(state, key) };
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
  row.session = session(state, date, planned(state, today, date));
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

// ---- levels

/** Days since the last workout, or since the last "have you exercised?" answer if that is later. */
function idle(state, today) {
  const last = lastTrained(state, addDays(today, 1)) ?? '';
  const since = last > state.asked ? last : state.asked;
  return { since, days: daysBetween(since, today) };
}

export const needsQuestion = (state, today) => !state.started || idle(state, today).days > 14;

export function answer(state, today, active) {
  const first = !state.started;
  let level = active ? 2 : 1;
  if (!first && active) level = Math.max(1, state.eased === idle(state, today).since ? state.level : state.level - 1);
  const note = first || level === state.level ? null : { from: state.level, to: level, why: 'You have had a long break, so this starts lighter.' };
  return { ...state, started: state.started ?? today, asked: today, checked: monday(today), level, note };
}

/** Share of target reps or seconds reached on the days trained, 0 to 1. Going over does not make up for a miss. */
export function hitRate(state, keys) {
  const sets = keys.flatMap((k) => state.days[k].exercises.flatMap((e) => e.sets.map((v) => Math.min(1, (v ?? 0) / e.target))));
  return sets.length ? sets.reduce((a, b) => a + b, 0) / sets.length : 0;
}

/** Run whenever the app opens: checks each finished week once, then any break. */
export function checkIn(state, today) {
  if (needsQuestion(state, today)) return state;
  let { level, eased, checked } = state, why = '';
  for (; checked < monday(today); checked = addDays(checked, 7)) {
    const keys = span(checked, addDays(checked, 7)).filter((k) => trained(state, k));
    const rate = hitRate(state, keys), percent = Math.floor(rate * 100);
    if (keys.length >= 4 && rate >= 0.8 && level < 5) {
      level++;
      why = `You trained ${keys.length} days and reached ${percent}% of your targets.`;
    } else if (keys.length && rate < 0.5 && level > 1) {
      level--;
      why = `You reached ${percent}% of your targets, so this makes it easier to finish.`;
    }
  }
  const { since, days } = idle(state, today);
  if (days >= 8 && eased !== since) {
    eased = since;
    if (level > 1) {
      level--;
      why = `You had a ${days}-day break, so this eases you back in.`;
    }
  }
  const note = level === state.level ? state.note : { from: state.level, to: level, why };
  return { ...state, level, eased, checked, note };
}

// ---- backup

export const isDate = (k) => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && !Number.isNaN(+noon(k)) && addDays(k, 0) === k;
const isTime = (t) => typeof t === 'string' && !Number.isNaN(Date.parse(t));
const isText = (s) => typeof s === 'string' && s.length > 0 && s.length < 200;
const isLevel = (n) => Number.isInteger(n) && n >= 1 && n <= 5;

/** Rebuilds saved data from known fields only, and throws if any of it is damaged. */
export function cleanState(raw) {
  const need = (ok, what) => { if (!ok) throw new Error(`The ${what} is damaged.`); };
  need(raw && typeof raw === 'object' && raw.version === 1, 'file format');
  need(isLevel(raw.level), 'level');
  const state = { ...emptyState(), level: raw.level };
  for (const k of ['started', 'asked', 'checked', 'eased']) {
    need(raw[k] == null || isDate(raw[k]), `"${k}" date`);
    state[k] = raw[k] ?? null;
  }
  need(!state.started || (state.asked && state.checked), 'start date');
  for (const k of ['lastLogged', 'lastBackup']) {
    need(raw[k] == null || isTime(raw[k]), `"${k}" time`);
    state[k] = raw[k] ?? null;
  }
  if (raw.note) {
    need(isLevel(raw.note.from) && isLevel(raw.note.to) && isText(raw.note.why), 'level note');
    state.note = { from: raw.note.from, to: raw.note.to, why: raw.note.why };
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
          && Array.isArray(e.sets) && e.sets.length === 3 && e.sets.every((v) => v === null || (Number.isInteger(v) && v >= 0 && v < 1000)), what);
        return { name: e.name, version: e.version, unit: e.unit, target: e.target, perSide: !!e.perSide, sets: [...e.sets] };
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
