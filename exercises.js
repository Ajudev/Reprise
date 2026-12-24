// The two-week plan. Every exercise carries its target, its steps, its easier and harder versions, and its animation.
// Pose fields are explained in figure.js. A pose entry is
// [step, pose, what lights up, seconds moving, seconds held, step shown while held].
// `reps` or `secs` is the recommendation per set; `perSide` means it applies to each side.
import { B, W } from './figure.js';

// Hand positions
const DOWN = B(-54, 3, 4), UP = W(0, 54, 3), TEE = W(0, 0, 55), AHEAD = W(54, 0, 0);
const HIPS = { h: B(-44, 6, -6), e: [0, -0.3, 1] };
const HEAD = { h: B(22, -6, -6), e: [0, 0, 1] };
const CLASP = { h: B(-12, 24, -13), e: [-1, 0, 0.5] };
const GUARD = { h: B(-2, 24, -8), e: [-1, 0, 0.3] };
const CROSSED = { h: B(-10, 14, -24), e: [-1, 0.5, 0.6] };
const RUN_R = { rh: B(-38, -20, 2), lh: B(-20, 30, 0) }, RUN_L = { rh: B(-20, 30, 0), lh: B(-38, -20, 2) };
const TUCKED = [-1, 0, 0.1], FOREARM = [-1, 1, 0];

// Starting positions
const STAND = {};
const SQUAT = { hip: [-28, 50, 0], pitch: 55, h: AHEAD };
const HALF = { hip: [-19, 66, 0], pitch: 68 };
const PLANK = { hip: [-46, 37, 0], pitch: 21, h: [4, 1, 18], f: [-125, 13, 9], tip: 1 };
const LOW = { hip: [-43, 18, 0], pitch: 3 };
const ELBOWS = { hip: [-46, 21, 0], pitch: 11, h: [32, 1, 14], e: FOREARM, f: [-128, 13, 9], tip: 1 };
const KNEES_AHEAD = { k: W(1, 0, 0) };
const DOG = { hip: [-76, 72, 0], pitch: -41, nod: 10, ...KNEES_AHEAD };
const QUAD = { hip: [-40, 45, 0], pitch: 11, h: [11, 1, 16], f: [-81, 5, 9] };
const BEAR = { hip: [-42, 50, 0], pitch: 6, h: [11, 1, 16], f: [-78, 14, 9], tip: 1 };
const PRONE = { hip: [0, 10, 0], pitch: 0, h: [104, 4, 16], f: [-83, 8, 8] };
const LIFTED = { curl: -22, h: [102, 32, 16], f: [-80, 26, 9] };
const BACK = { hip: [0, 10, 0], pitch: 180, h: [2, 3, 24], e: [-0.3, 0.2, 1], f: [83, 8, 8] };
const HOOK = { ...BACK, f: [38, 7, 10] };
const BRIDGE = { hip: [-6, 34, 0], pitch: 208.7 };
const TABLE = { f: [41, 52, 9] };
const SIDE = { hip: [0, 12, 0], pitch: 8, roll: 90, hr: 90, lh: [104, 3, 0], rh: [40, 1, 30], lf: [-83, 5, 0], rf: [-83, 19, 2] };
const SIDE_PLANK = { hip: [-49, 31, 0], pitch: 16, roll: 90, hr: 90, lh: [2, 2, 28], le: [0, 0, 1], rh: B(-44, 6, -6), re: [0, -0.3, 1], lf: [-128, 5, 0], rf: [-128, 14, 2] };
const CRAB = { hip: [0, 30, 0], pitch: 152, h: [-52, 1, 20], f: [40, 7, 12] };
const SIT = { hip: [0, 12, 0], pitch: 90 };
const WALL_LEAN = { hip: [5, 88, 0], pitch: 78, f: [-12, 7, 10], h: [66, 125, 18] };
const LUNGE_BACK = { hip: [-32, 52, 0], pitch: 88, lf: [0, 7, -10], rf: [-75, 14, 10] };
const LUNGE_FRONT = { hip: [38, 52, 0], pitch: 88, rf: [70, 7, 10], lf: [0, 14, -10] };
const SPLIT = { hip: [-32, 80, 0], rf: [0, 7, 10], lf: [-70, 14, -10] };
const SPLIT_LOW = { ...SPLIT, hip: [-34, 51, 0] };
const KNEE_R = { rf: [40, 50, 10] }, KNEE_L = { lf: [40, 50, -10] };

const FRONT = 1.15; // camera turned to see the figure mostly from the front

const push = (name, base, low, steps, easier, harder, more = {}) => ({
  name, reps: 10, lit: 'a', steps, easier, harder, base: { ...PLANK, ...base },
  poses: [[1, {}], [2, { ...LOW, ...low }, 'a', 1.2, 0.3], [3, {}]], ...more,
});

