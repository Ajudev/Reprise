# Reprise

Bodyweight workouts for every weekday, with no equipment. It is a home-screen web app: plain HTML, CSS and JavaScript, with nothing to install or build. Workouts are stored only on the device you use.

- `exercises.js`: 120 exercises, 6 short cardio finishers and 10 stretches, with steps, targets, difficulty and poses
- `figure.js`: draws the animated figure
- `logic.js`: rollover, rest days, how hard each workout is, streaks and backups
- `app.js`, `app.css`, `index.html`: the screens
- `sw.js`: offline use

`npm start` runs it at http://localhost:4173. `npm test` checks the rules and all the poses.

After changing any app file, run `npm run stamp`. Without it, phones keep using the old version.

## How the plan adapts

The setup asks for a goal, a fitness level and, if you like, age, height and weight. Each body area then has a strength score that rises or falls with how you rate each exercise. The score sets the reps, sets, number of exercises and which harder exercises appear. The numbers are at the top of the "how hard it should be" part of `logic.js`. They are judgement, not checked by a trainer.

## License

[PolyForm Noncommercial 1.0.0](LICENSE.md). You can use, change and share this for any noncommercial purpose, as long as you keep the `Required Notice` line. Commercial use needs my permission first: open an issue on this repository to ask.
