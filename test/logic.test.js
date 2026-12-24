import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../logic.js';
import { findExercise } from '../exercises.js';

// 2026-12-07, -14, -21 and -28 are Mondays.
const person = (more = {}) => ({ goal: 'general', fitness: 'intermediate', age: null, height: null, weight: null, ...more });
const start = (date, more) => L.setProfile(L.emptyState(), date, person(more));
/** Logs every set of the day's workout at `share` of its target, and rates each exercise if told to. */
const train = (state, date, share = 1, rating = null) => L.session(state, date).exercises.reduce((s, e, i) => {
  const logged = e.sets.reduce((t, _, k) => L.logSet(t, date, i, k, Math.round(e.target * share)), s);
  return rating ? L.rate(logged, date, i, rating) : logged;
}, state);
const trainAll = (state, dates, share) => dates.reduce((s, d) => train(s, d, share), state);
const dec = (...days) => days.map((d) => `2026-12-${String(d).padStart(2, '0')}`);

test('a missed day rolls the workout over and nothing is skipped', () => {
  let s = train(start('2026-12-21'), '2026-12-21');
  assert.equal(L.session(s, '2026-12-22').name, 'Legs');
  assert.equal(L.session(s, '2026-12-23').name, 'Legs');
  assert.equal(L.movedFrom(s, '2026-12-23'), '2026-12-22');
  assert.equal(L.movedFrom(s, '2026-12-22'), null);
  const names = L.weekView(s, '2026-12-23').map((r) => r.session?.name ?? r.name ?? r.optional ?? r.kind);
  assert.deepEqual(names, ['Push', 'Legs', 'Legs', 'Back and core', 'Easy cardio and mobility', 'Full body', 'rest']);
  const [, tuesday] = L.weekView(s, '2026-12-23');
  assert.equal(tuesday.kind, 'missed');
  assert.equal(tuesday.movedTo, '2026-12-23');
  s = train(s, '2026-12-23');
  assert.deepEqual(L.weekView(s, '2026-12-23').map((r) => r.session?.name ?? r.name ?? r.optional ?? r.kind), names);
});

test('all 12 workouts come up before one repeats, on weekdays only', () => {
  let s = start('2026-12-07');
  const seen = [];
  for (let d = '2026-12-07'; seen.length < 13; d = L.addDays(d, 1)) {
    if (L.kindOf(s, d) !== 'workout') { assert.ok(L.weekday(d) > 4); continue; }
    s = train(s, d);
    seen.push(s.days[d].workout);
  }
  assert.equal(new Set(seen.slice(0, 12)).size, 12);
  assert.equal(seen[12], seen[0]);
});

test('Saturday is optional only after a missed day, and never owed', () => {
  const full = trainAll(start('2026-12-21'), dec(21, 22, 23, 24, 25));
  assert.equal(L.kindOf(full, '2026-12-26'), 'rest');
  const short = trainAll(start('2026-12-21'), dec(21, 22, 23, 24));
  assert.equal(L.kindOf(short, '2026-12-26'), 'optional');
  assert.equal(L.kindOf(short, '2026-12-27'), 'rest');
  assert.equal(L.weekView(short, '2026-12-26')[5].session.name, 'Full body');
  assert.equal(L.weekView(short, '2026-12-26')[4].movedTo, '2026-12-28');
  assert.equal(L.upcoming(short, '2026-12-26').session.name, 'Full body');
  assert.equal(L.upcoming(train(short, '2026-12-26'), '2026-12-26').session.name, 'Conditioning');
  // Days before the app was first used are not missed.
  assert.equal(L.kindOf(train(start('2026-12-25'), '2026-12-25'), '2026-12-26'), 'rest');
});

test('stopping early counts, but a set logged as 0 does not', () => {
  const s = start('2026-12-21');
  assert.equal(L.session(L.logSet(s, '2026-12-21', 0, 0, 3), '2026-12-22').name, 'Legs');
  assert.equal(L.session(L.logSet(s, '2026-12-21', 0, 0, 0), '2026-12-22').name, 'Push');
});