export const PLAN = {
  A: {
    mon: [
      push('Push-ups', { h: [4, 1, 22] }, {}, ['Start in a high plank, hands under shoulders', 'Lower your chest close to the floor', 'Push back up, body in one line'], 'Put your hands on a sturdy desk, or rest your knees on the floor.', 'Take 3 seconds to lower.'),
      { name: 'Pike push-ups', reps: 8, lit: 'a', steps: ['Push your hips up into an upside-down V', 'Bend your elbows, head toward the floor', 'Push back up'], easier: 'Lower only halfway.', harder: 'Walk your feet closer to your hands.',
        base: { hip: [-28, 89, 0], pitch: -47, h: [20, 1, 18], f: [-58, 13, 9], tip: 1, ...KNEES_AHEAD }, poses: [[1, {}], [2, { hip: [-26, 79, 0], pitch: -56 }, 'a', 1.2], [3, {}]] },
      push('Close-grip push-ups', { h: [3, 1, 8], e: TUCKED }, {}, ['Start in a high plank, hands close together', 'Lower with elbows brushing your ribs', 'Push back up'], 'Put your hands on a sturdy desk, or rest your knees on the floor.', 'Pause for 2 seconds at the bottom.', { reps: 8, yaw: 0.8 }),
      { name: 'Plank shoulder taps', reps: 20, steps: ['Start in a high plank, feet wide', 'Tap one shoulder with the opposite hand', 'Switch hands, keeping your hips still'], easier: 'Rest your knees on the floor.', harder: 'Bring your feet together.', yaw: 0.75,
        base: { ...PLANK, f: [-125, 13, 18] }, poses: [[1, {}], [2, { rh: B(-2, 12, -30) }, 'ra', 0.6], [1, {}, '', 0.5, 0.1], [3, { lh: B(-2, 12, -30) }, 'la', 0.6]] },
      { name: 'Wall push-ups', reps: 12, lit: 'a', steps: ['Stand at arm’s length, hands on the wall', 'Bend your elbows, chest toward the wall', 'Push back to straight arms'], easier: 'Stand closer to the wall.', harder: 'Step your feet farther back.', yaw: -0.5, wall: 68,
        base: WALL_LEAN, poses: [[1, {}], [2, { hip: [21.8, 83, 0], pitch: 66 }, 'a', 1.1], [3, {}]] },
      { name: 'Scapular push-ups', reps: 12, lit: 'a', steps: ['Start in a high plank, arms straight', 'Let your chest sink between your shoulders', 'Push the floor away, elbows stay locked'], easier: 'Do it on hands and knees.', harder: 'Hold the top for 3 seconds.',
        base: PLANK, poses: [[1, { pitch: 21 }], [2, { pitch: 13, shr: -7 }, 'a', 0.9], [3, { pitch: 28, shr: 6 }, 'a', 0.9]] },
      { name: 'Plank to down dog', reps: 10, steps: ['Start in a high plank', 'Push your hips up and back', 'Return to the plank'], easier: 'Keep your knees bent.', harder: 'Add a push-up in each plank.',
        base: PLANK, poses: [[1, {}], [2, DOG, 'a l', 1.2, 0.6], [3, {}, '', 1.2]] },
      { name: 'Push-up hold', secs: 20, lit: 'a', steps: ['Start in a high plank', 'Lower halfway and hold, body in one line'], easier: 'Rest your knees on the floor.', harder: 'Hold lower, just above the floor.',
        base: { ...PLANK, h: [4, 1, 22] }, poses: [[1, {}], [2, { hip: [-44, 27, 0], pitch: 11 }, 'a', 1, 2.6]] },
      { name: 'Wall angels', reps: 10, lit: 'a', steps: ['Stand with your back and arms on the wall', 'Slide your arms up overhead', 'Slide them back down, staying on the wall'], easier: 'Slide only as high as is comfortable.', harder: 'Pause for 2 seconds at the top.', yaw: 0.95, wall: -13,
        base: { f: [6, 7, 10], h: W(-4, 27, 28), e: [-1, 0, 1] }, poses: [[1, {}], [2, { h: W(-4, 51, 14) }, 'a', 1.2], [3, {}, 'a', 1.2]] },
      { name: 'Arm circles', secs: 30, lit: 'a', steps: ['Hold your arms out at shoulder height', 'Draw small circles, then change direction'], easier: 'Lower your arms slightly.', harder: 'Make the circles bigger.', yaw: 0.95,
        base: STAND, poses: [[1, { h: W(15, 0, 52) }, 'a', 0.35, 0], [2, { h: W(0, 15, 52) }, 'a', 0.35, 0], [2, { h: W(-15, 0, 52) }, 'a', 0.35, 0], [2, { h: W(0, -15, 52) }, 'a', 0.35, 0]] },
    ],
    tue: [
      { name: 'Squats', reps: 12, lit: 'l', steps: ['Stand with feet shoulder-width apart', 'Sit back and down, chest up', 'Push through your heels to stand'], easier: 'Squat only halfway.', harder: 'Pause for 3 seconds at the bottom.',
        base: { f: [0, 7, 13] }, poses: [[1, {}], [2, SQUAT, 'l', 1.2], [3, {}]] },
      { name: 'Reverse lunges', reps: 10, perSide: true, lit: 'rl', steps: ['Stand tall, hands on hips', 'Step one foot back and lower that knee', 'Push off the front heel to stand'], easier: 'Lower only halfway.', harder: 'Pause with the knee just off the floor.',
        base: HIPS, poses: [[1, {}], [2, LUNGE_BACK, 'rl', 1.2], [3, {}, 'rl', 1]] },
      { name: 'Glute bridges', reps: 15, lit: 'l', steps: ['Lie on your back, knees bent', 'Squeeze and lift your hips', 'Lower slowly'], easier: 'Lift only halfway.', harder: 'Hold the top for 3 seconds.',
        base: HOOK, poses: [[1, {}], [2, BRIDGE, 'l', 0.9, 0.7], [3, {}, 'l', 1.2]] },
      { name: 'Wall sit', secs: 25, lit: 'l', steps: ['Stand with your back against the wall', 'Slide down until your thighs are level, and hold'], easier: 'Stay a little higher.', harder: 'Lift your heels off the floor.', yaw: 0.7, wall: -31,
        base: { f: [22, 7, 11] }, poses: [[1, { hip: [-19, 78, 0] }], [2, { hip: [-19, 48, 0] }, 'l', 1.2, 2.6]] },
      { name: 'Calf raises', reps: 15, lit: 'l', steps: ['Stand with feet hip-width apart', 'Rise onto the balls of your feet', 'Lower slowly'], easier: 'Rest your fingertips on a wall.', harder: 'Hold the top for 3 seconds.',
        base: HIPS, poses: [[1, {}], [2, { hip: [0, 97, 0], f: [0, 15, 10], tip: 1 }, 'l', 0.7, 0.6], [3, {}, 'l', 1]] },
      { name: 'Good mornings', reps: 12, lit: 't', steps: ['Stand with hands behind your head', 'Push your hips back, back stays flat', 'Squeeze your glutes to stand'], easier: 'Lean forward only halfway.', harder: 'Take 3 seconds to lower.',
        base: { ...HEAD, f: [0, 7, 12] }, poses: [[1, {}], [2, { hip: [-18, 86, 0], pitch: 22 }, 't', 1.2], [3, {}]] },
      { name: 'Squat pulses', reps: 15, lit: 'l', steps: ['Lower into a squat', 'Rise a little, then drop back down', 'Keep pulsing without standing up'], easier: 'Stay higher in the squat.', harder: 'Go as low as you can.',
        base: { f: [0, 7, 13], ...SQUAT }, poses: [[1, {}, 'l', 0.4, 0.1], [2, { hip: [-23, 62, 0], pitch: 61 }, 'l', 0.4, 0], [3, {}, 'l', 0.4, 0.1], [3, { hip: [-23, 62, 0], pitch: 61 }, 'l', 0.4, 0]] },
      { name: 'Glute bridge march', reps: 16, steps: ['Hold the top of a glute bridge', 'Lift one knee, hips stay level', 'Lower it and lift the other'], easier: 'Lower your hips between lifts.', harder: 'Straighten the lifted leg.',
        base: { ...HOOK, ...BRIDGE }, poses: [[1, {}, 'l', 0.7], [2, { rf: [26, 72, 10] }, 'rl', 0.8], [1, {}, '', 0.7, 0.1], [3, { lf: [26, 72, -10] }, 'll', 0.8]] },
      { name: 'Donkey kicks', reps: 12, perSide: true, lit: 'rl', steps: ['Start on hands and knees', 'Push one heel up to the ceiling, knee bent', 'Lower with control'], easier: 'Lift the leg only halfway.', harder: 'Pulse 3 times at the top.',
        base: QUAD, poses: [[1, {}], [2, { rf: [-80, 88, 9] }, 'rl', 0.9], [3, {}]] },
      { name: 'Side-lying leg raises', reps: 15, perSide: true, lit: 'rl', steps: ['Lie on your side, legs straight', 'Lift your top leg', 'Lower slowly without resting it'], easier: 'Bend your bottom knee.', harder: 'Hold the top for 3 seconds.',
        base: SIDE, poses: [[1, {}], [2, { rf: [-70, 62, 2] }, 'rl', 0.9], [3, {}, 'rl', 1.1]] },
    ],
    wed: [
      { name: 'Supermans', reps: 12, lit: 'a l', steps: ['Lie face down, arms stretched ahead', 'Lift your arms, chest and legs', 'Lower with control'], easier: 'Lift only your arms and chest.', harder: 'Hold the top for 3 seconds.',
        base: PRONE, poses: [[1, {}], [2, LIFTED, 'a l', 0.9, 0.7], [3, {}]] },
      { name: 'Reverse snow angels', reps: 10, lit: 'a', steps: ['Lie face down, hands by your hips', 'Lift your hands and sweep them wide', 'Finish overhead, then sweep back'], easier: 'Sweep only to shoulder height.', harder: 'Hold overhead for 2 seconds.', yaw: 0.3, tilt: 0.95,
        base: { ...PRONE, curl: -14 }, poses: [[1, { h: [0, 14, 26] }], [2, { h: [52, 17, 71] }, 'a', 0.8, 0], [3, { h: [103, 18, 24] }, 'a', 0.8, 0.5], [3, { h: [52, 17, 71] }, 'a', 0.8, 0]] },
      { name: 'Prone Y-T-W raises', reps: 8, lit: 'a', steps: ['Lie face down, lift your arms into a Y', 'Move them out to a T', 'Pull your elbows in to a W'], easier: 'Rest your arms between letters.', harder: 'Hold each letter for 3 seconds.', yaw: 0.3, tilt: 0.95,
        base: { ...PRONE, curl: -14 }, poses: [[1, { h: [92, 22, 52] }, 'a', 0.9, 0.6], [2, { h: [52, 22, 71] }, 'a', 0.9, 0.6], [3, { h: [66, 22, 46], e: [-1, 0, 0.8] }, 'a', 0.9, 0.6]] },
      { name: 'Dead bugs', reps: 12, steps: ['Lie on your back, arms up, knees over hips', 'Lower one arm and the opposite leg', 'Return, then switch sides'], easier: 'Lower only your legs.', harder: 'Take 3 seconds to lower.',
        base: { ...BACK, h: W(0, 54, 0), ...TABLE }, poses: [[1, {}], [2, { lh: [-105, 14, -17], rf: [81, 18, 9] }, 'la rl', 1.1], [1, {}, '', 0.9, 0.2], [3, { rh: [-105, 14, 17], lf: [81, 18, -9] }, 'ra ll', 1.1]] },
      { name: 'Side plank', secs: 25, perSide: true, lit: 't', steps: ['Lie on your side, elbow under shoulder', 'Lift your hips into a straight line, and hold'], easier: 'Bend your knees and rest them down.', harder: 'Lift your top leg.',
        base: SIDE_PLANK, poses: [[1, { hip: [-49, 14, 0], pitch: 33 }], [2, {}, 't', 1, 2.6]] },
      { name: 'Cobra raises', reps: 12, lit: 't', steps: ['Lie face down, hands under shoulders', 'Lift your chest, hips stay down', 'Lower slowly'], easier: 'Lift only a little.', harder: 'Hover your hands off the floor.',
        base: { ...PRONE, h: [44, 1, 22], e: TUCKED }, poses: [[1, {}], [2, { pitch: 8, curl: -42, nod: -12 }, 't', 1, 0.7], [3, {}, 't', 1.1]] },
      { name: 'Crunches', reps: 15, lit: 't', steps: ['Lie on your back, hands behind your head', 'Lift your shoulders off the floor', 'Lower slowly, chin off your chest'], easier: 'Cross your arms on your chest.', harder: 'Hold the top for 3 seconds.',
        base: { ...HOOK, ...HEAD }, poses: [[1, {}], [2, { curl: 38, nod: 10 }, 't', 0.8], [3, {}, 't', 1]] },
      { name: 'Lying leg raises', reps: 10, lit: 'l', steps: ['Lie on your back, legs straight', 'Lift your legs until they point up', 'Lower slowly, lower back stays down'], easier: 'Bend your knees.', harder: 'Stop just above the floor each time.',
        base: BACK, poses: [[1, {}], [2, { f: [8, 92, 6] }, 'l', 1.2], [3, {}, 'l', 1.6]] },
      { name: 'Heel taps', reps: 20, steps: ['Lie on your back, shoulders lifted', 'Reach down to tap one heel', 'Bend to the other side and tap'], easier: 'Rest your head between taps.', harder: 'Move your feet farther away.', yaw: 0.35, tilt: 0.8,
        base: { ...HOOK, f: [28, 7, 14], curl: 24, h: [0, 12, 26] }, poses: [[1, {}], [2, { bend: 26, rh: [9, 10, 27] }, 'ra', 0.6, 0.25], [3, { bend: -26, lh: [9, 10, -27] }, 'la', 0.9, 0.25]] },
      { name: 'Flutter kicks', secs: 30, lit: 'l', steps: ['Lie on your back, legs just off the floor', 'Kick up and down in small, quick moves'], easier: 'Raise your legs higher.', harder: 'Lift your head and shoulders too.',
        base: BACK, poses: [[1, { rf: [77, 40, 8], lf: [82, 13, -8] }, 'l', 0.4, 0], [2, { rf: [82, 13, 8], lf: [77, 40, -8] }, 'l', 0.4, 0]] },
    ],
    thu: [
      { name: 'Marching high knees', secs: 40, steps: ['Lift one knee to hip height', 'Switch legs and swing your arms'], easier: 'Lift your knees lower.', harder: 'March faster, still no jumping.',
        base: RUN_R, poses: [[1, { ...KNEE_R, ...RUN_R }, 'rl', 0.5, 0.15], [1, {}, '', 0.35, 0], [2, { ...KNEE_L, ...RUN_L }, 'll', 0.35, 0.15], [2, RUN_L, '', 0.35, 0]] },
      { name: 'Inchworms', reps: 6, lit: 'a', steps: ['Fold forward, hands to the floor', 'Walk your hands out to a high plank', 'Walk them back in and stand up'], easier: 'Bend your knees as you fold.', harder: 'Add a push-up in the plank.',
        base: KNEES_AHEAD, poses: [[1, {}], [1, { hip: [-14, 86, 0], pitch: -50, h: [24, 1, 15] }, 'a', 1.1, 0.2], [2, { hip: [22, 76, 0], pitch: -44, h: [80, 1, 17], f: [0, 9, 10], tip: 1 }, 'a', 0.9, 0], [2, { hip: [79, 37, 0], pitch: 21, h: [129, 1, 18], f: [0, 13, 9], tip: 1 }, 'a', 0.9, 0.5], [3, { hip: [22, 76, 0], pitch: -44, h: [80, 1, 17], f: [0, 9, 10], tip: 1 }, 'a', 0.9, 0], [3, { hip: [-14, 86, 0], pitch: -50, h: [24, 1, 15] }, 'a', 0.9, 0.2]] },
      { name: 'Hip openers', reps: 10, perSide: true, lit: 'rl', steps: ['Stand tall and lift one knee', 'Open the knee out to the side', 'Bring it back and lower'], easier: 'Hold a wall for balance.', harder: 'Do not let the foot touch down.', yaw: 0.95,
        base: HIPS, poses: [[1, {}, 'rl', 0.7, 0.2], [1, { rf: [40, 50, 10] }, 'rl', 0.8, 0.2], [2, { rf: [4, 50, 50], rk: [0.1, 0.2, 1] }, 'rl', 0.9, 0.4], [3, { rf: [40, 50, 10] }, 'rl', 0.9, 0.1]] },
      { name: 'Cat-cow', reps: 10, lit: 't', steps: ['On hands and knees, round your back up', 'Slowly dip your back and look up'], easier: 'Move through a smaller range.', harder: 'Take a full breath in each position.',
        base: QUAD, poses: [[1, { hip: [-38, 45, 0], pitch: 36, curl: 52, nod: 30 }, 't', 1.3, 0.6], [2, { hip: [-41, 45, 0], pitch: -14, curl: -48, nod: -20 }, 't', 1.3, 0.6]] },
      { name: 'Standing butt kicks', secs: 40, steps: ['Kick one heel toward your glutes', 'Switch legs at a steady pace'], easier: 'Kick lower.', harder: 'Speed up, still no jumping.',
        base: RUN_R, poses: [[1, { rf: [-38, 66, 10] }, 'rl', 0.5, 0.15], [1, {}, '', 0.35, 0], [2, { lf: [-38, 66, -10], ...RUN_L }, 'll', 0.35, 0.15], [2, RUN_L, '', 0.35, 0]] },
      { name: 'Heel digs', secs: 40, steps: ['Tap one heel in front, toes up', 'Step back in and switch heels'], easier: 'Tap closer to your body.', harder: 'Bend the standing knee more.',
        base: { hip: [0, 88, 0], ...HIPS }, poses: [[1, { hip: [-2, 81, 0], rf: [40, 6, 10] }, 'rl', 0.5, 0.25], [1, {}, '', 0.4, 0], [2, { hip: [-2, 81, 0], lf: [40, 6, -10] }, 'll', 0.4, 0.25], [2, {}, '', 0.4, 0]] },
      { name: 'Leg swings', reps: 12, perSide: true, lit: 'rl', steps: ['Stand tall and swing one leg forward', 'Let it swing back, chest stays up'], easier: 'Hold a wall and swing lower.', harder: 'Swing higher with control.',
        base: { ...HIPS, hip: [0, 91, 0], lf: [0, 8, -10] }, poses: [[1, { rf: [62, 35, 10] }, 'rl', 0.9, 0.05], [2, { rf: [-44, 20, 10], pitch: 84 }, 'rl', 0.9, 0.05]] },
      { name: 'Deep squat hold', secs: 30, lit: 'l', steps: ['Stand with feet a little wide', 'Sink into a deep squat and hold, heels down'], easier: 'Hold a door frame for balance.', harder: 'Press your knees out with your elbows.', yaw: 0.8,
        base: { ...CLASP, f: [0, 7, 17], k: [0.1, 1, 0.45] }, poses: [[1, {}], [2, { hip: [-26, 31, 0], pitch: 62 }, 'l', 1.4, 2.6]] },
      { name: '90/90 hip switches', reps: 12, lit: 'l', steps: ['Sit with knees bent, hands behind you', 'Drop both knees to one side', 'Lift and drop them to the other side'], easier: 'Keep your hands behind you and move less.', harder: 'Do it without using your hands.', yaw: 1.05, tilt: 0.35,
        base: { hip: [0, 11, 0], pitch: 121, h: [-34, 1, 22], f: [42, 7, 26], k: [1, 0.3, 0] }, poses: [[1, {}], [2, { rk: [0.12, 0, 1], lk: [0.12, 0, -1], rf: [30, 5, 22], lf: [38, 5, -20] }, 'l', 0.9, 0.5], [1, {}, 'l', 0.7, 0], [3, { rk: [0.12, 0, -1], lk: [0.12, 0, 1], rf: [38, 5, 20], lf: [30, 5, -22] }, 'l', 0.7, 0.5]] },
      { name: 'Standing side bends', reps: 16, steps: ['Reach one arm overhead and lean sideways', 'Come up and lean to the other side'], easier: 'Keep both hands on your hips.', harder: 'Hold each side for 3 seconds.', yaw: FRONT,
        base: { f: [0, 7, 14] }, poses: [[1, { lean: 6, bend: 28, lh: B(50, 0, -14) }, 'la', 1, 0.5], [1, {}, '', 0.8, 0], [2, { lean: -6, bend: -28, rh: B(50, 0, -14) }, 'ra', 0.8, 0.5], [2, {}, '', 0.8, 0]] },
    ],
    fri: [
      push('Staggered push-ups', { rh: [15, 1, 21], lh: [-8, 1, -21] }, {}, ['High plank, one hand ahead of the other', 'Lower your chest to the floor', 'Push up, then swap hands next set'], 'Rest your knees on the floor.', 'Take 3 seconds to lower.', { reps: 8, yaw: 0.6 }),
      { name: 'Split squats', reps: 10, perSide: true, lit: 'l', steps: ['Stand in a long split stance', 'Lower your back knee toward the floor', 'Push through your front heel to rise'], easier: 'Hold a wall and lower halfway.', harder: 'Take 3 seconds to lower.',
        base: { ...HIPS, ...SPLIT }, poses: [[1, {}], [2, SPLIT_LOW, 'l', 1.2], [3, {}]] },
      { name: 'Single-leg glute bridges', reps: 8, perSide: true, lit: 'll', steps: ['Lie back, one foot down, one leg straight', 'Push through your heel to lift your hips', 'Lower slowly'], easier: 'Keep both feet down.', harder: 'Hold the top for 3 seconds.',
        base: HOOK, poses: [[1, { rf: [71, 46, 9] }], [2, { ...BRIDGE, rf: [64, 74, 9] }, 'll', 1, 0.5], [3, { rf: [71, 46, 9] }, 'll', 1.1]] },
      { name: 'Plank', secs: 30, lit: 't', steps: ['Rest on your forearms and knees', 'Lift into one straight line, and hold'], easier: 'Keep your knees on the floor.', harder: 'Squeeze everything hard for the whole hold.',
        base: ELBOWS, poses: [[1, { hip: [-46, 23, 0], pitch: 9, f: [-121, 13, 9] }], [2, {}, 't', 0.9, 2.6]] },
      { name: 'Bird dogs', reps: 12, steps: ['Start on hands and knees', 'Reach one arm and the opposite leg out', 'Return, then switch sides'], easier: 'Lift only your leg.', harder: 'Hold each reach for 3 seconds.',
        base: QUAD, poses: [[1, {}], [2, { rh: [64, 60, 17], lf: [-121, 48, -9] }, 'ra ll', 1, 0.6], [1, {}, '', 0.9, 0.2], [3, { lh: [64, 60, -17], rf: [-121, 48, 9] }, 'la rl', 1, 0.6]] },
      { name: 'Kneeling push-ups', reps: 12, lit: 'a', steps: ['Hands under shoulders, knees on the floor', 'Lower your chest, hips in line', 'Push back up'], easier: 'Lower only halfway.', harder: 'Bring your hands closer together.',
        base: { hip: [-46, 25, 0], pitch: 32, h: [2, 1, 21], f: [-112, 32, 8] }, poses: [[1, {}], [2, { hip: [-44, 16, 0], pitch: 6, f: [-113, 32, 8] }, 'a', 1.1, 0.3], [3, {}]] },
      { name: 'Reverse lunge to knee drive', reps: 8, perSide: true, lit: 'rl', steps: ['Step one foot back into a lunge', 'Push off and drive that knee up, then repeat'], easier: 'Tap the foot down between moves.', harder: 'Pause for 2 seconds with the knee up.',
        base: { ...RUN_L, lf: [0, 7, -10] }, poses: [[1, LUNGE_BACK, 'rl', 1.1, 0.3], [2, { ...KNEE_R, ...RUN_R }, 'rl', 1, 0.6]] },
      { name: 'Squat to calf raise', reps: 12, lit: 'l', steps: ['Lower into a squat', 'Stand and rise onto your toes, arms up', 'Lower your heels, straight into the next squat'], easier: 'Skip the arm reach.', harder: 'Hold the calf raise for 3 seconds.',
        base: { f: [0, 7, 13] }, poses: [[1, SQUAT, 'l', 1.1, 0.3], [2, { hip: [0, 97, 0], f: [0, 15, 13], tip: 1, h: UP }, 'l a', 1.1, 0.6], [3, { h: AHEAD }, 'l', 0.6, 0]] },
      { name: 'Plank hip dips', reps: 16, lit: 't', steps: ['Hold a forearm plank', 'Roll your hips to one side', 'Roll across to the other side'], easier: 'Make the rolls smaller.', harder: 'Slow each roll to 2 seconds.', yaw: 0.85,
        base: ELBOWS, poses: [[1, {}, 't', 0.7, 0.2], [2, { hip: [-46, 18, 7], hr: 42, roll: 8 }, 't', 0.7, 0.2], [1, {}, 't', 0.6, 0], [3, { hip: [-46, 18, -7], hr: -42, roll: -8 }, 't', 0.6, 0.2]] },
      { name: 'Standing oblique crunches', reps: 12, perSide: true, lit: 'rl t', steps: ['Stand with hands behind your head', 'Bring your knee up to your elbow, at the side', 'Lower with control'], easier: 'Lift the knee lower.', harder: 'Do not let the foot touch down.', yaw: FRONT,
        base: HEAD, poses: [[1, {}], [2, { bend: 24, lean: 4, rf: [4, 58, 44], rk: [0.3, 0.2, 1] }, 'rl t', 0.8], [3, {}]] },
    ],
    sat: [
      { name: 'Squat to reach', secs: 40, lit: 'l a', steps: ['Squat down, arms low', 'Stand and reach overhead'], easier: 'Squat only halfway.', harder: 'Move faster, heels stay down.',
        base: { f: [0, 7, 13] }, poses: [[1, { ...SQUAT, h: W(18, -50, 0) }, 'l a', 0.9, 0.2], [2, { h: UP }, 'l a', 0.9, 0.3]] },
      { name: 'Slow mountain climbers', secs: 40, steps: ['Start in a high plank', 'Draw one knee toward your chest', 'Step it back and switch legs'], easier: 'Tap your toes down as you step in.', harder: 'Pause with the knee in.',
        base: PLANK, poses: [[1, {}, '', 0.6, 0.1], [2, { hip: [-46, 41, 0], pitch: 17, rf: [-54, 24, 9], rk: [1, 0.7, 0] }, 'rl', 0.7, 0.25], [1, {}, '', 0.6, 0.1], [3, { hip: [-46, 41, 0], pitch: 17, lf: [-54, 24, -9], lk: [1, 0.7, 0] }, 'll', 0.7, 0.25]] },
      { name: 'Step-back burpees', reps: 8, lit: 'l', steps: ['Squat and place your hands on the floor', 'Step back to a plank, one foot at a time', 'Step your feet in again', 'Stand and reach up'], easier: 'Step back to a half plank.', harder: 'Add a push-up in the plank.',
        base: { f: [0, 7, 10], ...KNEES_AHEAD }, poses: [[4, { hip: [-14, 72, 0], pitch: 66, h: AHEAD }, 'l', 0.6, 0], [4, { h: UP }, 'a', 0.6, 0.4, 1], [1, { hip: [-14, 72, 0], pitch: 66, h: AHEAD }, 'l a', 0.6, 0], [1, { hip: [-26, 40, 0], pitch: 8, h: [26, 1, 17], f: [0, 13, 12], tip: 1 }, 'l a', 0.6, 0.15], [2, { hip: [-22, 44, 0], pitch: 13, h: [26, 1, 17], rf: [-103, 13, 9], lf: [0, 13, -12], tip: 1 }, 'rl', 0.6, 0.1], [2, { hip: [-24, 37, 0], pitch: 21, h: [26, 1, 17], f: [-103, 13, 9], tip: 1 }, 'll', 0.6, 0.4], [3, { hip: [-22, 44, 0], pitch: 13, h: [26, 1, 17], rf: [0, 13, 12], lf: [-103, 13, -9], tip: 1 }, 'rl', 0.6, 0.1], [3, { hip: [-26, 40, 0], pitch: 8, h: [26, 1, 17], f: [0, 13, 12], tip: 1 }, 'll', 0.6, 0.15]] },
      { name: 'Bear crawl hold', secs: 25, lit: 'l', steps: ['Start on hands and knees, toes tucked', 'Lift your knees just off the floor, and hold'], easier: 'Lower your knees for short rests.', harder: 'Lift one foot at a time.',
        base: BEAR, poses: [[1, { hip: [-42, 45, 0], pitch: 11, f: [-80, 13, 9] }], [2, { hip: [-44, 53, 0], pitch: 3 }, 'l', 0.7, 2.6]] },
      { name: 'Squat with punches', secs: 40, steps: ['Squat with your fists by your chin', 'Stand and punch across', 'Squat again and punch with the other hand'], easier: 'Squat only halfway.', harder: 'Throw two punches each time.', yaw: 0.75,
        base: { f: [0, 7, 13], ...GUARD }, poses: [[1, { hip: [-28, 52, 0], pitch: 60 }, 'l', 0.8, 0.15], [2, { roll: -32, rh: W(52, 4, -16) }, 'ra', 0.7, 0.2], [1, { hip: [-28, 52, 0], pitch: 60 }, 'l', 0.8, 0.15], [3, { roll: 32, lh: W(52, 4, -16) }, 'la', 0.7, 0.2]] },
      { name: 'Standing knee pulls', secs: 40, steps: ['Reach both arms overhead', 'Pull your hands down as one knee lifts', 'Reach up again and switch knees'], easier: 'Lift your knee lower.', harder: 'Speed up, still no jumping.',
        base: { h: W(8, 53, -4) }, poses: [[1, {}, 'a', 0.6, 0.15], [2, { ...KNEE_R, h: W(38, -36, -4), curl: 14 }, 'rl a', 0.6, 0.2], [1, {}, 'a', 0.6, 0.15], [3, { ...KNEE_L, h: W(38, -36, -4), curl: 14 }, 'll a', 0.6, 0.2]] },
      { name: 'Squat walks', secs: 40, lit: 'l', steps: ['Stay low in a half squat', 'Step one foot out to the side', 'Bring the other foot in, then go back'], easier: 'Stand a little taller.', harder: 'Sink lower as you walk.', yaw: FRONT,
        base: { ...HALF, ...CLASP, hip: [-19, 62, -10], rf: [0, 7, 2], lf: [0, 7, -22] }, poses: [[1, {}, 'l', 0.6, 0.2], [2, { hip: [-19, 62, 4], rf: [0, 7, 30] }, 'rl', 0.6, 0.15], [3, { hip: [-19, 62, 18], rf: [0, 7, 30], lf: [0, 7, 6] }, 'll', 0.6, 0.3], [2, { hip: [-19, 62, 4], rf: [0, 7, 30], lf: [0, 7, -22] }, 'll', 0.6, 0.15]] },
      { name: 'Lunge with overhead reach', reps: 10, perSide: true, lit: 'rl a', steps: ['Stand tall', 'Step back into a lunge, arms overhead', 'Push off and return, lowering your arms'], easier: 'Lower only halfway.', harder: 'Hold the lunge for 3 seconds.',
        base: STAND, poses: [[1, {}], [2, { ...LUNGE_BACK, h: UP }, 'rl a', 1.2, 0.4], [3, {}, 'rl a', 1.1]] },
      { name: 'Bear shoulder taps', reps: 16, steps: ['Hover your knees just off the floor', 'Tap one shoulder with the opposite hand', 'Switch hands, hips stay still'], easier: 'Rest your knees between taps.', harder: 'Pause for 2 seconds on each tap.', yaw: 0.75,
        base: BEAR, poses: [[1, {}, 'l', 0.5, 0.2], [2, { rh: B(-2, 12, -30) }, 'ra', 0.6, 0.25], [1, {}, '', 0.5, 0.1], [3, { lh: B(-2, 12, -30) }, 'la', 0.6, 0.25]] },
      { name: 'Front kicks', secs: 40, steps: ['Keep your fists up and lift one knee', 'Kick straight out, then pull back', 'Step down and switch legs'], easier: 'Kick lower.', harder: 'Kick higher without leaning back.',
        base: GUARD, poses: [[1, { rf: [38, 52, 10] }, 'rl', 0.5, 0.05], [2, { rf: [76, 74, 10], pitch: 96 }, 'rl', 0.35, 0.2], [1, { rf: [38, 52, 10] }, 'rl', 0.35, 0], [3, {}, '', 0.4, 0.1], [1, { lf: [38, 52, -10] }, 'll', 0.5, 0.05], [2, { lf: [76, 74, -10], pitch: 96 }, 'll', 0.35, 0.2], [1, { lf: [38, 52, -10] }, 'll', 0.35, 0], [3, {}, '', 0.4, 0.1]] },
    ],
  },
  B: {
    mon: [
      push('Wide push-ups', { h: [3, 1, 34] }, {}, ['High plank, hands wider than shoulders', 'Lower your chest between your hands', 'Push back up'], 'Put your hands on a sturdy desk, or rest your knees on the floor.', 'Pause for 2 seconds at the bottom.', { yaw: 0.85 }),
      { name: 'Hindu push-ups', reps: 6, lit: 'a', steps: ['Start with hips high, like a down dog', 'Bend your elbows and swoop your chest low', 'Slide forward and lift your chest', 'Push your hips back up to the start'], easier: 'Skip the low swoop and move hips only.', harder: 'Reverse the swoop on the way back.',
        base: PLANK, poses: [[4, DOG, 'a l', 1.3, 0.5, 1], [2, { hip: [-44, 21, 0], pitch: -1, e: TUCKED }, 'a', 1.2, 0], [3, { hip: [-43, 16, 0], pitch: 38, curl: -18, nod: -12 }, 'a', 1, 0.6]] },
      { name: 'Sphinx push-ups', reps: 8, lit: 'a', steps: ['Start on your forearms in a plank', 'Press through your palms to straighten your arms', 'Lower your elbows back down together'], easier: 'Rest your knees on the floor.', harder: 'Hover your elbows just off the floor.',
        base: ELBOWS, poses: [[1, {}], [2, { hip: [-44.5, 32, 0], pitch: 20 }, 'a', 1], [3, {}, 'a', 1.1]] },
      { name: 'Plank up-downs', reps: 10, steps: ['Start in a forearm plank', 'Place one hand down, then the other', 'Lower back to your forearms, one at a time'], easier: 'Rest your knees on the floor.', harder: 'Bring your feet together.', yaw: 0.6,
        base: ELBOWS, poses: [[1, {}, 'a', 0.6, 0.3], [2, { hip: [-46, 28, 0], pitch: 16, rh: [4, 1, 20], re: TUCKED }, 'ra', 0.7, 0.1], [2, { ...PLANK, e: TUCKED }, 'la', 0.7, 0.4], [3, { hip: [-46, 28, 0], pitch: 16, lh: [4, 1, -20], le: TUCKED }, 'ra', 0.7, 0.1]] },
      push('Slow-lowering push-ups', { h: [4, 1, 22] }, {}, ['Start in a high plank', 'Take 4 slow seconds to lower', 'Push back up at normal speed'], 'Drop to your knees to push up.', 'Take 6 seconds to lower.', { reps: 6, poses: [[1, {}], [2, LOW, 'a', 4, 0.2], [3, {}]] }),
      { name: 'Side-lying triceps presses', reps: 10, perSide: true, lit: 'ra', steps: ['Lie on your side, top hand on the floor', 'Press down to lift your upper body', 'Lower slowly'], easier: 'Help with your bottom elbow.', harder: 'Take 3 seconds to lower.',
        base: { ...SIDE, lh: B(-8, 18, -26), rh: [46, 1, 26] }, poses: [[1, {}], [2, { pitch: 25, roll: 76 }, 'ra', 1, 0.4], [3, {}, 'ra', 1.2]] },
      { name: 'Wall triceps presses', reps: 12, lit: 'a', steps: ['Lean on the wall with straight arms', 'Bend your elbows down to the wall', 'Press back to straight arms'], easier: 'Stand closer to the wall.', harder: 'Step your feet farther back.', yaw: -0.5, wall: 69,
        base: { ...WALL_LEAN, h: [66, 143, 13], e: [-1, 0.5, 0] }, poses: [[1, {}], [2, { hip: [19.5, 84, 0], pitch: 68 }, 'a', 1.1], [3, {}]] },
      { name: 'Plank rocks', reps: 12, lit: 'l a', steps: ['Hold a forearm plank', 'Rock forward over your elbows', 'Rock back, pushing through your forearms'], easier: 'Rest your knees on the floor.', harder: 'Rock farther each way.',
        base: ELBOWS, poses: [[1, {}, '', 0.6, 0.2], [2, { hip: [-34, 22, 0], pitch: 10, f: [-116, 15, 9] }, 'l a', 0.8, 0.2], [3, { hip: [-56, 21, 0], pitch: 12, f: [-138, 12, 9] }, 'l a', 1, 0.2]] },
      { name: 'Pike hold', secs: 20, lit: 'a', steps: ['Start in a high plank', 'Walk your feet in, hips high, and hold'], easier: 'Bend your knees a little.', harder: 'Shift more weight onto your hands.',
        base: { ...PLANK, h: [20, 1, 18], hip: [-30, 37, 0], f: [-109, 13, 9], ...KNEES_AHEAD }, poses: [[1, {}], [2, { hip: [-28, 89, 0], pitch: -47, f: [-58, 13, 9] }, 'a l', 1.4, 2.6]] },
      { name: 'Overhead arm pulses', secs: 30, lit: 'a', steps: ['Reach your arms straight overhead', 'Pulse them back in small moves'], easier: 'Bend your elbows slightly.', harder: 'Squeeze your palms together.', yaw: 0.55,
        base: STAND, poses: [[1, { h: W(6, 53, 2) }, 'a', 0.4, 0.05], [2, { h: W(-17, 50, 4) }, 'a', 0.4, 0.05]] },
    ],
    tue: [
      { name: 'Sumo squats', reps: 12, lit: 'l', steps: ['Stand wide, toes turned out', 'Lower straight down, knees out', 'Squeeze your thighs to stand'], easier: 'Squat only halfway.', harder: 'Pause for 3 seconds at the bottom.', yaw: FRONT,
        base: { ...CLASP, hip: [0, 84, 0], f: [0, 7, 36], k: [0, 0.6, 1] }, poses: [[1, {}], [2, { hip: [-12, 50, 0], pitch: 76 }, 'l', 1.2], [3, {}]] },
      { name: 'Side lunges', reps: 10, perSide: true, lit: 'rl', steps: ['Stand with your feet together', 'Step wide and sit into that hip', 'Push off to come back'], easier: 'Take a smaller step.', harder: 'Touch the floor by your foot.', yaw: 1.25,
        base: { ...CLASP, hip: [0, 90, -23], rf: [0, 7, -13], lf: [0, 7, -33] }, poses: [[1, {}], [2, { hip: [-18, 52, 32], pitch: 58, rf: [0, 7, 46], rk: [0, 1, 0.3] }, 'rl', 1.2], [3, {}]] },
      { name: 'Curtsy lunges', reps: 10, perSide: true, lit: 'rl', steps: ['Stand tall, hands together', 'Step one foot back and across', 'Push through your front heel to stand'], easier: 'Take a shorter step.', harder: 'Hold the bottom for 2 seconds.', yaw: FRONT,
        base: CLASP, poses: [[1, {}], [2, { hip: [-20, 54, -4], pitch: 82, lf: [0, 7, -10], rf: [-50, 14, -36] }, 'rl', 1.2], [3, {}]] },
      { name: 'Frog pumps', reps: 15, lit: 'l', steps: ['Lie back, soles together, knees wide', 'Squeeze your glutes to lift your hips', 'Lower and repeat'], easier: 'Lift only halfway.', harder: 'Hold the top for 3 seconds.', yaw: 0.85, tilt: 0.3,
        base: { ...HOOK, f: [40, 7, 4], k: [0, 0.5, 1] }, poses: [[1, {}], [2, { ...BRIDGE, hip: [-5, 31, 0], pitch: 205 }, 'l', 0.7, 0.4], [3, {}, 'l', 0.9]] },
      { name: 'Single-leg calf raises', reps: 10, perSide: true, lit: 'rl', steps: ['Stand on one foot', 'Rise onto the ball of that foot', 'Lower slowly'], easier: 'Rest your fingertips on a wall.', harder: 'Take 3 seconds to lower.',
        base: { ...HIPS, lf: [-34, 36, -9] }, poses: [[1, {}], [2, { hip: [0, 97, 0], rf: [0, 15, 10], lf: [-34, 43, -9], tip: 1 }, 'rl', 0.7, 0.5], [3, {}, 'rl', 1]] },
      { name: 'Forward lunges', reps: 10, perSide: true, lit: 'rl', steps: ['Stand tall, hands on hips', 'Step forward and lower your back knee', 'Push off the front foot to return'], easier: 'Lower only halfway.', harder: 'Pause for 2 seconds at the bottom.',
        base: HIPS, poses: [[1, {}], [2, LUNGE_FRONT, 'rl', 1.2], [3, {}, 'rl', 1.1]] },
      { name: 'Narrow squats', reps: 12, lit: 'l', steps: ['Stand with your feet close together', 'Sit back and down', 'Push through your heels to stand'], easier: 'Squat only halfway.', harder: 'Pause for 3 seconds at the bottom.', yaw: 0.7,
        base: { f: [0, 7, 5] }, poses: [[1, {}], [2, { ...SQUAT, hip: [-29, 52, 0] }, 'l', 1.2], [3, {}]] },
      { name: 'Hamstring walkouts', reps: 8, lit: 'l', steps: ['Hold the top of a glute bridge', 'Walk your feet away in small steps', 'Walk them back in, hips stay up'], easier: 'Walk only halfway out.', harder: 'Pause for 3 seconds at the far end.',
        base: { ...HOOK, ...BRIDGE }, poses: [[1, {}], [2, { hip: [-5, 31, 0], pitch: 205, rf: [58, 7, 10] }, 'rl', 0.5, 0.05], [2, { hip: [-4, 28, 0], pitch: 201, f: [58, 7, 10] }, 'll', 0.5, 0.05], [2, { hip: [-4, 25, 0], pitch: 198, rf: [75, 7, 10], lf: [58, 7, -10] }, 'rl', 0.5, 0.05], [2, { hip: [-4, 23, 0], pitch: 196, f: [75, 7, 10] }, 'll', 0.5, 0.3], [3, { hip: [-4, 28, 0], pitch: 201, f: [58, 7, 10] }, 'l', 0.8, 0.05]] },
      { name: 'Fire hydrants', reps: 12, perSide: true, lit: 'rl', steps: ['Start on hands and knees', 'Lift one bent knee out to the side', 'Lower with control'], easier: 'Lift the knee lower.', harder: 'Hold the top for 3 seconds.', yaw: -0.75, tilt: 0.45,
        base: QUAD, poses: [[1, {}], [2, { rf: [-80, 40, 50], rk: [1, 0, 1] }, 'rl', 0.9], [3, {}]] },
      { name: 'Clamshells', reps: 15, perSide: true, lit: 'rl', steps: ['Lie on your side, knees bent', 'Open your top knee, feet stay together', 'Close slowly'], easier: 'Open only halfway.', harder: 'Hold it open for 3 seconds.', yaw: 0.3, tilt: 0.35,
        base: { ...SIDE, lf: [-34, 5, -8], rf: [-34, 14, -8] }, poses: [[1, {}], [2, { rk: [0, 0.45, 1] }, 'rl', 0.9], [3, {}]] },
    ],
    wed: [
      { name: 'Swimmers', secs: 30, steps: ['Lie face down, lift one arm and the opposite leg', 'Switch sides in a steady rhythm'], easier: 'Rest your forehead on the floor.', harder: 'Move faster.',
        base: { ...PRONE, curl: -20 }, poses: [[1, { rh: [101, 38, 16], lf: [-77, 36, -9], lh: [104, 14, -16], rf: [-82, 13, 9] }, 'ra ll', 0.45, 0.1], [2, { lh: [101, 38, -16], rf: [-77, 36, 9], rh: [104, 14, 16], lf: [-82, 13, -9] }, 'la rl', 0.45, 0.1]] },
      { name: 'Superman pull-downs', reps: 12, lit: 'a', steps: ['Lie face down, chest and arms lifted', 'Pull your elbows down to your ribs', 'Reach forward again'], easier: 'Rest your chest between reps.', harder: 'Hold the pull for 3 seconds.', yaw: 0.5, tilt: 0.6,
        base: { ...PRONE, curl: -22, e: [-1, 0, 0.6] }, poses: [[1, { h: [102, 32, 18] }], [2, { h: [58, 26, 34] }, 'a', 0.9], [3, { h: [102, 32, 18] }]] },
      { name: 'Reverse plank', secs: 20, lit: 't', steps: ['Sit with legs straight, hands behind you', 'Lift your hips into a straight line, and hold'], easier: 'Bend your knees, like a table.', harder: 'Lift one leg at a time.',
        base: { h: [-52, 1, 19], f: [76, 7, 8] }, poses: [[1, { hip: [-3, 11, 0], pitch: 126 }], [2, { hip: [-3, 32, 0], pitch: 156 }, 't', 1, 2.6]] },
      { name: 'Hollow hold', secs: 20, lit: 't', steps: ['Lie flat with your arms overhead', 'Lift your shoulders and legs, and hold'], easier: 'Bend your knees and reach forward.', harder: 'Lower your legs closer to the floor.',
        base: { ...BACK, h: B(54, 2, 2) }, poses: [[1, {}], [2, { curl: 26, f: [80, 24, 7] }, 'a l t', 1, 2.6]] },
      { name: 'Russian twists', reps: 20, lit: 't a', steps: ['Sit and lean back, hands together', 'Turn your chest to one side', 'Turn all the way to the other side'], easier: 'Keep your heels down.', harder: 'Lift your feet off the floor.', yaw: 0.85, tilt: 0.3,
        base: { hip: [0, 11, 0], pitch: 122, f: [46, 7, 9], h: B(-16, 34, -17), e: [-1, 0, 0.6] }, poses: [[1, {}], [2, { roll: 48 }, 't a', 0.6, 0.2], [3, { roll: -48 }, 't a', 1, 0.2]] },
      { name: 'Back-lying elbow drives', reps: 12, lit: 'a', steps: ['Lie back, elbows bent beside you', 'Press your elbows down to lift your chest', 'Lower slowly'], easier: 'Press without lifting.', harder: 'Hold the lift for 3 seconds.', yaw: 0.5,
        base: { ...HOOK, h: [-36, 29, 32], e: [-1, -1, 0.4] }, poses: [[1, {}], [2, { pitch: 170, curl: -14, nod: -8 }, 'a', 0.8, 0.6], [3, {}, 'a', 1]] },
      { name: 'Reverse crunches', reps: 12, lit: 'l', steps: ['Lie back with knees over hips', 'Curl your hips up toward your ribs', 'Lower slowly'], easier: 'Make the curl smaller.', harder: 'Take 3 seconds to lower.',
        base: { ...BACK, ...TABLE, h: [-5, 3, 24] }, poses: [[1, {}], [2, { hip: [-8, 25, 0], pitch: 206, curl: 22, f: [0, 76, 9] }, 'l', 0.9, 0.3], [3, {}, 'l', 1.2]] },
      { name: 'Toe reaches', reps: 12, lit: 'a t', steps: ['Lie back, legs and arms pointing up', 'Lift your shoulders and reach for your toes', 'Lower slowly'], easier: 'Bend your knees.', harder: 'Hold the reach for 2 seconds.',
        base: { ...BACK, f: [7, 92, 6], h: W(4, 54, -6) }, poses: [[1, {}], [2, { curl: 38, h: W(36, 41, -8) }, 'a t', 0.8], [3, {}, 'a t', 1]] },
      { name: 'Side plank hip dips', reps: 10, perSide: true, lit: 't', steps: ['Hold a side plank on your forearm', 'Lower your hips toward the floor', 'Lift back into a straight line'], easier: 'Bend your knees and rest them down.', harder: 'Lift higher than the straight line.',
        base: SIDE_PLANK, poses: [[1, {}], [2, { hip: [-49, 16, 0], pitch: 31 }, 't', 0.9, 0.2], [3, { hip: [-49, 34, 0], pitch: 13 }, 't', 0.9]] },
      { name: 'Scissor kicks', secs: 30, lit: 'l', steps: ['Lie back, legs lifted and apart', 'Cross one leg over the other', 'Open and switch the top leg'], easier: 'Raise your legs higher.', harder: 'Lower your legs closer to the floor.', yaw: 0.75, tilt: 0.6,
        base: BACK, poses: [[1, { f: [74, 30, 30] }, 'l', 0.5, 0.05], [2, { rf: [76, 38, -9], lf: [79, 24, 9] }, 'l', 0.5, 0.05], [1, { f: [74, 30, 30] }, 'l', 0.5, 0.05], [3, { rf: [79, 24, -9], lf: [76, 38, 9] }, 'l', 0.5, 0.05]] },
    ],
    thu: [
      { name: 'Step jacks', secs: 40, steps: ['Step one foot out, arms overhead', 'Step in, then switch sides'], easier: 'Raise your arms only to shoulder height.', harder: 'Speed up, still no jumping.', yaw: 1.3,
        base: STAND, poses: [[1, { hip: [0, 87, 9], rf: [0, 7, 38], h: W(0, 51, 16) }, 'rl a', 0.5, 0.15], [2, {}, 'rl a', 0.5, 0.1], [1, { hip: [0, 87, -9], lf: [0, 7, -38], h: W(0, 51, 16) }, 'll a', 0.5, 0.15], [2, {}, 'll a', 0.5, 0.1]] },
      { name: 'Shadow boxing', secs: 40, steps: ['Stand staggered, fists by your chin', 'Punch with your front hand', 'Turn your hips and punch with the back hand'], easier: 'Punch slowly.', harder: 'Throw faster combinations.', yaw: 0.7,
        base: { ...GUARD, hip: [0, 86, 0], rf: [-20, 9, 12], lf: [20, 7, -10] }, poses: [[1, {}, '', 0.5, 0.3], [2, { roll: 26, lh: W(53, 3, -10) }, 'la', 0.35, 0.15], [3, { roll: -34, hr: -16, rh: W(53, 3, -14) }, 'ra', 0.45, 0.15]] },
      { name: 'World’s greatest stretch', reps: 5, perSide: true, steps: ['Start in a high plank', 'Step one foot outside your hand', 'Drop that elbow toward the floor', 'Rotate and reach that arm up'], easier: 'Rest your back knee on the floor.', harder: 'Hold the reach for 3 seconds.',
        base: { ...PLANK, tip: 0, rk: W(0.5, 1, 0.2) }, poses: [[1, {}, '', 1.2, 0.8], [2, { hip: [-46, 38, 0], pitch: 22, rf: [-62, 20, 26] }, 'rl', 0.65, 0], [2, { hip: [-46, 33, 0], pitch: 24.5, rh: [4, 1, 16], rf: [-4, 7, 31] }, 'rl', 0.65, 0.6], [3, { hip: [-46, 31, 0], pitch: 6, roll: -8, rh: [24, 1, 11], lh: [6, 1, -20], rf: [-4, 7, 31] }, 'ra', 1, 0.7], [4, { hip: [-46, 32, 0], pitch: 20, roll: 34, rh: W(8, 6, 54), rf: [-4, 7, 31] }, 'ra', 0.7, 0], [4, { hip: [-46, 33, 0], pitch: 35, roll: 76, rh: W(-3, 54, 4), rf: [-4, 7, 31] }, 'ra', 0.7, 1], [4, { hip: [-46, 32, 0], pitch: 25, roll: 34, rh: W(8, 6, 54), rf: [-4, 7, 31] }, 'ra', 0.7, 0], [1, { hip: [-46, 33, 0], pitch: 24.5, rh: [4, 1, 16], rf: [-4, 7, 31] }, '', 0.6, 0.1]] },
      { name: 'Thread the needle', reps: 6, perSide: true, lit: 'ra', steps: ['On hands and knees, open one arm to the ceiling', 'Slide that arm under your chest', 'Rest your shoulder low, then open again'], easier: 'Skip the reach to the ceiling.', harder: 'Hold the low position for 5 seconds.', yaw: 1.0,
        base: QUAD, poses: [[1, { roll: 62, rh: W(0, 54, 6) }, 'ra', 1.2, 0.5], [2, { roll: 0, pitch: 4, rh: [12, 10, 6] }, 'ra', 0.9, 0], [3, { pitch: -16, roll: -40, rh: [16, 4, -42], lh: [32, 1, -22], nod: 10 }, 'ra', 0.9, 0.9], [2, { roll: 0, pitch: 4, rh: [12, 10, 6] }, 'ra', 0.9, 0]] },
      { name: 'Side steps with reach', secs: 40, steps: ['Step to one side and reach both arms over', 'Step back through the middle and switch'], easier: 'Reach only to shoulder height.', harder: 'Bend your knees deeper as you step.', yaw: 1.3,
        base: { f: [0, 7, 20], hip: [0, 85, 0] }, poses: [[1, { hip: [0, 80, 20], rf: [0, 7, 40], lf: [0, 9, -24], bend: 12, rh: W(4, 45, 28), lh: W(4, 48, -22) }, 'rl a', 0.8, 0.25], [2, { h: W(20, -46, 4) }, '', 0.6, 0], [2, { hip: [0, 80, -20], lf: [0, 7, -40], rf: [0, 9, 24], bend: -12, lh: W(4, 45, 28), rh: W(4, 48, -22) }, 'll a', 0.6, 0.25], [1, { h: W(20, -46, 4) }, '', 0.6, 0]] },
      { name: 'Cross-body knee lifts', reps: 20, steps: ['Stand with hands behind your head', 'Bring one knee toward the opposite elbow', 'Lower and switch sides'], easier: 'Lift the knee lower.', harder: 'Do not pause between sides.', yaw: 0.8,
        base: HEAD, poses: [[1, {}, '', 0.5, 0.1], [2, { ...KNEE_R, rf: [38, 56, -2], roll: 40, curl: 28 }, 'rl t', 0.6, 0.25], [1, {}, '', 0.5, 0.1], [3, { ...KNEE_L, lf: [38, 56, 2], roll: -40, curl: 28 }, 'll t', 0.6, 0.25]] },
      { name: 'Hip circles', reps: 10, lit: 't', steps: ['Stand with hands on hips', 'Draw a big circle with your hips', 'Repeat in the other direction'], easier: 'Make the circles smaller.', harder: 'Slow down and go wider.', yaw: 0.95,
        base: { ...HIPS, f: [0, 7, 17], hip: [0, 86, 0] }, poses: [[1, { hip: [11, 86, 0], pitch: 101 }, 't', 0.6, 0], [2, { hip: [0, 86, 11], lean: -11 }, 't', 0.6, 0], [2, { hip: [-11, 86, 0], pitch: 76 }, 't', 0.6, 0], [3, { hip: [0, 86, -11], lean: 11 }, 't', 0.6, 0]] },
      { name: 'Ankle rocks', reps: 10, perSide: true, lit: 'rl', steps: ['Kneel on one knee, front foot flat', 'Rock your front knee past your toes', 'Rock back, heel stays down'], easier: 'Rock a shorter distance.', harder: 'Hold the forward position for 3 seconds.',
        base: { ...HIPS, hip: [0, 47, 0], rf: [32, 7, 10], lf: [-41, 5, -10] }, poses: [[1, {}], [2, { hip: [17, 45, 0], lf: [-38, 5, -10] }, 'rl', 1, 0.5], [3, {}, 'rl', 1]] },
      { name: 'Torso rotations', reps: 16, lit: 't', steps: ['Stand with your arms crossed', 'Turn your upper body to one side', 'Turn to the other side, hips face forward'], easier: 'Turn only a little.', harder: 'Pause for 2 seconds on each side.', yaw: 1.0,
        base: { ...CROSSED, f: [0, 7, 14] }, poses: [[1, {}, '', 0.6, 0.2], [2, { roll: 52, hr: 8 }, 't', 0.8, 0.3], [3, { roll: -52, hr: -8 }, 't', 1.2, 0.3]] },
      { name: 'Child’s pose to cobra', reps: 8, lit: 't', steps: ['Sit back on your heels, arms long', 'Glide forward along the floor', 'Lift your chest, hips down', 'Push back to your heels'], easier: 'Rise only onto your forearms.', harder: 'Pause for a breath at each end.',
        base: { h: [28, 1, 17], e: TUCKED, f: [-84, 5, 9], k: W(0.6, -1, 0) }, poses: [[4, { hip: [-72, 36, 0], pitch: -22, nod: 12 }, 't', 1.4, 0.8, 1], [2, { hip: [-32, 48, 0], pitch: -26 }, 'a', 1, 0], [3, { hip: [-8, 10, 0], pitch: 10, curl: -44, nod: -10, f: [-90, 6, 9] }, 't', 1, 0.8], [4, { hip: [-32, 48, 0], pitch: -26 }, 'a', 1, 0]] },
    ],
    fri: [
      { name: 'T push-ups', reps: 6, steps: ['Do one push-up', 'Push up to a high plank', 'Turn and reach one arm to the ceiling', 'Return, and switch arms next time'], easier: 'Rest your knees on the floor.', harder: 'Hold each reach for 3 seconds.', lit: 'a',
        base: PLANK, poses: [[4, {}, 'a', 0.8, 0.2, 1], [1, { ...LOW, h: [4, 1, 20] }, 'a', 1, 0.2], [2, {}, 'a', 0.8, 0.1], [3, { hip: [-46, 40, 0], pitch: 29, roll: 40, hr: 34, rh: W(8, 4, 54) }, 'ra', 0.6, 0], [3, { hip: [-46, 40, 0], pitch: 30, roll: 78, hr: 66, rh: W(0, 54, 4) }, 'ra', 0.6, 0.6], [4, { hip: [-46, 40, 0], pitch: 29, roll: 40, hr: 34, rh: W(8, 4, 54) }, 'ra', 0.6, 0]] },
      { name: 'Cossack squats', reps: 8, perSide: true, lit: 'rl', steps: ['Stand with your feet very wide', 'Shift over one foot and sit low', 'Push back to the middle'], easier: 'Sit only halfway down.', harder: 'Go lower without using your hands.', yaw: 1.25,
        base: { ...CLASP, hip: [0, 79, 0], f: [0, 7, 48], k: [0.1, 1, 0.3] }, poses: [[1, {}], [2, { hip: [-22, 38, 32], pitch: 56, lf: [0, 8, -48] }, 'rl', 1.3], [3, {}, 'rl', 1.1]] },
      { name: 'Single-leg deadlifts', reps: 8, perSide: true, lit: 'rl t', steps: ['Stand on one leg', 'Tip forward as your other leg lifts behind', 'Squeeze your glutes to stand'], easier: 'Keep your back toes on the floor.', harder: 'Do not let the foot touch down.',
        base: { lf: [0, 7, -10] }, poses: [[1, { rf: [-8, 14, 10] }], [2, { hip: [-8, 87, 0], pitch: 8, rf: [-88, 82, 9], h: W(0, -54, 2) }, 'rl t', 1.3, 0.4], [3, { rf: [-8, 14, 10] }, 'rl t', 1.2]] },
      { name: 'Bicycle crunches', reps: 20, steps: ['Shoulders up, bring one knee to the opposite elbow', 'Switch sides as the other leg reaches out'], easier: 'Tap your foot down between reps.', harder: 'Slow each side to 2 seconds.', yaw: 0.6,
        base: { ...BACK, ...HEAD, ...TABLE, curl: 30 }, poses: [[1, { roll: 34, rf: [16, 44, 6], lf: [80, 24, -8] }, 'rl t', 0.7, 0.2], [2, { roll: -34, lf: [16, 44, -6], rf: [80, 24, 8] }, 'll t', 0.7, 0.2]] },
      { name: 'Crab toe touches', reps: 12, steps: ['Sit back on hands and feet, hips lifted', 'Kick one leg up, reach with the other hand', 'Lower and switch sides'], easier: 'Lift only your leg.', harder: 'Keep your hips high throughout.', yaw: 0.6,
        base: CRAB, poses: [[1, {}, '', 0.6, 0.2], [2, { rf: [14, 98, 6], lh: W(38, 38, -14) }, 'rl la', 0.9, 0.3], [1, {}, '', 0.6, 0.2], [3, { lf: [14, 98, -6], rh: W(38, 38, -14) }, 'll ra', 0.9, 0.3]] },
      { name: 'Lunge pulses', reps: 12, perSide: true, lit: 'l', steps: ['Lower into a split lunge', 'Rise a little, then drop back down', 'Keep pulsing without standing up'], easier: 'Stay higher in the lunge.', harder: 'Add a slow last rep.',
        base: { ...CLASP, ...SPLIT_LOW }, poses: [[1, {}, 'l', 0.4, 0.1], [2, { hip: [-33, 63, 0] }, 'l', 0.4, 0], [3, {}, 'l', 0.4, 0.1], [3, { hip: [-33, 63, 0] }, 'l', 0.4, 0]] },
      { name: 'Plank leg lifts', reps: 12, steps: ['Hold a forearm plank', 'Lift one straight leg', 'Lower and switch legs'], easier: 'Rest your knees between lifts.', harder: 'Hold each lift for 2 seconds.',
        base: ELBOWS, poses: [[1, {}, '', 0.6, 0.15], [2, { rf: [-120, 50, 9] }, 'rl', 0.7, 0.3], [1, {}, '', 0.6, 0.15], [3, { lf: [-120, 50, -9] }, 'll', 0.7, 0.3]] },
      { name: 'Down-dog knee drives', reps: 8, perSide: true, lit: 'rl', steps: ['From a down dog, lift one leg behind you', 'Shift forward and pull that knee to your chest'], easier: 'Keep the back leg lower.', harder: 'Pause for 2 seconds with the knee in.',
        base: PLANK, poses: [[1, { ...DOG, rf: [-141, 119, 9], rk: [1, 0.7, 0] }, 'rl', 1.1, 0.5], [2, { hip: [-47, 44, 0], pitch: 13, curl: 10, rf: [-50, 26, 9], rk: [1, 0.7, 0] }, 'rl', 1.1, 0.4]] },
      { name: 'Sit-ups', reps: 12, lit: 't', steps: ['Lie back with knees bent, arms crossed', 'Curl all the way up', 'Lower slowly, one part at a time'], easier: 'Reach your arms forward to help.', harder: 'Put your hands behind your head.',
        base: { ...HOOK, ...CROSSED }, poses: [[1, {}], [2, { hip: [0, 12, 0], pitch: 100, curl: 14 }, 't', 1.1, 0.3], [3, { curl: 14, pitch: 140 }, 't', 0.8, 0]] },
      { name: 'Glute bridge hold', secs: 30, lit: 'l t', steps: ['Lie on your back, knees bent', 'Lift your hips, squeeze, and hold'], easier: 'Hold a little lower.', harder: 'Straighten one leg.',
        base: HOOK, poses: [[1, {}], [2, BRIDGE, 'l t', 1, 2.6]] },
    ],
    sat: [
      { name: 'Squat to knee drive', secs: 40, steps: ['Lower into a squat', 'Stand and drive one knee up', 'Squat again and drive the other knee'], easier: 'Squat only halfway.', harder: 'Speed up, still no jumping.',
        base: { f: [0, 7, 12], ...CLASP }, poses: [[1, { hip: [-28, 52, 0], pitch: 58 }, 'l', 0.8, 0.15], [2, KNEE_R, 'rl', 0.8, 0.25], [1, { hip: [-28, 52, 0], pitch: 58 }, 'l', 0.8, 0.15], [3, KNEE_L, 'll', 0.8, 0.25]] },
      { name: 'Stepped skaters', secs: 40, steps: ['Step wide to one side', 'Sweep the other foot behind you', 'Step back across and repeat'], easier: 'Take smaller steps.', harder: 'Bend lower on each side.', yaw: FRONT,
        base: { hip: [-8, 74, 0], pitch: 66 }, poses: [[1, { hip: [-14, 66, 30], pitch: 55, rf: [0, 7, 34], lf: [-42, 14, 50], lh: W(20, -44, -18), rh: B(-34, -28, 14) }, 'll la', 0.8, 0.25], [2, { hip: [-6, 76, 0], pitch: 68, f: [0, 7, 30] }, 'l', 0.6, 0], [3, { hip: [-14, 66, -30], pitch: 55, lf: [0, 7, -34], rf: [-42, 14, -50], rh: W(20, -44, -18), lh: B(-34, -28, 14) }, 'rl ra', 0.6, 0.25], [2, { hip: [-6, 76, 0], pitch: 68, f: [0, 7, 30] }, 'l', 0.6, 0]] },
      { name: 'Step-out plank jacks', secs: 40, steps: ['Start in a high plank, feet together', 'Step one foot out, then back in', 'Repeat on the other side'], easier: 'Rest your knees on the floor.', harder: 'Step both feet out before coming in.', yaw: 0.55, tilt: 0.6,
        base: { ...PLANK, f: [-125, 13, 6] }, poses: [[1, {}, '', 0.45, 0.15], [2, { rf: [-120, 13, 40] }, 'rl', 0.45, 0.15], [1, {}, 'rl', 0.45, 0.15], [3, { lf: [-120, 13, -40] }, 'll', 0.45, 0.15], [1, {}, 'll', 0.45, 0]] },
      { name: 'Crab walk', secs: 30, steps: ['Sit back on hands and feet, hips lifted', 'Move one hand with the opposite foot', 'Switch, then go back the other way'], easier: 'Rest your hips between steps.', harder: 'Keep your hips higher.', yaw: 0.6,
        base: CRAB, poses: [[1, {}, '', 0.6, 0.2], [2, { hip: [7, 31, 0], rf: [54, 7, 12], lh: [-38, 1, -20] }, 'rl la', 0.6, 0.1], [3, { hip: [14, 31, 0], f: [54, 7, 12], h: [-38, 1, 20] }, 'll ra', 0.6, 0.2], [2, { hip: [7, 31, 0], lf: [54, 7, -12], rh: [-38, 1, 20] }, 'rl la', 0.6, 0.1]] },
      { name: 'Cross-body mountain climbers', secs: 40, steps: ['Start in a high plank', 'Draw one knee toward the opposite elbow', 'Step it back and switch legs'], easier: 'Bring the knee only halfway.', harder: 'Pause with the knee in.', yaw: 0.9,
        base: PLANK, poses: [[1, {}, '', 0.6, 0.1], [2, { hip: [-46, 41, 0], pitch: 17, hr: -24, rf: [-46, 22, -16], rk: [1, 0.7, -0.5] }, 'rl', 0.7, 0.25], [1, {}, '', 0.6, 0.1], [3, { hip: [-46, 41, 0], pitch: 17, hr: 24, lf: [-46, 22, 16], lk: [1, 0.7, -0.5] }, 'll', 0.7, 0.25]] },
      { name: 'Lunge with twist', reps: 8, perSide: true, lit: 't', steps: ['Step one foot back into a lunge', 'Turn your chest over your front leg', 'Turn back and stand up'], easier: 'Lower only halfway.', harder: 'Stretch your arms out as you turn.', yaw: 0.95,
        base: CLASP, poses: [[1, {}, '', 1], [1, LUNGE_BACK, 'rl', 1.1, 0.1], [2, { ...LUNGE_BACK, roll: -55 }, 't a', 0.8, 0.4], [3, LUNGE_BACK, 't a', 0.7, 0]] },
      { name: 'Side kicks', reps: 10, perSide: true, lit: 'rl', steps: ['Keep your fists up and lift one knee', 'Kick out to the side, leading with your heel', 'Pull back and lower'], easier: 'Kick lower, or hold a wall.', harder: 'Hold the kick for 2 seconds.', yaw: FRONT,
        base: GUARD, poses: [[1, {}, '', 0.6, 0.2], [1, { rf: [26, 50, 20], lean: -6, rk: [0.3, 1, 0.8] }, 'rl', 0.6, 0.05], [2, { rf: [2, 72, 88], lean: -22, rk: [0.3, 1, 0] }, 'rl', 0.5, 0.35], [3, { rf: [26, 50, 20], lean: -6, rk: [0.3, 1, 0.8] }, 'rl', 0.5, 0]] },
      { name: 'Bear crawl', secs: 30, steps: ['Hover your knees just off the floor', 'Step one hand and the opposite foot forward', 'Switch sides, then crawl back'], easier: 'Rest your knees between steps.', harder: 'Take slower, longer steps.',
        base: BEAR, poses: [[1, {}, 'l', 0.6, 0.2], [2, { hip: [-34, 50, 0], rh: [27, 1, 16], lf: [-62, 14, -9] }, 'ra ll', 0.6, 0.1], [3, { hip: [-26, 50, 0], h: [27, 1, 16], f: [-62, 14, 9] }, 'la rl', 0.6, 0.2], [2, { hip: [-34, 50, 0], lh: [27, 1, -16], rf: [-62, 14, 9] }, 'ra ll', 0.6, 0.1]] },
      { name: 'Windmills', reps: 12, steps: ['Stand wide with your arms out', 'Fold and touch one hand to the opposite shin', 'Rise, then switch sides'], easier: 'Bend your knees and reach to your thigh.', harder: 'Reach for your toes.', yaw: 1.2,
        base: { hip: [0, 84, 0], f: [0, 7, 34], h: TEE }, poses: [[1, {}, 'a', 1, 0.2], [2, { hip: [-22, 80, 0], pitch: -14, roll: -58, rh: [4, 24, -28], lh: W(0, 54, 4) }, 'ra', 1.1, 0.4], [1, {}, 'a', 1, 0.2], [3, { hip: [-22, 80, 0], pitch: -14, roll: 58, lh: [4, 24, 28], rh: W(0, 54, 4) }, 'la', 1.1, 0.4]] },
      { name: 'Slow sit-throughs', reps: 8, steps: ['Hover your knees just off the floor', 'Lift one hand and slide the far leg through', 'Sit your hip low, then return and switch'], easier: 'Start from hands and knees.', harder: 'Tap the lifted hand to your shoe.', lit: 'll', yaw: 0.75, tilt: 0.3,
        base: BEAR, poses: [[1, {}, 'l', 0.9, 0.3], [2, { hip: [-38, 36, 4], pitch: 22, roll: 36, hr: 40, rh: B(-4, 22, 4), rf: [-66, 10, 12], lf: [-44, 14, 26] }, 'll ra', 0.7, 0], [3, { hip: [-36, 22, 6], pitch: 37, roll: 66, hr: 78, rh: B(-4, 22, -4), rf: [-66, 8, 14], lf: [-26, 9, 76], lh: [8, 1, -14] }, 'll ra', 0.7, 0.6], [2, { hip: [-38, 36, 4], pitch: 22, roll: 36, hr: 40, rh: B(-4, 22, 4), rf: [-66, 10, 12], lf: [-44, 14, 26] }, 'll ra', 0.7, 0]] },
    ],
  },
};

