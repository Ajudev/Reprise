import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../logic.js';

// 2026-12-07, -14, -21 and -28 are Mondays.
const start = (date, active = true) => L.answer(L.emptyState(), date, active);
/** Logs every set of the day's workout at `share` of its target. */
const train = (state, date, share = 1) => L.session(state, date).exercises.reduce(
  (s, e, i) => [0, 1, 2].reduce((t, k) => L.logSet(t, date, i, k, Math.round(e.target * share)), s), state);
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

test('levels go up, hold and go down after a week', () => {
  const next = (dates, share) => L.checkIn(trainAll(start('2026-12-07'), dates, share), '2026-12-14');
  assert.equal(next(dec(7, 8, 9, 10), 1).level, 3);
  assert.match(next(dec(7, 8, 9, 10), 1).note.why, /4 days and reached 100%/);
  assert.equal(next(dec(7, 8, 10, 11, 12), 1).level, 3); // Saturday counts
  assert.equal(next(dec(7, 8, 9), 1).level, 2);
  assert.equal(next(dec(7, 8, 9, 10), 0.6).level, 2);
  assert.equal(next(dec(7, 8), 0.3).level, 1);
  const once = next(dec(7, 8, 9, 10), 1);
  assert.equal(L.checkIn(once, '2026-12-16').level, 3); // a week is only checked once
});

test('a break of 8 to 14 days drops one level, once; longer asks again', () => {
  const s = { ...train(start('2026-12-07'), '2026-12-07'), level: 4 };
  assert.equal(L.checkIn(s, '2026-12-14').level, 4);
  const eased = L.checkIn(s, '2026-12-15');
  assert.equal(eased.level, 3);
  assert.equal(L.checkIn(eased, '2026-12-16').level, 3);
  assert.equal(L.needsQuestion(eased, '2026-12-21'), false);
  assert.equal(L.needsQuestion(eased, '2026-12-22'), true);
  assert.equal(L.answer(s, '2026-12-22', true).level, 3);
  assert.equal(L.answer(eased, '2026-12-22', true).level, 3); // not lowered twice for one break
  assert.equal(L.answer(s, '2026-12-22', false).level, 1);
  assert.equal(L.needsQuestion(L.answer(s, '2026-12-22', false), '2026-12-22'), false);
  assert.equal(L.needsQuestion(L.emptyState(), '2026-12-22'), true);
});

test('each level sets the number of exercises and the version', () => {
  const at = (level) => L.session({ ...start('2026-12-07'), level }, '2026-12-07').exercises;
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => at(n).length), [5, 6, 8, 10, 10]);
  assert.equal(at(1)[0].version, 'easier');
  assert.equal(at(2)[0].version, 'standard');
  assert.equal(at(5)[0].version, 'standard');
  const hit = { ...train(start('2026-12-07'), '2026-12-07'), level: 5 };
  hit.days['2026-12-24'] = { ...hit.days['2026-12-07'], workout: 'B6' };
  assert.equal(L.session(hit, '2026-12-25').exercises[0].version, 'harder');
});

test('a chosen version is remembered until the usual one is picked again', () => {
  let s = L.chooseVersion(train(start('2026-12-21'), '2026-12-21'), '2026-12-21', 0, 'harder');
  assert.equal(s.days['2026-12-21'].exercises[0].version, 'harder');
  assert.deepEqual(s.choices, { 'Push-ups': 'harder' });
  s = L.chooseVersion(s, '2026-12-21', 0, 'standard');
  assert.deepEqual(s.choices, {});
});

test('streaks skip weekends and stop at a missed weekday', () => {
  const s = trainAll(start('2026-12-07'), dec(7, 8, 9, 10, 11, 14, 15, 17));
  assert.equal(L.longestStreak(s, '2026-12-18'), 7);
  assert.equal(L.longestStreak(start('2026-12-07'), '2026-12-07'), 0);
});

test('a backup restores exactly, and damaged files are refused', () => {
  const s = L.chooseVersion(trainAll(start('2026-12-21'), dec(21, 22)), '2026-12-22', 1, 'harder');
  const text = L.makeBackup(s, new Date('2026-12-22T20:00:00Z'));
  assert.deepEqual(L.readBackup(text), { ...s, lastBackup: '2026-12-22T20:00:00.000Z' });
  const broken = (change) => { const f = JSON.parse(text); change(f); return () => L.readBackup(JSON.stringify(f)); };
  assert.throws(() => L.readBackup('hello'), /not a backup file/);
  assert.throws(() => L.readBackup('null'), /not a backup from this app/);
  assert.throws(broken((f) => { delete f.data.days; }), /damaged/);
  assert.throws(broken((f) => { f.data.level = 9; }), /damaged/);
  assert.throws(broken((f) => { f.data.days['2026-02-31'] = f.data.days['2026-12-21']; }), /damaged/);
  assert.throws(broken((f) => { f.data.days['2026-12-21'].exercises[0].sets = ['<b>', 1, 2]; }), /2026-12-21/);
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
