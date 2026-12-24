// The Ecology page: how everything in the park works together. It takes the place of the old Connections page
// and keeps its id, "links".
export const ECOLOGY_PAGE = {
  id: 'links',
  nav: 'Ecology',
  theme: 'Pull on a single thread in Yosemite, and the whole mountain responds.',
  s: [
    {
      k: 'web',
      t: 'Follow a thread',
      b: ['Everything here', 'connects to something else'],
      p: 'Select any circle to see what shapes it and what it shapes, or follow a guided thread step by step. Solid lines reflect published research. Dashed lines represent this project’s own preliminary findings or hypotheses not yet tested in Yosemite.',
    },
    {
      k: 'eco_year',
      t: 'One year',
      b: ['Wet winter', 'dry summer'],
      p: 'Blue bars show monthly rain and snow reaching Yosemite Valley. The shaded curve below tracks Merced River flow past Happy Isles. The lag between their peaks represents snowpack stored high in the mountains. Select a season to see how the ecosystem responds.',
    },
    {
      k: 'eco_ground',
      t: 'The ice',
      b: ['The glaciers are gone', 'their blueprint still guides life'],
      p: 'Explore this diagram of a glacier-carved valley. Select each numbered feature to see how ancient ice still determines what lives where.',
    },
    {
      k: 'compare',
      t: 'Compare any two records',
      b: ['Your choice', 'annual datasets from across the park, side by side'],
      p: 'Choose two annual records and test for patterns. Start with snowpack and the river’s midpoint day: that link is real and direct. Then try an unexpected pairing. If raven counts appear to track visitation, ask what else changed over the same decades. Two lines moving together raise a question rather than proving a cause.',
    },
    {
      k: 'living',
      t: 'All of them on one mountain',
      b: ['259 species', 'each at its height and in its month'],
      p: 'Every photograph stands at the elevation and in the month where people observe that plant or animal most. Choose a group, such as birds or wildflowers, to see how life climbs the mountain with the seasons, and select a photo to read more.',
    },
  ],
  tell: {
    hook: 'Name anything in Yosemite you think has nothing to do with snow, and let’s trace the connection.',
    say: 'Begin with the climate. Wet winters and dry summers force Yosemite to store water as high-country snowpack. Ancient glaciers carved flat basins that hold meltwater and sustain meadows. Fire kept surrounding forests open, and Indigenous peoples tended this landscape with fire for millennia. Today, warmer nights turn more snow into rain: rivers peak earlier, meadows dry sooner, and tadpoles that need multi-year pools can run out of water. Nothing in Yosemite stands alone.',
    ask: 'Choose one living or nonliving feature you can see right now. What two things does it depend on, and what depends on it?',
    door: 'Scientists are still mapping Yosemite’s ecological web. What connection would you add?',
  },
  know: 'Every connection in the web cites its source. Solid lines rest on published scientific research. Dashed lines mark this project’s own analyses or ecological ideas not yet verified in Yosemite.',
  sure: [
    [
      'Strong',
      'Links between snowpack and river timing, fire and forest structure, introduced trout and amphibians, and glacial landforms.',
    ],
    [
      'Nuance',
      'Indigenous cultural burning shaped many valley and foothill landscapes, though park researchers note it was likely not the sole driver of every meadow.',
    ],
    [
      'Caution',
      'Two trends can rise or fall together by chance or because a third factor drives both. The comparison chart displays correlation, never cause and effect.',
    ],
  ],
  deep: [
    'Snowpack and summer birds: bird counts drop following heavy winters between 6,900 and 8,500 feet (this project, preliminary).',
    'Rockfalls and visitor numbers initially appeared correlated in our data, but the link vanished once each year received its own baseline.',
    'Managed wildfire in Illilouette Creek shifted vegetation, soil moisture, and streamflow together, offering Yosemite’s clearest real-world example of an entire watershed responding.',
  ],
  src: [
    ['Boisramé and others 2017, Ecosystems', 'https://doi.org/10.1007/s10021-016-0048-1'],
    ['Project notes: five discoveries, December 2026 (not published)', ''],
  ],
};