export const DAYS = { mon: 'Push', tue: 'Legs', wed: 'Back and core', thu: 'Easy cardio and mobility', fri: 'Full body', sat: 'Conditioning' };

// What each exercise trains, and how hard it is: the first list is easy, then medium, then hard.
// Medium and hard ones appear once you are strong enough in that area (see logic.js).
const SKILLS = {
  push: [
    ['Wall push-ups', 'Scapular push-ups', 'Wall angels', 'Arm circles', 'Kneeling push-ups', 'Side-lying triceps presses', 'Wall triceps presses', 'Plank rocks', 'Overhead arm pulses'],
    ['Push-ups', 'Plank shoulder taps', 'Plank to down dog', 'Push-up hold', 'Wide push-ups', 'Slow-lowering push-ups', 'Pike hold'],
    ['Pike push-ups', 'Close-grip push-ups', 'Staggered push-ups', 'Hindu push-ups', 'Sphinx push-ups', 'Plank up-downs', 'T push-ups'],
  ],
  legs: [
    ['Squats', 'Glute bridges', 'Calf raises', 'Good mornings', 'Donkey kicks', 'Side-lying leg raises', 'Squat to calf raise', 'Sumo squats', 'Frog pumps', 'Narrow squats', 'Fire hydrants', 'Clamshells', 'Single-leg deadlifts', 'Glute bridge hold'],
    ['Reverse lunges', 'Wall sit', 'Squat pulses', 'Glute bridge march', 'Split squats', 'Single-leg glute bridges', 'Squat walks', 'Lunge with overhead reach', 'Side lunges', 'Curtsy lunges', 'Single-leg calf raises', 'Forward lunges', 'Lunge with twist'],
    ['Reverse lunge to knee drive', 'Hamstring walkouts', 'Cossack squats', 'Lunge pulses'],
  ],
  core: [
    ['Supermans', 'Reverse snow angels', 'Dead bugs', 'Cobra raises', 'Crunches', 'Bird dogs', 'Standing oblique crunches', 'Superman pull-downs', 'Back-lying elbow drives', 'Reverse crunches', 'Toe reaches', 'Crab toe touches', 'Sit-ups'],
    ['Prone Y-T-W raises', 'Side plank', 'Heel taps', 'Plank', 'Plank hip dips', 'Bear crawl hold', 'Swimmers', 'Reverse plank', 'Russian twists', 'Bicycle crunches', 'Down-dog knee drives', 'Crab walk'],
    ['Lying leg raises', 'Flutter kicks', 'Bear shoulder taps', 'Hollow hold', 'Side plank hip dips', 'Scissor kicks', 'Plank leg lifts', 'Bear crawl', 'Slow sit-throughs'],
  ],
  cardio: [
    ['Marching high knees', 'Standing butt kicks', 'Heel digs', 'Squat to reach', 'Squat with punches', 'Standing knee pulls', 'Front kicks', 'Step jacks', 'Shadow boxing', 'Side steps with reach', 'Cross-body knee lifts', 'Squat to knee drive', 'Stepped skaters', 'Side kicks',
      'Fast feet', 'Overhead punches', 'Uppercuts', 'Side toe taps', 'Back taps with reach', 'Knee lifts with clap'],
    ['Slow mountain climbers', 'Step-out plank jacks'],
    ['Step-back burpees', 'Cross-body mountain climbers'],
  ],
  mobility: [
    ['Hip openers', 'Cat-cow', 'Leg swings', 'Standing side bends', 'Thread the needle', 'Hip circles', 'Ankle rocks', 'Torso rotations', 'Child’s pose to cobra', 'Windmills'],
    ['Inchworms', 'Deep squat hold', '90/90 hip switches', 'World’s greatest stretch'],
    [],
  ],
};
export const AREAS = Object.keys(SKILLS);
const skillOf = Object.fromEntries(Object.entries(SKILLS).flatMap(([area, tiers]) => tiers.flatMap((names, i) => names.map((name) => [name, { area, tier: i + 1 }]))));

