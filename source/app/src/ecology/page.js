// The Ecology page: how everything in the park works together. It takes the place of the old Connections page
// and keeps its id, "links".
export const ECOLOGY_PAGE = {
  id: 'links',
  nav: 'Ecology',
  theme: 'Pull on one thread in Yosemite and the whole mountain moves.',
  s: [
    {
      k: 'web',
      t: 'Follow a thread',
      b: ['Everything here', 'is tied to something else'],
      p: 'Choose any circle to see what affects it and what it affects. Or pick a thread with the buttons and walk it step by step. Solid lines rest on published work. Dashed lines are this project’s own findings, or an idea that has not been proven here.',
    },
    {
      k: 'eco_year',
      t: 'One year',
      b: ['Wet winter', 'dry summer'],
      p: 'Blue bars are the rain and snow that reach Yosemite Valley. The blue shape below them is the water going past Happy Isles in the Merced River. The gap between their peaks is snow waiting in the mountains. Choose a season to see what the whole system is doing then.',
    },
    {
      k: 'eco_ground',
      t: 'The ice',
      b: ['The glaciers are gone', 'their shape still runs things'],
      p: 'A drawing of a valley that a glacier carved. Choose a number to see how the ice decided what can live there.',
    },
    {
      k: 'compare',
      t: 'Compare any two things',
      b: ['You choose', 'yearly records from every subject, side by side'],
      p: 'Pick two records and look for a pattern. Start with snow and the river’s halfway day: that link is real and easy to explain. Then try something silly. If ravens seem to track visitors, ask what else changed in those years. Two lines moving together is a question, not an answer.',
    },
  ],
  tell: {
    hook: 'Name something in Yosemite that you think has nothing to do with snow. I will try to prove you wrong.',
    say: 'Start with the sky. Our winters are wet and our summers are very dry, so water has to be saved as snow. Old ice carved flat places that hold that water, and meadows grow there. Fire keeps the forest open around them, and people have long used fire to care for this land. Now warm nights turn some snow to rain. The river runs early, meadows dry sooner, and tadpoles that need several summers can run out of water. Nothing here stands alone.',
    ask: 'Pick one thing you can see from here. What two things does it depend on? What depends on it?',
    door: 'Nobody has finished drawing this map. Where would you add a line?',
  },
  know: 'Each link in the web names its source. Solid lines rest on published work. Dashed lines are our own findings, or ideas that have not been proven here.',
  sure: [
    ['Strong', 'Snow and river timing, fire and forest, trout and frogs, and the ice that shaped the ground.'],
    ['Nuance', 'Native burning shaped many places, but the park says it was probably not the key to every meadow.'],
    [
      'Caution',
      'Things can move together by chance, or because a third thing drives both. The comparison tool shows a match. It never shows a cause.',
    ],
  ],
  deep: [
    'Snow and next summer’s birds: counts fall after big winters at 6,900 to 8,500 feet (this project, preliminary).',
    'Rockfall and visitors looked linked in our data. The link disappeared once each year got its own baseline.',
    'Managed fire in Illilouette Creek changed plants, soil moisture and streamflow together: the best local example of the whole web moving.',
  ],
  src: [
    ['Boisramé and others 2017, Ecosystems', 'https://doi.org/10.1007/s10021-016-0048-1'],
    ['Project notes: five discoveries, December 2026 (not published)', ''],
  ],
};
