// Arduino-Bluetooth-Control-Car.ino: single letters, and a stop 2 s after the last one.
import { clamp, drawCar, moveCar } from '../kit.js';
const FAILSAFE_MS = 2000, WIDTH = 200, HEIGHT = 130;
const MOVES = { F: [1, 1], B: [-1, -1], L: [-1, 1], R: [1, -1], S: [0, 0] };

export default {
  speed: 1,
  longestStep: 20,
  note: 'Tap a direction once and the car stops by itself after two seconds. Hold it to keep driving.',
  controls: [
    { type: 'buttons', id: 'send', label: 'Send a letter', hold: true, items: [['F', 'F forward'], ['B', 'B back'], ['L', 'L left'], ['R', 'R right'], ['S', 'S stop']] },
    { type: 'range', id: 'pace', label: 'Speed', min: 0, max: 10, value: 5, show: (v) => (v === 10 ? 'q, full' : String(v)) },
    { type: 'switch', id: 'link', label: 'Phone connected', value: true },
  ],
  create: () => ({ car: { x: 100, y: 80, angle: 0.5 }, left: 0, right: 0, last: 0, trail: [], log: [] }),
  step(s, c, dt, now) {
    const speed = (c.pace === 10 ? 255 : Math.floor(80 + c.pace / 9 * 160)) / 255 * 70;
    if ((s.left || s.right) && now - s.last > FAILSAFE_MS) {
      s.left = s.right = 0;
      s.log.push('No command received. Stopped.');
    }
    moveCar(s.car, s.left * speed, s.right * speed, dt);
    s.car.x = clamp(s.car.x, 12, WIDTH - 12);
    s.car.y = clamp(s.car.y, 12, HEIGHT - 12);
    const end = s.trail.at(-1);
    if (!end || Math.hypot(end[0] - s.car.x, end[1] - s.car.y) > 2) s.trail = [...s.trail, [s.car.x, s.car.y]].slice(-160);
  },
  act: {
    send(s, c, letter, now) {
      if (!c.link) return;
      [s.left, s.right] = MOVES[letter];
      s.last = now;
    },
  },
  mount(stage, { floor, serial }, s, c, act) {
    const view = floor(stage, WIDTH, HEIGHT, 'The car seen from above');
    const print = serial(stage);
    print('Ready. F B L R drive, S stops, 0-9 set speed.');
    const keys = { ArrowUp: 'F', ArrowDown: 'B', ArrowLeft: 'L', ArrowRight: 'R', ' ': 'S' };
    view.canvas.tabIndex = 0;
    view.canvas.onkeydown = (event) => { if (keys[event.key]) { event.preventDefault(); act('send', keys[event.key]); } };
    return () => {
      while (s.log.length) print(s.log.shift());
      view.draw((g) => {
        g.strokeStyle = '#dfe1e5';
        g.lineWidth = 1.4;
        g.beginPath();
        s.trail.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
        drawCar(g, s.car, { size: 1.15, left: s.left, right: s.right });
      });
    };
  },
};