test('any week can be viewed, and future weeks follow what has been done', () => {
  const ids = (s, today, date) => L.weekView(s, today, date).map((r) => r.session?.workout ?? r.kind);
  const s = trainAll(start('2026-12-14'), dec(14, 15, 16, 17, 18, 21));
  // Tuesday still to do: next week carries on from Friday's workout.
  assert.deepEqual(ids(s, '2026-12-22'), ['A6', 'B1', 'B2', 'B3', 'B4', 'rest', 'rest']);
  assert.deepEqual(ids(s, '2026-12-22', '2026-12-28'), ['B5', 'B6', 'A1', 'A2', 'A3', 'rest', 'rest']);
  // Doing Tuesday's workout changes nothing; missing it moves everything after it.
  assert.deepEqual(ids(train(s, '2026-12-22'), '2026-12-22', '2026-12-28'), ['B5', 'B6', 'A1', 'A2', 'A3', 'rest', 'rest']);
  assert.deepEqual(ids(s, '2026-12-23', '2026-12-28'), ['B4', 'B5', 'B6', 'A1', 'A2', 'rest', 'rest']);
  // The plan matches what is really due once those days come.
  let t = s;
  for (const d of dec(22, 23, 24, 25, 28)) t = train(t, d);
  assert.equal(t.days['2026-12-28'].workout, 'B5');
  // Past weeks show what was logged, and when a missed workout was done.
  assert.deepEqual(L.weekView(s, '2026-12-22', '2026-12-16').map((r) => r.done), [true, true, true, true, true, false, false]);
  assert.deepEqual(ids(s, '2026-12-22', '2026-12-09'), ['before', 'before', 'before', 'before', 'before', 'rest', 'rest']);
  const late = trainAll(start('2026-12-14'), dec(14, 15, 16, 17, 21));
  const friday = L.dayView(late, '2026-12-22', '2026-12-18');
  assert.deepEqual([friday.kind, friday.session.workout, friday.movedTo], ['missed', 'A5', '2026-12-21']);
});

test('undoing a set takes it back, and undoing them all clears the day', () => {
  const s = start('2026-12-21'), day = '2026-12-21';
  let t = L.logSet(L.logSet(s, day, 0, 0, 12), day, 1, 0, 9);
  t = L.undoSet(t, day, 0, 0);
  assert.deepEqual(t.days[day].exercises.slice(0, 2).map((e) => e.sets), [[null, null, null], [9, null, null]]);
  t = L.undoSet(t, day, 1, 0);
  assert.deepEqual(t.days, {});
  assert.equal(L.longestStreak(t, day), 0);
  assert.equal(L.session(t, '2026-12-22').name, 'Push'); // nothing was done, so it is still due
  // A Saturday started by accident goes back to being optional.
  const sat = trainAll(start('2026-12-21'), dec(21, 22, 23, 24));
  assert.equal(L.kindOf(L.undoSet(L.logSet(sat, '2026-12-26', 0, 0, 5), '2026-12-26', 0, 0), '2026-12-26'), 'optional');
});

const names = (state, date) => L.session(state, date).exercises.map((e) => e.name);
const amount = (state, date) => L.session(state, date).exercises.reduce((n, e) => n + e.target * e.sets.length, 0);
const tiers = (state, date) => names(state, date).map((n) => findExercise(n).tier);

test('the fitness level sets the number of exercises, sets, versions and how hard they are', () => {
  const at = (fitness) => { const s = start('2026-12-07', { fitness }); return [L.session(s, '2026-12-07').exercises, tiers(s, '2026-12-07')]; };
  const [beginner, easy] = at('beginner');
  assert.equal(beginner.length, 4);
  assert.ok(beginner.every((e) => e.sets.length === 2 && e.version === 'easier' && e.target <= Math.ceil((findExercise(e.name).reps ?? findExercise(e.name).secs) * 0.5)));
  assert.deepEqual(easy, [1, 1, 1, 1]);
  const [middle, medium] = at('intermediate');
  assert.deepEqual([middle.length, middle[0].sets.length, middle[0].target, Math.max(...medium)], [6, 3, 10, 2]);
  const [advanced, hard] = at('advanced');
  assert.deepEqual([advanced.length, Math.max(...hard)], [8, 3]);
  assert.ok(advanced.some((e) => e.version === 'harder'));
});

test('age, height and weight only make the start gentler', () => {
  const total = (more) => amount(start('2026-12-07', more), '2026-12-07');
  assert.equal(total({ age: 25, height: 180, weight: 72 }), total());
  assert.ok(total({ age: 62 }) < total());
  assert.ok(total({ height: 170, weight: 95 }) < total());
  assert.equal(total({ weight: 95 }), total()); // weight says nothing without height
});

