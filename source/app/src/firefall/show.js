// Scene 1: one evening at Glacier Point, from the pile of bark to the dark.
import { calm, canvas, env } from '../kit.js';
import { AT, CALLS, drawEvening, ready } from './evening.js';
import { drawSide } from './side.js';

const END = 92,
  // [from second, the time, what happens]
  STAGES = [
    [0, 'Afternoon', 'The bark of red firs lies in a pile at the edge.'],
    [AT.dusk + 1, '8 p.m.', 'The fire burns. People sit around it and listen to a ranger.'],
    [AT.night, 'Almost nine', 'The flames are gone. The coals glow.'],
    [AT.lamps, '9 p.m.', 'The lights of Camp Curry go out.'],
    [AT.ask, 'The call', 'It needs 3.6 seconds for the way up.'],
    [AT.answer, 'The answer', 'It comes from more than half a mile above.'],
    [AT.shout, 'The last call', 'Then it is quiet.'],
    [AT.fall, 'The fire falls', 'The light coals need about 25 seconds to the ledge.'],
    [AT.ledge, 'On the ledge', '890 feet below the edge most of them stay and burn out.'],
    [AT.end, 'The last coals', 'The stream breaks off at the top.'],
    [AT.dark, 'Dark again', 'People walk to their tents and cars.'],
  ];
const stage = t => STAGES.findLast(s => t >= s[0]);

export function show() {
  const { A } = env;
  let t = AT.ledge + 5,
    view = 'front',
    near = false,
    shown,
    g;
  A.pane(host => {
    g = canvas(
      host,
      (x, W, H, clock) =>
        view === 'front' ? drawEvening(x, W, H, { t, clock, near }) : drawSide(x, W, H, { t, clock }),
      {
        'aria-label':
          'The Firefall at night. A stream of glowing coals falls from the edge of Glacier Point to a ledge. Under it lie Camp Curry and the people on the meadow.',
      },
    );
    ready.then(() => g.redraw());
    if (!calm()) g.run();
  }, 'game');
  A.seg(
    [
      ['front', 'From the meadow'],
      ['side', 'From the side'],
    ],
    view,
    v => {
      view = v;
      glasses.hidden = v !== 'front';
      g.redraw();
    },
  );
  const glasses = A.btn('Field glasses', () => {
    near = !near;
    glasses.setAttribute('aria-pressed', near);
    g.redraw();
  });
  glasses.setAttribute('aria-pressed', false);
  A.slider({
    label: 'The evening',
    min: 0,
    max: END,
    step: 0.1,
    v: t,
    play: 100,
    f: v => stage(v)[1],
    on: v => {
      t = v;
      const now = stage(t);
      if (now !== shown) A.read(now[1], now[2]);
      shown = now;
      if (calm()) g.redraw();
    },
  });
  A.tall(480);
  A.note(
    'The cliff is made from the laser scan of 2019. Fire, trees and people are our drawing. From the first call on, “Play” runs in real time. How long the shout and the coals need is worked out for this handbook.',
  );
  A.table(
    ['When', 'What happens'],
    STAGES.map(([from, time, text]) => {
      const call = CALLS.find(c => c[0] === from);
      return [time, call ? `${call[2]} ${text}` : text];
    }),
    'the evening in words',
  );
}