const FISTS = { h: B(4, 12, 2), e: [-1, 0, 0.3] };

/** Short cardio that ends the Push, Legs and Core days when the goal is to lose weight. One for each of those six days. */
export const FINISHERS = [
  { name: 'Fast feet', secs: 40, steps: ['Stand with soft knees, feet hip-width apart', 'Take quick, small steps on the spot'], easier: 'Step at a walking pace.', harder: 'Sink a little lower as you step.', yaw: 0.8,
    base: { hip: [-6, 82, 0], pitch: 78, f: [0, 7, 14], ...GUARD }, poses: [[1, {}, '', 0.4, 0.5], ...[0, 1].flatMap(() => [[2, { rf: [0, 17, 14] }, 'rl', 0.22, 0], [2, {}, 'l', 0.16, 0], [2, { lf: [0, 17, -14] }, 'll', 0.22, 0], [2, {}, 'l', 0.16, 0]])] },
  { name: 'Overhead punches', secs: 40, steps: ['Stand tall, fists at your shoulders', 'Punch one hand straight up', 'Pull it back and switch hands'], easier: 'Punch only to head height.', harder: 'Bend your knees between punches.', yaw: 0.8,
    base: FISTS, poses: [[1, {}, '', 0.4, 0.2], [2, { rh: UP }, 'ra', 0.4, 0.15], [3, {}, 'ra', 0.35, 0], [3, { lh: UP }, 'la', 0.4, 0.15], [3, {}, 'la', 0.35, 0]] },
  { name: 'Uppercuts', secs: 40, steps: ['Stand with soft knees, fists by your chin', 'Turn and punch upward with one hand', 'Switch hands and turn the other way'], easier: 'Punch slowly.', harder: 'Bend your knees before each punch.', yaw: 0.7,
    base: { ...GUARD, hip: [0, 86, 0], f: [0, 7, 15] }, poses: [[1, {}, '', 0.4, 0.2], [2, { roll: -28, hr: -12, rh: W(36, 14, -10) }, 'ra', 0.4, 0.2], [1, {}, '', 0.35, 0], [3, { roll: 28, hr: 12, lh: W(36, 14, -10) }, 'la', 0.4, 0.2]] },
  { name: 'Side toe taps', secs: 40, steps: ['Tap one foot out to the side, arm out', 'Bring it back in and switch sides'], easier: 'Tap closer to your body.', harder: 'Bend the standing knee more.', yaw: FRONT,
    base: { hip: [0, 86, 0], h: B(-10, 20, -8), e: [-1, 0, 0.5] }, poses: [[1, { hip: [0, 82, -4], rf: [0, 8, 42], rh: TEE }, 'rl ra', 0.45, 0.2], [2, {}, '', 0.4, 0], [2, { hip: [0, 82, 4], lf: [0, 8, -42], lh: TEE }, 'll la', 0.45, 0.2], [1, {}, '', 0.4, 0]] },
  { name: 'Back taps with reach', secs: 40, steps: ['Tap one foot behind you, arms reaching ahead', 'Step back in and switch feet'], easier: 'Keep your hands on your hips.', harder: 'Bend the front knee more.',
    base: { hip: [0, 86, 0], pitch: 88 }, poses: [[1, { hip: [-2, 80, 0], pitch: 80, rf: [-36, 12, 10], h: AHEAD }, 'rl a', 0.5, 0.2], [2, {}, '', 0.45, 0], [2, { hip: [-2, 80, 0], pitch: 80, lf: [-36, 12, -10], h: AHEAD }, 'll a', 0.5, 0.2], [1, {}, '', 0.45, 0]] },
  { name: 'Knee lifts with clap', secs: 40, steps: ['Stand tall with your arms wide', 'Lift one knee and clap in front', 'Open up and switch knees'], easier: 'Lift your knee lower.', harder: 'Clap under your raised knee.', yaw: 0.8,
    base: { h: TEE }, poses: [[1, {}, 'a', 0.5, 0.15], [2, { ...KNEE_R, h: W(42, -6, -15) }, 'rl a', 0.5, 0.2], [1, {}, 'a', 0.5, 0.15], [3, { ...KNEE_L, h: W(42, -6, -15) }, 'll a', 0.5, 0.2]] },
];

