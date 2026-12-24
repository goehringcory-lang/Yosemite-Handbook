// The pictures of the climbing page. Add CLIMB_SCENES to the list in app.js.
import { climbStory } from './story.js';
import { styles } from './styles.js';
import { frost } from './frost.js';
import { nose } from './nose.js';
import { gear } from './gear.js';
import { rope } from './rope.js';
import { speed } from './speed.js';
import { injectStyle } from './style.js';

const styled = f => () => {
  injectStyle();
  f();
};

export const CLIMB_SCENES = {
  climb_story: styled(climbStory),
  climb_styles: styled(styles),
  climb_frost: styled(frost),
  climb_nose: styled(nose),
  climb_gear: styled(gear),
  climb_rope: styled(rope),
  climb_speed: styled(speed),
};