test('the goal changes the mix', () => {
  const lose = start('2026-12-07', { goal: 'lose' }), last = (d) => findExercise(names(lose, d).at(-1)).area;
  assert.equal(last('2026-12-07'), 'cardio');
  assert.equal(names(lose, '2026-12-07').length, 6);
  const areas = (goal) => names({ ...start('2026-12-07', { goal }), days: { '2026-12-06': { workout: 'A5', name: 'x', exercises: [{ sets: [1] }] } } }, '2026-12-07').filter((n) => findExercise(n).area === 'cardio').length;
  assert.ok(areas('strength') < areas('general'));
  assert.deepEqual(['lose', 'general', 'strength'].map((goal) => L.restSeconds(start('2026-12-07', { goal }))), [30, 45, 60]);
});

test('a rating changes that exercise, similar ones and the next workout', () => {
  const s = start('2026-12-07'), day = '2026-12-07', next = '2026-12-08';
  const after = (rating) => train(s, day, 1, rating);
  assert.ok(amount(after('hard'), next) < amount(after('right'), next));
  assert.ok(amount(after('easy'), next) > amount(after('right'), next));
  assert.ok(L.formOn(after('hard'), next).scores.push < 55 && L.formOn(after('easy'), next).scores.push > 55);
  assert.match(L.reason(after('hard'), next), /too hard/);
  assert.equal(L.reason(after('right'), next), null);
  // Only what felt hard drops on top of the others.
  const one = L.rate(after('right'), day, 0, 'hard'), form = L.formOn(one, next);
  assert.deepEqual([form.extra['Push-ups'], form.extra['Plank shoulder taps'], form.mood], [-12, 0, 'right']);
  // Undoing or changing it puts everything back.
  assert.deepEqual(L.formOn(L.rate(one, day, 0, 'right'), next), L.formOn(after('right'), next));
  assert.equal(L.undoSet(one, day, 0, 2).days[day].exercises[0].rating, undefined);
  // The change is for the next workout; the plan after it is back to normal.
  assert.equal(L.dayView(after('hard'), day, next).session.exercises[0].target, L.session(after('hard'), next).exercises[0].target);
});

test('with no rating, the reps that were logged decide', () => {
  const e = (sets, rating) => ({ target: 10, sets, ...(rating && { rating }) });
  assert.deepEqual([e([5, 5, 5]), e([10, 9, 8]), e([15, 15, 15]), e([5, 5, 5], 'right'), e([null, null, null]), e([10, null, null])].map(L.feelOf),
    ['hard', 'right', 'easy', 'right', null, 'right']);
});

test('a beginner builds up to the hard exercises, a little at a time', () => {
  let s = start('2026-12-07', { fitness: 'beginner' }), date = '2026-12-07', before = 0;
  const hardest = [], count = [];
  for (let n = 0; n < 60; date = L.addDays(date, 1)) {
    if (L.weekday(date) > 4) continue;
    const now = L.levelOn(s, date).level;
    assert.ok(now >= before && now <= before + 1 || n === 0, `level jumped from ${before} to ${now}`);
    before = now;
    hardest.push(Math.max(...tiers(s, date)));
    count.push(names(s, date).length);
    s = train(s, date, 1, 'right');
    n++;
  }
  assert.equal(Math.max(...hardest.slice(0, 12)), 1);
  assert.equal(hardest.slice(-6).includes(3), true);
  assert.deepEqual([count[0], count.at(-1) >= 7], [4, true]);
});

test('nothing repeats among 12 workouts in a row, for any goal', () => {
  for (const goal of Object.keys(L.GOALS)) for (const fitness of Object.keys(L.FITNESS)) {
    let s = start('2026-12-07', { goal, fitness }), date = '2026-12-07';
    const seen = [];
    for (let n = 0; n < 12; date = L.addDays(date, 1)) if (L.weekday(date) < 5) { seen.push(...names(s, date)); s = train(s, date, 1, 'right'); n++; }
    assert.equal(new Set(seen).size, seen.length);
  }
});

test('a break starts lighter: a little after 8 days, more after two weeks', () => {
  const s = train(start('2026-12-07'), '2026-12-07', 1, 'right'), push = (date) => L.formOn(s, date).scores.core;
  assert.deepEqual([push('2026-12-14'), push('2026-12-15'), push('2026-12-22')], [55, 47, 35]);
  assert.match(L.reason(s, '2026-12-15'), /7 days off/);
});