const stretch = (name, secs, lit, steps, base, start, held, more = {}) => ({ name, secs, lit, steps, base, poses: [[1, start, lit, 1.2, 0.6], [2, held, lit, 1.4, 2.6]], ...more });

/** Held stretches, used only in the cool-down. `secs` is per side when `perSide` is set. */
export const STRETCHES = [
  stretch('Chest stretch', 30, 'a', ['Stand tall and hold your hands behind you', 'Lift your hands a little and open your chest'], { e: [0, -1, 0.4] }, { h: B(-50, -14, -14) }, { h: B(-36, -36, -12), curl: -10, nod: -6 }),
  stretch('Shoulder stretch', 20, 'ra', ['Bring one arm straight across your chest', 'Press it closer with your other hand'], {}, { rh: B(-6, 24, -46), lh: B(-10, 20, -9), le: [-1, 0.4, 0.5] }, { rh: B(-2, 16, -50), lh: B(-4, 14, -11), le: [-1, 0.4, 0.5], roll: 6 }, { perSide: true, yaw: FRONT }),
  stretch('Triceps stretch', 20, 'ra', ['Reach one hand down behind your head', 'Ease the elbow back with your other hand'], { re: [1, 0.2, 0.4], le: [0.3, 0.3, 1] }, { rh: B(10, -10, -6), lh: B(24, 8, -32) }, { rh: B(4, -14, -8), lh: B(27, 0, -34) }, { perSide: true, yaw: FRONT }),
  stretch('Hamstring stretch', 30, 'l', ['Sit with your legs long, knees soft', 'Fold forward from your hips and breathe'], { ...SIT, f: [80, 8, 8], k: W(0, 1, 0) }, { h: [44, 28, 12], pitch: 84 }, { h: [70, 14, 11], pitch: 56, curl: 24 }),
  stretch('Quad stretch', 20, 'rl', ['Stand tall, one hand on a wall if you need it', 'Hold one ankle and draw your heel in, knees together'], { lh: B(-44, 6, -6), le: [0, -0.3, 1], rk: W(0, -1, 0) }, { rf: [-30, 40, 10], rh: B(-50, -8, 4) }, { rf: [-22, 86, 10], rh: [-21, 91, 14], pitch: 91 }, { perSide: true }),
  stretch('Calf stretch', 20, 'rl', ['Face a wall, hands on it, one foot back', 'Bend your front knee, back heel down'], { h: [66, 125, 18], rf: [-34, 7, 10], lf: [26, 7, -10] }, { hip: [1, 82, 0], pitch: 78 }, { hip: [7, 79, 0], pitch: 72 }, { perSide: true, yaw: -0.5, wall: 68 }),
  stretch('Figure-four stretch', 20, 'rl', ['Lie on your back, one ankle over the other knee', 'Draw the lower leg toward you'], { ...BACK, rk: W(0.2, 0.3, 1) }, { lf: [41, 50, -9], rf: [6, 50, -10], h: [-6, 30, 6] }, { lf: [26, 60, -9], rf: [-6, 52, -10], h: [-14, 36, 6] }, { perSide: true, yaw: 0.6 }),
  stretch('Low lunge stretch', 20, 'rl', ['Kneel with one foot in front', 'Shift your hips forward, chest tall'], { lf: [30, 7, -10], rf: [-56, 8, 10], rk: W(0.3, -1, 0), e: [-1, 0, 0.6] }, { hip: [-14, 48, 0], rh: [15, 56, -2], lh: [15, 56, -14] }, { hip: [2, 44, 0], pitch: 92, rh: [26, 54, -4], lh: [26, 54, -14] }, { perSide: true }),
  stretch('Child’s pose', 30, 't', ['Start on your hands and knees', 'Sit back on your heels, arms long, forehead down'], { f: [-84, 5, 9], k: W(0.6, -1, 0), e: TUCKED }, { hip: [-42, 45, 0], pitch: 11, h: [20, 1, 17] }, { hip: [-72, 36, 0], pitch: -22, nod: 12, h: [28, 1, 17] }),
  stretch('Cobra stretch', 30, 't', ['Lie face down, hands under your shoulders', 'Lift your chest gently, hips stay down'], { ...PRONE, h: [44, 1, 22], e: TUCKED }, {}, { pitch: 8, curl: -40, nod: -10 }),
];

