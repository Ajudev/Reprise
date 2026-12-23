# Reprise

Bodyweight workouts for every weekday, with no equipment. It is a home-screen web app: plain HTML, CSS and JavaScript, with nothing to install or build. Workouts are stored only on the device you use.

- `exercises.js`: the 120 exercises, with steps, targets and poses
- `figure.js`: draws the animated figure
- `logic.js`: rollover, rest days, levels, streaks and backups
- `app.js`, `app.css`, `index.html`: the screens
- `sw.js`: offline use

`npm start` runs it at http://localhost:4173. `npm test` checks the rules and all the poses.

After changing any app file, run `npm run stamp`. Without it, phones keep using the old version.

## License

[PolyForm Noncommercial 1.0.0](LICENSE.md). You can use, change and share this for any noncommercial purpose, as long as you keep the `Required Notice` line. Commercial use needs my permission first: open an issue on this repository to ask.
