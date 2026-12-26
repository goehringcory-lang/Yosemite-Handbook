// The ten steps in which Stoneman Bridge was built, from the engineers' second sheet (key A to J) and the history that goes
// with it (Historic American Engineering Record CA-95). The photographs of 1932 are in d_bridges.json, photos, sA to sJ.
//   id      the letter on the sheet;  t   what the crew does;  p   the words
//   marks   [part, its name, how far to the side, how far down]: the way from the part to its name, counted in heights of the
//           picture. Where the parts are: d_bridges.json, steps.marks
export const STEPS = [
  {
    id: 'A',
    t: 'Drive the piles',
    p: 'The first crew’s dam failed, and it lost the job. In March 1932 a second crew drives logs of Douglas fir as deep as 40 feet. Most lean outward, because an arch pushes sideways as well as down.',
    marks: [['piles2', 'Douglas fir piles', 0.2, 0.05, 'left']],
  },
  {
    id: 'B',
    t: 'Pour the footings',
    p: 'Concrete footings lock the tops of the piles together. The big one at the river’s edge will hold the foot of the arch. The small one carries the horse tunnel.',
    marks: [
      ['footing', 'Footing for the arch', -0.03, -0.32],
      ['tunnelfoot', 'Footing for the tunnel', 0.15, 0.13, 'left'],
    ],
  },
  {
    id: 'C',
    t: 'Build the wooden form',
    p: 'Carpenters raise timber falsework across the river in the exact shape of the arch, with a smaller form for each horse tunnel. Until the concrete hardens, this wood carries everything above it.',
    marks: [
      ['boards', 'Form for the arch', -0.13, -0.26],
      ['falsework', 'Timber falsework', 0.0, 0.3],
    ],
  },
  {
    id: 'D',
    t: 'Lay the stone',
    p: 'Here is the surprise: the stone comes before the concrete. Masons cut each arch stone by hand to fit a wooden template. Then they lay walls of interlocking blocks that stand on their own.',
    marks: [
      ['ring', 'Arch stones', -0.02, -0.3],
      ['spandrel', 'Granite wall', -0.16, 0.3],
    ],
  },
  {
    id: 'E',
    t: 'Set the steel',
    p: 'A net of steel covers the form: bars one inch thick along the arch, thinner bars across them, and hoops around the tunnels. Steel rods in the backs of the stones will tie the granite to the concrete.',
    marks: [
      ['bars', 'Steel bars', 0.02, -0.3],
      ['hoops', 'Hoops around the tunnel', 0.1, -0.22],
    ],
  },
  {
    id: 'F',
    t: 'Pour the concrete',
    p: 'Crews pour the arch and the walls against the back of the stone, one section at a time. The granite face, laid first, works as the outer mold. This concrete is the real bridge.',
    marks: [
      ['arch', 'Concrete arch', 0.02, -0.34],
      ['tunnel', 'Horse tunnel', 0.14, 0.16, 'left'],
    ],
  },
  {
    id: 'G',
    t: 'Take away the form',
    p: 'With the wood gone, the arch carries itself for the first time. Masons continue the granite along the wing walls, which hold back the earth at both ends.',
    marks: [
      ['wing', 'Wing wall', -0.02, -0.26],
      ['arch', 'The arch stands alone', 0.02, -0.34],
    ],
  },
  {
    id: 'H',
    t: 'Fill it with gravel',
    p: 'Earth and gravel fill the space between the two walls and make a level bed for the road. From here on, no one can see the concrete from above.',
    marks: [['fill', 'Gravel fill', 0.04, -0.34]],
  },
  {
    id: 'I',
    t: 'Raise the guard walls',
    p: 'Low granite walls rise along both edges. Their rough, uneven tops belong to the rustic style, which asked park buildings and bridges to look as if they had grown from the place.',
    marks: [['parapet', 'Guard wall', -0.03, -0.24]],
  },
  {
    id: 'J',
    t: 'Pave the road',
    p: 'Asphalt, stone curbs, and sidewalks come last. The rest was done by the end of November 1932, one year after crews blew up the old bridge. Cars cross above, and riders pass below.',
    marks: [
      ['road', 'Road', 0.04, -0.3],
      ['rider', 'Horse and rider', -0.06, 0.27],
    ],
  },
];