// Warm-up and cool-down moves by day of the week's plan; A4 and B4 borrow from each other so nothing is done twice in a day.
const WARM_UP = {
  1: ['Marching high knees', 'Torso rotations', 'Cat-cow', 'Hip circles'],
  2: ['Marching high knees', 'Hip circles', 'Leg swings', 'Ankle rocks'],
  3: ['Cat-cow', 'Torso rotations', 'Hip circles', 'Standing side bends'],
  A4: ['Side steps with reach', 'Torso rotations', 'Hip circles', 'Ankle rocks'],
  B4: ['Marching high knees', 'Cat-cow', 'Leg swings', 'Standing side bends'],
  5: ['Marching high knees', 'Hip circles', 'Arm circles', 'Cat-cow'],
  6: ['Marching high knees', 'Arm circles', 'Hip openers', 'Leg swings'],
};
const COOL_DOWN = {
  1: ['Chest stretch', 'Shoulder stretch', 'Triceps stretch', 'Cobra stretch', 'Child’s pose'],
  2: ['Quad stretch', 'Calf stretch', 'Hamstring stretch', 'Figure-four stretch', 'Child’s pose'],
  3: ['Cobra stretch', 'Child’s pose', 'Low lunge stretch', 'Figure-four stretch', 'Hamstring stretch'],
  4: ['Quad stretch', 'Calf stretch', 'Hamstring stretch', 'Low lunge stretch', 'Chest stretch'],
  5: ['Quad stretch', 'Hamstring stretch', 'Shoulder stretch', 'Low lunge stretch', 'Chest stretch'],
  6: ['Quad stretch', 'Calf stretch', 'Low lunge stretch', 'Hamstring stretch', 'Child’s pose'],
};

for (const ex of [...Object.values(PLAN).flatMap((days) => Object.values(days).flat()), ...FINISHERS]) Object.assign(ex, skillOf[ex.name]);

export const EXERCISES = Object.entries(PLAN).flatMap(([week, days]) => Object.entries(days).flatMap(([day, list]) => list.map((ex) => ({ ...ex, week, day }))));

const byName = new Map([...EXERCISES, ...FINISHERS, ...STRETCHES].map((ex) => [ex.name, ex]));
export const findExercise = (name) => byName.get(name);

/** The moves of a 'warm' or 'cool' routine for a workout, with seconds per move (per side for two-sided stretches). */
export function routine(kind, workout) {
  const moves = kind === 'warm' ? WARM_UP : COOL_DOWN;
  return (moves[workout] ?? moves[workout[1]]).map(findExercise).map((ex) => ({ ex, secs: kind === 'cool' ? ex.secs : ex.perSide ? 15 : 30 }));
}