test('changing the goal keeps progress, a new fitness level starts again', () => {
  const s = train(start('2026-12-07', { fitness: 'beginner' }), '2026-12-07', 1, 'easy');
  const goal = L.setProfile(s, '2026-12-08', person({ fitness: 'beginner', goal: 'lose' }));
  assert.deepEqual(L.formOn(goal, '2026-12-08').scores, L.formOn(s, '2026-12-08').scores);
  assert.equal(L.formOn(L.setProfile(s, '2026-12-08', person()), '2026-12-08').scores.push, 55);
});

test('a chosen version is remembered until the usual one is picked again or a rating rules it out', () => {
  const day = '2026-12-21';
  let s = L.chooseVersion(train(start(day), day), day, 0, 'harder');
  assert.equal(s.days[day].exercises[0].version, 'harder');
  assert.deepEqual(s.choices, { 'Push-ups': 'harder' });
  assert.deepEqual(L.rate(s, day, 0, 'easy').choices, { 'Push-ups': 'harder' });
  assert.deepEqual(L.rate(s, day, 0, 'hard').choices, {});
  s = L.chooseVersion(s, day, 0, 'standard');
  assert.deepEqual(s.choices, {});
});

test('data from the first version carries over and asks the setup questions', () => {
  const old = { version: 1, started: '2026-12-21', asked: '2026-12-21', checked: '2026-12-21', eased: null, level: 2, note: { from: 2, to: 3, why: 'x' }, choices: { Squats: 'easier' },
    days: { '2026-12-21': { workout: 'A1', name: 'Push', exercises: [{ name: 'Push-ups', version: 'standard', unit: 'reps', target: 10, perSide: false, sets: [10, 9, null] }] } }, lastLogged: '2026-12-21T10:00:00.000Z', lastBackup: null };
  const s = L.cleanState(old);
  assert.deepEqual([s.version, s.profile, s.started, s.choices.Squats], [2, null, '2026-12-21', 'easier']);
  assert.deepEqual(s.days, old.days);
  assert.equal(L.session(L.setProfile(s, '2026-12-22', person()), '2026-12-22').name, 'Legs');
});

test('streaks skip weekends and stop at a missed weekday', () => {
  const s = trainAll(start('2026-12-07'), dec(7, 8, 9, 10, 11, 14, 15, 17));
  assert.equal(L.longestStreak(s, '2026-12-18'), 7);
  assert.equal(L.longestStreak(start('2026-12-07'), '2026-12-07'), 0);
});

test('a backup restores exactly, and damaged files are refused', () => {
  const s = L.chooseVersion(train(trainAll(start('2026-12-21', { age: 30, height: 180, weight: 80.5 }), dec(21)), '2026-12-22', 1, 'hard'), '2026-12-22', 1, 'harder');
  const text = L.makeBackup(s, new Date('2026-12-22T20:00:00Z'));
  assert.deepEqual(L.readBackup(text), { ...s, lastBackup: '2026-12-22T20:00:00.000Z' });
  const broken = (change) => { const f = JSON.parse(text); change(f); return () => L.readBackup(JSON.stringify(f)); };
  assert.throws(() => L.readBackup('hello'), /not a backup file/);
  assert.throws(() => L.readBackup('null'), /not a backup from this app/);
  assert.throws(broken((f) => { delete f.data.days; }), /damaged/);
  assert.throws(broken((f) => { f.data.profile.fitness = 'toString'; }), /damaged/);
  assert.throws(broken((f) => { f.data.days['2026-02-31'] = f.data.days['2026-12-21']; }), /damaged/);
  assert.throws(broken((f) => { f.data.days['2026-12-21'].exercises[0].sets = ['<b>', 1, 2]; }), /2026-12-21/);
  assert.throws(broken((f) => { f.data.profile.age = 4; }), /damaged/);
  assert.throws(broken((f) => { f.data.days['2026-12-22'].exercises[0].rating = 'awful'; }), /2026-12-22/);
  assert.throws(() => L.readBackup(L.makeBackup(L.emptyState())), /empty/);
});

test('counts workouts that are not in a backup yet', () => {
  let s = trainAll(start('2026-12-21'), dec(21, 22));
  assert.equal(L.notBackedUp(s), 2);
  s = { ...s, lastLogged: '2026-12-22T10:00:00.000Z', lastBackup: '2026-12-22T12:00:00.000Z' };
  assert.equal(L.notBackedUp(s), 0);
  assert.equal(L.notBackedUp({ ...s, lastLogged: '2026-12-22T13:00:00.000Z' }), 1);
  assert.equal(L.notBackedUp(train(s, '2026-12-23')), 1);
});
